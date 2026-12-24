import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, ListChecks, Loader2, Minus, Plus } from 'lucide-react';
import type { GitHunk, GitHunksResult } from '../types';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import '../i18n/uiTextGitLocal';
import '../i18n/uiTextGitLines';
import '../i18n/uiTextGitGutter';
import { useConfirm } from './ConfirmDialog';
import { applyHunksRequest, applyLinesRequest } from '../services/diffHunksActions';
import { addRange, buildPickMap, pruneKeys, toSelection, toggleKey, type PickTarget } from '../services/diffLinePick';
import { attachDiffGutter, type GutterController } from '../services/diffGutter';

/**
 * Fark sekmesinin altındaki "Değişiklik blokları" çubuğu: dosyanın tamamını değil, yalnız seçilen bloğu sahneler
 * (çalışma ağacı farkında) ya da sahneden çıkarır (sahne farkında). Bloklar ana süreçte `git diff -U0` ile üretilir;
 * buradan yalnız blok numaraları ve listelendiği andaki damga gider (eski damga → 'stale', hiçbir şey yazılmaz).
 * Satır seçimi iki yoldan yapılır: blok listesindeki onay kutuları (büyük bloklarda sayfalı) ve fark editörünün kenar çubuğundaki
 * onay kutuları (Boşluk, Shift ile aralık, Ctrl+Enter uygular, Esc temizler). İkisi de aynı git:applyLines kanalını kullanır.
 */
interface Props {
  repo: string;
  path: string;
  staged: boolean;
  /** Fark içeriği değişince (git durumu/dosya değişti) blok listesi yenilenir. */
  original: string;
  modified: string;
  /** Satıra git (diff düzenleyicisinin sağ tarafı). */
  onReveal?: (line: number) => void;
  /** Monaco fark editörü (kenar çubuğu seçimi için); yoksa yalnız blok listesi kullanılır. */
  diffEditor?: unknown;
  /** Satır içi (tek sütun) görünüm: kaldırılan satırlar kenar çubuğundan seçilemez. */
  inline?: boolean;
}

const STORE_KEY = 'nova.git.hunksOpen';
const readOpen = () => { try { return localStorage.getItem(STORE_KEY) !== '0'; } catch { return true; } };
const PAGE = 100;

function rangeLabel(h: GitHunk): string {
  if (h.newLines === 0) return t('scmHunkRemovedAt').replace('{a}', String(h.newStart));
  if (h.newLines === 1) return t('scmHunkLine').replace('{a}', String(h.newStart));
  return t('scmHunkRange').replace('{a}', String(h.newStart)).replace('{b}', String(h.newStart + h.newLines - 1));
}

interface LineRow { k: string; sign: '+' | '−'; text: string; kind: 'glLineRemoved' | 'glLineAdded' }
interface Page { h: number; offset: number; total: number; items: Array<{ k: 'r' | 'a'; n: number; text: string }>; loading: boolean; error: boolean }

export interface DiffHunksViewProps {
  res: GitHunksResult | null;
  staged: boolean;
  inline?: boolean;
  open: boolean;
  busy: number | 'all' | 'lines' | null;
  msg: string;
  live: string;
  hasLinesApi: boolean;
  hasPagingApi: boolean;
  lineOpen: number | null;
  picked: ReadonlySet<string>;
  page: Page | null;
  gutterPicked: ReadonlySet<string>;
  gutterEnabled: boolean;
  onToggleOpen: () => void;
  onReveal?: (line: number) => void;
  onApply: (indices: number[], who: number | 'all') => void;
  onOpenLines: (i: number) => void;
  onFlip: (k: string) => void;
  onSetPicked: (keys: string[]) => void;
  onApplyLines: (mode: 'stage' | 'unstage' | 'discard') => void;
  onApplyGutter: (mode: 'stage' | 'unstage' | 'discard') => void;
  onClearGutter: () => void;
  onPage: (h: number, offset: number) => void;
  onLinesKey?: (e: React.KeyboardEvent) => void;
  linesRef?: React.Ref<HTMLDivElement>;
  toggleBtn?: React.Ref<HTMLButtonElement>;
}

