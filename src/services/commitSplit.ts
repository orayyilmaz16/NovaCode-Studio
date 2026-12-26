// Commit bölme önerisi (G58): çok dosyalı çalışma ağacı değişikliğini mantıksal commit gruplarına ayırmayı yerel modelden ister.
// Veri: yalnız dosya YOLLARI + durum harfi (en çok 60 dosya, yol ≤160); dosya içeriği gönderilmez; gizli dosyalar listeye hiç girmez. Yalnız yerel Ollama.
// Öneri: model yalnız gruplar ve başlıklar üretir, uydurma yollar atılır, dağıtılmayan dosyalar "Diğer" grubuna düşer. Uygulama kullanıcı onaylıdır:
// "Bu grubu sahnele" yalnız sahneleme (index) değiştirir, çalışma ağacı dosyalarına dokunmaz. Test: commit-split.test.cjs
import { explain } from './debugAi';
import { SECRET_PATH_RE } from './problemAsk';

export const SPLIT_MAX_FILES = 60;
export const SPLIT_MAX_GROUPS = 6;
export interface SplitFile { path: string; st: string }
export interface SplitGroup { title: string; files: string[] }

export function buildSplitContext(files: readonly SplitFile[]): { text: string; sent: string[]; skipped: number } {
  const sent: string[] = []; let skipped = 0;
  for (const f of files) {
    if (SECRET_PATH_RE.test(f.path) || /[\r\n]/.test(f.path)) { skipped++; continue; }
    if (sent.length >= SPLIT_MAX_FILES) { skipped++; continue; }
    sent.push(f.path);
  }
  const st = new Map(files.map((f) => [f.path, f.st] as const));
  return { text: sent.map((p) => `${(st.get(p) || 'M').slice(0, 1)} ${p.slice(0, 160)}`).join('\n'), sent, skipped };
}

/** Yanıt: `GROUP: başlık` + `- yol` satırları. Bilinmeyen yol ve tekrarlar atılır; dağıtılmayanlar "Diğer"e (başlık `rest` ile işaretlenir). */
export function parseSplit(text: string, sent: readonly string[], restTitle = 'chore: other changes'): { groups: SplitGroup[]; dropped: number } {
  const known = new Set(sent); const used = new Set<string>(); const groups: SplitGroup[] = []; let cur: SplitGroup | null = null; let dropped = 0;
  for (const raw of text.split('\n')) {
    const g = /^\s*(?:[-*#\d.)\s]*)GROUP\s*:\s*(.+)$/i.exec(raw);
    if (g) { if (groups.length >= SPLIT_MAX_GROUPS) { cur = null; dropped++; continue; } cur = { title: g[1].replace(/[`"]/g, '').trim().slice(0, 100), files: [] }; groups.push(cur); continue; }
    const f = /^\s*[-*•]\s*`?(.+?)`?\s*$/.exec(raw);
    if (!f || !cur) continue;
    const p = f[1].replace(/^[MADRU?]\s+/, '').trim();
    if (!known.has(p) || used.has(p)) { dropped++; continue; }
    used.add(p); cur.files.push(p);
  }
  const out = groups.filter((x) => x.files.length && x.title);
  const rest = sent.filter((p) => !used.has(p));
  if (rest.length && out.length) out.push({ title: restTitle, files: [...rest] });
  return { groups: out, dropped };
}

export type SplitResult = { ok: true; groups: SplitGroup[]; skipped: number; dropped: number } | { ok: false; error: 'few' | 'empty' | 'no-model' | 'failed' | 'aborted' };

export async function suggestSplit(files: readonly SplitFile[], restTitle?: string): Promise<SplitResult> {
  const c = buildSplitContext(files);
  if (c.sent.length < 3) return { ok: false, error: 'few' };
  const r = await explain('commit-split', c.text);
  if (!r.ok) return { ok: false, error: r.error };
  const p = parseSplit(r.text, c.sent, restTitle);
  return p.groups.length ? { ok: true, groups: p.groups, skipped: c.skipped, dropped: p.dropped } : { ok: false, error: 'failed' };
}
