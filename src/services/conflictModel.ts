// Çakışma çözücünün saf mantığı (arayüzsüz, birim testlenir): blok seçimleri, işlem/tür adları, hata kodu → ileti anahtarı.
import type { GitConflictChoice, GitConflictKind, GitConflictList } from '../types';
import type { GcfTextKey } from '../i18n/uiTextGitConflict';

export type Choice = GitConflictChoice | null;

export const emptyChoices = (n: number): Choice[] => Array.from({ length: Math.max(0, n) }, () => null);
export const unresolvedCount = (c: readonly Choice[]): number => c.filter((x) => x === null).length;
export const setOne = (c: readonly Choice[], i: number, v: Choice): Choice[] => c.map((x, k) => (k === i ? v : x));
/** Tümüne aynı seçim; 'base' yalnız ortak atası olan bloklarda (hasBase[i]) geçerlidir, diğerleri olduğu gibi kalır. */
export const setAll = (c: readonly Choice[], v: GitConflictChoice, hasBase: readonly boolean[] = []): Choice[] => c.map((x, i) => (v === 'base' && !hasBase[i] ? x : v));

export const OPERATION_KEY: Record<string, GcfTextKey> = {
  merge: 'gcfOpMerge', 'cherry-pick': 'gcfOpCherry', revert: 'gcfOpRevert', rebase: 'gcfOpRebase', other: 'gcfOpOther'
};
export const KIND_KEY: Record<GitConflictKind, GcfTextKey> = {
  text: 'gcfKindText', binary: 'gcfKindBinary', 'deleted-by-us': 'gcfKindUs', 'deleted-by-them': 'gcfKindThem', special: 'gcfKindSpecial', secret: 'gcfKindSecret'
};

/** Dosya türünde blok düzeyinde seçim yapılabilir mi? (yalnız düz metin) */
export const blockLevel = (k: GitConflictKind | undefined): boolean => k === 'text';

/** Sürdür/iptal edilebilen gerçek bir işlem var mı? (other = stash uygulaması gibi, işlem yok) */
export const hasOperation = (op: GitConflictList['operation']): boolean => op === 'merge' || op === 'cherry-pick' || op === 'revert' || op === 'rebase';

/** Ana sürecin hata kodu → ileti anahtarı. Bilinmeyen kod genel hata. */
export function errorKey(stderr: string | undefined): GcfTextKey {
  switch (stderr) {
    case 'stale': return 'gcfStale';
    case 'markers-left': return 'gcfMarkersStage';
    case 'unsupported-action': return 'gcfWholeOnly';
    case 'malformed': return 'gcfMalformed';
    case 'too-many': return 'gcfTooMany';
    case 'no-operation': return 'gcfNoOp';
    case 'conflicts': return 'gcfNeedAll';
    default: return 'gcfFail';
  }
}

/** Çözülmüş sayılan dosya sayısı: listede kalmayan (sahnelenmiş) + bu oturumda çözülenler; toplam = açık + çözülen. */
export function progress(list: Pick<GitConflictList, 'files' | 'resolved'> | null): { done: number; total: number } {
  const open = list?.files?.length ?? 0;
  const done = list?.resolved?.length ?? 0;
  return { done, total: open + done };
}
