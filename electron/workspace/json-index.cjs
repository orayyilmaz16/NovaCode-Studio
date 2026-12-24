'use strict';
// Büyük JSON için akışlı dizin (en çok 64 MB): dosya ana süreçte parça parça (256 KB) okunur, tamamı bellekte tutulmaz.
// `openIndex`: dosyayı baştan sona tarar (sıkı JSON sözdizimi denetimi), kök düzeyin ilk sayfasını (anahtar/indeks, bayt aralığı, tür, çocuk sayısı) döner.
// `children`: yalnız istenen kapsayıcının bayt aralığını tarar ve bir sonraki sayfayı döner (tembel; renderer tüm dosyayı hiç görmez).
// `valueText`: tek değerin metni (en çok 2 MB). Bayt düzeyinde tarama güvenlidir: UTF-8 çok baytlı karakterler ASCII yapısal baytları içermez.
// Bozuk JSON güvenle { ok:false, error } döner (özel durum fırlatmaz). Salt okunurdur; hiçbir şey yazılmaz, günlüğe içerik düşmez.
// Ayrıntı: docs/brain/actions/data-viewers.md
const fs = require('fs');
const { isValidPath } = require('../security/paths.cjs');

const MAX_FILE = 64 * 1024 * 1024; // dizinlenebilir en büyük dosya
const CHUNK = 256 * 1024;          // tek okuma parçası (bellek tavanı bununla orantılı)
const MAX_DEPTH = 100000;          // iç içe derinlik üst sınırı (yığın dizisi bellek tavanı)
const TOKEN_BYTES = 600;           // anahtar/skaler önizleme için tutulan en çok bayt
const PAGE_DEFAULT = 500;
const PAGE_MAX = 2000;
const VALUE_MAX = 2 * 1024 * 1024; // json:value ile alınabilen en büyük değer metni

const S_VALUE = 0;      // değer bekleniyor (':' ya da dizide ',' sonrası)
const S_VALUE_END = 1;  // dizi açıldı: değer ya da ']' beklenir
const S_KEY_END = 2;    // nesne açıldı: anahtar ya da '}' beklenir
const S_KEY = 3;        // nesnede ',' sonrası: anahtar
const S_COLON = 4;
const S_AFTER = 5;      // değer bitti: ',' ya da kapanış
const S_DONE = 6;       // kök değer bitti: yalnız boşluk
const OBJ = 1;
const ARR = 2;

class JsonError extends Error { constructor(code) { super(code); this.code = code; } }
const NUM_RE = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
const isHex = (b) => (b >= 0x30 && b <= 0x39) || (b >= 0x41 && b <= 0x46) || (b >= 0x61 && b <= 0x66);
const isLit = (b) => (b >= 0x30 && b <= 0x39) || (b >= 0x41 && b <= 0x5a) || (b >= 0x61 && b <= 0x7a) || b === 0x2b || b === 0x2d || b === 0x2e;
const ESC_OK = new Uint8Array(128);
for (const c of '"\\/bfnrt') ESC_OK[c.charCodeAt(0)] = 1;

/** Kırpılmış ya da tam JSON dizesi (tırnaklar dahil bayt dizisi) → görüntülenecek metin. */
function decodeString(buf, len, complete) {
  const s = buf.toString('utf8', 0, len);
  if (complete) { try { return { text: JSON.parse(s), more: false }; } catch { return { text: s.slice(1, -1), more: false }; } }
  for (let cut = 0; cut <= 8; cut++) {
    try { return { text: JSON.parse(s.slice(0, s.length - cut) + '"').replace(/\uFFFD$/, ''), more: true }; } catch { /* kesilen kaçış dizisini at, yeniden dene */ }
  }
  return { text: s.slice(1).replace(/\uFFFD$/, ''), more: true };
}

/**
 * fh üzerinde [from, to) bayt aralığını tarar. o: { skip, limit, full, container, onChunk }.
 * Dönen: { root:{kind,start,end,count,preview?}, children:[...], total, hasMore }.
 *  full: dosyanın tamamını doğrular ve kök çocuk sayısını (total) tam sayar; değilse sayfa dolunca erken durur.
 *  container: kök bir nesne/dizi olmalıdır (children çağrısı).
 */
