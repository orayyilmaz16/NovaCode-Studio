import { PlanApproval } from './PlanApproval';
import { announce } from '../services/announcer';
import { canKeyAllow, clipSummary, firstPending, keyDecision } from '../services/aiLive';
import { SpeakMsg } from './SpeakMsg';
import { branchAt, editFromMessage, relatedBranches } from '../services/chatBranch';
import { BranchBar } from './BranchBar';
import { SummaryCard } from './SummaryCard';
import { LessonCard } from './LessonCard';
import { CheckpointBar } from './CheckpointBar';
import { gatherRefs } from '../services/symbolRefs';
import { hasFailureSignal } from '../services/lessons';
import { ContextChips } from './ContextChips';
import { planSummary, summarize, withSummary } from '../services/chatSummary';
import { trackApproval, trackRun } from '../services/usageStats';
import { bookmarkList, toggleBookmark } from '../services/chatBookmarks';
import { ChatBookmarks } from './ChatBookmarks';
import { hasThink, splitThink, stripThink } from '../services/thinkTrace';
import { MAX_IMPORT_BYTES, exportJson, parseImport } from '../services/chatTransfer';
import { contextState, lastPromptTokens, trimHistory } from '../services/contextMeter';
import { planPrompt, testGenPrompt } from '../services/agentPlan';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown, Bookmark, Check, GitBranch, ShieldAlert, ChevronDown, ChevronRight, Lock, Copy, CornerDownLeft, FileCode, ImagePlus, Loader2, MessageSquare, Mic, Pencil, Plus,
  Plug, Settings as Cog, ShieldCheck, Sparkles, Square, Terminal as TermIcon, Trash2, Wrench, X, ArrowUp, Zap
} from 'lucide-react';
import { t, getUiLang, type TextKey } from '../i18n/uiText';
import { ActionLog } from './ActionLog';
import { appendMention, findCtxMentions, mentionFromDrop, NOVA_PATH_MIME, folderListing, formatCtxBlock, problemsText } from '../services/contextMentions';
import { getProblems } from '../services/problems';
import { buildTaskPrompt, isTaskId } from '../services/taskTemplates';
import { findSet, loadSets, removeSet, saveSet, storeSets } from '../services/contextSets';
import { clearAgentTouched, nextAgentTouched, setAgentTouched, useAgentTouched } from '../services/agentTouched';
import { SECRET_PATH_RE } from '../services/problemAsk';
import { LocationPicker } from './LocationPicker';
import { AgentHeroDiagram } from './AgentHeroDiagram';
import '../i18n/uiTextAi'; // AI metinleri (gecikmeli yüklenen ek sözlük)
import { useSettingsActions, useSettingsSlice } from '../services/SettingsContext';
import type { SettingsValues } from '../services/settings';
import { getSelectedText, getWordAtCursor, replaceSelection } from '../services/editorBridge';
import { pickLangNote } from '../services/personaLang';
import { useDictation } from '../services/useDictation';
import { useGithubAuth } from '../services/useGithubAuth';
import { firstName } from '../services/githubName';
import {
  DEFAULT_CHAT_MODEL, fileToImage, loadSessions, newSession, refineTitle, saveSessions, sessionToMarkdown, smartCategory, smartTitle, splitParts, titleFrom, uid,
  type AiSession, type CategoryId, type ChatMsg, type ToolCard
} from '../services/aiClient';
import { EDIT_TOOLS, NOVA, sessionAllowAdd, sessionAllowClear, sessionAllowHas, sessionAllowList, sessionAllowRemove } from '../services/mcpSessionAllow';
import { ChatSessions } from './ChatSessions';
import { ApprovalLines } from './ApprovalLines';
import { sanitizeOps } from '../services/partialApproval';
import '../i18n/uiTextAiPreview';
import { ChatAppearance } from './ChatAppearance';
import { PromptLibrary } from './PromptLibrary';
import { ChatFind } from './ChatFind';
import { PromptParamForm } from './PromptParamForm';
import { SaveAsTemplate } from './SaveAsTemplate';
import { expandTemplate, extractParams, slugName, usePrompts, type TemplateParam } from '../services/promptLibrary';
import '../i18n/uiTextAiTools'; // kayıtlı istem şablonları metinleri
import { isSecretFileName } from '../services/aiContext';
import { accentStyle, useChatPrefs } from '../services/chatPrefs';
import { ChipSlider } from './ChipSlider';
import { ComposerPicker, useComposerItems } from './ComposerPicker';
import { compactCount, sessionUsage } from '../services/chatUsage';
import { applyPick, buildPickGroups, detectTrigger, findMentions, flattenGroups, mentionHint, type PickItem } from '../services/composerPicker';
import { ThinkingMenu, type Autonomy, type ThinkingLevel } from './ThinkingMenu';
import { ModelMenu } from './ModelMenu';
import type { AiEvent } from '../types';
import { askAssistant, consumeAsk, peekAsk } from '../services/aiBridge';
import { buildContextBlock, contextInfo, formatChars } from '../services/aiContext';

interface AIAssistantProps {
  activeFile?: { name: string; path?: string; language?: string; content?: string } | null;
  hasWorkspace: boolean;
  /** Açık çalışma klasörü: ajanın değiştirdiği dosyalar bu köke göre açılır. */
  rootPath?: string | null;
  onOpenFile?: (path: string) => void;
  onOpenSettings: () => void;
  /** Ajan penceresi: klasör açıksa Ajan modunda başlar. */
  preferAgent?: boolean;
  /** Ajanlar penceresi: sohbet uygulaması görünümü (başlık ve kip şeridi gizli, kip dışarıdan seçilir). */
  llm?: boolean;
  /** Boş sohbetteki konum sekmesi (Bu bilgisayar / klasör): klasör seç, son klasörü aç, SSH. Verilmezse sekme gizlenir. */
  onPickFolder?: () => void;
  onOpenRecent?: (path: string) => void;
  onOpenRemote?: () => void;
  onOpenWsl?: (distro: string) => void;
  onOpenRepo?: (fullName: string) => Promise<string | null>;
  onConnectGithub?: () => void;
}

type Image = { id: string; mediaType: string; data: string; url: string };

