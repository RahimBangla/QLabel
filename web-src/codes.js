/* Barcode + QR encoders. No dependencies. Output is a bit string per module
   (1 = bar) so any renderer can draw it at exact printer-dot widths. */
var Codes = (function () {
  'use strict';

  // ---------- GTIN helpers ----------
  function gtinCheck(d) {
    var s = 0;
    for (var i = 0; i < d.length; i++) {
      var x = d.charCodeAt(d.length - 1 - i) - 48;
      s += i % 2 === 0 ? x * 3 : x;
    }
    return (10 - (s % 10)) % 10;
  }
  function withCheck(v, len, name) {
    if (!/^\d+$/.test(v)) throw new Error(name + ' takes digits only');
    if (v.length === len - 1) return v + gtinCheck(v);
    if (v.length !== len) throw new Error(name + ' needs ' + (len - 1) + ' or ' + len + ' digits');
    var c = gtinCheck(v.slice(0, -1));
    if (+v[len - 1] !== c) throw new Error(name + ' check digit should be ' + c);
    return v;
  }

  // ---------- Code 128 ----------
  var C128 = ('212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 ' +
    '221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 ' +
    '221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 ' +
    '212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 ' +
    '231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 ' +
    '231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 ' +
    '314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 ' +
    '112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 ' +
    '111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 ' +
    '214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 ' +
    '114131 311141 411131 211412 211214 211232 2331112').split(' ');

  function widths(w) {
    var out = '';
    for (var i = 0; i < w.length; i++) out += (i % 2 === 0 ? '1' : '0').repeat(+w[i]);
    return out;
  }

  function c128Values(s) {
    var n = s.length, i, c;
    for (i = 0; i < n; i++) if (s.charCodeAt(i) > 127) throw new Error('Code 128 takes English letters, digits and symbols only');
    function isD(k) { if (k >= n) return false; var x = s.charCodeAt(k); return x >= 48 && x <= 57; }
    function run(k) { var j = k; while (isD(j)) j++; return j - k; }
    function wantA(k) {
      for (var j = k; j < n; j++) { var x = s.charCodeAt(j); if (x < 32) return true; if (x >= 96) return false; }
      return false;
    }
    var v = [], set, r0 = run(0);
    if (r0 >= 4 || (r0 === n && n >= 2 && n % 2 === 0)) { set = 'C'; v.push(105); }
    else { set = wantA(0) ? 'A' : 'B'; v.push(set === 'A' ? 103 : 104); }
    i = 0;
    while (i < n) {
      if (set === 'C') {
        if (run(i) >= 2) { v.push((s.charCodeAt(i) - 48) * 10 + (s.charCodeAt(i + 1) - 48)); i += 2; continue; }
        set = wantA(i) ? 'A' : 'B'; v.push(set === 'A' ? 101 : 100); continue;
      }
      var r = run(i);
      if (r >= 4 && (i + r === n || r >= 6)) {
        if (r % 2 === 1) { v.push(s.charCodeAt(i) - 32); i++; }
        v.push(99); set = 'C'; continue;
      }
      c = s.charCodeAt(i);
      if (set === 'B') {
        if (c < 32) {
          if (i + 1 < n && s.charCodeAt(i + 1) < 32) { v.push(101); set = 'A'; continue; }
          v.push(98); v.push(c + 64); i++; continue;
        }
        v.push(c - 32); i++;
      } else {
        if (c >= 96) {
          if (i + 1 < n && s.charCodeAt(i + 1) >= 96) { v.push(100); set = 'B'; continue; }
          v.push(98); v.push(c - 32); i++; continue;
        }
        v.push(c < 32 ? c + 64 : c - 32); i++;
      }
    }
    var sum = v[0];
    for (i = 1; i < v.length; i++) sum += v[i] * i;
    v.push(sum % 103);
    return v;
  }
  function code128(s) {
    var v = c128Values(s), bits = '';
    for (var i = 0; i < v.length; i++) bits += widths(C128[v[i]]);
    bits += widths(C128[106]);
    return { type: 'Code 128', bits: bits, quiet: [10, 10], text: s.replace(/[\x00-\x1f\x7f]/g, ' '), hr: 'center' };
  }

  // ---------- EAN / UPC ----------
  var L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  var R = L.map(function (p) { return p.replace(/./g, function (b) { return b === '1' ? '0' : '1'; }); });
  var G = R.map(function (p) { return p.split('').reverse().join(''); });
  var PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

  function ean13(v) {
    v = withCheck(v, 13, 'EAN-13');
    var p = PAR[+v[0]], bits = '101', i;
    for (i = 1; i <= 6; i++) bits += (p[i - 1] === 'L' ? L : G)[+v[i]];
    bits += '01010';
    for (i = 7; i <= 12; i++) bits += R[+v[i]];
    bits += '101';
    return { type: 'EAN-13', bits: bits, quiet: [11, 7], text: v, hr: 'ean13', tall: [[0, 3], [45, 50], [92, 95]] };
  }
  function ean8(v) {
    v = withCheck(v, 8, 'EAN-8');
    var bits = '101', i;
    for (i = 0; i < 4; i++) bits += L[+v[i]];
    bits += '01010';
    for (i = 4; i < 8; i++) bits += R[+v[i]];
    bits += '101';
    return { type: 'EAN-8', bits: bits, quiet: [7, 7], text: v, hr: 'ean8', tall: [[0, 3], [31, 36], [64, 67]] };
  }
  function upca(v) {
    v = withCheck(v, 12, 'UPC-A');
    var e = ean13('0' + v);
    return { type: 'UPC-A', bits: e.bits, quiet: [9, 9], text: v, hr: 'upca', tall: [[0, 10], [45, 50], [85, 95]] };
  }

  // ---------- Code 39 (narrow 2 units, wide 5 units) ----------
  var C39 = '1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ-. *';
  var C39B = ['10001', '01001', '11000', '00101', '10100', '01100', '00011', '10010', '01010', '00110'];
  var C39S = [1, 2, 3, 0];
  var C39X = { '$': '1110', '/': '1101', '+': '1011', '%': '0111' };
  function c39char(ch) {
    var bars, sp;
    if (C39X[ch]) { bars = '00000'; sp = C39X[ch]; }
    else {
      var k = C39.indexOf(ch);
      if (k < 0) throw new Error('Code 39 cannot encode "' + ch + '"');
      bars = C39B[k % 10];
      var a = ['0', '0', '0', '0']; a[C39S[Math.floor(k / 10)]] = '1'; sp = a.join('');
    }
    var out = '';
    for (var i = 0; i < 5; i++) {
      out += '1'.repeat(bars[i] === '1' ? 5 : 2);
      if (i < 4) out += '0'.repeat(sp[i] === '1' ? 5 : 2);
    }
    return out;
  }
  function code39(v) {
    v = v.toUpperCase();
    if (v.indexOf('*') >= 0) throw new Error('Code 39 cannot contain *');
    var s = '*' + v + '*', bits = '';
    for (var i = 0; i < s.length; i++) { if (i) bits += '00'; bits += c39char(s[i]); }
    return { type: 'Code 39', bits: bits, quiet: [20, 20], text: v, hr: 'center' };
  }

  function encode(value, format) {
    var v = String(value == null ? '' : value).trim();
    if (!v) throw new Error('No barcode data');
    switch (format) {
      case 'ean13': return ean13(v);
      case 'ean8': return ean8(v);
      case 'upca': return upca(v);
      case 'code39': return code39(v);
      case 'code128': return code128(v);
    }
    if (/^\d+$/.test(v)) {
      if (v.length === 13 && gtinCheck(v.slice(0, 12)) === +v[12]) return ean13(v);
      if (v.length === 12 && gtinCheck(v.slice(0, 11)) === +v[11]) return upca(v);
      if (v.length === 8 && gtinCheck(v.slice(0, 7)) === +v[7]) return ean8(v);
    }
    return code128(v);
  }

  // ---------- QR code, byte mode, versions 1-10 ----------
  var QECC = {
    L: [1, [7, 10, 15, 20, 26, 18, 20, 24, 30, 18], [1, 1, 1, 1, 1, 2, 2, 2, 2, 4]],
    M: [0, [10, 16, 26, 18, 24, 16, 18, 22, 22, 26], [1, 1, 1, 2, 2, 4, 4, 4, 5, 5]],
    Q: [3, [13, 22, 18, 26, 18, 24, 18, 22, 20, 24], [1, 1, 2, 2, 4, 4, 6, 6, 8, 8]],
    H: [2, [17, 28, 22, 16, 22, 28, 26, 26, 24, 28], [1, 1, 2, 4, 4, 4, 5, 6, 8, 8]]
  };
  function rawModules(ver) {
    var r = (16 * ver + 128) * ver + 64;
    if (ver >= 2) { var na = Math.floor(ver / 7) + 2; r -= (25 * na - 10) * na - 55; if (ver >= 7) r -= 36; }
    return r;
  }
  function gmul(x, y) {
    var z = 0;
    for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; }
    return z;
  }
  function rsDivisor(deg) {
    var r = []; for (var i = 0; i < deg - 1; i++) r.push(0); r.push(1);
    var root = 1;
    for (i = 0; i < deg; i++) {
      for (var j = 0; j < r.length; j++) { r[j] = gmul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
      root = gmul(root, 2);
    }
    return r;
  }
  function rsRemainder(data, div) {
    var r = div.map(function () { return 0; });
    data.forEach(function (b) {
      var f = b ^ r.shift(); r.push(0);
      for (var i = 0; i < div.length; i++) r[i] ^= gmul(div[i], f);
    });
    return r;
  }
  function alignPos(ver) {
    if (ver === 1) return [];
    var na = Math.floor(ver / 7) + 2, step = Math.ceil((ver * 4 + 4) / (na * 2 - 2)) * 2, size = ver * 4 + 17, res = [6];
    for (var pos = size - 7; res.length < na; pos -= step) res.splice(1, 0, pos);
    return res;
  }
  var MASKS = [
    function (x, y) { return (x + y) % 2 === 0; },
    function (x, y) { return y % 2 === 0; },
    function (x) { return x % 3 === 0; },
    function (x, y) { return (x + y) % 3 === 0; },
    function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; },
    function (x, y) { return (x * y) % 2 + (x * y) % 3 === 0; },
    function (x, y) { return ((x * y) % 2 + (x * y) % 3) % 2 === 0; },
    function (x, y) { return ((x + y) % 2 + (x * y) % 3) % 2 === 0; }
  ];
  function penalty(m, n) {
    var s = 0, x, y, run, c, k;
    for (var pass = 0; pass < 2; pass++) {
      for (y = 0; y < n; y++) {
        run = 1; c = pass ? m[0][y] : m[y][0];
        for (x = 1; x < n; x++) {
          var v = pass ? m[x][y] : m[y][x];
          if (v === c) run++; else { if (run >= 5) s += run - 2; c = v; run = 1; }
        }
        if (run >= 5) s += run - 2;
        for (x = 0; x + 11 <= n; x++) {
          var a = '', b;
          for (k = 0; k < 11; k++) a += (pass ? m[x + k][y] : m[y][x + k]) ? '1' : '0';
          if (a === '10111010000' || a === '00001011101') s += 40;
        }
      }
    }
    var dark = 0;
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      if (m[y][x]) dark++;
      if (y < n - 1 && x < n - 1) { b = m[y][x]; if (b === m[y][x + 1] && b === m[y + 1][x] && b === m[y + 1][x + 1]) s += 3; }
    }
    var tot = n * n;
    s += (Math.ceil(Math.abs(dark * 20 - tot * 10) / tot) - 1) * 10;
    return s;
  }
  function qr(text, ecl) {
    var E = QECC[ecl] || QECC.M, bytes = Array.from(new TextEncoder().encode(String(text)));
    var ver, cap, i, j;
    for (ver = 1; ver <= 10; ver++) {
      cap = Math.floor(rawModules(ver) / 8) - E[1][ver - 1] * E[2][ver - 1];
      if (4 + (ver <= 9 ? 8 : 16) + bytes.length * 8 <= cap * 8) break;
    }
    if (ver > 10) throw new Error('Too long for a QR code at level ' + (QECC[ecl] ? ecl : 'M') + '. Shorten it or pick level L.');
    var bb = [];
    function put(val, len) { for (var q = len - 1; q >= 0; q--) bb.push((val >>> q) & 1); }
    put(4, 4); put(bytes.length, ver <= 9 ? 8 : 16);
    bytes.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, cap * 8 - bb.length));
    put(0, (8 - (bb.length % 8)) % 8);
    for (var pad = 0xec; bb.length < cap * 8; pad ^= 0xec ^ 0x11) put(pad, 8);
    var data = [];
    for (i = 0; i < bb.length; i += 8) { var by = 0; for (j = 0; j < 8; j++) by = (by << 1) | bb[i + j]; data.push(by); }

    var nb = E[2][ver - 1], el = E[1][ver - 1], raw = Math.floor(rawModules(ver) / 8);
    var nShort = nb - (raw % nb), shortLen = Math.floor(raw / nb), div = rsDivisor(el), blocks = [];
    for (i = 0, j = 0; i < nb; i++) {
      var dat = data.slice(j, j + shortLen - el + (i < nShort ? 0 : 1));
      j += dat.length;
      var ecc = rsRemainder(dat, div);
      if (i < nShort) dat.push(0);
      blocks.push(dat.concat(ecc));
    }
    var cw = [];
    for (i = 0; i < blocks[0].length; i++) {
      for (j = 0; j < blocks.length; j++) if (i !== shortLen - el || j >= nShort) cw.push(blocks[j][i]);
    }

    var n = ver * 4 + 17, mod = [], fn = [];
    for (i = 0; i < n; i++) { mod.push(new Array(n).fill(false)); fn.push(new Array(n).fill(false)); }
    function setF(x, y, d) { mod[y][x] = d; fn[y][x] = true; }
    for (i = 0; i < n; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }
    function finder(cx, cy) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy;
        if (x >= 0 && x < n && y >= 0 && y < n) setF(x, y, d !== 2 && d !== 4);
      }
    }
    finder(3, 3); finder(n - 4, 3); finder(3, n - 4);
    var ap = alignPos(ver), na = ap.length;
    for (i = 0; i < na; i++) for (j = 0; j < na; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
      for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) setF(ap[i] + dx, ap[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    function format(mask) {
      var d = (E[0] << 3) | mask, rem = d;
      for (var q = 0; q < 10; q++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      var bits = ((d << 10) | rem) ^ 0x5412;
      function g(k) { return ((bits >>> k) & 1) !== 0; }
      for (q = 0; q <= 5; q++) setF(8, q, g(q));
      setF(8, 7, g(6)); setF(8, 8, g(7)); setF(7, 8, g(8));
      for (q = 9; q < 15; q++) setF(14 - q, 8, g(q));
      for (q = 0; q < 8; q++) setF(n - 1 - q, 8, g(q));
      for (q = 8; q < 15; q++) setF(8, n - 15 + q, g(q));
      setF(8, n - 8, true);
    }
    format(0);
    if (ver >= 7) {
      var rem = ver;
      for (i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      var vb = (ver << 12) | rem;
      for (i = 0; i < 18; i++) {
        var col = ((vb >>> i) & 1) !== 0, a = n - 11 + (i % 3), b = Math.floor(i / 3);
        setF(a, b, col); setF(b, a, col);
      }
    }
    var bi = 0;
    for (var right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < n; vert++) for (j = 0; j < 2; j++) {
        var x = right - j, up = ((right + 1) & 2) === 0, y = up ? n - 1 - vert : vert;
        if (!fn[y][x] && bi < cw.length * 8) { mod[y][x] = ((cw[bi >>> 3] >>> (7 - (bi & 7))) & 1) !== 0; bi++; }
      }
    }
    function applyMask(k) {
      for (var y2 = 0; y2 < n; y2++) for (var x2 = 0; x2 < n; x2++) if (!fn[y2][x2] && MASKS[k](x2, y2)) mod[y2][x2] = !mod[y2][x2];
    }
    var best = 0, bestScore = Infinity;
    for (var k = 0; k < 8; k++) {
      applyMask(k); format(k);
      var sc = penalty(mod, n);
      if (sc < bestScore) { bestScore = sc; best = k; }
      applyMask(k);
    }
    applyMask(best); format(best);
    return { size: n, version: ver, modules: mod };
  }

  return { encode: encode, qr: qr, gtinCheck: gtinCheck, _c128: C128 };
})();
if (typeof module !== 'undefined') module.exports = Codes;