async function scan(fh, from, to, o) {
  const skip = Math.max(0, o.skip | 0);
  const limit = Math.max(0, o.limit | 0);
  const full = !!o.full;
  const buf = Buffer.allocUnsafe(Math.max(1, Math.min(o.chunk > 0 ? o.chunk | 0 : CHUNK, to - from))); // o.chunk yalnız testler için (parça sınırı sınaması)
  const tok = Buffer.allocUnsafe(TOKEN_BYTES);
  let tokLen = 0;
  let tokOver = false;
  let capOn = false;

  const stack = [];
  let depth = 0;
  let st = S_VALUE;
  let inStr = false; let esc = false; let hex = 0; let strIsKey = false;
  let inLit = false; let lit = '';
  const root = { kind: null, start: -1, end: -1, count: 0 };
  let n = 0;                 // kök çocuk sayısı (değer başlangıçları)
  const children = [];
  let cur = null;            // toplanmakta olan çocuk
  let pendKey = null;        // sıradaki çocuğun anahtarı
  let hasMore = false;
  let stopped = false;

  const capStart = () => { capOn = true; tokLen = 0; tokOver = false; };
  const capByte = (b) => { if (tokLen < TOKEN_BYTES) tok[tokLen++] = b; else tokOver = true; };
  const wanted = () => n >= skip && children.length < limit;

  const valueEnd = (endPos, scalarKind) => {
    if (depth === 0) { root.end = endPos; if (scalarKind) root.kind = scalarKind; return; }
    if (depth !== 1 || !cur) return;
    cur.end = endPos;
    if (scalarKind) {
      cur.kind = scalarKind;
      if (scalarKind === 'string') { const d = decodeString(tok, tokLen, !tokOver); cur.preview = d.text; cur.more = d.more || undefined; }
      else cur.preview = tok.toString('latin1', 0, tokLen);
    }
    capOn = false;
    children.push(cur);
    cur = null;
  };

  const beginValue = (b, pos) => {
    const kind = b === 0x7b ? 'object' : b === 0x5b ? 'array' : b === 0x22 ? 'string' : 'lit';
    if (depth === 0) {
      if (o.container && kind !== 'object' && kind !== 'array') throw new JsonError('bad-range');
      root.start = pos; root.kind = kind;
    } else if (depth === 1) {
      const idx = n++;
      if (idx >= skip && children.length < limit) {
        cur = { i: idx, kind, start: pos, end: -1, count: 0 };
        if (root.kind === 'object') cur.key = pendKey === null ? '' : pendKey;
        if (kind === 'string' || kind === 'lit') { capStart(); capByte(b); }
      }
      pendKey = null;
    } else if (depth === 2 && cur) cur.count++;
    if (kind === 'object' || kind === 'array') {
      if (depth >= MAX_DEPTH) throw new JsonError('too-deep');
      stack.push(kind === 'object' ? OBJ : ARR); depth++;
      st = kind === 'object' ? S_KEY_END : S_VALUE_END;
    } else if (kind === 'string') { inStr = true; strIsKey = false; esc = false; hex = 0; }
    else { inLit = true; lit = String.fromCharCode(b); }
  };

  const endLiteral = (endPos) => {
    inLit = false;
    let kind;
    if (lit === 'true' || lit === 'false') kind = 'boolean';
    else if (lit === 'null') kind = 'null';
    else if (NUM_RE.test(lit)) kind = 'number';
    else throw new JsonError('bad-literal');
    valueEnd(endPos, kind);
    st = depth === 0 ? S_DONE : S_AFTER;
  };

  const feed = (b, pos) => {
    if (inStr) {
      if (capOn) capByte(b);
      if (hex > 0) { if (!isHex(b)) throw new JsonError('bad-escape'); hex--; return; }
      if (esc) { esc = false; if (b === 0x75) hex = 4; else if (b >= 128 || !ESC_OK[b]) throw new JsonError('bad-escape'); return; }
      if (b === 0x5c) { esc = true; return; }
      if (b === 0x22) {
        inStr = false;
        if (strIsKey) { if (capOn) { pendKey = decodeString(tok, tokLen, !tokOver).text + (tokOver ? '…' : ''); capOn = false; } st = S_COLON; }
        else { valueEnd(pos + 1, 'string'); st = depth === 0 ? S_DONE : S_AFTER; }
        return;
      }
      if (b < 0x20) throw new JsonError('bad-char');
      return;
    }
    if (inLit) {
      if (isLit(b)) { if (lit.length >= 64) throw new JsonError('bad-literal'); lit += String.fromCharCode(b); if (capOn) capByte(b); return; }
      endLiteral(pos);
    }
    if (b === 0x20 || b === 0x0a || b === 0x0d || b === 0x09) return;
    switch (b) {
      case 0x22:
        if (st === S_VALUE || st === S_VALUE_END) beginValue(b, pos);
        else if (st === S_KEY || st === S_KEY_END) {
          inStr = true; strIsKey = true; esc = false; hex = 0;
          if (depth === 1 && wanted()) { capStart(); capByte(b); }
        } else throw new JsonError('unexpected');
        return;
      case 0x7b: case 0x5b:
        if (st !== S_VALUE && st !== S_VALUE_END) throw new JsonError('unexpected');
        beginValue(b, pos);
        return;
      case 0x3a:
        if (st !== S_COLON) throw new JsonError('unexpected');
        st = S_VALUE; return;
      case 0x2c:
        if (st !== S_AFTER) throw new JsonError('unexpected');
        if (depth === 1 && !full && limit > 0 && children.length >= limit) { hasMore = true; stopped = true; return; }
        st = stack[depth - 1] === OBJ ? S_KEY : S_VALUE; return;
      case 0x7d: case 0x5d: {
        const want = b === 0x7d ? OBJ : ARR;
        const emptyOk = b === 0x7d ? st === S_KEY_END : st === S_VALUE_END;
        if (stack[depth - 1] !== want || !(st === S_AFTER || emptyOk)) throw new JsonError('unexpected');
        stack.pop(); depth--;
        valueEnd(pos + 1, null);
        st = depth === 0 ? S_DONE : S_AFTER;
        return;
      }
      default:
        if ((st === S_VALUE || st === S_VALUE_END) && isLit(b)) { beginValue(b, pos); return; }
        throw new JsonError(st === S_DONE ? 'trailing' : 'unexpected');
    }
  };

  let pos = from;
  while (pos < to && !stopped) {
    const len = Math.min(buf.length, to - pos);
    const { bytesRead } = await fh.read(buf, 0, len, pos);
    if (!bytesRead) throw new JsonError('truncated');
    for (let i = 0; i < bytesRead && !stopped; i++) {
      const b = buf[i];
      if (inStr && !esc && hex === 0 && b !== 0x22 && b !== 0x5c && b >= 0x20) { if (capOn) capByte(b); continue; } // dize içi hızlı yol
      feed(b, pos + i);
    }
    pos += bytesRead;
    if (o.onChunk) o.onChunk();
  }
  if (!stopped) {
    if (inLit) endLiteral(to);
    if (inStr) throw new JsonError('unterminated');
    if (root.start < 0) throw new JsonError('empty');
    if (st !== S_DONE) throw new JsonError('truncated');
  }
  root.count = n;
  if (root.kind === 'lit') root.kind = 'string';
  return { root, children, total: stopped ? null : n, hasMore: stopped ? hasMore : n > skip + children.length };
}

