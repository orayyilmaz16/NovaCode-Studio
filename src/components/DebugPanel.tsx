import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, Bug, ChevronRight, ChevronsDownUp, ChevronsUpDown, Pause, Pencil, Play, Plus, Square, StepForward, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev'; // hata ayıklama metinleri (gecikmeli yüklenen ek sözlük)
import {
  clearBreakpoints, evalExpr, isDebuggable, pauseDebug, resumeDebug, selectFrame, startDebug, stepInto, stepOut, stepOver, stopDebug,
  setBreakpointCondition, toggleBreakpoint, useDebug
} from '../services/debugStore';
import { addToHistory, getHistory, stepHistory } from '../services/exprHistory';
import { addWatch, buildDebugContext, hasDebugSignal, loadWatches, saveWatches, toWatchValue, type WatchValue } from '../services/debugAi';
import { setAllSections, toggleSection, useAllSectionsOpen, useSectionOpen } from '../services/panelSections';
import { AiExplain } from './AiExplain';
import type { DebugVar } from '../types';

interface Props {
  rootPath: string | null;
  activeFile: { path?: string; name: string } | null;
  onOpenFile: (path: string, line?: number) => void;
}

const baseName = (p: string) => p.split(/[\\/]/).pop() ?? p;
const btn = 'size-7 rounded-md flex items-center justify-center text-zinc-300 hover:bg-nv-hover hover:text-zinc-50 disabled:opacity-35 disabled:hover:bg-transparent transition-colors duration-(--dur-fast)';
const SECTION_IDS = ['variables', 'watch', 'stack', 'breakpoints', 'console'];

// Bölüm: açık/kapalı durumu kalıcı; yükseklik 0fr↔1fr ve opaklık aynı eğriyle (jeton süreleri); kapalıyken yer kaplamaz ve odak almaz.
const Section: React.FC<{ id: string; title: string; count?: number; children: React.ReactNode; defaultOpen?: boolean; action?: React.ReactNode }> = ({ id, title, count, children, defaultOpen = true, action }) => {
  const open = useSectionOpen(id, defaultOpen);
  return (
    <section className="border-t border-nv-border">
      <div className="flex items-center h-7 pe-2">
        <button
          className="group/sec flex-1 min-w-0 flex items-center gap-1 ps-1.5 h-full text-start text-[11.5px] font-semibold text-zinc-300 hover:text-zinc-100 transition-colors duration-(--dur-fast)"
          onClick={() => toggleSection(id, defaultOpen)}
          aria-expanded={open}
          aria-controls={`dbg-sec-${id}`}
        >
          <ChevronRight size={13} className={`shrink-0 text-zinc-500 group-hover/sec:text-zinc-300 transition-transform duration-(--dur-base) ease-(--ease-out-soft) ${open ? 'rotate-90' : ''}`} />
          <span className="truncate">{title}</span>
          {count !== undefined && count > 0 && <span className="px-1.5 rounded-full bg-white/10 text-[10px] font-normal text-zinc-300 tabular-nums">{count}</span>}
        </button>
        {action}
      </div>
      <div
        id={`dbg-sec-${id}`}
        inert={!open}
        aria-hidden={!open}
        style={{ display: 'grid', gridTemplateRows: open ? '1fr' : '0fr', opacity: open ? 1 : 0, transition: 'grid-template-rows var(--dur-slow) var(--ease-out-soft), opacity var(--dur-base) ease' }}
      >
        <div className="min-h-0 overflow-hidden"><div className="pb-1.5">{children}</div></div>
      </div>
    </section>
  );
};

// Sayfalı alt düğümler (HD2): 200'lük dilimler, "daha fazla" düğmesiyle devam
const Kids: React.FC<{ reference: string; depth: number; onEmpty?: boolean }> = ({ reference, depth, onEmpty }) => {
  const [items, setItems] = useState<DebugVar[] | null>(null);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async (offset: number) => {
    setBusy(true);
    const r = await window.electronAPI?.debug?.properties(reference, offset).catch(() => null);
    setItems((cur) => (offset === 0 ? r?.props ?? [] : [...(cur ?? []), ...(r?.props ?? [])]));
    setTotal(r?.total ?? 0);
    setBusy(false);
  }, [reference]);
  useEffect(() => { void load(0); }, [load]);
  if (items === null) return null;
  if (items.length === 0) return onEmpty ? <div className="ps-6 text-[11px] text-zinc-500">{t('dbgEmpty')}</div> : null;
  const rest = total - items.length;
  return (
    <>
      {items.map((k) => <VarNode key={k.name} v={k} depth={depth} />)}
      {rest > 0 && (
        <button disabled={busy} onClick={() => void load(items.length)} className="h-5 text-[11px] text-indigo-300 hover:text-indigo-200 disabled:opacity-50" style={{ paddingInlineStart: 8 + depth * 12 }}>
          {t('dbgMore').replace('{n}', String(rest))}
        </button>
      )}
    </>
  );
};

