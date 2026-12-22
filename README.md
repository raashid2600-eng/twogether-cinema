# TwoGether — Private Cinema & Watch Party App

Installable web app (PWA) + Windows desktop app launcher + cloud-ready watch-party server.

## Deploy Online 24/7 in 1 Click

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/raashid2600-eng/twogether-cinema)

Or deploy manually on **Render / Railway / Fly.io** using `render.yaml`, `Dockerfile`, `Procfile`, and `requirements.txt`.

## Features
- **Real-time Sync Engine**: Clock-calibrated WebSocket sync (`play`, `pause`, `seek`, `rate`) with smooth drift correction.
- **Multiple Watch Modes**:
  - **Local File Sync**: Zero-buffering HD playback when both people pick the same `.mp4`/`.webm` file.
  - **YouTube Sync**: Paste any YouTube link to watch together inside the room.
  - **Host MKV / 10-Bit HEVC Streaming** (when running locally): Hardware-accelerated HLS streaming via `ffmpeg` + automatic `.vtt` subtitle extraction.
  - **Screen / Player Share**: Stream VLC or a browser tab with stereo audio over WebRTC.
- **Voice & Video Call**: Built-in WebRTC picture-in-picture cam & mic with movie volume ducking.
- **Installable App (PWA)**: Click **Install App** in Edge/Chrome/Android/iOS, or double-click **`Launch TwoGether App.bat`** on Windows.

## Make It Searchable on Google
1. Connect a custom domain (e.g. `twogethercinema.com`) to your Render/Railway deployment.
2. `/robots.txt` and `/sitemap.xml` are served automatically for your domain.
3. Verify your domain in [Google Search Console](https://search.google.com/search-console) and submit `/sitemap.xml`.
