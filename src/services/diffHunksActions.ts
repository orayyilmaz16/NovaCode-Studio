// Fark sekmesi blok/satır sahneleme isteklerinin saf (arayüzsüz) mantığı: IPC çağrısı + sonuç iletisi. Birim testlenir (DiffHunks bileşeni kullanır).
import type { ElectronBridge, GitLineSelection } from '../types';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import '../i18n/uiTextGitLocal';
import '../i18n/uiTextGitLines';

type Api = Pick<ElectronBridge, 'gitApplyLines' | 'gitApplyHunks'>;
export interface ActionResult { ok: boolean; msg: string }

/** Ana sürecin hata kodu → kullanıcı iletisi (stale: liste eskidi; trust-required: çalışma alanı güvenilmiyor; secret-file: gizli dosya). */
export function applyErrorText(stderr: string | undefined, fallback: 'scmHunkFail' | 'glPatchFail'): string {
  if (stderr === 'stale') return t('scmHunkStale');
  if (stderr === 'trust-required') return t('scmHunkTrust');
  if (stderr === 'secret-file') return t('gwSecretFile');
  return t(fallback);
}

export async function applyLinesRequest(api: Api, repo: string, a: { path: string; mode: 'stage' | 'unstage' | 'discard'; stamp: string; selection: GitLineSelection[]; count: number }): Promise<ActionResult> {
  if (typeof api.gitApplyLines !== 'function') return { ok: false, msg: t('glPatchFail') };
  try {
    const r = await api.gitApplyLines(repo, { path: a.path, mode: a.mode, stamp: a.stamp, selection: a.selection });
    if (r.success) return { ok: true, msg: t('glApplied').replace('{n}', String(r.lines ?? a.count)) + (r.eol ? ' ' + t(r.eol === 'mixed' ? 'gwEolMixed' : 'gwEolMismatch') : '') };
    return { ok: false, msg: applyErrorText(r.stderr, 'glPatchFail') };
  } catch {
    return { ok: false, msg: t('glPatchFail') };
  }
}

export async function applyHunksRequest(api: Api, repo: string, a: { path: string; staged: boolean; indices: number[]; stamp: string }): Promise<ActionResult> {
  if (typeof api.gitApplyHunks !== 'function') return { ok: false, msg: t('scmHunkFail') };
  try {
    const r = await api.gitApplyHunks(repo, a);
    return r.success ? { ok: true, msg: '' } : { ok: false, msg: applyErrorText(r.stderr, 'scmHunkFail') };
  } catch {
    return { ok: false, msg: t('scmHunkFail') };
  }
}
