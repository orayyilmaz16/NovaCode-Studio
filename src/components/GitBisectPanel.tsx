import React, { useCallback, useEffect, useState } from 'react';
import { Check, Loader2, SkipForward, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import '../i18n/uiTextGitHist';
import { bisectError, bisectPhase } from '../services/gitBisect';
import { useConfirm } from './ConfirmDialog';
import type { GitBisectState, GitCommitInfo } from '../types';

// Git paneli: bisect rehberi (kötü/iyi commit seç → her adımda iyi/kötü/atla → bulunan ilk kötü commit → sıfırla). Yalnız yerel git.
// Çalışma ağacı kirliyse başlatılmaz (ana süreç de reddeder). Sonuç değişimi `aria-live=polite` ile duyurulur (role=alert/status kullanılmaz).
interface Props {
  repo: string;
  commits: GitCommitInfo[];
  /** Takip edilen dosyalarda kaydedilmemiş değişiklik var mı. */
  dirty: boolean;
  /** Durum değişince (HEAD kayınca) bisect durumu yeniden okunur. */
  headKey: string;
  onChanged: () => void | Promise<void>;
  say: (kind: 'ok' | 'err', text: string) => void;
}

const sel = 'w-full min-w-0 bg-nv-editor border border-zinc-700/80 rounded px-1.5 py-1 text-[11.5px] text-zinc-200 outline-none focus:border-indigo-500';
const btn = 'motion-press inline-flex items-center justify-center gap-1 h-[24px] px-2 rounded border text-[11.5px] disabled:opacity-40';
const short = (c: GitCommitInfo) => `${c.hash} ${c.subject}`.slice(0, 80);

export const GitBisectPanel: React.FC<Props> = ({ repo, commits, dirty, headKey, onChanged, say }) => {
  const api = window.electronAPI;
  const { confirm, dialog } = useConfirm();
  const [state, setState] = useState<GitBisectState | null>(null);
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState('HEAD');
  const [good, setGood] = useState('');

  const load = useCallback(async () => {
    const r = await api?.gitBisectState?.(repo);
    if (r?.success) setState(r);
  }, [api, repo]);
  useEffect(() => { void load(); }, [load, headKey]);

  if (!api?.gitBisectState) return null;
  const phase = bisectPhase(state);

  const act = async (fn: () => Promise<GitBisectState & { success: boolean }>, okText?: string) => {
    if (busy) return;
    setBusy(true);
    try {
      const r = await fn();
      if (!r.success) { say('err', bisectError(r)); return; }
      if (okText) say('ok', okText);
      if ('active' in r) setState(r);
      await onChanged();
    } catch {
      say('err', t('ghxBisectFail'));
    } finally {
      setBusy(false);
    }
  };
  const start = () => {
    if (!good || good === bad) { say('err', t(good ? 'ghxBisectSame' : 'ghxBisectBadRef')); return; }
    void act(() => api.gitBisectStart(repo, bad, good), t('ghxBisectStarted'));
  };
  const reset = async () => {
    if (!(await confirm(t('ghxBisectResetConfirm'), { danger: true, confirmLabel: t('ghxBisectReset') }))) return;
    await act(() => api.gitBisectReset(repo), t('ghxBisectEnded'));
  };
  const list = commits.slice(0, 300);

  return (
    <div className="px-1 pb-1.5 space-y-2 text-[11.5px]">
      {dialog}
      {phase === 'idle' && (
        <>
          <p className="text-zinc-400 leading-snug">{t('ghxBisectIntro')}</p>
          {dirty && <p className="text-amber-300 leading-snug">{t('ghxBisectDirty')}</p>}
          <label className="block">
            <span className="block mb-0.5 text-zinc-500">{t('ghxBisectBad')}</span>
            <select value={bad} onChange={(e) => setBad(e.target.value)} className={sel}>
              <option value="HEAD">{t('ghxBisectHeadOpt')}</option>
              {list.map((c) => <option key={c.hash} value={c.hash}>{short(c)}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="block mb-0.5 text-zinc-500">{t('ghxBisectGood')}</span>
            <select value={good} onChange={(e) => setGood(e.target.value)} className={sel}>
              <option value="">{t('ghxBisectPick')}</option>
              {list.map((c) => <option key={c.hash} value={c.hash}>{short(c)}</option>)}
            </select>
          </label>
          <button type="button" disabled={busy || dirty || !good} onClick={start} className={`${btn} border-zinc-700/80 text-zinc-200 hover:border-indigo-500 hover:text-indigo-200`}>
            {busy && <Loader2 size={12} className="animate-spin" />}
            <span>{t('ghxBisectStart')}</span>
          </button>
        </>
      )}
      {phase !== 'idle' && state && (
        <div aria-live="polite" className="space-y-2">
          {phase === 'done' && state.first ? (
            <p className="font-medium text-emerald-300 leading-snug break-words">{t('ghxBisectFound').replace('{h}', state.first.hash).replace('{s}', state.first.subject)}</p>
          ) : (
            <>
              <p className="text-zinc-200 leading-snug break-words">{t('ghxBisectCurrent').replace('{h}', state.current?.hash ?? '').replace('{s}', state.current?.subject ?? '')}</p>
              <p className="text-zinc-500 leading-snug">{t('ghxBisectTestHint')}</p>
              {state.left !== null && state.left !== undefined && state.steps !== null && state.steps !== undefined && (
                <p className="text-zinc-500">{t('ghxBisectProgress').replace('{n}', String(state.left)).replace('{s}', String(state.steps))}</p>
              )}
            </>
          )}
          <p className="text-[10.5px] text-zinc-500">{t('ghxBisectCounts').replace('{g}', String(state.good ?? 0)).replace('{b}', String(state.bad ?? 0)).replace('{k}', String(state.skips ?? 0))}</p>
        </div>
      )}
      {phase === 'running' && (
        <div className="flex flex-wrap gap-1.5">
          <button type="button" disabled={busy} onClick={() => void act(() => api.gitBisectMark(repo, 'good'))} className={`${btn} border-emerald-600/60 text-emerald-300 hover:bg-emerald-500/10`}><Check size={12} /><span>{t('ghxBisectMarkGood')}</span></button>
          <button type="button" disabled={busy} onClick={() => void act(() => api.gitBisectMark(repo, 'bad'))} className={`${btn} border-rose-600/60 text-rose-300 hover:bg-rose-500/10`}><X size={12} /><span>{t('ghxBisectMarkBad')}</span></button>
          <button type="button" disabled={busy} onClick={() => void act(() => api.gitBisectMark(repo, 'skip'))} className={`${btn} border-zinc-700/80 text-zinc-300 hover:bg-white/[0.05]`}><SkipForward size={12} /><span>{t('ghxBisectSkip')}</span></button>
        </div>
      )}
      {phase !== 'idle' && (
        <button type="button" disabled={busy} onClick={() => void reset()} className={`${btn} border-zinc-700/80 text-zinc-300 hover:border-indigo-500 hover:text-indigo-200`}>
          {busy && <Loader2 size={12} className="animate-spin" />}
          <span>{t('ghxBisectReset')}</span>
        </button>
      )}
    </div>
  );
};
