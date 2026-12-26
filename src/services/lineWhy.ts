// Commit geçmişi soru-cevap (G56): "bu satırı kim, neden değiştirdi?" — git blame (yalnız o satır) + commit iletisi + o commit'in bu dosyadaki farkı
// yerel modele sorulur. Veri: dosya adı, satır, yazar adı, tarih, commit konusu, kısaltılmış fark (≤3000 karakter); gizli dosyalarda hiç alınmaz;
// ana süreçte ayrıca scrubSecrets; yalnız yerel Ollama, saklanmaz. Test: line-why.test.cjs
import { explain, type ExplainResult } from './debugAi';
import { relativeToRoot } from './blame';
import { redactText } from './secretMask';
import { SECRET_PATH_RE } from './problemAsk';
import { diffOps, type DiffOp } from './inlineEdit';

export const WHY_DIFF_MAX = 3000;
export const WHY_WINDOW = 600; // fark penceresi (satır): daha büyük değişimde ayrıntı verilmez
export interface Blame { hash: string; author?: string; ts?: number; summary?: string }

const ddmmyyyy = (ts?: number) => { if (!ts) return '-'; const d = new Date(ts); return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`; };

/** Ortak baş/son satırlar atılır; kalan pencere küçükse satır farkı (±2 bağlam) metne çevrilir. `big` = pencere çok büyük. */
export function compactDiff(before: string, after: string): { text: string; big: boolean; cut: boolean } {
  const a = before.replace(/\r\n/g, '\n').split('\n'); const b = after.replace(/\r\n/g, '\n').split('\n');
  let s = 0; while (s < a.length && s < b.length && a[s] === b[s]) s++;
  let e = 0; while (e < a.length - s && e < b.length - s && a[a.length - 1 - e] === b[b.length - 1 - e]) e++;
  const ma = a.slice(s, a.length - e); const mb = b.slice(s, b.length - e);
  if (!ma.length && !mb.length) return { text: '', big: false, cut: false };
  if (ma.length > WHY_WINDOW || mb.length > WHY_WINDOW) return { text: '', big: true, cut: false };
  const ops: DiffOp[] = diffOps(ma.join('\n'), mb.join('\n'));
  const keep = new Array(ops.length).fill(false);
  ops.forEach((o, i) => { if (o.t !== ' ') for (let k = Math.max(0, i - 2); k <= Math.min(ops.length - 1, i + 2); k++) keep[k] = true; });
  const out: string[] = []; let skipped = false;
  ops.forEach((o, i) => { if (keep[i]) { out.push(`${o.t === ' ' ? ' ' : o.t} ${o.s.slice(0, 200)}`); skipped = false; } else if (!skipped) { out.push('  …'); skipped = true; } });
  let text = out.join('\n'); let cut = false;
  if (text.length > WHY_DIFF_MAX) { text = text.slice(0, WHY_DIFF_MAX); cut = true; }
  return { text, big: false, cut };
}

/** Modele giden bağlam (sırlar maskelenmiş). Gizli dosya ya da blame yoksa null. */
export function buildWhyContext(file: string, line: number, lineText: string, bl: Blame, before: string, after: string): { text: string; cut: boolean } | null {
  if (!bl.hash || (file && SECRET_PATH_RE.test(file))) return null;
  const d = compactDiff(before, after);
  const name = file.split(/[\\/]/).pop() || '-';
  const head = `Dosya: ${name}\nSatır ${line}: ${lineText.trim().slice(0, 300)}\nCommit: ${bl.hash} · ${(bl.author || '-').slice(0, 80)} · ${ddmmyyyy(bl.ts)}\nİleti: ${(bl.summary || '-').slice(0, 300)}\n`;
  const body = d.big ? '\n(Bu commit dosyada çok geniş bir bölümü değiştirmiş; fark ayrıntısı verilmedi.)' : d.text ? `\nFark (bu commit, bu dosya; - silinen, + eklenen):\n${d.text}` : '\n(Bu dosyada metin farkı yok.)';
  return { text: redactText(head + body).text, cut: d.cut };
}

type Err = 'secret' | 'empty' | 'none' | 'nogit';
export async function lineWhy(d: { file: string; root: string; line: number; lineText: string }): Promise<ExplainResult | { ok: false; error: Err }> {
  if (d.file && SECRET_PATH_RE.test(d.file)) return { ok: false, error: 'secret' };
  const api = window.electronAPI;
  const rel = relativeToRoot(d.root, d.file);
  if (!api?.gitBlameLine || !api.gitDiffFile || !rel || !d.root) return { ok: false, error: 'nogit' };
  const bl = await api.gitBlameLine(d.root, rel, d.line).catch(() => null) as ({ success?: boolean; none?: boolean; uncommitted?: boolean } & Blame) | null;
  if (!bl || !bl.success || bl.none || bl.uncommitted || !bl.hash) return { ok: false, error: 'none' };
  const df = await api.gitDiffFile(d.root, { path: rel, ref: bl.hash }).catch(() => null) as { success?: boolean; original?: string; modified?: string } | null;
  const c = buildWhyContext(d.file, d.line, d.lineText, bl, df?.success ? df.original ?? '' : '', df?.success ? df.modified ?? '' : '');
  if (!c) return { ok: false, error: 'empty' };
  return explain('line-why', c.text);
}
