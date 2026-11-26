// Builds docs/index.html, the single-file label tool, from the files in web-src/.
// docs/index.html is the page GitHub Pages publishes and the page the desktop app bundles.
// Run: npm run web
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(SRC, '..', 'docs', 'index.html');
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');

// ZXing (MIT) decodes barcodes and QR codes from the camera; inlined so the page works offline.
const zxing = fs.readFileSync(path.join(SRC, '..', 'node_modules', '@zxing', 'library', 'umd', 'index.min.js'), 'utf8').replace(/\/\/# sourceMappingURL=.*$/m, '');
const page = read('shell.html')
  .replace('/*ZXING*/', () => zxing)
  .replace('/*CSS*/', () => read('app.css'))
  .replace('/*CODES*/', () => read('codes.js').replace("if (typeof module !== 'undefined') module.exports = Codes;", ''))
  .replace('/*APP*/', () => read('app.js'));
fs.writeFileSync(OUT, page);
console.log(`built ${path.relative(process.cwd(), OUT)} (${page.length.toLocaleString()} characters)`);
