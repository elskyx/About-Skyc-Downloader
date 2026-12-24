<div align="center">
  <img src="logo.svg" alt="Skyc Downloader Logo" width="100" height="100" />
  <h1>About Skyc Downloader</h1>
  <p><strong>Official Introducing &amp; Interactive Showcase Website for Skyc Downloader</strong></p>
  <p>
    <a href="https://elskyx.github.io/About-Skyc-Downloader/"><strong>🌐 Live Website: elskyx.github.io/About-Skyc-Downloader</strong></a>
  </p>

  <p>
    <a href="https://github.com/elskyx/Skyc-Downloader"><img src="https://img.shields.io/badge/App_Repo-elskyx%2FSkyc--Downloader-D97757?style=flat-square&logo=github" alt="Skyc Downloader Repository" /></a>
    <a href="https://github.com/elskyx/Skyc-Downloader/releases/tag/v1.8.93"><img src="https://img.shields.io/badge/Release-v1.8.93-2E5B88?style=flat-square" alt="Release v1.8.93" /></a>
    <a href="https://www.npmjs.com/package/@elskyx/skyc"><img src="https://img.shields.io/npm/v/@elskyx/skyc?style=flat-square&color=cb3837" alt="npm package" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-GPL--3.0-green?style=flat-square" alt="License" /></a>
  </p>
</div>

---

## 🌟 Overview

**Skyc Downloader** is a universal, zero-cloud, client-side media downloader for Android, Windows Desktop, and CLI. It extracts watermark-free videos, high-resolution original photos, MP3 audio, and carousels from 16 platforms. Skyc has no server of its own and reads most platforms straight from their official sites. Links from YouTube, TikTok, X, and TeraBox are sent to third-party services that find or prepare the file, and Instagram, Douyin, and RedNote use such a service only when their own page cannot be read.

This repository (`elskyx/About-Skyc-Downloader`) hosts the official introducing landing website deployed on **GitHub Pages**:
👉 **[https://elskyx.github.io/About-Skyc-Downloader/](https://elskyx.github.io/About-Skyc-Downloader/)**

---

## 📱 Features Showcased on the Site

- **Interactive Live Simulator**: Experience how Skyc parses and downloads from TikTok, Instagram, Spotify, YouTube, and Pinterest right in your browser.
- **Cross-Platform Matrix**:
  - 🤖 **Android**: Native share-sheet integration, quick save overlay, Material dynamic theming.
  - 🪟 **Windows Desktop (Tauri v2 + Rust)**: Native sub-15MB footprint, drag-and-drop links, batch multi-threading.
  - ⚡ **CLI (Node.js / npm)**: Headless terminal utility (`npm i -g @elskyx/skyc`), pipeable JSON outputs for scripts.
- **Platform Support**: TikTok, Instagram, YouTube, Spotify, Apple Music, Pinterest, X/Twitter, Facebook, Threads, Bilibili, Reddit, Douyin, RedNote (Xiaohongshu), Bandcamp, Pixiv, and TeraBox. Spotify and Apple Music offer official previews of about 30 seconds only, because full songs are DRM-protected. RedNote often refuses links, so its downloads may fail.
- **Mori-Inspired Design**: Built with warm linen tones, fluid canvas animations, and zero-dependency vanilla web standards.

---

## 📦 Quick Downloads (v1.8.93)

| Platform | Format | Direct Download |
| :--- | :--- | :--- |
| **Android** | APK (`arm64-v8a`, `v7a`, `x86_64`) | [Skyc-v1.8.93.apk](https://github.com/elskyx/Skyc-Downloader/releases/download/v1.8.93/Skyc-v1.8.93.apk) |
| **Windows Desktop** | 64-bit Installer (.exe) | [Skyc_1.8.93_x64-setup.exe](https://github.com/elskyx/Skyc-Downloader/releases/download/v1.8.93/Skyc_1.8.93_x64-setup.exe) |
| **Windows Desktop** | 64-bit Windows Installer (.msi) | [Skyc_1.8.93_x64.msi](https://github.com/elskyx/Skyc-Downloader/releases/download/v1.8.93/Skyc_1.8.93_x64.msi) |
| **CLI** | Global npm package | `npm install -g @elskyx/skyc` |

---

## 💻 Local Preview

Run locally with any static web server:

```bash
# Clone the repository
git clone https://github.com/elskyx/About-Skyc-Downloader.git
cd About-Skyc-Downloader

# Preview via Python
python -m http.server 3000

# Or preview via npx serve
npx serve .
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📄 License

GPL-3.0 License &copy; 2026 [Skyc Downloader](https://github.com/elskyx/Skyc-Downloader) / [elskyx](https://github.com/elskyx). Inspired by Mori.