/** Sunum katmanı: durumsuzdur (SSR ile test edilir). Durum ve IPC DiffHunks içindedir. */
export const DiffHunksView: React.FC<DiffHunksViewProps> = (p) => {
  const { res, staged, open, busy, msg, picked, page, lineOpen, gutterPicked } = p;
  const live = <div role="status" className="sr-only" data-gutter-live="">{p.live}</div>;
  if (!res || !res.success) return null;
  const hunks = res.hunks ?? [];
  const wholeKind = res.kind === 'new' || res.kind === 'deleted' ? res.kind : null; // yeni/silinen/izlenmeyen: yalnız satır seçimi
  if (res.supported === false) {
    if (res.reason === 'git') return null;
    return <div className="px-3 py-1.5 border-b border-nv-border bg-nv-editor text-[11px] text-zinc-500 leading-relaxed shrink-0">{t('scmHunksUnsupported')}</div>;
  }
  if (hunks.length === 0 && !msg) return null;

  const actionTip = staged ? t('scmHunkUnstage') : t('scmHunkStage');
  const allTip = staged ? t('scmHunksUnstageAll') : t('scmHunksStageAll');
  const Icon = staged ? Minus : Plus;
  const gCount = gutterPicked.size;
  const hasRemoved = hunks.some((h) => h.removed > 0);

  const rowsOf = (h: GitHunk): LineRow[] | null => {
    if (h.removedLines && h.addedLines) {
      return [
        ...h.removedLines.map((text, n) => ({ k: `r:${n}`, sign: '−' as const, text, kind: 'glLineRemoved' as const })),
        ...h.addedLines.map((text, n) => ({ k: `a:${n}`, sign: '+' as const, text, kind: 'glLineAdded' as const }))
      ];
    }
    return null;
  };
  const allKeys = (h: GitHunk) => [
    ...Array.from({ length: h.removed }, (_, n) => `r:${n}`),
    ...Array.from({ length: h.added }, (_, n) => `a:${n}`)
  ];

  return (
    <div className="border-b border-nv-border bg-nv-editor text-[12px] shrink-0 select-none">
      {live}
      <div className="flex items-center h-7 ps-2 pe-3 gap-1 text-zinc-400">
        <button onClick={p.onToggleOpen} aria-expanded={open} title={t('scmHunks')} className="motion-press flex items-center gap-1 h-full min-w-0 rounded px-1 hover:text-zinc-200">
          {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          <span className="font-semibold uppercase tracking-wider text-[11px]">{t('scmHunks')}</span>
          <span className="tabular-nums text-zinc-500">{hunks.length}</span>
        </button>
        <span className="flex-1" />
        {hunks.length > 1 && !wholeKind && (
          <button
            onClick={() => p.onApply(hunks.map((_, i) => i), 'all')}
            disabled={busy !== null}
            title={allTip}
            aria-label={allTip}
            className="icon-btn motion-press disabled:opacity-40"
          >
            {busy === 'all' ? <Loader2 size={14} className="animate-spin" /> : staged ? <Minus size={14} /> : <Plus size={14} />}
          </button>
        )}
      </div>
      {wholeKind && <div className="px-3 pb-1 text-[11px] text-zinc-500">{t(wholeKind === 'new' ? 'gwWholeNew' : 'gwWholeDeleted')}</div>}
      {msg && <div role="status" className="px-3 pb-1 text-[11px] text-amber-300">{msg}</div>}
      {p.gutterEnabled && p.hasLinesApi && gCount > 0 && (
        <div role="group" aria-label={t('ggtGroup')} className="flex flex-wrap items-center gap-1 px-3 pb-1 text-[11px]">
          <span className="tabular-nums text-zinc-300">{t('ggtCount').replace('{n}', String(gCount))}</span>
          <span className="flex-1" />
          {!staged && !wholeKind && (
            <button type="button" className="btn-ghost text-rose-300" disabled={busy !== null} onClick={() => p.onApplyGutter('discard')}>{t('ggtDiscard')}</button>
          )}
          <button type="button" className="btn-ghost" disabled={busy !== null} onClick={() => p.onApplyGutter(staged ? 'unstage' : 'stage')}>
            {busy === 'lines' ? <Loader2 size={12} className="inline animate-spin" /> : null} {staged ? t('ggtUnstage') : t('ggtStage')}
          </button>
          <button type="button" className="btn-ghost" onClick={p.onClearGutter}>{t('ggtClear')}</button>
          <div className="basis-full text-[10.5px] text-zinc-500">{t('ggtHint')}</div>
        </div>
      )}
      {p.gutterEnabled && p.inline && hasRemoved && gCount === 0 && <div className="px-3 pb-1 text-[10.5px] text-zinc-500">{t('ggtInlineNote')}</div>}
      {open && (
        <ul className={`${lineOpen !== null ? 'max-h-72' : 'max-h-40'} overflow-y-auto pb-1`}>
          {hunks.map((h, i) => {
            const rows = rowsOf(h);
            const big = !rows;
            const pageRows: LineRow[] | null = big && page && page.h === i
              ? page.items.map((it) => ({ k: `${it.k}:${it.n}`, sign: it.k === 'a' ? '+' as const : '−' as const, text: it.text, kind: it.k === 'a' ? 'glLineAdded' as const : 'glLineRemoved' as const }))
              : null;
            const shown = rows ?? pageRows ?? [];
            const total = h.removed + h.added;
            const canOpen = p.hasLinesApi && (!big || p.hasPagingApi);
            return (
              <li key={`${h.oldStart}:${h.newStart}:${i}`}>
                <div className="group flex items-center gap-2 h-7 ps-3 pe-3 hover:bg-white/5">
                  <button
                    onClick={() => p.onReveal?.(Math.max(1, h.newStart))}
                    title={t('scmHunkReveal')}
                    aria-label={`${t('scmHunkReveal')}: ${rangeLabel(h)}`}
                    className="motion-press flex-1 min-w-0 flex items-center gap-2 text-start h-full"
                  >
                    <span className="shrink-0 text-zinc-300">{rangeLabel(h)}</span>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums">
                      {h.added > 0 && <span className="text-emerald-400">+{h.added}</span>}
                      {h.added > 0 && h.removed > 0 && ' '}
                      {h.removed > 0 && <span className="text-rose-400">−{h.removed}</span>}
                    </span>
                    <span className="truncate font-mono text-[11px] text-zinc-500" dir="ltr">{h.preview}</span>
                  </button>
                  {p.hasLinesApi && (
                    <button
                      ref={lineOpen === i ? p.toggleBtn : undefined}
                      onClick={() => p.onOpenLines(i)}
                      aria-expanded={lineOpen === i}
                      title={big ? t('ggtBigHunk') : lineOpen === i ? t('glCollapseLines') : t('glExpandLines')}
                      aria-label={`${lineOpen === i ? t('glCollapseLines') : t('glExpandLines')}: ${rangeLabel(h)}`}
                      disabled={busy !== null || !canOpen}
                      className="icon-btn motion-press shrink-0 disabled:opacity-40"
                    >
                      <ListChecks size={14} />
                    </button>
                  )}
                  {!wholeKind && <button
                    onClick={() => p.onApply([i], i)}
                    disabled={busy !== null}
                    title={actionTip}
                    aria-label={`${actionTip}: ${rangeLabel(h)}`}
                    className="icon-btn motion-press shrink-0 disabled:opacity-40"
                  >
                    {busy === i ? <Loader2 size={14} className="animate-spin" /> : <Icon size={14} />}
                  </button>}
                </div>
                {lineOpen === i && (rows || big) && (
                  <div ref={p.linesRef} role="group" aria-label={`${t('glExpandLines')}: ${rangeLabel(h)}`} onKeyDown={p.onLinesKey} className="ms-3 me-3 mb-1 border-s border-nv-border ps-2">
                    {big && <div className="pb-1 text-[10.5px] text-zinc-500">{t('ggtBigHunk')}</div>}
                    {big && page?.error && <div className="pb-1 text-[11px] text-amber-300">{t('ggtLoadFail')}</div>}
                    <div className="max-h-40 overflow-y-auto font-mono text-[11px] leading-5" dir="ltr">
                      {shown.map((ln) => (
                        <label key={ln.k} className="flex items-center gap-2 cursor-pointer rounded px-1 hover:bg-white/5">
                          <input type="checkbox" data-line="" checked={picked.has(ln.k)} onChange={() => p.onFlip(ln.k)} aria-label={`${t(ln.kind)}: ${ln.text}`} className="shrink-0" />
                          <span className={`shrink-0 ${ln.sign === '+' ? 'text-emerald-400' : 'text-rose-400'}`} aria-hidden>{ln.sign}</span>
                          <span className="truncate text-zinc-300 whitespace-pre">{ln.text || ' '}</span>
                        </label>
                      ))}
                    </div>
                    {big && page && page.h === i && (
                      <div className="flex items-center gap-1 pt-1 font-sans text-[11px] text-zinc-400">
                        <button type="button" className="btn-ghost" disabled={page.loading || page.offset === 0} onClick={() => p.onPage(i, Math.max(0, page.offset - PAGE))}>{t('ggtPrev')}</button>
                        <span className="tabular-nums">{page.loading ? <Loader2 size={12} className="inline animate-spin" /> : t('ggtPageOf').replace('{a}', String(Math.floor(page.offset / PAGE) + 1)).replace('{b}', String(Math.max(1, Math.ceil((page.total || total) / PAGE))))}</span>
                        <button type="button" className="btn-ghost" disabled={page.loading || page.offset + PAGE >= (page.total || total)} onClick={() => p.onPage(i, page.offset + PAGE)}>{t('ggtNext')}</button>
                        <button type="button" className="btn-ghost" disabled={page.loading || shown.length === 0} onClick={() => p.onSetPicked([...picked, ...shown.map((r) => r.k)])}>{t('ggtSelPage')}</button>
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-1 pt-1 font-sans">
                      <button type="button" className="btn-ghost" onClick={() => p.onSetPicked(allKeys(h))}>{t('glSelAll')}</button>
                      <button type="button" className="btn-ghost" onClick={() => p.onSetPicked([])} disabled={picked.size === 0}>{t('glSelNone')}</button>
                      <span className="tabular-nums text-zinc-500">{t('glSelCount').replace('{n}', String(picked.size))}</span>
                      <span className="flex-1" />
                      {!staged && !wholeKind && (
                        <button type="button" className="btn-ghost text-rose-300" disabled={picked.size === 0 || busy !== null} onClick={() => p.onApplyLines('discard')}>{t('glDiscardSel')}</button>
                      )}
                      <button type="button" className="btn-ghost" disabled={picked.size === 0 || busy !== null} onClick={() => p.onApplyLines(staged ? 'unstage' : 'stage')}>
                        {busy === 'lines' ? <Loader2 size={12} className="inline animate-spin" /> : null} {staged ? t('glUnstageSel') : t('glStageSel')}
                      </button>
                    </div>
                    <div className="pb-1 text-[10.5px] text-zinc-500">{t('glLinesHint')}</div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export const DiffHunks: React.FC<Props> = ({ repo, path, staged, original, modified, onReveal, diffEditor, inline }) => {
  const api = typeof window !== 'undefined' ? window.electronAPI : undefined;
  const { confirm, dialog } = useConfirm();
  const [res, setRes] = useState<GitHunksResult | null>(null);
  const [busy, setBusy] = useState<number | 'all' | 'lines' | null>(null);
  // Satır seçimi: açık blok + seçili satırlar ('r:<n>' kaldırılan, 'a:<n>' eklenen)
  const [lineOpen, setLineOpen] = useState<number | null>(null);
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  const [page, setPage] = useState<Page | null>(null);
  // Kenar çubuğu seçimi (blok:tür:satır anahtarları) ve ekran okuyucu duyurusu
  const [gpicked, setGpicked] = useState<Set<string>>(() => new Set());
  const [live, setLive] = useState('');
  const anchor = useRef<string | null>(null);
  const toggleBtn = useRef<HTMLButtonElement | null>(null);
  const linesRef = useRef<HTMLDivElement | null>(null);
  const [msg, setMsg] = useState('');
  const [open, setOpen] = useState(readOpen);
  const seq = useRef(0); // geç gelen eski yanıtlar yok sayılır
  const pageSeq = useRef(0);

  const load = useCallback(async () => {
    if (!api?.gitHunks) return;
    const mine = ++seq.current;
    const r = await api.gitHunks(repo, { path, staged, lines: true });
    if (mine === seq.current) setRes(r);
  }, [api, repo, path, staged]);

  // Mesaj yalnız dosya/taraf değişince ya da yeni bir işlem başlayınca silinir; liste yenilenince (başarı mesajı dahil) kalır
  useEffect(() => { setMsg(''); }, [path, staged]);
  useEffect(() => { void load(); }, [load, original, modified]);
  // Dosya/taraf ya da blok listesi (damga) değişince seçim geçersizdir
  useEffect(() => { setLineOpen(null); setPicked(new Set()); setPage(null); pageSeq.current++; setGpicked(new Set()); anchor.current = null; }, [path, staged, res?.stamp]);
  useEffect(() => () => { seq.current++; pageSeq.current++; }, []);

  const hunkList = res?.hunks;
  const map = useMemo(() => buildPickMap(hunkList ?? []), [hunkList]);
  const hasLinesApi = typeof api?.gitApplyLines === 'function';
  const gutterOk = !!diffEditor && hasLinesApi && res?.supported !== false && (res?.hunks?.length ?? 0) > 0;

  const toggle = () => {
    const v = !open;
    setOpen(v);
    try { localStorage.setItem(STORE_KEY, v ? '1' : '0'); } catch { /* depolama kapalı */ }
  };

  const apply = async (indices: number[], who: number | 'all') => {
    if (!api?.gitApplyHunks || !res?.stamp || busy !== null) return;
    setBusy(who);
    setMsg('');
    try {
      const r = await applyHunksRequest(api, repo, { path, staged, indices, stamp: res.stamp });
      if (!r.ok) setMsg(r.msg);
    } finally {
      setBusy(null);
      await load(); // başarıda da başarısızlıkta da liste gerçek duruma getirilir
    }
  };

  const loadPage = async (h: number, offset: number) => {
    if (!api?.gitHunkLines || !res?.stamp) return;
    const mine = ++pageSeq.current;
    setPage((cur) => ({ h, offset, total: cur && cur.h === h ? cur.total : 0, items: cur && cur.h === h ? cur.items : [], loading: true, error: false }));
    let r: Awaited<ReturnType<NonNullable<typeof api.gitHunkLines>>> | null = null;
    try { r = await api.gitHunkLines(repo, { path, staged, stamp: res.stamp, h, offset, limit: PAGE }); } catch { r = null; }
    if (mine !== pageSeq.current) return;
    if (!r || !r.success) {
      setPage({ h, offset, total: 0, items: [], loading: false, error: true });
      if (r?.stderr === 'stale') void load(); // liste eskidi: yenile (seçim damgayla sıfırlanır)
      return;
    }
    setPage({ h, offset, total: r.total ?? 0, items: r.items ?? [], loading: false, error: false });
  };

  const openLines = (i: number) => {
    setPicked(new Set());
    const close = lineOpen === i;
    setLineOpen(close ? null : i);
    setPage(null);
    pageSeq.current++;
    const h = res?.hunks?.[i];
    if (!close && h && !h.removedLines) void loadPage(i, 0);
  };
  const flip = (k: string) => setPicked((cur) => { const n = new Set(cur); if (n.has(k)) n.delete(k); else n.add(k); return n; });

  const finishLines = async (r: { ok: boolean; msg: string }) => {
    setMsg(r.msg);
    setBusy(null);
    setLineOpen(null);
    setPicked(new Set());
    setGpicked(new Set());
    anchor.current = null;
    setPage(null);
    await load();
  };
  const applyLines = async (mode: 'stage' | 'unstage' | 'discard') => {
    if (!api?.gitApplyLines || !res?.stamp || busy !== null || lineOpen === null || picked.size === 0) return;
    if (mode === 'discard' && !(await confirm(t('glDiscardConfirm').replace('{n}', String(picked.size)), { danger: true, confirmLabel: t('glDiscardSel') }))) return;
    const pick = (c: 'r' | 'a') => [...picked].filter((k) => k[0] === c).map((k) => Number(k.slice(2)));
    setBusy('lines');
    setMsg('');
    await finishLines(await applyLinesRequest(api, repo, { path, mode, stamp: res.stamp, selection: [{ h: lineOpen, r: pick('r'), a: pick('a') }], count: picked.size }));
  };
  // Kenar çubuğu seçimini uygula (birden çok blok olabilir; yama yine ana süreçte üretilir)
  const applyGutter = async (mode: 'stage' | 'unstage' | 'discard') => {
    if (!api?.gitApplyLines || !res?.stamp || busy !== null) return;
    if (gpicked.size === 0) return;
    if (mode === 'discard' && !(await confirm(t('glDiscardConfirm').replace('{n}', String(gpicked.size)), { danger: true, confirmLabel: t('ggtDiscard') }))) return;
    setBusy('lines');
    setMsg('');
    await finishLines(await applyLinesRequest(api, repo, { path, mode, stamp: res.stamp, selection: toSelection(gpicked), count: gpicked.size }));
  };

  // Kenar çubuğu: tıklama/klavye olayları her zaman en güncel durumu görür (editör olayları bir kez bağlanır)
  const latest = useRef({ pick: (_t: PickTarget, _r: boolean) => {}, none: () => {}, apply: () => {}, clear: () => {} });
  latest.current = {
    pick: (tg, range) => {
      if (busy !== null) return;
      const was = gpicked.has(tg.key);
      let next: Set<string>;
      let said: string;
      if (range) {
        const r = addRange(gpicked, map.order, anchor.current, tg.key);
        next = r.picked;
        said = t('ggtRange').replace('{a}', String(r.added)).replace('{n}', String(next.size));
      } else {
        next = toggleKey(gpicked, tg.key);
        said = (was ? t('ggtOff') : t('ggtOn')).replace('{line}', String(tg.line)).replace('{kind}', t(tg.kind === 'a' ? 'ggtKindAdded' : 'ggtKindRemoved')).replace('{n}', String(next.size));
      }
      anchor.current = tg.key;
      setGpicked(next);
      setLive(said);
    },
    none: () => setLive(t('ggtNoLine')),
    apply: () => { if (gpicked.size > 0) void applyGutter(staged ? 'unstage' : 'stage'); },
    clear: () => { if (gpicked.size > 0) { setGpicked(new Set()); anchor.current = null; setLive(t('ggtCleared')); } }
  };
  const ctlRef = useRef<GutterController | null>(null);
  useEffect(() => {
    if (!gutterOk || !diffEditor) return;
    let ctl: GutterController | null = null;
    try {
      ctl = attachDiffGutter(diffEditor as never, { toggle: t('ggtPickTip'), range: t('ggtPickTip') + ' · Shift', apply: t('ggtStage'), clear: t('ggtClear') }, {
        onToggle: (tg, range) => latest.current.pick(tg, range),
        onNoLine: () => latest.current.none(),
        onApply: () => latest.current.apply(),
        onClear: () => latest.current.clear()
      });
    } catch { ctl = null; /* editör henüz hazır değil ya da kapanmış */ }
    ctlRef.current = ctl;
    return () => { ctl?.dispose(); ctlRef.current = null; };
  }, [diffEditor, gutterOk]);
  useEffect(() => { ctlRef.current?.render(map, pruneKeys(gpicked, hunkList ?? []), t('ggtPickTip')); }, [map, gpicked, hunkList, diffEditor, gutterOk]);

  // Klavye: ↑/↓ satır onay kutuları arasında gezer, Ctrl+Enter uygular, Esc kapatır (odak açma düğmesine döner)
  const onLinesKey = (e: React.KeyboardEvent) => {
    const boxes = [...(linesRef.current?.querySelectorAll<HTMLInputElement>('input[data-line]') ?? [])];
    const at = boxes.indexOf(document.activeElement as HTMLInputElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (at < 0) return;
      e.preventDefault();
      boxes[Math.max(0, Math.min(boxes.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))]?.focus();
    } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      void applyLines(staged ? 'unstage' : 'stage');
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setLineOpen(null);
      toggleBtn.current?.focus();
    }
  };

  return (
    <>
      <DiffHunksView
        res={res}
        staged={staged}
        inline={inline}
        open={open}
        busy={busy}
        msg={msg}
        live={live}
        hasLinesApi={hasLinesApi}
        hasPagingApi={typeof api?.gitHunkLines === 'function'}
        lineOpen={lineOpen}
        picked={picked}
        page={page}
        gutterPicked={gpicked}
        gutterEnabled={gutterOk}
        onToggleOpen={toggle}
        onReveal={onReveal}
        onApply={(i, who) => void apply(i, who)}
        onOpenLines={openLines}
        onFlip={flip}
        onSetPicked={(keys) => setPicked(new Set(keys))}
        onApplyLines={(m) => void applyLines(m)}
        onApplyGutter={(m) => void applyGutter(m)}
        onClearGutter={() => latest.current.clear()}
        onPage={(h, o) => void loadPage(h, o)}
        onLinesKey={onLinesKey}
        linesRef={linesRef}
        toggleBtn={toggleBtn}
      />
      {dialog}
    </>
  );
};
