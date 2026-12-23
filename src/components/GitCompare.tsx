import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, Loader2, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import '../i18n/uiTextGitExtras';
import { compareKind, defaultSides, refNames } from '../services/gitCompare';
import { explainGit, splitPath } from '../services/gitExplain';
import { FileTypeIcon } from './FileTypeIcon';
import type { GitCompareResult } from '../types';

/**
 * Git paneli: iki dalı (ya da etiket/uzak dalı) karşılaştırır, salt okunur. Karşılaştırılanda olup temelde olmayan commit'ler ve ortak atadan beri
 * değişen dosyalar listelenir; dosyaya tıklamak mevcut fark sekmesini açar (sol taraf = ortak ata). Veri yalnız yerel git'ten gelir.
 */
interface Props {
  repo: string;
  onClose: () => void;
  /** Dosya farkını açar: sol taraf base ile head'in ortak atası, sağ taraf head. */
  onOpenFile: (f: { path: string; orig?: string }, base: string, head: string) => void;
}

const sel = 'min-w-0 flex-1 bg-nv-editor border border-zinc-700/80 rounded px-1.5 py-1 text-[11.5px] text-zinc-200 outline-none focus:border-indigo-500';
const STATUS_COLOR: Record<string, string> = { A: 'text-emerald-400', M: 'text-amber-300', D: 'text-rose-400', R: 'text-sky-300', C: 'text-sky-300' };

