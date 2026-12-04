"""Tests for the scan concurrency guard in backend/scanner.py."""
import threading
import time

import scanner


def test_scan_skipped_while_running(monkeypatch):
    # Replace the actual scan work with a slow, safe stub so the test does
    # not touch the real database / filesystem.
    started = threading.Event()
    release = threading.Event()

    def fake_run():
        started.set()
        release.wait(timeout=5)
        return {"added": 0, "removed": 0, "skipped": 0, "total": 0}

    monkeypatch.setattr(scanner, "_run_scan", fake_run)

    results = {}
    def worker():
        results["r"] = scanner.scan_library()

    t = threading.Thread(target=worker)
    t.start()
    assert started.wait(timeout=2), "first scan should have started"

    # A second scan while the first is in-flight must be skipped.
    second = scanner.scan_library()
    assert second.get("skip_scan") is True

    release.set()
    t.join(timeout=5)
    assert not t.is_alive(), "first scan should have completed"

    # After the first scan completes, the guard must reset.
    assert scanner.scan_running() is False
    assert results["r"].get("skip_scan") is None
