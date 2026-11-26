// Builds the desktop app for the OS it runs on, and its installer:
//   Windows: dist/win-unpacked and dist/Quick-Label-Setup.exe (needs NSIS 3, makensis)
//   macOS:   dist/mac-<arch>/Quick Label.app and dist/Quick-Label-mac-<arch>.dmg
//   Linux:   dist/linux-unpacked and dist/quick-label_<arch>.deb (needs dpkg-deb)
// Needs Node 18+. Run: npm install, then npm run dist.
// QL_ARCH=x64|arm64 picks the CPU (macOS builds both on one Mac this way).
// ELECTRON_ZIP=<path to electron-vX-<os>-<arch>.zip> skips the Electron download.
// SKIP_INSTALLER=1 stops after the unpacked app, which you can run directly.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import extract from 'extract-zip';
import asar from '@electron/asar';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const VERSION = pkg.version;
const ELECTRON = pkg.devDependencies.electron.replace(/^[^\d]*/, '');
const OS = process.platform;
const ARCH = process.env.QL_ARCH || (OS === 'win32' ? 'x64' : process.arch); // the Windows installer is 64-bit only
const COPYRIGHT = 'Copyright (c) 2026 Abdur Rahim. Developed by Abdur Rahim, rahimbangla.com';
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(DIST, { win32: 'win-unpacked', darwin: `mac-${ARCH}`, linux: 'linux-unpacked' }[OS] || OS);
const STAGE = path.join(DIST, 'app');
const APP = path.join(OUT, `${pkg.productName}.app`); // macOS bundle
const RES = OS === 'darwin' ? path.join(APP, 'Contents', 'Resources') : path.join(OUT, 'resources');
const run = (cmd, args) => execFileSync(cmd, args, { stdio: 'inherit' });
const step = m => console.log('- ' + m);
if (!['win32', 'darwin', 'linux'].includes(OS)) throw new Error(`No desktop build for ${OS}`);

async function electronZip() {
  if (process.env.ELECTRON_ZIP) return path.resolve(process.env.ELECTRON_ZIP);
  const { downloadArtifact } = await import('@electron/get');
  return downloadArtifact({ version: ELECTRON, platform: OS, arch: ARCH, artifactName: 'electron' });
}

// Only this target's folders, so a second macOS arch does not delete the first one's .dmg.
fs.rmSync(OUT, { recursive: true, force: true });
fs.rmSync(STAGE, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

step(`Electron ${ELECTRON} for ${OS} ${ARCH}`);
await extract(await electronZip(), { dir: OUT });
if (OS === 'darwin') fs.renameSync(path.join(OUT, 'Electron.app'), APP);
fs.rmSync(path.join(RES, 'default_app.asar'), { force: true });
if (OS !== 'darwin') {
  for (const f of fs.readdirSync(path.join(OUT, 'locales'))) if (!/^(en-US|bn)\.pak$/.test(f)) fs.rmSync(path.join(OUT, 'locales', f));
  if (OS === 'win32') fs.renameSync(path.join(OUT, 'electron.exe'), path.join(OUT, `${pkg.productName}.exe`));
  else fs.renameSync(path.join(OUT, 'electron'), path.join(OUT, pkg.name));
}

step('Packing the app');
fs.mkdirSync(path.join(STAGE, 'docs'), { recursive: true });
for (const f of ['main.js', 'preload.js']) fs.copyFileSync(path.join(ROOT, f), path.join(STAGE, f));
fs.copyFileSync(path.join(ROOT, 'docs', 'index.html'), path.join(STAGE, 'docs', 'index.html'));
for (const f of ['icon.ico', 'icon.png']) fs.copyFileSync(path.join(ROOT, 'build', f), path.join(STAGE, f));
fs.writeFileSync(path.join(STAGE, 'package.json'), JSON.stringify({ name: pkg.name, productName: pkg.productName, version: VERSION, description: pkg.description, author: pkg.author, main: 'main.js' }, null, 2));
// shortcut: @electron/asar 3.x resolves with its write stream still open; wait for it to close, or the
// installer step reads a half-written app.asar (re-check this if asar is upgraded).
const asarOut = await asar.createPackage(STAGE, path.join(RES, 'app.asar'));
if (asarOut && typeof asarOut.once === 'function' && !asarOut.closed) await new Promise((ok, fail) => asarOut.once('close', ok).once('error', fail));
fs.rmSync(STAGE, { recursive: true, force: true });

const done = file => step(`Done: ${path.relative(ROOT, file)} (${(fs.statSync(file).size / 1048576).toFixed(1)} MB)`);
if (OS === 'win32') await windows();
else if (OS === 'darwin') mac();
else linux();

async function windows() {
  step('Setting the program icon and version');
  const ResEdit = await import('resedit');
  const PE = await import('pe-library');
  const EXE = `${pkg.productName}.exe`;
  const exePath = path.join(OUT, EXE);
  const exe = PE.NtExecutable.from(fs.readFileSync(exePath), { ignoreCert: true });
  const res = PE.NtExecutableResource.from(exe);
  const ico = ResEdit.Data.IconFile.from(fs.readFileSync(path.join(ROOT, 'build', 'icon.ico')));
  const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
  if (!groups.length) throw new Error('No icon group found in electron.exe');
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, groups[0].id, groups[0].lang, ico.icons.map(i => i.data));
  const vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0];
  const [a, b, c] = VERSION.split('.').map(n => parseInt(n, 10) || 0);
  const lang = vi.getAllLanguagesForStringValues()[0] || { lang: 1033, codepage: 1200 };
  vi.setFileVersion(a, b, c, 0, lang.lang);
  vi.setProductVersion(a, b, c, 0, lang.lang);
  vi.setStringValues(lang, {
    ProductName: pkg.productName, FileDescription: pkg.productName, CompanyName: 'Abdur Rahim',
    InternalName: pkg.productName, OriginalFilename: EXE, FileVersion: VERSION, ProductVersion: VERSION, LegalCopyright: COPYRIGHT
  });
  vi.outputToResourceEntries(res.entries);
  res.outputResource(exe);
  fs.writeFileSync(exePath, Buffer.from(exe.generate()));

  if (process.env.SKIP_INSTALLER) return step(`Done: ${path.relative(ROOT, OUT)} (installer skipped)`);
  step('Building the installer');
  const outFile = path.join(DIST, 'Quick-Label-Setup.exe');
  const tries = [process.env.MAKENSIS, 'makensis', 'C:\\Program Files (x86)\\NSIS\\makensis.exe', 'C:\\Program Files\\NSIS\\makensis.exe'].filter(Boolean);
  for (const m of tries) {
    try {
      execFileSync(m, ['-V2', `-DVERSION=${VERSION}`, `-DSRCDIR=${OUT}`, `-DOUTFILE=${outFile}`, path.join(ROOT, 'build', 'installer.nsi')], { stdio: 'inherit' });
      return done(outFile);
    } catch (e) { if (e.code !== 'ENOENT') throw e; }
  }
  throw new Error('makensis was not found. Install NSIS 3 from https://nsis.sourceforge.io and run again.');
}

