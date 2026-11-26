{
'use strict';
/* ---------- small helpers ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const PXMM = 96 / 25.4, PTMM = 25.4 / 72, NS = 'http://www.w3.org/2000/svg';
const uid = () => Math.random().toString(36).slice(2, 10);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const r2 = v => Math.round(v * 100) / 100;
const f3 = v => String(Math.round(v * 1000) / 1000);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const isTyping = t => !!t && t.nodeType === 1 && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
const pad2 = n => String(n).padStart(2, '0');
const isoOf = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const todayISO = () => isoOf(new Date());
const addDays = (iso, n) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? isoOf(new Date(+m[1], +m[2] - 1, +m[3] + n)) : ''; };
const clone = o => JSON.parse(JSON.stringify(o));
const HOST = window.qlHost || null;
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

const I = (d, fill) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="${fill ? 'currentColor' : 'none'}" stroke="${fill ? 'none' : 'currentColor'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  printer: I('<path d="M7 8V3h10v5"/><path d="M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M7 13h10v8H7z"/>'),
  barcode: I('<path d="M3 5h2v14H3zM7 5h1v14H7zM10 5h2.5v14H10zM14.5 5h1v14h-1zM17.5 5h1v14h-1zM20 5h1.5v14H20z"/>', true),
  camera: I('<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>'),
  text: I('<path d="M5 6h14M12 6v13M9 19h6"/>'),
  field: I('<path d="M8.5 4C6.5 4 6 5 6 7v2.2c0 1.2-.8 2.3-2 2.8 1.2.5 2 1.6 2 2.8V17c0 2 .5 3 2.5 3M15.5 4c2 0 2.5 1 2.5 3v2.2c0 1.2.8 2.3 2 2.8-1.2.5-2 1.6-2 2.8V17c0 2-.5 3-2.5 3"/>'),
  qr: I('<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5zM14 20h2M20 14v2"/>'),
  line: I('<path d="M4 12h16"/>'),
  box: I('<rect x="4" y="5" width="16" height="14" rx="1.5"/>'),
  image: I('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>'),
  undo: I('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  redo: I('<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'),
  copy: I('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  trash: I('<path d="M4 7h16M10 11v6M14 11v6M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  up: I('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  down: I('<path d="M12 5v14M6 13l6 6 6-6"/>'),
  more: I('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>', true),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  x: I('<path d="M6 6l12 12M18 6L6 18"/>')
};

/* ---------- vocab ---------- */
const FONTS = {
  sans: 'Arial,"Helvetica Neue",Helvetica,"Nirmala UI","Noto Sans Bengali",sans-serif',
  narrow: '"Arial Narrow","Roboto Condensed","Liberation Sans Narrow","Nirmala UI",Arial,sans-serif',
  heavy: '"Arial Black","Segoe UI Black","Nirmala UI",Arial,sans-serif',
  serif: 'Georgia,"Times New Roman","Nirmala UI",serif',
  mono: 'Consolas,"Courier New","Liberation Mono",monospace',
  bangla: '"Nirmala UI","Noto Sans Bengali",SolaimanLipi,Kalpurush,Vrinda,Arial,sans-serif'
};
const FONT_NAMES = [['sans', 'Arial'], ['narrow', 'Arial Narrow'], ['heavy', 'Arial Black'], ['serif', 'Georgia'], ['mono', 'Consolas'], ['bangla', 'Bangla (Nirmala UI)']];
const FIELDS = [['name', 'Product name', '{name}'], ['price', 'Price', '{price}'], ['mrp', 'MRP', 'MRP {mrp}'], ['was', 'MRP, only when above price', 'MRP {was}'], ['save', 'You save (MRP minus price)', 'You save {save}'], ['unit', 'Unit or size', '{unit}'], ['barcode', 'Barcode number', '{barcode}'], ['sku', 'Code (SKU)', '{sku}'], ['pkd', 'Packed date', 'Packed {pkd}'], ['exp', 'Expiry date', 'Expiry {exp}'], ['shop', 'Shop name', '{shop}'], ['today', 'Today\u2019s date', '{today}']];
const STD = new Set(['barcode', 'name', 'price', 'mrp', 'unit', 'sku', 'pkd', 'exp', 'demo', 'shelf_days', 'id']);
const TYPE_NAMES = { text: 'Text', barcode: 'Barcode', qr: 'QR code', line: 'Line', box: 'Box', image: 'Logo or picture' };
const ADD_LABEL = { text: 'Text', field: 'Field', barcode: 'Barcode', qr: 'QR', line: 'Line', box: 'Box', image: 'Logo' };
const DATE_FMTS = ['DD/MM/YYYY', 'DD-MM-YYYY', 'DD.MM.YY', 'DD MMM YYYY', 'DD-MMM-YY', 'MMM YYYY', 'YYYY-MM-DD'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ROLL_SIZES = [[25, 15], [30, 20], [32, 25], [35, 25], [38, 25], [40, 25], [40, 30], [50, 25], [50, 30], [50, 40], [58, 30], [58, 40], [60, 40], [70, 35], [75, 50], [100, 50], [100, 75], [100, 100], [100, 150]];
const SHEETS = [
  { name: 'A4 · 65 labels, 38.1 × 21.2', w: 38.1, h: 21.2, cols: 5, rows: 13, top: 10.7, left: 4.65, gapX: 2.5, gapY: 0 },
  { name: 'A4 · 40 labels, 52.5 × 29.7', w: 52.5, h: 29.7, cols: 4, rows: 10, top: 0, left: 0, gapX: 0, gapY: 0 },
  { name: 'A4 · 24 labels, 63.5 × 33.9', w: 63.5, h: 33.9, cols: 3, rows: 8, top: 12.9, left: 7.2, gapX: 2.5, gapY: 0 },
  { name: 'A4 · 21 labels, 63.5 × 38.1', w: 63.5, h: 38.1, cols: 3, rows: 7, top: 15.15, left: 7.2, gapX: 2.5, gapY: 0 },
  { name: 'A4 · 14 labels, 99.1 × 38.1', w: 99.1, h: 38.1, cols: 2, rows: 7, top: 15.15, left: 4.65, gapX: 2.5, gapY: 0 }
];

/* ---------- designs ---------- */
const BASE = {
  text: { text: 'Text', font: 'sans', size: 9, bold: false, italic: false, strike: false, upper: false, align: 'center', valign: 'middle', wrap: false, fit: true, invert: false, hideEmpty: true },
  barcode: { value: '{barcode}', format: 'auto', showText: true, textSize: 7, align: 'center', quiet: true, hideEmpty: false },
  qr: { value: '{barcode}', ecc: 'M', hideEmpty: false },
  line: {},
  box: { border: 0.3, radius: 0.8, fill: false },
  image: { src: '', fit: 'contain', gray: true }
};
const mk = (type, o) => Object.assign({ id: uid(), type }, clone(BASE[type]), o);
const LAYOUT = { mode: 'roll', across: 1, gapX: 2, side: 0, pageW: 210, pageH: 297, cols: 5, rows: 13, top: 10.7, left: 4.65, gapY: 0, skip: 0, dpi: 203, offX: 0, offY: 0, rotate: 0, printer: '' };
const mkT = (name, w, h, layout, els) => ({ id: uid(), name, w, h, layout: Object.assign({}, LAYOUT, layout || {}), elements: els });
function builtins() {
  return [
    mkT('Price label 50 × 30', 50, 30, null, [
      mk('text', { x: 2, y: 1.2, w: 46, h: 7.6, text: '{name}', size: 10, bold: true, wrap: true }),
      mk('text', { x: 2, y: 9.2, w: 28, h: 6.6, text: '{price}', size: 16, bold: true, align: 'left' }),
      mk('text', { x: 30, y: 9.4, w: 18, h: 3.2, text: '{unit}', size: 7.5, align: 'right' }),
      mk('text', { x: 30, y: 12.6, w: 18, h: 3, text: 'MRP {was}', size: 6.5, align: 'right', strike: true }),
      mk('barcode', { x: 3, y: 16.4, w: 44, h: 12.6, textSize: 7 })
    ]),
    mkT('Barcode sticker 38 × 25', 38, 25, null, [
      mk('text', { x: 1.5, y: 1, w: 35, h: 6.2, text: '{name}', size: 7.5, bold: true, wrap: true }),
      mk('text', { x: 1.5, y: 7.2, w: 35, h: 4, text: '{price}', size: 10, bold: true }),
      mk('barcode', { x: 1, y: 11.4, w: 36, h: 12.8, textSize: 6.5 })
    ]),
    mkT('Packed item 50 × 40', 50, 40, null, [
      mk('text', { x: 2, y: 1.2, w: 46, h: 3.4, text: '{shop}', size: 7, bold: true }),
      mk('text', { x: 2, y: 4.8, w: 46, h: 7.6, text: '{name}', size: 10, bold: true, wrap: true }),
      mk('text', { x: 2, y: 12.8, w: 20, h: 3.4, text: 'Net {unit}', size: 7, align: 'left' }),
      mk('text', { x: 22, y: 12.3, w: 26, h: 5.4, text: '{price}', size: 13, bold: true, align: 'right' }),
      mk('line', { x: 2, y: 18.3, w: 46, h: 0.25 }),
      mk('text', { x: 2, y: 18.9, w: 23, h: 3.2, text: 'Packed {pkd}', size: 6.5, align: 'left' }),
      mk('text', { x: 25, y: 18.9, w: 23, h: 3.2, text: 'Expiry {exp}', size: 6.5, bold: true, align: 'right' }),
      mk('barcode', { x: 3, y: 22.8, w: 44, h: 15.8, textSize: 7.5 })
    ]),
    mkT('Shelf tag 70 × 35', 70, 35, null, [
      mk('text', { x: 3, y: 2.2, w: 39, h: 9, text: '{name}', size: 11, bold: true, wrap: true, align: 'left', valign: 'top' }),
      mk('text', { x: 3, y: 11.6, w: 39, h: 3.4, text: '{unit}', size: 8, align: 'left' }),
      mk('barcode', { x: 2, y: 16.2, w: 41, h: 16.8, textSize: 6.5 }),
      mk('text', { x: 44.5, y: 2, w: 23.5, h: 21.6, text: '{price}', size: 20, bold: true, invert: true, wrap: true }),
      mk('text', { x: 44.5, y: 24.6, w: 23.5, h: 3.6, text: 'MRP {was}', size: 7, strike: true }),
      mk('text', { x: 44.5, y: 29, w: 23.5, h: 3.8, text: '{shop}', size: 6.5, bold: true })
    ]),
    mkT('Twin roll 2 × 35 × 25', 35, 25, { across: 2, gapX: 2 }, [
      mk('text', { x: 1.5, y: 1, w: 32, h: 6.2, text: '{name}', size: 7.5, bold: true, wrap: true }),
      mk('text', { x: 1.5, y: 7.1, w: 32, h: 4, text: '{price}', size: 10, bold: true }),
      mk('barcode', { x: 1, y: 11.3, w: 33, h: 12.9, textSize: 6.5 })
    ]),
    mkT('A4 sheet, 65 labels', 38.1, 21.2, { mode: 'sheet', cols: 5, rows: 13, top: 10.7, left: 4.65, gapX: 2.5, gapY: 0, dpi: 600 }, [
      mk('text', { x: 1.5, y: 0.9, w: 35.1, h: 3.2, text: '{name}', size: 6.5, bold: true }),
      mk('barcode', { x: 1, y: 4.2, w: 36.1, h: 12.4, textSize: 6 }),
      mk('text', { x: 1.5, y: 16.9, w: 35.1, h: 3.4, text: '{price}', size: 7.5, bold: true })
    ])
  ];
}
function samples() {
  const s = [['200000100001', 'Pasteurized Milk', 90, 95, '1 L'], ['200000100002', 'Miniket Rice', 380, 395, '5 kg'], ['200000100003', 'Soybean Oil', 340, 350, '2 L'], ['200000100004', 'Red Lentil (Masoor Dal)', 135, 140, '1 kg'], ['200000100005', 'চিনিগুঁড়া চাল', 165, 170, '1 kg'], ['200000100006', 'Farm Fresh Eggs', 145, '', '12 pcs'], ['200000100007', 'Brown Bread', 70, 75, '400 g'], ['200000100008', 'Green Tea, 25 bags', 220, 240, '50 g']];
  const out = s.map((r, i) => ({ barcode: r[0] + Codes.gtinCheck(r[0]), name: r[1], price: String(r[2]), mrp: String(r[3]), unit: r[4], sku: 'SMP-' + pad2(i + 1), demo: true }));
  out.push({ barcode: 'PCK-0042', name: 'Chicken Breast, Boneless', price: '420', mrp: '', unit: '500 g', sku: 'PCK-0042', shelf_days: 3, demo: true });
  return out;
}

/* ---------- state ---------- */
const DEF = { shop: '', currency: '৳', decimals: '2', digits: 'en', dateFmt: 'DD/MM/YYYY', notFound: 'ask', beep: true, outline: false, grid: true, mode: 'print', copies: '1', resetQty: true, startTpl: '', importMap: {}, lastPrint: '', printer: '' };
const S = { settings: clone(DEF), templates: [], activeId: '', products: [], queue: [], recent: [], current: {}, qty: 1, sel: null, nf: null, scaleWith: true, lastQueue: null };
const tpl = () => S.templates.find(t => t.id === S.activeId) || S.templates[0];
const getEl = id => tpl().elements.find(e => e.id === id);
let byCode = new Map(), bySku = new Map();
function reindex() {
  byCode = new Map(); bySku = new Map();
  for (const p of S.products) {
    if (p.barcode) byCode.set(String(p.barcode).trim(), p);
    if (p.sku) bySku.set(String(p.sku).trim().toLowerCase(), p);
  }
}

/* ---------- storage ----------
   IndexedDB database "quick-label": a "kv" store for settings, designs, list and history,
   and a "products" store with one record per product (key = barcode, or sku:CODE when there
   is no barcode) plus sku and name indexes. Falls back to localStorage, then memory. */
const Store = (() => {
  let db = null, mode = 'memory', blocked = false;
  const mem = {};
  const open = () => new Promise(res => {
    let done = false;
    const fin = v => { if (!done) { done = true; res(v); } };
    setTimeout(() => fin(null), 3000);
    try {
      const rq = indexedDB.open('quick-label', 2);
      rq.onupgradeneeded = () => {
        const d = rq.result;
        if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv');
        if (!d.objectStoreNames.contains('products')) {
          const os = d.createObjectStore('products', { keyPath: 'id' });
          os.createIndex('sku', 'sku', { unique: false });
          os.createIndex('name', 'name', { unique: false });
        }
      };
      rq.onsuccess = () => { const d = rq.result; d.onversionchange = () => d.close(); fin(d); };
      rq.onerror = () => fin(null);
      rq.onblocked = () => { blocked = true; };
    } catch (e) { fin(null); }
  });
  const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  return {
    async init() {
      db = await open();
      if (db) mode = 'idb';
      else if (blocked) mode = 'memory';
      else { try { localStorage.setItem('ql.t', '1'); localStorage.removeItem('ql.t'); mode = 'ls'; } catch (e) { mode = 'memory'; } }
      return mode;
    },
    get blocked() { return blocked && !db; },
    get(k) {
      return new Promise(res => {
        try {
          if (mode === 'idb') { const r = db.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => res(r.result); r.onerror = () => res(undefined); }
          else if (mode === 'ls') { const v = localStorage.getItem('ql.' + k); res(v == null ? undefined : JSON.parse(v)); }
          else res(mem[k]);
        } catch (e) { res(undefined); }
      });
    },
    set(k, v) {
      return new Promise(res => {
        try {
          if (mode === 'idb') { const tx = db.transaction('kv', 'readwrite'); const os = tx.objectStore('kv'); if (v === undefined) os.delete(k); else os.put(v, k); tx.oncomplete = () => res(true); tx.onerror = tx.onabort = () => res(false); }
          else if (mode === 'ls') { if (v === undefined) localStorage.removeItem('ql.' + k); else localStorage.setItem('ql.' + k, JSON.stringify(v)); res(true); }
          else { mem[k] = v === undefined ? undefined : clone(v); res(true); }
        } catch (e) { res(false); }
      });
    },
    async products() {
      if (mode !== 'idb') { const v = await this.get('products'); return Array.isArray(v) ? v : []; }
      try { return await req(db.transaction('products').objectStore('products').getAll()); } catch (e) { return []; }
    },
    writeProducts(clear, gone, puts) {
      return new Promise(res => {
        try {
          const tx = db.transaction('products', 'readwrite'), os = tx.objectStore('products');
          if (clear) os.clear();
          gone.forEach(id => os.delete(id));
          puts.forEach(p => os.put(p));
          tx.oncomplete = () => res(true); tx.onerror = tx.onabort = () => res(false);
        } catch (e) { res(false); }
      });
    },
    get mode() { return mode; }
  };
})();
const saveT = {};
let saveWarned = false;
function persist(k) {
  markBackup();
  clearTimeout(saveT[k]);
  saveT[k] = setTimeout(() => { delete saveT[k]; flush(k); }, 250);
}
function flush(k) {
  Store.set(k, S[k]).then(ok => { if (!ok && !saveWarned) { saveWarned = true; toast('This browser would not save your changes. Use Settings, Save backup.', 'err'); } });
}
/* product writes are queued and sent to IndexedDB in one transaction */
const PQ = { puts: new Map(), gone: new Set(), clear: false, t: 0 };
const pid = p => p.barcode ? String(p.barcode).trim() : 'sku:' + String(p.sku || '').trim().toLowerCase();
function pSave(p, oldId) {
  const id = pid(p);
  if (oldId && oldId !== id) { PQ.puts.delete(oldId); PQ.gone.add(oldId); }
  p.id = id; PQ.gone.delete(id); PQ.puts.set(id, p);
  pFlushSoon();
}
function pDel(p) { const id = p.id || pid(p); PQ.puts.delete(id); PQ.gone.add(id); pFlushSoon(); }
function pReplaceAll(list) {
  PQ.clear = true; PQ.gone.clear(); PQ.puts.clear();
  list.forEach(p => { p.id = pid(p); PQ.puts.set(p.id, p); });
  pFlushSoon();
}
function pFlushSoon() { clearTimeout(PQ.t); PQ.t = setTimeout(pFlush, 150); }
async function pFlush() {
  markBackup();
  clearTimeout(PQ.t);
  const clear = PQ.clear, gone = Array.from(PQ.gone), puts = Array.from(PQ.puts.values());
  PQ.clear = false; PQ.gone.clear(); PQ.puts.clear();
  if (!clear && !gone.length && !puts.length) return;
  const ok = Store.mode === 'idb' ? await Store.writeProducts(clear, gone, puts) : await Store.set('products', S.products);
  if (!ok && !saveWarned) { saveWarned = true; toast('Products could not be saved. Use Settings, Save backup.', 'err'); }
  renderStore();
}
window.addEventListener('pagehide', () => { Object.keys(saveT).forEach(k => { clearTimeout(saveT[k]); delete saveT[k]; flush(k); }); pFlush(); });

/* ---------- formatting & fields ---------- */
const BN = '০১২৩৪৫৬৭৮৯';
const outDigits = s => S.settings.digits === 'bn' ? String(s).replace(/[0-9]/g, d => BN[d]) : String(s);
function num(v) {
  if (v == null || v === '') return null;
  const s = String(v).replace(/[০-৯]/g, c => BN.indexOf(c)).replace(/,/g, '').replace(/[^0-9.\-]/g, '');
  if (!/\d/.test(s)) return null;
  const n = parseFloat(s);
  return isFinite(n) ? n : null;
}
function money(v) {
  const n = num(v); if (n == null) return '';
  const d = +S.settings.decimals || 0;
  let s;
  try { s = n.toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d }); } catch (e) { s = n.toFixed(d); }
  return (S.settings.currency || '') + outDigits(s);
}
function fmtDate(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || '');
  if (!m) return v ? String(v) : '';
  const f = S.settings.dateFmt || 'DD/MM/YYYY';
  return outDigits(f.replace('YYYY', m[1]).replace('YY', m[1].slice(2)).replace('MMM', '\u0001').replace('MM', m[2]).replace('DD', m[3])).replace('\u0001', MON[+m[2] - 1]);
}
function fieldVal(key, d) {
  const k = key.trim().toLowerCase().replace(/[\s-]+/g, '_');
  switch (k) {
    case 'price': return money(d.price);
    case 'mrp': return money(d.mrp);
    case 'was': { const a = num(d.mrp), b = num(d.price); return a != null && b != null && a > b ? money(a) : ''; }
    case 'save': { const a = num(d.mrp), b = num(d.price); return a != null && b != null && a > b ? money(a - b) : ''; }
    case 'shop': return S.settings.shop || '';
    case 'today': case 'date': return fmtDate(todayISO());
    case 'pkd': case 'packed': return fmtDate(d.pkd);
    case 'exp': case 'expiry': return fmtDate(d.exp);
  }
  let v = d[k];
  if (v == null) { const kk = Object.keys(d).find(x => x.toLowerCase() === k); v = kk ? d[kk] : ''; }
  return v == null ? '' : String(v);
}
const PH = /\{([^{}]{1,40})\}/g;
function resolve(t, d) {
  let empty = false;
  const text = String(t == null ? '' : t).replace(PH, (_, k) => { const v = fieldVal(k, d); if (!v) empty = true; return v; });
  return { text, empty };
}
function extraKeys() {
  const s = new Set();
  for (const p of S.products.slice(0, 400)) for (const k in p) if (!STD.has(k)) s.add(k);
  return Array.from(s).slice(0, 24);
}

