import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { FileCode, FileDiff, Plug, ShieldAlert, SquareSlash, Wrench, Eye } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAi';
import { getMcpServers, subscribeMcp } from '../services/mcpStore';
import { isMcpLinked } from '../services/mcpSummary';
import type { PickGroup, PickItem, PickKind } from '../services/composerPicker';
import { McpBrandMark } from './McpBrandMark';
import { deriveDirs } from '../services/contextMentions';
import { TASK_IDS } from '../services/taskTemplates';

const BUILTIN = ['new', 'ask', 'agent', 'test', 'ctx-save', 'ctx', 'ctx-del'] as const;
const TASK_HINT = { 'task-fix': 'aiTplFix', 'task-test': 'aiTplTest', 'task-refactor': 'aiTplRefactor', 'task-docs': 'aiTplDocs', 'task-deps': 'aiTplDeps' } as const;
const clean = (s: string) => s.replace(/[^A-Za-z0-9_-]/g, '_');
const tx = (k: string) => t(k as Parameters<typeof t>[0]);
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_m, k: string) => String(v[k] ?? ''));

/**
 * Seçici öğeleri: yerleşik + özel komutlar, bağlı MCP sunucuları (eklenti) ve araçları, çalışma klasörü dosyaları (yalnız yol; içerik gitmez).
 * Yalnız bağlı (hazır + gerekiyorsa girişli) sunucular listelenir: ajan diğerlerinin araçlarını kullanamaz.
 */
export function useComposerItems(opts: { custom: { name: string; hint?: string }[]; hasWorkspace: boolean; rootPath?: string; wantFiles: boolean }): PickItem[] {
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
    const hintOf = (n: string) => t(n === 'new' ? 'aiSlashNew' : n === 'ask' ? 'aiSlashAsk' : n === 'test' ? 'aiSlashTest' : n === 'ctx-save' ? 'aiSlashCtxSave' : n === 'ctx' ? 'aiSlashCtx' : n === 'ctx-del' ? 'aiSlashCtxDel' : 'aiSlashAgent');
    for (const n of BUILTIN) out.push({ id: `c:${n}`, kind: 'command', label: n, insert: `/${n}`, hint: hintOf(n) });
    if (opts.hasWorkspace) for (const n of TASK_IDS) out.push({ id: `c:${n}`, kind: 'command', label: n, insert: `/${n}`, hint: tx(TASK_HINT[n]) });
    for (const c of opts.custom) out.push({ id: `c:${c.name}`, kind: 'command', label: c.name, insert: `/${c.name}`, hint: c.hint ?? '.nova/commands' });
    for (const s of servers) {
      if (s.disabled || !isMcpLinked(s)) continue;
      const srv = { id: s.id, name: s.name, target: s.target, transport: s.transport, tools: s.tools.length };
      const ins = `@${s.name}`.replace(/\s+/g, '_');
      out.push({ id: `s:${s.id}`, kind: 'server', label: s.name, insert: ins, hint: fill(tx('aiPickTools'), { n: s.tools.length }), toolName: `mcp__${clean(s.name)}__`, server: srv });
      for (const tl of s.tools) {
        out.push({
          id: `t:${s.id}:${tl.name}`, kind: 'tool', label: `${s.name}/${tl.name}`, insert: `@${s.name}/${tl.name}`.replace(/\s+/g, '_'),
          hint: (tl.title || tl.description || '').slice(0, 80), toolName: `mcp__${clean(s.name)}__${clean(tl.name)}`.slice(0, 64), server: srv,
          flag: tl.destructive ? 'danger' : tl.readOnly ? 'ro' : undefined,
        });
      }
    }
    if (opts.hasWorkspace) for (const [id, key] of [['diff', 'aiCtxDiffHint'], ['errors', 'aiCtxErrorsHint'], ['selection', 'aiCtxSelectionHint'], ['refs', 'aiCtxRefsHint']] as const) out.push({ id: `x:${id}`, kind: 'ctx', label: id, insert: `@${id}`, hint: tx(key) });
    if (opts.hasWorkspace && typeof window !== 'undefined' && window.electronAPI?.ai?.semSearch) out.push({ id: 'x:code', kind: 'ctx', label: 'code', insert: '@code', hint: tx('aiCtxCodeHint') });
    if (typeof window !== 'undefined' && window.electronAPI?.ai?.librarySearch) out.push({ id: 'x:library', kind: 'ctx', label: 'library', insert: '@library', hint: tx('aiCtxLibraryHint') });
    for (const d of deriveDirs(files)) out.push({ id: `d:${d}`, kind: 'file', label: d, insert: `@${d}`, hint: tx('aiPickFolderHint') });
    for (const f of files) out.push({ id: `f:${f}`, kind: 'file', label: f, insert: `@${f}`, hint: '' });
    return out;
  }, [opts.custom, opts.hasWorkspace, servers, files]);
}