// ---------- Küçük parçalar ----------
const CodeBlock: React.FC<{ lang: string; code: string }> = ({ lang, code }) => {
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
const keyedParts = (text: string) => {
  let off = 0;
  return splitParts(text).map((p) => {
    const key = `${p.kind}:${off}`;
    off += p.kind === 'code' ? p.code.length + (p.lang?.length ?? 0) + 8 : p.text.length;
    return { key, p };
  });
};

const MessageBody: React.FC<{ text: string }> = ({ text }) => (
  <>
    {keyedParts(text).map(({ key, p }) =>
      p.kind === 'code' ? <CodeBlock key={key} lang={p.lang} code={p.code} /> : p.text.trim() ? <div key={key} className="whitespace-pre-wrap">{p.text.replace(/^\n+|\n+$/g, '')}</div> : null
    )}
  </>
);
// Düşünme izi (G46): <think> blokları katlı ve soluk; akış sürerken açık blok "düşünüyor" der. Kopyalamada/dışa aktarmada hariç.
const MessageText: React.FC<{ text: string }> = ({ text }) => (
  <div className="min-w-0 wrap-anywhere">
    {hasThink(text) ? splitThink(text).map((seg, i) => seg.think
      ? (seg.text.trim() || seg.open) ? <details key={i} data-think className="my-1 rounded-md border border-zinc-800 px-2 py-1 text-[11.5px] text-zinc-500"><summary className="cursor-pointer select-none">{seg.open ? t('aiThinkBusy') : t('aiThinkDone')}</summary><div className="mt-1 whitespace-pre-wrap italic">{seg.text}</div></details> : null
      : <MessageBody key={i} text={seg.text} />) : <MessageBody text={text} />}
  </div>
);

const MarkBtn: React.FC<{ on: boolean; onClick: () => void }> = ({ on, onClick }) => (
  <button type="button" data-bookmark-msg onClick={onClick} aria-pressed={on} title={on ? t('aiBookmarkRemove') : t('aiBookmarkAdd')} aria-label={on ? t('aiBookmarkRemove') : t('aiBookmarkAdd')}
    className={`mt-1 w-5 h-4 rounded flex items-center justify-center hover:bg-white/10 focus-visible:opacity-100 ${on ? 'text-indigo-300' : 'text-zinc-500 hover:text-zinc-200 opacity-0 group-hover/msg:opacity-100'}`}><Bookmark size={11} className={on ? 'fill-current' : ''} /></button>
);

const CopyMsg: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => {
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

const toolTarget = (input: Record<string, unknown>) => {
  const v = input.path ?? input.query ?? input.command ?? input.uri ?? input.name ?? Object.values(input).find((x) => typeof x === 'string' && x);
  return String(v ?? '').slice(0, 80);
};
// MCP araçları: mcp__sunucu__araç → "sunucu › araç" (genel kaynak/istem araçları sunucu adı girdiden gelir)
const isMcpTool = (name: string) => name.startsWith('mcp__') || name === 'mcp_read_resource' || name === 'mcp_get_prompt';
const toolLabel = (c: { name: string; input: Record<string, unknown> }) => {
  if (c.name.startsWith('mcp__')) { const [, server, ...rest] = c.name.split('__'); return `${server} › ${rest.join('__')}`; }
  if (c.name === 'mcp_read_resource') return `${String(c.input.server ?? 'mcp')} › resource`;
  if (c.name === 'mcp_get_prompt') return `${String(c.input.server ?? 'mcp')} › prompt`;
  return c.name;
};

const ToolRow: React.FC<{ c: ToolCard }> = ({ c }) => {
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
const ElapsedTime: React.FC<{ startedAt: number }> = React.memo(({ startedAt }) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  const secs = Math.max(0, Math.floor((now - startedAt) / 1000));
  return <span className="font-mono text-[10.5px] text-indigo-300/80 shrink-0">{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</span>;
});
const AgentStatus: React.FC<{ msg?: ChatMsg; startedAt: number; maxSteps: number; onStop: () => void }> = ({ msg, startedAt, maxSteps, onStop }) => {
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
const FILE_TOOLS = new Set(['write_file', 'replace_in_file', 'edit_lines']);
const AgentSummary: React.FC<{ tools: ToolCard[]; rootPath?: string | null; onOpenFile?: (p: string) => void }> = ({ tools, rootPath, onOpenFile }) => {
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

// ---------- Ana bileşen ----------
// Panel yalnız bu ayarlar değişince çizilir (P-13); değerler anlık görüntüdür, yalnız bu anahtarlar güvenilirdir.
const AI_PANEL_KEYS: readonly string[] = ['aiAgentAutonomy', 'aiCtxSummary', 'aiAgentIncludeContext', 'aiAgentInstructions', 'aiAgentMaxSteps', 'aiAgentMaxTokens', 'aiAgentProfile', 'aiAgentProfileDir', 'aiAgentMaxRepeat', 'aiAgentStepMode', 'aiAgentVerify', 'aiAgentModel', 'aiAgentThinking', 'aiAllowCommands', 'aiAskInstructions', 'aiAskModel', 'aiAskThinking', 'aiDefaultMode', 'aiDictationAutoSend', 'aiDictationLang', 'aiDictationModel', 'aiIncludeContext', 'aiMaxTokens', 'aiCtxBudget', 'aiPersonaStyle', 'aiPersonaTone', 'aiPersonaLevel', 'aiPersonaProfile', 'aiPersonaLangNotes', 'aiSmartInsight', 'aiContextPreview'];
const pickSettings = (v: SettingsValues) => v;

export const AIAssistant: React.FC<AIAssistantProps> = ({ activeFile, hasWorkspace, rootPath, onOpenFile, onOpenSettings, preferAgent, llm, onPickFolder, onOpenRecent, onOpenRemote, onOpenWsl, onOpenRepo, onConnectGithub }) => {
  const { auth: ghAuth } = useGithubAuth();
  const ghName = firstName(ghAuth.connected ? ghAuth.profile : null);
  const { set: setSetting } = useSettingsActions();
  const values = useSettingsSlice(AI_PANEL_KEYS, pickSettings);
  const api = window.electronAPI?.ai;
  // Tek sağlayıcı: yerel Ollama (anahtar yok, kod ve sohbet cihazdan çıkmaz).

  const [ollama, setOllama] = useState<{ running: boolean; models: string[] } | null>(null);
  const [ollamaTick, setOllamaTick] = useState(0);
  const [whisper, setWhisper] = useState<{ id: string; size: number }[]>([]);

  // Sohbet (ask) ve Ajan (agent) modlarının sohbetleri ayrıdır: her sohbet tek bir moda aittir, liste moda göre süzülür.
  // Klasör açık değilse ajan modu kapalıdır: açılışta da Sohbet ile başlanır
  const defMode: 'ask' | 'agent' = (preferAgent || values.aiDefaultMode === 'agent') && hasWorkspace ? 'agent' : 'ask';
  const [sessions, setSessions] = useState<AiSession[]>(() => {
    const loaded = loadSessions();
    return loaded.some((s) => s.mode === defMode) ? loaded : [newSession(defMode), ...loaded];
  });
  const [activeId, setActiveId] = useState<string>(() => [...sessions].filter((s) => s.mode === defMode).sort((a, b) => b.updatedAt - a.updatedAt)[0]?.id ?? sessions[0]?.id);
  const session = sessions.find((s) => s.id === activeId) ?? sessions[0];
  // Proje yönerge dosyası (NOVA.md / .nova/instructions.md / AGENTS.md): hangisinin sağlayıcıya gittiği görünür; içerik okunmaz, yalnız ad ve boyut
  const [projInstr, setProjInstr] = useState<{ file: string; chars: number; truncated: boolean; max: number; user?: { chars: number } | null; folders?: number } | null>(null);
  useEffect(() => {
    const load = () => { void window.electronAPI?.ai?.projectInstructions?.().then((r) => setProjInstr(r ?? null)).catch(() => setProjInstr(null)); };
    load();
    window.addEventListener('nova:file-saved', load);
    return () => window.removeEventListener('nova:file-saved', load);
  }, [rootPath]);
  const usageTotal = useMemo(() => sessionUsage(session?.messages), [session?.messages]); // oturum token toplamı (yalnız sayı)
  const mode = session?.mode ?? 'ask';
  const isAgent = mode === 'agent';
  const insightRef = useRef<{ on: boolean; lang: string }>({ on: true, lang: 'tr' });
  const modelsRef = useRef<{ ask: string; agent: string }>({ ask: '', agent: '' });
  // Bağlam önizlemesi: editördeki seçimin satır sayısı (yalnız sayı tutulur, metin değil)
  const [selLines, setSelLines] = useState(0);
  useEffect(() => {
    const tick = () => { const s = getSelectedText(); setSelLines(s ? s.split(String.fromCharCode(10)).length : 0); };
    tick();
    const id = window.setInterval(tick, 700);
    return () => window.clearInterval(id);
  }, []);
  const ctxOn = Boolean(isAgent ? values.aiAgentIncludeContext : values.aiIncludeContext);
  // Çipin ve gönderimin tek hesabı (services/aiContext.ts): seçim varsa yalnız türü önemli, gizli dosya asla gönderilmez
  const ctxInfo = activeFile ? contextInfo(activeFile, selLines > 0 ? ' ' : '') : { kind: 'empty' as const, chars: 0 };
  insightRef.current = { on: values.aiSmartInsight !== false, lang: getUiLang() };
  modelsRef.current = { ask: String(values.aiAskModel || ''), agent: String(values.aiAgentModel || '') };
  // Listede yalnız bu modun DOLU sohbetleri görünür; hiçbir şey yazılmamış sohbet listeye ve hafızaya girmez
  const modeSessions = useMemo(() => sessions.filter((s) => s.mode === mode && s.messages.length > 0), [sessions, mode]);
  const modeCount = (m: 'ask' | 'agent') => sessions.filter((s) => s.mode === m && s.messages.length > 0).length;

  // Model: panelden seçilir (Sohbet ve Ajan için ayrı, Ayarlar'da yok); liste yerel Ollama'da kurulu modellerdir. Dikte modeli kurulu Whisper dosyalarından seçilir.
  const modelRaw = String((isAgent ? values.aiAgentModel : values.aiAskModel) || '').trim();
  const model = modelRaw || DEFAULT_CHAT_MODEL;
  const [modelCtx, setModelCtx] = useState<number | null>(null); // modelin bildirdiği en büyük bağlam (yerel Ollama /api/show)
  useEffect(() => {
    let live = true;
    setModelCtx(null);
    void window.electronAPI?.ai?.modelContext?.(model).then((r) => { if (live && r.success) setModelCtx(r.context); }).catch(() => undefined);
    return () => { live = false; };
  }, [model]);
  const ctxMeter = useMemo(() => contextState(lastPromptTokens(session?.messages), modelCtx), [session?.messages, modelCtx]);
  const dictModel = String(values.aiDictationModel || '');
  const thinkingRaw = String(isAgent ? values.aiAgentThinking : values.aiAskThinking);
  const thinkingLevel: ThinkingLevel = (['fast', 'balanced', 'deep'] as const).find((x) => x === thinkingRaw) ?? 'balanced';
  const maxTokensNow = Number(isAgent ? values.aiAgentMaxTokens : values.aiMaxTokens) || (isAgent ? 8192 : 4096);
  const autonomyRaw = String(values.aiAgentAutonomy);
  const autonomy: Autonomy = (['ask', 'edits', 'auto'] as const).find((x) => x === autonomyRaw) ?? 'ask';
  const maxStepsNow = Math.min(40, Math.max(6, Number(values.aiAgentMaxSteps) || 20));
  const [runStart, setRunStart] = useState(0);
  const runT0 = useRef(0); // yerel istatistik için çalıştırma başlangıcı (G77)
  const [renameId, setRenameId] = useState<string | null>(null);
  const fileHintRef = useRef<string | undefined>(undefined);
  fileHintRef.current = activeFile?.name;
  const [input, setInput] = useState('');
  const [findOpen, setFindOpen] = useState(false); // Ctrl+F: sohbet içi arama çubuğu
  const [paramAsk, setParamAsk] = useState<{ raw: string; name: string; params: TemplateParam[] } | null>(null); // parametreli şablon formu
  const [images, setImages] = useState<Image[]>([]);
  const [busy, setBusy] = useState(false);
    const [custom, setCustom] = useState<{ name: string; template: string; hint?: string }[]>([]);
  // Kayıtlı istem şablonları (cihazda) çalışma klasörü komutlarıyla birleşir; aynı adda klasördeki komut önceliklidir
  const savedPrompts = usePrompts();
  const allCustom = useMemo(() => {
    const taken = new Set(custom.map((c) => c.name));
    return [...custom, ...savedPrompts.filter((p) => !taken.has(p.name)).map((p) => ({ name: p.name, template: p.text, hint: p.text.replace(/\s+/g, ' ').slice(0, 80) }))];
  }, [custom, savedPrompts]);
  const runRef = useRef<{ runId: string; sessionId: string; msgId: string } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const fileRef = useRef<HTMLInputElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  // Kalıcılık (yalnız bu cihaz; boş sohbetler yazılmaz)
  // Yanıt akarken her parçada tüm sohbetleri yazmak arayüzü kasıyordu: 600 ms gecikmeli yaz, kapanırken/yok olurken boşalt
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Oturumlar arası aramadan gelen ileti: sohbet açılınca o iletiye kaydırılır
  const [gotoMsg, setGotoMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!gotoMsg) return;
    const el = Array.from(scrollRef.current?.querySelectorAll<HTMLElement>('[data-msg-id]') ?? []).find((n) => n.dataset.msgId === gotoMsg);
    if (el) { el.scrollIntoView({ block: 'center', behavior: 'auto' }); setGotoMsg(null); }
  }, [gotoMsg, activeId, sessions]);
  const bookmarks = useMemo(() => bookmarkList(session?.messages ?? []), [session?.messages]);
  const toggleMark = (msgId: string) => setSessions((all) => all.map((s) => (s.id !== session.id ? s : { ...s, messages: toggleBookmark(s.messages, msgId) })));
  const sessionsRef = useRef(sessions);
  sessionsRef.current = sessions;
  useEffect(() => {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveSessions(sessions), 600);
    return () => clearTimeout(saveTimer.current);
  }, [sessions]);
  useEffect(() => {
    const flush = () => saveSessions(sessionsRef.current);
    window.addEventListener('beforeunload', flush);
    return () => { window.removeEventListener('beforeunload', flush); flush(); };
  }, []);

  // En alta in düğmesi: kullanıcı yukarı kaydırdıysa görünür
  const [atBottom, setAtBottom] = useState(true);
  const [delArm, setDelArm] = useState(false); // başlıktaki çöp kutusu: ilk tık uyarır, ikinci tık siler

  // Başka sohbete geçilince, içine hiçbir şey yazılmamış eski sohbet bellekten de silinir
  useEffect(() => {
    setSessions((all) => {
      const keep = all.filter((s) => s.messages.length > 0 || s.id === activeId);
      return keep.length === all.length ? all : keep;
    });
  }, [activeId]);

  // Kullanıcı en alttaysa yeni çıktıyı izle; yukarı kaydırdıysa yerinde bırak
  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
    setAtBottom((was) => (was === stick.current ? was : stick.current));
  };
  const toBottom = () => {
    const el = scrollRef.current;
    if (el) { el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }); stick.current = true; setAtBottom(true); }
  };
  useEffect(() => {
    const el = scrollRef.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [session?.messages]);

  // Giriş kutusu: içeriğe göre büyür (en çok ~8 satır), sonra kayar
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 168)}px`;
  }, [input]);

  // Ollama: çalışıyor mu, hangi modeller yüklü; kurulu dikte (Whisper) modelleri
  useEffect(() => {
    if (!api) { setOllama(null); return; }
    let alive = true;
    void api.ollamaModels().then((r) => { if (alive) setOllama(r); }).catch(() => { if (alive) setOllama({ running: false, models: [] }); });
    void api.whisperModels().then((r) => { if (alive) setWhisper(r.models); }).catch(() => { if (alive) setWhisper([]); });
    return () => { alive = false; };
  }, [api, ollamaTick]);

  useEffect(() => {
    const load = () => { void api?.commands().then(setCustom).catch(() => setCustom([])); };
    load();
    window.addEventListener('nova:commands-changed', load); // şablon klasöre yazılınca liste yenilenir
    return () => window.removeEventListener('nova:commands-changed', load);
  }, [api, hasWorkspace]);

  const patchMsg = useCallback((sessionId: string, msgId: string, fn: (m: ChatMsg) => ChatMsg) => {
    setSessions((all) => all.map((s) => (s.id !== sessionId ? s : { ...s, updatedAt: Date.now(), messages: s.messages.map((m) => (m.id === msgId ? fn(m) : m)) })));
  }, []);

  // Akış metni toplu yazılır (bkz. olay işleyicisi)
  const textBuf = useRef('');
  const textTimer = useRef<number | undefined>(undefined);
  const textTarget = useRef({ sessionId: '', msgId: '' });
  useEffect(() => () => window.clearTimeout(textTimer.current), []);

  // Ana süreçten gelen akış olayları
  useEffect(() => {
    if (!api) return;
    return api.onEvent((ev: AiEvent) => {
      const run = runRef.current;
      if (!run || ev.runId !== run.runId) return;
      const { sessionId, msgId } = run;
      // Gerçek zamanlı akış: jetonlar birikir, en çok ~30 ms'de bir tek güncellemeyle çizilir (her jetonda tüm liste yeniden çizilmez)
      const flushText = () => {
        window.clearTimeout(textTimer.current);
        textTimer.current = undefined;
        const chunk = textBuf.current;
        if (!chunk) return;
        textBuf.current = '';
        patchMsg(textTarget.current.sessionId, textTarget.current.msgId, (m) => ({ ...m, text: m.text + chunk }));
      };
      if (ev.type === 'text') {
        textTarget.current = { sessionId, msgId };
        textBuf.current += ev.text;
        if (textTimer.current === undefined) textTimer.current = window.setTimeout(flushText, 30);
        return;
      }
      flushText(); // araç/onay/bitiş olayından önce bekleyen metin sırasıyla yazılır
      if (ev.type === 'tool') patchMsg(sessionId, msgId, (m) => ({ ...m, tools: [...(m.tools ?? []), { id: ev.id, name: ev.name, input: ev.input, status: 'running' }] }));
      else if (ev.type === 'tool_result') patchMsg(sessionId, msgId, (m) => ({ ...m, tools: (m.tools ?? []).map((c) => (c.id === ev.id ? { ...c, status: ev.ok ? 'ok' : 'error', result: ev.text } : c)) }));
      else if (ev.type === 'approval') {
        // Oturum izni verilmiş yıkıcı olmayan MCP aracı: kullanıcıya sorulmadan onaylanır, kartta "otomatik" yazar ve izin geri alınabilir
        const auto = (ev.tool === 'mcp' && !!ev.server && !!ev.mcpTool && !ev.destructive && !ev.tainted && sessionAllowHas(sessionId, ev.server, ev.mcpTool))
          || (EDIT_TOOLS.has(ev.tool) && !ev.risk && !ev.tainted && sessionAllowHas(sessionId, NOVA, ev.tool)); // gizli bilgi izi/risk varsa oturum izni geçmez
        if (auto && runRef.current) void api?.approve(runRef.current.runId, ev.id, true);
        else announce(t('aiLiveApproval').replace('{summary}', clipSummary(String(ev.summary ?? ''))), 'assertive');
        patchMsg(sessionId, msgId, (m) => ({ ...m, approvals: [...(m.approvals ?? []), { id: ev.id, tool: ev.tool, summary: ev.summary, preview: ev.preview, server: ev.server, mcpTool: ev.mcpTool, destructive: ev.destructive, risk: typeof ev.risk === 'string' ? ev.risk.slice(0, 20) : undefined, riskReasons: Array.isArray(ev.riskReasons) ? ev.riskReasons.slice(0, 6).map((x) => String(x).slice(0, 40)) : undefined, ...(ev.tool === 'edit_lines' || ev.tool === 'replace_in_file' ? { ops: sanitizeOps(ev.ops), total: Number.isInteger(ev.total) ? ev.total : undefined } : {}), ...(auto ? { decided: 'allow' as const, auto: true } : {}) }] }));
      }
      else if (ev.type === 'error') {
        flushText();
        const code = ev.error.includes('agent-stuck') ? 'aiErrStuck' : ev.error === 'stall' ? 'aiErrStall' : 'aiErrGeneric';
        patchMsg(sessionId, msgId, (m) => ({ ...m, streaming: false, error: code === 'aiErrGeneric' ? `${t('aiErrGeneric')} (${ev.error.slice(0, 160)})` : t(code) }));
        runRef.current = null;
        setBusy(false);
      } else if (ev.type === 'done') {
        announce(t('aiLiveDone'));
        if (runT0.current) { trackRun(Date.now() - runT0.current, ev.usage?.in ?? 0, ev.usage?.out ?? 0); runT0.current = 0; }
        if (Array.isArray(ev.changed)) setAgentTouched(ev.changed); // gezginde rozet (G65)
        patchMsg(sessionId, msgId, (m) => ({ ...m, streaming: false, usage: ev.usage && (ev.usage.in || ev.usage.out) ? ev.usage : undefined }));
        // Otomatik ad: ilk yanıttan sonra konu/dosya/dil bilgisiyle bir kez incelt (kullanıcı adı elle verdiyse dokunma; yerelde, veri gitmez)
        setSessions((all) => all.map((s) => {
          if (s.id !== sessionId) return s;
          let next = s;
          if (!s.titleLocked && (s.autoLevel ?? 0) < 2) next = { ...next, title: refineTitle(s, fileHintRef.current) || s.title, autoLevel: 2 };
          // Kategori ilk iletiden "genel" çıktıysa, yanıtın içeriğiyle yeniden dene (elle seçilmediyse)
          if (!s.categoryLocked && (!s.category || s.category === 'general')) {
            const u = s.messages.find((m) => m.role === 'user')?.text ?? '';
            const b = s.messages.find((m) => m.role === 'assistant' && m.text)?.text ?? '';
            next = { ...next, category: smartCategory(`${u}\n${b.slice(0, 600)}`) };
          }
          return next;
        }));
        runRef.current = null;
        setBusy(false);
        // Akıllı başlık + takip önerileri: yerel modelle ek istek (kapatılabilir); hata olursa kural tabanlı ad kalır
        const sess = sessionsRef.current.find((x) => x.id === sessionId);
        const answer = sess?.messages.find((x) => x.id === msgId)?.text ?? '';
        const first = sess?.messages.find((x) => x.role === 'user')?.text ?? '';
        if (insightRef.current.on && api.insight && sess && answer.trim() && first.trim() && !ev.cancelled) {
          const model = sess.mode === 'agent' ? modelsRef.current.agent : modelsRef.current.ask;
          void api.insight({ user: first, answer, lang: insightRef.current.lang, model }).then((r) => {
            if (!r.success) return;
            setSessions((all) => all.map((s) => {
              if (s.id !== sessionId) return s;
              const title = r.title && !s.titleLocked ? { title: r.title, autoLevel: 2 as const } : {};
              return { ...s, ...title, messages: s.messages.map((m) => (m.id === msgId && r.followups?.length ? { ...m, followups: r.followups } : m)) };
            }));
          }).catch(() => { /* kural tabanlı ad yeterli */ });
        }
      }
    });
  }, [api, patchMsg]);

  const sendRef = useRef<((raw: string) => Promise<void>) | null>(null);
  const dictation = useDictation({
    // Dil arayüz dilidir (kısa konuşmalarda otomatik algılama şaşabildiği için sabit); model ve adres sabit, ayar yok
    lang: values.aiDictationLang === 'auto' ? 'auto' : getUiLang(),
    model: values.aiDictationModel ? String(values.aiDictationModel) : undefined,
    onText: (text) => {
      // Dikteden sonra otomatik gönder (ayar): metin hemen gönderilir; kapalıyken kutuya yazılır
      if (values.aiDictationAutoSend === true && !busy) void sendRef.current?.((input ? input + ' ' : '') + text);
      else setInput((v) => (v ? v + ' ' : '') + text);
    },
    onError: (code) => {
      setSessions((all) => all.map((s) => (s.id !== session.id ? s : { ...s, messages: [...s.messages, { id: uid(), role: 'assistant', text: '', error: code === 'mic' ? t('aiMicDenied') : code === 'no-whisper' ? t('aiVoiceNeedsKey') : t('aiErrGeneric') }] })));
    }
  });

  // Sohbet ve Ajan iki AYRI daldır: her birinin kendi sohbet listesi, kendi etkin sohbeti ve kendi taslağı vardır. Mod değiştirmek bir sohbeti
  // öbür moda çevirmez ve aynı sohbet üzerinden devam etmez: o modun en son bakılan sohbetine (yoksa en yeni dolu sohbetine, o da yoksa boş yeni sohbete) geçilir.
  const drafts = useRef<{ ask: string; agent: string }>({ ask: '', agent: '' });
  const lastActive = useRef<{ ask?: string; agent?: string }>({});
  useEffect(() => { if (session) lastActive.current[session.mode] = session.id; }, [session?.id, session?.mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const switchMode = (m: 'ask' | 'agent') => {
    if (m === mode || busy || !session) return;
    drafts.current[mode] = input;
    setImages([]);
    setRenameId(null);
    const remembered = sessions.find((s) => s.id === lastActive.current[m] && s.mode === m);
    const recent = [...sessions].filter((s) => s.mode === m && s.messages.length > 0).sort((a, b) => b.updatedAt - a.updatedAt)[0];
    const target = remembered ?? recent;
    if (target) setActiveId(target.id);
    else { const s = newSession(m); setSessions((all) => [s, ...all]); setActiveId(s.id); }
    setInput(drafts.current[m]);
    stick.current = true;
    setAtBottom(true);
  };

  // Klasör kapandıysa (veya hiç açılmadıysa) ajan sohbetindeyken Sohbet'e dön; ajan sohbetleri silinmez
  useEffect(() => {
    if (!hasWorkspace && mode === 'agent' && !busy) switchMode('ask');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasWorkspace, mode, busy]);

  // İletiyi düzenle ve oradan yeniden üret (G41): eski hâl ayrı sohbet olarak kalır, etkin sohbet o iletinin öncesine kısalır
  const editMessage = (msgId: string) => {
    if (busy) return;
    const r = editFromMessage(session, msgId, t('aiBranchOld'));
    if (!r) return;
    setSessions((all) => all.flatMap((s) => (s.id === session.id ? [r.current, r.branch] : [s])));
    setInput(r.text); setImages([]);
    taRef.current?.focus();
    announce(t('aiEditedFrom').replace('{title}', r.branch.title));
  };
  // Dal oluştur (G40): iletiye kadar olan sohbet yeni bir dala kopyalanır ve dal açılır; asıl sohbet olduğu gibi kalır
  const branchHere = (msgId: string) => {
    if (busy) return;
    const b = branchAt(session, msgId, t('aiBranchName'));
    if (!b) return;
    setSessions((all) => [b, ...all]);
    setActiveId(b.id);
    announce(t('aiBranchMade').replace('{title}', b.title));
  };
  const startNew = () => {
    // Etkin sohbet zaten boşsa yenisini açma: boş sohbet birikmez
    if (!session.messages.length) { setInput(''); setImages([]); taRef.current?.focus(); return; }
    const s = newSession(mode);
    setSessions((all) => [s, ...all]);
    setActiveId(s.id);
    setInput('');
    setImages([]);
  };

  // Ajanlar penceresi üst çubuğundaki Sohbet/Ajan anahtarı: kip dışarıdan seçilir, güncel kip ve meşgul durumu geri bildirilir
  const switchModeRef = useRef(switchMode); switchModeRef.current = switchMode;
  useEffect(() => {
    const onMode = (e: Event) => { const m = (e as CustomEvent<string>).detail; if (m === 'ask' || m === 'agent') switchModeRef.current(m); };
    window.addEventListener('nova:ai-mode', onMode);
    return () => window.removeEventListener('nova:ai-mode', onMode);
  }, []);
  useEffect(() => { window.dispatchEvent(new CustomEvent('nova:ai-mode-state', { detail: { mode, busy } })); }, [mode, busy]);
  // Ajan penceresi karşılaması: etkin sohbet boşken son sohbetler öne çıkar
  const emptyNow = !session?.messages.length;
  useEffect(() => { window.dispatchEvent(new CustomEvent('nova:ai-session-state', { detail: { empty: emptyNow } })); }, [emptyNow]);
  // Ajan penceresi (sol gezinme) yeni oturum açar veya var olanı seçer
  const startNewRef = useRef(startNew); startNewRef.current = startNew;
  useEffect(() => {
    const onNew = () => startNewRef.current();
    const onOpen = (e: Event) => { const id = (e as CustomEvent<string>).detail; if (typeof id === 'string' && sessionsRef.current.some((x) => x.id === id)) { setActiveId(id); stick.current = true; } };
    window.addEventListener('nova:ai-new', onNew); window.addEventListener('nova:ai-open', onOpen);
    return () => { window.removeEventListener('nova:ai-new', onNew); window.removeEventListener('nova:ai-open', onOpen); };
  }, []);
  // Ajan penceresi otomasyonları: yeni bir ajan sohbeti açıp istemi gönderir (onay/otonomi kuralları aynen geçerli; ek yetki yok)
  const pendingSend = useRef<string | null>(null);
  const [sendTick, setSendTick] = useState(0);
  useEffect(() => {
    const h = (e: Event) => {
      const text = (e as CustomEvent<string>).detail;
      if (typeof text !== 'string' || !text.trim() || text.length > 4000) return;
      pendingSend.current = text;
      if (hasWorkspace) switchModeRef.current('agent');
      startNewRef.current();
      setSendTick((n) => n + 1);
    };
    window.addEventListener('nova:ai-send', h);
    return () => window.removeEventListener('nova:ai-send', h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasWorkspace]);
  useEffect(() => {
    const text = pendingSend.current;
    if (!text || busy || !session || session.messages.length > 0 || (hasWorkspace && mode !== 'agent')) return;
    pendingSend.current = null;
    void sendRef.current?.(text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sendTick, activeId, mode, busy, session?.messages.length]);

  const deleteById = (id: string) => {
    // Yanıtı akan sohbet silinecekse önce durdurulur (takılı/yavaş yanıt silmeyi engellemesin)
    if (runRef.current?.sessionId === id) { void api?.cancel(runRef.current.runId); runRef.current = null; setBusy(false); }
    sessionAllowClear(id); // silinen sohbetin oturum izinleri bellekte kalmasın
    const m = sessions.find((s) => s.id === id)?.mode ?? mode;
    const rest = sessions.filter((s) => s.id !== id);
    const sameMode = rest.filter((s) => s.mode === m).sort((a, b) => b.updatedAt - a.updatedAt);
    if (!sameMode.length) { const s = newSession(m); setSessions([s, ...rest]); if (id === session.id) setActiveId(s.id); return; }
    setSessions(rest);
    if (id === session.id) setActiveId(sameMode[0].id);
  };
  const deleteSession = () => deleteById(session.id);

  // Ad: boş bırakılırsa otomatik adlandırma geri döner; dolu ise kilitlenir (otomatik ad bir daha dokunmaz)
  const renameSession = (id: string, title: string) => {
    setRenameId(null);
    setSessions((all) => all.map((s) => {
      if (s.id !== id) return s;
      if (title && title === s.title) return s; // ada dokunulmadıysa otomatik adlandırma kilitlenmez
      if (title) return { ...s, title, titleLocked: true };
      const first = s.messages.find((m) => m.role === 'user')?.text ?? '';
      return { ...s, title: first ? smartTitle(first, fileHintRef.current) || titleFrom(first) : '', titleLocked: false, autoLevel: first ? 1 : 0 };
    }));
  };
  // Kategori: elle seçilince kilitlenir; null = otomatik (konudan yeniden hesaplanır)
  const setCategory = (id: string, cat: CategoryId | null) => {
    setSessions((all) => all.map((s) => {
      if (s.id !== id) return s;
      if (cat) return { ...s, category: cat, categoryLocked: true };
      const u = s.messages.find((m) => m.role === 'user')?.text ?? '';
      const b = s.messages.find((m) => m.role === 'assistant' && m.text)?.text ?? '';
      return { ...s, categoryLocked: false, category: smartCategory(`${u}\n${b.slice(0, 600)}`) };
    }));
  };
  const pinSession = (id: string) => setSessions((all) => all.map((s) => (s.id === id ? { ...s, pinned: !s.pinned } : s)));
  const clearUnpinned = () => {
    const runningId = runRef.current?.sessionId;
    setSessions((all) => all.filter((s) => s.mode !== mode || s.pinned || s.id === session.id || s.id === runningId)); // yalnız bu modun sohbetleri; akan yanıt korunur
  };
  const downloadText = (name: string, text: string, mime: string) => {
    const url = URL.createObjectURL(new Blob([text], { type: mime }));
    const a = document.createElement('a'); a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const exportSessionJson = (id: string) => {
    const s = sessions.find((x) => x.id === id);
    if (!s) return;
    const slug = (s.title || 'chat').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'chat';
    downloadText(`${slug}.json`, exportJson(s), 'application/json;charset=utf-8');
  };
  // İçe aktarma (G43): yalnız kullanıcının seçtiği yerel dosya, doğrulanır, yeni sohbet olarak eklenir
  const importSession = (file: File) => {
    if (file.size > MAX_IMPORT_BYTES) { announce(t('aiImportBad')); return; }
    void file.text().then((raw) => {
      const r = parseImport(raw);
      if (!r.ok) { announce(t('aiImportBad')); return; }
      const imp = { ...r.session, mode }; // görünür olsun diye etkin kipe alınır
      setSessions((all) => [imp, ...all]);
      setActiveId(imp.id);
      announce(t('aiImportOk').replace('{n}', String(r.session.messages.length)));
    }).catch(() => announce(t('aiImportBad')));
  };
  const exportSession = (id: string) => {
    const s = sessions.find((x) => x.id === id);
    if (!s) return;
    const md = sessionToMarkdown(s, t('aiYou'), 'Nova');
    const url = URL.createObjectURL(new Blob([md], { type: 'text/markdown;charset=utf-8' }));
    const a = document.createElement('a');
    const slug = (s.title || 'chat').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'chat';
    a.href = url;
    a.download = `${slug}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const buildContext = (): string => {
    if (!(isAgent ? values.aiAgentIncludeContext : values.aiIncludeContext) || !activeFile) return '';
    return buildContextBlock(activeFile, getSelectedText()); // gizli dosya (.env, anahtar...) hiç eklenmez
  };

  // "@" bağlam anmaları: @diff, @errors, @selection ve @klasör/ — içerik yerelde toplanır, sır maskelenir, kısaltılır; yalnız yerel modele gider
  const gatherCtx = async (raw: string): Promise<string> => {
    const parts: string[] = [];
    for (const id of findCtxMentions(raw)) {
      let body = '';
      if (id === 'diff' && rootPath) { const r = await window.electronAPI?.gitDiffText?.(rootPath).catch(() => null); body = r && r.success ? r.text : ''; }
      else if (id === 'errors') body = problemsText(getProblems().items, rootPath ?? undefined);
      else if (id === 'selection') body = getSelectedText();
      else if (id === 'refs') body = await gatherRefs(getSelectedText(), getWordAtCursor()); // G19: tanım, içe aktaranlar, kullanımlar (metin tabanlı)
      else if (id === 'code') { // G18: yerel anlamsal dizinde en benzer kod parçaları (iletinin kendisi sorgu); gömme yalnız yerel Ollama
        const q = raw.replace(/(^|\s)@\w+/g, ' ').trim();
        const r = q ? await window.electronAPI?.ai?.semSearch?.(q, { refresh: (() => { try { return localStorage.getItem('nova.semAuto') === '1'; } catch { return false; } })() }).catch(() => null) : null;
        body = r && r.success ? r.hits.map((h) => `# ${h.file}:${h.startLine}-${h.endLine}\n${h.text}`).join('\n\n') : '';
      }
      else if (id === 'library') { // G25: kullanıcının yerel referans kitaplığında ara (iletinin kendisi sorgu); yalnız yerel dosyalar
        const q = raw.replace(/(^|\s)@\w+/g, ' ').trim();
        const r = q ? await window.electronAPI?.ai?.librarySearch?.(q).catch(() => null) : null;
        body = r && r.success ? r.hits.map((h) => `# ${h.file}\n${h.text}`).join('\n\n') : '';
      }
      const blk = formatCtxBlock(id, body);
      if (blk) parts.push(blk);
    }
    const folders = findMentions(raw, pickItems).folders;
    if (folders.length) {
      const all = pickItems.filter((i) => i.kind === 'file' && !i.label.endsWith('/')).map((i) => i.label);
      for (const d of folders.slice(0, 3)) { const blk = formatCtxBlock(`folder ${d}`, folderListing(d, all)); if (blk) parts.push(blk); }
    }
    return parts.length ? parts.join('\n') + '\n' : '';
  };

  // Başka bileşenlerden (Test sekmesi "Yapay zekâ ile düzelt") gelen istek: gerekirse kipe geçilir, sonra gönderilir
  const [askTick, setAskTick] = useState(0);
  useEffect(() => { const h = () => setAskTick((n) => n + 1); window.addEventListener('nova:ai-ask', h); return () => window.removeEventListener('nova:ai-ask', h); }, []);
  useEffect(() => {
    const ask = peekAsk();
    if (!ask || busy || !api || !session) return;
    const want = ask.mode === 'agent' && !hasWorkspace ? 'ask' : ask.mode;
    if (mode !== want) { switchMode(want); return; }
    consumeAsk(ask.id);
    void sendRef.current?.(ask.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [askTick, mode, busy, session?.id]);

  const send = async (raw: string, pv?: Record<string, string>) => {
    let text = raw.trim();
    let planRun = false; // /plan: yalnız plan istenir, yanıt adım onayıyla gösterilir
    if ((!text && !images.length) || busy || !api) return;

    const slash = /^\/([\w-]+)\s*(.*)$/s.exec(text);
    if (slash) {
      const [, name, rest] = slash;
      if (name === 'new') { startNew(); return; }
      if (name === 'plan' && mode === 'agent' && rest.trim()) { text = planPrompt(rest.trim()); planRun = true; }
      else if (name === 'tests' && mode === 'agent') { text = testGenPrompt(activeFile?.name || '', activeFile && !isSecretFileName(activeFile) ? getSelectedText() : '', rest.trim().slice(0, 200)); }
      else if (name === 'test') { setInput(''); window.dispatchEvent(new Event('nova:run-tests')); return; }
      else if (name === 'ctx' || name === 'ctx-save' || name === 'ctx-del') { // bağlam setleri (G24): yalnız bu cihazda
        const sets = loadSets(); const nm = rest.trim();
        if (name === 'ctx-save') {
          const lastUser = [...session.messages].reverse().find((m) => m.role === 'user' && m.text.trim() && m.text !== '🖼')?.text ?? '';
          const r = saveSet(sets, nm, lastUser, Date.now());
          if (r.ok) { storeSets(r.sets); announce(t('aiCtxSetSaved').replace('{name}', slugName(nm).slice(0, 30))); setInput(''); } else announce(t('aiCtxSetBad'));
        } else if (name === 'ctx-del') {
          const f = findSet(sets, nm);
          if (f) { storeSets(removeSet(sets, nm)); announce(t('aiCtxSetDeleted').replace('{name}', f.name)); setInput(''); } else announce(t('aiCtxSetMissing').replace('{name}', nm.slice(0, 30)));
        } else if (!nm) { announce(sets.length ? t('aiCtxSetList').replace('{names}', sets.map((s) => s.name).join(', ')) : t('aiCtxSetNone')); setInput(''); }
        else {
          const f = findSet(sets, nm);
          if (f) { setInput(f.text); taRef.current?.focus(); announce(t('aiCtxSetLoaded').replace('{name}', f.name)); } else announce(t('aiCtxSetMissing').replace('{name}', nm.slice(0, 30)));
        }
        return;
      }
      else if (isTaskId(name)) { // hazır ajan görev şablonu (G6): klasör şart, ajan kipinde gider (onay/izin kuralları aynen)
        if (!hasWorkspace) return;
        setInput('');
        askAssistant(buildTaskPrompt(name, rest, activeFile && !isSecretFileName(activeFile) ? activeFile.name : ''), 'agent');
        return;
      }
      if (name === 'agent' && !hasWorkspace) return; // ajan klasör açılmadan etkinleşmez
      if (name === 'ask' || name === 'agent') { switchMode(name); setInput(rest); return; }
      const c = allCustom.find((x) => x.name === name);
      // {{selection}} gizli dosyada (.env, anahtar...) boş bırakılır: seçim modele gitmez (buildContext ile aynı kural)
      if (c) {
        const ps = pv ? [] : extractParams(c.template);
        if (ps.length) { setParamAsk({ raw, name, params: ps }); return; } // {{ad:varsayılan}} alanları: önce değerler sorulur
        text = expandTemplate(c.template, { args: rest, params: pv, selection: activeFile && !isSecretFileName(activeFile) ? getSelectedText() : '', file: activeFile && !isSecretFileName(activeFile) ? activeFile.name : '' });
      }
    }
    const fail = (msg: string) => setSessions((all) => all.map((s) => (s.id !== session.id ? s : { ...s, messages: [...s.messages, { id: uid(), role: 'assistant', text: '', error: msg }] })));
    if (mode === 'agent' && !hasWorkspace) return fail(t('aiAgentNeedsFolder'));

    const userMsg: ChatMsg = { id: uid(), role: 'user', text: raw.trim() || '🖼', imageCount: images.length || undefined };
    const runId = uid();
    const botMsg: ChatMsg = { id: uid(), role: 'assistant', text: '', streaming: true, runId, ...(planRun ? { plan: true } : {}) };
    const history = [...session.messages, userMsg];
    runRef.current = { runId, sessionId: session.id, msgId: botMsg.id };
    stick.current = true;
    setSessions((all) => all.map((s) => (s.id !== session.id ? s : { ...s, ...(s.title || s.titleLocked ? {} : { title: smartTitle(userMsg.text, fileHintRef.current) || titleFrom(userMsg.text), autoLevel: 1 as const }), ...(!s.categoryLocked && !s.category ? { category: smartCategory(userMsg.text) } : {}), updatedAt: Date.now(), messages: [...history, botMsg] })));
    const sent = images;
    setInput('');
    setImages([]);
    setBusy(true);
    setRunStart(Date.now());
    runT0.current = Date.now();

    const trimmed = trimHistory(history.filter((m) => m.text), Number(values.aiCtxBudget) || 0);
    if (trimmed.dropped) announce(t('aiCtxTrimmed').replace('{n}', String(trimmed.dropped)));
    // Uzun sohbet özeti (G23, isteğe bağlı): atılan eski iletiler yerel modelle özetlenir; başarısızsa düz kırpma sürer
    let sumUsed = null as AiSession['summary'] | null;
    if (values.aiCtxSummary && trimmed.dropped) {
      const droppedMsgs = history.filter((m) => m.text).slice(0, trimmed.dropped);
      const plan = planSummary(session.summary, droppedMsgs);
      sumUsed = plan.prev;
      if (!plan.reuse) {
        announce(t('aiSumBusy'));
        const ns = await summarize(plan.fresh, plan.prev);
        if (ns) { sumUsed = ns; setSessions((all) => all.map((s) => (s.id === session.id ? { ...s, summary: ns } : s))); }
      }
    }
    const extraCtx = await gatherCtx(raw);
    const messages = withSummary(trimmed.messages.map((m, i, arr) => {
      const last = i === arr.length - 1;
      return {
        role: m.role,
        text: last ? buildContext() + extraCtx + mentionHint(raw, pickItems) + text : stripThink(m.text), // eski düşünme izleri bağlamı şişirmesin
        ...(last && sent.length ? { images: sent.map(({ mediaType, data }) => ({ mediaType, data })) } : {})
      };
    }), sumUsed, t('aiSumLabel'));

    const res = await api.run({
      runId, provider: 'ollama', model,
      label: isAgent ? String(session.title || '').slice(0, 60) : undefined,
      delegateMax: isAgent ? (() => { try { const n = Number(localStorage.getItem('nova.agentDelegate')); return n >= 1 && n <= 4 ? Math.round(n) : 0; } catch { return 0; } })() : 0,
      noNetStrict: isAgent && (() => { try { return localStorage.getItem('nova.agentNoNetStrict') === '1'; } catch { return false; } })(),
      noNet: isAgent && (() => { try { return localStorage.getItem('nova.agentNoNet') === '1'; } catch { return false; } })(),
      worktree: isAgent && (() => { try { return localStorage.getItem('nova.agentWorktree') === '1'; } catch { return false; } })(),
      thinking: thinkingLevel,
      maxTokens: maxTokensNow,
      persona: {
        style: String(values.aiPersonaStyle || 'balanced'), tone: String(values.aiPersonaTone || 'friendly'),
        level: String(values.aiPersonaLevel || 'intermediate'), profile: String(values.aiPersonaProfile || '').slice(0, 300),
        langNote: pickLangNote(String(values.aiPersonaLangNotes || ''), activeFile?.language, activeFile?.name) || undefined
      },
      instructions: [String((isAgent ? values.aiAgentInstructions : values.aiAskInstructions) || '').slice(0, 600)].filter(Boolean).join('\n\n') || undefined,
      mode, lang: getUiLang(),
      autoApproveEdits: isAgent && autonomy !== 'ask',
      autoSafeCommands: isAgent && autonomy === 'auto',
      autonomy: isAgent ? autonomy : undefined,
      maxSteps: isAgent ? maxStepsNow : undefined,
      profile: isAgent ? { mode: (['readonly', 'folder', 'tests'].includes(String(values.aiAgentProfile)) ? String(values.aiAgentProfile) : 'full') as 'full' | 'readonly' | 'folder' | 'tests', dir: String(values.aiAgentProfileDir || '').slice(0, 200) } : undefined,
      maxRepeat: isAgent ? Number(values.aiAgentMaxRepeat) || 3 : undefined,
      stepMode: isAgent && values.aiAgentStepMode === true,
      verify: isAgent && values.aiAgentVerify === true,
      allowCommands: values.aiAllowCommands !== false,
      useProject: true,
      messages
    }).catch(() => ({ success: false }));
    if (!res.success && runRef.current?.runId === runId) {
      window.setTimeout(() => { if (runRef.current?.runId === runId) { runRef.current = null; setBusy(false); patchMsg(session.id, botMsg.id, (m) => ({ ...m, streaming: false })); } }, 300);
    }
  };

  sendRef.current = send;
  const stop = () => { if (runRef.current) void api?.cancel(runRef.current.runId); };

  const [grantTick, setGrantTick] = useState(0);
  const decideSession = (msgId: string, a: { id: string; tool?: string; server?: string; mcpTool?: string }) => {
    if (a.server && a.mcpTool) sessionAllowAdd(session.id, a.server, a.mcpTool);
    else if (EDIT_TOOLS.has(a.tool ?? '')) { sessionAllowAdd(session.id, NOVA, a.tool as string); setGrantTick((n) => n + 1); }
    decide(msgId, a.id, true);
  };
  const revokeSession = (msgId: string, a: { id: string; tool?: string; server?: string; mcpTool?: string }) => {
    if (a.server && a.mcpTool) sessionAllowRemove(session.id, a.server, a.mcpTool);
    else if (EDIT_TOOLS.has(a.tool ?? '')) { sessionAllowRemove(session.id, NOVA, a.tool as string); setGrantTick((n) => n + 1); }
    patchMsg(session.id, msgId, (m) => ({ ...m, approvals: (m.approvals ?? []).map((x) => (x.id === a.id ? { ...x, auto: false } : x)) }));
  };
  // allow: hepsi / reddet / satır satır kabulde seçilen sıra numaraları (ana süreç yalnız onları yazar)
  const touched = useAgentTouched();
  const [denyFor, setDenyFor] = useState<string | null>(null);
  const [denyText, setDenyText] = useState('');
  const decide = (msgId: string, approvalId: string, allow: boolean | number[], reason?: string) => {
    if (!runRef.current) return;
    setDenyFor(null); setDenyText('');
    trackApproval(Array.isArray(allow) ? allow.length > 0 : !!allow);
    void api?.approve(runRef.current.runId, approvalId, allow, reason);
    patchMsg(session.id, msgId, (m) => ({ ...m, approvals: (m.approvals ?? []).map((a) => (a.id === approvalId ? { ...a, decided: allow ? 'allow' : 'deny', ops: undefined, ...(Array.isArray(allow) ? { picked: allow.length } : {}) } : a)) }));
  };

  const addFiles = async (files: FileList | File[]) => {
    const out: Image[] = [];
    for (const f of Array.from(files).slice(0, 4 - images.length)) {
      const img = await fileToImage(f);
      if (img) out.push({ ...img, id: uid(), url: `data:${img.mediaType};base64,${img.data}` });
    }
    if (out.length) setImages((prev) => [...prev, ...out].slice(0, 4));
  };

  const quick = (prompt: string) => void send(prompt);
  // "/" komut ve "@" dosya/araç seçici (klavye: ↑↓ Enter/Tab Esc)
  const [caret, setCaret] = useState(0);
  const [pickIdx, setPickIdx] = useState(0);
  const [pickOff, setPickOff] = useState<string | null>(null); // Esc ile kapatılan tetikleyici (başlangıç+sorgu)
  const trigger = useMemo(() => detectTrigger(input, caret), [input, caret]);
  const trigKey = trigger ? `${trigger.kind}:${trigger.start}:${trigger.query}` : null;
  const pickItems = useComposerItems({ custom: allCustom, hasWorkspace, rootPath: rootPath ?? undefined, wantFiles: trigger?.kind === 'at' });
  // Gruplu liste: "/" komutlar + MCP sunucusuna göre araçlar, "@" eklentiler (MCP) + dosyalar (composerPicker.buildPickGroups)
  const pickGroups = useMemo(() => {
    if (!trigger || trigKey === pickOff) return [];
    return buildPickGroups(pickItems, trigger);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger, trigKey, pickOff, pickItems]);
  const pickList = useMemo(() => flattenGroups(pickGroups), [pickGroups]);
  useEffect(() => { setPickIdx(0); }, [trigKey]);
  const pickOpen = pickList.length > 0 || (!!trigger && trigKey !== pickOff && trigger.kind === 'at' && trigger.query.length > 0);
  const choose = (it: PickItem) => {
    if (!trigger) return;
    const r = applyPick(input, trigger, it.insert);
    setInput(r.text); setCaret(r.caret);
    requestAnimationFrame(() => { const ta = taRef.current; if (ta) { ta.focus(); ta.setSelectionRange(r.caret, r.caret); } });
  };
  const onPickKey = (e: React.KeyboardEvent<HTMLTextAreaElement>): boolean => {
    if (!pickOpen || e.nativeEvent.isComposing) return false;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setPickOff(trigKey); return true; }
    if (!pickList.length) return false;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setPickIdx((i) => (i + (e.key === 'ArrowDown' ? 1 : -1) + pickList.length) % pickList.length); return true; }
    if ((e.key === 'Enter' && !e.shiftKey) || e.key === 'Tab') {
      const it = pickList[Math.min(pickIdx, pickList.length - 1)];
      if (e.key === 'Enter' && trigger?.kind === 'slash' && it.kind === 'command' && it.label === trigger.query) return false; // komut zaten tam yazılı: gönder
      e.preventDefault(); choose(it); return true;
    }
    return false;
  };

  if (!api) {
    return (
      <div className="flex flex-col h-full bg-nv-side p-4 text-[12px] text-zinc-400">
        <div className="flex items-center gap-2 mb-2 text-zinc-200"><Sparkles size={15} className="text-indigo-400" />{t('aiTitle')}</div>
        {t('aiDesktopOnly')}
      </div>
    );
  }

  const prefs = useChatPrefs();
  const canSend = (!!input.trim() || images.length > 0) && !busy;
  const icoBtn = 'size-7 rounded-md flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-nv-hover motion-press disabled:opacity-40';
  const banner = 'mx-3 mt-2 p-2.5 rounded-lg border text-[11.5px] leading-snug';
  const composerHint = !session?.messages.length ? t('aiPlaceholderIdea') : mode === 'agent' ? t('aiPlaceholderAgent') : t('aiPlaceholderAsk'); // yer tutucu + erişilebilir ad

  return (
    <div
      className={`@container flex flex-col h-full min-h-0 min-w-0 overflow-hidden text-zinc-300 ${llm ? 'ai-llm' : 'bg-nv-side'}`}
      onKeyDown={(e) => {
        const kd = keyDecision(e); const pend = kd && session ? firstPending(session.messages) : null;
        if (kd && pend) { e.preventDefault(); if (kd === 'deny') decide(pend.msgId, pend.approval.id, false); else if (canKeyAllow(pend.approval)) decide(pend.msgId, pend.approval.id, true); else announce(t('aiLiveNeedClick')); return; }
        if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'f' && session?.messages.length) { e.preventDefault(); setFindOpen(true); } }}
      {...(llm ? { 'data-w': prefs.width, 'data-fs': prefs.size, 'data-dn': prefs.density, 'data-bub': prefs.bubbles, style: accentStyle(prefs.accent) } : {})}
    >
      {/* Başlık: sohbet seçici + eylemler (sohbet görünümünde ortalanmış sütunda) */}
      {!(llm && !session?.messages.length) && <div className={`relative flex items-center gap-1 px-2 h-10 border-b shrink-0 ${llm ? 'ai-llm-head border-white/[0.06]' : isAgent ? 'border-indigo-500/30' : 'border-nv-border'}`}>
        <div className={`size-6 rounded-md bg-indigo-500 flex items-center justify-center shrink-0`}>{isAgent ? <Zap size={13} className="text-white" /> : <Sparkles size={13} className="text-white" />}</div>
        <ChatSessions
          sessions={modeSessions}
          current={session}
          activeId={session?.id}
          busy={busy}
          busyId={busy ? runRef.current?.sessionId : null}
          renameId={renameId}
          setRenameId={setRenameId}
          onSelect={(id, mid) => { setActiveId(id); if (mid) { stick.current = false; setGotoMsg(mid); } }}
          onRename={renameSession}
          onPin={pinSession}
          onDelete={deleteById}
          onExport={exportSession}
          onExportJson={exportSessionJson}
          onImport={importSession}
          onSetCategory={setCategory}
          onClearUnpinned={clearUnpinned}
        />
        <ChatBookmarks items={bookmarks} onGo={(id) => setGotoMsg(id)} className={icoBtn} />
        <button className={icoBtn} onClick={startNew} title={t('aiNewSession')} aria-label={t('aiNewSession')}><Plus size={15} /></button>
        <button className={icoBtn} onClick={() => setRenameId(session.id)} title={t('aiRename')} aria-label={t('aiRename')}><Pencil size={14} /></button>
        <button
          className={`${icoBtn} ${delArm ? 'text-rose-300! bg-rose-500/15!' : ''}`}
          onClick={() => {
            if (!delArm) { setDelArm(true); window.setTimeout(() => setDelArm(false), 3000); return; }
            setDelArm(false);
            deleteSession();
          }}
          disabled={!session?.messages.length}
          title={delArm ? t('aiClickAgainDelete') : t('aiDeleteSession')}
          aria-label={t('aiDeleteSession')}
        >{delArm ? <Check size={14} /> : <Trash2 size={14} />}</button>
        <PromptLibrary input={input} onUse={(s) => { setInput(s); taRef.current?.focus(); }} btnClass={icoBtn} hasWorkspace={hasWorkspace} />
        {llm && <ChatAppearance />}
        <button className={icoBtn} onClick={onOpenSettings} title={t('aiOpenSettings')} aria-label={t('aiOpenSettings')}><Cog size={15} /></button>
      </div>}

      {/* Mod seçici */}
      <div className={`px-3 py-2 shrink-0 ${llm ? 'hidden' : ''}`}>
        <div className="ai-seg grid grid-cols-2 gap-0.5 p-0.5 rounded-lg bg-nv-input/60" role="tablist" data-mode={mode}>
          {(['ask', 'agent'] as const).map((m) => (
            <button
              key={m} role="tab" aria-selected={mode === m} aria-disabled={m === 'agent' && !hasWorkspace} onClick={() => switchMode(m)}
              disabled={(busy && mode !== m) || (m === 'agent' && !hasWorkspace)}
              title={m === 'agent' && !hasWorkspace ? t('aiAgentNeedsFolder') : undefined}
              className={`ai-seg-btn h-6 rounded-md text-[12px] flex items-center justify-center gap-1.5 motion-press disabled:opacity-50 disabled:cursor-not-allowed ${mode === m ? (m === 'agent' ? 'text-indigo-50' : 'text-zinc-50') : 'text-zinc-400 hover:text-zinc-200'}`}
            >
              {m === 'ask' ? <MessageSquare size={12} /> : m === 'agent' && !hasWorkspace ? <Lock size={11} /> : <Zap size={12} />}{m === 'ask' ? t('aiModeAsk') : t('aiModeAgent')}
              {modeCount(m) > 0 && <span className="text-[10px] px-1 rounded-full bg-white/10 text-zinc-400">{modeCount(m)}</span>}
            </button>
          ))}
        </div>
      </div>

      {session?.summary && <SummaryCard summary={session.summary} onChange={(text) => setSessions((all) => all.map((s) => (s.id === session.id && s.summary ? { ...s, summary: { ...s.summary, text, edited: true } } : s)))} onClear={() => setSessions((all) => all.map((s) => (s.id === session.id ? { ...s, summary: undefined } : s)))} />}
      {session && hasWorkspace && !busy && hasFailureSignal(session.messages) && <LessonCard key={session.id} messages={session.messages} />}
      {session && <BranchBar items={relatedBranches(sessions, session)} activeId={session.id} onPick={(id) => { if (!busy) setActiveId(id); }} />}

      {/* Uyarılar */}
      {ollama && (!ollama.running || ollama.models.length === 0) && (
        <div className={`${banner} border-amber-500/40 bg-amber-500/10 text-amber-100 flex items-center justify-between gap-2 shrink-0`}>
          <span className="min-w-0">{!ollama.running ? t('aiOllamaDown') : t('aiOllamaNoModels')}</span>
          <button className="h-6 px-2 rounded bg-amber-500/20 hover:bg-amber-500/30 shrink-0" onClick={() => setOllamaTick((n) => n + 1)}>{t('aiRecheck')}</button>
        </div>
      )}
      {ollama?.running && ollama.models.length > 0 && !ollama.models.some((m) => m === model || (!model.includes(':') && m.split(':')[0] === model)) && (
        <div className={`${banner} border-amber-500/40 bg-amber-500/10 text-amber-100 shrink-0`}>{t('aiOllamaModelMissing').split('{m}').join(model)}</div>
      )}
      {isAgent && !hasWorkspace && (
        <p className="mx-3 mt-2 text-[11px] text-amber-300/90 leading-snug shrink-0">{t('aiAgentNeedsFolder')}</p>
      )}

      {findOpen && <ChatFind rootRef={scrollRef} dep={session?.messages} onClose={() => { setFindOpen(false); taRef.current?.focus(); }} />}

      {/* İletiler */}
      <div className="relative flex-1 min-h-0">
      <div ref={scrollRef} onScroll={onScroll} className="ai-scroll absolute inset-0 overflow-y-auto overflow-x-hidden px-3 py-2 space-y-4 text-[12.5px]">
        {!session?.messages.length && (
          <div className="aw-herozone absolute inset-0 overflow-hidden flex flex-col items-center justify-end gap-6 px-3 pb-6 pointer-events-none">
            <AgentHeroDiagram />
            <h2 className="text-[20px] font-semibold text-zinc-300 text-center">{llm ? (ghName ? t('agentWinCookName').replace('{n}', ghName) : t('agentWinCook')) : t('aiEmptyTitle')}</h2>
          </div>
        )}
        {session?.messages.map((m, mi, allMsgs) =>
          m.role === 'user' ? (
            <div key={m.id} data-msg-id={m.id} className="ai-msg group/msg relative flex justify-end items-start gap-1 min-w-0">
              <MarkBtn on={!!m.bookmark} onClick={() => toggleMark(m.id)} />
              <button type="button" data-edit-msg disabled={busy} onClick={() => editMessage(m.id)} title={t('aiEditMsg')} aria-label={t('aiEditMsg')} className="mt-1 w-5 h-4 rounded flex items-center justify-center text-zinc-500 hover:text-zinc-200 hover:bg-white/10 opacity-0 group-hover/msg:opacity-100 focus-visible:opacity-100 disabled:hidden"><Pencil size={11} /></button>
              <SaveAsTemplate text={m.text} hasWorkspace={hasWorkspace} btnClass="mt-1" />
              <CopyMsg text={stripThink(m.text)} className="mt-1" />
              <div className="ai-user-bubble max-w-[88%] rounded-2xl rounded-ee-md bg-nv-active text-zinc-50 px-3 py-2 leading-relaxed min-w-0">
                {m.imageCount ? <div className="flex items-center gap-1 text-[10px] opacity-80 mb-1"><ImagePlus size={11} />×{m.imageCount}</div> : null}
                <div className="whitespace-pre-wrap wrap-anywhere">{m.text}</div>
              </div>
            </div>
          ) : (
            <div key={m.id} data-msg-id={m.id} className="ai-msg ai-msg-bot group/msg flex gap-2 min-w-0">
              <div className="size-5 mt-0.5 rounded-md bg-indigo-500 flex items-center justify-center shrink-0"><Sparkles size={11} className="text-white" /></div>
              <div className="min-w-0 flex-1 text-zinc-200 leading-relaxed">
                {m.text ? <MessageText text={m.text} /> : m.streaming && !m.approvals?.some((a) => !a.decided) ? (
                  <span className="flex items-center gap-1.5 text-zinc-500"><Loader2 size={12} className="animate-spin" />{t('aiThinking')}</span>
                ) : null}
                {m.plan && m.text && !m.streaming && <PlanApproval text={m.text} busy={busy} followText={allMsgs.slice(mi + 1).filter((x) => x.role === 'assistant').map((x) => x.text).join('\n')} onApply={(p) => void send(p)} />}
                {m.tools && m.tools.length > 0 && <div className="mt-2 mb-1 space-y-1">{m.tools.map((c) => <ToolRow key={c.id} c={c} />)}</div>}
                {m.tools && m.tools.length > 0 && <AgentSummary tools={m.tools} rootPath={rootPath} onOpenFile={onOpenFile} />}
                {!busy && m.followups && m.followups.length > 0 && m.id === session?.messages[session.messages.length - 1]?.id && (
                  <div className="mt-2 flex flex-wrap gap-1.5" aria-label={t('aiFollowups')}>
                    {m.followups.map((f, i) => (
                      <button key={f} type="button" style={{ '--i': i } as React.CSSProperties} onClick={() => quick(f)} className="ai-chip ai-chip-wrap motion-rise" title={f}>{f}</button>
                    ))}
                  </div>
                )}
                {m.runId && !m.streaming && !!m.tools?.length && <ActionLog runId={m.runId} />}
                {m.runId && !m.streaming && !!m.tools?.length && <CheckpointBar runId={m.runId} />}
                {m.approvals?.map((a) => (
                  <div key={a.id} className="my-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5">
                    {a.risk && a.risk !== 'read' && <div data-risk={a.risk} className={`mb-1 text-[10.5px] font-semibold ${a.risk === 'write' ? 'text-zinc-300' : 'text-rose-300'}`}>{t(`aiRisk_${a.risk}` as TextKey)}{a.riskReasons?.length ? ` · ${a.riskReasons.join(', ')}` : ''}</div>}
                    <div className="flex items-center gap-1.5 text-[11.5px] text-amber-200 font-semibold min-w-0">{a.tool === 'trust' || a.tool === 'consent' ? <ShieldAlert size={13} className="shrink-0" /> : <ShieldCheck size={13} className="shrink-0" />}<span className="truncate">{t('aiApprovalTitle')}: {a.summary}</span></div>
                    <pre className="mt-1.5 max-h-32 overflow-auto rounded bg-black/25 p-1.5 text-[10.5px] text-zinc-300 font-mono whitespace-pre-wrap break-all">
                      {a.tool === 'replace_in_file' || a.tool === 'edit_lines'
                        ? a.preview.split('\n').map((ln, i) => <span key={i} className={ln.startsWith('+') ? 'block text-emerald-300' : ln.startsWith('-') ? 'block text-rose-300' : 'block'}>{ln || ' '}</span>)
                        : a.preview}
                    </pre>
                    {a.decided ? (
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-zinc-400">
                        <span>{a.decided === 'allow' ? (a.auto ? t('aiApprovedAuto') : a.picked !== undefined ? t('aipLinePartial').replace('{n}', String(a.picked)).replace('{total}', String(a.total ?? a.picked)) : t('aiApproved')) : t('aiDenied')}</span>
                        {a.auto && <button type="button" className="underline decoration-dotted hover:text-zinc-200" onClick={() => revokeSession(m.id, a)}>{t('aiRevokeSession')}</button>}
                      </div>
                    ) : (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <button className="min-h-6 px-3 rounded bg-emerald-600 hover:bg-emerald-500 text-white" aria-keyshortcuts={canKeyAllow(a) ? 'Alt+Y' : undefined} onClick={() => decide(m.id, a.id, true)}>{t('aiApprove')}</button>
                        {EDIT_TOOLS.has(a.tool) && !a.risk && (
                          <button className="min-h-6 px-3 rounded bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-100 text-start" onClick={() => decideSession(m.id, a)}>{t('aiApproveSessionEdit')}</button>
                        )}
                        {a.tool === 'mcp' && a.server && a.mcpTool && !a.destructive && (
                          <button className="min-h-6 px-3 rounded bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-100 text-start" title={t('aiApproveSessionTip')} onClick={() => decideSession(m.id, a)}>{t('aiApproveSession')}</button>
                        )}
                        <button className="min-h-6 px-3 rounded bg-zinc-700 hover:bg-zinc-600" aria-keyshortcuts="Alt+N" onClick={() => decide(m.id, a.id, false)}>{t('aiDeny')}</button>
                        {EDIT_TOOLS.has(a.tool) && <button className="min-h-6 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300" data-deny-why onClick={() => { setDenyFor(a.id); setDenyText(''); }}>{t('aiDenyWhy')}</button>}
                      </div>
                    )}
                    {!a.decided && denyFor === a.id && (
                      <form className="mt-1.5 flex gap-1.5" onSubmit={(e) => { e.preventDefault(); decide(m.id, a.id, false, denyText); }}>
                        <input autoFocus maxLength={300} value={denyText} onChange={(e) => setDenyText(e.target.value)} placeholder={t('aiDenyWhyPh')} aria-label={t('aiDenyWhyPh')} className="min-w-0 flex-1 rounded bg-black/30 px-2 py-1 text-[11px] text-zinc-200 outline-none" />
                        <button type="submit" className="min-h-6 px-3 rounded bg-zinc-700 hover:bg-zinc-600">{t('aiDenySend')}</button>
                      </form>
                    )}
                    {!a.decided && a.ops && (
                      <ApprovalLines ops={a.ops} onApply={(d) => decide(m.id, a.id, d)} />
                    )}
                  </div>
                ))}
                {m.error && <div className="mt-1 text-rose-300 wrap-break-word">{m.error}</div>}
                {(m.usage || (m.text && !m.streaming)) && (
                  <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-zinc-500">
                    {m.text && !m.streaming && <CopyMsg text={stripThink(m.text)} />}
                    {m.text && !m.streaming && <SpeakMsg text={m.text} />}
                    {m.text && !m.streaming && <MarkBtn on={!!m.bookmark} onClick={() => toggleMark(m.id)} />}
                    {m.text && !m.streaming && !busy && <button type="button" data-branch-msg onClick={() => branchHere(m.id)} title={t('aiBranchHere')} aria-label={t('aiBranchHere')} className="w-5 h-4 rounded flex items-center justify-center text-zinc-500 hover:text-zinc-200 hover:bg-white/10"><GitBranch size={11} /></button>}
                    {m.usage && <span>{t('aiUsage').replace('{in}', String(m.usage.in)).replace('{out}', String(m.usage.out))}</span>}
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </div>
      {!atBottom && (session?.messages.length ?? 0) > 0 && (
        <button
          type="button"
          onClick={toBottom}
          title={t('aiScrollDown')}
          aria-label={t('aiScrollDown')}
          className="absolute bottom-2 end-4 size-7 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-300 hover:text-white hover:bg-zinc-700 animate-fade-in"
        ><ArrowDown size={14} /></button>
      )}
      </div>

      {/* Ajan çalışma durumu */}
      {busy && isAgent && <AgentStatus msg={session?.messages[session.messages.length - 1]} startedAt={runStart} maxSteps={maxStepsNow} onStop={stop} />}

      {/* / ve @ önerileri */}
      {pickOpen && <ComposerPicker groups={pickGroups} index={Math.min(pickIdx, Math.max(pickList.length - 1, 0))} onPick={choose} onHover={setPickIdx} />}

      {paramAsk && <PromptParamForm command={paramAsk.name} params={paramAsk.params} onCancel={() => setParamAsk(null)} onSubmit={(v) => { const a = paramAsk; setParamAsk(null); void send(a.raw, v); }} />}

      {touched.length > 0 && (
        <div className="mx-3 mb-1 flex items-center gap-1 shrink-0" data-agent-touched>
          <button type="button" className="min-w-0 flex-1 truncate rounded bg-indigo-500/15 px-2 py-1 text-start text-[11px] text-indigo-200 hover:bg-indigo-500/25" onClick={() => { const p = nextAgentTouched(); if (p) onOpenFile?.(p); }}>{t('aiTouchedReview').replace('{n}', String(touched.length))}</button>
          <button type="button" className="icon-btn" aria-label={t('aiTouchedDismiss')} onClick={clearAgentTouched}><X size={12} /></button>
        </div>
      )}

      {/* Giriş alanı */}
      <div
        className="ai-composer px-3 pb-2 pt-1 shrink-0"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          const raw = e.dataTransfer.getData(NOVA_PATH_MIME);
          if (raw && !e.dataTransfer.files.length) {
            e.preventDefault();
            try { const d = JSON.parse(raw) as { path?: string; dir?: boolean }; const m = mentionFromDrop(String(d.path ?? ''), rootPath ?? undefined, !!d.dir, SECRET_PATH_RE); if (m) setInput((v) => appendMention(v, m)); } catch { /* bozuk veri yok sayılır */ }
            return;
          }
          if (e.dataTransfer.files.length) { e.preventDefault(); void addFiles(e.dataTransfer.files); } }}
      >
        {onPickFolder && onOpenRecent && !session?.messages.length && (
          <LocationPicker rootPath={rootPath} onPickFolder={onPickFolder} onOpenRecent={onOpenRecent} onOpenRemote={onOpenRemote} onOpenWsl={onOpenWsl} onOpenRepo={onOpenRepo} onConnectGithub={onConnectGithub} />
        )}
        {projInstr && (
          <div data-ai-project-instr title={t('aiProjInstrTip').replace('{n}', String(projInstr.max))} className="mb-1.5 text-[11px] text-zinc-500 truncate" dir="ltr">{projInstr.file ? <>{t('aiProjInstr').replace('{file}', projInstr.file)}{projInstr.truncated ? ` (${projInstr.max})` : ''}</> : null}{(projInstr.user || projInstr.folders) ? <span data-ai-memory-layers>{projInstr.file ? ' · ' : ''}{t('aiMemLayers').replace('{user}', projInstr.user ? String(projInstr.user.chars) : '0').replace('{n}', String(projInstr.folders ?? 0))}</span> : null}</div>
        )}
        {values.aiContextPreview !== false && activeFile && (
          <button
            type="button" key={`${activeFile.name}:${selLines}:${ctxOn}`}
            onClick={() => { if (ctxInfo.kind !== 'secret') setSetting(isAgent ? 'aiAgentIncludeContext' : 'aiIncludeContext', !ctxOn); }}
            title={ctxInfo.kind === 'secret' ? t('aiCtxSecretTip') : ctxOn ? t('aiCtxOn') : t('aiCtxOff')} aria-pressed={ctxOn && ctxInfo.kind !== 'secret'}
            aria-disabled={ctxInfo.kind === 'secret'}
            className={`ai-ctx-chip mb-1.5 ${ctxOn && ctxInfo.kind !== 'secret' ? '' : 'is-off'}`}
          >
            <FileCode size={11} className="shrink-0" />
            <span className="truncate">{activeFile.name}</span>
            <span className="ai-ctx-meta shrink-0">{ctxInfo.kind === 'secret' ? t('aiCtxSecret') : selLines > 0 ? t('aiCtxSel').split('{n}').join(String(selLines)) : ctxInfo.kind === 'truncated' ? t('aiCtxTrunc').split('{n}').join(formatChars(ctxInfo.chars)) : ctxInfo.kind === 'file' ? t('aiCtxSize').split('{n}').join(formatChars(ctxInfo.chars)) : t('aiCtxFile')}</span>
          </button>
        )}
        {isAgent && (() => { void grantTick; const gr = sessionAllowList(session.id); return gr.length ? (
          <div data-session-grants className="px-1 pb-1 flex flex-wrap items-center gap-1 text-[10.5px] text-zinc-400"><span>{t('aiGrantsTitle')}:</span>{gr.map((g) => (<button key={g.server + g.tool} type="button" title={t('aiGrantRevoke')} aria-label={`${t('aiGrantRevoke')}: ${g.tool}`} className="rounded bg-zinc-700/60 hover:bg-zinc-600 px-1.5 py-0.5 font-mono" onClick={() => { sessionAllowRemove(session.id, g.server, g.tool); setGrantTick((n) => n + 1); }}>{g.tool} ✕</button>))}</div>
        ) : null; })()}
        {!isAgent && !busy && selLines > 0 && ctxOn && (
          <ChipSlider className="pb-1.5" label={t('aiModeAsk')}>
            {(['aiSelExplain', 'aiSelBugs', 'aiSelSimplify', 'aiSelDoc'] as const).map((k, i) => (
              <button key={k} type="button" style={{ '--i': i } as React.CSSProperties} onClick={() => quick(t(k))} className="ai-chip motion-rise">{t(k)}</button>
            ))}
          </ChipSlider>
        )}
        {ctxMeter && <div data-ai-ctx-meter role="status" title={t('aiCtxMeterTip')} className={`px-1 pb-0.5 text-[10px] tabular-nums ${ctxMeter.level === 'ok' ? 'text-zinc-500' : 'text-amber-300'}`}>{t('aiCtxMeter').replace('{used}', compactCount(ctxMeter.used)).replace('{max}', compactCount(ctxMeter.max)).replace('{pct}', String(ctxMeter.pct))}{ctxMeter.level !== 'ok' && ` · ${t('aiCtxMeterWarn')}`}</div>}
        {usageTotal.n > 0 && <div data-ai-usage-total className="px-1 pb-1 text-[10px] text-zinc-500 tabular-nums">{t('aiUsageTotal').replace('{in}', compactCount(usageTotal.in)).replace('{out}', compactCount(usageTotal.out))}</div>}
        <div className={`relative rounded-xl border border-zinc-700/80 bg-nv-input/50 ${isAgent ? 'focus-within:border-indigo-500' : 'focus-within:border-indigo-500'}`}>
          {images.length > 0 && (
            <div className="flex gap-1.5 px-2 pt-2 flex-wrap">
              {images.map((im) => (
                <div key={im.id} className="relative">
                  <img src={im.url} alt="" className="size-10 object-cover rounded-md border border-zinc-700" />
                  <button className="absolute -top-1 -end-1 bg-zinc-900 rounded-full" onClick={() => setImages((p) => p.filter((x) => x.id !== im.id))} aria-label={t('aiRemove')}><X size={12} /></button>
                </div>
              ))}
            </div>
          )}
          <ContextChips input={input} rootPath={rootPath} hasWorkspace={hasWorkspace} activeFile={activeFile} onAdd={(next) => { setInput(next); taRef.current?.focus(); }} />
          <textarea
            ref={taRef}
            value={input}
            rows={1}
            onChange={(e) => { setInput(e.target.value); setCaret(e.target.selectionStart ?? e.target.value.length); }}
            onSelect={(e) => setCaret(e.currentTarget.selectionStart ?? 0)}
            onKeyDown={(e) => { if (onPickKey(e)) return; if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(input); } }}
            onPaste={(e) => { const f = Array.from(e.clipboardData.files); if (f.length) { e.preventDefault(); void addFiles(f); } }}
            placeholder={composerHint}
            aria-label={composerHint}
            className="w-full resize-none bg-transparent px-3 pt-2.5 pb-1 text-[12.5px] text-zinc-100 outline-none placeholder:text-zinc-500 min-h-9 max-h-42"
          />
          <div className="flex items-center gap-0.5 px-1.5 pb-1.5">
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp" multiple hidden onChange={(e) => { if (e.target.files) void addFiles(e.target.files); e.target.value = ''; }} />
            <button className={icoBtn} onClick={() => fileRef.current?.click()} title={t('aiAttach')} aria-label={t('aiAttach')}><ImagePlus size={15} /></button>
            <button
              className={`${icoBtn} ${dictation.state === 'recording' ? 'text-rose-400! animate-pulse' : ''}`}
              disabled={dictation.state === 'transcribing'}
              onClick={() => (dictation.state === 'recording' ? dictation.stop() : void dictation.start())}
              title={`${dictation.state === 'recording' ? t('aiMicStop') : t('aiMicStart')}${dictModel ? ' · ' + dictModel.replace(/^ggml-/, '').replace(/\.bin$/, '') : ''}`}
              aria-label={t('aiMicStart')}
            >
              {dictation.state === 'transcribing' ? <Loader2 size={15} className="animate-spin" /> : <Mic size={15} />}
            </button>
            <ThinkingMenu
              level={thinkingLevel}
              onLevel={(l) => setSetting(isAgent ? 'aiAgentThinking' : 'aiAskThinking', l)}
              maxTokens={maxTokensNow}
              onMaxTokens={(n) => setSetting(isAgent ? 'aiAgentMaxTokens' : 'aiMaxTokens', n)}
              agent={isAgent ? { autonomy, onAutonomy: (a) => setSetting('aiAgentAutonomy', a), maxSteps: maxStepsNow, onMaxSteps: (n) => setSetting('aiAgentMaxSteps', n) } : undefined}
              disabled={busy}
            />
            <ModelMenu
              mode={mode}
              model={model}
              onModel={(m) => setSetting(isAgent ? 'aiAgentModel' : 'aiAskModel', m)}
              ollama={ollama}
              whisper={whisper}
              dictModel={whisper.some((w) => w.id === dictModel) ? dictModel : whisper.find((w) => w.id === 'ggml-small.bin')?.id ?? whisper[0]?.id ?? ''}
              onDictModel={(m) => setSetting('aiDictationModel', m)}
              disabled={busy}
              onRefresh={() => setOllamaTick((n) => n + 1)}
            />
            {busy ? (
              <button className="size-7 rounded-lg bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center" onClick={stop} title={t('aiStop')} aria-label={t('aiStop')}><Square size={12} /></button>
            ) : (
              <button className={`size-7 rounded-lg text-white flex items-center justify-center disabled:opacity-40 motion-press ${isAgent ? 'bg-indigo-600 hover:bg-indigo-500 disabled:hover:bg-indigo-600' : 'bg-indigo-600 hover:bg-indigo-500 disabled:hover:bg-indigo-600'}`} disabled={!canSend} onClick={() => void send(input)} title={t('aiSend')} aria-label={t('aiSend')}><ArrowUp size={15} /></button>
            )}
          </div>
        </div>
        <p className="mt-1 text-[10px] leading-snug text-zinc-500">
          {t('aiPrivacyLocal')}
        </p>
      </div>
      {!session?.messages.length && <div className="flex-1 min-h-0" aria-hidden />}
    </div>
  );
};
