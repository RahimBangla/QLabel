# Quick Label (QLabel)

Design barcode labels and print them when you scan. It's made for supershop counters: scan a product and its label comes out of the label printer.

**Open it in your browser:** https://rahimbangla.github.io/QLabel/ (Chrome or Edge, nothing to install)

**Windows app:** prints straight to the label printer with no print window. See [Windows desktop app](#windows-desktop-app).

## What it does

- **Label designer:** text, product fields, barcodes (EAN-13, EAN-8, UPC-A, Code 128, Code 39), QR codes, lines, boxes and a logo. You can drag, resize and undo.
- **Ready designs:** price label 50 × 30, sticker 38 × 25, packed item with dates, shelf tag, two labels across a roll, and an A4 sheet of 65.
- **Scan modes:** scan and print, add to a print list, or just look up a product. A USB or Bluetooth scanner works anywhere on the page. Type `5*` before a code to print five.
- **Products:** import Excel (.xlsx) or CSV with column matching (Odoo exports match automatically), paste rows from Excel, and export to Excel or CSV.
- **Local language:** prices in ৳ with optional Bangla digits, and Bangla product names.
- **Scannable barcodes:** bars are snapped to whole printer dots (203, 300 or 600 dpi) so they scan reliably.

## Use it in the browser

Open the page, choose a design, and scan. Designs, products and settings stay in that browser on that PC. To move them to another PC, use **Settings → Save backup** there and **Restore backup** on the other PC.

Chrome shows its print window for every label until you set up direct printing. **Settings → Set up direct printing** makes a desktop shortcut that starts Chrome with kiosk printing, so labels go straight to the printer.

## Windows desktop app

The desktop app is the same tool packaged as a Windows program (64-bit Windows 10 or 11). It prints to the printer you choose, never shows a print window, keeps its own database, and saves a backup every day to `Documents\Quick Label\Backups`.

**Install:** run `Quick-Label-Setup-<version>.exe`, which `npm run dist` builds (see [Build](#build)). It installs for the current Windows user and needs no administrator rights.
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

## Project layout

| Path | What it is |
|---|---|
| `web-src/` | Sources of the label tool: `shell.html`, `app.css`, `codes.js` (barcode and QR encoders, no libraries) and `app.js` |
| `docs/index.html` | The built page. GitHub Pages publishes this folder, and the desktop app bundles the same file |
| `main.js`, `preload.js` | The Windows app: window, silent printing, printer list, start with Windows, daily backups |
| `build/` | Build script, NSIS installer script and icon |

## Build

You need Node.js 18 or later. Building the installer also needs NSIS 3 (`makensis`).

```
npm install
npm run web     # rebuild docs/index.html after you edit web-src/
npm start       # run the desktop app
npm run dist    # dist/Quick-Label-Setup-<version>.exe
```

To release a new version, raise `version` in `package.json` and run `npm run dist`. Installing the new setup over the old one keeps everyone's data. Every push to `main` republishes the browser page on GitHub Pages within a few minutes.

To remove the Windows warnings at install, sign `dist/win-unpacked/Quick Label.exe` and then the setup file with a code-signing certificate (`signtool sign /fd sha256 ...`).