const ICON: Record<PickKind, typeof Wrench> = { command: SquareSlash, prompt: SquareSlash, file: FileCode, tool: Wrench, server: Plug, ctx: FileDiff };
const GROUP: Record<PickKind, string> = { command: 'aiPickGroupCmd', prompt: 'aiPickGroupPrompt', file: 'aiPickGroupFile', ctx: 'aiPickGroupCtx', tool: 'aiPickGroupTool', server: 'aiPickGroupServer' };

/** Gruplu seçici: komutlar, eklentiler (logolu), her MCP sunucusunun araçları kendi başlığı altında, dosyalar. */
export function ComposerPicker({ groups, index, onPick, onHover }: { groups: PickGroup[]; index: number; onPick: (it: PickItem) => void; onHover: (i: number) => void }) {
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => { listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [index]);
  let n = -1;
  return (
    <div className="mx-3 mb-1 rounded-lg border border-zinc-700 bg-zinc-900 text-[11.5px] overflow-hidden shrink-0 motion-rise">
      <div ref={listRef} role="listbox" aria-label={t('aiPickAria')} className="max-h-72 overflow-y-auto py-0.5">
        {groups.length === 0 && <div className="px-2.5 h-6 flex items-center text-zinc-500">{t('aiPickNone')}</div>}
        {groups.map((g) => (
          <div key={g.key} role="group" aria-label={g.kind === 'tool' && g.server ? g.server.name : tx(GROUP[g.kind])}>
            <div className="sticky top-0 z-[1] bg-zinc-900 px-2.5 pt-1.5 pb-0.5 flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-zinc-500">
              {g.kind === 'tool' && g.server ? (
                <>
                  <McpBrandMark name={g.server.name} target={g.server.target ?? ''} transport={g.server.transport} size={12} fallback />
                  <span className="normal-case tracking-normal text-[10.5px] text-zinc-300 truncate" dir="ltr">{g.server.name}</span>
                  <span className="ms-auto normal-case tracking-normal tabular-nums">{fill(tx('aiPickTools'), { n: g.server.tools ?? g.items.length })}</span>
                </>
              ) : tx(GROUP[g.kind])}
            </div>
            {g.items.map((it) => {
              n++;
              const i = n;
              const Ico = ICON[it.kind];
              const name = it.kind === 'tool' && it.server ? it.label.slice(it.server.name.length + 1) : it.label;
              return (
                <button
                  key={it.id}
                  type="button" role="option" aria-selected={i === index}
                  onMouseDown={(e) => e.preventDefault()} // odak textarea'da kalsın
                  onMouseEnter={() => onHover(i)} onClick={() => onPick(it)}
                  className={`w-full flex items-center gap-2 px-2.5 h-6 min-w-0 text-start ${it.kind === 'tool' ? 'ps-5' : ''} ${i === index ? 'bg-zinc-800' : 'hover:bg-zinc-800'}`}
                >
                  {it.kind === 'server' && it.server
                    ? <McpBrandMark name={it.server.name} target={it.server.target ?? ''} transport={it.server.transport} size={14} fallback />
                    : <Ico size={12} className="shrink-0 text-zinc-500" />}
                  <span className="text-zinc-200 truncate" dir="ltr">{it.kind === 'command' || it.kind === 'prompt' ? '/' : it.kind === 'server' ? '@' : ''}{name}</span>
                  {it.flag === 'danger' && <ShieldAlert size={11} className="shrink-0 text-amber-400" aria-label={tx('aiPickDanger')} />}
                  {it.flag === 'ro' && <Eye size={11} className="shrink-0 text-zinc-500" aria-label={tx('aiPickReadOnly')} />}
                  {it.hint && <span className="text-zinc-500 truncate ms-auto ps-2">{it.hint}</span>}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="px-2.5 h-5 flex items-center border-t border-zinc-800 text-[10px] text-zinc-500">{t('aiPickKeys')}</div>
    </div>
  );
}
