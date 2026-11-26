# Quick Label (QLabel)

Design barcode labels and print them when you scan. It's made for supershop counters: scan a product and its label comes out of the label printer.

**Open it in your browser:** https://rahimbangla.github.io/QLabel/ (Chrome or Edge, nothing to install)

**Apps:** [Windows](https://github.com/RahimBangla/QLabel/releases/latest/download/Quick-Label-Setup.exe) · [macOS, Apple chip](https://github.com/RahimBangla/QLabel/releases/latest/download/Quick-Label-mac-arm64.dmg) · [macOS, Intel](https://github.com/RahimBangla/QLabel/releases/latest/download/Quick-Label-mac-x64.dmg) · [Linux (.deb)](https://github.com/RahimBangla/QLabel/releases/latest/download/quick-label_amd64.deb) · [Android](https://github.com/RahimBangla/QLabel/releases/latest/download/Quick-Label.apk). The computer apps print straight to the label printer with no print window. The same links are at the bottom of **Settings** in the page.

## What it does

- **Label designer:** text, product fields, barcodes (EAN-13, EAN-8, UPC-A, Code 128, Code 39), QR codes, lines, boxes and a logo. You can drag, resize and undo.
- **Ready designs:** price label 50 × 30, sticker 38 × 25, packed item with dates, shelf tag, two labels across a roll, and an A4 sheet of 65.
- **Scan modes:** scan and print, add to a print list, or just look up a product. A USB or Bluetooth scanner works anywhere on the page. Type `5*` before a code to print five.
- **Product API:** look up scanned codes in your ERP, POS or online shop, and pull its whole product list (**Settings → Product API**). Any JSON API works: GET or POST, field mapping by path (`price.sale`, `items[0]`), paging by next link or page number, and sign-in by Bearer token/JWT, API key, Basic or OAuth 2.0 client credentials. Developer guide: [docs/api.html](docs/api.html), published at [qlabel.rahimbangla.com/api.html](https://qlabel.rahimbangla.com/api.html).
- **Camera scanning:** the camera button in the scan box reads barcodes and QR codes with the phone, laptop or a USB camera, using [ZXing](https://github.com/zxing-js/library) (MIT) on the device. Nothing is uploaded.
- **Products:** import Excel (.xlsx) or CSV with column matching (Odoo exports match automatically), paste rows from Excel, and export to Excel or CSV.
- **Local language:** prices in ৳ with optional Bangla digits, and Bangla product names.
- **Scannable barcodes:** bars are snapped to whole printer dots (203, 300 or 600 dpi) so they scan reliably.

## Use it in the browser

Open the page, choose a design, and scan. Designs, products and settings stay in that browser on that PC. To move them to another PC, use **Settings → Save backup** there and **Restore backup** on the other PC.

Chrome shows its print window for every label until you set up direct printing. **Settings → Set up direct printing** makes a desktop shortcut that starts Chrome with kiosk printing, so labels go straight to the printer.

## Windows desktop app

The desktop app is the same tool packaged as a Windows program (64-bit Windows 10 or 11). It prints to the printer you choose, never shows a print window, keeps its own database, and saves a backup every day to `Documents\Quick Label\Backups`.

**Install:** run `Quick-Label-Setup.exe` (download it above, or build it with `npm run dist`, see [Build](#build)). It installs for the current Windows user and needs no administrator rights.
- If Windows says **"These files can't be opened"**, right-click the setup file, choose Properties, tick **Unblock**, and run it again.
- If it says **"Windows protected your PC"**, click **More info**, then **Run anyway**. This happens because the installer is not code-signed.

**First use:**

1. Install the label printer's Windows driver. In its Printing preferences, set the paper size to your label (for example 50 × 30 mm), choose gap or black-mark media, and run the printer's calibration.
2. In Quick Label, go to **Settings → Print to** and choose the printer. A design can use its own printer on the Label panel.
3. Print a calibration label from Settings. If it comes out sideways or upside down, set **If it prints turned** on the Label panel.

| What | Where |
|---|---|
| Designs, products, settings | `%APPDATA%\Quick Label` |
| Daily backups (last 14 days) | `Documents\Quick Label\Backups` |
| Program files | `%LOCALAPPDATA%\Programs\Quick Label` |

Uninstalling keeps your data and backups.

## macOS, Linux and Android apps

- **macOS 12 or later:** open the `.dmg` and drag Quick Label to Applications. The app is not notarized by Apple, so the first time macOS refuses to open it: open **System Settings → Privacy & Security** and click **Open Anyway**. It prints silently like the Windows app; set up the label printer in **System Settings → Printers** first.
- **Linux (Ubuntu, Debian, Mint):** `sudo apt install ./quick-label_amd64.deb`, then open Quick Label from the app menu. Set up the label printer in CUPS first. Starting at login is not available on Linux.
- **Android 10 or later:** open `Quick-Label.apk` on the phone or tablet and allow installing from that source. A USB or Bluetooth scanner types into it as on a PC. Android always shows its print screen: pick a printer that has an Android print service (most label printer brands publish one in the Play Store) and set the paper size to the label once. Exports and backups are saved to Downloads.

## Project layout

| Path | What it is |
|---|---|
| `web-src/` | Sources of the label tool: `shell.html`, `app.css`, `codes.js` (barcode and QR encoders, no libraries) and `app.js` |
| `docs/index.html` | The built page. GitHub Pages publishes this folder, and the desktop app bundles the same file |
| `main.js`, `preload.js` | The desktop app (Windows, macOS, Linux): window, silent printing, printer list, start at login, daily backups |
| `build/` | Desktop build script, NSIS installer script and icons |
| `android/` | The Android app: one WebView activity that bundles `docs/index.html` |
| `store/` | Google Play graphics: icon, feature graphic, phone and tablet screenshots |
| `docs/privacy.html` | Privacy policy, published at qlabel.rahimbangla.com/privacy.html |
| `docs/api.html` | Product API guide for developers of other systems, published at qlabel.rahimbangla.com/api.html |
| `.github/workflows/release.yml` | Builds all five downloads and publishes them as a GitHub release when you push a `v*` tag |

## Build

You need Node.js 18 or later. Each desktop app builds on its own OS: Windows needs NSIS 3 (`makensis`), macOS uses the built-in `hdiutil`, and Linux needs `dpkg-deb`. The Android app needs JDK 17, Gradle 9 and the Android SDK (API 36).

```
npm install
npm run web      # rebuild docs/index.html after you edit web-src/
npm start        # run the desktop app
npm run dist     # Windows: dist/Quick-Label-Setup.exe   macOS: dist/Quick-Label-mac-<arch>.dmg   Linux: dist/quick-label_amd64.deb
npm run android  # android/build/outputs/apk/release/*.apk (install directly) and bundle/release/*.aab (Google Play)
```

On a Mac, `QL_ARCH=x64 node build/build.mjs` builds the Intel app after `npm run dist` built the Apple-chip one.

**Release:** raise `version` in `package.json` (the Android version comes from it too), push, then push a tag: `git tag v1.0.1 && git push origin v1.0.1`. GitHub Actions builds all five apps and attaches them to a release, and the download links always serve the latest release. Installing a new version over the old one keeps everyone's data. Every push to `main` republishes the browser page on GitHub Pages within a few minutes.

**Android signing key (once):** Android installs an update only if it is signed with the same key as the installed app. Make a key and keep a copy somewhere safe:

```
keytool -genkeypair -keystore quicklabel.keystore -alias quicklabel -keyalg RSA -keysize 2048 -validity 10000
```

Then in GitHub, **Settings → Secrets and variables → Actions**, add `ANDROID_KEYSTORE_BASE64` (the file as base64: `base64 -w0 quicklabel.keystore`) and `ANDROID_KEYSTORE_PASSWORD`. Use the same password for the store and the key. Without them the APK and AAB are signed with a throwaway debug key: phones must uninstall the old version, losing its data, before installing a new one, and Google Play refuses the AAB. To build signed files on your own PC, set `QL_KEYSTORE` (path to the key file) and `QL_KEYSTORE_PASSWORD` before `npm run android`.

To remove the Windows warnings at install, sign `dist/win-unpacked/Quick Label.exe` and then the setup file with a code-signing certificate (`signtool sign /fd sha256 ...`).

---

© 2026 Quick Label. Developed by Abdur Rahim · [rahimbangla.com](https://rahimbangla.com)