export const GitCompare: React.FC<Props> = ({ repo, onClose, onOpenFile }) => {
  const api = window.electronAPI;
  const [refs, setRefs] = useState<ReturnType<typeof refNames> | null>(null);
  const [sides, setSides] = useState({ base: '', head: '' });
  const [res, setRes] = useState<GitCompareResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let live = true;
    void api?.gitRefs?.(repo).then((r) => {
      if (!live || !r.success) return;
      setRefs(refNames(r));
      setSides(defaultSides(r));
    });
    return () => { live = false; };
  }, [repo, api]);

  useEffect(() => {
    if (!api?.gitCompare || !sides.base || !sides.head) { setRes(null); return; }
    let live = true;
    setLoading(true);
    void api.gitCompare(repo, sides.base, sides.head).then((r) => { if (live) { setRes(r); setLoading(false); } });
    return () => { live = false; };
  }, [repo, sides.base, sides.head, api]);

  const options = (current: string) => {
    const known = refs ? [...refs.local, ...refs.remote, ...refs.tags] : [];
    return (
      <>
        {current && !known.includes(current) && <option value={current}>{current}</option>}
        {refs?.local.length ? <optgroup label={t('gxRefBranches')}>{refs.local.map((n) => <option key={`l-${n}`} value={n}>{n}</option>)}</optgroup> : null}
        {refs?.remote.length ? <optgroup label={t('gxRefRemotes')}>{refs.remote.map((n) => <option key={`r-${n}`} value={n}>{n}</option>)}</optgroup> : null}
        {refs?.tags.length ? <optgroup label={t('gxRefTags')}>{refs.tags.map((n) => <option key={`t-${n}`} value={n}>{n}</option>)}</optgroup> : null}
      </>
    );
  };

  const ok = res?.success === true;
  const kind = ok ? compareKind(res.ahead ?? 0, res.behind ?? 0) : null;
  const files = res?.files ?? [];
  const commits = res?.commits ?? [];
  const btn = 'p-1 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 motion-press disabled:opacity-40 disabled:hover:bg-transparent';

  return (
    <section aria-label={t('gxCompareTitle')} className="py-1 border-b border-zinc-800/80 text-[11.5px]">
      <div className="flex items-center h-6 ps-2.5 pe-2 text-[11px] text-zinc-400 font-semibold uppercase tracking-wider">
        <span className="flex-1 truncate">{t('gxCompareTitle')}</span>
        {loading && <Loader2 size={12} className="animate-spin me-1" aria-hidden />}
        <button type="button" className={btn} title={t('gxCompareSwap')} aria-label={t('gxCompareSwap')} disabled={!sides.base || !sides.head} onClick={() => setSides({ base: sides.head, head: sides.base })}><ArrowLeftRight size={13} /></button>
        <button type="button" className={btn} title={t('gxCompareClose')} aria-label={t('gxCompareClose')} onClick={onClose}><X size={13} /></button>
      </div>
      <div className="px-2.5 space-y-1.5 pb-1">
        <label className="flex items-center gap-1.5">
          <span className="w-16 shrink-0 text-zinc-500">{t('gxCompareBase')}</span>
          <select className={sel} value={sides.base} aria-label={t('gxCompareBase')} onChange={(e) => setSides({ ...sides, base: e.target.value })}>{!sides.base && <option value="" />}{options(sides.base)}</select>
        </label>
        <label className="flex items-center gap-1.5">
          <span className="w-16 shrink-0 text-zinc-500">{t('gxCompareHead')}</span>
          <select className={sel} value={sides.head} aria-label={t('gxCompareHead')} onChange={(e) => setSides({ ...sides, head: e.target.value })}>{options(sides.head)}</select>
        </label>
        <div role="status" aria-live="polite" className="min-h-[18px] font-mono text-[10.5px]">
          {res && !res.success ? <span className="text-rose-300">{res.stderr === 'invalid-ref' ? t('gxCompareError') : explainGit({ stderr: res.stderr ?? '' })}</span>
            : kind === 'same' ? <span className="text-zinc-400">{t('gxCompareSame')}</span>
            : ok ? (
              <>
                <span className={res.ahead ? 'text-emerald-400' : 'text-zinc-500'}>↑ {t('gxCompareAhead').replace('{n}', String(res.ahead ?? 0))}</span>{'  '}
                <span className={res.behind ? 'text-amber-300' : 'text-zinc-500'}>↓ {t('gxCompareBehind').replace('{n}', String(res.behind ?? 0))}</span>
              </>
            ) : null}
        </div>
      </div>
      {ok && commits.length > 0 && (
        <div className="px-1">
          <div className="ps-1.5 h-5 flex items-center text-[10.5px] text-zinc-500 truncate">{t('gxCompareCommits')}</div>
          {commits.map((c) => (
            <div key={c.hash} title={`${c.hash} · ${c.author} · ${c.when}`} className="flex items-center gap-1.5 ps-1.5 pe-2 h-[22px]">
              <span className="font-mono text-[10.5px] text-zinc-500 shrink-0">{c.hash}</span>
              <span className="truncate flex-1 text-zinc-300">{c.subject}</span>
              <span className="text-[10px] text-zinc-500 shrink-0">{c.when}</span>
            </div>
          ))}
          {res?.commitsTruncated && <div className="ps-1.5 h-5 text-[10.5px] text-zinc-500">{t('gxCompareTruncated').replace('{n}', String(commits.length))}</div>}
        </div>
      )}
      {ok && (
        <div className="px-1">
          <div className="ps-1.5 h-5 flex items-center text-[10.5px] text-zinc-500 truncate">{t('gxCompareFiles')}</div>
          {files.length === 0 ? <div className="ps-1.5 h-[22px] flex items-center text-zinc-500">{t('gxCompareNoFiles')}</div> : files.map((f) => (
            <button key={`${f.status}:${f.path}`} type="button" title={f.orig ? `${f.orig} → ${f.path}` : f.path}
              className="flex w-full items-center gap-1.5 ps-1.5 pe-2 h-[22px] rounded text-start hover:bg-zinc-800/50"
              onClick={() => onOpenFile({ path: f.path, orig: f.orig }, sides.base, sides.head)}>
              <FileTypeIcon name={splitPath(f.path).name} size={13} />
              <span className="truncate flex-1 min-w-0 text-zinc-200">{splitPath(f.path).name}<span className="ms-1.5 text-[10.5px] text-zinc-500">{splitPath(f.path).dir}</span></span>
              <span className={`font-mono text-[10px] font-bold w-4 text-center shrink-0 ${STATUS_COLOR[f.status] ?? 'text-zinc-400'}`}>{f.status}</span>
            </button>
          ))}
          {res?.filesTruncated && <div className="ps-1.5 h-5 text-[10.5px] text-zinc-500">{t('gxCompareTruncated').replace('{n}', String(files.length))}</div>}
        </div>
      )}
    </section>
  );
};

export default GitCompare;
