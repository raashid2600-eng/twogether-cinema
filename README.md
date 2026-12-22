# TwoGether App — Watch Party & Private Cinema

Installable web app (PWA) + desktop app launcher + cloud-ready watch-party server.

## 1. Run as a Desktop App on Windows
Double-click **`Launch TwoGether App.bat`** to start the local server and open TwoGether in its own standalone Edge app window.

## 2. Host Online 24/7 (Render / Railway / Fly.io)
This folder is ready to deploy as an always-online website:

1. Push this `TwoGether-App` folder to a GitHub repository.
2. On [Render](https://render.com) → **New +** → **Blueprint** (or **Web Service**) → connect the repo (uses `render.yaml`, `requirements.txt`, `Procfile`, or `Dockerfile`).
3. Once deployed, anyone can visit your permanent `https://...` URL and click **Install App** in Edge/Chrome/Android/iOS.

## 3. Custom Domain & Google Search
1. Point a domain (e.g. `twogethercinema.com`) to your cloud host in Render/Railway DNS settings.
2. `/robots.txt` and `/sitemap.xml` are served automatically using your live domain.
3. Verify your domain in [Google Search Console](https://search.google.com/search-console) and submit `/sitemap.xml` so it appears in search results.
