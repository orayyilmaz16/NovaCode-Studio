import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, CircleDashed, ExternalLink, GitPullRequest, Loader2, RefreshCw, XCircle } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import type { GithubPrDetail, GithubPull } from '../types';

// Git paneli: GitHub pull request'leri (SALT OKUNUR): açık PR listesi, durum kontrolleri, gövde ve son yorumlar. GitHub oturumu varsa çalışır;
// belirteç ana süreçte kalır. Gövde/yorum düz metin çizilir (HTML basılmaz). Veri yalnız bellekte; saklanmaz.
const iconBtn = 'p-1 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-40';
const tone = { success: 'text-emerald-400', failure: 'text-rose-400', pending: 'text-amber-300', none: 'text-zinc-500' } as const;

export const GitPrPanel: React.FC<{ repo: string; connected: boolean }> = ({ repo, connected }) => {
  const api = window.electronAPI?.github;
  const [list, setList] = useState<GithubPull[] | null>(null);
  const [err, setErr] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sel, setSel] = useState<number | null>(null);
  const [detail, setDetail] = useState<GithubPrDetail | null>(null);
  const load = useCallback(async () => {
    if (!api?.prList || !connected) return;
    setBusy(true); setErr(false);
    const r = await api.prList(repo).catch(() => null);
    setBusy(false);
    if (r && r.success) setList(r.pulls); else { setList([]); setErr(true); }
  }, [api, repo, connected]);
  useEffect(() => { setSel(null); setDetail(null); void load(); }, [load]);
  useEffect(() => {
    if (sel === null || !api?.prDetail) { setDetail(null); return; }
    let live = true;
    setDetail(null);
    void api.prDetail(repo, sel).then((r) => { if (live && r.success) setDetail(r.detail); }).catch(() => undefined);
    return () => { live = false; };
  }, [api, repo, sel]);
  if (!api?.prList) return null;
  if (!connected) return <p className="px-3 py-2 text-[11px] text-zinc-500">{t('scmPrConnect')}</p>;
  const Icon = (s: GithubPrDetail['checks']['state']) => (s === 'success' ? <CheckCircle2 size={12} /> : s === 'failure' ? <XCircle size={12} /> : <CircleDashed size={12} />);
  return (
    <div className="px-2 py-1 text-xs" data-git-prs>
      <div className="flex items-center justify-end">
        <button type="button" className={iconBtn} onClick={() => void load()} disabled={busy} title={t('scmPrRefresh')} aria-label={t('scmPrRefresh')}>{busy ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}</button>
      </div>
      {err && <p role="alert" className="text-rose-300 py-1">{t('scmPrFail')}</p>}
      {list && !err && list.length === 0 && <p className="text-zinc-500 py-1">{t('scmPrNone')}</p>}
      <ul className="space-y-0.5">
        {(list ?? []).map((p) => (
          <li key={p.number}>
            <button type="button" onClick={() => setSel(sel === p.number ? null : p.number)} aria-expanded={sel === p.number} className={`w-full text-start flex items-start gap-1.5 px-1.5 py-1 rounded hover:bg-zinc-800 ${sel === p.number ? 'bg-zinc-800' : ''}`}>
              <GitPullRequest size={13} className={`mt-0.5 shrink-0 ${p.draft ? 'text-zinc-500' : 'text-emerald-400'}`} />
              <span className="min-w-0 flex-1"><span className="block truncate text-zinc-200">#{p.number} {p.title}</span><span className="block truncate text-[11px] text-zinc-500" dir="ltr">{p.author} · {p.head} → {p.base}{p.draft ? ` · ${t('scmPrDraft')}` : ''}</span></span>
            </button>
            {sel === p.number && (
              <div className="ms-5 mt-1 mb-2 space-y-1.5 border-s border-zinc-700 ps-2">
                {!detail ? <Loader2 size={12} className="animate-spin text-zinc-500" /> : (
                  <>
                    <p className="text-[11px] text-zinc-500" dir="ltr">{t('scmPrFiles').replace('{f}', String(detail.changedFiles)).replace('{a}', String(detail.additions)).replace('{d}', String(detail.deletions))}</p>
                    <p className={`flex items-center gap-1 ${tone[detail.checks.state]}`}>{Icon(detail.checks.state)}<span>{t('scmPrChecks')}: {detail.checks.items.length}</span></p>
                    <ul className="text-[11px] text-zinc-400" dir="ltr">{detail.checks.items.map((c, i) => <li key={i} className="truncate">{c.conclusion === 'success' ? '✓' : c.conclusion && c.conclusion !== 'skipped' && c.conclusion !== 'neutral' ? '✗' : '…'} {c.name}</li>)}</ul>
                    {detail.files && detail.files.length > 0 && (
                      <ul className="text-[11px] text-zinc-400 max-h-32 overflow-auto" dir="ltr" aria-label={t('scmPrFileList')}>
                        {detail.files.map((f) => <li key={f.name} className="flex gap-1.5"><span className="truncate flex-1" title={f.name}>{f.name}</span><span className="text-emerald-400 shrink-0">+{f.additions}</span><span className="text-rose-400 shrink-0">-{f.deletions}</span></li>)}
                      </ul>
                    )}
                    {detail.body && <p className="whitespace-pre-wrap wrap-break-word text-zinc-300 max-h-40 overflow-auto">{detail.body}</p>}
                    {detail.comments.length > 0 && <p className="text-[11px] uppercase tracking-wide text-zinc-500">{t('scmPrComments')}</p>}
                    {detail.comments.map((c, i) => <div key={i} className="text-zinc-300"><span className="text-zinc-500" dir="ltr">{c.author}: </span><span className="whitespace-pre-wrap wrap-break-word">{c.text}</span></div>)}
                    {p.url && <button type="button" className="inline-flex items-center gap-1 text-indigo-300 hover:underline" onClick={() => void window.electronAPI?.github?.openExternal(p.url)}><ExternalLink size={11} />{t('scmPrOpen')}</button>}
                  </>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};
