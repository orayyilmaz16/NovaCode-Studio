// Çalışma alanı yeniden adlandırma önizlemesi (saf): LSP düzenlemelerini metne uygular, satır bazlı önizleme üretir.
// Konumlar LSP'deki gibi 0 tabanlı satır + UTF-16 sütundur (JS dizgeleriyle aynı). Dosya erişimi çağıranda.
// Kural: docs/brain/actions/editor-tools.md (Çalışma alanı yeniden adlandırma önizlemesi)
export interface RnEdit { sl: number; sc: number; el: number; ec: number; text: string }
export interface RnFile { path: string; edits: RnEdit[] }
export interface RnLine { line: number; before: string; after: string }

const lineStarts = (text: string): number[] => {
  const s = [0];
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) s.push(i + 1);
  return s;
};

/** Konum → kaydırma; satır yoksa ya da sütun satır sonunu (satır sonu karakteri hariç) aşıyorsa null. */
function offsetOf(text: string, starts: number[], line: number, ch: number): number | null {
  if (!Number.isInteger(line) || !Number.isInteger(ch) || line < 0 || ch < 0 || line >= starts.length) return null;
  const begin = starts[line];
  let end = line + 1 < starts.length ? starts[line + 1] - 1 : text.length; // \n öncesi
  if (end > begin && text.charCodeAt(end - 1) === 13) end--; // \r\n
  return begin + ch <= end ? begin + ch : null;
}

/** Düzenlemeleri uygular. Geçersiz konum ya da çakışan aralıklarda { ok:false } (hiçbir şey değişmez). */
export function applyEdits(text: string, edits: readonly RnEdit[]): { ok: true; text: string } | { ok: false } {
  const starts = lineStarts(text);
  const spans: { a: number; b: number; t: string }[] = [];
  for (const e of edits) {
    const a = offsetOf(text, starts, e.sl, e.sc), b = offsetOf(text, starts, e.el, e.ec);
    if (a === null || b === null || b < a || typeof e.text !== 'string') return { ok: false };
    spans.push({ a, b, t: e.text });
  }
  spans.sort((x, y) => x.a - y.a || x.b - y.b);
  for (let i = 1; i < spans.length; i++) if (spans[i].a < spans[i - 1].b) return { ok: false };
  let out = '';
  let pos = 0;
  for (const s of spans) { out += text.slice(pos, s.a) + s.t; pos = s.b; }
  return { ok: true, text: out + text.slice(pos) };
}

const clip = (s: string) => (s.length > 160 ? s.slice(0, 157) + '…' : s);

/** Etkilenen satırların önce/sonra görünümü (1 tabanlı satır no). Tek satırlık düzenlemeler birlikte uygulanır; çok satırlı düzenlemede "sonra" boş kalır. En çok 200 satır. */
export function previewLines(text: string, edits: readonly RnEdit[], max = 200): RnLine[] {
  const lines = text.split('\n').map((l) => l.replace(/\r$/, ''));
  const byLine = new Map<number, RnEdit[]>();
  const multi = new Set<number>();
  for (const e of edits) {
    if (e.sl !== e.el || e.text.includes('\n')) { multi.add(e.sl); continue; }
    const l = byLine.get(e.sl) ?? [];
    l.push(e); byLine.set(e.sl, l);
  }
  const rows: RnLine[] = [];
  for (const ln of [...new Set([...byLine.keys(), ...multi])].sort((a, b) => a - b)) {
    if (rows.length >= max) break;
    const before = lines[ln];
    if (before === undefined) continue;
    if (multi.has(ln)) { rows.push({ line: ln + 1, before: clip(before), after: '' }); continue; }
    const r = applyEdits(before, (byLine.get(ln) ?? []).map((e) => ({ ...e, sl: 0, el: 0 })));
    rows.push({ line: ln + 1, before: clip(before), after: r.ok ? clip(r.text) : '' });
  }
  return rows;
}
