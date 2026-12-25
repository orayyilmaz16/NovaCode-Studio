import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { MAX_SPLIT, type AgentTerm } from '../services/agentTerminals';
import { Check, ChevronDown, Columns2, Ellipsis, Loader2, Maximize2, Minimize2, PanelBottom, PanelRight, Plus, RotateCw, ScrollText, Sparkles, SquareTerminal, GitBranch, Trash2, X, XCircle } from 'lucide-react';
import { t, getUiLang } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';
import '../i18n/uiTextAi';
import { PopupMenu, type MenuItem } from './Menu';
import type { PtyHandle } from './PtyView';
import { useSettingsGetter } from '../services/SettingsContext';
import { useDictation } from '../services/useDictation';
import { getRecentFolders } from '../services/recentFolders';
import { runCommandFor } from '../services/terminalBridge';
import { blockLabelKey, buildBlockMenu, buildRerunMenu, rerunLabelKey, buildTerminalMenu, cdCommand, recentCommands, selectionToCommand, type TermMenuDisabled, type TermMenuId } from '../services/terminalMenu';
import { rerunBlock, runBlockAction, toggleRecording } from '../services/terminalBlockOps';
import '../i18n/uiTextTerm'; // komut çıktısı menüsü metinleri
import '../i18n/uiTextShellInt'; // renkli HTML kopyası metinleri
import { DEFAULT_CHAT_MODEL, type AiSession, type ToolCard } from '../services/aiClient';
import { buildAskPayload, isFailure, recipientFor, type AskPayload } from '../services/terminalAsk';
import { askAssistant } from '../services/aiBridge';
import { TerminalAskDialog } from './TerminalAskDialog';

// Agent Window alt terminal çekmecesi (VS Code paneli gibi): Terminal ve Çıktı sekmeleri; çoklu oturum, yan yana bölme,
// kabuk profilleri (PowerShell, CMD, Git Bash, WSL…). Oturumlar yalnız bu bilgisayarda, çalışma klasöründe açılır; çıktı oturumu açan pencereye gider.

const PtyView = lazy(() => import('./PtyView'));

const hdrBtn = 'size-7 shrink-0 flex items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 hover:text-zinc-100 disabled:opacity-35 disabled:pointer-events-none motion-press';
const shellIcon = (id: string, size = 13, cls = '') => (id === 'gitbash' ? <GitBranch size={size} className={cls} /> : <SquareTerminal size={size} className={cls} />);

const stepTarget = (c: ToolCard) => {
  const v = c.input.command ?? c.input.path ?? c.input.query ?? c.input.uri ?? c.input.name ?? Object.values(c.input).find((x) => typeof x === 'string' && x);
  return String(v ?? '').replace(/\s+/g, ' ').slice(0, 160);
};

/** Çıktı sekmesi: ajanın araç çağrıları ve sonuçları (en yeni altta). */
function OutputView({ chats }: { chats: AiSession[] }) {
  const rows: { c: ToolCard; k: string }[] = [];
  for (const s of chats) for (const m of s.messages) for (const c of m.tools ?? []) rows.push({ c, k: `${s.id}-${c.id}` });
  const shown = rows.slice(-80);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [shown.length]);
  if (!shown.length) return <div className="px-4 py-3 text-[12px] text-zinc-500">{t('agentWinTermOutputNone')}</div>;
  return (
    <div className="px-3 py-2 font-mono text-[12px] leading-relaxed">
      {shown.map(({ c, k }) => (
        <div key={k} className="mb-2">
          <div className="flex items-center gap-2 min-w-0">
            {c.status === 'running' ? <Loader2 size={12} className="shrink-0 animate-spin text-indigo-300" /> : c.status === 'ok' ? <Check size={12} className="shrink-0 text-emerald-400" /> : <X size={12} className="shrink-0 text-rose-400" />}
            <span className="shrink-0 text-indigo-300">{c.name.startsWith('mcp__') ? c.name.split('__').slice(1).join(' › ') : c.name}</span>
            <span className="truncate min-w-0 text-zinc-300">{stepTarget(c)}</span>
          </div>
          {c.result && <pre className="ms-5 mt-0.5 max-h-32 overflow-auto whitespace-pre-wrap break-words text-zinc-500">{c.result.slice(0, 2000)}</pre>}
        </div>
      ))}
      <div ref={endRef} />
    </div>
  );
}

