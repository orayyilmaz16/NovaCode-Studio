import { hasThink, splitThink } from '../services/thinkTrace';
import React, { useEffect, useState } from 'react';
import {
  Bookmark, Check, ChevronDown, ChevronRight, Copy, CornerDownLeft, FileCode, Loader2, Plug, Square, Terminal as TermIcon, Wrench, X
} from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAi'; // AI metinleri (gecikmeli yüklenen ek sözlük)
import { replaceSelection } from '../services/editorBridge';
import {
  splitParts, type ChatMsg, type ToolCard
} from '../services/aiClient';
import '../i18n/uiTextAiPreview';
import '../i18n/uiTextAiTools'; // kayıtlı istem şablonları metinleri

export type Image = { id: string; mediaType: string; data: string; url: string };

// ---------- Küçük parçalar ----------
export const CodeBlock: React.FC<{ lang: string; code: string }> = ({ lang, code }) => {
  const [copied, setCopied] = useState(false);
  return (
    <div className="my-2 rounded-md border border-zinc-700/60 bg-zinc-900/70 overflow-hidden max-w-full">
      <div className="flex items-center justify-between gap-2 px-2 h-6 bg-zinc-800/60 text-[10px] text-zinc-400">
        <span className="truncate">{lang || 'code'}</span>
        <span className="flex items-center gap-0.5 shrink-0">
          <button className="flex items-center gap-1 px-1.5 h-5 rounded hover:bg-zinc-700 hover:text-zinc-200" onClick={() => { void navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
            {copied ? <Check size={11} /> : <Copy size={11} />}{copied ? t('aiCopied') : t('aiCopy')}
          </button>
          <button className="flex items-center gap-1 px-1.5 h-5 rounded hover:bg-zinc-700 hover:text-zinc-200" onClick={() => replaceSelection(code)}>
            <CornerDownLeft size={11} />{t('aiInsert')}
          </button>
        </span>
      </div>
      <pre className="p-2.5 overflow-x-auto text-[11.5px] leading-[1.45] text-zinc-200 font-mono"><code>{code}</code></pre>
    </div>
  );
};

// Kararlı anahtar: parçanın metindeki başlangıç konumu (akış yalnız sona eklediği için önceki parçaların anahtarı değişmez)
export const keyedParts = (text: string) => {
  let off = 0;
  return splitParts(text).map((p) => {
    const key = `${p.kind}:${off}`;
    off += p.kind === 'code' ? p.code.length + (p.lang?.length ?? 0) + 8 : p.text.length;
    return { key, p };
  });
};

export const MessageBody: React.FC<{ text: string }> = ({ text }) => (
  <>
    {keyedParts(text).map(({ key, p }) =>
      p.kind === 'code' ? <CodeBlock key={key} lang={p.lang} code={p.code} /> : p.text.trim() ? <div key={key} className="whitespace-pre-wrap">{p.text.replace(/^\n+|\n+$/g, '')}</div> : null
    )}
  </>
);
// Düşünme izi (G46): <think> blokları katlı ve soluk; akış sürerken açık blok "düşünüyor" der. Kopyalamada/dışa aktarmada hariç.
export const MessageText: React.FC<{ text: string }> = ({ text }) => (
  <div className="min-w-0 wrap-anywhere">
    {hasThink(text) ? splitThink(text).map((seg, i) => seg.think
      ? (seg.text.trim() || seg.open) ? <details key={i} data-think className="my-1 rounded-md border border-zinc-800 px-2 py-1 text-[11.5px] text-zinc-500"><summary className="cursor-pointer select-none">{seg.open ? t('aiThinkBusy') : t('aiThinkDone')}</summary><div className="mt-1 whitespace-pre-wrap italic">{seg.text}</div></details> : null
      : <MessageBody key={i} text={seg.text} />) : <MessageBody text={text} />}
  </div>
);

export const MarkBtn: React.FC<{ on: boolean; onClick: () => void }> = ({ on, onClick }) => (
  <button type="button" data-bookmark-msg onClick={onClick} aria-pressed={on} title={on ? t('aiBookmarkRemove') : t('aiBookmarkAdd')} aria-label={on ? t('aiBookmarkRemove') : t('aiBookmarkAdd')}
    className={`mt-1 w-5 h-4 rounded flex items-center justify-center hover:bg-white/10 focus-visible:opacity-100 ${on ? 'text-indigo-300' : 'text-zinc-500 hover:text-zinc-200 opacity-0 group-hover/msg:opacity-100'}`}><Bookmark size={11} className={on ? 'fill-current' : ''} /></button>
);

export const CopyMsg: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => { void navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1400); }}
      title={t('aiCopyMsg')}
      aria-label={t('aiCopyMsg')}
      className={`w-5 h-4 rounded flex items-center justify-center text-zinc-500 hover:text-zinc-200 hover:bg-white/10 opacity-0 group-hover/msg:opacity-100 focus:opacity-100 transition-opacity ${className}`}
    >
      {done ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
    </button>
  );
};