// Değişken ağacı: nesneler tıklanınca ana süreçten tembel yüklenir
const VarNode: React.FC<{ v: DebugVar; depth: number }> = ({ v, depth }) => {
  const [open, setOpen] = useState(false);
  const toggle = () => { if (v.ref) setOpen((o) => !o); };
  return (
    <>
      <div className="flex items-baseline gap-1.5 min-w-0 h-5 text-[12px] hover:bg-nv-hover" style={{ paddingInlineStart: 8 + depth * 12 }}>
        <button className={`w-3 shrink-0 text-zinc-500 ${v.ref ? '' : 'invisible'}`} onClick={toggle} aria-label={v.name}><ChevronRight size={11} className={`transition-transform duration-(--dur-fast) ${open ? 'rotate-90' : ''}`} /></button>
        <span className="text-sky-300 shrink-0 font-mono">{v.name}</span>
        <span className={`truncate font-mono min-w-0 ${v.type === 'string' ? 'text-amber-200' : v.type === 'number' ? 'text-emerald-300' : 'text-zinc-300'}`} title={v.value}>{v.value}</span>
      </div>
      {open && v.ref && <Kids reference={v.ref} depth={depth + 1} />}
    </>
  );
};

const ScopeNode: React.FC<{ name: string; reference: string; open0: boolean }> = ({ name, reference, open0 }) => {
  const [open, setOpen] = useState(open0);
  return (
    <div>
      <button className="w-full flex items-center gap-1 h-5 ps-2 text-start text-[12px] text-zinc-200 hover:bg-nv-hover" onClick={() => setOpen((o) => !o)}>
        <ChevronRight size={12} className={`transition-transform duration-(--dur-fast) ${open ? 'rotate-90' : ''}`} />{name}
      </button>
      {open && <Kids reference={reference} depth={1} onEmpty />}
    </div>
  );
};

const Scopes: React.FC<{ frameId: string }> = ({ frameId }) => {
  const [scopes, setScopes] = useState<{ name: string; ref: string; expanded: boolean }[] | null>(null);
  useEffect(() => {
    let alive = true;
    setScopes(null);
    void window.electronAPI?.debug?.scopes(frameId).then((r) => { if (alive) setScopes(r?.scopes ?? []); });
    return () => { alive = false; };
  }, [frameId]);
  if (!scopes) return null;
  return <>{scopes.map((s) => <ScopeNode key={frameId + s.ref} name={s.name} reference={s.ref} open0={s.expanded} />)}</>;
};

