// Builds the Windows app (dist/win-unpacked) and its installer (dist/Quick-Label-Setup-<version>.exe).
// Needs Node 18+ and NSIS 3 (makensis). Run: npm install, then npm run dist.
// ELECTRON_ZIP=<path to electron-vX-win32-x64.zip> skips the Electron download.
// SKIP_INSTALLER=1 stops after dist/win-unpacked, which you can run directly.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import extract from 'extract-zip';
import asar from '@electron/asar';
import * as ResEdit from 'resedit';
import * as PE from 'pe-library';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const VERSION = pkg.version;
const ELECTRON = pkg.devDependencies.electron.replace(/^[^\d]*/, '');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(DIST, 'win-unpacked');
const STAGE = path.join(DIST, 'app');
const EXE = `${pkg.productName}.exe`;
const step = m => console.log('- ' + m);

async function electronZip() {
  if (process.env.ELECTRON_ZIP) return path.resolve(process.env.ELECTRON_ZIP);
  const { downloadArtifact } = await import('@electron/get');
  return downloadArtifact({ version: ELECTRON, platform: 'win32', arch: 'x64', artifactName: 'electron' });
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

step(`Electron ${ELECTRON} for 64-bit Windows`);
await extract(await electronZip(), { dir: OUT });
fs.rmSync(path.join(OUT, 'resources', 'default_app.asar'), { force: true });
for (const f of fs.readdirSync(path.join(OUT, 'locales'))) if (!/^(en-US|bn)\.pak$/.test(f)) fs.rmSync(path.join(OUT, 'locales', f));
fs.renameSync(path.join(OUT, 'electron.exe'), path.join(OUT, EXE));

step('Packing the app');
fs.mkdirSync(path.join(STAGE, 'docs'), { recursive: true });
for (const f of ['main.js', 'preload.js']) fs.copyFileSync(path.join(ROOT, f), path.join(STAGE, f));
fs.copyFileSync(path.join(ROOT, 'docs', 'index.html'), path.join(STAGE, 'docs', 'index.html'));
fs.copyFileSync(path.join(ROOT, 'build', 'icon.ico'), path.join(STAGE, 'icon.ico'));
fs.writeFileSync(path.join(STAGE, 'package.json'), JSON.stringify({ name: pkg.name, productName: pkg.productName, version: VERSION, description: pkg.description, main: 'main.js' }, null, 2));
await asar.createPackage(STAGE, path.join(OUT, 'resources', 'app.asar'));
fs.rmSync(STAGE, { recursive: true, force: true });

step('Setting the program icon and version');
const exePath = path.join(OUT, EXE);
const exe = PE.NtExecutable.from(fs.readFileSync(exePath), { ignoreCert: true });
const res = PE.NtExecutableResource.from(exe);
const ico = ResEdit.Data.IconFile.from(fs.readFileSync(path.join(ROOT, 'build', 'icon.ico')));
const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
if (!groups.length) throw new Error('No icon group found in electron.exe');
ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, groups[0].id, groups[0].lang, ico.icons.map(i => i.data));
const vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0];
const [a, b, c] = VERSION.split('.').map(n => parseInt(n, 10) || 0);
const langs = vi.getAllLanguagesForStringValues();
const lang = langs[0] || { lang: 1033, codepage: 1200 };
vi.setFileVersion(a, b, c, 0, lang.lang);
vi.setProductVersion(a, b, c, 0, lang.lang);
vi.setStringValues(lang, {
  ProductName: pkg.productName, FileDescription: pkg.productName, CompanyName: pkg.productName,
  InternalName: pkg.productName, OriginalFilename: EXE, FileVersion: VERSION, ProductVersion: VERSION, LegalCopyright: ''
});
vi.outputToResourceEntries(res.entries);
res.outputResource(exe);
fs.writeFileSync(exePath, Buffer.from(exe.generate()));

if (process.env.SKIP_INSTALLER) { step('Done: dist/win-unpacked (installer skipped)'); process.exit(0); }

step('Building the installer');
const outFile = path.join(DIST, `Quick-Label-Setup-${VERSION}.exe`);
const tries = [process.env.MAKENSIS, 'makensis', 'C:\\Program Files (x86)\\NSIS\\makensis.exe', 'C:\\Program Files\\NSIS\\makensis.exe'].filter(Boolean);
let built = false;
for (const m of tries) {
  try {
    execFileSync(m, ['-V2', `-DVERSION=${VERSION}`, `-DSRCDIR=${OUT}`, `-DOUTFILE=${outFile}`, path.join(ROOT, 'build', 'installer.nsi')], { stdio: 'inherit' });
    built = true; break;
  } catch (e) { if (e.code !== 'ENOENT') throw e; }
}
if (!built) throw new Error('makensis was not found. Install NSIS 3 from https://nsis.sourceforge.io and run again.');
step(`Done: ${path.relative(ROOT, outFile)} (${(fs.statSync(outFile).size / 1048576).toFixed(1)} MB)`);
