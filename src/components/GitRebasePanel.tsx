import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Loader2 } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import { RB_ACTIONS, anyPushed, isChanged, moveRow, problemOf, rowsFromCommits, setAction, setMessage, toPlan, type RbAction, type RbRow } from '../services/gitRebase';
import { useConfirm } from './ConfirmDialog';

// Git paneli: etkileşimli rebase (son N commit: sırala, birleştir, iletiyi değiştir, bırak). Yalnız yerel dal; zorla itme yok.
// Uygulamadan önce onay + otomatik yedek dal (nova-backup/...). Temiz çalışma ağacı ve devam eden işlem olmaması gerekir; çakışmada çakışma çözücü sürdürür.
interface Props { repo: string; busy: boolean; say: (kind: 'ok' | 'err', text: string) => void; onDone: () => void }
const field = 'bg-nv-editor border border-zinc-700/80 rounded px-2 py-1 text-xs text-zinc-200 outline-none focus:border-indigo-500';
const iconBtn = 'p-1 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-30';
const ERR: Record<string, 'scmRbDirty' | 'scmRbBusy' | 'scmRbBad'> = { 'dirty-tree': 'scmRbDirty', 'operation-in-progress': 'scmRbBusy', 'has-merges': 'scmRbBad', 'root-commit': 'scmRbBad', 'too-few-commits': 'scmRbBad', 'invalid-count': 'scmRbBad' };

export const GitRebasePanel: React.FC<Props> = ({ repo, busy, say, onDone }) => {
  const api = window.electronAPI;
  const { confirm, dialog } = useConfirm();
  const [count, setCount] = useState(5);
  const [rows, setRows] = useState<RbRow[] | null>(null);
  const [orig, setOrig] = useState<string[]>([]);
  const [work, setWork] = useState(false);
  if (!api?.gitRebaseList) return null;

  const load = async () => {
    setWork(true);
    const r = await api.gitRebaseList(repo, count).catch(() => null);
    setWork(false);
    if (!r || !r.success) { setRows(null); say('err', t(ERR[r?.stderr ?? ''] ?? 'scmRbFail')); return; }
    const list = rowsFromCommits(r.commits);
    setRows(list); setOrig(list.map((x) => x.hash));
    if (r.dirty) say('err', t('scmRbDirty')); else if (r.busy) say('err', t('scmRbBusy'));
  };
  const problem = rows ? problemOf(rows) : null;
  const apply = async () => {
    if (!rows || problem || !isChanged(rows, orig)) return;
    const msg = t('scmRbConfirm') + (anyPushed(rows) ? `\n\n${t('scmRbPushed')}` : '');
    if (!(await confirm(msg, { danger: true, confirmLabel: t('scmRbApply') }))) return;
    setWork(true);
    const r = await api.gitRebaseRun(repo, toPlan(rows)).catch(() => null);
    setWork(false);
    const b = (r as { backup?: string } | null)?.backup ?? '';
    if (r?.success) { say('ok', t('scmRbDone').replace('{b}', b)); setRows(null); onDone(); return; }
    if (r?.stderr === 'conflict') { say('err', t('scmRbConflict').replace('{b}', b)); setRows(null); onDone(); return; }
    say('err', t(ERR[r?.stderr ?? ''] ?? 'scmRbFail'));
  };

  return (
    <div className="px-1 pb-1.5 space-y-1.5" data-git-rebase>
      {dialog}
      <div className="flex items-center gap-1.5">
        <label className="text-[11px] text-zinc-400" htmlFor="rb-count">{t('scmRbCount')}</label>
        <input id="rb-count" type="number" min={2} max={50} value={count} onChange={(e) => setCount(Math.max(2, Math.min(50, Math.floor(Number(e.target.value)) || 2)))} className={`${field} w-14`} dir="ltr" />
        <button type="button" className="btn-ghost h-6!" disabled={busy || work} onClick={() => void load()}>{work && !rows ? <Loader2 size={12} className="animate-spin" /> : t('scmRbLoad')}</button>
      </div>
      {rows && (
        <>
          <p className="text-[11px] text-zinc-500">{t('scmRbHint')}</p>
          <ul className="space-y-1">
            {rows.map((r, i) => (
              <li key={r.hash} className={`rounded border border-zinc-800 p-1 ${r.action === 'drop' ? 'opacity-60' : ''}`}>
                <div className="flex items-center gap-1">
                  <span className="font-mono text-[11px] text-zinc-500 shrink-0" dir="ltr">{r.short}</span>
                  <span className={`truncate flex-1 text-zinc-200 ${r.action === 'drop' ? 'line-through' : ''}`} title={r.subject}>{r.subject}{r.pushed ? ' ↑' : ''}</span>
                  <button type="button" className={iconBtn} disabled={i === 0 || work} onClick={() => setRows(moveRow(rows, i, -1))} title={t('scmRbUp')} aria-label={`${t('scmRbUp')}: ${r.short}`}><ArrowUp size={12} /></button>
                  <button type="button" className={iconBtn} disabled={i === rows.length - 1 || work} onClick={() => setRows(moveRow(rows, i, 1))} title={t('scmRbDown')} aria-label={`${t('scmRbDown')}: ${r.short}`}><ArrowDown size={12} /></button>
                </div>
                <select value={r.action} onChange={(e) => setRows(setAction(rows, i, e.target.value as RbAction))} aria-label={`${r.short}`} className={`${field} w-full mt-1`}>
                  {RB_ACTIONS.map((a) => <option key={a} value={a}>{t(`scmRbAct_${a}` as never)}</option>)}
                </select>
                {r.action === 'reword' && <textarea value={r.message} onChange={(e) => setRows(setMessage(rows, i, e.target.value))} rows={3} aria-label={t('scmRbMsg')} placeholder={t('scmRbMsg')} className={`${field} w-full mt-1 font-mono`} />}
              </li>
            ))}
          </ul>
          {problem && <p role="alert" className="text-[11px] text-amber-300">{t(`scmRbProb_${problem}` as never)}</p>}
          <button type="button" className="btn-ghost h-6!" disabled={busy || work || !!problem || !isChanged(rows, orig)} onClick={() => void apply()}>{work ? <Loader2 size={12} className="animate-spin" /> : t('scmRbApply')}</button>
        </>
      )}
    </div>
  );
};
