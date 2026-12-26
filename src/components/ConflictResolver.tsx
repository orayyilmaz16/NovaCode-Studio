import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, GitMerge, Loader2, Undo2, X } from 'lucide-react';
import type { GitConflictBlock, GitConflictList, GitConflictRead, GitConflictResolveRequest } from '../types';
import { t } from '../i18n/uiText';
import '../i18n/uiTextGitConflict';
import { useConfirm } from './ConfirmDialog';
import { ConflictAiHint } from './ConflictAiHint';
import { useFocusTrap } from '../services/useFocusTrap';
import { onRadioKeyDown, radioTab } from '../services/radioNav';
import { KIND_KEY, OPERATION_KEY, blockLevel, emptyChoices, errorKey, hasOperation, progress, setAll, setOne, unresolvedCount, type Choice } from '../services/conflictModel';

/**
 * Çakışma çözücü: merge / cherry-pick / revert / rebase / stash-apply sonrası çözülmemiş dosyalar.
 * Dosya başına "bizimki / onlarınki", metin dosyasında blok başına seçim ve üç yönlü görünüm (base/ours/theirs).
 * Yazma, ana süreçte yedek alınarak yapılır; çakışma işareti kalan dosya sahnelenmez. Yol/komut gönderilmez: yalnız (yol, eylem, seçimler, damga).
 */
interface Props {
  repo: string;
  onClose: () => void;
  /** Git durumunu yenile (panel listesi). */
  onChanged: () => void | Promise<void>;
  /** Dosyayı düzenleyicide aç (göreli yol). */
  onOpenFile?: (rel: string) => void;
}

const MAX_SHOWN = 1500;
const clip = (s: string | null) => (s === null ? null : s.split('\n').slice(0, MAX_SHOWN).join('\n'));

const Pane: React.FC<{ title: string; lines: readonly string[]; active?: boolean }> = ({ title, lines, active }) => (
  <div className={`min-w-0 flex-1 rounded border ${active ? 'border-indigo-500' : 'border-nv-border'}`}>
    <div className="px-2 py-0.5 text-[10.5px] text-zinc-400 border-b border-nv-border truncate" dir="auto">{title}</div>
    <pre className="m-0 px-2 py-1 max-h-32 overflow-auto font-mono text-[11px] leading-5 text-zinc-200 whitespace-pre" dir="ltr">{lines.length ? lines.join('\n') : ' '}</pre>
  </div>
);

export interface BlockViewProps {
  block: GitConflictBlock;
  index: number;
  total: number;
  choice: Choice;
  onChoose: (c: Choice) => void;
}
/** Tek çakışma bloğu: bağlam + bizimki/onlarınki (+ ortak ata) ve seçim düğmeleri (radyo grubu). Durumsuz: SSR ile test edilir. */
export const ConflictBlockView: React.FC<BlockViewProps> = ({ block, index, total, choice, onChoose }) => {
  const opts: Array<{ v: NonNullable<Choice>; label: string }> = [
    { v: 'ours', label: t('gcfOurs') }, { v: 'theirs', label: t('gcfTheirs') }, { v: 'both', label: t('gcfBoth') },
    ...(block.base ? [{ v: 'base' as const, label: t('gcfBase') }] : [])
  ];
  return (
    <section className="rounded border border-nv-border p-2 space-y-1.5" aria-label={t('gcfBlockN').replace('{n}', String(index + 1)).replace('{total}', String(total)).replace('{line}', String(block.line))}>
      <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
        <span className="text-zinc-300">{t('gcfBlockN').replace('{n}', String(index + 1)).replace('{total}', String(total)).replace('{line}', String(block.line))}</span>
        <span className="flex-1" />
        <div role="radiogroup" aria-label={t('gcfPickFor').replace('{n}', String(index + 1))} onKeyDown={onRadioKeyDown} className="flex items-center gap-1">
          {opts.map((o, oi) => (
            <button key={o.v} type="button" role="radio" aria-checked={choice === o.v} tabIndex={radioTab(oi, opts.findIndex((x) => x.v === choice))} data-choice={o.v} onClick={() => onChoose(choice === o.v ? null : o.v)} className={`btn-ghost ${choice === o.v ? 'border-indigo-500! text-indigo-300' : ''}`}>
              {choice === o.v && <Check size={11} className="inline me-1" aria-hidden />}{o.label}
            </button>
          ))}
        </div>
      </div>
      {block.before.length > 0 && <pre className="m-0 font-mono text-[11px] leading-5 text-zinc-500 whitespace-pre overflow-hidden" dir="ltr">{block.before.join('\n')}</pre>}
      <div className="flex flex-col md:flex-row gap-1.5">
        <Pane title={block.labelOurs ? `${t('gcfOursHint')} · ${block.labelOurs}` : t('gcfOursHint')} lines={block.ours} active={choice === 'ours' || choice === 'both'} />
        <Pane title={block.labelTheirs ? `${t('gcfTheirsHint')} · ${block.labelTheirs}` : t('gcfTheirsHint')} lines={block.theirs} active={choice === 'theirs' || choice === 'both'} />
      </div>
      {block.base && <Pane title={t('gcfColBase')} lines={block.base} active={choice === 'base'} />}
      {block.after.length > 0 && <pre className="m-0 font-mono text-[11px] leading-5 text-zinc-500 whitespace-pre overflow-hidden" dir="ltr">{block.after.join('\n')}</pre>}
    </section>
  );
};