export const toolTarget = (input: Record<string, unknown>) => {
  const v = input.path ?? input.query ?? input.command ?? input.uri ?? input.name ?? Object.values(input).find((x) => typeof x === 'string' && x);
  return String(v ?? '').slice(0, 80);
};
// MCP araçları: mcp__sunucu__araç → "sunucu › araç" (genel kaynak/istem araçları sunucu adı girdiden gelir)
export const isMcpTool = (name: string) => name.startsWith('mcp__') || name === 'mcp_read_resource' || name === 'mcp_get_prompt';
export const toolLabel = (c: { name: string; input: Record<string, unknown> }) => {
  if (c.name.startsWith('mcp__')) { const [, server, ...rest] = c.name.split('__'); return `${server} › ${rest.join('__')}`; }
  if (c.name === 'mcp_read_resource') return `${String(c.input.server ?? 'mcp')} › resource`;
  if (c.name === 'mcp_get_prompt') return `${String(c.input.server ?? 'mcp')} › prompt`;
  return c.name;
};

export const ToolRow: React.FC<{ c: ToolCard }> = ({ c }) => {
  const [open, setOpen] = useState(false);
  const Ico = c.name === 'run_command' ? TermIcon : FILE_TOOLS.has(c.name) ? FileCode : isMcpTool(c.name) ? Plug : Wrench;
  return (
    <div className="rounded-md border border-zinc-800 bg-zinc-900/40 min-w-0">
      <button className="w-full flex items-center gap-1.5 px-2 h-6 text-start text-[11px] text-zinc-400 min-w-0" onClick={() => c.result && setOpen((v) => !v)}>
        {c.status === 'running' ? <Loader2 size={12} className="animate-spin shrink-0" /> : c.status === 'ok' ? <Check size={12} className="text-emerald-400 shrink-0" /> : <X size={12} className="text-rose-400 shrink-0" />}
        <Ico size={12} className="shrink-0" />
        <span className="font-mono truncate min-w-0 flex-1">{toolLabel(c)}{toolTarget(c.input) ? ` · ${toolTarget(c.input)}` : ''}</span>
        {isMcpTool(c.name) && <span className="text-[9px] px-1 rounded bg-indigo-500/20 text-indigo-300 shrink-0">MCP</span>}
        {c.result && (open ? <ChevronDown size={12} className="shrink-0" /> : <ChevronRight size={12} className="shrink-0" />)}
      </button>
      {open && c.result && <pre className="px-2 pb-1.5 max-h-32 overflow-auto text-[10px] text-zinc-400 font-mono whitespace-pre-wrap break-all">{c.result}</pre>}
    </div>
  );
};

