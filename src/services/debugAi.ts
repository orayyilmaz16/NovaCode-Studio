// Hata ayıklama ve test için yapay zekâ açıklaması + izleme (watch) yardımcıları.
// Bağlam yalnız metindir ve yerel modele gider (loopback Ollama, ana süreçte scrubSecrets'ten geçer); hiçbir yerde saklanmaz.
import { getUiLang } from '../i18n/uiText';
import { loadSettings } from './settings';
import { stripAnsi, type TestSummary } from './testParse';

export const MAX_CONTEXT = 6000;
const baseName = (p: string) => p.split(/[\\/]/).pop() ?? p;
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();

export interface DebugSnapshot {
  status: string;
  reason: string;
  file: string | null;
  frames: { name: string; file?: string; line: number; url?: string }[];
  vars: { name: string; value: string }[];
  lines: { kind: string; text: string }[];
  watches?: { expr: string; value?: string; error?: string }[];
}

const isErrorLine = (k: string) => k === 'stderr' || k === 'error';

/** Açıklanacak bir şey var mı: duraklamış oturum ya da konsolda hata satırı. */
export const hasDebugSignal = (s: Pick<DebugSnapshot, 'status' | 'lines'>) => s.status === 'paused' || s.lines.some((l) => isErrorLine(l.kind));

/** Modele giden bağlam: durum, çağrı yığını (kullanıcı kodu), yerel değişkenler, izleme, konsolun sonu. En çok MAX_CONTEXT karakter. */
export function buildDebugContext(s: DebugSnapshot): string {
  const head: string[] = [];
  head.push(`Durum: ${s.status}${s.reason && s.reason !== 'other' ? ` (${s.reason})` : ''}${s.file ? ` — ${baseName(s.file)}` : ''}`);
  const user = s.frames.filter((f) => f.file);
  const frames = (user.length ? user : s.frames).slice(0, 8);
  if (frames.length) head.push('Çağrı yığını:\n' + frames.map((f) => `- ${clip(f.name || '(anonim)', 80)} (${f.file ? baseName(f.file) : baseName(f.url ?? '')}:${f.line})`).join('\n'));
  if (s.vars.length) head.push('Yerel değişkenler:\n' + s.vars.slice(0, 30).map((v) => `- ${clip(v.name, 60)} = ${clip(oneLine(v.value), 200)}`).join('\n'));
  const w = (s.watches ?? []).filter((x) => x.value !== undefined || x.error);
  if (w.length) head.push('İzlenen ifadeler:\n' + w.slice(0, 20).map((x) => `- ${clip(x.expr, 80)} = ${x.error ? `HATA: ${clip(oneLine(x.error), 160)}` : clip(oneLine(x.value ?? ''), 160)}`).join('\n'));
  const headText = head.join('\n\n');
  // Konsolun en yeni satırları, kalan bütçeye sığdığı kadar (eskiler önce atılır)
  const budget = Math.max(400, MAX_CONTEXT - headText.length - 40);
  const picked: string[] = [];
  let used = 0;
  const lines = s.lines.slice(-60);
  for (let i = lines.length - 1; i >= 0 && picked.length < 30; i--) {
    const l = `${isErrorLine(lines[i].kind) ? '[hata] ' : ''}${clip(lines[i].text.replace(/\s+$/g, ''), 300)}`;
    if (used + l.length + 1 > budget) break;
    picked.unshift(l);
    used += l.length + 1;
  }
  const out = picked.length ? `${headText}\n\nKonsol (son satırlar):\n${picked.join('\n')}` : headText;
  return out.slice(0, MAX_CONTEXT);
}

