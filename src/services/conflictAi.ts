// Çakışma çözümü önerisi (G55): bir çakışma bloğunda iki tarafın amacını yerel modele özetletir ve "bizimki / onlarınki / ikisi" önerisi alır.
// YALNIZ öneri: seçimi kullanıcı onaylar (düğmeyle uygulanır), dosyaya hiçbir şey kendiliğinden yazılmaz; model serbest metin üretip birleştirmez.
// Veri: blok satırları (≤4000 karakter; sırlar maskelenir; gizli dosyalarda hiç sorulmaz), yalnız yerel Ollama, saklanmaz. Test: conflict-ai.test.cjs
import { explain } from './debugAi';
import { redactText } from './secretMask';
import { SECRET_PATH_RE } from './problemAsk';
import type { GitConflictBlock } from '../types';

export const CONFLICT_CTX_MAX = 4000;
export type Pick = 'ours' | 'theirs' | 'both';
export interface Suggestion { ours: string; theirs: string; pick: Pick | null; why: string }

const clip = (lines: readonly string[], n: number) => lines.join('\n').slice(0, n);

/** Modele giden bağlam; gizli dosyada ya da boş bloklarda null. */
export function buildConflictContext(file: string, b: GitConflictBlock): string | null {
  if (!file || SECRET_PATH_RE.test(file) || (!b.ours.length && !b.theirs.length)) return null;
  const each = Math.floor((CONFLICT_CTX_MAX - 400) / 2);
  const name = file.split(/[\\/]/).pop() || '-';
  const text = `File: ${name}\n### OURS${b.labelOurs ? ` (${b.labelOurs.slice(0, 60)})` : ''}\n${clip(b.ours, each)}\n### THEIRS${b.labelTheirs ? ` (${b.labelTheirs.slice(0, 60)})` : ''}\n${clip(b.theirs, each)}${b.before.length ? `\n### CONTEXT BEFORE\n${clip(b.before.slice(-4), 300)}` : ''}`;
  return redactText(text).text.slice(0, CONFLICT_CTX_MAX);
}

/** Model yanıtı: `OURS: …`, `THEIRS: …`, `CHOICE: ours|theirs|both`, `WHY: …`. Geçersiz seçim → pick null (yalnız özet gösterilir). */
export function parseSuggestion(text: string): Suggestion | null {
  const get = (k: string) => { const m = new RegExp(`^\\s*[-*]?\\s*${k}\\s*:\\s*(.+)$`, 'im').exec(text); return m ? m[1].trim().replace(/^[`"']|[`"']$/g, '').slice(0, 300) : ''; };
  const ours = get('OURS'); const theirs = get('THEIRS'); const why = get('WHY');
  const c = get('CHOICE').toLowerCase().replace(/[^a-z]/g, '');
  const pick: Pick | null = c === 'ours' || c === 'theirs' || c === 'both' ? c : null;
  if (!ours && !theirs) return null;
  return { ours, theirs, pick, why };
}

export type SuggestResult = { ok: true; s: Suggestion } | { ok: false; error: 'secret' | 'empty' | 'no-model' | 'failed' | 'aborted' };

export async function suggestResolution(file: string, b: GitConflictBlock): Promise<SuggestResult> {
  const ctx = buildConflictContext(file, b);
  if (!ctx) return { ok: false, error: SECRET_PATH_RE.test(file) ? 'secret' : 'empty' };
  const r = await explain('conflict', ctx);
  if (!r.ok) return { ok: false, error: r.error };
  const s = parseSuggestion(r.text);
  return s ? { ok: true, s } : { ok: false, error: 'failed' };
}