/** Üç yönlü görünüm: ortak ata, bizimki, onlarınki yan yana (salt okunur). */
export const ThreeWayView: React.FC<{ three: NonNullable<GitConflictRead['three']> }> = ({ three }) => {
  const cols: Array<[string, string | null]> = [[t('gcfColBase'), three.base], [t('gcfColOurs'), three.ours], [t('gcfColTheirs'), three.theirs]];
  if (cols.every(([, v]) => v === null)) return <p className="text-[11.5px] text-zinc-500">{t('gcfThreeNA')}</p>;
  return (
    <div className="flex flex-col md:flex-row gap-1.5" role="group" aria-label={t('gcfViewThree')}>
      {cols.map(([title, v]) => (
        <div key={title} className="min-w-0 flex-1 rounded border border-nv-border">
          <div className="px-2 py-0.5 text-[10.5px] text-zinc-400 border-b border-nv-border truncate">{title}</div>
          <pre className="m-0 px-2 py-1 max-h-72 overflow-auto font-mono text-[11px] leading-5 text-zinc-200 whitespace-pre" dir="ltr">{v === null ? t('gcfThreeNA') : clip(v)}</pre>
        </div>
      ))}
    </div>
  );
};

export const ConflictResolver: React.FC<Props> = ({ repo, onClose, onChanged, onOpenFile }) => {
  const api = typeof window !== 'undefined' ? window.electronAPI : undefined;
  const { confirm, dialog, pending } = useConfirm();
  const root = useRef<HTMLDivElement | null>(null);
  const [list, setList] = useState<GitConflictList | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [read, setRead] = useState<GitConflictRead | null>(null);
  const [choices, setChoices] = useState<Choice[]>([]);
  const [view, setView] = useState<'blocks' | 'three'>('blocks');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const seq = useRef(0);
  useFocusTrap(root, true, () => { if (!pending) onClose(); });

  const loadFile = useCallback(async (path: string | null, keepChoices = false) => {
    if (!api?.gitConflictRead || !path) { setRead(null); return; }
    const mine = ++seq.current;
    const r = await api.gitConflictRead(repo, { path });
    if (mine !== seq.current) return;
    setRead(r.success ? r : null);
    if (!keepChoices || !r.success) setChoices(emptyChoices(r.conflicts?.length ?? 0));
  }, [api, repo]);

  const refresh = useCallback(async (prefer?: string | null) => {
    if (!api?.gitConflictList) return null;
    const l = await api.gitConflictList(repo);
    if (!l.success) { setMsg(t('gcfFail')); return null; }
    setList(l);
    const open = l.files ?? [];
    const next = prefer && open.some((f) => f.path === prefer) ? prefer : open[0]?.path ?? null;
    setSel(next);
    await loadFile(next);
    return l;
  }, [api, repo, loadFile]);

  useEffect(() => { void refresh(null); /* ilk açılış */ }, [refresh]);

  const after = async (text: string, keep?: string | null) => {
    setMsg(text);
    await onChanged();
    await refresh(keep ?? null);
  };

  const select = (p: string) => { setSel(p); setMsg(''); setView('blocks'); void loadFile(p); };

  const resolve = async (req: Omit<GitConflictResolveRequest, 'path'>, okText: (r: { unresolved?: number; markersLeft?: boolean; staged?: boolean }) => string) => {
    if (!api?.gitConflictResolve || !sel || busy) return;
    setBusy(true);
    setMsg('');
    try {
      const r = await api.gitConflictResolve(repo, { path: sel, stamp: read?.stamp, ...req });
      if (r.success) { await after(r.markersLeft ? t('gcfMarkersLeft') : okText(r), r.staged ? null : sel); return; }
      setMsg(t(errorKey(r.stderr)));
      if (r.stderr === 'stale') await loadFile(sel); // içerik değişti: yenile, seçimler sıfırlanır
    } catch {
      setMsg(t('gcfFail'));
    } finally {
      setBusy(false);
    }
  };

  const blocks = read?.conflicts ?? [];
  const hasBase = blocks.map((b) => !!b.base);
  const unresolved = unresolvedCount(choices);
  const file = list?.files?.find((f) => f.path === sel) ?? null;
  const prog = progress(list);
  const op = list?.operation ?? null;
  const canBlocks = blockLevel(read?.kind) && blocks.length > 0;
  const stageDisabled = busy || unresolved > 0;

  const doUndo = async () => {
    if (!api?.gitConflictUndo || busy) return;
    if (!(await confirm(t('gcfUndoConfirm'), { danger: true, confirmLabel: t('gcfUndoAll') }))) return;
    setBusy(true);
    try {
      const r = await api.gitConflictUndo(repo);
      await after(r.restored?.length ? t('gcfUndone').replace('{n}', String(r.restored.length)) : t('gcfUndoNone'));
    } catch { setMsg(t('gcfFail')); } finally { setBusy(false); }
  };
  const doContinue = async () => {
    if (!api?.gitConflictContinue || busy) return;
    setBusy(true);
    try {
      const r = await api.gitConflictContinue(repo);
      if (r.success) { await onChanged(); onClose(); return; }
      setMsg(t(errorKey(r.stderr)));
    } catch { setMsg(t('gcfFail')); } finally { setBusy(false); }
  };
  const doAbort = async () => {
    if (!api?.gitConflictAbort || busy) return;
    if (!(await confirm(t('gcfAbortConfirm'), { danger: true, confirmLabel: t('gcfAbort') }))) return;
    setBusy(true);
    try {
      const r = await api.gitConflictAbort(repo);
      if (r.success) { await onChanged(); onClose(); return; }
      setMsg(t(errorKey(r.stderr)));
    } catch { setMsg(t('gcfFail')); } finally { setBusy(false); }
  };
  const stageAsIs = async () => {
    if (!api?.gitStage || !sel || busy) return;
    setBusy(true);
    try {
      const r = await api.gitStage(repo, [sel]);
      if (r.success) await after(t('gcfStaged')); else setMsg(t(errorKey(r.stderr)));
    } catch { setMsg(t('gcfFail')); } finally { setBusy(false); }
  };

  return (
    <>
      <div className="fixed inset-0 z-[220] flex items-center justify-center bg-black/50 px-4" onMouseDown={(e) => { if (e.target === e.currentTarget && !pending) onClose(); }}>
        <div ref={root} role="dialog" aria-modal="true" aria-labelledby="gcf-title" aria-busy={busy} className="animate-menu flex flex-col w-[min(980px,96vw)] h-[min(680px,92vh)] rounded-xl border border-nv-border bg-nv-side">
          <div className="flex items-center gap-2 h-10 px-3 border-b border-nv-border shrink-0">
            <GitMerge size={15} className="text-indigo-400 shrink-0" aria-hidden />
            <h2 id="gcf-title" className="text-[13px] font-medium text-zinc-100 truncate">{t('gcfTitle')}</h2>
            {op && <span className="text-[11px] text-amber-300 truncate">{t(OPERATION_KEY[op])}</span>}
            <span className="flex-1" />
            <span className="text-[11px] text-zinc-400 tabular-nums">{t('gcfStatus').replace('{done}', String(prog.done)).replace('{total}', String(prog.total))}</span>
            <button type="button" data-autofocus className="icon-btn" onClick={onClose} aria-label={t('gcfClose')} title={t('gcfClose')}><X size={15} /></button>
          </div>
          <div className="flex flex-1 min-h-0">
            <nav aria-label={t('gcfFiles')} className="w-60 shrink-0 border-e border-nv-border overflow-y-auto p-1.5 space-y-0.5">
              {!list && <div className="p-2 text-[11.5px] text-zinc-500"><Loader2 size={12} className="inline animate-spin me-1" />{t('gcfLoading')}</div>}
              {list && (list.files ?? []).length === 0 && <div className="p-2 text-[11.5px] text-zinc-400">{t('gcfEmpty')}</div>}
              {(list?.files ?? []).map((f) => (
                <button key={f.path} type="button" onClick={() => select(f.path)} aria-current={f.path === sel ? 'true' : undefined} className={`motion-press w-full text-start rounded px-2 py-1 text-[11.5px] hover:bg-nv-hover ${f.path === sel ? 'bg-nv-hover text-zinc-100' : 'text-zinc-300'}`}>
                  <div className="flex items-center gap-1.5"><AlertCircle size={11} className="text-rose-400 shrink-0" aria-hidden /><span className="truncate" dir="auto">{f.path}</span></div>
                  <div className="ps-4 text-[10.5px] text-zinc-500">{t(KIND_KEY[f.kind])}{f.blocks > 0 ? ` · ${t('gcfBlocks').replace('{n}', String(f.blocks))}` : ''}</div>
                </button>
              ))}
              {(list?.resolved ?? []).length > 0 && (
                <>
                  <div className="px-2 pt-2 pb-0.5 text-[10.5px] uppercase tracking-wider text-zinc-500">{t('gcfResolvedHdr')}</div>
                  {(list?.resolved ?? []).map((p) => (
                    <div key={p} className="flex items-center gap-1.5 px-2 py-0.5 text-[11.5px] text-zinc-500"><Check size={11} className="text-emerald-400 shrink-0" aria-hidden /><span className="truncate" dir="auto">{p}</span></div>
                  ))}
                </>
              )}
            </nav>
            <div className="flex-1 min-w-0 overflow-y-auto p-3 space-y-2">
              {file && read && (
                <>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[12px] text-zinc-200 truncate" dir="auto">{file.path}</span>
                    <span className="text-[10.5px] text-zinc-500">{t(KIND_KEY[file.kind])}</span>
                    <span className="flex-1" />
                    {onOpenFile && <button type="button" className="btn-ghost" onClick={() => onOpenFile(file.path)}>{t('gcfOpenEditor')}</button>}
                    <button type="button" className="btn-ghost" disabled={busy} onClick={() => void resolve({ action: 'ours' }, () => t('gcfStaged'))}>{t('gcfWholeOurs')}</button>
                    <button type="button" className="btn-ghost" disabled={busy} onClick={() => void resolve({ action: 'theirs' }, () => t('gcfStaged'))}>{t('gcfWholeTheirs')}</button>
                  </div>
                  {(file.kind === 'deleted-by-us') && <p className="text-[11.5px] text-zinc-400">{t('gcfNoteUs')}</p>}
                  {(file.kind === 'deleted-by-them') && <p className="text-[11.5px] text-zinc-400">{t('gcfNoteThem')}</p>}
                  {!blockLevel(read.kind) && file.kind !== 'deleted-by-us' && file.kind !== 'deleted-by-them' && <p className="text-[11.5px] text-zinc-400">{t('gcfWholeOnly')}</p>}
                  {blockLevel(read.kind) && read.tooMany && <p className="text-[11.5px] text-amber-300">{t('gcfTooMany')}</p>}
                  {blockLevel(read.kind) && read.malformed && <p className="text-[11.5px] text-amber-300">{t('gcfMalformed')}</p>}
                  {blockLevel(read.kind) && !read.malformed && !read.tooMany && blocks.length === 0 && (
                    <div className="flex flex-wrap items-center gap-2"><p className="text-[11.5px] text-zinc-400">{t('gcfNoMarkers')}</p><button type="button" className="btn-ghost" disabled={busy} onClick={() => void stageAsIs()}>{t('gcfStageAsIs')}</button></div>
                  )}
                  {blockLevel(read.kind) && (read.three || canBlocks) && (
                    <div role="tablist" aria-label={t('gcfTitle')} className="flex items-center gap-1">
                      {(['blocks', 'three'] as const).map((v) => (
                        <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`btn-ghost ${view === v ? 'border-indigo-500! text-indigo-300' : ''}`}>{t(v === 'blocks' ? 'gcfViewBlocks' : 'gcfViewThree')}</button>
                      ))}
                      <span className="flex-1" />
                      {view === 'blocks' && canBlocks && (
                        <>
                          <button type="button" className="btn-ghost" disabled={busy} onClick={() => setChoices((c) => setAll(c, 'ours'))}>{t('gcfAllOurs')}</button>
                          <button type="button" className="btn-ghost" disabled={busy} onClick={() => setChoices((c) => setAll(c, 'theirs'))}>{t('gcfAllTheirs')}</button>
                          <button type="button" className="btn-ghost" disabled={busy} onClick={() => setChoices((c) => setAll(c, 'both', hasBase))}>{t('gcfAllBoth')}</button>
                        </>
                      )}
                    </div>
                  )}
                  {blockLevel(read.kind) && view === 'three' && read.three && <ThreeWayView three={read.three} />}
                  {blockLevel(read.kind) && view === 'blocks' && blocks.map((b, i) => (
                    <React.Fragment key={`${read.stamp}:${i}`}>
                      <ConflictBlockView block={b} index={i} total={blocks.length} choice={choices[i] ?? null} onChoose={(c) => setChoices((cur) => setOne(cur, i, c))} />
                      {typeof window !== 'undefined' && !!window.electronAPI?.ai?.explain && <ConflictAiHint file={read.path ?? ''} block={b} disabled={busy} onPick={(p) => setChoices((cur) => setOne(cur, i, p))} />}
                    </React.Fragment>
                  ))}
                  {canBlocks && view === 'blocks' && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {unresolved > 0 && <span className="text-[11px] text-amber-300">{t('gcfUnresolved').replace('{n}', String(unresolved))}</span>}
                      <span className="flex-1" />
                      <button type="button" className="btn-ghost" disabled={busy || unresolved === blocks.length} onClick={() => void resolve({ action: 'blocks', choices, stage: false }, (r) => (r.unresolved ? t('gcfSavedOpen').replace('{n}', String(r.unresolved)) : t('gcfSaved')))}>{t('gcfSave')}</button>
                      <button type="button" className="btn-primary" disabled={stageDisabled} onClick={() => void resolve({ action: 'blocks', choices, stage: true }, () => t('gcfStaged'))}>{busy ? <Loader2 size={12} className="inline animate-spin me-1" /> : null}{t('gcfSaveStage')}</button>
                    </div>
                  )}
                  {canBlocks && <p className="text-[10.5px] text-zinc-500">{t('gcfBackup')} {t('gcfLineEnds')}</p>}
                </>
              )}
              {list && !file && (list.files ?? []).length === 0 && op === 'other' && <p className="text-[11.5px] text-zinc-400">{t('gcfNoOp')}</p>}
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 border-t border-nv-border shrink-0">
            <div role="status" data-conflict-live="" className="flex-1 min-w-0 text-[11.5px] text-amber-300 truncate" title={msg}>{msg}</div>
            <button type="button" className="btn-ghost" disabled={busy || !(list?.resolved ?? []).length} onClick={() => void doUndo()}><Undo2 size={12} className="inline me-1" aria-hidden />{t('gcfUndoAll')}</button>
            {hasOperation(op) && <button type="button" className="btn-ghost" disabled={busy} onClick={() => void doAbort()}>{t('gcfAbort')}</button>}
            {hasOperation(op) && <button type="button" className="btn-primary" disabled={busy || (list?.files ?? []).length > 0} title={(list?.files ?? []).length > 0 ? t('gcfNeedAll') : undefined} onClick={() => void doContinue()}>{t('gcfContinue')}</button>}
          </div>
        </div>
      </div>
      {dialog}
    </>
  );
};