function mac() {
  step('Naming the app and setting its icon');
  const plist = path.join(APP, 'Contents', 'Info.plist');
  const keys = { CFBundleName: pkg.productName, CFBundleDisplayName: pkg.productName, CFBundleIdentifier: 'com.rahimbangla.quicklabel', CFBundleShortVersionString: VERSION, CFBundleVersion: VERSION, NSHumanReadableCopyright: COPYRIGHT, NSCameraUsageDescription: 'Quick Label uses the camera to scan barcodes and QR codes.' };
  for (const [k, v] of Object.entries(keys)) run('plutil', ['-replace', k, '-string', v, plist]);
  const set = path.join(DIST, `icon-${ARCH}.iconset`);
  fs.rmSync(set, { recursive: true, force: true });
  fs.mkdirSync(set);
  const png = path.join(ROOT, 'build', 'icon.png');
  for (const [name, px] of [['16x16', 16], ['16x16@2x', 32], ['32x32', 32], ['32x32@2x', 64], ['128x128', 128], ['128x128@2x', 256], ['256x256', 256]])
    execFileSync('sips', ['-z', String(px), String(px), png, '--out', path.join(set, `icon_${name}.png`)]);
  run('iconutil', ['-c', 'icns', set, '-o', path.join(RES, 'electron.icns')]);
  fs.rmSync(set, { recursive: true, force: true });
  // Changing the bundle breaks Electron's signature; an ad-hoc one lets Apple-chip Macs open it.
  run('codesign', ['--force', '--deep', '--sign', '-', APP]);

  if (process.env.SKIP_INSTALLER) return step(`Done: ${path.relative(ROOT, APP)} (disk image skipped)`);
  step('Building the disk image');
  fs.symlinkSync('/Applications', path.join(OUT, 'Applications'));
  const outFile = path.join(DIST, `Quick-Label-mac-${ARCH}.dmg`);
  run('hdiutil', ['create', '-volname', pkg.productName, '-srcfolder', OUT, '-ov', '-format', 'UDZO', outFile]);
  done(outFile);
}

function linux() {
  if (process.env.SKIP_INSTALLER) return step(`Done: ${path.relative(ROOT, OUT)} (package skipped)`);
  step('Building the .deb package');
  const arch = { x64: 'amd64', arm64: 'arm64' }[ARCH] || ARCH;
  const DEB = path.join(DIST, 'deb');
  const opt = path.join(DEB, 'opt', pkg.name);
  fs.rmSync(DEB, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(opt), { recursive: true });
  run('cp', ['-a', OUT, opt]);
  fs.chmodSync(path.join(opt, 'chrome-sandbox'), 0o4755); // Chromium's sandbox helper must be setuid root
  const write = (rel, text) => { const f = path.join(DEB, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
  write('DEBIAN/control', [
    `Package: ${pkg.name}`, `Version: ${VERSION}`, `Architecture: ${arch}`, 'Maintainer: Abdur Rahim', 'Homepage: https://rahimbangla.com',
    'Section: utils', 'Priority: optional',
    'Depends: libgtk-3-0 | libgtk-3-0t64, libnss3, libgbm1, libasound2 | libasound2t64, libcups2 | libcups2t64, xdg-utils',
    `Description: ${pkg.description}`, ` ${COPYRIGHT}`, ''
  ].join('\n'));
  write(`usr/share/applications/${pkg.name}.desktop`, [
    '[Desktop Entry]', `Name=${pkg.productName}`, 'Comment=Design and print barcode labels', `Exec=/opt/${pkg.name}/${pkg.name} %U`,
    `Icon=${pkg.name}`, 'Type=Application', 'Categories=Office;', ''
  ].join('\n'));
  write(`usr/share/icons/hicolor/256x256/apps/${pkg.name}.png`, fs.readFileSync(path.join(ROOT, 'build', 'icon.png')));
  const outFile = path.join(DIST, `${pkg.name}_${arch}.deb`);
  run('dpkg-deb', ['--root-owner-group', '--build', DEB, outFile]);
  fs.rmSync(DEB, { recursive: true, force: true });
  done(outFile);
}
