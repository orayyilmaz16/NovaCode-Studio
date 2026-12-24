import React, { useState } from 'react';
import { GitCompareArrows, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import '../i18n/uiTextGitLocal';
import '../i18n/uiTextGitHist';
import { splitPath } from '../services/gitExplain';
import { orderPair, toggleVersion } from '../services/gitFileCompare';

// Dosya geçmişi satırları: commit farkı, güncel dosyayla karşılaştırma ve iki sürümü işaretleyip birbiriyle karşılaştırma (salt okunur).
interface Commit { hash: string; author: string; when: string; subject: string }
interface Props {
  path: string;
  commits: Commit[];
  openDiff: (req: { path: string; ref: string; ref2?: string; worktree?: boolean }, title: string) => void;
}

const iconBtn = 'p-1 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-transparent';

export const GitFileHistory: React.FC<Props> = ({ path, commits, openDiff }) => {
  const [sel, setSel] = useState<string[]>([]);
  const name = splitPath(path).name;
  const pair = orderPair(sel, commits.map((c) => c.hash));
  return (
    <>
      {commits.length > 1 && (
        <div className="flex items-center gap-2 ps-3 pe-1 h-[24px] text-[11px] text-zinc-500">
          <span className="flex-1 truncate" aria-live="polite">{sel.length ? t('ghxPickedCount').replace('{n}', String(sel.length)) : t('ghxPickHint')}</span>
          <button type="button" disabled={!pair} onClick={() => pair && openDiff({ path, ref: pair[0], ref2: pair[1] }, t('ghxDiffBetween').replace('{n}', name).replace('{a}', pair[0]).replace('{b}', pair[1]))}
            className="motion-press inline-flex items-center gap-1 h-[20px] px-1.5 rounded border border-zinc-700/80 text-zinc-300 hover:border-indigo-500 hover:text-indigo-200 disabled:opacity-40 disabled:hover:border-zinc-700/80 disabled:hover:text-zinc-300">
            <GitCompareArrows size={11} /><span>{t('ghxCompareTwo')}</span>
          </button>
          {sel.length > 0 && <button type="button" className={iconBtn} title={t('ghxStashCancel')} aria-label={t('ghxStashCancel')} onClick={() => setSel([])}><X size={11} /></button>}
        </div>
      )}
      {commits.map((c) => (
        <div key={c.hash} className="group flex w-full items-center rounded hover:bg-zinc-800/50">
          {commits.length > 1 && (
            <input type="checkbox" className="ms-1.5 shrink-0" checked={sel.includes(c.hash)} aria-label={t('ghxPickVersion').replace('{h}', c.hash)} onChange={() => setSel((s) => toggleVersion(s, c.hash))} />
          )}
          <button type="button" title={`${c.hash} · ${c.author} · ${c.when}`} className="flex min-w-0 flex-1 items-center gap-1.5 ps-2 pe-1 h-[22px] text-start"
            onClick={() => openDiff({ path, ref: c.hash }, t('scmDiffCommit').replace('{n}', name).replace('{h}', c.hash))}>
            <span className="font-mono text-[10.5px] text-zinc-500 shrink-0">{c.hash}</span>
            <span className="truncate flex-1 text-zinc-300">{c.subject}</span>
            <span className="text-[10px] text-zinc-500 shrink-0">{c.when}</span>
          </button>
          <button type="button" className={`${iconBtn} shrink-0`} title={t('glCompareWork')} aria-label={`${t('glCompareWork')}: ${c.hash}`}
            onClick={() => openDiff({ path, ref: c.hash, worktree: true }, t('glDiffVsWork').replace('{n}', name).replace('{h}', c.hash))}>
            <GitCompareArrows size={12} />
          </button>
        </div>
      ))}
    </>
  );
};
