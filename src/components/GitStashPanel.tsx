import React, { useState } from 'react';
import { Archive, Check, DownloadCloud, Loader2, Pencil, Plus, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import '../i18n/uiTextGitHist';
import { splitPath } from '../services/gitExplain';
import { cleanStashName, stashLabel } from '../services/gitStash';
import { useConfirm } from './ConfirmDialog';
import type { GitResult, GitStash } from '../types';

// Git paneli: stash yönetimi (listele, farkı göster, uygula, uygula+sil, sil, yeniden adlandır, mesajlı oluştur). Yalnız yerel git; veri cihazdan çıkmaz.
// Silme onayı uygulama içidir (useConfirm). Satır eylemleri klavye odağında da görünür (group-focus-within).
interface Props {
  repo: string;
  stashes: GitStash[];
  busy: boolean;
  /** Stash'lenecek izlenen/izlenmeyen değişiklik var mı. */
  canStash: boolean;
  run: (label: string, fn: () => Promise<GitResult>, okText?: string) => Promise<boolean>;
  say: (kind: 'ok' | 'err', text: string) => void;
  openDiff: (req: { path: string; ref: string }, title: string) => Promise<void>;
}

const iconBtn = 'p-1 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-transparent';
const field = 'w-full bg-nv-editor border border-zinc-700/80 rounded px-2 py-1 text-xs text-zinc-200 outline-none focus:border-indigo-500';

export const GitStashPanel: React.FC<Props> = ({ repo, stashes, busy, canStash, run, say, openDiff }) => {
  const api = window.electronAPI;
  const { confirm, dialog } = useConfirm();
  const [msg, setMsg] = useState('');
  const [untracked, setUntracked] = useState(true);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [files, setFiles] = useState<Record<number, Array<{ status: string; path: string }>>>({});
  const [renaming, setRenaming] = useState<{ index: number; name: string } | null>(null);
  if (!api) return null;

  const create = async () => {
    let nothing = false;
    const ok = await run('stash', async () => {
      const r = await api.gitStashPush(repo, msg.trim() || undefined, untracked);
      nothing = r.success && /no local changes/i.test(r.stdout || '');
      return r;
    });
    if (!ok) return;
    if (nothing) say('err', t('ghxStashNothing'));
    else { say('ok', t('ghxStashCreated')); setMsg(''); setFiles({}); setOpenIdx(null); }
  };
  const apply = async (s: GitStash, pop: boolean) => {
    const ok = await run('stash', () => (pop ? api.gitStashPop(repo, s.index) : api.gitStashApply(repo, s.index)));
    if (ok) say('ok', t(pop ? 'ghxStashPopped' : 'ghxStashApplied'));
    else say('err', t('ghxStashApplyFail'));
    if (ok && pop) { setFiles({}); setOpenIdx(null); }
  };
  const drop = async (s: GitStash) => {
    if (!(await confirm(t('ghxStashDropConfirm').replace('{n}', `stash@{${s.index}} «${stashLabel(s.message)}»`), { danger: true, confirmLabel: t('scmStashDrop') }))) return;
    if (await run('stash', () => api.gitStashDrop(repo, s.index), t('ghxStashDropped'))) { setFiles({}); setOpenIdx(null); }
  };
  const saveRename = async () => {
    if (!renaming) return;
    const name = cleanStashName(renaming.name);
    if (!name) { say('err', t('ghxStashBadName')); return; }
    if (await run('stash', () => api.gitStashRename(repo, renaming.index, name), t('ghxStashRenamed'))) { setRenaming(null); setFiles({}); setOpenIdx(null); }
  };
  const toggle = (s: GitStash) => {
    const next = openIdx === s.index ? null : s.index;
    setOpenIdx(next);
    if (next !== null && !files[next]) void api.gitStashFiles(repo, next).then((r) => setFiles((m) => ({ ...m, [next]: r.success ? r.files ?? [] : [] })));
  };

  return (
    <div className="pb-1">
      {dialog}
      <form className="space-y-1.5 px-1 pb-1.5" onSubmit={(e) => { e.preventDefault(); void create(); }}>
        <input value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={200} placeholder={t('ghxStashMsgPh')} aria-label={t('ghxStashMsgPh')} className={field} />
        <label className="flex items-center gap-2 text-[11px] text-zinc-400">
          <input type="checkbox" checked={untracked} onChange={(e) => setUntracked(e.target.checked)} />
          {t('ghxStashUntracked')}
        </label>
        <button type="submit" disabled={busy || !canStash} className="motion-press inline-flex items-center gap-1.5 h-[24px] px-2.5 rounded border border-zinc-700/80 text-[11.5px] text-zinc-200 hover:border-indigo-500 hover:text-indigo-200 disabled:opacity-40 disabled:hover:border-zinc-700/80 disabled:hover:text-zinc-200">
          {busy ? <Loader2 size={12} className="animate-spin" /> : <Archive size={12} />}
          <span>{t('ghxStashCreate')}</span>
        </button>
      </form>
      {stashes.length === 0 && <div className="ps-3 h-[22px] flex items-center text-[11px] text-zinc-500">{t('ghxStashNone')}</div>}
      {stashes.map((s) => (
        <React.Fragment key={`${s.index}:${s.message}`}>
          {renaming?.index === s.index ? (
            <form className="flex items-center gap-1 ps-3 pe-2 h-[26px]" onSubmit={(e) => { e.preventDefault(); void saveRename(); }}>
              <input autoFocus value={renaming.name} onChange={(e) => setRenaming({ index: s.index, name: e.target.value })} onKeyDown={(e) => { if (e.key === 'Escape') setRenaming(null); }} maxLength={200} aria-label={t('ghxStashNewName')} placeholder={t('ghxStashNewName')} className={`${field} h-[22px]`} />
              <button type="submit" disabled={busy} className={iconBtn} title={t('ghxStashSave')} aria-label={t('ghxStashSave')}><Check size={12} /></button>
              <button type="button" className={iconBtn} title={t('ghxStashCancel')} aria-label={t('ghxStashCancel')} onClick={() => setRenaming(null)}><X size={12} /></button>
            </form>
          ) : (
            <div className="group flex items-center gap-1 ps-3 pe-2 h-[22px] rounded hover:bg-zinc-800/50" title={`${s.message} · ${s.when}`}>
              <button type="button" aria-expanded={openIdx === s.index} aria-label={`${t('ghxStashShowFiles')}: ${stashLabel(s.message)}`} onClick={() => toggle(s)} className="flex min-w-0 flex-1 items-center gap-1.5 h-full text-start">
                <Archive size={13} className="text-zinc-500 shrink-0" />
                <span className="truncate flex-1 text-zinc-300">{stashLabel(s.message)}</span>
              </button>
              <span className="hidden group-hover:flex group-focus-within:flex items-center">
                <button className={iconBtn} title={t('scmStashApply')} aria-label={`${t('scmStashApply')}: ${stashLabel(s.message)}`} disabled={busy} onClick={() => void apply(s, false)}><Plus size={12} /></button>
                <button className={iconBtn} title={t('scmStashPop')} aria-label={`${t('scmStashPop')}: ${stashLabel(s.message)}`} disabled={busy} onClick={() => void apply(s, true)}><DownloadCloud size={12} /></button>
                <button className={iconBtn} title={t('ghxStashRename')} aria-label={`${t('ghxStashRename')}: ${stashLabel(s.message)}`} disabled={busy} onClick={() => setRenaming({ index: s.index, name: stashLabel(s.message) })}><Pencil size={12} /></button>
                <button className={iconBtn} title={t('scmStashDrop')} aria-label={`${t('scmStashDrop')}: ${stashLabel(s.message)}`} disabled={busy} onClick={() => void drop(s)}><X size={12} /></button>
              </span>
              <span className="text-[10px] text-zinc-500 shrink-0">{s.when}</span>
            </div>
          )}
          {openIdx === s.index && (
            <div className="ps-8 pe-2 pb-1">
              {(files[s.index] ?? []).length === 0 ? (
                <div className="text-[11px] text-zinc-500 h-[20px] flex items-center">{files[s.index] ? t('scmStashEmpty') : t('scmLoading')}</div>
              ) : (files[s.index] ?? []).map((f) => (
                <button key={f.path} type="button" className="flex w-full items-center gap-1.5 h-[20px] text-start text-[11.5px] text-zinc-400 hover:text-zinc-100"
                  onClick={() => void openDiff({ path: f.path, ref: `stash@{${s.index}}` }, t('scmDiffCommit').replace('{n}', splitPath(f.path).name).replace('{h}', `stash@{${s.index}}`))}>
                  <span className="w-3 shrink-0 font-mono text-zinc-500">{f.status}</span>
                  <span className="truncate">{f.path}</span>
                </button>
              ))}
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};
