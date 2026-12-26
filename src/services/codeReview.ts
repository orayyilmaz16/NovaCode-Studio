// Kod inceleme modu (G37): çalışma ağacı farkı (git diff HEAD; gizli dosyalar ana süreçte zaten atılır) yerel modele verilir, model satır yorumları
// (hata / stil / güvenlik) üretir. Veri: fark (eklenen satırlar numaralı, en çok 5500 karakter; sırlar maskelenir), yalnız yerel Ollama, saklanmaz.
// Uydurmaya karşı: yorum yalnız farkta gerçekten EKLENEN bir dosya+satıra işaret ediyorsa gösterilir, diğerleri atılır ve sayılır.
// "Düzeltmeye çevir" ajanı başlatır (düzenleme/komutlar yine onay kipine tabidir). Test: code-review.test.cjs
import { explain } from './debugAi';
import { redactText } from './secretMask';

export const REVIEW_MAX = 5500;
export type Tag = 'bug' | 'style' | 'security';
export interface ReviewItem { file: string; line: number; tag: Tag; comment: string }
export interface Annotated { text: string; added: Map<string, Set<number>>; files: number; cut: boolean }

/** Birleşik farkı modele uygun hâle getirir: `### dosya`, eklenen satırlar `+L<no>| kod`, bağlam ve silinenler kısa. */
export function annotateDiff(raw: string, max = REVIEW_MAX): Annotated {
  const added = new Map<string, Set<number>>();
  const out: string[] = []; let len = 0; let cut = false; let file = ''; let n = 0; let inHunk = false;
  const push = (s: string) => { if (cut) return; if (len + s.length + 1 > max) { cut = true; return; } out.push(s); len += s.length + 1; };
  for (const ln of raw.replace(/\r\n/g, '\n').split('\n')) {
    if (ln.startsWith('diff --git ')) { inHunk = false; continue; }
    if (ln.startsWith('+++ ')) { const p = ln.slice(4).replace(/^b\//, '').trim(); file = p === '/dev/null' ? '' : p; if (file) { added.set(file, added.get(file) ?? new Set()); push(`### ${file}`); } continue; }
    if (ln.startsWith('--- ') || ln.startsWith('index ') || ln.startsWith('new file') || ln.startsWith('deleted file')) continue;
    const h = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(ln);
    if (h) { n = Number(h[1]); inHunk = true; continue; }
    if (!inHunk || !file) continue;
    if (ln.startsWith('+')) { added.get(file)!.add(n); push(`+L${n}| ${ln.slice(1).slice(0, 220)}`); n++; }
    else if (ln.startsWith('-')) push(`-  | ${ln.slice(1).slice(0, 120)}`);
    else if (ln.startsWith(' ')) { push(` L${n}| ${ln.slice(1).slice(0, 120)}`); n++; }
  }
  return { text: out.join('\n'), added, files: [...added.values()].filter((s) => s.size).length, cut };
}

const TAGS: Record<string, Tag> = { bug: 'bug', hata: 'bug', error: 'bug', style: 'style', stil: 'style', security: 'security', 'güvenlik': 'security', guvenlik: 'security' };

/** Model çıktısı → doğrulanmış yorumlar. `dropped`: farkta olmayan dosya/satıra işaret eden (uydurma) ya da biçimsiz satırlar. */
export function parseReview(text: string, added: Map<string, Set<number>>, max = 8): { items: ReviewItem[]; dropped: number } {
  const items: ReviewItem[] = []; let dropped = 0; const seen = new Set<string>();
  for (const raw of text.split('\n')) {
    const ln = raw.replace(/^[-*•\d.)\s`]+/, '').replace(/`/g, '').trim();
    if (!ln || /^(none|yok|belirgin)/i.test(ln)) continue;
    const m = /^(.+?):L?(\d+)\s*[|\-–—]\s*([\p{L}]+)\s*[|\-–—:]\s*(.+)$/u.exec(ln);
    if (!m) { if (/:L?\d+/.test(ln)) dropped++; continue; }
    const tag = TAGS[m[3].toLowerCase()]; const file = m[1].trim().replace(/^b\//, ''); const line = Number(m[2]);
    if (!tag || !added.get(file)?.has(line)) { dropped++; continue; }
    const k = `${file}:${line}`; if (seen.has(k)) continue; seen.add(k);
    if (items.length < max) items.push({ file, line, tag, comment: m[4].trim().slice(0, 300) });
  }
  return { items, dropped };
}

export const fixPrompt = (i: ReviewItem): string => `Şu kod inceleme yorumunu düzelt (yalnız bu sorun, başka değişiklik yapma):\n${i.file}:${i.line} [${i.tag}] ${i.comment}`;

export type ReviewResult = { ok: true; items: ReviewItem[]; dropped: number; files: number; cut: boolean } | { ok: false; error: 'no-diff' | 'empty' | 'no-model' | 'failed' | 'aborted' };

/** Birleşik farktan yalnız verilen dosyaların bloklarını bırakır (G28: ajanın dokunduğu dosyalar). `abs` mutlak/göreli yollar; kök dışı yol eşleşmez. */
export function filterDiffByFiles(raw: string, root: string, abs: readonly string[]): string {
  const norm = (p: string) => p.split('\\').join('/').replace(/\/+$/, '').toLowerCase();
  const r = norm(root) + '/';
  const want = new Set(abs.map((p) => { const n = norm(p); return n.startsWith(r) ? n.slice(r.length) : n; }));
  return raw.replace(/\r\n/g, '\n').split(/^(?=diff --git )/m).filter((b) => { const m = /^\+\+\+ (?:b\/)?(.+)$/m.exec(b); return !!m && want.has(norm(m[1].trim())); }).join('');
}

export async function reviewChanges(root: string, only?: readonly string[]): Promise<ReviewResult> {
  const d = await window.electronAPI?.gitDiffText?.(root).catch(() => null);
  if (!d || !d.success) return { ok: false, error: 'failed' };
  const a = annotateDiff(only ? filterDiffByFiles(d.text, root, only) : d.text);
  if (!a.files) return { ok: false, error: 'no-diff' };
  const r = await explain('code-review', redactText(a.text).text);
  if (!r.ok) return { ok: false, error: r.error === 'empty' ? 'empty' : r.error };
  const p = parseReview(r.text, a.added);
  return { ok: true, items: p.items, dropped: p.dropped, files: a.files, cut: a.cut || d.truncated };
}
