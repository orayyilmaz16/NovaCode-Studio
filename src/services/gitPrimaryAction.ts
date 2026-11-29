// Git panelindeki ana düğmenin ("akıllı düğme") karar mantığı (saf; arayüzden ayrı, test edilebilir).
// Düğme duruma göre sıradaki eyleme dönüşür: değişiklik varsa Commit; commit atıldıktan sonra Dalı yayınla / Gönder / Çek / Eşzamanla.
import type { ScmTextKey } from '../i18n/uiTextScm';

/** commit: commit at · publish: dalı yayınla · push: gönder · pull: çek · sync: eşzamanla (ayrışmışsa ana süreç güvenle reddeder). */
export type PrimaryKind = 'commit' | 'publish' | 'push' | 'pull' | 'sync';

export interface PrimaryInput {
  /** Sahnelenmiş dosya sayısı. */
  staged: number;
  /** Sahnelenmemiş değişiklik sayısı (çakışmalar hariç). */
  unstaged: number;
  conflicts: number;
  merging: boolean;
  hasMessage: boolean;
  hasRemote: boolean;
  hasUpstream: boolean;
  detached: boolean;
  hasBranch: boolean;
  ahead: number;
  behind: number;
}

export interface PrimaryState {
  kind: PrimaryKind;
  /** Düğme metni için anahtar; sayılar/oklar `suffix` içindedir (çevrilmez). */
  labelKey: ScmTextKey | 'gitCommit';
  suffix: string;
  /** İpucu anahtarı (commit için çağıran, akıllı commit ipucunu kendisi seçer). */
  tipKey: ScmTextKey | 'gitCommit' | 'gitPush' | 'gitPull' | 'gitSync';
  /** Bu eylem şu an yapılabilir mi (meşgul durumunu çağıran ayrıca ekler). */
  disabled: boolean;
  ahead: number;
  behind: number;
}

/**
 * Öncelik: bekleyen iş (değişiklik, çakışma, birleştirme) varken her zaman Commit. İş yoksa ve uzak depo varsa sıradaki adım:
 * yayınlanmamış dal → Dalı yayınla; önde+geride → Eşzamanla; yalnız önde → Gönder; yalnız geride → Çek. Aksi halde pasif Commit.
 */
export function primaryAction(i: PrimaryInput): PrimaryState {
  const changes = i.staged + i.unstaged;
  const canSmart = i.staged === 0 && i.unstaged > 0 && i.conflicts === 0;
  const commit = (): PrimaryState => ({
    kind: 'commit',
    labelKey: 'gitCommit',
    suffix: ` (${i.staged > 0 ? i.staged : i.unstaged})`,
    tipKey: 'gitCommit',
    disabled: !(i.hasMessage && (i.staged > 0 || canSmart)),
    ahead: i.ahead,
    behind: i.behind
  });
  // Bekleyen iş varken ya da uzak depo yokken/ayrık HEAD'deyken başka eylem önerilmez
  if (changes > 0 || i.conflicts > 0 || i.merging || !i.hasRemote || i.detached) return commit();
  const base = { ahead: i.ahead, behind: i.behind, disabled: false };
  if (!i.hasUpstream) {
    return i.hasBranch ? { kind: 'publish', labelKey: 'scmPublishBranch', suffix: '', tipKey: 'scmPublishBranchTip', ...base } : commit();
  }
  if (i.ahead > 0 && i.behind > 0) return { kind: 'sync', labelKey: 'scmPrimarySync', suffix: ` ↑${i.ahead} ↓${i.behind}`, tipKey: 'gitSync', ...base };
  if (i.ahead > 0) return { kind: 'push', labelKey: 'scmPrimaryPush', suffix: ` ↑${i.ahead}`, tipKey: 'gitPush', ...base };
  if (i.behind > 0) return { kind: 'pull', labelKey: 'scmPrimaryPull', suffix: ` ↓${i.behind}`, tipKey: 'gitPull', ...base };
  return commit();
}

/** Düğmeyi çalıştırırken `busy` etiketlerinden hangisi bu eyleme aittir (kind → run() etiketi). */
export const PRIMARY_BUSY: Record<PrimaryKind, string> = { commit: 'commit', publish: 'publish-branch', push: 'push', pull: 'pull', sync: 'sync' };

/** Bu eylem şu an çalışıyor mu? Commit'ten sonra zincirlenen push/sync de ana düğmede dönen simge gösterir. */
export function isPrimaryBusy(kind: PrimaryKind, busy: string | null): boolean {
  if (!busy) return false;
  return busy === PRIMARY_BUSY[kind] || (kind === 'commit' && (busy === 'push' || busy === 'sync'));
}