/** Başarısız testler için bağlam: özet, başarısız adlar, çıktının sonu (ANSI temiz). Başarısızlık yoksa boş. */
export function buildTestContext(raw: string, sum: TestSummary | null, label: string): string {
  if (!sum || sum.failed === 0) return '';
  const head = [`Test: ${clip(label, 80)} · çalıştırıcı: ${sum.runner} · geçen ${sum.passed}, kalan ${sum.failed}, atlanan ${sum.skipped}, toplam ${sum.total}`];
  if (sum.failures.length) head.push('Başarısız testler:\n' + sum.failures.slice(0, 20).map((f) => `- ${clip(f, 160)}`).join('\n'));
  const headText = head.join('\n\n');
  const budget = Math.max(600, MAX_CONTEXT - headText.length - 40);
  const clean = stripAnsi(raw.length > 60_000 ? raw.slice(-60_000) : raw).replace(/[ \t]+$/gm, '');
  const tail = clean.length > budget ? clean.slice(-budget) : clean;
  // Kesilen ilk satır yarım olabilir: ilk satır sınırına kadar at
  const nl = clean.length > budget ? tail.indexOf('\n') : -1;
  const body = (nl >= 0 ? tail.slice(nl + 1) : tail).trim();
  return `${headText}\n\nÇıktının sonu:\n${body}`.slice(0, MAX_CONTEXT);
}

export type ExplainResult = { ok: true; text: string } | { ok: false; error: 'empty' | 'no-model' | 'failed' | 'aborted' };

/** Yerel modelle açıklama ister. Boş bağlamda istek atmaz. */
export async function explain(kind: 'debug' | 'test' | 'code-explain' | 'code-simplify' | 'code-perf' | 'code-security' | 'code-review' | 'conflict' | 'commit-split' | 'compare' | 'lesson' | 'dep-audit' | 'next-edit' | 'code-edit' | 'crash-log' | 'chat-summary' | 'line-why', context: string, modelOverride?: string): Promise<ExplainResult> {
  if (!context.trim()) return { ok: false, error: 'empty' };
  const api = window.electronAPI?.ai;
  if (!api?.explain) return { ok: false, error: 'failed' };
  try {
    const model = (modelOverride ?? String(loadSettings().values.aiExplainModel ?? '')).trim(); // G29: açıklama/özet için ayrı küçük model (boş = otomatik)
    const r = await api.explain({ kind, context, lang: getUiLang(), ...(model ? { model } : {}) });
    if (r.success && r.text) return { ok: true, text: r.text };
    return { ok: false, error: r.error === 'no-model' || r.error === 'aborted' || r.error === 'empty' ? r.error : 'failed' };
  } catch {
    return { ok: false, error: 'failed' };
  }
}

// ---------- İzleme (watch) ----------
export const MAX_WATCHES = 20;
export const MAX_WATCH_EXPR = 200;
const WATCH_KEY = 'nova.debug.watches';

/** İfadeyi listeye ekler: kırpar, boşu ve tekrarı atar, üst sınırı korur. */
export function addWatch(list: string[], expr: string): string[] {
  const e = expr.trim().slice(0, MAX_WATCH_EXPR);
  if (!e || list.includes(e) || list.length >= MAX_WATCHES) return list;
  return [...list, e];
}

export function loadWatches(): string[] {
  try {
    const raw = JSON.parse(window.localStorage.getItem(WATCH_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string' && !!x.trim()).map((x) => x.slice(0, MAX_WATCH_EXPR)).slice(0, MAX_WATCHES) : [];
  } catch {
    return [];
  }
}

export function saveWatches(list: string[]) {
  try { window.localStorage.setItem(WATCH_KEY, JSON.stringify(list.slice(0, MAX_WATCHES))); } catch { /* depolama kapalı */ }
}

export interface WatchValue { value?: string; error?: string }

/** Ana süreçten dönen değerlendirme sonucunu izleme satırına çevirir. */
export function toWatchValue(r: { success: boolean; value?: string; error?: string } | null | undefined): WatchValue {
  if (!r) return { error: 'error' };
  if (!r.success) return { error: String(r.error ?? 'error') };
  if (r.error) return { error: r.error };
  return { value: String(r.value ?? '') };
}
