"""
scanner.py — Multi-folder recursive video library discovery
Scans all WatchedFolder paths + default media/ directory.
Removes stale entries for files that no longer exist on disk.
"""
import os
import subprocess
import threading
from datetime import datetime
from database import SessionLocal, Video, WatchedFolder
from thumbnailer import generate_thumbnail, get_duration, thumbnail_path_for

DEFAULT_MEDIA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "media")
SUPPORTED_EXTS = {".mp4", ".mkv", ".webm", ".avi", ".mov", ".m4v", ".ts", ".flv"}

# ── Scan concurrency guard ─────────────────────────────────────────────────────
# Scans can be triggered from several places (startup, folder-add, /api/scan).
# scans module-level flag + lock prevents overlapping scans from stampeding over
# the same database / thumbnail files.
_scan_lock = threading.Lock()
_scan_active = False


def scan_running() -> bool:
    """Return True if a library scan is currently in progress."""
    with _scan_lock:
        return _scan_active


def get_resolution(video_path: str) -> str | None:
    """Return resolution string like '1920x1080' using ffprobe."""
    try:
        result = subprocess.run(
            [
                "ffprobe", "-v", "error",
                "-select_streams", "v:0",
                "-show_entries", "stream=width,height",
                "-of", "csv=s=x:p=0",
                video_path,
            ],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=15,
        )
        out = result.stdout.decode().strip()
        # out should look like "1920x1080"
        parts = out.split("x")
        if len(parts) == 2 and parts[0].isdigit() and parts[1].isdigit():
            return out
        return None
    except Exception:
        return None


def scan_library() -> dict:
    """
    Scan the library for new/stale videos (concurrency-guarded).

    Walk all WatchedFolder paths + default media/ recursively, index new
    video files, and remove stale entries.

    If a scan is already running (e.g. triggered by another request or at
    startup), this call is skipped to avoid overlapping scans. On skip the
    returned dict is {"added":0, "removed":0, "skipped":0,
    "total":None, "skip_scan":True}.
    """
    global _scan_active

    with _scan_lock:
        if _scan_active:
            return {"added": 0, "removed": 0, "skipped": 0,
                    "total": None, "skip_scan": True}
        _scan_active = True

    try:
        return _run_scan()
    finally:
        with _scan_lock:
            _scan_active = False


def _run_scan() -> dict:
    """
    Walk all WatchedFolder paths + default media/ recursively.
    Index new video files, remove stale entries.
    Returns summary: { added, removed, skipped, total }
    """
    os.makedirs(DEFAULT_MEDIA_DIR, exist_ok=True)

    db = SessionLocal()
    try:
        # Collect all folders to scan
        watched = db.query(WatchedFolder).all()
        scan_dirs = []
        available_folder_ids = set()
        
        if os.path.isdir(DEFAULT_MEDIA_DIR):
            scan_dirs.append((None, os.path.abspath(DEFAULT_MEDIA_DIR)))
            available_folder_ids.add(None)

        for w in watched:
            if os.path.isdir(w.path):
                scan_dirs.append((w.id, w.path))
                available_folder_ids.add(w.id)

        # Build existing path map: abs_path -> video_id
        existing = {
            row.path: (row.id, row.thumbnail_path)
            for row in db.query(Video).with_entities(Video.path, Video.id, Video.thumbnail_path).all()
        }
        found_paths = set()

        added = 0
        skipped = 0

        for folder_id, scan_dir in scan_dirs:
            for root, dirs, files in os.walk(scan_dir):
                dirs[:] = [d for d in dirs if not d.startswith(".")]
                for fname in files:
                    ext = os.path.splitext(fname)[1].lower()
                    if ext not in SUPPORTED_EXTS:
                        continue

                    abs_path = os.path.abspath(os.path.join(root, fname))
                    found_paths.add(abs_path)

                    if abs_path in existing:
                        video_id, saved_thumbnail = existing[abs_path]
                        expected_thumbnail = thumbnail_path_for(abs_path)
                        if saved_thumbnail != expected_thumbnail or not os.path.isfile(expected_thumbnail):
                            thumb = generate_thumbnail(abs_path)
                            db.query(Video).filter(Video.id == video_id).update(
                                {Video.thumbnail_path: thumb}
                            )
                            db.commit()
                            existing[abs_path] = (video_id, thumb)
                        # Backfill resolution for videos indexed before the scan fix.
                        row = db.query(Video.resolution).filter(Video.id == video_id).first()
                        if not row or not row[0]:
                            res = get_resolution(abs_path)
                            if res:
                                db.query(Video).filter(Video.id == video_id).update(
                                    {Video.resolution: res}
                                )
                                db.commit()
                        skipped += 1
                        continue

                    try:
                        file_size = os.path.getsize(abs_path)
                        duration = get_duration(abs_path)
                        resolution = get_resolution(abs_path)

                        # Category: subfolder name relative to scan_dir, or "Uncategorized"
                        rel = os.path.relpath(abs_path, scan_dir)
                        parts = rel.split(os.sep)
                        category = parts[0] if len(parts) > 1 else "Uncategorized"

                        video = Video(
                            filename=fname,
                            path=abs_path,
                            size=file_size,
                            duration=duration,
                            category=category,
                            folder_id=folder_id,
                            date_added=datetime.utcnow(),
                            watch_progress_secs=0,
                            is_favorite=False,
                            resolution=resolution,
                        )
                        db.add(video)
                        db.flush()

                        thumb = generate_thumbnail(abs_path)
                        video.thumbnail_path = thumb
                        db.add(video)
                        db.commit()
                        added += 1
                        print(f"[scanner] Added: {fname} ({resolution or 'unknown res'})")
                    except Exception as e:
                        db.rollback()
                        print(f"[scanner] Error processing {fname}: {e}")

        # Remove stale entries (file deleted from disk, but its root folder is available)
        all_videos = db.query(Video).all()
        removed = 0
        for v in all_videos:
            if v.folder_id in available_folder_ids:
                if not os.path.exists(v.path):
                    db.delete(v)
                    removed += 1
                    print(f"[scanner] Removed stale: {v.filename}")
        if removed:
            db.commit()

        total = db.query(Video).count()
        return {"added": added, "removed": removed, "skipped": skipped, "total": total}

    except Exception as e:
        db.rollback()
        raise e
    finally:
        db.close()
