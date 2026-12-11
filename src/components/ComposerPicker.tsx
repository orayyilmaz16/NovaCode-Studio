import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { FileCode, Plug, SquareSlash, Wrench } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAi';
import { getMcpServers, subscribeMcp } from '../services/mcpStore';
import type { PickItem, PickKind } from '../services/composerPicker';

const BUILTIN = ['new', 'ask', 'agent', 'test'] as const;
const clean = (s: string) => s.replace(/[^A-Za-z0-9_-]/g, '_');

/** Seçici öğeleri: yerleşik + özel komutlar, hazır MCP sunucularının araç/istemleri, çalışma klasörü dosyaları (yalnız yol; içerik gitmez). */
export function useComposerItems(opts: { custom: { name: string }[]; hasWorkspace: boolean; rootPath?: string; wantFiles: boolean }): PickItem[] {
  const servers = useSyncExternalStore(subscribeMcp, getMcpServers, getMcpServers);
  const [files, setFiles] = useState<string[]>([]);
  const loadedFor = useRef<string | null>(null);
  const { wantFiles, hasWorkspace, rootPath } = opts;
  useEffect(() => {
    if (!wantFiles || !hasWorkspace) return;
    const key = rootPath || '';
    if (loadedFor.current === key) return;
    loadedFor.current = key;
    void window.electronAPI?.search?.files().then((r) => setFiles((r.files || []).slice(0, 5000))).catch(() => { loadedFor.current = null; });
  }, [wantFiles, hasWorkspace, rootPath]);

  return useMemo(() => {
    const out: PickItem[] = [];
    const hintOf = (n: string) => t(n === 'new' ? 'aiSlashNew' : n === 'ask' ? 'aiSlashAsk' : n === 'test' ? 'aiSlashTest' : 'aiSlashAgent');
    for (const n of BUILTIN) out.push({ id: `c:${n}`, kind: 'command', label: n, insert: `/${n}`, hint: hintOf(n) });
    for (const c of opts.custom) out.push({ id: `c:${c.name}`, kind: 'command', label: c.name, insert: `/${c.name}`, hint: '.nova/commands' });
    for (const s of servers) {
      if (s.state !== 'ready' || s.disabled) continue;
      for (const tl of s.tools) out.push({ id: `t:${s.id}:${tl.name}`, kind: 'tool', label: `${s.name}/${tl.name}`, insert: `@${s.name}/${tl.name}`.replace(/\s+/g, '_'), hint: (tl.title || tl.description || '').slice(0, 80), toolName: `mcp__${clean(s.name)}__${clean(tl.name)}`.slice(0, 64) });
    }
    for (const f of files) out.push({ id: `f:${f}`, kind: 'file', label: f, insert: `@${f}`, hint: '' });
    return out;
  }, [opts.custom, servers, files]);
}

const ICON: Record<PickKind, typeof Wrench> = { command: SquareSlash, prompt: SquareSlash, file: FileCode, tool: Plug };
const GROUP: Record<PickKind, 'aiPickGroupCmd' | 'aiPickGroupPrompt' | 'aiPickGroupFile' | 'aiPickGroupTool'> = { command: 'aiPickGroupCmd', prompt: 'aiPickGroupPrompt', file: 'aiPickGroupFile', tool: 'aiPickGroupTool' };

export function ComposerPicker({ items, index, onPick, onHover }: { items: PickItem[]; index: number; onPick: (it: PickItem) => void; onHover: (i: number) => void }) {
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => { listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [index]);
  return (
    <div className="mx-3 mb-1 rounded-lg border border-zinc-700 bg-zinc-900 text-[11.5px] overflow-hidden shrink-0 motion-rise">
      <div ref={listRef} role="listbox" aria-label={t('aiPickAria')} className="max-h-56 overflow-y-auto py-0.5">
        {items.length === 0 && <div className="px-2.5 h-6 flex items-center text-zinc-500">{t('aiPickNone')}</div>}
        {items.map((it, i) => {
          const Ico = ICON[it.kind];
          const head = i === 0 || items[i - 1].kind !== it.kind;
          return (
            <div key={it.id}>
              {head && <div className="px-2.5 pt-1 pb-0.5 text-[10px] uppercase tracking-wide text-zinc-500">{t(GROUP[it.kind])}</div>}
              <button
                type="button" role="option" aria-selected={i === index}
                onMouseDown={(e) => e.preventDefault()} // odak textarea'da kalsın
                onMouseEnter={() => onHover(i)} onClick={() => onPick(it)}
                className={`w-full flex items-center gap-2 px-2.5 h-6 min-w-0 text-start ${i === index ? 'bg-zinc-800' : 'hover:bg-zinc-800'}`}
              >
                <Ico size={12} className="shrink-0 text-zinc-500" />
                <span className="text-zinc-200 truncate" dir="ltr">{it.kind === 'command' || it.kind === 'prompt' ? '/' : ''}{it.label}</span>
                {it.hint && <span className="text-zinc-500 truncate ms-auto ps-2">{it.hint}</span>}
              </button>
            </div>
          );
        })}
      </div>
      <div className="px-2.5 h-5 flex items-center border-t border-zinc-800 text-[10px] text-zinc-500">{t('aiPickKeys')}</div>
    </div>
  );
}