// Ajan çalışırken durum şeridi: adım, çalışan araç, geçen süre, durdur; onay beklerken uyarır
// Süre metni ayrı bileşende: saniyede bir yalnız bu metin yeniden çizilir (şerit değil)
export const ElapsedTime: React.FC<{ startedAt: number }> = React.memo(({ startedAt }) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  const secs = Math.max(0, Math.floor((now - startedAt) / 1000));
  return <span className="font-mono text-[10.5px] text-indigo-300/80 shrink-0">{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</span>;
});
export const AgentStatus: React.FC<{ msg?: ChatMsg; startedAt: number; maxSteps: number; onStop: () => void }> = ({ msg, startedAt, maxSteps, onStop }) => {
  const running = msg?.tools?.find((c) => c.status === 'running');
  const waiting = !!msg?.approvals?.some((a) => !a.decided);
  return (
    <div className="mx-3 mb-1 flex items-center gap-2 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 h-8 text-[11.5px] text-indigo-100 shrink-0 animate-fade-in" role="status">
      <span className={`size-2 rounded-full shrink-0 ${waiting ? 'bg-amber-400' : 'bg-indigo-400 animate-pulse'}`} />
      <span className="font-medium truncate min-w-0 max-w-[40%]">{waiting ? t('aiAgentWaitingApproval') : t('aiAgentWorking')}</span>
      <span className="text-indigo-300/80 shrink-0">· {t('aiAgentStepN').replace('{n}', String(msg?.tools?.length ?? 0))} / {maxSteps}</span>
      <span className="min-w-0 flex-1 truncate font-mono text-[10.5px] text-indigo-200/70">{running ? `${toolLabel(running)}${toolTarget(running.input) ? ' · ' + toolTarget(running.input) : ''}` : ''}</span>
      <ElapsedTime startedAt={startedAt} />
      <button type="button" onClick={onStop} title={t('aiStop')} aria-label={t('aiStop')} className="size-6 rounded-md bg-rose-600/80 hover:bg-rose-500 text-white flex items-center justify-center shrink-0"><Square size={10} /></button>
    </div>
  );
};

// Ajan yanıtının altında özet: değişen dosyalar (tıklayınca editörde açılır), çalıştırılan komut sayısı ve son komutun (derleme/test) sonucu
export const FILE_TOOLS = new Set(['write_file', 'replace_in_file', 'edit_lines']);
export const AgentSummary: React.FC<{ tools: ToolCard[]; rootPath?: string | null; onOpenFile?: (p: string) => void }> = ({ tools, rootPath, onOpenFile }) => {
  const files = [...new Set(tools.filter((c) => FILE_TOOLS.has(c.name) && c.status === 'ok' && typeof c.input.path === 'string').map((c) => String(c.input.path).replace(/^\.[\\/]/, '')))];
  const cmds = tools.filter((c) => c.name === 'run_command');
  const last = cmds[cmds.length - 1];
  if (!files.length && !cmds.length) return null;
  const sep = rootPath?.includes('\\') ? '\\' : '/';
  const abs = (rel: string) => (rootPath ? `${rootPath.replace(/[\\/]+$/, '')}${sep}${rel.replace(/^[\\/]+/, '').split(/[\\/]/).join(sep)}` : rel);
  return (
    <div className="mt-2 rounded-lg border border-indigo-500/25 bg-indigo-500/5 p-2 space-y-1.5">
      <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
        {files.length > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-1.5 h-4 text-indigo-200"><FileCode size={10} />{t('aiAgentChangedFiles').replace('{n}', String(files.length))}</span>}
        {cmds.length > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-zinc-700/50 px-1.5 h-4 text-zinc-300"><TermIcon size={10} />{cmds.length}</span>}
        {last && last.status !== 'running' && (
          <span className={`inline-flex items-center gap-1 rounded-full px-1.5 h-4 min-w-0 max-w-full ${last.status === 'ok' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>
            {last.status === 'ok' ? <Check size={10} /> : <X size={10} />}<span className="truncate font-mono">{toolTarget(last.input)}</span>
          </span>
        )}
      </div>
      {files.map((f) => (
        <button key={f} type="button" disabled={!onOpenFile} onClick={() => onOpenFile?.(abs(f))} title={`${t('aiAgentOpenFile')}: ${f}`} className="w-full flex items-center gap-1.5 rounded px-1.5 h-6 text-start text-[11px] font-mono text-zinc-300 hover:bg-white/5 hover:text-zinc-50 disabled:hover:bg-transparent motion-press">
          <FileCode size={11} className="shrink-0 text-indigo-300" /><span className="truncate">{f}</span>
        </button>
      ))}
    </div>
  );
};