export const DebugPanel: React.FC<Props> = ({ rootPath, activeFile, onOpenFile }) => {
  const s = useDebug();
  const [expr, setExpr] = useState('');
  const histIdx = useRef(0); // ifade geçmişi (HD2): idx === geçmiş uzunluğu → yeni satır
  const histDraft = useRef('');
  const endRef = useRef<HTMLDivElement>(null);
  const api = window.electronAPI?.debug;
  const canStart = !!rootPath && !!activeFile?.path && isDebuggable(activeFile.name);
  const live = s.status !== 'idle';
  const bpFiles = Object.entries(s.breakpoints);
  const [bpEdit, setBpEdit] = useState<{ file: string; line: number } | null>(null);
  const [bpDraft, setBpDraft] = useState('');
  const bpCount = bpFiles.reduce((n, [, l]) => n + l.length, 0);
  // Node'un iç çerçeveleri (dosyası olmayan) gürültü yapar: kullanıcı kodu varsa yalnız onlar gösterilir
  const userFrames = s.frames.filter((f) => f.file);
  const shownFrames = userFrames.length ? userFrames : s.frames;

  // İzleme (watch): ifadeler kalıcı; değerler yalnız duraklamada, yan etkisiz değerlendirmeyle (ana süreç throwOnSideEffect) güncellenir
  const [watches, setWatches] = useState<string[]>(() => loadWatches());
  const [watchVals, setWatchVals] = useState<Record<string, WatchValue>>({});
  const [watchIn, setWatchIn] = useState('');
  const watchSeq = useRef(0);
  const paused = s.status === 'paused' && !!s.frameId;
  useEffect(() => {
    const my = ++watchSeq.current;
    const d = window.electronAPI?.debug;
    if (!paused || !d || !watches.length) { setWatchVals({}); return; }
    void Promise.all(watches.map(async (w) => [w, toWatchValue(await d.evaluate(w, s.frameId, true).catch(() => null))] as const)).then((rows) => {
      if (my === watchSeq.current) setWatchVals(Object.fromEntries(rows));
    });
  }, [paused, s.frameId, watches]);
  const updateWatches = (next: string[]) => { setWatches(next); saveWatches(next); };

  // Yapay zekâ bağlamı: durum, çağrı yığını, yerel değişkenler (üst kapsam), izleme, konsol sonu
  const watchValsRef = useRef(watchVals);
  watchValsRef.current = watchVals;
  const getAiContext = useCallback(async () => {
    const d = window.electronAPI?.debug;
    let vars: { name: string; value: string }[] = [];
    if (d && s.status === 'paused' && s.frameId) {
      try {
        const sc = (await d.scopes(s.frameId))?.scopes ?? [];
        const local = sc.find((x) => /local|yerel/i.test(x.name)) ?? sc[0];
        if (local) vars = ((await d.properties(local.ref))?.props ?? []).slice(0, 30).map((p) => ({ name: p.name, value: p.value }));
      } catch { /* değişkenler alınamadı: bağlam onlarsız gider */ }
    }
    return buildDebugContext({
      status: s.status, reason: s.reason, file: s.file,
      frames: shownFrames.map((f) => ({ name: f.name, file: f.file ?? undefined, line: f.line, url: f.url })),
      vars, lines: s.lines.map((l) => ({ kind: l.kind, text: l.text })),
      watches: watches.map((w) => ({ expr: w, ...watchValsRef.current[w] }))
    });
  }, [s.status, s.frameId, s.reason, s.file, s.lines, shownFrames, watches]);

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [s.lines.length]);

  const anyClosed = !useAllSectionsOpen(SECTION_IDS);

  if (!api) return <div className="p-4 text-[12px] text-zinc-400">{t('dbgDesktopOnly')}</div>;

  const hint = !rootPath ? t('dbgNeedFolder') : !live && !canStart ? (activeFile ? t('dbgOnlyJs') : t('dbgNoSession')) : '';
  const statusText = s.status === 'starting' ? t('dbgStarting') : s.status === 'running' ? t('dbgRunning') : s.status === 'paused' ? `${t('dbgPausedAt')}${s.reason && s.reason !== 'other' ? ` · ${s.reason}` : ''}` : '';
  const showAi = hasDebugSignal(s);

  return (
    <div className="flex flex-col h-full min-h-0 text-zinc-300 bg-nv-side">
      <div className="h-9 flex items-center gap-1.5 ps-3 @min-[240px]/sp:ps-4 pe-2 text-[11.5px] font-semibold text-zinc-300 shrink-0 min-w-0">
        <Bug size={13} className="text-zinc-400" /><span className="truncate">{t('dbgTitle')}</span>
        <button
          className="ms-auto size-6 rounded flex items-center justify-center text-zinc-500 hover:text-zinc-100 hover:bg-nv-hover transition-colors duration-(--dur-fast)"
          onClick={() => setAllSections(SECTION_IDS, anyClosed)}
          title={anyClosed ? t('dbgExpandAll') : t('dbgCollapseAll')}
          aria-label={anyClosed ? t('dbgExpandAll') : t('dbgCollapseAll')}
        >
          {anyClosed ? <ChevronsUpDown size={13} /> : <ChevronsDownUp size={13} />}
        </button>
      </div>

      {/* Araç çubuğu */}
      <div className="flex items-center gap-0.5 px-1.5 @min-[240px]/sp:px-2 pb-2 shrink-0 min-w-0 flex-wrap">
        {!live ? (
          <button className={`${btn} w-auto! px-2 gap-1 bg-emerald-600/20 text-emerald-200 hover:!bg-emerald-600/30`} disabled={!canStart} onClick={() => activeFile?.path && void startDebug(activeFile.path)} title={t('dbgStart')} aria-label={t('dbgStart')}>
            <Play size={13} className="fill-current" /><span className="text-[12px]">{t('dbgStart')}</span>
          </button>
        ) : (
          <>
            {s.status === 'paused'
              ? <button className={btn} onClick={() => void resumeDebug()} title={t('dbgContinue')} aria-label={t('dbgContinue')}><Play size={14} className="fill-current text-emerald-300" /></button>
              : <button className={btn} onClick={() => void pauseDebug()} disabled={s.status !== 'running'} title={t('dbgPause')} aria-label={t('dbgPause')}><Pause size={14} /></button>}
            <button className={btn} onClick={() => void stepOver()} disabled={s.status !== 'paused'} title={t('dbgStepOver')} aria-label={t('dbgStepOver')}><StepForward size={14} /></button>
            <button className={btn} onClick={() => void stepInto()} disabled={s.status !== 'paused'} title={t('dbgStepInto')} aria-label={t('dbgStepInto')}><ArrowDownToLine size={14} /></button>
            <button className={btn} onClick={() => void stepOut()} disabled={s.status !== 'paused'} title={t('dbgStepOut')} aria-label={t('dbgStepOut')}><ArrowUpFromLine size={14} /></button>
            <button className={`${btn} text-rose-300`} onClick={() => void stopDebug()} title={t('dbgStop')} aria-label={t('dbgStop')}><Square size={13} className="fill-current" /></button>
            <span className="ms-1 text-[11px] text-zinc-400 truncate">{statusText}</span>
          </>
        )}
      </div>
      {hint && <p className="px-3 @min-[240px]/sp:px-4 pb-2 text-[11.5px] text-zinc-500 leading-snug break-words">{hint}</p>}

      {/* Yapay zekâ ile açıkla: yalnız duraklamış oturum ya da konsolda hata varken etkin */}
      <div className="px-2 pb-2 shrink-0 empty:hidden">
        {showAi && <AiExplain kind="debug" enabled={showAi} getContext={getAiContext} />}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto">
        <Section id="variables" title={t('dbgVariables')}>
          {s.status === 'paused' && s.frameId ? <Scopes frameId={s.frameId} /> : <p className="px-4 py-1 text-[11.5px] text-zinc-500">{t('dbgEmpty')}</p>}
        </Section>

        <Section id="watch" title={t('dbgWatch')} count={watches.length}>
          {watches.length === 0 && <p className="px-4 py-1 text-[11.5px] text-zinc-500 leading-snug">{t('dbgWatchEmpty')}</p>}
          {watches.map((w) => {
            const v = watchVals[w];
            return (
              <div key={w} className="group flex items-baseline gap-1.5 min-w-0 h-5 ps-3 pe-2 text-[12px] hover:bg-nv-hover">
                <span className="text-sky-300 font-mono truncate max-w-[50%] shrink-0" title={w}>{w}</span>
                <span className={`truncate font-mono min-w-0 flex-1 ${v?.error ? 'text-rose-300' : v ? 'text-zinc-200' : 'text-zinc-500'}`} title={v?.error ?? v?.value}>
                  {v ? (v.error ?? v.value) : t('dbgWatchNotPaused')}
                </span>
                <button className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 text-zinc-500 hover:text-zinc-100 shrink-0" onClick={() => updateWatches(watches.filter((x) => x !== w))} title={t('dbgWatchRemove')} aria-label={t('dbgWatchRemove')}><X size={12} /></button>
              </div>
            );
          })}
          <div className="flex items-center gap-1 mx-3 mt-1.5">
            <input
              value={watchIn}
              onChange={(e) => setWatchIn(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && watchIn.trim()) { updateWatches(addWatch(watches, watchIn)); setWatchIn(''); } }}
              placeholder={t('dbgWatchAdd')}
              aria-label={t('dbgWatchAdd')}
              spellCheck={false}
              className="flex-1 min-w-0 h-7 px-2 rounded bg-nv-input border border-zinc-700 text-[12px] font-mono text-zinc-100 outline-none focus:border-indigo-500 placeholder:text-zinc-500"
            />
            <button className={btn} disabled={!watchIn.trim()} onClick={() => { updateWatches(addWatch(watches, watchIn)); setWatchIn(''); }} title={t('dbgWatchAdd')} aria-label={t('dbgWatchAdd')}><Plus size={13} /></button>
          </div>
        </Section>

        <Section id="stack" title={t('dbgCallStack')} count={shownFrames.length}>
          {shownFrames.map((f) => (
            <button
              key={f.id}
              className={`w-full flex items-baseline gap-2 min-w-0 h-6 px-3 text-start text-[12px] hover:bg-nv-hover ${f.id === s.frameId ? 'bg-nv-active text-zinc-50' : f.file ? 'text-zinc-300' : 'text-zinc-500'}`}
              onClick={() => { selectFrame(f.id); if (f.file) onOpenFile(f.file, f.line); }}
              title={f.file ?? f.url}
            >
              <span className="truncate shrink-0 max-w-[55%] @min-[420px]/sp:max-w-[40%]">{f.name}</span>
              <span className="truncate text-[11px] text-zinc-500 min-w-0">{f.file ? `${baseName(f.file)}:${f.line}` : baseName(f.url)}</span>
            </button>
          ))}
        </Section>

        <Section
          id="breakpoints"
          title={t('dbgBreakpoints')}
          count={bpCount}
          action={bpCount > 0 ? <button className="text-[10.5px] text-zinc-500 hover:text-rose-300 transition-colors duration-(--dur-fast)" onClick={clearBreakpoints}>{t('dbgRemoveAll')}</button> : undefined}
        >
          {bpCount === 0 && <p className="px-4 py-1 text-[11.5px] text-zinc-500 leading-snug">{t('dbgNoBreakpoints')}</p>}
          {bpFiles.map(([file, lines]) => lines.map((l) => {
            const cond = s.conditions[file]?.[l];
            const isEdit = bpEdit?.file === file && bpEdit.line === l;
            return (
              <div key={`${file}:${l}`}>
                <div className="group flex items-center gap-2 h-6 px-3 text-[12px] hover:bg-nv-hover">
                  <span className={`size-2.5 shrink-0 ${cond ? (cond.startsWith('log:') ? 'rotate-45 rounded-[2px] bg-sky-400' : 'rounded-[2px] bg-amber-400') : 'rounded-full bg-[#e51400]'}`} />
                  <button className="flex-1 min-w-0 flex items-baseline gap-2 text-start" onClick={() => onOpenFile(file, l)} title={cond ? `${file}\n${cond}` : file}>
                    <span className="truncate">{baseName(file)}</span><span className="text-zinc-500 text-[11px]">:{l}</span>
                    {cond && <span className="truncate text-[11px] text-zinc-500 font-mono">{cond}</span>}
                  </button>
                  <button className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 text-zinc-500 hover:text-zinc-100" onClick={() => { setBpEdit(isEdit ? null : { file, line: l }); setBpDraft(cond ?? ''); }} aria-label={t('dbgCondEdit')} title={t('dbgCondEdit')}><Pencil size={12} /></button>
                  <button className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 text-zinc-500 hover:text-zinc-100" onClick={() => toggleBreakpoint(file, l)} aria-label={t('dbgToggleBp')}><X size={12} /></button>
                </div>
                {isEdit && (
                  <div className="px-3 pb-1.5">
                    <input
                      autoFocus
                      value={bpDraft}
                      onChange={(e) => setBpDraft(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { setBreakpointCondition(file, l, bpDraft); setBpEdit(null); } else if (e.key === 'Escape') setBpEdit(null); }}
                      placeholder={t('dbgCondPlaceholder')}
                      aria-label={t('dbgCondEdit')}
                      maxLength={500}
                      className="w-full h-7 px-2 rounded bg-nv-input border border-nv-border text-[11.5px] font-mono text-zinc-100 outline-none focus:border-indigo-400/60"
                    />
                  </div>
                )}
              </div>
            );
          }))}
        </Section>

        <Section id="console" title={t('dbgConsole')}>
          <div className="px-3 max-h-56 overflow-y-auto font-mono text-[11.5px] leading-[1.45]">
            {s.lines.map((ln) => (
              <div key={ln.id} className={`whitespace-pre-wrap break-all ${ln.kind === 'stderr' || ln.kind === 'error' ? 'text-rose-300' : ln.kind === 'eval' ? 'text-sky-300' : ln.kind === 'info' ? 'text-zinc-500' : 'text-zinc-200'}`}>
                {ln.kind === 'info' && ln.text.startsWith('exit:') ? t('dbgExited').replace('{c}', ln.text.slice(5)) : ln.text}
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <input
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === 'Enter' && expr.trim()) { void evalExpr(expr); histIdx.current = addToHistory(expr).length; histDraft.current = ''; setExpr(''); }
              else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                const h = getHistory();
                if (!h.length) return;
                e.preventDefault();
                if (histIdx.current >= h.length) histDraft.current = expr;
                const st = stepHistory(h, Math.min(histIdx.current, h.length), e.key === 'ArrowUp' ? -1 : 1, histDraft.current);
                histIdx.current = st.idx; setExpr(st.text);
              }
            }}
            disabled={!live}
            placeholder={t('dbgEvalPlaceholder')}
            aria-label={t('dbgEvalPlaceholder')}
            spellCheck={false}
            className="mx-3 mt-1.5 w-[calc(100%-1.5rem)] h-7 px-2 rounded bg-nv-input border border-zinc-700 text-[12px] font-mono text-zinc-100 outline-none focus:border-indigo-500 disabled:opacity-40 placeholder:text-zinc-500"
          />
        </Section>
      </div>
    </div>
  );
};
