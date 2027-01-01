import { ResizableBody } from './ResizableBody';
import {
  DownloadCloud, Plus, Minus, Undo2, ChevronRight, FileText, Archive
} from 'lucide-react';
import type { GitFile } from '../types';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import '../i18n/uiTextGitExtras';
import '../i18n/uiTextGitLocal';
import '../i18n/uiTextGitConflict';
import '../i18n/uiTextGitHist';
import { splitPath } from '../services/gitExplain';
import { FileTypeIcon } from './FileTypeIcon';

export const STATUS_COLOR: Record<string, string> = {
  M: 'text-amber-400',
  A: 'text-emerald-400',
  U: 'text-emerald-400',
  D: 'text-rose-400',
  R: 'text-sky-400',
  C: 'text-sky-400',
  '!': 'text-rose-400'
};
export const NAME_COLOR: Record<string, string> = {
  M: 'text-amber-200',
  A: 'text-emerald-200',
  U: 'text-emerald-200',
  D: 'text-rose-300 line-through',
  R: 'text-sky-200',
  '!': 'text-rose-300'
};

export const iconBtn = 'p-1 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-transparent';
export const field = 'w-full bg-nv-editor border border-zinc-700/80 rounded px-2 py-1.5 text-xs text-zinc-200 outline-none focus:border-indigo-500';
export const primaryBtn = 'w-full flex items-center justify-center gap-1.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white rounded font-medium transition-colors cursor-pointer text-xs';

export interface FileRowProps {
  f: GitFile;
  side: 'staged' | 'unstaged' | 'conflict';
  busy: boolean;
  onOpenDiff: (f: GitFile, side: 'staged' | 'unstaged') => void;
  onOpenFile: (f: GitFile) => void;
  onStage: (f: GitFile) => void;
  onUnstage: (f: GitFile) => void;
  onDiscard: (f: GitFile) => void;
  onStash?: (f: GitFile) => void;
  onResolve: (f: GitFile, side: 'ours' | 'theirs') => void;
}

export const FileRow: React.FC<FileRowProps> = ({ f, side, busy, onOpenDiff, onOpenFile, onStage, onUnstage, onDiscard, onStash, onResolve }) => {
  const { dir, name } = splitPath(f.path);
  const letter = side === 'conflict' ? '!' : side === 'staged' ? f.index : f.untracked ? 'U' : f.worktree;
  return (
    <div
      className="flex items-center gap-1.5 ps-3 pe-2 h-[22px] rounded hover:bg-zinc-800/50 group cursor-pointer"
      title={f.orig ? `${f.orig} → ${f.path}` : f.path}
      onClick={() => (side === 'conflict' ? onOpenFile(f) : onOpenDiff(f, side))}
    >
      <FileTypeIcon name={name} size={15} />
      <span className="truncate flex-1 min-w-0">
        <span className={NAME_COLOR[letter] ?? 'text-zinc-200'}>{name}</span>
        {dir && <span className="text-zinc-500 ms-1.5 text-[11px]">{dir}</span>}
      </span>
      <span className="hidden group-hover:flex items-center" onClick={(e) => e.stopPropagation()}>
        {side !== 'conflict' && letter !== 'D' && (
          <button className={iconBtn} title={t('scmOpenFile')} aria-label={t('scmOpenFile')} onClick={() => onOpenFile(f)}>
            <FileText size={12} />
          </button>
        )}
        {side === 'conflict' && (
          <>
            <button className={iconBtn} title={t('scmAcceptOurs')} aria-label={t('scmAcceptOurs')} disabled={busy} onClick={() => onResolve(f, 'ours')}>
              <Undo2 size={12} />
            </button>
            <button className={iconBtn} title={t('scmAcceptTheirs')} aria-label={t('scmAcceptTheirs')} disabled={busy} onClick={() => onResolve(f, 'theirs')}>
              <DownloadCloud size={12} />
            </button>
          </>
        )}
        {side === 'unstaged' && onStash && (
          <button className={iconBtn} title={t('scmStashFile')} aria-label={t('scmStashFile')} disabled={busy} onClick={() => onStash(f)}>
            <Archive size={12} />
          </button>
        )}
        {side === 'unstaged' && (
          <button className={iconBtn} title={t('gitDiscard')} aria-label={t('gitDiscard')} disabled={busy} onClick={() => onDiscard(f)}>
            <Undo2 size={12} />
          </button>
        )}
        {side === 'unstaged' || side === 'conflict' ? (
          <button className={iconBtn} title={t('gitStage')} aria-label={t('gitStage')} disabled={busy} onClick={() => onStage(f)}>
            <Plus size={12} />
          </button>
        ) : (
          <button className={iconBtn} title={t('gitUnstage')} aria-label={t('gitUnstage')} disabled={busy} onClick={() => onUnstage(f)}>
            <Minus size={12} />
          </button>
        )}
      </span>
      <span className={`font-mono text-[10px] font-bold w-4 text-center ${STATUS_COLOR[letter] ?? 'text-zinc-400'}`}>{letter}</span>
    </div>
  );
};

export const Section: React.FC<{ id?: string; defaultHeight?: number; title: string; count?: number; open: boolean; onToggle: () => void; actions?: React.ReactNode; children: React.ReactNode }> = ({ id, defaultHeight, title, count, open, onToggle, actions, children }) => (
  <div className="py-1 border-b border-zinc-800/80">
    <div className="group/sec flex items-center h-6 pe-2 text-[11px] text-zinc-400 font-semibold uppercase tracking-wider">
      <button onClick={onToggle} aria-expanded={open} title={t('scmCollapse')} className="flex items-center gap-1 flex-1 min-w-0 ps-1.5 h-full text-start hover:text-zinc-200">
        <ChevronRight size={13} className={`shrink-0 transition-transform duration-(--dur-base) ease-(--ease-out-soft) ${open ? 'rotate-90' : ''}`} />
        <span className="truncate">{title}</span>
      </button>
      <span className="flex items-center opacity-0 pointer-events-none group-hover/sec:opacity-100 group-hover/sec:pointer-events-auto group-focus-within/sec:opacity-100 group-focus-within/sec:pointer-events-auto transition-opacity duration-(--dur-fast)">{actions}</span>
      {count !== undefined && count > 0 && <span className="ms-1 px-1.5 rounded-full bg-zinc-700/70 text-[10px] text-zinc-300 normal-case tracking-normal">{count}</span>}
    </div>
    <div
      inert={!open}
      aria-hidden={!open}
      style={{ display: 'grid', gridTemplateRows: open ? '1fr' : '0fr', opacity: open ? 1 : 0, transition: 'grid-template-rows var(--dur-slow) var(--ease-out-soft), opacity var(--dur-base) ease' }}
    >
      <div className="min-h-0 overflow-hidden px-1">
        {id ? <ResizableBody id={id} defaultHeight={defaultHeight}>{children}</ResizableBody> : children}
      </div>
    </div>
  </div>
);
