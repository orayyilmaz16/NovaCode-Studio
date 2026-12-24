// Görüntüleyici araçları: saf işlevler (DOM yok), scripts/tests/viewer-tools.test.cjs ile sınanır. Hepsi salt okunur ve yereldir:
// veri cihazdan çıkmaz. CSV dışa aktarma/kopyalama, basit JSONPath, JPEG EXIF özeti (GPS ayrı tutulur), renk HEX, defter Markdown/HTML.
import { childPath, kindOf } from './jsonTree';
import { sourceOf, shownOutputs, type Notebook } from './notebook';

// ---------- CSV: kopyalama / dışa aktarma ----------
const needsQuote = (s: string, d: string) => s.includes(d) || /["\r\n]/.test(s);
/** Tek hücreyi RFC 4180 kuralıyla (gerekirse tırnak, "" kaçışı) yazar. CSV enjeksiyonu: biçim değişmez, yalnız veri kopyalanır. */
export const quoteCell = (s: string, d: string): string => (needsQuote(s, d) ? `"${s.replace(/"/g, '""')}"` : s);
/** Satırları ayırıcıyla metne çevirir (başlık satırı verilirse en başa eklenir). Sınır: en çok maxRows satır. */
export function rowsToDelimited(rows: string[][], header: string[] | null, delim: string, maxRows = 200_000): string {
  const out: string[] = [];
  if (header) out.push(header.map((c) => quoteCell(c, delim)).join(delim));
  for (let i = 0; i < rows.length && i < maxRows; i++) out.push(rows[i].map((c) => quoteCell(c ?? '', delim)).join(delim));
  return out.join('\n');
}
/** Bir sütunun görünen değerleri (satır sırası = order), başlık dahil değil; satır başına bir değer. */
export const columnText = (body: string[][], order: number[], col: number): string => order.map((r) => body[r]?.[col] ?? '').join('\n');
export const MIN_COL_W = 80;
export const MAX_COL_W = 480;
export const clampColW = (w: number): number => (Number.isFinite(w) ? Math.min(MAX_COL_W, Math.max(MIN_COL_W, Math.round(w))) : 168);

// ---------- JSONPath (alt küme) ----------
export const MAX_PATH_RESULTS = 1000;
const MAX_PATH_NODES = 300_000;
type Seg = { t: 'key'; k: string } | { t: 'idx'; i: number } | { t: 'any' } | { t: 'deep'; k: string } | { t: 'filter'; path: string[]; op: string | null; lit: unknown };
export interface PathHit { path: string; value: unknown }
export type PathResult = { ok: true; hits: PathHit[]; truncated: boolean } | { ok: false; error: 'empty' | 'syntax' | 'too-long' };

const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*/;
function parseLiteral(s: string): { v: unknown } | null {
  const x = s.trim();
  if (x === 'true') return { v: true };
  if (x === 'false') return { v: false };
  if (x === 'null') return { v: null };
  if (/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(x)) return { v: Number(x) };
  const m = /^'((?:[^'\\]|\\.)*)'$/.exec(x) ?? /^"((?:[^"\\]|\\.)*)"$/.exec(x);
  return m ? { v: m[1].replace(/\\(.)/g, '$1') } : null;
}
/** "$.a[0].b", "$..id", "$.liste[*].ad", "$.x[?(@.yas>=18)]" biçimini ayrıştırır; desteklenmeyen sözdizimi 'syntax'. */
export function parsePath(expr: string): Seg[] | 'empty' | 'syntax' | 'too-long' {
  const s = expr.trim();
  if (!s) return 'empty';
  if (s.length > 500) return 'too-long';
  if (s[0] !== '$') return 'syntax';
  const segs: Seg[] = [];
  let i = 1;
  while (i < s.length) {
    if (s.startsWith('..', i)) {
      const m = IDENT.exec(s.slice(i + 2));
      if (!m) return 'syntax';
      segs.push({ t: 'deep', k: m[0] }); i += 2 + m[0].length;
    } else if (s[i] === '.') {
      if (s[i + 1] === '*') { segs.push({ t: 'any' }); i += 2; continue; }
      const m = IDENT.exec(s.slice(i + 1));
      if (!m) return 'syntax';
      segs.push({ t: 'key', k: m[0] }); i += 1 + m[0].length;
    } else if (s[i] === '[') {
      const rest = s.slice(i);
      let m: RegExpExecArray | null;
      if ((m = /^\[\*\]/.exec(rest))) { segs.push({ t: 'any' }); i += m[0].length; }
      else if ((m = /^\[(-?\d{1,9})\]/.exec(rest))) { segs.push({ t: 'idx', i: Number(m[1]) }); i += m[0].length; }
      else if ((m = /^\[(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")\]/.exec(rest))) { let k: string; if (m[2] !== undefined) { try { k = JSON.parse(`"${m[2]}"`) as string; } catch { return 'syntax'; } } else k = m[1].replace(/\\(.)/g, '$1'); segs.push({ t: 'key', k }); i += m[0].length; }
      else if ((m = /^\[\?\(\s*@((?:\.[A-Za-z_$][A-Za-z0-9_$]*)*)\s*(?:(==|!=|<=|>=|<|>)\s*((?:'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|[^)\]]+?)))?\s*\)\]/.exec(rest))) {
        const path = m[1] ? m[1].slice(1).split('.') : [];
        if (m[2]) { const lit = parseLiteral(m[3]); if (!lit) return 'syntax'; segs.push({ t: 'filter', path, op: m[2], lit: lit.v }); }
        else segs.push({ t: 'filter', path, op: null, lit: null });
        i += m[0].length;
      } else return 'syntax';
    } else return 'syntax';
  }
  return segs;
}

const cmp = (a: unknown, op: string, b: unknown): boolean => {
  if (op === '==') return a === b;
  if (op === '!=') return a !== b;
  if ((typeof a === 'number' && typeof b === 'number') || (typeof a === 'string' && typeof b === 'string')) {
    return op === '<' ? a < b : op === '>' ? a > b : op === '<=' ? a <= b : a >= b;
  }
  return false;
};
const kids = (v: unknown): [string | number, unknown][] => (Array.isArray(v) ? v.map((x, i) => [i, x] as [number, unknown]) : v && typeof v === 'object' ? Object.entries(v as Record<string, unknown>) : []);
const own = (o: unknown, k: string): { has: boolean; v?: unknown } => (o && typeof o === 'object' && !Array.isArray(o) && Object.prototype.hasOwnProperty.call(o, k) ? { has: true, v: (o as Record<string, unknown>)[k] } : { has: false });

/** Yol ifadesini kök değere uygular. Üst sınırlar: 1000 sonuç, 300.000 düğüm. Salt okunur; `__proto__` vb. yalnız kendi özelliğiyse okunur. */
export function jsonPathQuery(root: unknown, expr: string): PathResult {
  const segs = parsePath(expr);
  if (typeof segs === 'string') return { ok: false, error: segs };
  let cur: PathHit[] = [{ path: '$', value: root }];
  let nodes = 0;
  let truncated = false;
  for (const sg of segs) {
    const next: PathHit[] = [];
    const push = (h: PathHit) => { if (next.length >= MAX_PATH_RESULTS) { truncated = true; return false; } next.push(h); return true; };
    outer: for (const h of cur) {
      if (++nodes > MAX_PATH_NODES) { truncated = true; break; }
      if (sg.t === 'key') { const o = own(h.value, sg.k); if (o.has && !push({ path: childPath(h.path, sg.k), value: o.v })) break outer; }
      else if (sg.t === 'idx') {
        if (Array.isArray(h.value)) { const n = h.value.length; const j = sg.i < 0 ? n + sg.i : sg.i; if (j >= 0 && j < n && !push({ path: childPath(h.path, j), value: h.value[j] })) break outer; }
      } else if (sg.t === 'any') { for (const [k, v] of kids(h.value)) if (!push({ path: childPath(h.path, k), value: v })) break outer; }
      else if (sg.t === 'deep') {
        const stack: PathHit[] = [h];
        while (stack.length) {
          const x = stack.pop() as PathHit;
          if (++nodes > MAX_PATH_NODES) { truncated = true; break outer; }
          const o = own(x.value, sg.k);
          if (o.has && !push({ path: childPath(x.path, sg.k), value: o.v })) break outer;
          const ch = kids(x.value);
          for (let q = ch.length - 1; q >= 0; q--) stack.push({ path: childPath(x.path, ch[q][0]), value: ch[q][1] });
        }
      } else {
        for (const [k, v] of kids(h.value)) {
          let t: unknown = v; let present = true;
          for (const p of sg.path) { const o = own(t, p); if (!o.has) { present = false; break; } t = o.v; }
          const pass = !present ? false : sg.op ? cmp(t, sg.op, sg.lit) : true;
          if (pass && !push({ path: childPath(h.path, k), value: v })) break outer;
        }
      }
    }
    cur = next;
  }
  return { ok: true, hits: cur, truncated };
}
/** Değeri panoya gidecek metne çevirir: metin olduğu gibi, nesne/dizi girintili JSON. */
export const valueToText = (v: unknown): string => (kindOf(v) === 'string' ? (v as string) : kindOf(v) === 'object' || kindOf(v) === 'array' ? JSON.stringify(v, null, 2) : String(v));

// ---------- Renk ----------
const h2 = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
export const toHex = (r: number, g: number, b: number): string => `#${h2(r)}${h2(g)}${h2(b)}`.toUpperCase();

// ---------- JPEG EXIF özeti ----------
export interface ExifSummary { make?: string; model?: string; date?: string; exposure?: string; fNumber?: string; iso?: number; focal?: string; orientation?: number; hasGps: boolean; gps?: { lat: number; lon: number } }
const asciiAt = (b: Uint8Array, o: number, n: number) => { let s = ''; for (let i = 0; i < n && o + i < b.length && b[o + i] !== 0; i++) s += String.fromCharCode(b[o + i]); return s.trim(); };

/** JPEG EXIF (APP1) özetini okur; EXIF yoksa/bozuksa null. Sınır denetimli, yalnız okur. GPS koordinatı `gps` alanındadır: arayüz varsayılan olarak gizler. */
export function parseExif(b: Uint8Array): ExifSummary | null {
  if (b.length < 12 || b[0] !== 0xFF || b[1] !== 0xD8) return null;
  let p = 2;
  let tiff = -1;
  while (p + 4 <= b.length) {
    if (b[p] !== 0xFF) return null;
    const mk = b[p + 1];
    if (mk === 0xDA || mk === 0xD9) break;
    const len = (b[p + 2] << 8) | b[p + 3];
    if (len < 2) return null;
    if (mk === 0xE1 && asciiAt(b, p + 4, 4) === 'Exif' && b[p + 4 + 4] === 0 && p + 10 <= b.length) { tiff = p + 10; break; }
    p += 2 + len;
  }
  if (tiff < 0 || tiff + 8 > b.length) return null;
  const le = b[tiff] === 0x49 && b[tiff + 1] === 0x49;
  if (!le && !(b[tiff] === 0x4D && b[tiff + 1] === 0x4D)) return null;
  const u16 = (o: number) => (o + 2 <= b.length && o >= 0 ? (le ? b[o] | (b[o + 1] << 8) : (b[o] << 8) | b[o + 1]) : 0);
  const u32 = (o: number) => (o + 4 <= b.length && o >= 0 ? (le ? (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0 : ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0) : 0);
  const ifd = (off: number): Map<number, { type: number; count: number; at: number }> => {
    const m = new Map<number, { type: number; count: number; at: number }>();
    const base = tiff + off;
    const n = Math.min(u16(base), 200);
    for (let i = 0; i < n; i++) {
      const e = base + 2 + i * 12;
      if (e + 12 > b.length) break;
      const type = u16(e + 2); const count = u32(e + 4);
      const size = ({ 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1 } as Record<number, number>)[type] ?? 0;
      m.set(u16(e), { type, count, at: size * count <= 4 ? e + 8 : tiff + u32(e + 8) });
    }
    return m;
  };
  const rat = (at: number) => { const d = u32(at + 4); return d ? u32(at) / d : 0; };
  const out: ExifSummary = { hasGps: false };
  const i0 = ifd(u32(tiff + 4));
  const str = (m: ReturnType<typeof ifd>, tag: number) => { const e = m.get(tag); return e && e.type === 2 ? asciiAt(b, e.at, Math.min(e.count, 64)) : undefined; };
  out.make = str(i0, 0x010F); out.model = str(i0, 0x0110);
  const or = i0.get(0x0112); if (or && or.type === 3) out.orientation = u16(or.at);
  const ex = i0.get(0x8769);
  if (ex) {
    const m = ifd(u32(ex.at));
    out.date = str(m, 0x9003);
    const et = m.get(0x829A); if (et && et.type === 5) { const v = rat(et.at); if (v > 0) out.exposure = v < 1 ? `1/${Math.round(1 / v)}` : String(Math.round(v * 10) / 10); }
    const fn = m.get(0x829D); if (fn && fn.type === 5) { const v = rat(fn.at); if (v > 0) out.fNumber = `f/${Math.round(v * 10) / 10}`; }
    const iso = m.get(0x8827); if (iso && iso.type === 3) out.iso = u16(iso.at);
    const fl = m.get(0x920A); if (fl && fl.type === 5) { const v = rat(fl.at); if (v > 0) out.focal = `${Math.round(v * 10) / 10} mm`; }
  }
  const gp = i0.get(0x8825);
  if (gp) {
    const g = ifd(u32(gp.at));
    out.hasGps = g.size > 0;
    const la = g.get(2); const lo = g.get(4);
    if (la && lo && la.type === 5 && lo.type === 5 && la.count === 3 && lo.count === 3) {
      const dms = (at: number) => rat(at) + rat(at + 8) / 60 + rat(at + 16) / 3600;
      let lat = dms(la.at); let lon = dms(lo.at);
      if (str(g, 1) === 'S') lat = -lat;
      if (str(g, 3) === 'W') lon = -lon;
      if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) out.gps = { lat, lon };
    }
  }
  return out;
}
/** data: URL'in yalnız ilk kısmını (EXIF APP1 ≤ 64 KB) bayta çevirir. */
export function dataUrlHead(src: string, maxChars = 100_000): Uint8Array {
  const i = src.indexOf('base64,');
  if (i < 0) return new Uint8Array(0);
  const b64 = src.slice(i + 7, i + 7 + maxChars - (maxChars % 4));
  try { const bin = atob(b64); const u = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k); return u; } catch { return new Uint8Array(0); }
}

// ---------- Defter dışa aktarma ----------
export const escapeHtml = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fenceOf = (s: string) => { const m = s.match(/`+/g); const n = Math.max(2, ...(m ?? []).map((x) => x.length)) + 1; return '`'.repeat(n); };
const cellOutputText = (c: Notebook['cells'][number]): string => shownOutputs(c.outputs).filter((o) => o.kind === 'text').map((o) => (o as { text: string }).text).join('\n');

/** Defteri Markdown'a çevirir: markdown hücreleri olduğu gibi, kod hücreleri çitli blok; metin çıktıları (görseller yazılmaz) isteğe bağlı. */
export function notebookToMarkdown(nb: Notebook, title = '', withOutputs = true): string {
  const out: string[] = [];
  if (title) out.push(`# ${title.replace(/[\r\n]+/g, ' ').slice(0, 120)}`, '');
  for (const c of nb.cells) {
    const src = sourceOf(c).replace(/\r\n?/g, '\n').replace(/\n+$/, '');
    if (c.cell_type === 'markdown') { out.push(src, ''); continue; }
    const f = fenceOf(src);
    out.push(`${f}${c.cell_type === 'code' ? 'python' : ''}`, src, f, '');
    if (withOutputs && c.cell_type === 'code') { const o = cellOutputText(c).replace(/\n+$/, ''); if (o) { const f2 = fenceOf(o); out.push(`${f2}text`, o, f2, ''); } }
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}
/** Defteri tek dosyalık HTML'e çevirir: TÜM metin kaçışlanır (ham HTML/betik üretilmez), markdown hücresi düz metin olarak <pre>'de. Çağıran ayrıca dompurify'dan geçirir. */
export function notebookToHtml(nb: Notebook, title = '', withOutputs = true): string {
  const ttl = escapeHtml(title.replace(/[\r\n]+/g, ' ').slice(0, 120) || 'Notebook');
  const parts: string[] = [];
  for (const c of nb.cells) {
    const src = escapeHtml(sourceOf(c).replace(/\r\n?/g, '\n').replace(/\n+$/, ''));
    parts.push(`<section class="${c.cell_type === 'code' ? 'code' : 'text'}"><pre>${src}</pre>`);
    if (withOutputs && c.cell_type === 'code') {
      for (const o of shownOutputs(c.outputs)) {
        if (o.kind === 'text') parts.push(`<pre class="out${o.err ? ' err' : ''}">${escapeHtml(o.text)}</pre>`);
        else if (/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(o.src)) parts.push(`<img alt="" src="${o.src}">`);
      }
    }
    parts.push('</section>');
  }
  return `<article><h1>${ttl}</h1>${parts.join('')}</article>`;
}
/** Tek hücrenin metin çıktısı (ayrı kaydetmek için); yoksa boş. */
export const cellOutputsText = (nb: Notebook, i: number): string => (nb.cells[i] ? cellOutputText(nb.cells[i]) : '');