/* ---------- label rendering (same code for screen and paper) ---------- */
const HA = { left: 'flex-start', center: 'center', right: 'flex-end' }, VA = { top: 'flex-start', middle: 'center', bottom: 'flex-end' };
const boxCss = el => `position:absolute;left:${f3(el.x)}mm;top:${f3(el.y)}mm;width:${f3(el.w)}mm;height:${f3(el.h)}mm;`;
const fontCss = el => `font-family:${FONTS[el.font] || FONTS.sans};font-weight:${el.bold ? 700 : 400};font-style:${el.italic ? 'italic' : 'normal'};text-transform:${el.upper ? 'uppercase' : 'none'};line-height:1.12;`;
let measBox = null, measSpan = null;
const fitCache = new Map();
function fitSize(el, text) {
  const key = [el.w, el.h, el.size, el.font, el.bold, el.italic, el.upper, el.wrap, el.invert, text].join('\u0002');
  const hit = fitCache.get(key);
  if (hit !== undefined) return hit;
  const pad = el.invert ? 0.8 : 0;
  measBox.style.width = Math.max(0.5, el.w - pad * 2) + 'mm';
  measBox.style.height = el.h + 'mm';
  measSpan.style.cssText = fontCss(el) + (el.wrap ? 'display:block;white-space:pre-wrap;overflow-wrap:normal;word-break:normal;' : 'display:inline-block;white-space:pre;');
  measSpan.textContent = text || ' ';
  const bw = measBox.clientWidth + 0.5, bh = measBox.clientHeight + 0.5;
  const fits = s => { measSpan.style.fontSize = s + 'pt'; return measSpan.scrollWidth <= bw && measSpan.offsetHeight <= bh; };
  let v = el.size;
  if (!fits(v)) {
    let lo = 3, hi = v;
    if (!fits(lo)) v = lo;
    else { for (let i = 0; i < 9; i++) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; } v = Math.floor(lo * 4) / 4; }
  }
  if (fitCache.size > 4000) fitCache.clear();
  fitCache.set(key, v);
  return v;
}
function errBox(el, msg) { const d = document.createElement('div'); d.className = 'lerr'; d.style.cssText = boxCss(el); d.textContent = msg; return d; }
function svgBox(el) {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', `0 0 ${f3(el.w)} ${f3(el.h)}`);
  s.setAttribute('preserveAspectRatio', 'none');
  s.setAttribute('style', boxCss(el) + 'overflow:visible');
  s.setAttribute('shape-rendering', 'crispEdges');
  s.setAttribute('fill', '#000');
  s.setAttribute('font-family', 'Arial,Helvetica,sans-serif');
  return s;
}
function barGeo(enc, el, ctx) {
  const W = el.w, H = el.h, dot = 25.4 / (ctx.dpi || 203);
  const gt = enc.hr !== 'center', show = el.showText !== false;
  const useQ = gt || el.quiet !== false;
  const qL = useQ ? enc.quiet[0] : 0, qR = useQ ? enc.quiet[1] : 0;
  const n = enc.bits.length, units = qL + n + qR;
  let m = W / units, dots = 0;
  const k = Math.floor(W / units / dot + 1e-6);
  if (k >= 1) { m = k * dot; dots = k; }
  const bw = units * m;
  let x0 = el.align === 'left' ? 0 : el.align === 'right' ? W - bw : (W - bw) / 2;
  if (dots && ctx.ox != null) { const abs = ctx.ox + el.x + x0; x0 += Math.round(abs / dot) * dot - abs; }
  let fs = show ? (el.textSize || 7) * PTMM : 0;
  if (show && gt) fs = Math.min(fs, 6.4 * m / 0.56);
  if (show) fs = Math.min(fs, H * 0.4);
  const barH = Math.max(0.5, H - (show ? fs * 1.1 : 0));
  const tallH = gt && show ? Math.min(H - fs * 0.1, barH + fs * 0.5) : barH;
  const tall = enc.tall || [];
  let d = '';
  for (let i = 0; i < n;) {
    if (enc.bits[i] !== '1') { i++; continue; }
    let j = i; while (j < n && enc.bits[j] === '1') j++;
    const hh = tall.some(t => i >= t[0] && i < t[1]) ? tallH : barH, w = (j - i) * m;
    d += `M${f3(x0 + (qL + i) * m)} 0h${f3(w)}v${f3(hh)}h${f3(-w)}z`;
    i = j;
  }
  let txt = '';
  if (show) {
    const y = H - fs * 0.18, v = enc.text, X = u => x0 + (qL + u) * m;
    const T = (x, s, len, size) => `<text x="${f3(x)}" y="${f3(y)}" font-size="${f3(size || fs)}" text-anchor="middle"${len ? ` textLength="${f3(len)}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(s)}</text>`;
    // EAN/UPC: each digit sits under its own 7-module symbol, as on retail packs
    const run = (str, startMod) => str.split('').map((c, i) => T(X(startMod + i * 7 + 3.5), c)).join('');
    if (enc.hr === 'ean13') txt = T(X(-6), v[0]) + run(v.slice(1, 7), 3) + run(v.slice(7), 50);
    else if (enc.hr === 'ean8') txt = run(v.slice(0, 4), 3) + run(v.slice(4), 36);
    else if (enc.hr === 'upca') txt = T(X(-5), v[0], 0, fs * 0.75) + run(v.slice(1, 6), 10) + run(v.slice(6, 11), 50) + T(X(100), v[11], 0, fs * 0.75);
    else { const est = v.length * fs * 0.58, avail = n * m; txt = T(X(n / 2), v, est > avail ? avail : 0); }
  }
  const bg = `<rect x="${f3(Math.max(0, x0))}" y="0" width="${f3(Math.min(W, bw))}" height="${f3(H)}" fill="#fff"/>`;
  return { svg: bg + `<path d="${d}"/>` + (txt ? `<g shape-rendering="auto">${txt}</g>` : ''), m, dots, bw, type: enc.type, text: enc.text };
}
const qrMemo = new Map();
function qrCached(v, ecc) {
  const key = ecc + '|' + v;
  if (!qrMemo.has(key)) { if (qrMemo.size > 300) qrMemo.clear(); qrMemo.set(key, Codes.qr(v, ecc)); }
  return qrMemo.get(key);
}
const RENDER = {
  text(el, d) {
    const r = resolve(el.text, d);
    if (el.hideEmpty && r.empty) return null;
    const pad = el.invert ? 0.8 : 0;
    const box = document.createElement('div');
    box.style.cssText = boxCss(el) + `display:flex;overflow:hidden;align-items:${VA[el.valign] || 'center'};justify-content:${HA[el.align] || 'center'};padding:0 ${pad}mm;` + (el.invert ? 'background:#000;color:#fff;' : 'color:#000;');
    const sp = document.createElement('span');
    const size = el.fit ? fitSize(el, r.text) : el.size;
    sp.style.cssText = fontCss(el) + `font-size:${size}pt;text-align:${el.align || 'center'};text-decoration:${el.strike ? 'line-through' : 'none'};` + (el.wrap ? 'flex:1 1 auto;width:100%;white-space:pre-wrap;overflow-wrap:break-word;' : 'flex:none;white-space:pre;');
    sp.textContent = r.text;
    box.appendChild(sp);
    return box;
  },
  barcode(el, d, ctx, errs) {
    const v = resolve(el.value, d).text.trim();
    if (!v) { if (el.hideEmpty) return null; errs.push('The barcode has no data'); return errBox(el, 'No barcode data'); }
    let enc;
    try { enc = Codes.encode(v, el.format); } catch (e) { errs.push(e.message); return errBox(el, e.message); }
    const g = barGeo(enc, el, ctx);
    if (ctx.info) ctx.info[el.id] = g;
    const s = svgBox(el); s.innerHTML = g.svg; return s;
  },
  qr(el, d, ctx, errs) {
    const v = resolve(el.value, d).text.trim();
    if (!v) { if (el.hideEmpty) return null; errs.push('The QR code has no data'); return errBox(el, 'No QR data'); }
    let q;
    try { q = qrCached(v, el.ecc || 'M'); } catch (e) { errs.push(e.message); return errBox(el, e.message); }
    const N = q.size, side = Math.min(el.w, el.h), dot = 25.4 / (ctx.dpi || 203);
    let m = side / (N + 2);
    const k = Math.floor(side / (N + 2) / dot + 1e-6);
    if (k >= 1) m = k * dot;
    const x0 = (el.w - N * m) / 2, y0 = (el.h - N * m) / 2;
    let p = '';
    for (let y = 0; y < N; y++) {
      const row = q.modules[y];
      for (let x = 0; x < N;) {
        if (!row[x]) { x++; continue; }
        let j = x; while (j < N && row[j]) j++;
        p += `M${f3(x0 + x * m)} ${f3(y0 + y * m)}h${f3((j - x) * m)}v${f3(m)}h${f3(-(j - x) * m)}z`;
        x = j;
      }
    }
    if (ctx.info) ctx.info[el.id] = { qr: true, version: q.version, size: N, m };
    const s = svgBox(el); s.innerHTML = `<rect x="${f3(x0 - m)}" y="${f3(y0 - m)}" width="${f3((N + 2) * m)}" height="${f3((N + 2) * m)}" fill="#fff"/><path d="${p}"/>`; return s;
  },
  line(el) { const b = document.createElement('div'); b.style.cssText = boxCss(el) + 'background:#000'; return b; },
  box(el) {
    const b = document.createElement('div');
    b.style.cssText = boxCss(el) + `border:${f3(el.border || 0)}mm solid #000;border-radius:${f3(el.radius || 0)}mm;${el.fill ? 'background:#000;' : ''}`;
    return b;
  },
  image(el, d, ctx) {
    if (!el.src) {
      if (ctx.print) return null;
      const b = document.createElement('div'); b.className = 'lph'; b.style.cssText = boxCss(el); b.textContent = 'Logo'; return b;
    }
    const im = document.createElement('img');
    im.src = el.src; im.alt = ''; im.draggable = false;
    im.style.cssText = boxCss(el) + `object-fit:${el.fit || 'contain'};${el.gray ? 'filter:grayscale(1) contrast(1.15);' : ''}`;
    return im;
  }
};
function renderLabel(host, t, data, ctx) {
  host.textContent = '';
  const errs = [];
  for (const el of t.elements) {
    let node = null;
    try { node = RENDER[el.type] ? RENDER[el.type](el, data, ctx, errs) : null; }
    catch (e) { errs.push(e.message); node = errBox(el, e.message); }
    if (node) host.appendChild(node);
  }
  return errs;
}

/* ---------- canvas ---------- */
let zoom = 4, zoomMode = 'fit', INFO = {}, lastErrs = [], rq = 0;
function render() { if (!rq) rq = requestAnimationFrame(() => { rq = 0; renderCanvas(); }); }
function geom() {
  const t = tpl(), L = t.layout, sheet = L.mode === 'sheet';
  const across = sheet ? 1 : clamp(Math.round(L.across) || 1, 1, 6);
  const gx = sheet ? 0 : Math.max(0, +L.gapX || 0);
  const gv = sheet ? Math.max(0, +L.gapY || 0) : 3;
  const rowW = across * t.w + (across - 1) * gx;
  const margin = sheet ? 4 : 2.5, peek = clamp(t.h * 0.28, 4, 9);
  return { t, L, sheet, across, gx, gv, rowW, margin, peek, linerW: rowW + margin * 2, linerH: t.h + peek * 2 };
}
function fitZoom(g) {
  const st = $('#stage');
  const aw = st.clientWidth - 90, ah = st.clientHeight - 100;
  const z = Math.min(aw / (g.linerW * PXMM), ah / (g.linerH * PXMM));
  return clamp(Math.floor(z * 4) / 4, 0.5, 14);
}
function renderCanvas() {
  const g = geom(), t = g.t;
  if (zoomMode === 'fit') zoom = fitZoom(g);
  const z = zoom * PXMM;
  const strip = $('#strip'), liner = $('#liner'), track = $('#track');
  strip.style.width = g.linerW * z + 'px';
  strip.style.height = g.linerH * z + 'px';
  liner.className = 'liner' + (g.sheet ? ' sheet' : '');
  track.style.setProperty('--z', zoom);
  track.style.setProperty('--adv', (t.h + g.gv) + 'mm');
  track.style.width = g.linerW + 'mm';
  track.style.height = g.linerH + 'mm';
  track.textContent = '';
  INFO = {};
  lastErrs = [];
  for (let r = -1; r <= 1; r++) {
    for (let c = 0; c < g.across; c++) {
      const lab = document.createElement('div');
      lab.className = 'lbl';
      lab.style.cssText = `left:${f3(g.margin + c * (t.w + g.gx))}mm;top:${f3(g.peek + r * (t.h + g.gv))}mm;width:${t.w}mm;height:${t.h}mm`;
      if (r === 0) {
        const errs = renderLabel(lab, t, S.current, { dpi: t.layout.dpi, ox: c * (t.w + g.gx), info: c === 0 ? INFO : null });
        if (c === 0) lastErrs = errs;
      }
      track.appendChild(lab);
    }
  }
  const ov = $('#ov');
  ov.style.left = g.margin * z + 'px'; ov.style.top = g.peek * z + 'px';
  ov.style.width = t.w * z + 'px'; ov.style.height = t.h * z + 'px';
  ov.innerHTML = t.elements.map(el => {
    const w = el.w * z, h = el.h * z, bw = Math.max(w, 10), bh = Math.max(h, 10);
    const sel = el.id === S.sel;
    const hs = sel ? ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].map(k => `<span class="h" data-h="${k}"></span>`).join('') : '';
    return `<div class="ob${sel ? ' sel' : ''}" data-id="${esc(el.id)}" title="${esc(TYPE_NAMES[el.type] || '')}" style="left:${el.x * z - (bw - w) / 2}px;top:${el.y * z - (bh - h) / 2}px;width:${bw}px;height:${bh}px">${hs}</div>`;
  }).join('');
  drawRulers(g, z);
  $('#zoomLbl').textContent = zoomMode === 'fit' ? 'Fit' : Math.round(zoom * 100) + '%';
  renderFoot(g);
  updInfo();
}
function drawRulers(g, z) {
  const t = g.t, rx = $('#rulX'), ry = $('#rulY');
  const step = z >= 7 ? 1 : z >= 3 ? 2 : 5;
  const W = t.w * z, H = t.h * z;
  let sx = '', sy = '';
  for (let i = 0; i <= t.w + 1e-6; i += step) {
    const x = Math.round(i * z) + 0.5, big = i % 10 === 0, mid = i % 5 === 0;
    sx += `<line x1="${x}" x2="${x}" y1="${big ? 2 : mid ? 8 : 11}" y2="16"/>`;
    if (big && i < t.w - 2) sx += `<text x="${x + 3}" y="9">${i}</text>`;
  }
  for (let i = 0; i <= t.h + 1e-6; i += step) {
    const y = Math.round(i * z) + 0.5, big = i % 10 === 0, mid = i % 5 === 0;
    sy += `<line y1="${y}" y2="${y}" x1="${big ? 2 : mid ? 8 : 11}" x2="16"/>`;
    if (big && i > 0 && i < t.h - 2) sy += `<text x="0" y="${y - 3}">${i}</text>`;
  }
  rx.setAttribute('width', W + 2); rx.setAttribute('height', 16); rx.innerHTML = sx;
  rx.style.left = g.margin * z + 'px'; rx.style.top = '-21px';
  ry.setAttribute('width', 16); ry.setAttribute('height', H + 2); ry.innerHTML = sy;
  ry.style.left = '-21px'; ry.style.top = g.peek * z + 'px';
}
function renderFoot(g) {
  const t = g.t, L = t.layout;
  const media = g.sheet ? `A4 sheet, ${L.cols} × ${L.rows}` : g.across > 1 ? `${g.across} across on a ${r2(g.rowW + (+L.side || 0) * 2)} mm roll` : 'label roll';
  const parts = [`<span>${t.w} × ${t.h} mm</span>`, `<span>${media}</span>`, `<span>${L.dpi} dpi</span>`];
  const bc = t.elements.find(e => e.type === 'barcode' && INFO[e.id]);
  if (bc) { const i = INFO[bc.id]; parts.push(`<span>${esc(i.type)}, bars ${f3(i.m)} mm</span>`); }
  const p = byCode.get(String(S.current.barcode || ''));
  if (p && p.demo) parts.push('<span>Showing a sample product</span>');
  if (lastErrs.length) parts.push(`<span class="w">${esc(lastErrs[0])}</span>`);
  $('#foot').innerHTML = parts.join('');
}
function updInfo() {
  const box = $('#bcInfo'); if (!box) return;
  const el = S.sel && getEl(S.sel), g = el && INFO[el.id];
  if (!g) { box.innerHTML = ''; return; }
  let html, warn = false;
  if (g.qr) {
    html = `QR version ${g.version}: ${g.size} × ${g.size} squares of ${r2(g.m)} mm.`;
    if (g.m < 0.35) { warn = true; html += ' Squares under 0.35 mm can be hard to scan. Make the box bigger or the text shorter.'; }
  } else {
    html = `${esc(g.type)}: ${esc(g.text)}<br>Bar unit ${f3(g.m)} mm${g.dots ? ` = ${plural(g.dots, 'printer dot')}` : ''}, ${r2(g.bw)} mm wide with margins.`;
    const min = /EAN|UPC/.test(g.type) ? 0.264 : 0.19;
    if (g.m < min) { warn = true; html += /EAN|UPC/.test(g.type) ? ' Below the 0.264 mm EAN minimum. Widen the box if you can.' : ' Bars this thin may not scan. Widen the box or shorten the data.'; }
  }
  box.className = 'info' + (warn ? ' warn' : '');
  box.innerHTML = html;
}

