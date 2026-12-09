# 🎬 LAN YouTube — Local Media Server
~DEVELOPED BY SHREERAJG

A high-performance, self-hosted media server for your local network. Stream your videos at full quality on any device on the same WiFi/Ethernet.

---

## 🚀 Quick Start (Windows)

> **Requirements:** Python 3.10+, Node.js 20+, FFmpeg (for thumbnails)

**Double-click `start.bat`** — it installs everything and launches the server automatically.

The console will print:
```
  Network:  http://192.168.x.x:8000  ← open this on any LAN device
```

Open that URL in any browser on your network. Done.

---

## 📁 Adding Videos

Drop your `.mp4`, `.mkv`, or `.webm` files into the **`media/`** folder.

```
LAN YOUTUBE/
└── media/
    ├── Movies/
    │   └── myfilm.mp4
    ├── Shows/
    │   └── episode.mkv
    └── standalone.webm
```

> **Tip:** Subfolders become **categories** in the UI (e.g., `Movies/`, `Shows/`)

After dropping files, click the **"Scan Library"** button in the top-right of the UI. The server also auto-scans on every startup. Library data and generated thumbnails stay local to each computer; add your own watched folders on each machine.

---

## ⚙️ Manual Setup

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Frontend (build once)
```bash
cd frontend
npm install
npm run build
```

### Frontend (dev mode with hot-reload)
```bash
cd frontend
npm run dev
```
Access at `http://localhost:5173` — proxies API calls to FastAPI on port 8000.

### Backend tests
```bash
cd backend
pip install -r requirements-dev.txt
python -m pytest
```

---

## 🎯 Features

| Feature | Details |
|---|---|
| **Instant Seeking** | HTTP 206 byte-range streaming — seek to any point instantly |
| **High-Quality Thumbnails** | FFmpeg extracts 1280×720 JPEG at 10% of duration |
| **Dark Netflix UI** | Responsive 5-column grid, hover animations, glassmorphism |
| **Video Player** | Plyr.js with speed control (0.25×–3×), fullscreen, keyboard shortcuts, loop toggle, picture-in-picture, theatre mode |
| **Playback Speed Menu** | One-click speed select right in the player toolbar |
| **Up Next Queue** | Queue of upcoming videos with jump, shuffle, and clear — powers auto-play-next |
| **Recently Watched** | Home-page row of your most recent watches with time-ago badges |
| **Continue Watching** | Resume partial-progress videos straight from home |
| **Download Button** | One-click download of any video |
| **Live Search** | Real-time filter as you type |
| **Category Filter** | Subfolders auto-become categories |
| **Multi-Device** | Serves all LAN devices simultaneously |
| **Auto IP Print** | Shows your `192.168.x.x:8000` address on startup |
| **Bookmarks** | Save timestamps/chapters per video and jump back to them |
| **Sleep Timer** | Auto-pause playback after 15/30/60/90 minutes |
| **UI-Customization** | 22 selectable fonts (with live preview + reset), plus light/dark/auto themes |
| **Upload Size Limit** | Shared-file uploads capped at 2 GB to protect disk |
| **Scan Coalescing** | Overlapping library scans are skipped to avoid DB contention |
| **Chat** | Chat with other users on your LAN |
| **History** | View your watch history |
| **Files** | View all files on your LAN |
---
## ⌨️ Player Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` / `K` | Play / Pause |
| `← →` | Seek ±5 seconds |
| `↑ ↓` | Volume up / down |
| `M` | Toggle mute |
| `F` | Toggle fullscreen |
| `0–9` | Jump to that % of the video |

---

## 🔧 Installing FFmpeg (Windows)

1. Download from [ffmpeg.org/download.html](https://ffmpeg.org/download.html)
2. Unzip and place `ffmpeg.exe` anywhere
3. Add the folder to your Windows `PATH` environment variable

Or using winget:
```powershell
winget install Gyan.FFmpeg
```

---

## 📡 Networking

The server listens on `0.0.0.0:8000` — all network interfaces.

- **Same machine:** `http://localhost:8000`
- **LAN devices:** `http://<printed-IP>:8000`

Make sure Windows Firewall allows inbound connections on port 8000, or temporarily disable it for the local network.