const clampPage = (v) => { const x = Number(v); return Number.isInteger(x) ? Math.min(PAGE_MAX, Math.max(1, x)) : PAGE_DEFAULT; };
const isOffset = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
const sigOf = (st) => `${st.size}:${Math.floor(st.mtimeMs)}`;

async function withFile(file, fn) {
  let fh;
  try {
    const st = await fs.promises.stat(file);
    if (!st.isFile()) return { ok: false, error: 'not-file' };
    if (st.size > MAX_FILE) return { ok: false, error: 'too-large', size: st.size };
    fh = await fs.promises.open(file, 'r');
    return await fn(fh, st);
  } catch (e) {
    if (e instanceof JsonError) return { ok: false, error: e.code === 'bad-range' ? 'bad-range' : 'invalid', reason: e.code };
    return { ok: false, error: 'read' };
  } finally {
    if (fh) { try { await fh.close(); } catch { /* kapalı */ } }
  }
}

/** Dosyayı baştan sona doğrular ve kökün ilk sayfasını döner: { ok, size, sig, root, children, total, hasMore }. */
function openIndex(file, opts = {}) {
  return withFile(file, async (fh, st) => {
    const head = Buffer.alloc(3);
    const { bytesRead } = await fh.read(head, 0, 3, 0);
    const from = bytesRead === 3 && head[0] === 0xEF && head[1] === 0xBB && head[2] === 0xBF ? 3 : 0; // UTF-8 BOM atlanır (bayt konumları mutlak kalır)
    const r = await scan(fh, from, st.size, { skip: 0, limit: clampPage(opts.limit), full: true, onChunk: opts.onChunk, chunk: opts.chunk });
    return { ok: true, size: st.size, sig: sigOf(st), root: r.root, children: r.children, total: r.total, hasMore: r.hasMore };
  });
}

