import React, { useMemo, useState } from 'react';
import { XCircle, AlertTriangle, Info, CheckCircle2, ChevronDown } from 'lucide-react';
import { useProblems, type Problem } from '../services/problems';
import { FileTypeIcon } from './FileTypeIcon';
import { Bot, Wand2 } from 'lucide-react';
import { askAssistant } from '../services/aiBridge';
import { buildProblemPrompt, excerptLines, isSecretLikePath } from '../services/problemAsk';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';

// Sorunlar paneli: açık dosyalardaki hata/uyarı/bilgi işaretçileri dosyaya göre gruplanır; tıklayınca ilgili satıra gider.
const ICON = {
  error: <XCircle size={13} className="text-rose-400 shrink-0" />,
  warning: <AlertTriangle size={13} className="text-amber-300 shrink-0" />,
  info: <Info size={13} className="text-sky-300 shrink-0" />,
  hint: <Info size={13} className="text-zinc-500 shrink-0" />
} as const;

const dirOf = (p: string) => p.slice(0, Math.max(p.lastIndexOf('/'), p.lastIndexOf('\\')));

export const ProblemsPanel: React.FC<{ rootPath?: string }> = ({ rootPath }) => {
  const { items, errors, warnings } = useProblems();
  // Hata + çevre satırlar yerel asistana bırakılır (gizli dosyadan satır alınmaz, sırlar maskelenir)
  const ask = async (p: Problem, kind: 'explain' | 'fix') => {
    let excerpt = '';
    if (!isSecretLikePath(p.path)) { const txt = await window.electronAPI?.readFile(p.path, { maxBytes: 400000, optional: true }).catch(() => null); if (typeof txt === 'string') excerpt = excerptLines(txt, p.line); }
    const relp = rootPath && p.path.replace(/\\/g, '/').toLowerCase().startsWith(rootPath.replace(/\\/g, '/').toLowerCase()) ? p.path.replace(/\\/g, '/').slice(rootPath.length).replace(/^\//, '') : p.path;
    askAssistant(buildProblemPrompt(t(kind === 'fix' ? 'pnlProbFixPrompt' : 'pnlProbExplainPrompt'), p, relp, excerpt), kind === 'fix' ? 'agent' : 'ask');
  };
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const groups = useMemo(() => {
    const m = new Map<string, Problem[]>();
    for (const p of items) (m.get(p.path) ?? m.set(p.path, []).get(p.path)!).push(p);
    return [...m];
  }, [items]);

  const rel = (p: string) => {
    const root = (rootPath ?? '').split('\\').join('/').replace(/\/+$/, '').toLowerCase();
    const n = dirOf(p).split('\\').join('/');
    return root && n.toLowerCase().startsWith(root) ? n.slice(root.length).replace(/^\//, '') : n;
  };

  const open = (p: Problem) => window.dispatchEvent(new CustomEvent('nova:open-file', { detail: { path: p.path, line: p.line } }));

  if (items.length === 0) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-zinc-500 font-sans text-[12px]">
        <CheckCircle2 size={22} className="text-emerald-400 opacity-80" />
        <span>{t('prbEmpty')}</span>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-y-auto font-sans text-[12px] select-text" role="tree" aria-label={t('prbTab')}>
      <div className="sticky top-0 z-10 flex items-center gap-3 px-3 h-6 bg-nv-side/95 border-b border-nv-border text-zinc-400">
        <span className="flex items-center gap-1"><XCircle size={12} className="text-rose-400" />{errors}</span>
        <span className="flex items-center gap-1"><AlertTriangle size={12} className="text-amber-300" />{warnings}</span>
      </div>
      {groups.map(([path, list]) => {
        const isClosed = collapsed[path];
        const name = path.slice(Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\')) + 1);
        return (
          <div key={path}>
            <button
              onClick={() => setCollapsed((c) => ({ ...c, [path]: !c[path] }))}
              className="w-full flex items-center gap-1.5 px-2 h-6 text-start hover:bg-nv-hover text-zinc-200"
              aria-expanded={!isClosed}
              title={path}
            >
              <ChevronDown size={13} className={`shrink-0 text-zinc-500 transition-transform ${isClosed ? '-rotate-90' : ''}`} />
              <FileTypeIcon name={name} size={14} />
              <span className="truncate">{name}</span>
              <span className="truncate text-zinc-500 text-[11px]">{rel(path)}</span>
              <span className="ms-auto shrink-0 px-1.5 rounded-full bg-zinc-700/70 text-[10px] text-zinc-300">{list.length}</span>
            </button>
            {!isClosed &&
              list.map((p, i) => (
                <div key={`${p.line}:${p.col}:${i}`} className="group flex items-start hover:bg-nv-hover">
                <button
                  onClick={() => open(p)}
                  className="min-w-0 flex-1 flex items-start gap-2 ps-8 pe-2 py-[3px] text-start text-zinc-300"
                >
                  <span className="pt-[2px]">{ICON[p.severity]}</span>
                  <span className="min-w-0 flex-1 wrap-break-word">
                    {p.message}
                    {(p.source || p.code) && <span className="ms-1.5 text-zinc-500">{[p.source, p.code].filter(Boolean).join(' ')}</span>}
                  </span>
                  <span className="shrink-0 text-zinc-500 font-mono text-[11px] pt-px">[{p.line}, {p.col}]</span>
                </button>
                {(p.severity === 'error' || p.severity === 'warning') && (
                  <span className="shrink-0 flex items-center gap-0.5 pe-2 pt-[2px] opacity-0 group-hover:opacity-100 focus-within:opacity-100">
                    <button type="button" data-problem-explain title={t('pnlProbExplain')} aria-label={t('pnlProbExplain')} className="icon-btn" onClick={() => void ask(p, 'explain')}><Bot size={12} /></button>
                    <button type="button" data-problem-fix title={t('pnlProbFix')} aria-label={t('pnlProbFix')} className="icon-btn" onClick={() => void ask(p, 'fix')}><Wand2 size={12} /></button>
                  </span>
                )}
                </div>
              ))}
          </div>
        );
      })}
    </div>
  );
};
