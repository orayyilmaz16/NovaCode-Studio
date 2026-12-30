import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextBrain';
import type { FileItem } from '../types';
import { useFocusTrap } from '../services/useFocusTrap';
import { buildIndex, filterNotes, parseWikilinks, resolveTarget, stripFrontmatter, wikiToText, type BrainNote } from '../services/brainNotes';
import { Markdown } from './Markdown';

// Proje beyni not gezgini: docs/brain altındaki notları (kasa) uygulama içinde SALT OKUNUR gezer. Yalnız yerel dosya okur (readDirectory/readFile IPC, çalışma klasörü
// doğrulamasıyla); ağa, yapay zekâya ve analitiğe hiçbir şey gitmez. Notlar HTML basılmadan Markdown bileşeniyle çizilir. Kural: docs/brain/actions/obsidian.md
const DIRS = ['', 'actions', 'details', 'decisions', 'qa'] as const;
const MAX_BYTES = 256 * 1024;

export const BrainExplorer: React.FC<{ rootPath: string | null; onOpenFile: (path: string) => void; onClose: () => void }> = ({ rootPath, onOpenFile, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, onClose);
  const [index, setIndex] = useState<BrainNote[] | null>(null);
  const [query, setQuery] = useState('');
  const [stack, setStack] = useState<BrainNote[]>([]);
  const [body, setBody] = useState<{ text: string; links: { target: string; label: string }[] } | 'fail' | 'loading' | null>(null);
  const current = stack[stack.length - 1] ?? null;

  useEffect(() => {
    let live = true;
    const api = window.electronAPI;
    if (!rootPath || !api?.readDirectory) { setIndex([]); return; }
    void (async () => {
      const entries = await Promise.all(DIRS.map(async (d) => {
        const dir = `${rootPath}/docs/brain${d ? `/${d}` : ''}`;
        const items: FileItem[] = await api.readDirectory(dir, { shallow: true }).catch(() => [] as FileItem[]);
        return { dir: d, files: items.filter((i) => i.type === 'file' && i.path).map((i) => ({ name: i.name, path: i.path as string })) };
      }));
      if (live) setIndex(buildIndex(entries));
    })();
    return () => { live = false; };
  }, [rootPath]);

  const open = useCallback((n: BrainNote, replace = false) => setStack((s) => (replace ? [n] : [...s, n])), []);
  useEffect(() => {
    if (index && index.length && !stack.length) { const home = resolveTarget('BRAIN', index); if (home) open(home, true); }
  }, [index, stack.length, open]);

  useEffect(() => {
    if (!current) { setBody(null); return; }
    let live = true;
    setBody('loading');
    void (async () => {
      const r = await window.electronAPI?.readFile(current.path, { maxBytes: MAX_BYTES, optional: true }).catch(() => null);
      if (!live) return;
      if (typeof r !== 'string') { setBody('fail'); return; }
      const text = stripFrontmatter(r);
      setBody({ text: wikiToText(text), links: parseWikilinks(text) });
    })();
    return () => { live = false; };
  }, [current]);

  const shown = useMemo(() => (index ? filterNotes(index, query) : []), [index, query]);
  const links = useMemo(() => (body && typeof body === 'object' && index ? body.links.map((l) => ({ ...l, note: resolveTarget(l.target, index) })).filter((l) => l.note).slice(0, 40) : []), [body, index]);

  return (
    <div className="app-no-drag fixed inset-0 z-[200] flex items-center justify-center bg-black/65 p-4 animate-editor-in">
      <div ref={ref} role="dialog" aria-modal="true" aria-label={t('brTitle')} className="animate-dialog flex h-[80vh] w-[min(980px,100%)] flex-col rounded-xl border border-nv-border bg-nv-editor p-4">
        <div className="mb-1 flex items-center gap-2">
          <h2 className="flex-1 text-[15px] font-medium text-zinc-100">{t('brTitle')}{current ? ` · ${current.rel}` : ''}</h2>
          {stack.length > 1 && <button className="btn-ghost" onClick={() => setStack((s) => s.slice(0, -1))}>{t('brBack')}</button>}
          {current && <button className="btn-ghost" onClick={() => { onOpenFile(current.path); onClose(); }}>{t('brOpenEditor')}</button>}
          <button data-autofocus className="btn-primary" onClick={onClose}>{t('brClose')}</button>
        </div>
        <p className="mb-3 text-[12px] text-zinc-500">{t('brLocalNote')}</p>
        {index && index.length === 0 ? <p className="text-[13px] text-zinc-400">{t('brNoBrain')}</p> : (
          <div className="flex min-h-0 flex-1 gap-3">
            <div className="flex w-[260px] shrink-0 flex-col">
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('brSearch')} aria-label={t('brSearch')} className="mb-2 h-8 rounded border border-nv-border bg-zinc-900 px-2 text-[13px] text-zinc-100 outline-none" />
              <ul className="min-h-0 flex-1 overflow-y-auto">
                {shown.length === 0 && index && <li className="px-2 py-1.5 text-[12px] text-zinc-500">{t('brNone')}</li>}
                {shown.slice(0, 400).map((n) => (
                  <li key={n.path}>
                    <button className={`motion-fade w-full truncate rounded px-2 py-1 text-left text-[12.5px] ${current?.path === n.path ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-300 hover:bg-zinc-800/50'}`} title={n.rel} onClick={() => setStack([n])}>{n.rel}</button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0 flex-1 overflow-y-auto pr-1">
              {body === 'loading' && <p className="text-[13px] text-zinc-400">{t('brLoading')}</p>}
              {body === 'fail' && <p className="text-[13px] text-zinc-400">{t('brReadFail')}</p>}
              {body && typeof body === 'object' && (
                <>
                  <Markdown source={body.text} />
                  {links.length > 0 && (
                    <div className="mt-4 border-t border-nv-border pt-3">
                      <h3 className="mb-1 text-[12px] font-medium text-zinc-400">{t('brLinks')}</h3>
                      <div className="flex flex-wrap gap-1.5">
                        {links.map((l) => <button key={l.note!.path} className="btn-ghost" title={l.note!.rel} onClick={() => open(l.note!)}>{l.label}</button>)}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
