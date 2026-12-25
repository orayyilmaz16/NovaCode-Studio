// Etkileşimli rebase arayüz mantığı (saf): satır modeli, taşıma, eylem kuralları, plan üretimi. Asıl doğrulama ana süreçtedir (electron/git/rebase.cjs).
// Kural: docs/brain/actions/git-github.md (Etkileşimli rebase)
export type RbAction = 'pick' | 'reword' | 'squash' | 'fixup' | 'drop';
export const RB_ACTIONS: readonly RbAction[] = ['pick', 'reword', 'squash', 'fixup', 'drop'];
export interface RbCommit { hash: string; short: string; subject: string; pushed: boolean }
export interface RbRow extends RbCommit { action: RbAction; message: string }
export type RbProblem = 'nothing-left' | 'first-cannot-squash' | 'empty-message' | null;

/** Ana süreçten gelen liste (en yeni önce) → arayüz satırları (eskiden yeniye; rebase sırası). */
export const rowsFromCommits = (commits: readonly RbCommit[]): RbRow[] =>
  commits.slice().reverse().map((c) => ({ ...c, action: 'pick' as const, message: c.subject }));

/** i. satırı yön (-1 yukarı = daha eski, +1 aşağı = daha yeni) kadar taşır; sınır dışıysa aynı dizi. */
export function moveRow<T>(rows: readonly T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (!Number.isInteger(i) || i < 0 || i >= rows.length || j < 0 || j >= rows.length) return rows.slice();
  const out = rows.slice();
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

export const setAction = (rows: readonly RbRow[], i: number, action: RbAction): RbRow[] => rows.map((r, k) => (k === i ? { ...r, action } : r));
export const setMessage = (rows: readonly RbRow[], i: number, message: string): RbRow[] => rows.map((r, k) => (k === i ? { ...r, message: message.slice(0, 5000) } : r));

/** Uygulamadan önce arayüz denetimi (ana süreç de aynısını yapar). */
export function problemOf(rows: readonly RbRow[]): RbProblem {
  const kept = rows.filter((r) => r.action !== 'drop');
  if (!kept.length) return 'nothing-left';
  if (kept[0].action === 'squash' || kept[0].action === 'fixup') return 'first-cannot-squash';
  if (rows.some((r) => r.action === 'reword' && !r.message.trim())) return 'empty-message';
  return null;
}

/** Değişiklik var mı (hepsi pick + özgün sıra = boşa çalışmaz)? `orig`: ilk satır hash sırası. */
export const isChanged = (rows: readonly RbRow[], orig: readonly string[]): boolean => rows.some((r, i) => r.action !== 'pick' || r.hash !== orig[i]);

export const toPlan = (rows: readonly RbRow[]): { hash: string; action: RbAction; message?: string }[] =>
  rows.map((r) => (r.action === 'reword' ? { hash: r.hash, action: r.action, message: r.message } : { hash: r.hash, action: r.action }));

export const anyPushed = (rows: readonly RbRow[]): boolean => rows.some((r) => r.pushed);
