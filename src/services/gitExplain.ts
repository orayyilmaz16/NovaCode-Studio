import type { GitResult } from '../types';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import '../i18n/uiTextGitConflict';

/** Git/GitHub hata kodlarını kullanıcı diline çevirir; bilinmeyenlerde git'in kendi mesajı gösterilir. */
export function explainGit(res: Pick<GitResult, 'stderr'>): string {
  const e = res.stderr || '';
  if (e === 'diverged') return t('gitDiverged');
  if (e === 'github-required') return t('gitLocked');
  if (e === 'merge-conflict') return t('scmMergeConflictMsg');
  if (e === 'has-staged') return t('scmCommitAllHasStaged');
  if (e === 'conflicts') return t('scmCommitAllConflicts');
  if (e === 'nothing-to-commit') return t('scmCommitAllNothing');
  if (e === 'trust-required') return t('scmHunkTrust');
  if (e === 'detached') return t('scmGitDetached');
  if (e === 'no-remote') return t('gitNoRemote');
  if (e === 'dirty') return t('scmGitDirty');
  if (e === 'conflict') return t('scmGitConflictAborted');
  if (e === 'conflict-open') return t('gcfConflictOpen');
  if (e === 'markers-left') return t('gcfMarkersStage');
  if (e === 'empty') return t('scmGitEmptyPick');
  if (e === 'merge-commit') return t('scmGitMergeCommit');
  if (e === 'operation-in-progress') return t('scmGitOpInProgress');
  if (e === 'no-commits') return t('scmGitNoCommits');
  if (e === 'invalid-ref' || e === 'invalid-branch') return t('gitFailed');
  return e && e.length < 400 ? e : t('gitFailed');
}

/** Dosya yolunun son parçası ve üst klasörü (liste satırları için). */
export function splitPath(p: string) {
  const i = Math.max(p.lastIndexOf('/'), p.lastIndexOf('\\'));
  return i < 0 ? { dir: '', name: p } : { dir: p.slice(0, i + 1), name: p.slice(i + 1) };
}
