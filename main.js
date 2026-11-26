'use strict';
/* Quick Label desktop: one window running the label tool, with silent printing,
   printer list, start-at-login and daily backups provided over IPC. */
const { app, BrowserWindow, ipcMain, protocol, net, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

// app://quick-label/ gives the page a fixed, secure origin, so its IndexedDB data stays put across updates.
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }
]);

const WEB = path.join(__dirname, 'docs');
const AUMID = 'com.rahimbangla.quicklabel';
if (process.platform === 'win32') app.setAppUserModelId(AUMID); // Windows-only API
const ICON = path.join(__dirname, process.platform === 'win32' ? 'icon.ico' : 'icon.png');
let win = null;

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
  });
  app.whenReady().then(start);
  app.on('window-all-closed', () => app.quit());
}

function start() {
  protocol.handle('app', req => {
    const url = new URL(req.url);
    let rel = decodeURIComponent(url.pathname);
    if (!rel || rel === '/') rel = '/index.html';
    const file = path.normalize(path.join(WEB, rel));
    if (!file.startsWith(WEB + path.sep)) return new Response('Not found', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  // macOS needs the Edit menu for Cmd+C / Cmd+V / Cmd+Q to work in text boxes.
  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }]) : null);

  win = new BrowserWindow({
    width: 1366,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    show: false,
    title: 'Quick Label',
    icon: ICON,
    backgroundColor: '#d5dbe0',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false
    }
  });
  win.once('ready-to-show', () => {
    if (!process.env.QL_TEST) win.maximize();
    win.show();
  });
  win.loadURL('app://quick-label/index.html');

  const wc = win.webContents;
  // Never navigate away from the app; open web links in the normal browser.
  wc.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  wc.on('will-navigate', (e, url) => {
    if (url.startsWith('app://quick-label/')) return;
    e.preventDefault();
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
  });
  wc.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F12' || (input.control && input.shift && input.key.toLowerCase() === 'i')) { wc.toggleDevTools(); e.preventDefault(); }
    if (input.key === 'F5') { wc.reload(); e.preventDefault(); }
  });
  wc.on('render-process-gone', () => { if (win && !win.isDestroyed()) wc.reload(); });
  fixShortcuts();
}

// The installer makes plain shortcuts; give them the app's ID so a pinned taskbar icon and the
// running window share one taskbar button.
function fixShortcuts() {
  if (process.platform !== 'win32' || !app.isPackaged) return;
  const links = [
    path.join(app.getPath('desktop'), 'Quick Label.lnk'),
    path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Quick Label.lnk')
  ];
  for (const lnk of links) {
    try {
      if (!fs.existsSync(lnk)) continue;
      const cur = shell.readShortcutLink(lnk);
      if (path.resolve(cur.target).toLowerCase() !== path.resolve(process.execPath).toLowerCase()) continue;
      if (cur.appUserModelId !== AUMID) shell.writeShortcutLink(lnk, 'update', { appUserModelId: AUMID });
    } catch (err) { /* leave the shortcut as it is */ }
  }
}

/* ---------- IPC ---------- */
const backupDir = () => path.join(app.getPath('documents'), 'Quick Label', 'Backups');
const pad = n => String(n).padStart(2, '0');

ipcMain.handle('ql:info', () => ({ version: app.getVersion(), platform: process.platform, backups: backupDir() }));

ipcMain.handle('ql:printers', async e => {
  try {
    const list = await e.sender.getPrintersAsync();
    return list.map(p => ({ name: p.name, displayName: p.displayName || p.name, isDefault: !!p.isDefault }));
  } catch (err) {
    return [];
  }
});

// Silent print of the current page. The page has already laid out its labels in #print-root
// with an @page rule of the same size; pageSize is in microns, as Electron expects.
ipcMain.handle('ql:print', (e, o) => new Promise(resolve => {
  o = o || {};
  const um = mm => Math.max(353, Math.round((+mm || 0) * 1000));
  const opts = {
    silent: true,
    printBackground: true,
    landscape: false,
    margins: { marginType: 'none' },
    pageSize: { width: um(o.widthMm), height: um(o.heightMm) },
    scaleFactor: 100,
    pagesPerSheet: 1,
    copies: 1,
    collate: false
  };
  if (o.printer) opts.deviceName = String(o.printer);
  const dpi = +o.dpi;
  if (dpi >= 100 && dpi <= 1200) opts.dpi = { horizontal: dpi, vertical: dpi };
  try {
    e.sender.print(opts, (ok, reason) => resolve({ ok: !!ok, reason: reason || '' }));
  } catch (err) {
    resolve({ ok: false, reason: (err && err.message) || 'print failed' });
  }
}));

// Product API requests from the page (see docs/api.html). Made here, so the API needs no CORS setup.
ipcMain.handle('ql:http', async (e, r) => {
  try {
    r = r || {};
    const url = new URL(String(r.url));
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return { error: 'only http and https addresses work' };
    const post = r.method === 'POST', headers = {};
    for (const [k, v] of Object.entries(r.headers || {})) headers[String(k)] = String(v);
    const res = await net.fetch(url.href, { method: post ? 'POST' : 'GET', headers, body: post && r.body ? String(r.body) : undefined, signal: AbortSignal.timeout(30000) });
    return { status: res.status, text: await res.text() };
  } catch (err) {
    return { error: err && err.name === 'TimeoutError' ? 'the server did not answer within 30 seconds' : (err && err.message) || 'the request failed' };
  }
});

ipcMain.handle('ql:autostart', (e, on) => {
  try {
    if (typeof on === 'boolean') app.setLoginItemSettings({ openAtLogin: on });
    return !!app.getLoginItemSettings().openAtLogin;
  } catch (err) {
    return false;
  }
});

// One backup file per day in Documents\Quick Label\Backups, newest 14 kept.
ipcMain.handle('ql:backup', async (e, json) => {
  const dir = backupDir();
  await fs.promises.mkdir(dir, { recursive: true });
  const d = new Date();
  const name = `quick-label-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`;
  const file = path.join(dir, name);
  await fs.promises.writeFile(file + '.tmp', String(json), 'utf8');
  await fs.promises.rename(file + '.tmp', file);
  const old = (await fs.promises.readdir(dir)).filter(f => /^quick-label-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
  for (const f of old.slice(0, Math.max(0, old.length - 14))) await fs.promises.unlink(path.join(dir, f)).catch(() => {});
  return { ok: true, file };
});

ipcMain.handle('ql:openBackups', async () => {
  await fs.promises.mkdir(backupDir(), { recursive: true });
  return shell.openPath(backupDir());
});

// Test hook for automated checks only: QL_TEST=1 exposes print-to-PDF of the current page.
if (process.env.QL_TEST) {
  ipcMain.handle('ql:testPdf', async (e, o) => {
    const data = await e.sender.printToPDF({ printBackground: true, margins: { marginType: 'none' }, pageSize: { width: o.widthMm / 25.4, height: o.heightMm / 25.4 } });
    await fs.promises.writeFile(o.file, data);
    return true;
  });
}
