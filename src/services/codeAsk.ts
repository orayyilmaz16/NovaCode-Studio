// Editörde seçili kod için "bunu açıkla / basitleştir / performans / güvenlik" (G34): küçük yüzen kartta gösterilir, sohbet açılmaz.
// Veri: seçili kod (en çok 5000 karakter) + dosya adı + dil; gizli dosyalardan (.env, anahtar...) hiç alınmaz. Yalnız yerel model (ai:explain, ana süreçte
// scrubSecrets), saklanmaz. Test: code-ask.test.cjs
import { explain, type ExplainResult } from './debugAi';
import { SECRET_PATH_RE } from './problemAsk';
import { lineWhy } from './lineWhy';

export const CODE_ASK_EVENT = 'nova:code-ask';
export const CODE_KINDS = ['code-explain', 'code-simplify', 'code-perf', 'code-security'] as const;
export type CodeKind = (typeof CODE_KINDS)[number] | 'line-why';
export const CODE_MAX = 5000;
export interface CodeAskDetail { kind: CodeKind; file: string; lang: string; code: string; /** 'line-why' (G56): depo kökü ve satır numarası */ where?: { root: string; line: number } }

const base = (p: string) => p.split(/[\\/]/).pop() ?? p;

/** Modele giden bağlam; gizli dosya ya da boş/çok kısa seçim için null. Uzun seçim kesilir. */
export function buildCodeContext(file: string, lang: string, code: string): { text: string; cut: boolean } | null {
  if (!code || !code.trim() || code.trim().length < 3) return null;
  if (file && SECRET_PATH_RE.test(file)) return null;
  const cut = code.length > CODE_MAX;
  const body = (cut ? code.slice(0, CODE_MAX) : code).replace(/\u0000/g, '');
  return { text: `Dosya: ${file ? base(file) : '-'}\nDil: ${/^[\w.+#-]{1,30}$/.test(lang) ? lang : '-'}\n\n${body}`, cut };
}

export const isCodeKind = (k: unknown): k is CodeKind => typeof k === 'string' && (CODE_KINDS as readonly string[]).includes(k);

export async function codeAsk(d: CodeAskDetail): Promise<ExplainResult | { ok: false; error: 'secret' | 'empty' | 'none' | 'nogit' }> {
  if (d.file && SECRET_PATH_RE.test(d.file)) return { ok: false, error: 'secret' };
  if (d.kind === 'line-why') return d.where ? lineWhy({ file: d.file, root: d.where.root, line: d.where.line, lineText: d.code }) : { ok: false, error: 'nogit' };
  const c = buildCodeContext(d.file, d.lang, d.code);
  if (!c) return { ok: false, error: 'empty' };
  return explain(d.kind, c.text);
}

/** Editör eylemlerinden kartı açar (kart EditorArea'da dinler). */
export function requestCodeAsk(d: CodeAskDetail): void {
  window.dispatchEvent(new CustomEvent<CodeAskDetail>(CODE_ASK_EVENT, { detail: d }));
}
