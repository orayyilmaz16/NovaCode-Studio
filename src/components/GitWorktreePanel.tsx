import React, { useCallback, useEffect, useState } from 'react';
import { FolderTree, Loader2, Lock, Plus, Trash2 } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import { suggestWorktreeDir, worktreeName } from '../services/gitWorktree';
import { useConfirm } from './ConfirmDialog';
import type { GitResult, GitWorktree } from '../types';

// Git paneli: çalışma ağaçları (git worktree): listele, ekle (yeni ya da var olan dal), kaldır. Yalnız yerel git; veri cihazdan çıkmaz.
// Kaldırma onaylıdır ve zorlamasızdır: kaydedilmemiş değişiklik varsa git reddeder. Ana ve kilitli ağaç kaldırılamaz (ana süreç de reddeder).
interface Props {
  repo: string;
  busy: boolean;
  run: (label: string, fn: () => Promise<GitResult>, okText?: string) => Promise<boolean>;
  say: (kind: 'ok' | 'err', text: string) => void;
}

const iconBtn = 'p-1 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-transparent';
const field = 'w-full bg-nv-editor border border-zinc-700/80 rounded px-2 py-1 text-xs text-zinc-200 outline-none focus:border-indigo-500';

export const GitWorktreePanel: React.FC<Props> = ({ repo, busy, run, say }) => {
  const api = window.electronAPI;
  const { confirm, dialog } = useConfirm();
  const [list, setList] = useState<GitWorktree[] | null>(null);
  const [branch, setBranch] = useState('');
  const [dir, setDir] = useState('');
  const [dirTouched, setDirTouched] = useState(false);
  const [create, setCreate] = useState(true);
  const load = useCallback(async () => {
    if (!api?.gitWorktreeList) return;
    const r = await api.gitWorktreeList(repo);
    setList(r.success ? r.worktrees : []);
  }, [api, repo]);
  useEffect(() => { void load(); }, [load]);
  if (!api?.gitWorktreeAdd) return null;

  const onBranch = (v: string) => { setBranch(v); if (!dirTouched) setDir(v.trim() ? suggestWorktreeDir(repo, v) : ''); };
  const add = async () => {
    const b = branch.trim();
    if (!b || !dir.trim()) return;
    const ok = await run('worktree', () => api.gitWorktreeAdd(repo, dir.trim(), b, create), t('scmWtAdded'));
    if (ok) { setBranch(''); setDir(''); setDirTouched(false); await load(); }
  };
  const remove = async (w: GitWorktree) => {
    if (!(await confirm(t('scmWtRemoveConfirm').replace('{n}', worktreeName(w.path)), { danger: true, confirmLabel: t('scmWtRemove') }))) return;
    const ok = await run('worktree', () => api.gitWorktreeRemove(repo, w.path), t('scmWtRemoved'));
    if (!ok) say('err', t('scmWtRemoveFail'));
    await load();
  };

  return (
    <div className="pb-1" data-git-worktrees>
      {dialog}
      <form className="space-y-1.5 px-1 pb-1.5" onSubmit={(e) => { e.preventDefault(); void add(); }}>
        <input value={branch} onChange={(e) => onBranch(e.target.value)} maxLength={120} placeholder={t('scmWtBranch')} aria-label={t('scmWtBranch')} className={field} dir="ltr" spellCheck={false} />
        <input value={dir} onChange={(e) => { setDir(e.target.value); setDirTouched(true); }} maxLength={500} placeholder={t('scmWtDir')} aria-label={t('scmWtDir')} className={`${field} font-mono`} dir="ltr" spellCheck={false} />
        <label className="flex items-center gap-2 text-[11px] text-zinc-400">
          <input type="checkbox" checked={create} onChange={(e) => setCreate(e.target.checked)} /> {t('scmWtNew')}
        </label>
        <button type="submit" disabled={busy || !branch.trim() || !dir.trim()} className="btn-ghost h-6! gap-1"><Plus size={12} />{t('scmWtAdd')}</button>
      </form>
      {list === null ? <div className="px-2 text-[11px] text-zinc-500 h-5 flex items-center gap-1"><Loader2 size={11} className="animate-spin" />{t('scmLoading')}</div>
        : list.length <= 1 ? <div className="px-2 text-[11px] text-zinc-500 h-5 flex items-center">{t('scmWtEmpty')}</div> : null}
      {list?.map((w) => (
        <div key={w.path} className="group flex items-center gap-1.5 ps-3 pe-2 h-[22px] rounded hover:bg-zinc-800/50" title={w.path}>
          <FolderTree size={13} className="text-zinc-500 shrink-0" />
          <span className="truncate flex-1 text-zinc-300">{w.branch || (w.detached ? w.head : worktreeName(w.path))}<span className="text-zinc-500"> · {worktreeName(w.path)}</span></span>
          {w.isMain && <span className="text-[10px] text-zinc-500 shrink-0">{t('scmWtMain')}</span>}
          {w.locked && <Lock size={11} className="text-zinc-500 shrink-0" aria-label={t('scmWtLocked')} />}
          {!w.isMain && !w.locked && (
            <button type="button" className={`${iconBtn} hidden group-hover:block group-focus-within:block`} disabled={busy} title={t('scmWtRemove')} aria-label={`${t('scmWtRemove')}: ${worktreeName(w.path)}`} onClick={() => void remove(w)}><Trash2 size={12} /></button>
          )}
        </div>
      ))}
    </div>
  );
};