interface DockProps {
  root: string; term: AgentTerm; chats: AiSession[]; open: boolean; maxed: boolean; onMax: () => void; onClose: () => void;
  /** Terminal sağ yan sütunda mı (yana genişler) yoksa altta mı. */
  side?: boolean;
  onToggleSide?: () => void;
  /** Etkin editör dosyası (Etkin dosyayı çalıştır için); ayrı Agent Window'da yoktur. */
  runTarget?: { path: string; language?: string } | null;
}

const WHY: Record<TermMenuDisabled, 'agentWinTermNoFile' | 'agentWinTermNoSel' | 'agentWinTermNoMic' | 'agentWinTermNoTerm'> = {
  noFile: 'agentWinTermNoFile', noSelection: 'agentWinTermNoSel', noMic: 'agentWinTermNoMic', noTerminal: 'agentWinTermNoTerm',
};
const LABEL: Record<Exclude<TermMenuId, 'dictation'>, 'agentWinTermPrevCmd' | 'agentWinTermNextCmd' | 'agentWinTermClear' | 'agentWinTermRunFile' | 'agentWinTermRunSel' | 'agentWinTermRecentDir' | 'agentWinTermRecentCmd'> = {
  prevCmd: 'agentWinTermPrevCmd', nextCmd: 'agentWinTermNextCmd', clear: 'agentWinTermClear', runFile: 'agentWinTermRunFile', runSel: 'agentWinTermRunSel', recentDir: 'agentWinTermRecentDir', recentCmd: 'agentWinTermRecentCmd',
};
const baseName = (p: string) => p.replace(/[\\/]+$/, '').split(/[\\/]/).pop() || p;

