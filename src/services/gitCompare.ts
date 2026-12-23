// Dal karşılaştırma yardımcıları (saf): varsayılan taraf seçimi ve özet durumu. Arayüz: components/GitCompare.tsx
import type { GitRefs } from '../types';

export interface CompareSides { base: string; head: string }

/** Karşılaştırılacak ref adları: yerel dallar, uzak dallar, etiketler (yinelenen yok, sıralı: yerel önce). */
export function refNames(refs: Pick<GitRefs, 'local' | 'remote' | 'tags'> | null | undefined): { local: string[]; remote: string[]; tags: string[] } {
  const uniq = (xs: { name: string }[] | undefined) => Array.from(new Set((xs ?? []).map((x) => x.name)));
  return { local: uniq(refs?.local), remote: uniq(refs?.remote), tags: uniq(refs?.tags) };
}

/**
 * Varsayılan taraflar: head = geçerli dal; base = geçerli dal dışındaki main/master (yerel, yoksa origin/…), o da yoksa geçerli dalın yukarı akışı,
 * yoksa başka bir yerel dal. Uygun taraf yoksa base boş kalır.
 */
export function defaultSides(refs: Pick<GitRefs, 'local' | 'remote' | 'tags'> | null | undefined): CompareSides {
  const cur = refs?.local.find((l) => l.current);
  const head = cur?.name ?? 'HEAD';
  const names = refNames(refs);
  const pick = (cands: string[]) => cands.find((c) => c !== head && (names.local.includes(c) || names.remote.includes(c)));
  const base = pick(['main', 'master', 'origin/main', 'origin/master'])
    ?? (cur?.upstream && cur.upstream !== head ? cur.upstream : undefined)
    ?? names.local.find((n) => n !== head)
    ?? '';
  return { base, head };
}

export type CompareKind = 'same' | 'ahead' | 'behind' | 'diverged';
export function compareKind(ahead: number, behind: number): CompareKind {
  return ahead > 0 && behind > 0 ? 'diverged' : ahead > 0 ? 'ahead' : behind > 0 ? 'behind' : 'same';
}