/* ---------- inspector ---------- */
const numIn = (attr, k, v, step, unit, extra) => `<span class="nf${unit ? '' : ' nu'}"><input type="number" id="${attr}-${k}" data-${attr}="${k}" value="${v == null ? '' : r2(v)}" step="${step || 0.1}" ${extra || ''}>${unit ? `<i>${unit}</i>` : ''}</span>`;
const selIn = (attr, k, v, opts) => `<select id="${attr}-${k}" data-${attr}="${k}">${opts.map(([a, b]) => `<option value="${esc(a)}"${String(v) === String(a) ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>`;
const F = (lab, c, cls) => `<label class="fl${cls ? ' ' + cls : ''}"><span>${lab}</span>${c}</label>`;
const tog = (k, lab, on, cls, title) => `<button type="button" class="tog${cls ? ' ' + cls : ''}" data-tk="${k}" aria-pressed="${!!on}"${title ? ` title="${title}" aria-label="${title}"` : ''}>${lab}</button>`;
const seg = (attr, k, v, opts) => `<div class="seg full" role="group">${opts.map(([a, b]) => `<button type="button" data-${attr}="${k}" data-v="${a}" aria-pressed="${String(v) === String(a)}">${b}</button>`).join('')}</div>`;
function fieldOpts() {
  const ex = extraKeys();
  return '<option value="">Insert a field\u2026</option>' + FIELDS.map(([k, l]) => `<option value="${k}">${esc(l)}  {${k}}</option>`).join('') +
    (ex.length ? `<optgroup label="From your product list">${ex.map(k => `<option value="${esc(k)}">{${esc(k)}}</option>`).join('')}</optgroup>` : '');
}
const ICON_OF = { text: IC.text, barcode: IC.barcode, qr: IC.qr, line: IC.line, box: IC.box, image: IC.image };
function elLabel(el) {
  if (el.type === 'text') return (el.text || 'Text').replace(/\s+/g, ' ');
  if (el.type === 'barcode' || el.type === 'qr') return TYPE_NAMES[el.type] + ' ' + (el.value || '');
  return TYPE_NAMES[el.type];
}
function renderInsp() {
  const el = S.sel && getEl(S.sel);
  $('#insp').innerHTML = el ? elInsp(el) : labelInsp();
  updInfo();
}
function elInsp(el) {
  let h = `<div class="ih"><b>${TYPE_NAMES[el.type]}</b><span class="grow"></span>
    <button type="button" class="btn ib ghost" data-act="up" title="Bring forward" aria-label="Bring forward">${IC.up}</button>
    <button type="button" class="btn ib ghost" data-act="down" title="Send backward" aria-label="Send backward">${IC.down}</button>
    <button type="button" class="btn ib ghost" data-act="dup" title="Duplicate (Ctrl+D)" aria-label="Duplicate">${IC.copy}</button>
    <button type="button" class="btn ib ghost danger" data-act="del" title="Delete (Del)" aria-label="Delete">${IC.trash}</button></div>
    <div class="g4">${F('Left', numIn('k', 'x', el.x))}${F('Top', numIn('k', 'y', el.y))}${F('Width', numIn('k', 'w', el.w))}${F('Height', numIn('k', 'h', el.h))}</div>
    <p class="hint" style="margin-top:6px">Sizes in millimetres.</p>`;
  if (el.type === 'text') {
    h += `<div class="sub">Text</div><textarea id="k-text" data-k="text" rows="2" spellcheck="false">${esc(el.text)}</textarea>
      <select data-ins="k-text" aria-label="Insert a field" style="margin-top:6px">${fieldOpts()}</select>
      <div class="g2" style="margin-top:10px">${F('Font', selIn('k', 'font', el.font, FONT_NAMES))}${F('Size', numIn('k', 'size', el.size, 0.5, 'pt', 'min="3" max="120"'))}</div>
      <div class="togs">${tog('bold', '<b>B</b>', el.bold, 'sq', 'Bold')}${tog('italic', '<i>I</i>', el.italic, 'sq', 'Italic')}${tog('strike', '<s>S</s>', el.strike, 'sq', 'Strike through')}${tog('upper', 'AB', el.upper, 'sq', 'Capitals')}</div>
      <div class="sub">Align</div>${seg('sk', 'align', el.align, [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']])}
      <div style="height:6px"></div>${seg('sk', 'valign', el.valign, [['top', 'Top'], ['middle', 'Middle'], ['bottom', 'Bottom']])}
      <div class="togs" style="margin-top:12px">${tog('wrap', 'Wrap lines', el.wrap)}${tog('fit', 'Shrink to fit', el.fit)}${tog('invert', 'White on black', el.invert)}${tog('hideEmpty', 'Hide if a field is empty', el.hideEmpty)}</div>`;
  } else if (el.type === 'barcode') {
    const fmts = [['auto', 'Auto: EAN/UPC, else Code 128'], ['ean13', 'EAN-13'], ['ean8', 'EAN-8'], ['upca', 'UPC-A'], ['code128', 'Code 128'], ['code39', 'Code 39']];
    h += `<div class="sub">Barcode data</div><input type="text" id="k-value" data-k="value" value="${esc(el.value)}" spellcheck="false">
      <select data-ins="k-value" aria-label="Insert a field" style="margin-top:6px">${fieldOpts()}</select>
      <div class="g2" style="margin-top:10px">${F('Type', selIn('k', 'format', el.format, fmts), 'span2')}${F('Number size', numIn('k', 'textSize', el.textSize, 0.5, 'pt', 'min="3" max="30"'))}</div>
      <div class="sub">Place in its box</div>${seg('sk', 'align', el.align, [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']])}
      <div class="togs" style="margin-top:12px">${tog('showText', 'Show number', el.showText)}${/^(code128|code39|auto)$/.test(el.format) ? tog('quiet', 'Blank margins', el.quiet, '', 'Blank margins help scanners. EAN and UPC always keep them.') : ''}${tog('hideEmpty', 'Hide if empty', el.hideEmpty)}</div>
      <div id="bcInfo"></div>`;
  } else if (el.type === 'qr') {
    h += `<div class="sub">QR data</div><textarea id="k-value" data-k="value" rows="2" spellcheck="false">${esc(el.value)}</textarea>
      <select data-ins="k-value" aria-label="Insert a field" style="margin-top:6px">${fieldOpts()}</select>
      <div style="margin-top:10px">${F('Error correction', selIn('k', 'ecc', el.ecc, [['L', 'L: smallest code'], ['M', 'M: standard'], ['Q', 'Q: sturdier'], ['H', 'H: survives most damage']]))}</div>
      <div class="togs">${tog('hideEmpty', 'Hide if empty', el.hideEmpty)}</div><div id="bcInfo"></div>`;
  } else if (el.type === 'line') {
    h += `<div style="margin-top:12px">${F('Thickness', numIn('k', 'thick', Math.min(el.w, el.h), 0.05, 'mm', 'min="0.05"'))}</div>
      <p class="hint">Drag the end handles to change its length. A tall thin box makes a vertical line.</p>`;
  } else if (el.type === 'box') {
    h += `<div class="g2" style="margin-top:12px">${F('Border', numIn('k', 'border', el.border, 0.05, 'mm', 'min="0"'))}${F('Corners', numIn('k', 'radius', el.radius, 0.1, 'mm', 'min="0"'))}</div>
      <div class="togs">${tog('fill', 'Fill black', el.fill)}</div>`;
  } else if (el.type === 'image') {
    h += `<div class="row wrap" style="margin-top:12px"><button type="button" class="btn" data-act="img">${IC.image}${el.src ? 'Replace picture' : 'Choose picture'}</button></div>
      <div style="margin-top:10px">${F('Fit', selIn('k', 'fit', el.fit, [['contain', 'Whole picture'], ['cover', 'Fill the box'], ['fill', 'Stretch']]))}</div>
      <div class="togs">${tog('gray', 'Black and white', el.gray)}</div>
      <p class="hint">Thermal printers print one colour. Simple dark logos on white print best.</p>`;
  }
  return h;
}
function labelInsp() {
  const t = tpl(), L = t.layout, sheet = L.mode === 'sheet';
  let h = `<div class="ih"><b>Label</b></div>
    ${F('Design name', `<input type="text" id="t-name" data-t="name" value="${esc(t.name)}">`)}
    <div class="sub">Printed on</div>${seg('sl', 'mode', L.mode, [['roll', 'Label roll'], ['sheet', 'A4 sheet']])}`;
  if (!sheet) {
    const cur = t.w + 'x' + t.h;
    h += `<div class="g2" style="margin-top:10px">${F('Label size', `<select data-preset="roll" id="t-preset"><option value="">Custom</option>${ROLL_SIZES.map(([w, hh]) => `<option value="${w}x${hh}"${cur === w + 'x' + hh ? ' selected' : ''}>${w} × ${hh} mm</option>`).join('')}</select>`, 'span2')}
      ${F('Width', numIn('t', 'w', t.w, 0.5, 'mm', 'min="5" max="300"'))}${F('Height', numIn('t', 'h', t.h, 0.5, 'mm', 'min="5" max="300"'))}
      ${F('Labels across', numIn('l', 'across', L.across, 1, '', 'min="1" max="6"'))}${L.across > 1 ? F('Gap across', numIn('l', 'gapX', L.gapX, 0.5, 'mm', 'min="0"')) : ''}</div>`;
  } else {
    const si = SHEETS.findIndex(s => s.w === t.w && s.h === t.h && s.cols === +L.cols && s.rows === +L.rows);
    h += `<div class="g2" style="margin-top:10px">${F('Sheet', `<select data-preset="sheet" id="t-preset"><option value="">Custom</option>${SHEETS.map((s, i) => `<option value="${i}"${i === si ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select>`, 'span2')}
      ${F('Label width', numIn('t', 'w', t.w, 0.1, 'mm'))}${F('Label height', numIn('t', 'h', t.h, 0.1, 'mm'))}
      ${F('Columns', numIn('l', 'cols', L.cols, 1, '', 'min="1" max="20"'))}${F('Rows', numIn('l', 'rows', L.rows, 1, '', 'min="1" max="40"'))}
      ${F('Top margin', numIn('l', 'top', L.top, 0.1, 'mm'))}${F('Left margin', numIn('l', 'left', L.left, 0.1, 'mm'))}
      ${F('Gap across', numIn('l', 'gapX', L.gapX, 0.1, 'mm'))}${F('Gap down', numIn('l', 'gapY', L.gapY, 0.1, 'mm'))}
      ${F('Skip labels', numIn('l', 'skip', L.skip, 1, '', 'min="0"'), 'span2')}</div>
      <p class="hint">Skip reuses a half-used sheet: printing starts after that many labels.</p>`;
  }
  h += `<label class="chk"><input type="checkbox" id="scaleBox"${S.scaleWith ? ' checked' : ''}> Resize contents with the label</label>
    <div class="sub">Printer</div>
    <div class="g2">${HOST ? F('Print to', `<select data-l="printer" id="l-printer">${printerOpts(L.printer, true)}</select>`, 'span2') : ''}
    ${F('Resolution', selIn('l', 'dpi', L.dpi, [[203, '203 dpi, label printers'], [300, '300 dpi'], [600, '600 dpi, office printers']]), 'span2')}
    ${F('If it prints turned', selIn('l', 'rotate', L.rotate || 0, [[0, 'Print as designed'], [90, 'Turn 90° clockwise'], [180, 'Turn upside down'], [270, 'Turn 90° anticlockwise']]), 'span2')}
    ${F('Shift right', numIn('l', 'offX', L.offX, 0.1, 'mm'))}${F('Shift down', numIn('l', 'offY', L.offY, 0.1, 'mm'))}</div>
    <p class="hint">Bars are snapped to whole printer dots so they print sharp. Use the shifts if print lands off-centre.</p>
    <div class="sub">On this label</div>
    <ol class="layers">${t.elements.slice().reverse().map(el => `<li data-pick="${esc(el.id)}">${ICON_OF[el.type] || ''}<span>${esc(elLabel(el))}</span></li>`).join('') || '<li>Nothing yet. Add items from the toolbar.</li>'}</ol>
    <p class="hint">Click an item to edit it. Arrow keys nudge, Shift moves 2 mm, Delete removes, Ctrl+D duplicates.</p>`;
  return h;
}
function readVal(inp) {
  if (inp.type === 'number') { const v = parseFloat(inp.value); return isFinite(v) ? v : null; }
  if (inp.type === 'checkbox') return inp.checked;
  return inp.value;
}
function setElProp(el, k, v) {
  if (v === null) return;
  if (k === 'thick') { v = clamp(v, 0.05, 50); if (el.w >= el.h) el.h = v; else el.w = v; return; }
  if (k === 'x' || k === 'y') el[k] = r2(v);
  else if (k === 'w' || k === 'h') el[k] = r2(Math.max(0.2, v));
  else if (k === 'size') el.size = clamp(v, 3, 120);
  else if (k === 'textSize') el.textSize = clamp(v, 3, 30);
  else if (k === 'border' || k === 'radius') el[k] = clamp(v, 0, 20);
  else el[k] = v;
}
function resizeTpl(w, h) {
  const t = tpl();
  w = clamp(r2(w), 5, 300); h = clamp(r2(h), 5, 300);
  if (S.scaleWith && (w !== t.w || h !== t.h)) {
    const sx = w / t.w, sy = h / t.h, sf = Math.min(sx, sy);
    t.elements.forEach(e => {
      e.x = r2(e.x * sx); e.w = r2(e.w * sx); e.y = r2(e.y * sy); e.h = r2(e.h * sy);
      if (e.size) e.size = Math.max(3, Math.round(e.size * sf * 2) / 2);
      if (e.textSize) e.textSize = Math.max(4, Math.round(e.textSize * sf * 2) / 2);
    });
  }
  t.w = w; t.h = h;
}
function insertField(sel) {
  const k = sel.value; sel.value = '';
  const inp = document.getElementById(sel.dataset.ins), el = S.sel && getEl(S.sel);
  if (!k || !inp || !el) return;
  const s = inp.selectionStart == null ? inp.value.length : inp.selectionStart, e2 = inp.selectionEnd == null ? s : inp.selectionEnd;
  const ins = '{' + k + '}';
  inp.value = inp.value.slice(0, s) + ins + inp.value.slice(e2);
  el[inp.dataset.k] = inp.value;
  commit(); render();
  inp.focus(); inp.setSelectionRange(s + ins.length, s + ins.length);
}
function applyPreset(sel) {
  const t = tpl(), L = t.layout, v = sel.value;
  if (!v) return;
  if (sel.dataset.preset === 'roll') { const [w, h] = v.split('x').map(Number); resizeTpl(w, h); }
  else { const s = SHEETS[+v]; if (!s) return; resizeTpl(s.w, s.h); Object.assign(L, { cols: s.cols, rows: s.rows, top: s.top, left: s.left, gapX: s.gapX, gapY: s.gapY }); }
  commit(); renderInsp(); render();
}

/* ---------- history ---------- */
const H = { past: [], future: [], cur: '' };
function histReset() { H.past = []; H.future = []; H.cur = JSON.stringify(tpl()); updUndo(); }
function commit() {
  const s = JSON.stringify(tpl());
  if (s === H.cur) return;
  H.past.push(H.cur); if (H.past.length > 80) H.past.shift();
  H.cur = s; H.future = [];
  persist('templates'); updUndo();
}
let nudgeT = 0;
function commitSoon() { clearTimeout(nudgeT); nudgeT = setTimeout(commit, 400); }
function restore(s) {
  const t = JSON.parse(s), i = S.templates.findIndex(x => x.id === t.id);
  if (i < 0) return;
  S.templates[i] = t; H.cur = s;
  if (S.sel && !t.elements.some(e => e.id === S.sel)) S.sel = null;
  persist('templates'); renderTplSel(); renderInsp(); render(); updUndo();
}
function undo() { if (H.past.length) { H.future.push(H.cur); restore(H.past.pop()); } }
function redo() { if (H.future.length) { H.past.push(H.cur); restore(H.future.pop()); } }
function updUndo() { $('#undoBtn').disabled = !H.past.length; $('#redoBtn').disabled = !H.future.length; }

/* ---------- elements ---------- */
function select(id) { S.sel = id; renderInsp(); render(); }
function addEl(type, extra) {
  const t = tpl(), W = t.w, Hh = t.h;
  let o;
  if (type === 'text') o = { w: Math.min(W - 4, 32), h: Math.min(6, Hh / 3), size: 9 };
  else if (type === 'barcode') o = { w: Math.min(W - 4, 44), h: Math.min(Hh * 0.45, 14) };
  else if (type === 'qr') { const s = Math.min(W, Hh) * 0.6; o = { w: s, h: s }; }
  else if (type === 'line') o = { w: W - 4, h: 0.3 };
  else if (type === 'box') o = { w: W * 0.5, h: Hh * 0.4 };
  else { const s = Math.min(W, Hh) * 0.4; o = { w: s, h: s }; }
  Object.assign(o, extra || {});
  o.w = r2(o.w); o.h = r2(o.h); o.x = r2((W - o.w) / 2); o.y = r2((Hh - o.h) / 2);
  const el = mk(type, o);
  t.elements.push(el);
  S.sel = el.id;
  commit(); renderInsp(); render();
  if (type === 'image') pickImage(src => { el.src = src; commit(); renderInsp(); render(); });
  if (type === 'text' && !extra) setTimeout(() => { const ta = $('#k-text'); if (ta) { ta.focus(); ta.select(); } }, 30);
}
function elAction(a) {
  const t = tpl(), i = t.elements.findIndex(e => e.id === S.sel);
  if (i < 0) return;
  if (a === 'img') { pickImage(src => { const el = getEl(S.sel); if (el) { el.src = src; commit(); renderInsp(); render(); } }); return; }
  if (a === 'del') { t.elements.splice(i, 1); S.sel = null; }
  else if (a === 'dup') { const c = clone(t.elements[i]); c.id = uid(); c.x = r2(c.x + 1); c.y = r2(c.y + 1); t.elements.splice(i + 1, 0, c); S.sel = c.id; }
  else if (a === 'up' && i < t.elements.length - 1) t.elements.splice(i + 1, 0, t.elements.splice(i, 1)[0]);
  else if (a === 'down' && i > 0) t.elements.splice(i - 1, 0, t.elements.splice(i, 1)[0]);
  commit(); renderInsp(); render();
}
function updGeo(el) {
  ['x', 'y', 'w', 'h'].forEach(k => { const inp = document.getElementById('k-' + k); if (inp && document.activeElement !== inp) inp.value = r2(el[k]); });
  const th = document.getElementById('k-thick'); if (th && document.activeElement !== th) th.value = r2(Math.min(el.w, el.h));
}
function pickImage(cb) {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const sc = Math.min(1, 600 / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round((img.naturalWidth || 300) * sc)); c.height = Math.max(1, Math.round((img.naturalHeight || 300) * sc));
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/png'));
      };
      img.onerror = () => toast('That picture could not be opened', 'err');
      img.src = fr.result;
    };
    fr.readAsDataURL(f);
  };
  inp.click();
}

/* ---------- templates ---------- */
function renderTplSel() {
  $('#tplSel').innerHTML = S.templates.map(t => `<option value="${esc(t.id)}"${t.id === S.activeId ? ' selected' : ''}>${esc(t.name)}</option>`).join('');
  const st = $('#s-startTpl');
  if (st) { st.innerHTML = '<option value="">Last used</option>' + S.templates.map(t => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join(''); st.value = S.templates.some(t => t.id === S.settings.startTpl) ? S.settings.startTpl : ''; }
}
function useTpl(id) { S.activeId = id; S.sel = null; persist('activeId'); histReset(); zoomMode = 'fit'; renderTplSel(); renderInsp(); render(); }
function addTpl(t) { S.templates.push(t); persist('templates'); useTpl(t.id); }
function newTplModal() {
  openModal({
    title: 'New label design',
    body: `<div class="g2">${F('Name', '<input type="text" id="nt-name" value="New label" autofocus>', 'span2')}
      ${F('Printed on', '<select id="nt-mode"><option value="roll">Label roll</option><option value="sheet">A4 sheet</option></select>', 'span2')}
      ${F('Width', '<span class="nf"><input type="number" id="nt-w" value="50" step="0.5"><i>mm</i></span>')}${F('Height', '<span class="nf"><input type="number" id="nt-h" value="30" step="0.5"><i>mm</i></span>')}</div>
      <p class="hint">It starts with the product name and a barcode. Add more from the toolbar.</p>`,
    actions: [{ label: 'Cancel' }, {
      label: 'Create', primary: true, run: () => {
        const w = clamp(+$('#nt-w').value || 50, 5, 300), h = clamp(+$('#nt-h').value || 30, 5, 300), mode = $('#nt-mode').value;
        const t = mkT($('#nt-name').value.trim() || 'New label', w, h, mode === 'sheet' ? { mode: 'sheet', dpi: 600 } : null, [
          mk('text', { x: 1.5, y: 1, w: w - 3, h: r2(h * 0.25), text: '{name}', size: 9, bold: true, wrap: true }),
          mk('barcode', { x: 1.5, y: r2(h * 0.32), w: w - 3, h: r2(h * 0.62) })
        ]);
        addTpl(t);
      }
    }]
  });
}
function tplMenu(btn) {
  const t = tpl();
  openMenu(btn, [
    { label: 'New design', run: newTplModal },
    { label: 'Duplicate this design', run: () => { const c = clone(t); c.id = uid(); c.name = t.name + ' copy'; c.elements.forEach(e => { e.id = uid(); }); addTpl(c); } },
    { label: 'Rename', run: () => { S.sel = null; renderInsp(); render(); setTimeout(() => { const n = $('#t-name'); if (n) { n.focus(); n.select(); } }, 30); } },
    '-',
    { label: 'Save design to a file', run: () => download(t.name.replace(/[^\w\- ]+/g, '').trim() + '.label.json', JSON.stringify({ app: 'quick-label', design: t }, null, 1), 'application/json') },
    { label: 'Open design file', run: () => pickFile('.json', txt => { try { const o = JSON.parse(txt); const d = o.design || o; if (!d || !Array.isArray(d.elements) || !(d.w > 0) || !(d.h > 0)) throw 0; d.id = uid(); d.layout = Object.assign({}, LAYOUT, d.layout || {}); d.elements.forEach(e => { e.id = uid(); }); addTpl(d); toast('Design added'); } catch (e) { toast('That file is not a label design', 'err'); } }) },
    '-',
    { label: 'Delete this design', danger: true, run: async () => { if (S.templates.length < 2) { toast('Keep at least one design', 'err'); return; } if (!(await ask(`Delete “${t.name}”?`, 'Delete', true))) return; S.templates = S.templates.filter(x => x.id !== t.id); persist('templates'); useTpl(S.templates[0].id); } }
  ]);
}
function fieldMenu(btn) {
  const items = FIELDS.map(([k, l, txt]) => ({ label: l, hint: '{' + k + '}', run: () => addEl('text', fieldPreset(k, txt)) }));
  const ex = extraKeys();
  if (ex.length) { items.push('-'); ex.forEach(k => items.push({ label: k, hint: '{' + k + '}', run: () => addEl('text', { text: '{' + k + '}' }) })); }
  openMenu(btn, items);
}
function fieldPreset(k, txt) {
  const o = { text: txt };
  if (k === 'name') Object.assign(o, { bold: true, wrap: true, h: 7, size: 10 });
  if (k === 'price') Object.assign(o, { bold: true, size: 15, h: 6.5 });
  if (k === 'was') o.strike = true;
  if (k === 'shop') o.bold = true;
  return o;
}

/* ---------- data panel, list, recent, products ---------- */
function fromProduct(p) {
  const d = {};
  Object.keys(p).forEach(k => { if (k !== 'demo') d[k] = p[k]; });
  d.pkd = todayISO();
  if (!p.exp && +p.shelf_days > 0) d.exp = addDays(d.pkd, +p.shelf_days);
  return d;
}
function setCurrent(d) { S.current = d; renderData(); render(); }
const labelData = () => clone(S.current);
function renderData() {
  const d = S.current;
  $$('#dataForm [data-d]').forEach(inp => { const v = d[inp.dataset.d]; inp.value = v == null ? '' : v; });
  const ex = Object.keys(d).filter(k => !STD.has(k));
  $('#extra').innerHTML = ex.map(k => F(esc(k), `<input type="text" data-d="${esc(k)}" value="${esc(d[k])}">`)).join('');
  const nf = $('#nf');
  if (S.nf) {
    nf.hidden = false;
    nf.innerHTML = `<b>${esc(S.nf)}</b> is not in your product list. Type the name and price, then press Enter to print.<label class="chk"><input type="checkbox" id="nfSave" checked> Save it to products too</label>`;
  } else nf.hidden = true;
}
function maybeSaveNF(d) {
  if (!S.nf) return;
  const box = $('#nfSave');
  if (box && box.checked && d.barcode && (d.name || d.price)) { upsertProduct(d); toast('Saved to products: ' + (d.name || d.barcode)); }
  S.nf = null; renderData();
}
function upsertProduct(d) {
  const p = {};
  ['barcode', 'name', 'price', 'mrp', 'unit', 'sku'].forEach(k => { if (d[k] != null && String(d[k]).trim() !== '') p[k] = String(d[k]).trim(); });
  Object.keys(d).forEach(k => { if (!STD.has(k) && d[k] != null && d[k] !== '') p[k] = d[k]; });
  if (!p.barcode) { toast('Add a barcode first', 'err'); return false; }
  const ex = byCode.get(p.barcode);
  if (ex) { Object.assign(ex, p); delete ex.demo; pSave(ex); } else { S.products.unshift(p); pSave(p); }
  reindex(); renderProducts();
  return true;
}
function addQueue(d, qty) {
  const key = [d.barcode, d.name, d.price, d.mrp, d.exp].join('|');
  const ex = S.queue.find(q => q.key === key);
  if (ex) ex.qty = Math.min(999, ex.qty + qty);
  else S.queue.push({ id: uid(), key, data: clone(d), qty });
  persist('queue'); renderQueue();
  toast(`On the list: ${d.name || d.barcode || 'label'} × ${ex ? ex.qty : qty}`);
}
function renderQueue() {
  const total = S.queue.reduce((a, q) => a + q.qty, 0);
  $('#qCount').textContent = total ? total : '';
  $('#qTotal').textContent = plural(total, 'label');
  $('#qEmpty').hidden = S.queue.length > 0;
  $('#qPrint').disabled = !total;
  $('#qClear').disabled = !S.queue.length;
  $('#queue').innerHTML = S.queue.map(q => `<li data-qid="${q.id}"><div class="pm"><b>${esc(q.data.name || q.data.barcode || 'Label')}</b><span>${esc(q.data.barcode || '')}${q.data.price ? ' · ' + esc(money(q.data.price)) : ''}</span></div><input class="q" type="number" min="1" max="999" value="${q.qty}" data-qi aria-label="Copies"><button type="button" class="btn ib ghost" data-qx aria-label="Remove">${IC.x}</button></li>`).join('');
  updPrintBtn();
}
function pushRecent(items) {
  const now = new Date(), at = pad2(now.getHours()) + ':' + pad2(now.getMinutes());
  items.slice(0, 12).forEach(it => S.recent.unshift({ id: uid(), at, qty: it.qty, data: clone(it.data) }));
  S.recent = S.recent.slice(0, 12);
  persist('recent'); renderRecent();
}
function renderRecent() {
  $('#recent').innerHTML = S.recent.length ? S.recent.map(r => `<li data-rid="${r.id}"><div class="pm" data-rl><b>${esc(r.data.name || r.data.barcode || 'Label')}</b><span>${r.qty} × at ${r.at}${r.data.barcode ? ' · ' + esc(r.data.barcode) : ''}</span></div><button type="button" class="btn ib ghost" data-rp aria-label="Print again" title="Print again">${IC.printer}</button></li>`).join('') : '<li class="more">Nothing printed yet today.</li>';
}
function renderProducts() {
  const q = $('#pSearch').value.trim().toLowerCase(), all = S.products;
  let list = all.map((p, i) => [p, i]);
  if (q) list = list.filter(([p]) => String(p.name || '').toLowerCase().includes(q) || String(p.barcode || '').toLowerCase().includes(q) || String(p.sku || '').toLowerCase().includes(q));
  $('#pCount').textContent = q ? `${list.length} of ${plural(all.length, 'product')}` : `${plural(all.length, 'product')} saved ${HOST ? 'on this PC' : 'in this browser'}`;
  renderStore();
  $('#pDemo').hidden = !all.some(p => p.demo);
  $('#plist').innerHTML = list.slice(0, 200).map(([p, i]) => `<li data-i="${i}"><div class="pm" title="Show on the label"><b>${esc(p.name || '(no name)')}</b><span>${p.price ? `<i class="pr">${esc(money(p.price))}</i> · ` : ''}${esc(p.barcode || p.sku || '')}${p.unit ? ' · ' + esc(p.unit) : ''}</span></div><button type="button" class="btn ib pq" data-pa="print" aria-label="Print now" title="Print now">${IC.printer}</button><button type="button" class="btn ib ghost" data-pa="queue" aria-label="Add to print list" title="Add to print list">${IC.plus}</button><button type="button" class="btn ib ghost" data-pa="del" aria-label="Delete product" title="Delete">${IC.x}</button></li>`).join('') +
    (list.length > 200 ? `<li class="more">Showing 200 of ${list.length}. Search to narrow it down.</li>` : '') +
    (!all.length ? '<li class="more">No products yet. Import an Excel or CSV file, paste rows, or add one.</li>' : '');
}
function findProduct(code) {
  const c = code.trim();
  if (byCode.has(c)) return byCode.get(c);
  if (/^\d{12}$/.test(c) && byCode.has('0' + c)) return byCode.get('0' + c);
  if (/^0\d{12}$/.test(c) && byCode.has(c.slice(1))) return byCode.get(c.slice(1));
  return bySku.get(c.toLowerCase()) || null;
}

/* ---------- import: Excel (.xlsx) or CSV, with column mapping ---------- */
const SYN = {
  barcode: ['barcode', 'bar_code', 'ean', 'ean13', 'ean_13', 'upc', 'gtin', 'barcode_number', 'product_barcode', 'code'],
  sku: ['internal_reference', 'default_code', 'sku', 'reference', 'ref', 'item_code', 'product_code', 'article', 'article_no'],
  name: ['name', 'product_name', 'display_name', 'product', 'item_name', 'item', 'title', 'description', 'product_description'],
  price: ['sales_price', 'sale_price', 'selling_price', 'list_price', 'price', 'unit_price', 'retail_price', 'rate', 'sp'],
  mrp: ['mrp', 'max_retail_price', 'maximum_retail_price', 'regular_price', 'compare_price', 'compare_at_price', 'old_price'],
  unit: ['unit', 'uom', 'uom_id', 'unit_of_measure', 'size', 'pack_size', 'net_weight', 'weight', 'volume'],
  exp: ['expiry_date', 'expiry', 'exp_date', 'exp', 'expiration_date', 'best_before', 'use_by'],
  shelf_days: ['shelf_life_days', 'shelf_life', 'shelf_days', 'expiry_days', 'exp_days', 'life_days']
};
const KNOWN = new Set([].concat(...Object.values(SYN)));
const TARGETS = [['barcode', 'Barcode'], ['name', 'Product name'], ['price', 'Price'], ['mrp', 'MRP'], ['unit', 'Unit or size'], ['sku', 'Code (SKU)'], ['exp', 'Expiry date'], ['shelf_days', 'Shelf life in days']];
const EXPORT_HEAD = { barcode: 'Barcode', name: 'Name', price: 'Price', mrp: 'MRP', unit: 'Unit', sku: 'SKU', exp: 'Expiry date', shelf_days: 'Shelf life days' };
const headOf = k => EXPORT_HEAD[k] || k.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());
const keyOf = h => String(h == null ? '' : h).trim().toLowerCase().replace(/[^a-z0-9ঀ-৿]+/g, '_').replace(/^_+|_+$/g, '');
const cellText = v => { v = String(v == null ? '' : v).trim(); return /^false$/i.test(v) ? '' : v; };
const colLetter = i => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
function parseCSV(text) {
  text = text.replace(/^﻿/, '');
  const first = text.split(/\r?\n/, 1)[0] || '';
  const delim = ['\t', ';', ','].map(d => [d, first.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = [];
  let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"' && f === '') q = true;
    else if (c === delim) { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows;
}
/* A small .xlsx reader: zip directory, the browser's own deflate, and XML parsing. */
async function unzip(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(buf), td = new TextDecoder();
  let e = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65558); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('This file is not a valid Excel workbook. Save it again as .xlsx or CSV.');
  const files = {}, n = dv.getUint16(e + 10, true);
  let off = dv.getUint32(e + 16, true);
  for (let k = 0; k < n && off + 46 <= u8.length && dv.getUint32(off, true) === 0x02014b50; k++) {
    const nl = dv.getUint16(off + 28, true), xl = dv.getUint16(off + 30, true), cl = dv.getUint16(off + 32, true);
    files[td.decode(u8.subarray(off + 46, off + 46 + nl)).toLowerCase()] = { m: dv.getUint16(off + 10, true), size: dv.getUint32(off + 20, true), at: dv.getUint32(off + 42, true) };
    off += 46 + nl + xl + cl;
  }
  return async name => {
    const f = files[name.toLowerCase()];
    if (!f) return null;
    const start = f.at + 30 + dv.getUint16(f.at + 26, true) + dv.getUint16(f.at + 28, true);
    const data = u8.subarray(start, start + f.size);
    if (f.m === 0) return td.decode(data);
    if (f.m !== 8) throw new Error('This workbook is packed in a way this browser cannot read. Save it as CSV.');
    if (typeof DecompressionStream === 'undefined') throw new Error('This browser is too old to open .xlsx files. Update Chrome or Edge, or save the sheet as CSV.');
    return td.decode(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  };
}
const xtags = (node, name) => Array.from(node.getElementsByTagNameNS('*', name));
const colNum = ref => { let n = 0; for (const ch of ref) { const c = ch.charCodeAt(0); if (c < 65 || c > 90) break; n = n * 26 + c - 64; } return n - 1; };
async function readXlsx(buf) {
  const read = await unzip(buf), xml = s => new DOMParser().parseFromString(s, 'application/xml');
  const wbs = await read('xl/workbook.xml');
  if (!wbs) throw new Error('This file is not an Excel .xlsx workbook. Save it as .xlsx or CSV.');
  const rels = {}, rs = await read('xl/_rels/workbook.xml.rels');
  if (rs) xtags(xml(rs), 'Relationship').forEach(r => { rels[r.getAttribute('Id')] = r.getAttribute('Target'); });
  const ssx = await read('xl/sharedStrings.xml');
  const ss = ssx ? xtags(xml(ssx), 'si').map(si => xtags(si, 't').filter(t => !t.parentNode || t.parentNode.localName !== 'rPh').map(t => t.textContent).join('')) : [];
  const sheets = [], list = xtags(xml(wbs), 'sheet');
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    const rid = s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || s.getAttribute('r:id');
    const target = rels[rid] || 'worksheets/sheet' + (i + 1) + '.xml';
    const sx = await read(target.charAt(0) === '/' ? target.slice(1) : 'xl/' + target.replace(/^\.\//, ''));
    if (!sx) continue;
    const rows = [];
    xtags(xml(sx), 'row').forEach(r => {
      const ri = (parseInt(r.getAttribute('r'), 10) || rows.length + 1) - 1, row = [];
      let ci = 0;
      xtags(r, 'c').forEach(c => {
        const ref = c.getAttribute('r'), t = c.getAttribute('t');
        if (ref) ci = colNum(ref);
        let v;
        if (t === 'inlineStr') v = xtags(c, 't').map(x => x.textContent).join('');
        else { const ve = xtags(c, 'v')[0]; v = ve ? ve.textContent : ''; if (t === 's') v = ss[+v] == null ? '' : ss[+v]; else if (t === 'b') v = v === '1' ? 'TRUE' : 'FALSE'; }
        row[ci++] = v;
      });
      rows[ri] = Array.from(row, x => x == null ? '' : x);
    });
    sheets.push({ name: s.getAttribute('name') || 'Sheet ' + (i + 1), rows: Array.from(rows, r => r || []) });
  }
  return { sheets };
}
async function readBook(file) {
  const buf = await file.arrayBuffer(), b = new Uint8Array(buf.slice(0, 4));
  if (b[0] === 0x50 && b[1] === 0x4b) return readXlsx(buf);
  if (b[0] === 0xd0 && b[1] === 0xcf) throw new Error('Old .xls files cannot be read here. In Excel choose Save As, then Excel Workbook (.xlsx) or CSV.');
  let text;
  try { text = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { text = new TextDecoder('windows-1252').decode(buf); }
  return { sheets: [{ name: file.name || 'CSV file', rows: parseCSV(text) }] };
}
async function importFile(file) {
  if (!file) return;
  if (!/\.(xlsx|xlsm|csv|tsv|txt|xls)$/i.test(file.name || '')) { toast('Choose an Excel (.xlsx) or CSV file', 'err'); return; }
  toast('Reading ' + file.name + '…');
  try { startImport(await readBook(file), file.name); } catch (e) { toast(e.message || 'That file could not be read', 'err'); }
}
const validGtin = v => /^(\d{8}|\d{12,14})$/.test(v) && Codes.gtinCheck(v.slice(0, -1)) === +v.slice(-1);
function fixCode(v) {
  v = String(v || '').replace(/\s+/g, '');
  if (/^\d+\.0+$/.test(v)) v = v.replace(/\.0+$/, '');
  if (/^\d{11,12}$/.test(v) && !validGtin(v) && validGtin('0' + v)) v = '0' + v;
  return v;
}
function toISO(v) {
  v = cellText(v); if (!v) return '';
  if (/^\d{5}(\.\d+)?$/.test(v)) { const n = Math.floor(+v); if (n > 20000 && n < 80000) return new Date(Date.UTC(1899, 11, 30) + n * 864e5).toISOString().slice(0, 10); }
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(v);
  if (m) return m[1] + '-' + pad2(m[2]) + '-' + pad2(m[3]);
  m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})$/.exec(v);
  if (m) { let y = +m[3]; if (y < 100) y += 2000; return y + '-' + pad2(m[2]) + '-' + pad2(m[1]); }
  return v;
}
function headerRow(rows) {
  let best = -1, score = 0;
  for (let i = 0; i < Math.min(12, rows.length); i++) {
    const s = (rows[i] || []).filter(c => KNOWN.has(keyOf(c))).length;
    if (s > score) { score = s; best = i; }
  }
  if (best < 0) best = Math.max(0, rows.findIndex(r => (r || []).filter(c => cellText(c)).length >= 2));
  return best;
}
function guessMap(head) {
  const keys = head.map(keyOf), used = new Set(), map = {}, saved = S.settings.importMap || {};
  TARGETS.forEach(([t]) => { const i = saved[t] ? keys.indexOf(saved[t]) : -1; if (i >= 0 && !used.has(i)) { map[t] = i; used.add(i); } });
  ['barcode', 'sku', 'name', 'price', 'mrp', 'unit', 'exp', 'shelf_days'].forEach(t => {
    if (map[t] !== undefined) return;
    map[t] = '';
    for (const s of SYN[t]) { const i = keys.findIndex((k, j) => k === s && !used.has(j)); if (i >= 0) { map[t] = i; used.add(i); return; } }
  });
  return map;
}
let IMP = null;
const impIdx = () => k => (IMP.map[k] === '' || IMP.map[k] == null) ? -1 : +IMP.map[k];
function startImport(book, label) {
  const sheets = book.sheets.filter(s => s.rows.some(r => r && r.some(c => cellText(c))));
  if (!sheets.length) { toast('No rows found in that file', 'err'); return; }
  let si = 0, best = -1;
  sheets.forEach((s, i) => { const sc = (s.rows[headerRow(s.rows)] || []).filter(c => KNOWN.has(keyOf(c))).length; if (sc > best) { best = sc; si = i; } });
  IMP = { sheets, si, hr: 0, head: [], data: [], map: {}, keep: [], mode: 'merge', label };
  $('#toast').className = '';
  impSheet(si);
  openModal({ title: 'Import products', wide: true, body: '<div id="imp"></div>', actions: [{ label: 'Cancel', run: () => { IMP = null; } }, { label: 'Import', primary: true, run: runImport }] });
  renderImp();
}
function impSheet(i) { IMP.si = i; IMP.hr = headerRow(IMP.sheets[i].rows); impHead(); }
function impHead() {
  const rows = IMP.sheets[IMP.si].rows;
  IMP.head = Array.from(rows[IMP.hr] || [], h => cellText(h));
  IMP.data = rows.slice(IMP.hr + 1).filter(r => r && r.some(c => cellText(c)));
  IMP.map = guessMap(IMP.head);
  IMP.keep = IMP.head.map(h => !!keyOf(h));
}
function renderImp() {
  const box = $('#imp'); if (!box || !IMP) return;
  const sh = IMP.sheets[IMP.si], head = IMP.head, idx = impIdx();
  const name = i => head[i] || 'Column ' + colLetter(i);
  const opts = v => '<option value="">Not in file</option>' + head.map((h, i) => `<option value="${i}"${String(v) === String(i) ? ' selected' : ''}>${esc(name(i))}</option>`).join('');
  const used = new Set(TARGETS.map(([k]) => idx(k)).filter(i => i >= 0));
  const others = head.map((h, i) => i).filter(i => !used.has(i) && keyOf(head[i]) && !STD.has(keyOf(head[i])));
  box.innerHTML = `<p><b>${esc(IMP.label)}</b> has ${plural(IMP.data.length, 'row')} of products${IMP.sheets.length > 1 ? ` on the sheet <b>${esc(sh.name)}</b>` : ''}. Match the columns once and the next import of this file is matched for you.</p>
    <div class="g2">${IMP.sheets.length > 1 ? F('Sheet', `<select id="impSheet">${IMP.sheets.map((s, i) => `<option value="${i}"${i === IMP.si ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select>`) : ''}
      ${F('Column names are on row', `<select id="impHr">${sh.rows.slice(0, 12).map((r, i) => `<option value="${i}"${i === IMP.hr ? ' selected' : ''}>${i + 1}${(r || []).some(c => cellText(c)) ? ': ' + esc((r || []).map(cellText).filter(Boolean).slice(0, 3).join(', ').slice(0, 44)) : ' (empty)'}</option>`).join('')}</select>`)}</div>
    <div class="sub">Label field and the column it comes from</div>
    <div class="mapg">${TARGETS.map(([k, l]) => F(l, `<select data-map="${k}">${opts(IMP.map[k])}</select>`)).join('')}</div>
    ${others.length ? `<div class="sub">Other columns to keep for labels</div><div class="keep">${others.map(i => `<label class="chip"><input type="checkbox" data-keep="${i}"${IMP.keep[i] ? ' checked' : ''}>{${esc(keyOf(head[i]))}}</label>`).join('')}</div>` : ''}
    <div class="sub">First rows as they will be saved</div><div id="impPrev"></div>
    <div class="sub">Your current list</div>${seg('im', 'mode', IMP.mode, [['merge', 'Add new, update matching'], ['replace', 'Replace it all']])}`;
  renderImpPrev();
}
function impStats() {
  const idx = impIdx(), st = { ok: 0, nokey: 0, sci: 0, fixed: 0 };
  IMP.data.forEach(r => { const p = rowToProduct(r, idx, []); if (p._sci) st.sci++; else if (!p.barcode && !p.sku) st.nokey++; else { st.ok++; if (p._fixed) st.fixed++; } });
  return st;
}
function renderImpPrev() {
  const box = $('#impPrev'); if (!box || !IMP) return;
  const idx = impIdx(), cols = TARGETS.filter(([k]) => idx(k) >= 0);
  const pb = $('#mAct .pri');
  if (idx('barcode') < 0 && idx('sku') < 0) { box.innerHTML = '<p class="info warn">Pick the barcode column, or the code column, so scans can find each product.</p>'; if (pb) pb.disabled = true; return; }
  const rows = IMP.data.slice(0, 5).map(r => rowToProduct(r, idx, []));
  const st = impStats();
  const show = (k, p) => k === 'price' || k === 'mrp' ? money(p[k]) : k === 'exp' ? fmtDate(p[k]) : p[k] == null ? '' : p[k];
  box.innerHTML = `<div class="tbl"><table><tr>${cols.map(([, l]) => `<th>${esc(l)}</th>`).join('')}</tr>${rows.map(p => `<tr>${cols.map(([k]) => `<td>${esc(show(k, p))}</td>`).join('')}</tr>`).join('')}</table></div>
    <p class="meta"><b>${st.ok}</b> ready${st.nokey ? ` · ${st.nokey} without a barcode or code will be skipped` : ''}${st.fixed ? ` · ${plural(st.fixed, 'barcode')} ${st.fixed === 1 ? 'gets' : 'get'} back the leading 0 that Excel dropped` : ''}${st.sci ? ` · <span class="w">${st.sci} damaged by Excel (like 8.94E+12)</span>` : ''}</p>`;
  if (pb) { pb.disabled = !st.ok; pb.textContent = `Import ${plural(st.ok, 'product')}`; }
}
function rowToProduct(r, idx, extra) {
  const g = k => { const i = idx(k); return i < 0 ? '' : cellText(r[i]); };
  const raw = g('barcode').replace(/\s+/g, ''), code = fixCode(raw);
  const p = { barcode: code, name: g('name'), unit: g('unit'), sku: g('sku') };
  if (/^\d(\.\d+)?e\+\d+$/i.test(raw)) p._sci = true;
  else if (code.length === raw.replace(/\.0+$/, '').length + 1) p._fixed = true;
  ['price', 'mrp'].forEach(k => { const n = num(g(k)); p[k] = n == null ? '' : String(+n.toFixed(4)); });
  const e2 = toISO(g('exp')); if (e2) p.exp = e2;
  const sd = parseInt(g('shelf_days'), 10); if (sd > 0) p.shelf_days = sd;
  extra.forEach(([i, k]) => { const v = cellText(r[i]); if (v) p[k] = v; });
  Object.keys(p).forEach(k => { if (p[k] === '') delete p[k]; });
  return p;
}
function runImport() {
  if (!IMP) return;
  const idx = impIdx();
  if (idx('barcode') < 0 && idx('sku') < 0) { toast('Pick the barcode column, or the code column', 'err'); return false; }
  const used = new Set(TARGETS.map(([k]) => idx(k)).filter(i => i >= 0));
  const extra = IMP.head.map((h, i) => [i, keyOf(h)]).filter(([i, k]) => !used.has(i) && k && IMP.keep[i] && !STD.has(k));
  const saved = {};
  TARGETS.forEach(([k]) => { const i = idx(k); if (i >= 0 && keyOf(IMP.head[i])) saved[k] = keyOf(IMP.head[i]); });
  S.settings.importMap = saved; persist('settings');
  const list = IMP.data.map(r => rowToProduct(r, idx, extra)), replace = IMP.mode === 'replace';
  IMP = null;
  const res = applyImport(list, replace);
  setTimeout(() => importReport(res), 60);
}
function applyImport(list, replace) {
  const r = { add: 0, upd: 0, dup: 0, skip: 0, sci: 0, fixed: 0 };
  if (replace) S.products = [];
  else { S.products.filter(p => p.demo).forEach(pDel); S.products = S.products.filter(p => !p.demo); }
  reindex();
  const fresh = new Set(), touched = new Map();
  for (const p of list) {
    if (p._sci) { r.sci++; continue; }
    if (p._fixed) r.fixed++;
    delete p._sci; delete p._fixed;
    if (!p.barcode && !p.sku) { r.skip++; continue; }
    let ex = p.barcode ? byCode.get(p.barcode) : null;
    if (!ex && p.sku) { const q = bySku.get(p.sku.toLowerCase()); if (q && (!q.barcode || !p.barcode)) ex = q; }
    if (ex) {
      const old = touched.has(ex) ? touched.get(ex) : (ex.id || pid(ex));
      Object.assign(ex, p); delete ex.demo;
      if (fresh.has(ex)) r.dup++; else r.upd++;
      if (ex.barcode) byCode.set(ex.barcode, ex);
      if (ex.sku) bySku.set(String(ex.sku).toLowerCase(), ex);
      touched.set(ex, old);
    } else {
      S.products.push(p); fresh.add(p); touched.set(p, null); r.add++;
      if (p.barcode) byCode.set(p.barcode, p);
      if (p.sku) bySku.set(p.sku.toLowerCase(), p);
    }
  }
  if (replace) pReplaceAll(S.products); else touched.forEach((old, p) => pSave(p, old));
  reindex(); renderProducts(); render();
  return r;
}
function importReport(r) {
  const lines = [`<b>${r.add}</b> new and <b>${r.upd}</b> updated products are now saved ${HOST ? 'on this PC' : 'in this browser'}.`];
  if (r.dup) lines.push(`${plural(r.dup, 'row')} repeated a barcode that was already in the file. The last row won.`);
  if (r.fixed) lines.push(`${plural(r.fixed, 'barcode')} had lost the leading 0 in Excel and got it back.`);
  if (r.skip) lines.push(`${plural(r.skip, 'row')} had no barcode or code and ${r.skip === 1 ? 'was' : 'were'} skipped.`);
  if (r.sci) lines.push(`${plural(r.sci, 'row')} had barcodes like 8.9411E+12, which Excel makes from long numbers in CSV files. Import the .xlsx file instead, or format the barcode column as Text before saving the CSV.`);
  if (lines.length === 1) toast(`Imported ${r.add} new, ${r.upd} updated`);
  else openModal({ title: 'Import finished', body: '<ul class="rep">' + lines.map(l => `<li>${l}</li>`).join('') + '</ul>' });
}
/* ---------- product API: look up scanned codes and pull all products from an ERP, POS or shop ----------
   Replies go through rowToProduct and applyImport, exactly like an Excel import. Developer guide: docs/api.html */
const API_DEF = {
  on: false, lookup: 'missing', itemsPath: '', nextPath: '', pullOnStart: false, headers: '',
  find: { url: '', method: 'GET', body: '' }, list: { url: '', method: 'GET', body: '' },
  map: { barcode: 'barcode', name: 'name', price: 'price', mrp: 'mrp', unit: 'unit', sku: 'sku', exp: '', shelf_days: '' },
  auth: { mode: 'none', token: '', header: 'X-API-Key', key: '', user: '', pass: '', tokenUrl: '', clientId: '', clientSecret: '', scope: '' }
};
const API_SECRETS = ['token', 'key', 'pass', 'clientSecret'];
function apiCfg(s) {
  const d = clone(API_DEF); s = s || S.settings.api || {};
  return Object.assign(d, s, { find: Object.assign(d.find, s.find), list: Object.assign(d.list, s.list), map: Object.assign(d.map, s.map), auth: Object.assign(d.auth, s.auth) });
}
// Settings as written into backup files: API secrets and extra headers stay on this device.
function shareableSettings() {
  const s = clone(S.settings);
  if (s.api) { s.api.headers = ''; if (s.api.auth) API_SECRETS.forEach(k => { s.api.auth[k] = ''; }); }
  return s;
}
const jget = (o, p) => !p ? o : String(p).replace(/\[(\d+)\]/g, '.$1').split('.').filter(Boolean).reduce((v, k) => v == null ? undefined : v[k], o);
const TKEYS = TARGETS.map(t => t[0]);

/* Requests go through the desktop app or the Android app when there is one: no CORS limits there. */
const httpWait = new Map();
let httpSeq = 0;
window.__qlHttpDone = (id, r) => { const f = httpWait.get(id); if (f) { httpWait.delete(id); f(r); } };
async function httpSend(req) {
  let r;
  if (HOST && HOST.http) r = await HOST.http(req);
  else if (window.QLAndroid && window.QLAndroid.http) r = await new Promise(res => { const id = 'h' + ++httpSeq; httpWait.set(id, res); window.QLAndroid.http(id, JSON.stringify(req)); });
  else {
    try {
      const res = await fetch(req.url, { method: req.method, headers: req.headers, body: req.body || undefined, signal: AbortSignal.timeout(30000) });
      r = { status: res.status, text: await res.text() };
    } catch (e) {
      r = { error: e.name === 'TimeoutError' ? 'the server did not answer within 30 seconds' : `could not reach ${new URL(req.url).host}. In a web browser the server must allow this page (CORS) and use https; see the API guide` };
    }
  }
  if (r.error) throw new Error(r.error);
  return r;
}
let oauthTok = null; // OAuth access token, kept in memory only
const b64 = s => btoa(Array.from(new TextEncoder().encode(s), c => String.fromCharCode(c)).join(''));
async function apiAuth(a, h, renew) {
  const t = a.auth;
  if (t.mode === 'bearer') h.Authorization = 'Bearer ' + t.token.trim();
  else if (t.mode === 'apikey' && t.header.trim()) h[t.header.trim()] = t.key;
  else if (t.mode === 'basic') h.Authorization = 'Basic ' + b64(t.user + ':' + t.pass);
  else if (t.mode === 'oauth2') {
    if (renew || !oauthTok || oauthTok.for !== t.tokenUrl + '|' + t.clientId || Date.now() > oauthTok.exp) {
      const form = new URLSearchParams({ grant_type: 'client_credentials', client_id: t.clientId, client_secret: t.clientSecret });
      if (t.scope.trim()) form.set('scope', t.scope.trim());
      if (!/^https?:\/\//i.test(t.tokenUrl)) throw new Error('the token address must start with https://');
      const r = await httpSend({ method: 'POST', url: t.tokenUrl, headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }, body: form.toString() });
      let j = null;
      try { j = JSON.parse(r.text); } catch (e) { /* reported below */ }
      if (r.status > 299 || !j || !j.access_token) throw new Error(`sign-in failed (${r.status}): ${String((j && (j.error_description || j.error)) || r.text).slice(0, 160)}`);
      oauthTok = { for: t.tokenUrl + '|' + t.clientId, token: j.access_token, exp: Date.now() + Math.max(30, (+j.expires_in || 3600) - 30) * 1000 };
    }
    h.Authorization = 'Bearer ' + oauthTok.token;
  }
}
// One request. {code}, {page} and {key} are filled in: encoded for the address, JSON-escaped for the body.
async function apiCall(a, spec, vars) {
  const fill = (s, enc) => String(s || '').replace(/\{(code|page|key)\}/g, (m, k) => enc(k === 'key' ? a.auth.key : String(vars[k] == null ? '' : vars[k])));
  const url = vars.url || fill(spec.url, encodeURIComponent).trim();
  if (!/^https?:\/\/[^\s/]+/i.test(url)) throw new Error('the address must start with https:// or http://');
  const post = spec.method === 'POST', body = post ? fill(spec.body, v => JSON.stringify(v).slice(1, -1)) : '';
  vars.used = url;
  for (let tries = 0; ; tries++) {
    const h = { Accept: 'application/json' };
    if (body) h['Content-Type'] = 'application/json';
    a.headers.split(/\r?\n/).forEach(l => { const i = l.indexOf(':'); if (i > 0 && l.slice(0, i).trim()) h[l.slice(0, i).trim()] = fill(l.slice(i + 1).trim(), v => v); });
    await apiAuth(a, h, tries > 0);
    const r = await httpSend({ method: post ? 'POST' : 'GET', url, headers: h, body });
    if (r.status === 401 && a.auth.mode === 'oauth2' && !tries) continue; // the token ran out early: get a new one, once
    if (r.status < 200 || r.status > 299) throw Object.assign(new Error(`the server answered ${r.status}${r.text ? ': ' + r.text.replace(/\s+/g, ' ').slice(0, 160) : ''}`), { status: r.status });
    try { return r.text.trim() ? JSON.parse(r.text) : null; } catch (e) { throw new Error('the reply is not JSON: ' + r.text.slice(0, 120)); }
  }
}
function apiItems(json, path) {
  let v = path ? jget(json, path) : json;
  if (v === undefined) v = json; // a lookup may answer with the one product itself
  return Array.isArray(v) ? v : v && typeof v === 'object' ? [v] : [];
}
function apiProduct(it, map) {
  const row = TKEYS.map(k => { const v = map[k] ? jget(it, map[k]) : undefined; return v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); });
  return rowToProduct(row, k => map[k] ? TKEYS.indexOf(k) : -1, []);
}
// Look a scanned code up; the product found is saved into Products like an imported one.
async function apiFind(code) {
  const a = apiCfg();
  let json;
  try { json = await apiCall(a, a.find, { code }); } catch (e) { if (e.status === 404) return null; throw e; }
  const p = apiItems(json, a.itemsPath).map(it => apiProduct(it, a.map)).find(q => (q.barcode || q.sku) && !q._sci);
  if (!p) return null;
  applyImport([p], false);
  return (p.barcode && byCode.get(p.barcode)) || (p.sku && bySku.get(String(p.sku).toLowerCase())) || p;
}
let apiBusy = false;
async function apiPull(quiet) {
  const a = apiCfg();
  if (!a.list.url) { toast('Add the address for pulling all products: Settings, Product API.', 'err'); return; }
  if (apiBusy) return;
  apiBusy = true;
  const paged = /\{page\}/.test(a.list.url + a.list.body), items = [];
  let vars = { page: 1 }, first = '';
  try {
    for (let n = 0; n < 500; n++) {
      $('#apiInfo').textContent = `Pulling products: page ${n + 1}, ${items.length} so far…`;
      const json = await apiCall(a, a.list, vars), got = apiItems(json, a.itemsPath);
      const sig = got.length ? JSON.stringify(got[0]) : '';
      if (sig && sig === first) break; // the server ignores the page number
      first = sig; items.push(...got);
      const next = a.nextPath && jget(json, a.nextPath);
      if (typeof next === 'string' && next) { vars = { url: new URL(next, vars.used).href, page: vars.page + 1 }; continue; }
      if (paged && got.length && !vars.url) { vars = { page: vars.page + 1 }; continue; }
      break;
    }
    if (!items.length) throw new Error('the reply had no products. Check "Where the products are" in Settings, Product API.');
    const res = applyImport(items.map(it => apiProduct(it, a.map)), false);
    S.settings.api = Object.assign(S.settings.api || {}, { pulledAt: new Date().toISOString(), pulled: items.length });
    persist('settings');
    if (quiet) toast(`Product API: ${res.add} new, ${res.upd} updated`); else importReport(res);
  } catch (e) { toast('Product API: ' + e.message, 'err'); }
  finally { apiBusy = false; renderApiInfo(); }
}
function renderApiInfo() {
  const el = $('#apiInfo'); if (!el) return;
  const a = apiCfg();
  let host = '';
  try { host = new URL((a.find.url || a.list.url).replace(/\{\w+\}/g, 'x')).host; } catch (e) { /* no address yet */ }
  el.textContent = !a.on ? 'Off. Connect your ERP, POS or online shop to look up scanned codes and pull its product list.'
    : [`On: ${host || 'no address yet'}.`, a.find.url ? (a.lookup === 'always' ? 'Every scan asks the API.' : 'Codes not in Products are asked from the API.') : '',
      a.pulledAt ? `Last pull ${fmtDate(isoOf(new Date(a.pulledAt)))}: ${plural(a.pulled || 0, 'product')}.` : ''].filter(Boolean).join(' ');
  $('#apiPullBtn').hidden = !(a.on && a.list.url);
}
function apiForm() {
  const v = id => $('#' + id).value, a = apiCfg();
  a.on = $('#a-on').checked; a.lookup = v('a-lk'); a.itemsPath = v('a-ip').trim(); a.nextPath = v('a-np').trim(); a.pullOnStart = $('#a-ps').checked; a.headers = v('a-hd');
  a.find = { url: v('a-fu').trim(), method: v('a-fm'), body: v('a-fb') };
  a.list = { url: v('a-lu').trim(), method: v('a-lm'), body: v('a-lb') };
  $$('[data-amap]').forEach(i => { a.map[i.dataset.amap] = i.value.trim(); });
  a.auth = { mode: v('a-am'), token: v('a-tk'), header: v('a-hn'), key: v('a-ky'), user: v('a-us'), pass: v('a-pw'), tokenUrl: v('a-tu').trim(), clientId: v('a-ci').trim(), clientSecret: v('a-cs'), scope: v('a-sc') };
  return a;
}
function apiModal() {
  const a = apiCfg(), t = a.auth;
  const inp = (id, v, ph, type) => `<input type="${type || 'text'}" id="${id}" value="${esc(v)}" placeholder="${esc(ph || '')}" autocomplete="off" spellcheck="false">`;
  const sel = (id, v, opts) => `<select id="${id}">${opts.map(([k, l]) => `<option value="${k}"${k === v ? ' selected' : ''}>${l}</option>`).join('')}</select>`;
  const meth = (id, v) => sel(id, v, [['GET', 'GET'], ['POST', 'POST, with the body below']]);
  const box = (id, v, ph) => `<textarea id="${id}" rows="3" spellcheck="false" placeholder="${esc(ph)}">${esc(v)}</textarea>`;
  openModal({
    title: 'Product API', wide: true,
    body: `<div class="apim"><label class="chk"><input type="checkbox" id="a-on"${a.on ? ' checked' : ''}> Use a product API</label>
    <p class="hint">Ask your ERP, POS or online shop for scanned codes, and pull its product list into Products. In addresses and bodies, <b>{code}</b> becomes the scanned code, <b>{page}</b> the page number and <b>{key}</b> the API key below. <a href="https://qlabel.rahimbangla.com/api.html" target="_blank" rel="noopener">API guide for developers</a></p>
    <div class="sub">Look up a scanned code</div>
    ${F('Address', inp('a-fu', a.find.url, 'https://erp.example.com/api/products?barcode={code}'))}
    <div class="g2">${F('Method', meth('a-fm', a.find.method))}${F('Ask the API', sel('a-lk', a.lookup, [['missing', 'Only for codes not in Products'], ['always', 'On every scan, for fresh prices']]))}</div>
    ${F('Body for POST (JSON)', box('a-fb', a.find.body, '{"barcode": "{code}"}'))}
    <div class="sub">Pull all products</div>
    ${F('Address', inp('a-lu', a.list.url, 'https://erp.example.com/api/products?page={page}'))}
    <div class="g2">${F('Method', meth('a-lm', a.list.method))}${F('Next page link in the reply (optional)', inp('a-np', a.nextPath, 'links.next'))}</div>
    ${F('Body for POST (JSON)', box('a-lb', a.list.body, '{"page": {page}}'))}
    <label class="chk"><input type="checkbox" id="a-ps"${a.pullOnStart ? ' checked' : ''}> Pull all products each time Quick Label opens</label>
    <div class="sub">Where the products are in the reply, and which fields to use</div>
    ${F('Products list (leave empty when the reply is the list or the product)', inp('a-ip', a.itemsPath, 'data.items'))}
    <div class="mapg">${TARGETS.map(([k, l]) => F(l, `<input type="text" data-amap="${k}" value="${esc(a.map[k])}" placeholder="${k === 'barcode' ? 'ean' : k === 'price' ? 'price.sale' : ''}" spellcheck="false">`)).join('')}</div>
    <p class="hint">Write the path to each value in a product, like <b>price.sale</b> or <b>barcodes[0]</b>. Leave a field empty to skip it.</p>
    <div class="sub">Sign-in</div>
    ${F('Method', sel('a-am', t.mode, [['none', 'None'], ['bearer', 'Bearer token or JWT'], ['apikey', 'API key or secret'], ['basic', 'Username and password (Basic)'], ['oauth2', 'OAuth 2.0 client credentials']]))}
    <div data-auth="bearer">${F('Token', inp('a-tk', t.token, 'eyJhbGciOi…', 'password'))}</div>
    <div data-auth="apikey" class="g2">${F('Header name (empty: only {key} in the address or body)', inp('a-hn', t.header, 'X-API-Key'))}${F('API key or secret', inp('a-ky', t.key, '', 'password'))}</div>
    <div data-auth="basic" class="g2">${F('Username', inp('a-us', t.user, ''))}${F('Password', inp('a-pw', t.pass, '', 'password'))}</div>
    <div data-auth="oauth2">${F('Token address', inp('a-tu', t.tokenUrl, 'https://auth.example.com/oauth/token'))}
      <div class="g2">${F('Client ID', inp('a-ci', t.clientId, ''))}${F('Client secret', inp('a-cs', t.clientSecret, '', 'password'))}</div>
      <div>${F('Scope (optional)', inp('a-sc', t.scope, 'products.read'))}</div></div>
    ${F('Extra headers, one per line', box('a-hd', a.headers, 'X-Tenant: shop-12\nX-API-Secret: {key}'))}
    <p class="hint">Keys, passwords and extra headers stay on this device. Backup files leave them out, so enter them again on another counter.</p>
    <div class="sub">Test</div>
    <div class="apit">${inp('a-tc', '', 'A barcode to look up; empty tests pulling')}<button type="button" class="btn" id="a-test">Test</button></div>
    <div id="a-out"></div></div>`,
    actions: [{ label: 'Cancel' }, { label: 'Save', primary: true, run: () => {
      const n = apiForm(), old = S.settings.api || {};
      S.settings.api = Object.assign(n, { pulledAt: old.pulledAt, pulled: old.pulled });
      oauthTok = null; persist('settings'); renderApiInfo(); toast(n.on ? 'Product API saved' : 'Product API is off');
    } }]
  });
  const showAuth = () => $$('[data-auth]').forEach(d => { d.hidden = d.dataset.auth !== $('#a-am').value; });
  $('#a-am').onchange = showAuth; showAuth();
  $('#a-test').onclick = async () => {
    const out = $('#a-out'), b = apiForm(), code = $('#a-tc').value.trim();
    const spec = code && b.find.url ? b.find : b.list.url ? b.list : null;
    if (!spec) { out.innerHTML = '<p class="info warn">Fill in an address first, and a barcode to test a lookup.</p>'; return; }
    out.innerHTML = '<p class="info">Asking the server…</p>';
    oauthTok = null;
    try {
      const json = await apiCall(b, spec, { code, page: 1 }), list = apiItems(json, b.itemsPath).slice(0, 5).map(it => apiProduct(it, b.map));
      const cols = TARGETS.filter(([k]) => b.map[k]);
      out.innerHTML = `<p class="info">${list.length ? `It works. ${spec === b.find ? 'Found' : 'First'} ${plural(list.length, 'product')} as Quick Label reads ${list.length === 1 ? 'it' : 'them'}:` : 'The server answered, but no products were found at the path above.'}</p>
        ${list.length ? `<div class="tbl"><table><tr>${cols.map(([, l]) => `<th>${esc(l)}</th>`).join('')}</tr>${list.map(p => `<tr>${cols.map(([k]) => `<td>${esc(p[k] == null ? '' : p[k])}</td>`).join('')}</tr>`).join('')}</table></div>` : ''}
        <div class="sub">The reply</div><pre class="apiraw">${esc(JSON.stringify(json, null, 2).slice(0, 4000))}</pre>`;
    } catch (e) { out.innerHTML = `<p class="info warn">${esc(e.message)}</p>`; }
  };
}
function pasteModal() {
  openModal({
    title: 'Paste from Excel', wide: true,
    body: `<p>Copy the rows in Excel or Google Sheets, including the row with the column names, and paste them here.</p><textarea id="pasteBox" rows="9" style="font:13px/1.4 Consolas,monospace" placeholder="Barcode&#9;Name&#9;Price&#9;MRP&#9;Unit" autofocus></textarea>`,
    actions: [{ label: 'Cancel' }, { label: 'Next', primary: true, run: () => { const v = $('#pasteBox').value; if (!v.trim()) return false; setTimeout(() => startImport({ sheets: [{ name: 'Pasted rows', rows: parseCSV(v) }] }, 'The pasted rows'), 0); } }]
  });
}
function addProductModal() {
  openModal({
    title: 'Add a product',
    body: `<div class="g2">${F('Barcode', '<input type="text" id="ap-barcode" autofocus spellcheck="false">', 'span2')}${F('Product name', '<input type="text" id="ap-name">', 'span2')}${F('Price', '<input type="text" id="ap-price" inputmode="decimal">')}${F('MRP', '<input type="text" id="ap-mrp" inputmode="decimal">')}${F('Unit or size', '<input type="text" id="ap-unit">')}${F('Code (SKU)', '<input type="text" id="ap-sku">')}</div>`,
    actions: [{ label: 'Cancel' }, {
      label: 'Save', primary: true, run: () => {
        const d = {}; ['barcode', 'name', 'price', 'mrp', 'unit', 'sku'].forEach(k => { d[k] = $('#ap-' + k).value; });
        d.barcode = d.barcode.trim();
        if (!d.barcode) { toast('Add a barcode first', 'err'); return false; }
        if (upsertProduct(d)) toast('Saved: ' + (d.name || d.barcode));
      }
    }]
  });
}
function exportCols() {
  const base = ['barcode', 'name', 'price', 'mrp', 'unit', 'sku', 'exp', 'shelf_days'].filter(k => k === 'barcode' || k === 'name' || S.products.some(p => p[k] != null && p[k] !== '')), extra = new Set();
  S.products.forEach(p => Object.keys(p).forEach(k => { if (!STD.has(k)) extra.add(k); }));
  return base.concat(Array.from(extra));
}
function exportCSV() {
  const cols = exportCols();
  const q = v => { v = v == null ? '' : String(v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  download('products.csv', '﻿' + [cols.map(k => q(headOf(k))).join(',')].concat(S.products.map(p => cols.map(k => q(p[k])).join(','))).join('\r\n'), 'text/csv');
}
/* .xlsx writer: stored zip, inline strings; barcodes stay text so Excel never mangles them */
function crc32(u8) {
  const T = crc32.T || (crc32.T = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }));
  let c = -1;
  for (let i = 0; i < u8.length; i++) c = T[(c ^ u8[i]) & 255] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
function zipStore(files) {
  const te = new TextEncoder(), parts = [], cen = [];
  let off = 0;
  files.forEach(([name, text]) => {
    const nb = te.encode(name), data = te.encode(text), crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(12, 33, true);
    lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, nb.length, true);
    parts.push(new Uint8Array(lh.buffer), nb, data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(14, 33, true);
    ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, nb.length, true); ch.setUint32(42, off, true);
    cen.push(new Uint8Array(ch.buffer), nb);
    off += 30 + nb.length + data.length;
  });
  const size = cen.reduce((a, b) => a + b.length, 0), end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, off, true);
  return new Blob(parts.concat(cen, [new Uint8Array(end.buffer)]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
function exportXlsx() {
  const cols = exportCols(), NUMK = new Set(['price', 'mrp', 'shelf_days']);
  const x = v => String(v).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const cell = (k, v, ref) => (NUMK.has(k) && num(v) != null) ? `<c r="${ref}"><v>${num(v)}</v></c>` : `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`;
  const rows = [`<row r="1">${cols.map((k, i) => `<c r="${colLetter(i)}1" t="inlineStr"><is><t>${x(headOf(k))}</t></is></c>`).join('')}</row>`]
    .concat(S.products.map((p, ri) => `<row r="${ri + 2}">${cols.map((k, i) => p[k] == null || p[k] === '' ? '' : cell(k, p[k], colLetter(i) + (ri + 2))).join('')}</row>`));
  const W = { barcode: 17, name: 38, sku: 14, unit: 10, exp: 13 };
  const NSM = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', NSR = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', NSP = 'http://schemas.openxmlformats.org/package/2006/relationships';
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  download('products.xlsx', zipStore([
    ['[Content_Types].xml', head + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
    ['_rels/.rels', head + `<Relationships xmlns="${NSP}"><Relationship Id="rId1" Type="${NSR}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', head + `<workbook xmlns="${NSM}" xmlns:r="${NSR}"><sheets><sheet name="Products" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', head + `<Relationships xmlns="${NSP}"><Relationship Id="rId1" Type="${NSR}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`],
    ['xl/worksheets/sheet1.xml', head + `<worksheet xmlns="${NSM}"><cols>${cols.map((k, i) => `<col min="${i + 1}" max="${i + 1}" width="${W[k] || 12}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.join('')}</sheetData></worksheet>`]
  ]));
}

/* ---------- printing ---------- */
let printChain = Promise.resolve();
function printJob(items, opt) { const run = printChain.then(() => doPrintJob(items, opt || {})); printChain = run.catch(() => 0); return run; }
async function doPrintJob(items, opt) {
  const t = opt.tpl || tpl(), L = t.layout;
  let total = items.reduce((a, it) => a + Math.max(0, it.qty | 0), 0);
  if (!total) { toast('Nothing to print', 'err'); return 0; }
  if (total > 500 && !(await ask(`Print ${total} labels?`, 'Print them'))) return 0;
  const root = $('#print-root');
  root.textContent = '';
  const sheet = L.mode === 'sheet', dpi = +L.dpi || 203, offX = +L.offX || 0, offY = +L.offY || 0;
  let pw, ph;
  const slots = [];
  if (sheet) {
    pw = +L.pageW || 210; ph = +L.pageH || 297;
    for (let r = 0; r < Math.max(1, L.rows | 0); r++) for (let c = 0; c < Math.max(1, L.cols | 0); c++) slots.push([+L.left + c * (t.w + (+L.gapX || 0)), +L.top + r * (t.h + (+L.gapY || 0))]);
  } else {
    const n = clamp(Math.round(L.across) || 1, 1, 6), side = +L.side || 0, gx = +L.gapX || 0;
    pw = side * 2 + n * t.w + (n - 1) * gx; ph = t.h;
    for (let c = 0; c < n; c++) slots.push([side + c * (t.w + gx), 0]);
  }
  const skip = sheet ? clamp(L.skip | 0, 0, slots.length - 1) : 0;
  const errs = new Set();
  let page = null, i = 0;
  for (const it of items) {
    for (let k = 0; k < (it.qty | 0); k++, i++) {
      const pos = i + skip, si = pos % slots.length;
      if (!page || si === 0) { page = document.createElement('div'); page.className = 'pp'; page.style.cssText = `width:${pw}mm;height:${f3(ph - 0.05)}mm`; root.appendChild(page); }
      const ox = slots[si][0] + offX, oy = slots[si][1] + offY;
      const lab = document.createElement('div');
      lab.className = 'pl' + (S.settings.outline ? ' ol' : '');
      lab.style.cssText = `left:${f3(ox)}mm;top:${f3(oy)}mm;width:${t.w}mm;height:${t.h}mm`;
      renderLabel(lab, t, it.data, { dpi, ox, print: true }).forEach(e => errs.add(e));
      page.appendChild(lab);
    }
  }
  if (errs.size) { root.textContent = ''; toast('Not printed. ' + Array.from(errs)[0], 'err'); scanFx(false, 'Fix the label'); return 0; }
  /* turn the whole page for printers that feed labels sideways or upside down */
  const rot = ((+L.rotate || 0) % 360 + 360) % 360;
  const PW = rot === 90 || rot === 270 ? ph : pw, PH = rot === 90 || rot === 270 ? pw : ph;
  if (rot) {
    const tf = rot === 90 ? `translateX(${f3(ph)}mm) rotate(90deg)` : rot === 270 ? `translateY(${f3(pw)}mm) rotate(270deg)` : `translate(${f3(pw)}mm,${f3(ph)}mm) rotate(180deg)`;
    $$('.pp', root).forEach(pg => {
      const inner = document.createElement('div');
      inner.style.cssText = `position:absolute;left:0;top:0;width:${f3(pw)}mm;height:${f3(ph)}mm;transform-origin:0 0;transform:${tf}`;
      while (pg.firstChild) inner.appendChild(pg.firstChild);
      pg.appendChild(inner);
      pg.style.width = f3(PW) + 'mm'; pg.style.height = f3(PH - 0.05) + 'mm';
    });
  }
  $('#pageStyle').textContent = `@page{size:${f3(PW)}mm ${f3(PH)}mm;margin:0}`;
  const imgs = $$('img', root);
  if (imgs.length) await Promise.all(imgs.map(im => im.decode ? im.decode().catch(() => 0) : 0));
  if (HOST) {
    /* desktop app: straight to the printer, no print window */
    let r;
    try { r = await HOST.print({ printer: L.printer || S.settings.printer || '', widthMm: PW, heightMm: PH, dpi }); }
    catch (e) { r = { ok: false, reason: (e && e.message) || '' }; }
    root.textContent = '';
    if (!r || !r.ok) {
      const why = String((r && r.reason) || '');
      toast('Not printed: ' + (/devicename|printer/i.test(why) ? 'that printer was not found. Pick it again in Settings.' : /cancel/i.test(why) ? 'the job was cancelled.' : 'the printer did not take the job.' + (why ? ' (' + why + ')' : '')), 'err');
      scanFx(false, 'Not printed');
      return 0;
    }
    return total;
  }
  const t0 = performance.now();
  try { window.print(); } catch (e) { toast('This browser blocked printing. Open the file directly in Chrome or Edge.', 'err'); return 0; }
  if (total <= 40) notePrintMode(performance.now() - t0 < 1500 ? 'direct' : 'dialog');
  // The Android app prints after the user picks a printer, so it keeps the labels until it fires afterprint.
  if (window.QLAndroid) window.addEventListener('afterprint', () => { root.textContent = ''; }, { once: true });
  else setTimeout(() => { root.textContent = ''; }, 1500);
  return total;
}
function done(n) {
  toast(`Sent ${plural(n, 'label')} to the printer`); feed();
  if (S.settings.resetQty) { const c = clamp(parseInt(S.settings.copies, 10) || 1, 1, 999); if (S.qty !== c) { S.qty = c; $('#qty').value = c; updPrintBtn(); } }
  setTimeout(focusScan, 60);
}
let tipShown = false;
function notePrintMode(m) {
  if (m !== S.settings.lastPrint) { S.settings.lastPrint = m; persist('settings'); renderDirect(); }
  if (m === 'dialog' && !tipShown) { tipShown = true; setTimeout(() => toast('Want prints to skip that window?', '', { label: 'Set up direct printing', run: setupModal }), 500); }
}
function renderDirect() {
  const el = $('#directInfo'); if (!el) return;
  el.textContent = { direct: 'On. The last print went straight to the printer without the print window.', dialog: 'Off. The last print opened the print window. Set it up once per counter PC.' }[S.settings.lastPrint] || 'Every print opens the print window until this is set up on the counter PC.';
}
function feed() { if (tpl().layout.mode === 'sheet') return; const tr = $('#track'); tr.classList.remove('feed'); void tr.offsetWidth; tr.classList.add('feed'); }
async function printCurrent(qty) {
  const d = labelData(), q = qty || S.qty;
  const n = await printJob([{ data: d, qty: q }]);
  if (n) { maybeSaveNF(d); pushRecent([{ data: d, qty: q }]); done(n); }
  return n;
}
async function printQueue() {
  if (!S.queue.length) { toast('The print list is empty', 'err'); return; }
  const items = S.queue.map(q => ({ data: q.data, qty: q.qty }));
  const n = await printJob(items);
  if (!n) return;
  pushRecent(items);
  S.lastQueue = S.queue; S.queue = []; persist('queue'); renderQueue();
  toast(`Sent ${plural(n, 'label')} to the printer`, '', { label: 'Put the list back', run: () => { S.queue = S.lastQueue || []; persist('queue'); renderQueue(); } });
  feed(); setTimeout(focusScan, 60);
}
function primary() { if (S.settings.mode === 'queue') printQueue(); else printCurrent(); }
function updPrintBtn() {
  const total = S.queue.reduce((a, x) => a + x.qty, 0);
  $('#printLbl').textContent = S.settings.mode === 'queue' ? `Print list (${total})` : `Print ${plural(S.qty, 'label')}`;
}
function calTemplate() {
  const t = clone(tpl()), w = t.w, h = t.h, th = Math.min(4, h / 5);
  t.elements = [
    mk('box', { x: 0.5, y: 0.5, w: w - 1, h: h - 1, border: 0.25, radius: 0 }),
    mk('line', { x: r2(w / 2 - 0.1), y: r2(h / 2 - 3), w: 0.2, h: 6 }),
    mk('line', { x: r2(w / 2 - 3), y: r2(h / 2 - 0.1), w: 6, h: 0.2 }),
    mk('text', { x: 1.5, y: 1.2, w: w - 3, h: th, text: `${w} × ${h} mm · ${t.layout.dpi} dpi`, size: 7, bold: true, hideEmpty: false }),
    mk('text', { x: 1.5, y: r2(h - 1.2 - th), w: w - 3, h: th, text: `Shift right ${t.layout.offX} mm, down ${t.layout.offY} mm`, size: 6.5, hideEmpty: false })
  ];
  return t;
}

/* ---------- scanning ---------- */
let actx = null;
function beep(ok) {
  if (!S.settings.beep) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime, len = ok ? 0.09 : 0.28;
    o.type = ok ? 'sine' : 'square'; o.frequency.value = ok ? 1500 : 220;
    g.gain.setValueAtTime(ok ? 0.12 : 0.06, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
    o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + len + 0.02);
  } catch (e) { /* no audio */ }
}
let scanT = 0;
function scanFx(ok, label) {
  const b = $('#scanbox');
  b.classList.remove('ok', 'bad'); void b.offsetWidth; b.classList.add(ok ? 'ok' : 'bad');
  $('#scanState').textContent = label;
  clearTimeout(scanT);
  scanT = setTimeout(() => { b.classList.remove('ok', 'bad'); $('#scanState').textContent = 'Ready'; }, 2600);
  beep(ok);
}
/* ---------- camera scanning: built-in or external camera, barcodes and QR codes (ZXing) ---------- */
let camReader = null;
const camStop = () => { if (camReader) { camReader.reset(); camReader = null; } };
async function cameraScan() {
  const Z = window.ZXing;
  if (!Z || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('Camera scanning is not available here.', 'err'); return; }
  const hints = new Map([[Z.DecodeHintType.POSSIBLE_FORMATS, ['EAN_13', 'EAN_8', 'UPC_A', 'UPC_E', 'CODE_128', 'CODE_39', 'QR_CODE'].map(f => Z.BarcodeFormat[f])], [Z.DecodeHintType.TRY_HARDER, true]]);
  openModal({
    title: 'Scan with the camera',
    body: `<video id="camVideo" class="camv" playsinline muted></video>
      <label class="fl" id="camPick" hidden style="margin-top:10px"><span>Camera</span><select id="camSel"></select></label>
      <p class="hint">Hold the barcode or QR code inside the picture, about a hand's width from the camera. With more than one camera, such as a USB camera, pick it from the Camera list.</p>`
  });
  modalDone = camStop;
  const fail = e => {
    camStop(); closeModal();
    const n = e && e.name;
    toast(n === 'NotAllowedError' ? 'Camera access was refused. Allow the camera for Quick Label and try again.' : n === 'NotFoundError' || n === 'OverconstrainedError' ? 'No camera was found.' : 'The camera could not start. ' + ((e && e.message) || ''), 'err');
  };
  const start = async id => {
    camStop();
    const r = camReader = new Z.BrowserMultiFormatReader(hints, 200);
    await r.decodeFromVideoDevice(id || undefined, 'camVideo', res => {
      if (!res || camReader !== r) return;
      camStop(); closeModal(); handleScan(res.getText());
    });
    if (camReader !== r) r.reset(); // closed or switched while the permission prompt was open: release the late stream
    return r;
  };
  try {
    const r = await start();
    if (camReader !== r) return; // closed, or already read a code
    const cams = await r.listVideoInputDevices(), sel = $('#camSel');
    if (!sel || cams.length < 2) return;
    const track = $('#camVideo').srcObject && $('#camVideo').srcObject.getVideoTracks()[0];
    sel.innerHTML = cams.map((c, i) => `<option value="${esc(c.deviceId)}">${esc(c.label || 'Camera ' + (i + 1))}</option>`).join('');
    const now = track && track.getSettings().deviceId;
    if (cams.some(c => c.deviceId === now)) sel.value = now; // else the first camera stays shown, never a blank box
    sel.onchange = () => start(sel.value).catch(fail);
    $('#camPick').hidden = false;
  } catch (e) { fail(e); }
}
function focusScan() { const s = $('#scan'); if (document.activeElement !== s) s.focus({ preventScroll: true }); s.select(); }
async function handleScan(raw) {
  let code = String(raw == null ? '' : raw).replace(/[\r\n\t]/g, '').trim();
  $('#scan').value = '';
  if (!code) return;
  let qty = S.qty;
  const m = /^(\d{1,3})\*(.+)$/.exec(code);
  if (m) { qty = clamp(+m[1], 1, 999); code = m[2].trim(); }
  let p = findProduct(code);
  const mode = S.settings.mode, api = S.settings.api;
  if (api && api.on && api.find && api.find.url && (api.lookup === 'always' || !p)) {
    $('#scanState').textContent = 'Asking the API…';
    try { p = (await apiFind(code)) || p; } catch (e) { if (!p) toast('Product API: ' + e.message, 'err'); }
  }
  if (p) {
    scanFx(true, p.name || code);
    S.nf = null;
    setCurrent(fromProduct(p));
    if (mode === 'print') await printCurrent(qty);
    else if (mode === 'queue') addQueue(labelData(), qty);
    return;
  }
  scanFx(false, 'Not in products');
  S.current = { barcode: code, pkd: todayISO() };
  if (S.settings.notFound === 'print') {
    S.nf = null; renderData(); render();
    if (mode === 'print') await printCurrent(qty);
    else if (mode === 'queue') addQueue(labelData(), qty);
    return;
  }
  S.nf = code; renderData(); render(); showTab('data');
  setTimeout(() => $('#d-name').focus(), 0);
}
/* A scanner types fast and ends with Enter. Catch that anywhere on the page, even inside
   another box, so a scan never lands in the wrong field. */
const SB = { buf: '', t0: 0, last: 0, el: null, before: '' };
document.addEventListener('keydown', e => {
  const t = e.target, typing = isTyping(t);
  if (t && t.id === 'scan') return;
  if (e.repeat) { SB.buf = ''; return; }
  const now = performance.now();
  if (e.key && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const host = typing ? t : null;
    if (now - SB.last > 50 || SB.el !== host) { SB.buf = ''; SB.t0 = now; SB.el = host; SB.before = host && 'value' in host ? host.value : ''; }
    SB.buf += e.key; SB.last = now;
    return;
  }
  if ((e.key === 'Enter' || e.key === 'Tab') && SB.el === (typing ? t : null) && SB.buf.length >= (typing ? 6 : 3) && now - SB.last < 100) {
    const avg = (SB.last - SB.t0) / Math.max(1, SB.buf.length - 1);
    if (avg < 35) {
      e.preventDefault(); e.stopPropagation();
      if (typing && SB.el === t && 'value' in t && t.tagName !== 'SELECT') { t.value = SB.before; t.dispatchEvent(new Event('input', { bubbles: true })); }
      const code = SB.buf; SB.buf = '';
      handleScan(code);
      return;
    }
  }
  if (!/^(Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) SB.buf = '';
}, true);

/* ---------- menus, dialogs, toast, files ---------- */
let menuEl = null;
function openMenu(anchor, items) {
  closeMenu();
  const m = document.createElement('div');
  m.className = 'menu'; m.setAttribute('role', 'menu');
  items.forEach(it => {
    if (it === '-') { m.appendChild(document.createElement('hr')); return; }
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('role', 'menuitem');
    if (it.danger) b.className = 'danger';
    b.innerHTML = `<span>${esc(it.label)}</span>` + (it.hint ? `<small>${esc(it.hint)}</small>` : '');
    b.onclick = () => { closeMenu(); it.run(); };
    m.appendChild(b);
  });
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect(), mw = m.offsetWidth, mh = m.offsetHeight;
  let x = r.left, y = r.bottom + 4;
  if (x + mw > innerWidth - 8) x = innerWidth - 8 - mw;
  if (y + mh > innerHeight - 8) y = Math.max(8, r.top - 4 - mh);
  m.style.left = Math.max(8, x) + 'px'; m.style.top = y + 'px';
  menuEl = m;
  const f = m.querySelector('button'); if (f) f.focus();
}
function closeMenu() { if (menuEl) { menuEl.remove(); menuEl = null; } }
document.addEventListener('pointerdown', e => { if (menuEl && !menuEl.contains(e.target)) closeMenu(); }, true);
let modalDone = null;
function openModal({ title, body, actions, wide }) {
  closeMenu();
  $('#mTitle').textContent = title;
  $('#mBody').innerHTML = body;
  const act = $('#mAct'); act.innerHTML = '';
  (actions || [{ label: 'Close', primary: true }]).forEach(a => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn' + (a.primary ? ' pri' : '') + (a.danger ? ' danger' : '');
    b.textContent = a.label;
    b.onclick = () => { if (a.run && a.run() === false) return; closeModal(a.value); };
    act.appendChild(b);
  });
  $('.modal').classList.toggle('wide', !!wide);
  $('#modal').hidden = false;
  const f = $('#modal [autofocus]') || $('#mAct .pri') || $('#mAct button');
  if (f) setTimeout(() => f.focus(), 0);
}
function closeModal(v) {
  if ($('#modal').hidden) return;
  $('#modal').hidden = true;
  const d = modalDone; modalDone = null;
  if (d) d(v);
}
function ask(msg, okLabel, danger) {
  return new Promise(res => {
    openModal({ title: msg, body: '', actions: [{ label: 'Cancel', value: false }, { label: okLabel || 'OK', primary: !danger, danger: !!danger, value: true }] });
    if (danger) $('#mAct .danger').classList.add('pri');
    modalDone = v => res(v === true);
  });
}
let toastT = 0;
function toast(msg, kind, action) {
  const t = $('#toast');
  t.textContent = msg;
  t.style.pointerEvents = 'none';
  if (action) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn'; b.style.cssText = 'margin-left:12px;height:30px;color:var(--ink)';
    b.textContent = action.label;
    b.onclick = () => { action.run(); t.className = ''; };
    t.appendChild(b); t.style.pointerEvents = 'auto';
  }
  t.className = 'show' + (kind ? ' ' + kind : '');
  clearTimeout(toastT);
  toastT = setTimeout(() => { t.className = ''; t.style.pointerEvents = 'none'; }, action ? 6000 : 2800);
}
function download(name, data, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: type || 'application/octet-stream' }));
  a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function readText(file) {
  return file.arrayBuffer().then(buf => {
    try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { return new TextDecoder('windows-1252').decode(buf); }
  });
}
function pickFile(accept, cb) {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = accept;
  inp.onchange = () => { const f = inp.files && inp.files[0]; if (f) readText(f).then(cb); };
  inp.click();
}
/* ---------- desktop app: printers, start with Windows, automatic backups ---------- */
S.printers = [];
function printerOpts(sel, forDesign) {
  const def = S.printers.find(p => p.isDefault);
  let h = forDesign ? `<option value="">Same as Settings</option>` : `<option value="">Default printer${def ? ' (' + esc(def.displayName) + ')' : ''}</option>`;
  h += S.printers.map(p => `<option value="${esc(p.name)}"${p.name === sel ? ' selected' : ''}>${esc(p.displayName || p.name)}</option>`).join('');
  if (sel && !S.printers.some(p => p.name === sel)) h += `<option value="${esc(sel)}" selected>${esc(sel)} (not found)</option>`;
  return h;
}
async function loadPrinters(say) {
  if (!HOST) return;
  try { S.printers = (await HOST.printers()) || []; } catch (e) { S.printers = []; }
  const s = $('#s-printer');
  if (s) { s.innerHTML = printerOpts(S.settings.printer, false); s.value = S.settings.printer || ''; }
  if (!S.sel) renderInsp();
  if (say) toast(S.printers.length ? `Found ${plural(S.printers.length, 'printer')}` : 'No printers found. Install the label printer driver first.', S.printers.length ? '' : 'err');
}
let bkDirty = true, bkTimer = 0;
function backupNow() {
  if (!HOST || !HOST.backup || !bkDirty) return;
  bkDirty = false;
  HOST.backup(JSON.stringify({ app: 'quick-label', v: 1, settings: shareableSettings(), templates: S.templates, activeId: S.activeId, products: S.products })).catch(() => { bkDirty = true; });
}
function markBackup() { bkDirty = true; }
function hostHelp() {
  openModal({
    title: 'Printer setup', wide: true,
    body: `<p>Quick Label prints straight to the printer, without a print window. Set the printer up once:</p>
    <ol class="steps">
      <li><b>Install the label printer’s Windows driver</b> (Xprinter, TSC, Zebra, Godex and others work).</li>
      <li>In Windows, open the printer’s <b>Printing preferences</b>. Set the paper size to your label, for example 50 × 30 mm, choose gap or black-mark media, and run the printer’s calibration.</li>
      <li>In Quick Label, open <b>Settings</b> and choose the printer under <b>Print to</b>. A design can use its own printer too: click empty space on the label and set <b>Print to</b> on the Label panel, for example an office printer for A4 sheets.</li>
      <li>Print a <b>calibration label</b> from Settings. If it comes out sideways or upside down, set <b>If it prints turned</b> on the Label panel. If it lands off-centre, set the shifts there.</li>
    </ol>
    <p class="hint">Scanners: any USB or Bluetooth barcode scanner that types like a keyboard works. Set it to send Enter after each code. Scans are caught anywhere in the window.</p>`
  });
}

/* ---------- direct printing: Chrome or Edge started with --kiosk-printing ---------- */
const appUrl = () => location.href.split('#')[0];
function localDir() {
  if (location.protocol !== 'file:') return '';
  let p = decodeURIComponent(location.pathname);
  if (/^\/[A-Za-z]:\//.test(p)) p = p.slice(1);
  p = p.replace(/\//g, '\\');
  return (location.host ? '\\\\' + location.host : '') + p.slice(0, p.lastIndexOf('\\'));
}
function dataDir() { const d = localDir(); return /^[A-Za-z]:\\[\x20-\x7e]*$/.test(d) && d.indexOf('%') < 0 ? d.replace(/\\$/, '') + '\\browser-data' : '%LOCALAPPDATA%\\QuickLabel\\browser-data'; }
function kioskCmd() { return `"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" --kiosk-printing --user-data-dir="${dataDir()}" --no-first-run --app="${appUrl()}"`; }
function launcherBat(kiosk) {
  return [
    '@echo off',
    kiosk ? 'rem Quick Label: prints go straight to the printer, with no print window.' : 'rem Quick Label printer setup: print once and choose the label printer.',
    'set "APP=' + appUrl().replace(/%/g, '%%') + '"',
    'set "DATA=' + dataDir() + '"',
    'set "B=%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe"',
    'if not exist "%B%" set "B=%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe"',
    'if not exist "%B%" set "B=%LOCALAPPDATA%\\Google\\Chrome\\Application\\chrome.exe"',
    'if not exist "%B%" set "B=%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe"',
    'if not exist "%B%" set "B=%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe"',
    'if not exist "%B%" goto nobrowser',
    'start "" "%B%"' + (kiosk ? ' --kiosk-printing' : '') + ' --user-data-dir="%DATA%" --no-first-run --no-default-browser-check --app="%APP%"',
    'exit /b',
    ':nobrowser',
    'echo Google Chrome or Microsoft Edge was not found on this PC.',
    'pause',
    ''
  ].join('\r\n');
}
/* PowerShell one-liner that makes the two desktop shortcuts. Shortcuts made on the PC itself carry no
   "downloaded from the internet" mark, so Windows never blocks them the way it blocks a downloaded .bat. */
function psCommand() {
  const q = s => "'" + String(s).replace(/'/g, "''") + "'";
  const dd = dataDir();
  const data = dd.indexOf('%LOCALAPPDATA%') === 0 ? '"$env:LOCALAPPDATA' + dd.slice(14) + '"' : q(dd);
  const find = '$b=@("$env:ProgramFiles\\Google\\Chrome\\Application\\chrome.exe","${env:ProgramFiles(x86)}\\Google\\Chrome\\Application\\chrome.exe","$env:LOCALAPPDATA\\Google\\Chrome\\Application\\chrome.exe","${env:ProgramFiles(x86)}\\Microsoft\\Edge\\Application\\msedge.exe","$env:ProgramFiles\\Microsoft\\Edge\\Application\\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1';
  const make = "if (-not $b) { Write-Host 'Chrome or Edge was not found on this PC.'; return }; $w=New-Object -ComObject WScript.Shell; $d=[Environment]::GetFolderPath('Desktop'); foreach ($x in @(@('Quick Label','--kiosk-printing '),@('Quick Label printer setup',''))) { $s=$w.CreateShortcut((Join-Path $d ($x[0]+'.lnk'))); $s.TargetPath=$b; $s.Arguments=$x[1]+'--user-data-dir=\"'+$data+'\" --no-first-run --no-default-browser-check --app=\"'+$app+'\"'; $s.WorkingDirectory=(Split-Path $b); $s.Save() }; Write-Host 'Done. The Quick Label shortcuts are on your desktop.'";
  return "& { $ErrorActionPreference='Stop'; try { $app=" + q(appUrl()) + '; $data=' + data + '; ' + find + '; ' + make + " } catch { Write-Host ('Could not make the shortcuts: ' + $_.Exception.Message) } }";
}
function copyText(text, box) {
  const fallback = () => {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    if (ok) toast('Copied'); else { if (box) { box.focus(); box.select(); } toast('Press Ctrl+C to copy the selected text', 'err'); }
  };
  try { navigator.clipboard.writeText(text).then(() => toast('Copied'), fallback); } catch (e) { fallback(); }
}
function setupModal() {
  const dir = localDir(), web = location.protocol !== 'file:', unc = !web && !!location.host;
  const temp = /\\(downloads|temp|tmp)(\\|$)/i.test(dir);
  const now = { direct: 'Direct printing is on: the last print went straight to the printer.', dialog: 'Direct printing is off: the last print opened the print window.' }[S.settings.lastPrint] || 'Until this is set up, every print opens the print window.';
  const where = web ? `This page opens from ${esc(location.host)}, and the shortcuts will open it from there.`
    : unc ? `<b>It is open from another computer on the network (<code>${esc(dir)}</code>). Windows treats network files like internet files and can refuse to open them. Copy the file to this PC, for example C:\\QuickLabel, open it from there and come back to this window.</b>`
    : `It is in <code>${esc(dir || 'an unknown folder')}</code>. ${temp ? '<b>That looks like a download or temporary folder. Move the file to a fixed folder such as C:\\QuickLabel, open it from there and come back to this window.</b>' : 'Leave it there, because the shortcuts open it from this folder.'}`;
  openModal({
    title: 'Print straight to the label printer', wide: true,
    body: `<p><b>${esc(now)}</b> A web page is not allowed to skip the browser\u2019s print window on its own. Chrome and Edge skip it when they start with the <b>kiosk printing</b> switch, so you open the tool from a desktop shortcut that adds that switch.</p>
    <ol class="steps">
      <li><b>Set up the printer once.</b> Install the label printer\u2019s Windows driver (Xprinter, TSC, Zebra, Godex and others work). In its Printing preferences, make the paper size match your label, for example 50 × 30 mm, choose gap or black-mark media, and run the printer\u2019s calibration.</li>
      <li><b>Keep this file in one place.</b> ${where}</li>
      <li><b>Make the two desktop shortcuts.</b> Open the Start menu, type <b>PowerShell</b> and open <b>Windows PowerShell</b>. Click Copy below, paste into the PowerShell window with Ctrl+V (or a right-click), and press Enter. No admin rights are needed.
        <textarea class="cmd" id="psCmd" rows="4" readonly spellcheck="false">${esc(psCommand())}</textarea>
        <div class="row wrap" style="margin-top:8px"><button type="button" class="btn pri" data-dl="ps">Copy</button><span class="hint" style="margin:0">Two shortcuts appear: <b>Quick Label</b> and <b>Quick Label printer setup</b>.</span></div></li>
      <li><b>Choose the printer, once.</b> Open <b>Quick Label printer setup</b> and print one label. In the print window pick the label printer, set Margins to None and Scale to Default, untick Headers and footers, and print. The shortcut\u2019s window remembers these, so your Windows default printer (a receipt printer, say) can stay as it is. Close the window.</li>
      <li><b>Every day, open Quick Label</b> from the desktop (or pin it to the taskbar). A scan, or one click on Print, sends the label straight to the printer.</li>
    </ol>
    <p class="hint">The shortcut window keeps its own designs and products, separate from your everyday Chrome. Import your product list there, or use Save backup here and Restore backup there. If labels still go to another printer, make the label printer the Windows default.</p>
    <details class="more"><summary>Other ways to make the shortcuts</summary>
      <p><b>By hand:</b> right-click the desktop, choose New, then Shortcut, paste this as the location and name it Quick Label. Remove <code>--kiosk-printing</code> for the printer setup shortcut.</p>
      <textarea class="cmd" id="lnkCmd" rows="3" readonly spellcheck="false">${esc(kioskCmd())}</textarea>
      <div class="row" style="margin-top:8px"><button type="button" class="btn" data-dl="copy">Copy</button></div>
      <p style="margin-top:14px"><b>Launcher files:</b> Windows blocks .bat files that were downloaded, with the message \u201cThese files can\u2019t be opened\u201d. After saving them, right-click each one, choose Properties, tick <b>Unblock</b> at the bottom and click OK.</p>
      <div class="row wrap"><button type="button" class="btn" data-dl="setup">${IC.printer}Printer setup launcher</button><button type="button" class="btn" data-dl="kiosk">${IC.printer}Daily launcher</button></div>
    </details>
    <p class="hint">Off-centre print: print a calibration label from Settings, then set the shift on the Label panel. Scanners: any USB or Bluetooth scanner that types like a keyboard works; set it to send Enter after each code.</p>`
  });
}

/* ---------- settings ---------- */
function dateOptions() {
  const keep = S.settings.dateFmt, today = todayISO();
  $('#s-dateFmt').innerHTML = DATE_FMTS.map(f => { S.settings.dateFmt = f; return `<option value="${f}">${esc(fmtDate(today))}</option>`; }).join('');
  S.settings.dateFmt = keep;
}
function bindSettings() {
  dateOptions();
  $$('[data-s]').forEach(inp => {
    const k = inp.dataset.s;
    const on = () => {
      S.settings[k] = inp.type === 'checkbox' ? inp.checked : inp.value;
      persist('settings'); fitCache.clear(); render(); renderProducts(); renderQueue(); renderRecent();
      if (k === 'digits') { dateOptions(); $('#s-dateFmt').value = S.settings.dateFmt; }
      if (k === 'copies') { const c = clamp(parseInt(inp.value, 10) || 1, 1, 999); S.settings.copies = String(c); S.qty = c; $('#qty').value = c; updPrintBtn(); }
    };
    inp.addEventListener(inp.type === 'checkbox' || inp.tagName === 'SELECT' ? 'change' : 'input', on);
  });
}
function setMode(m) {
  S.settings.mode = m; persist('settings');
  $$('#modes [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  updPrintBtn();
  showTab(m === 'queue' ? 'list' : 'data');
}
function showTab(name) {
  $$('.tabs [data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === name));
  $$('.pane').forEach(p => { p.hidden = p.dataset.pane !== name; });
}
function fitTools() { const t = $('#tools'); t.classList.remove('compact'); if (t.offsetHeight > 58) t.classList.add('compact'); }
window.addEventListener('resize', fitTools);
function renderAll() { renderTplSel(); renderInsp(); render(); renderData(); renderQueue(); renderRecent(); renderProducts(); updPrintBtn(); updUndo(); }

/* ---------- wiring ---------- */
function wire() {
  $('#scan').addEventListener('keydown', e => {
    if (e.key === 'Enter' || (e.key === 'Tab' && e.target.value.trim())) { e.preventDefault(); handleScan(e.target.value); }
  });
  $('#camBtn').addEventListener('click', cameraScan);
  $('#apiSetup').addEventListener('click', apiModal);
  $('#apiPullBtn').addEventListener('click', () => apiPull(false));
  $('#qty').addEventListener('input', e => { S.qty = clamp(parseInt(e.target.value, 10) || 1, 1, 999); updPrintBtn(); });
  $('#qty').addEventListener('change', e => { e.target.value = S.qty; });
  $$('.qb').forEach(b => b.addEventListener('click', () => { S.qty = clamp(S.qty + +b.dataset.q, 1, 999); $('#qty').value = S.qty; updPrintBtn(); }));
  $$('#modes [data-m]').forEach(b => b.addEventListener('click', () => { setMode(b.dataset.m); focusScan(); }));
  $('#printBtn').addEventListener('click', primary);
  $('#helpBtn').addEventListener('click', () => (HOST ? hostHelp() : setupModal()));
  $('#setupBtn').addEventListener('click', setupModal);
  if ($('#prRefresh')) $('#prRefresh').addEventListener('click', () => loadPrinters(true));
  if ($('#s-autostart')) $('#s-autostart').addEventListener('change', e => { if (HOST) HOST.autostart(e.target.checked).then(on => { e.target.checked = !!on; }).catch(() => 0); });
  if ($('#bkOpen')) $('#bkOpen').addEventListener('click', () => { if (HOST) { backupNow(); HOST.openBackups(); } });
  $$('.tabs [data-tab]').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));

  const dp = $('[data-pane=data]');
  dp.addEventListener('input', e => { const k = e.target.dataset.d; if (!k) return; S.current[k] = e.target.value; render(); });
  dp.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !e.target.dataset.d) return;
    e.preventDefault();
    if (S.settings.mode === 'queue') { const d = labelData(); addQueue(d, S.qty); maybeSaveNF(d); } else printCurrent();
  });
  $('#saveProd').addEventListener('click', () => { if (upsertProduct(S.current)) { S.nf = null; renderData(); toast('Saved to products'); } });
  $('#clearData').addEventListener('click', () => { S.nf = null; setCurrent({ pkd: todayISO() }); $('#d-barcode').focus(); });
  $('#recent').addEventListener('click', e => {
    const li = e.target.closest('li[data-rid]'); if (!li) return;
    const r = S.recent.find(x => x.id === li.dataset.rid); if (!r) return;
    setCurrent(clone(r.data));
    if (e.target.closest('[data-rp]')) printCurrent(r.qty);
  });

  $('#queue').addEventListener('input', e => {
    if (!e.target.hasAttribute('data-qi')) return;
    const q = S.queue.find(x => x.id === e.target.closest('li').dataset.qid);
    if (q) { q.qty = clamp(parseInt(e.target.value, 10) || 1, 1, 999); persist('queue'); const total = S.queue.reduce((a, x) => a + x.qty, 0); $('#qTotal').textContent = plural(total, 'label'); $('#qCount').textContent = total || ''; updPrintBtn(); }
  });
  $('#queue').addEventListener('click', e => {
    const li = e.target.closest('li[data-qid]'); if (!li) return;
    const q = S.queue.find(x => x.id === li.dataset.qid); if (!q) return;
    if (e.target.closest('[data-qx]')) { S.queue = S.queue.filter(x => x !== q); persist('queue'); renderQueue(); }
    else if (e.target.closest('.pm')) setCurrent(clone(q.data));
  });
  $('#qClear').addEventListener('click', () => { S.lastQueue = S.queue; S.queue = []; persist('queue'); renderQueue(); toast('List cleared', '', { label: 'Undo', run: () => { S.queue = S.lastQueue || []; persist('queue'); renderQueue(); } }); });
  $('#qPrint').addEventListener('click', printQueue);

  $('#pSearch').addEventListener('input', renderProducts);
  $('#plist').addEventListener('click', e => {
    const li = e.target.closest('li[data-i]'); if (!li) return;
    const i = +li.dataset.i, p = S.products[i]; if (!p) return;
    if (e.target.closest('[data-pa=print]')) { S.nf = null; setCurrent(fromProduct(p)); printCurrent(); return; }
    if (e.target.closest('[data-pa=queue]')) { addQueue(fromProduct(p), S.qty); return; }
    if (e.target.closest('[data-pa=del]')) {
      const [gone] = S.products.splice(i, 1); pDel(gone); reindex(); renderProducts();
      toast('Deleted ' + (gone.name || gone.barcode || 'product'), '', { label: 'Undo', run: () => { S.products.splice(Math.min(i, S.products.length), 0, gone); pSave(gone); reindex(); renderProducts(); } });
      return;
    }
    S.nf = null; setCurrent(fromProduct(p)); showTab('data');
  });
  $('#pImport').addEventListener('click', () => $('#pFile').click());
  $('#pFile').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; if (f) importFile(f); e.target.value = ''; });
  $('#pPaste').addEventListener('click', pasteModal);
  $('#pAdd').addEventListener('click', addProductModal);
  $('#pMore').addEventListener('click', e => openMenu(e.currentTarget, [
    { label: 'Download products as Excel', run: exportXlsx },
    { label: 'Download products as CSV', run: exportCSV },
    { label: 'How to export from Odoo', run: () => openModal({ title: 'Export products from Odoo', body: '<ol><li>Open Inventory, then Products, and switch to the list view.</li><li>Tick the box at the top to select all, then choose Action, Export.</li><li>Add Barcode, Name, Sales Price, Internal Reference and Unit of Measure, plus anything else you want on labels.</li><li>Export as XLSX and import that file here. Columns are matched for you, and the match is remembered for the next export.</li></ol>' }) },
    '-',
    { label: 'Remove sample products', run: () => { S.products.filter(p => p.demo).forEach(pDel); S.products = S.products.filter(p => !p.demo); reindex(); renderProducts(); render(); } },
    { label: 'Delete all products', danger: true, run: async () => { if (await ask(`Delete all ${plural(S.products.length, 'product')}?`, 'Delete all', true)) { S.products = []; pReplaceAll([]); reindex(); renderProducts(); render(); } } }
  ]));
  /* drop an Excel or CSV file anywhere to import it */
  const hasFiles = e => e.dataTransfer && Array.from(e.dataTransfer.types || []).indexOf('Files') >= 0;
  let dragN = 0;
  document.addEventListener('dragenter', e => { if (hasFiles(e)) { dragN++; document.body.classList.add('dropping'); } });
  document.addEventListener('dragleave', e => { if (hasFiles(e) && --dragN <= 0) { dragN = 0; document.body.classList.remove('dropping'); } });
  document.addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });
  document.addEventListener('drop', e => {
    if (!hasFiles(e)) return;
    e.preventDefault(); dragN = 0; document.body.classList.remove('dropping');
    const f = e.dataTransfer.files[0];
    if (f) { showTab('products'); importFile(f); }
  });
  /* import dialog and setup dialog controls */
  $('#mBody').addEventListener('change', e => {
    const t = e.target;
    if (!IMP || !$('#imp')) return;
    if (t.id === 'impSheet') { impSheet(+t.value); renderImp(); }
    else if (t.id === 'impHr') { IMP.hr = +t.value; impHead(); renderImp(); }
    else if (t.dataset.map) {
      const v = t.value;
      if (v !== '') Object.keys(IMP.map).forEach(k => { if (k !== t.dataset.map && String(IMP.map[k]) === v) IMP.map[k] = ''; });
      IMP.map[t.dataset.map] = v; renderImp();
    }
    else if (t.dataset.keep) IMP.keep[+t.dataset.keep] = t.checked;
  });
  $('#mBody').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.im && IMP) { IMP.mode = b.dataset.v; $$('#mBody [data-im]').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
    if (b.dataset.dl === 'kiosk') download('Quick Label.bat', launcherBat(true), 'application/octet-stream');
    else if (b.dataset.dl === 'setup') download('Quick Label printer setup.bat', launcherBat(false), 'application/octet-stream');
    else if (b.dataset.dl === 'copy') copyText(kioskCmd(), $('#lnkCmd'));
    else if (b.dataset.dl === 'ps') copyText(psCommand(), $('#psCmd'));
  });

  $('#calBtn').addEventListener('click', async () => { const L = tpl().layout; const n = await printJob([{ data: {}, qty: L.mode === 'sheet' ? 1 : clamp(Math.round(L.across) || 1, 1, 6) }], { tpl: calTemplate() }); if (n) done(n); });
  $('#bkSave').addEventListener('click', () => download('quick-label-backup-' + todayISO() + '.json', JSON.stringify({ app: 'quick-label', v: 1, settings: shareableSettings(), templates: S.templates, activeId: S.activeId, products: S.products }), 'application/json'));
  $('#bkLoad').addEventListener('click', () => pickFile('.json', async txt => {
    let o; try { o = JSON.parse(txt); } catch (e) { o = null; }
    if (!o || o.app !== 'quick-label' || !Array.isArray(o.templates)) { toast('That is not a Quick Label backup', 'err'); return; }
    if (!(await ask('Replace designs, products and settings with this backup?', 'Restore'))) return;
    S.settings = Object.assign(clone(DEF), o.settings || {}); S.templates = o.templates.length ? o.templates : builtins(); S.products = Array.isArray(o.products) ? o.products : [];
    S.activeId = S.templates.some(t => t.id === o.activeId) ? o.activeId : S.templates[0].id;
    ['settings', 'templates', 'activeId'].forEach(persist); pReplaceAll(S.products);
    reindex(); bindValues(); histReset(); renderAll(); toast('Backup restored');
  }));
  $('#resetTpl').addEventListener('click', () => {
    const have = new Set(S.templates.map(t => t.name)), add = builtins().filter(t => !have.has(t.name));
    if (!add.length) { toast('All built-in designs are already here'); return; }
    S.templates.push(...add); persist('templates'); renderTplSel(); toast(`Added ${plural(add.length, 'design')}`);
  });

  $('#tplSel').addEventListener('change', e => useTpl(e.target.value));
  $('#tplMenu').addEventListener('click', e => tplMenu(e.currentTarget));
  $$('[data-add]').forEach(b => b.addEventListener('click', e => { if (b.dataset.add === 'field') fieldMenu(e.currentTarget); else addEl(b.dataset.add); }));
  $('#undoBtn').addEventListener('click', undo);
  $('#redoBtn').addEventListener('click', redo);
  $$('[data-z]').forEach(b => b.addEventListener('click', () => {
    const d = +b.dataset.z;
    if (!d) zoomMode = 'fit';
    else { zoomMode = 'manual'; zoom = clamp(r2(zoom * (d > 0 ? 1.25 : 0.8)), 0.5, 24); }
    render();
  }));

  const insp = $('#insp');
  insp.addEventListener('input', e => {
    const t = e.target, el = S.sel && getEl(S.sel);
    if (t.dataset.k && el) { setElProp(el, t.dataset.k, readVal(t)); render(); }
    else if (t.dataset.t === 'name') { tpl().name = t.value; renderTplSel(); persist('templates'); }
    else if (t.dataset.l && t.type === 'number') { const v = readVal(t); if (v != null) { const k = t.dataset.l; tpl().layout[k] = /^(across|cols|rows|skip)$/.test(k) ? Math.max(k === 'skip' ? 0 : 1, Math.round(v)) : v; render(); } }
  });
  insp.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.ins) { insertField(t); return; }
    if (t.dataset.preset) { applyPreset(t); return; }
    if (t.id === 'scaleBox') { S.scaleWith = t.checked; return; }
    if (t.dataset.t === 'w' || t.dataset.t === 'h') { const v = readVal(t); if (v > 0) { const tt = tpl(); resizeTpl(t.dataset.t === 'w' ? v : tt.w, t.dataset.t === 'h' ? v : tt.h); commit(); renderInsp(); render(); } return; }
    if (t.dataset.l && t.tagName === 'SELECT') { tpl().layout[t.dataset.l] = t.dataset.l === 'printer' ? t.value : +t.value; commit(); render(); return; }
    if (t.dataset.l === 'across') { commit(); renderInsp(); render(); return; }
    if (t.dataset.k || t.dataset.l || t.dataset.t) { commit(); if (t.tagName === 'SELECT') renderInsp(); render(); }
  });
  insp.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') e.target.blur(); });
  insp.addEventListener('click', e => {
    const b = e.target.closest('button, li[data-pick]'); if (!b) return;
    const el = S.sel && getEl(S.sel);
    if (b.dataset.tk && el) { el[b.dataset.tk] = !el[b.dataset.tk]; b.setAttribute('aria-pressed', !!el[b.dataset.tk]); commit(); render(); return; }
    if (b.dataset.sk && el) { el[b.dataset.sk] = b.dataset.v; commit(); renderInsp(); render(); return; }
    if (b.dataset.sl) {
      const L = tpl().layout; L[b.dataset.sl] = b.dataset.v;
      if (L.mode === 'sheet' && +L.dpi === 203) L.dpi = 600;
      if (L.mode === 'roll' && +L.dpi === 600) L.dpi = 203;
      commit(); renderInsp(); render(); return;
    }
    if (b.dataset.act) { elAction(b.dataset.act); return; }
    if (b.dataset.pick) select(b.dataset.pick);
  });

  const ov = $('#ov');
  let drag = null;
  ov.addEventListener('pointerdown', e => {
    const ob = e.target.closest('.ob'); if (!ob) return;
    const id = ob.dataset.id, el = getEl(id); if (!el) return;
    e.preventDefault();
    if (document.activeElement && isTyping(document.activeElement)) document.activeElement.blur();
    const h = e.target.closest('.h');
    drag = { id, h: h ? h.dataset.h : '', x: e.clientX, y: e.clientY, o: { x: el.x, y: el.y, w: el.w, h: el.h }, moved: false };
    if (S.sel !== id) select(id);
    try { ov.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  ov.addEventListener('pointermove', e => {
    if (!drag) return;
    const el = getEl(drag.id); if (!el) return;
    if (!drag.moved && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 3) return;
    drag.moved = true;
    const z = zoom * PXMM, dx = (e.clientX - drag.x) / z, dy = (e.clientY - drag.y) / z, o = drag.o, h = drag.h;
    const sn = v => (S.settings.grid && !e.altKey) ? Math.round(v * 2) / 2 : r2(v);
    if (!h) { el.x = sn(o.x + dx); el.y = sn(o.y + dy); }
    else {
      if (h.includes('w')) { const nx = sn(o.x + dx); el.w = r2(Math.max(0.2, o.x + o.w - nx)); el.x = r2(o.x + o.w - el.w); }
      if (h.includes('e')) el.w = r2(Math.max(0.2, sn(o.x + o.w + dx) - o.x));
      if (h[0] === 'n') { const ny = sn(o.y + dy); el.h = r2(Math.max(0.2, o.y + o.h - ny)); el.y = r2(o.y + o.h - el.h); }
      if (h[0] === 's') el.h = r2(Math.max(0.2, sn(o.y + o.h + dy) - o.y));
    }
    updGeo(el); render();
  });
  const end = () => { if (drag) { if (drag.moved) commit(); drag = null; } };
  ov.addEventListener('pointerup', end);
  ov.addEventListener('pointercancel', end);
  ov.addEventListener('dblclick', () => { const f = $('#k-text') || $('#k-value'); if (f) { f.focus(); f.select(); } });
  $('#stage').addEventListener('pointerdown', e => { if (!e.target.closest('.ob') && S.sel) select(null); });

  document.addEventListener('keydown', e => {
    if (!$('#modal').hidden) {
      if (e.key === 'Escape') closeModal();
      else if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); const p = $('#mAct .pri'); if (p) p.click(); }
      return;
    }
    if (menuEl && e.key === 'Escape') { closeMenu(); return; }
    const mod = e.ctrlKey || e.metaKey, k = (e.key || '').toLowerCase();
    if (e.key === 'F2') { e.preventDefault(); focusScan(); return; }
    if (mod && k === 'p') { e.preventDefault(); primary(); return; }
    if (isTyping(e.target)) return;
    if (mod && k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
    if (mod && k === 'y') { e.preventDefault(); redo(); return; }
    const el = S.sel && getEl(S.sel);
    if (!el) return;
    if (e.key === 'Escape') { select(null); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); elAction('del'); return; }
    if (mod && k === 'd') { e.preventDefault(); elAction('dup'); return; }
    const st = e.shiftKey ? 2 : e.altKey ? 0.1 : 0.5;
    const mv = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key];
    if (mv) { e.preventDefault(); el.x = r2(el.x + mv[0]); el.y = r2(el.y + mv[1]); updGeo(el); render(); commitSoon(); }
  });
  $('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal') closeModal(); });
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => { if (zoomMode === 'fit') render(); }); ro.observe($('#stage')); }
  else window.addEventListener('resize', render);
}
function bindValues() {
  $$('[data-s]').forEach(inp => { const k = inp.dataset.s; if (inp.type === 'checkbox') inp.checked = !!S.settings[k]; else inp.value = S.settings[k]; });
  $$('#modes [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === S.settings.mode));
}

/* ---------- storage status ---------- */
let storeNote = '';
function renderStore() {
  const el = $('#storeInfo'); if (!el) return;
  const where = HOST ? 'Quick Label’s own database on this PC' : { idb: 'this browser’s IndexedDB database', ls: 'this browser’s local storage', memory: 'memory only, so they are lost when the page closes' }[Store.mode];
  el.textContent = `${plural(S.products.length, 'product')}, your designs and settings are kept in ${where}.${HOST ? '' : storeNote}`;
}
async function checkStorage() {
  try {
    if (navigator.storage && navigator.storage.persist) {
      const kept = (await navigator.storage.persisted()) || (await navigator.storage.persist());
      storeNote = kept ? ' The browser will not clear them to free up space.' : ' Keep a backup: the browser may clear them if the disk gets full.';
    }
    if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); if (e.usage) storeNote = ` ${(e.usage / 1048576).toFixed(1)} MB used.` + storeNote; }
  } catch (e) { /* not available */ }
  renderStore();
}