/** Bir kapsayıcının (bayt aralığı) bir sayfa çocuğunu döner. node: { start, end, sig, skip, limit }. */
function children(file, node, opts = {}) {
  if (!node || typeof node !== 'object') return Promise.resolve({ ok: false, error: 'bad-range' });
  return withFile(file, async (fh, st) => {
    const { start, end } = node;
    if (!isOffset(start, st.size) || !isOffset(end, st.size) || end <= start || (node.skip !== undefined && !isOffset(node.skip, 1e9))) return { ok: false, error: 'bad-range' };
    if (typeof node.sig !== 'string' || node.sig !== sigOf(st)) return { ok: false, error: 'changed' };
    const r = await scan(fh, start, end, { skip: node.skip || 0, limit: clampPage(node.limit), full: false, container: true, onChunk: opts.onChunk, chunk: opts.chunk });
    return { ok: true, children: r.children, hasMore: r.hasMore, total: r.total };
  });
}

/** Tek değerin metni: dize çözülür, nesne/dizi girintili JSON olur. En çok 2 MB. */
function valueText(file, node) {
  if (!node || typeof node !== 'object') return Promise.resolve({ ok: false, error: 'bad-range' });
  return withFile(file, async (fh, st) => {
    const { start, end } = node;
    if (!isOffset(start, st.size) || !isOffset(end, st.size) || end <= start) return { ok: false, error: 'bad-range' };
    if (typeof node.sig !== 'string' || node.sig !== sigOf(st)) return { ok: false, error: 'changed' };
    if (end - start > VALUE_MAX) return { ok: false, error: 'too-large', size: end - start };
    const b = Buffer.alloc(end - start);
    const { bytesRead } = await fh.read(b, 0, b.length, start);
    const raw = b.toString('utf8', 0, bytesRead);
    try {
      const v = JSON.parse(raw);
      return { ok: true, text: typeof v === 'string' ? v : v !== null && typeof v === 'object' ? JSON.stringify(v, null, 2) : raw };
    } catch { return { ok: false, error: 'invalid' }; }
  });
}

/** IPC kaydı: yalnız ana pencere (fromMain), geçerli yol + izinli dosya + .json uzantısı. */
function register({ ipcMain, isAllowed, fromMain }) {
  const gate = (e, file) => {
    if (typeof fromMain === 'function' && !fromMain(e)) return 'forbidden';
    if (typeof file !== 'string' || !isValidPath(file) || file.length > 4096 || !/\.json$/i.test(file) || !isAllowed(file)) return 'outside';
    return null;
  };
  ipcMain.handle('json:open', (e, file) => { const g = typeof file === 'string' && isValidPath(file) ? gate(e, file) : 'outside'; return g ? { ok: false, error: g } : openIndex(file); });
  ipcMain.handle('json:children', (e, file, node) => { const g = typeof file === 'string' && isValidPath(file) ? gate(e, file) : 'outside'; return g ? { ok: false, error: g } : children(file, node && typeof node === 'object' ? { start: node.start, end: node.end, sig: node.sig, skip: node.skip, limit: node.limit } : null); });
  ipcMain.handle('json:value', (e, file, node) => { const g = typeof file === 'string' && isValidPath(file) ? gate(e, file) : 'outside'; return g ? { ok: false, error: g } : valueText(file, node && typeof node === 'object' ? { start: node.start, end: node.end, sig: node.sig } : null); });
}

module.exports = { openIndex, children, valueText, scan, register, MAX_FILE, CHUNK, MAX_DEPTH, PAGE_DEFAULT, PAGE_MAX, VALUE_MAX };