export function TerminalDock({ root, term, chats, open, maxed, onMax, onClose, side = false, onToggleSide, runTarget }: DockProps) {
  const { groups, gid, available, profiles, shell } = term;
  const api = typeof window !== 'undefined' ? window.electronAPI?.pty : undefined;
  const getSettings = useSettingsGetter();
  const integ = getSettings().terminalShellIntegration === true; // kabuk entegrasyonu (OSC 133)
  const [tab, setTab] = useState<'term' | 'out'>('term');
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [pop, setPop] = useState<{ x: number; y: number; items: MenuItem[] } | null>(null);
  const [notice, setNotice] = useState('');
  // Kabuk entegrasyonu açıkken oturum -> son komut başarısızsa çıkış kodu; "hatayı yapay zekâya sor" düğmesi yalnız bu durumda görünür
  const [failed, setFailed] = useState<Record<string, number | null>>({});
  const [ask, setAsk] = useState<{ payload: AskPayload } | null>(null);
  const handles = useRef(new Map<string, PtyHandle>());
  const moreRef = useRef<HTMLButtonElement>(null);
  const onReady = useCallback((id: string, h: PtyHandle | null) => { if (h) handles.current.set(id, h); else { handles.current.delete(id); setFailed((p) => { if (!(id in p)) return p; const { [id]: _gone, ...rest } = p; return rest; }); } }, []);
  const onBlocks = useCallback((id: string, info: { failedExit: number | null }) => setFailed((p) => (p[id] === info.failedExit ? p : { ...p, [id]: info.failedExit })), []);
  const flash = useCallback((m: string) => { setNotice(m); window.setTimeout(() => setNotice((cur) => (cur === m ? '' : cur)), 3500); }, []);
  // Açılınca hiç oturum yoksa varsayılan profille bir terminal başlat
  useEffect(() => { if (open && root && available && groups.length === 0) term.add(); }, [open, root, available, groups.length, term]);

  const tabBtn = (k: 'term' | 'out', label: string, Icon: typeof SquareTerminal) => (
    <button type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
      className={`h-9 px-3 flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wide border-b-2 motion-press ${tab === k ? 'border-indigo-400 text-zinc-100' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}>
      <Icon size={13} />{label}
    </button>
  );
  const cur = groups.find((g) => g.gid === gid);
  const activePane = cur ? (cur.panes.find((p) => p.id === cur.active) ?? cur.panes[0]) : undefined;
  const live = !!activePane && activePane.state === 'running';
  const handleOf = () => (activePane ? handles.current.get(activePane.id) : undefined);
  const failedExit = activePane && live ? failed[activePane.id] : null;

  // Başarısız komutun çıktısını yapay zekâya sor (ana terminaldekiyle aynı): önce AÇIK ONAY penceresi; onay yoksa hiçbir şey gitmez.
  const openAsk = () => {
    if (!activePane || !live) return;
    const f = handleOf()?.getFailedBlock();
    if (!f) { flash(t('tsAskNone')); return; }
    setAsk({ payload: buildAskPayload({ command: f.command, output: f.output, exit: f.exit, shell: term.labelOf(activePane.shell), intro: t('tsAskIntro'), cmdLabel: t('tsAskCmdLabel'), outLabel: t('tsAskOutLabel') }) });
  };
  const sendAsk = () => {
    if (!ask) return;
    askAssistant(ask.payload.text, 'ask'); // yalnız sohbet kipi (araç/dosya erişimi yok), Agent Window sohbet akışına gider
    setAsk(null);
    flash(t('tsAskSent'));
    handleOf()?.focus();
  };
  const cancelAsk = () => { setAsk(null); flash(t('tsAskCancelled')); handleOf()?.focus(); };

  // Etkin terminale yazar (enter=true: satırı çalıştırır). Çok satırlı metin satır sonlarıyla gönderilir.
  const send = (text: string, enter: boolean) => {
    if (!activePane || !live || !api) return;
    void api.write(activePane.id, (enter ? text.replace(/\r?\n/g, '\r') + '\r' : text));
    handleOf()?.focus();
  };

  const dictation = useDictation({
    lang: getSettings().aiDictationLang === 'auto' ? 'auto' : getUiLang(),
    model: getSettings().aiDictationModel ? String(getSettings().aiDictationModel) : undefined,
    onText: (text) => send(text, false), // dikte yalnız yazar; Enter'ı kullanıcı basar
    onError: (code) => flash(code === 'mic' ? t('aiMicDenied') : code === 'no-whisper' ? t('aiVoiceNeedsKey') : t('aiErrGeneric')),
  });

  const runCmd = runTarget?.path ? (() => {
    const rs = getSettings();
    return runCommandFor(runTarget.path, runTarget.language, { node: String(rs.runCommandNode || ''), ts: String(rs.runCommandTs || ''), python: String(rs.runCommandPython || ''), go: String(rs.runCommandGo || ''), php: String(rs.runCommandPhp || '') });
  })() : null;

  const anchor = () => { const r = moreRef.current?.getBoundingClientRect(); return r ? { x: Math.max(8, r.right - 230), y: r.bottom + 4 } : { x: 80, y: 80 }; };

  const openDirMenu = async () => {
    const at = anchor();
    const recent = await getRecentFolders(true);
    const dirs = [...(root ? [root] : []), ...recent.map((f) => f.path).filter((d) => d !== root)].slice(0, 9);
    const items: MenuItem[] = dirs.map((d) => {
      const cmd = cdCommand(activePane?.shell ?? shell, d);
      return { label: baseName(d), shortcut: undefined, disabled: !cmd, hint: d, onClick: () => { if (cmd) send(cmd, true); } };
    });
    setPop({ ...at, items: items.length ? items : [{ label: t('agentWinTermNoRecent'), disabled: true }] });
  };

  const openCmdMenu = () => {
    const at = anchor();
    const cmds = recentCommands(chats);
    setPop({ ...at, items: cmds.length ? cmds.map((c) => ({ label: c.length > 60 ? c.slice(0, 59) + '…' : c, hint: c, onClick: () => send(c, true) })) : [{ label: t('agentWinTermNoRecent'), disabled: true }] });
  };

  const runItem = (id: TermMenuId) => {
    const h = handleOf();
    switch (id) {
      case 'prevCmd': h?.scrollToCommand('prev'); break;
      case 'nextCmd': h?.scrollToCommand('next'); break;
      case 'clear': h?.clear(); h?.focus(); break;
      case 'runFile': if (runCmd) send(runCmd, true); break;
      case 'runSel': { const c = selectionToCommand(h?.getSelection() ?? ''); if (c) send(c, true); break; }
      case 'dictation': if (dictation.state === 'recording') dictation.stop(); else void dictation.start(); break;
      case 'recentDir': void openDirMenu(); break;
      case 'recentCmd': openCmdMenu(); break;
    }
  };

  const openMore = () => {
    const at = anchor();
    const model = buildTerminalMenu({ hasTerminal: live, canRunFile: !!runCmd, hasSelection: !!handleOf()?.getSelection(), canDictate: !!window.electronAPI?.ai, dictating: dictation.state === 'recording' });
    const items: MenuItem[] = [];
    for (const it of model) {
      if (it.separatorBefore) items.push({ separator: true });
      const label = it.id === 'dictation' ? t(it.active ? 'agentWinTermDictStop' : 'agentWinTermDictStart') : t(LABEL[it.id]);
      items.push({ label, shortcut: it.shortcut, disabled: !!it.disabled, hint: it.disabled ? t(WHY[it.disabled]) : undefined, onClick: () => runItem(it.id) });
    }
    // Komut bloğu: son / görünümdeki komutun çıktısını kopyala, renkli HTML kopyala, dosyaya kaydet (yalnız gerçek terminalde; klasik boru yok)
    for (const it of buildBlockMenu({ hasTerminal: live })) {
      if (it.id === 'copy:last') items.push({ separator: true });
      if (it.separatorBefore) items.push({ separator: true });
      items.push({ label: t(blockLabelKey(it.mode, it.which)), disabled: !!it.disabled, hint: it.disabled ? t(WHY.noTerminal) : undefined, onClick: () => { void runBlockAction(handleOf(), it.which, it.mode, activePane?.shell ?? shell, flash); } });
    }
    for (const it of buildRerunMenu({ hasTerminal: live })) {
      if (it.separatorBefore) items.push({ separator: true });
      items.push({ label: t(rerunLabelKey(it.which)), disabled: !!it.disabled, hint: it.disabled ? t(WHY.noTerminal) : undefined, onClick: () => { if (activePane) void rerunBlock(handleOf(), it.which, (line) => api?.write(activePane.id, line), flash); } });
    }
    items.push({ label: t(handleOf()?.isRecording() ? 'tbRecStop' : 'tbRecStart'), disabled: !live, hint: !live ? t(WHY.noTerminal) : undefined, onClick: () => { void toggleRecording(handleOf(), activePane?.shell ?? shell, flash); } });
    setPop({ ...at, items });
  };

  // Ctrl+G: son klasöre git; Ctrl+Alt+R: son komutu çalıştır (terminal odaktayken de çalışır)
  const onKeys = (e: React.KeyboardEvent) => {
    if (tab !== 'term' || !live || e.shiftKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (e.ctrlKey && !e.altKey && k === 'g') { e.preventDefault(); e.stopPropagation(); void openDirMenu(); }
    else if (e.ctrlKey && e.altKey && k === 'r') { e.preventDefault(); e.stopPropagation(); openCmdMenu(); }
  };

  const profileItems = [
    ...profiles.map((p) => ({ label: p.label, icon: shellIcon(p.id), onClick: () => { setTab('term'); term.add(p.id); } })),
    { separator: true as const },
    { label: t('agentWinTermDefault'), disabled: true, onClick: () => {} },
    ...profiles.map((p) => ({ label: p.label, checked: p.id === shell, icon: shellIcon(p.id), onClick: () => term.setDefault(p.id) })),
  ];

  return (
    <div className="relative h-full min-h-0 flex flex-col" onKeyDownCapture={onKeys}>
      <div className="flex items-center ps-1 pe-1.5 shrink-0 border-b border-white/[0.08] overflow-x-auto" role="tablist">
        {tabBtn('term', t('agentWinTerminal'), SquareTerminal)}
        <span className="aw-tab-sep" role="separator" aria-orientation="vertical" aria-hidden />
        {tabBtn('out', t('agentWinTermOutput'), ScrollText)}
        <span className="flex-1" />
        {tab === 'term' && isFailure(failedExit) && (
          <button type="button" onClick={openAsk} data-term-ask-ai title={t('tsAskBtnTitle').replace('{code}', String(failedExit))} aria-label={t('tsAskBtnTitle').replace('{code}', String(failedExit))}
            className="me-1 shrink-0 inline-flex items-center gap-1 px-2 h-[22px] rounded-full bg-rose-400/10 text-rose-300 hover:bg-rose-400/20 text-[11px] motion-press focus-visible:outline-2 focus-visible:outline-indigo-400"><Sparkles size={11} />{t('tsAskBtn')}</button>
        )}
        {tab === 'term' && available && root && (
          <>
            <button type="button" onClick={() => term.add()} title={t('agentWinTermNew')} aria-label={t('agentWinTermNew')} className={hdrBtn}><Plus size={14} /></button>
            <button type="button" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setMenu({ x: r.left - 140, y: r.bottom + 4 }); }} title={t('agentWinTermProfiles')} aria-label={t('agentWinTermProfiles')} className={`${hdrBtn} -ms-1.5 w-5`}><ChevronDown size={13} /></button>
            <button type="button" onClick={term.split} disabled={!cur || cur.panes.length >= MAX_SPLIT} title={t('agentWinTermSplit')} aria-label={t('agentWinTermSplit')} className={hdrBtn}><Columns2 size={14} /></button>
            <button type="button" onClick={() => term.closeGroup(gid)} disabled={!cur} title={t('agentWinTermKill')} aria-label={t('agentWinTermKill')} className={hdrBtn}><Trash2 size={14} /></button>
            <button ref={moreRef} type="button" onClick={openMore} title={t('agentWinTermMore')} aria-label={t('agentWinTermMore')} aria-haspopup="menu" className={hdrBtn}><Ellipsis size={14} /></button>
            <span className="w-px h-4 mx-1 bg-white/10" aria-hidden />
          </>
        )}
        {onToggleSide && <button type="button" onClick={onToggleSide} title={side ? t('agentWinTermDockBottom') : t('agentWinTermDockSide')} aria-label={side ? t('agentWinTermDockBottom') : t('agentWinTermDockSide')} className={hdrBtn}>{side ? <PanelBottom size={13} /> : <PanelRight size={13} />}</button>}
        <button type="button" onClick={onMax} title={maxed ? t('agentWinTermRestore') : t('agentWinTermMax')} aria-label={maxed ? t('agentWinTermRestore') : t('agentWinTermMax')} className={hdrBtn}>{maxed ? <Minimize2 size={13} /> : <Maximize2 size={13} />}</button>
        <button type="button" onClick={onClose} title={t('wcClose')} aria-label={t('wcClose')} className={hdrBtn}><X size={14} /></button>
      </div>

      <div className="flex-1 min-h-0 flex bg-nv-side">
        {(!root || !available) && tab === 'term' ? (
          <div className="px-4 py-3 text-[12px] text-zinc-500">{t('agentWinTermNeedFolder')}</div>
        ) : (
          <div className={`flex-1 min-w-0 relative ${tab === 'term' ? '' : 'invisible pointer-events-none'}`}>
            {groups.map((g) => {
              const shown = tab === 'term' && g.gid === gid;
              return (
                <div key={g.gid} className={`absolute inset-0 flex ${shown ? 'aw-term-in' : 'invisible pointer-events-none'}`}>
                  {g.panes.map((p, i) => (
                    <div key={p.id} onMouseDown={() => term.focusPane(g.gid, p.id)}
                      className={`group/pane relative flex-1 min-w-0 min-h-0 ${i > 0 ? 'border-s border-white/[0.08]' : ''}`}>
                      {p.state === 'starting' && <div className="flex items-center gap-2 px-3 py-2 text-[12px] text-zinc-500"><Loader2 size={13} className="animate-spin" />{t('agentWinTermStarting')}</div>}
                      {(p.state === 'running' || p.state === 'exited') && (
                        <Suspense fallback={null}>
                          <PtyView id={p.id} cwd={root} active={shown && g.active === p.id} fontSize={12.5} lineHeight={1.2} cursor="bar" scrollback={5000} onReady={onReady} integration={integ} onBlocks={onBlocks} />
                        </Suspense>
                      )}
                      {(p.state === 'exited' || p.state === 'failed') && (
                        <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 px-3 h-8 bg-nv-side/95 border-t border-white/[0.08] text-[12px] text-zinc-400">
                          <XCircle size={13} className="text-rose-400 shrink-0" /><span className="truncate flex-1">{p.state === 'failed' ? t('agentWinTermFailed') : t('agentWinTermExited')}</span>
                          <button type="button" onClick={() => term.restart(p.id)} className="h-6 px-2 flex items-center gap-1 rounded text-zinc-200 hover:bg-white/10 motion-press"><RotateCw size={12} />{t('agentWinTermRestart')}</button>
                        </div>
                      )}
                      {g.panes.length > 1 && (
                        <button type="button" onClick={() => term.closePane(p.id)} title={t('agentWinTermKill')} aria-label={t('agentWinTermKill')}
                          className="absolute top-1 end-1 z-10 size-6 flex items-center justify-center rounded bg-nv-side/80 text-zinc-400 opacity-0 group-hover/pane:opacity-100 focus-visible:opacity-100 hover:text-zinc-100 motion-press"><X size={12} /></button>
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
        {tab === 'out' && <div className="flex-1 min-w-0 overflow-y-auto aw-term-in"><OutputView chats={chats} /></div>}
        {tab === 'term' && groups.length > 1 && (
          <ul className={`${side ? 'w-32' : 'w-40'} shrink-0 overflow-y-auto border-s border-white/[0.08] py-1`} aria-label={t('agentWinTerminal')}>
            {groups.map((g) => {
              const p = g.panes.find((x) => x.id === g.active) ?? g.panes[0];
              return (
                <li key={g.gid} className="group/row">
                  <div className={`flex items-center gap-1.5 h-7 ps-2 pe-1 text-[12px] ${g.gid === gid ? 'bg-white/[0.08] text-zinc-100' : 'text-zinc-400 hover:bg-white/[0.05]'}`}>
                    <button type="button" onClick={() => term.focusPane(g.gid, g.active)} className="flex items-center gap-1.5 flex-1 min-w-0 h-full text-start">
                      {shellIcon(p.shell, 13, p.state === 'running' ? 'text-emerald-400 shrink-0' : 'text-zinc-500 shrink-0')}
                      <span className="truncate">{term.labelOf(p.shell)}{g.panes.length > 1 ? ` (${g.panes.length})` : ''}</span>
                    </button>
                    <button type="button" onClick={() => term.closeGroup(g.gid)} title={t('agentWinTermKill')} aria-label={t('agentWinTermKill')} className="size-5 shrink-0 flex items-center justify-center rounded text-zinc-500 opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 hover:bg-white/10 hover:text-zinc-100"><X size={11} /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {ask && <TerminalAskDialog payload={ask.payload} recipient={recipientFor(String(getSettings().aiAskModel || DEFAULT_CHAT_MODEL))} onSend={sendAsk} onCancel={cancelAsk} />}
      {menu && <PopupMenu x={menu.x} y={menu.y} onClose={() => setMenu(null)} items={profileItems} />}
      {pop && <PopupMenu x={pop.x} y={pop.y} onClose={() => setPop(null)} items={pop.items} />}
      {(notice || dictation.state !== 'idle') && (
        <div role="status" className="absolute bottom-2 start-3 z-10 max-w-[80%] truncate rounded-md border border-white/[0.1] bg-nv-side/95 px-2.5 py-1 text-[11.5px] text-zinc-300">
          {notice || (dictation.state === 'recording' ? t('agentWinTermDictStop') : '…')}
        </div>
      )}
    </div>
  );
}
