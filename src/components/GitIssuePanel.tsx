import React, { useCallback, useEffect, useState } from 'react';
import { GitBranch, Loader2, RefreshCw } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import { issueBranchName } from '../services/issueBranch';

// Git paneli: açık issue'lar (SALT OKUNUR) ve "bu issue için dal aç" (`123-kisa-ad`). Issue'ya yazma yok; başlıklar düz metin çizilir. Veri yalnız bellekte.
type Issue = { number: number; title: string; author: string; labels: string[]; url: string };
export const GitIssuePanel: React.FC<{ repo: string; connected: boolean; busy: boolean; onBranch: (name: string) => void }> = ({ repo, connected, busy, onBranch }) => {
  const api = window.electronAPI?.github;
  const [list, setList] = useState<Issue[] | null>(null);
  const [err, setErr] = useState(false);
  const [loading, setLoading] = useState(false);
  const load = useCallback(async () => {
    if (!api?.issueList || !connected) return;
    setLoading(true); setErr(false);
    try { const r = await api.issueList(repo); if (r.success) setList(r.issues); else { setList([]); setErr(true); } } catch { setList([]); setErr(true); }
    setLoading(false);
  }, [api, repo, connected]);
  useEffect(() => { setList(null); void load(); }, [load]);
  if (!api?.issueList) return null;
  if (!connected) return <p className="px-4 py-1.5 text-[12px] text-zinc-500">{t('scmIssueConnect')}</p>;
  return (
    <div className="px-4 py-1.5 text-[12px] space-y-1">
      <button type="button" onClick={() => void load()} disabled={loading} className="p-1 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-40" aria-label={t('scmIssueRefresh')} title={t('scmIssueRefresh')}>
        {loading ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
      </button>
      {err && <p className="text-rose-300">{t('scmIssueFail')}</p>}
      {list && list.length === 0 && !err && <p className="text-zinc-500">{t('scmIssueNone')}</p>}
      <ul className="space-y-0.5">
        {(list ?? []).map((i) => (
          <li key={i.number} className="flex items-center gap-2">
            <span className="text-zinc-500 shrink-0">#{i.number}</span>
            <span className="truncate flex-1 text-zinc-200" title={i.title}>{i.title}</span>
            <button type="button" disabled={busy} onClick={() => onBranch(issueBranchName(i.number, i.title))} className="p-1 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-40 shrink-0" aria-label={t('scmIssueBranch')} title={`${t('scmIssueBranch')}: ${issueBranchName(i.number, i.title)}`}>
              <GitBranch size={13} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