/* ---------- start ---------- */
async function boot() {
  $('#brandMark').innerHTML = IC.barcode; $('#scanIcon').innerHTML = IC.barcode; $('#camBtn').innerHTML = IC.camera; $('#printIcon').innerHTML = IC.printer;
  $('#tplMenu').innerHTML = IC.more; $('#pMore').innerHTML = IC.more; $('#undoBtn').innerHTML = IC.undo; $('#redoBtn').innerHTML = IC.redo;
  $$('[data-add]').forEach(b => { const k = b.dataset.add; b.innerHTML = (k === 'field' ? IC.field : ICON_OF[k]) + `<span>${ADD_LABEL[k]}</span>`; b.title = k === 'field' ? 'Add a product field' : 'Add ' + TYPE_NAMES[k].toLowerCase(); });
  const meas = document.createElement('div');
  meas.className = 'meas'; meas.innerHTML = '<div><span></span></div>';
  document.body.appendChild(meas);
  measBox = meas.firstChild; measSpan = measBox.firstChild;

  const mode = await Store.init();
  const got = await Promise.all(['settings', 'templates', 'activeId', 'queue', 'recent', 'seeded'].map(k => Store.get(k)));
  S.settings = Object.assign(clone(DEF), got[0] || {});
  S.templates = Array.isArray(got[1]) && got[1].length ? got[1] : builtins();
  if (!got[1]) persist('templates');
  S.activeId = S.templates.some(t => t.id === got[2]) ? got[2] : S.templates[0].id;
  if (S.settings.startTpl && S.templates.some(t => t.id === S.settings.startTpl)) S.activeId = S.settings.startTpl;
  S.queue = Array.isArray(got[3]) ? got[3] : [];
  S.recent = Array.isArray(got[4]) ? got[4] : [];
  let prods = await Store.products(), seeded = !!got[5];
  if (mode === 'idb') {
    /* products saved by the first version sat in one big record: move them into the products table */
    const legacy = await Store.get('products');
    if (legacy !== undefined) {
      seeded = true;
      if (!prods.length && Array.isArray(legacy) && legacy.length) { prods = legacy; pReplaceAll(prods); }
      Store.set('products', undefined);
    }
  } else if (prods.length) seeded = true;
  if (!seeded) { prods = samples(); pReplaceAll(prods); }
  if (!got[5]) Store.set('seeded', true);
  S.products = prods;
  reindex();
  S.qty = clamp(parseInt(S.settings.copies, 10) || 1, 1, 999);
  $('#qty').value = S.qty;
  const first = S.products[0];
  S.current = first ? fromProduct(first) : { pkd: todayISO() };

  if (HOST) {
    document.documentElement.classList.add('desk');
    $('#webPrinting').hidden = true; $('#hostPrinting').hidden = false;
    $('#bkHint').textContent = 'Designs, products and settings are kept on this PC, and Quick Label saves a backup file of them every day. To move them to another counter, save a backup here and restore it there.';
  }
  bindSettings(); bindValues(); wire(); histReset(); renderAll(); fitTools(); renderDirect(); renderStore(); checkStorage(); renderApiInfo();
  const ac = apiCfg();
  if (ac.on && ac.pullOnStart && ac.list.url) setTimeout(() => apiPull(true), 1500);
  if (HOST) {
    loadPrinters(false);
    HOST.autostart().then(on => { $('#s-autostart').checked = !!on; }).catch(() => 0);
    HOST.info().then(i => {
      $('#appInfo').textContent = `Quick Label ${i.version} for ${{ win32: 'Windows', darwin: 'macOS', linux: 'Linux' }[i.platform] || i.platform}. Backups are saved to ${i.backups}, keeping the last 14 days.`;
      if (i.platform === 'linux') $('#s-autostart').closest('label').hidden = true; // Electron cannot set login items on Linux
    }).catch(() => 0);
    setTimeout(backupNow, 8000);
    bkTimer = setInterval(backupNow, 10 * 60 * 1000);
    window.addEventListener('beforeunload', backupNow);
  }
  if (Store.blocked) toast('Quick Label is open in another window. Close it, then reload this one.', 'err');
  else if (mode === 'memory') toast('This browser will not keep your changes. Use Settings, Save backup.', 'err');
  focusScan();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitCache.clear(); render(); });
  window.QL = { S, handleScan, printJob, Codes, render, tpl };
}
boot();
}
