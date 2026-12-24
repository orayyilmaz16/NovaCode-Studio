import type { GitBisectState } from '../types';
import { t } from '../i18n/uiText';
import '../i18n/uiTextGitHist';

/** Bisect IPC hata kodunu kullanıcı diline çevirir (bilinmeyen kodda genel metin; ham git çıktısı gösterilmez). */
export function bisectError(res: Pick<GitBisectState, 'stderr'>): string {
  switch (res.stderr) {
    case 'dirty-tree': return t('ghxBisectDirty');
    case 'bisect-active': return t('ghxBisectActive');
    case 'invalid-ref': return t('ghxBisectBadRef');
    case 'trust-required': return t('scmHunkTrust');
    default: return t('ghxBisectFail');
  }
}

/** Ekranın hangi adımda olduğu: başlatılmamış, süren, bitmiş (ilk kötü commit bulundu). */
export function bisectPhase(s: GitBisectState | null): 'idle' | 'running' | 'done' {
  if (!s || !s.active) return 'idle';
  return s.first ? 'done' : 'running';
}
