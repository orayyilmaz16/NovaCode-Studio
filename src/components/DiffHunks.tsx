import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, ListChecks, Loader2, Minus, Plus } from 'lucide-react';
import type { GitHunk, GitHunksResult } from '../types';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import '../i18n/uiTextGitLocal';
import '../i18n/uiTextGitLines';

/**
 * Fark sekmesinin altındaki "Değişiklik blokları" çubuğu: dosyanın tamamını değil, yalnız seçilen bloğu sahneler
 * (çalışma ağacı farkında) ya da sahneden çıkarır (sahne farkında). Bloklar ana süreçte `git diff -U0` ile üretilir;
 * buradan yalnız blok numaraları ve listelendiği andaki damga gider (eski damga → 'stale', hiçbir şey yazılmaz).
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
}

const STORE_KEY = 'nova.git.hunksOpen';
const readOpen = () => { try { return localStorage.getItem(STORE_KEY) !== '0'; } catch { return true; } };

function rangeLabel(h: GitHunk): string {
  if (h.newLines === 0) return t('scmHunkRemovedAt').replace('{a}', String(h.newStart));
  if (h.newLines === 1) return t('scmHunkLine').replace('{a}', String(h.newStart));
  return t('scmHunkRange').replace('{a}', String(h.newStart)).replace('{b}', String(h.newStart + h.newLines - 1));
}

export const DiffHunks: React.FC<Props> = ({ repo, path, staged, original, modified, onReveal }) => {
  const api = typeof window !== 'undefined' ? window.electronAPI : undefined;
  const [res, setRes] = useState<GitHunksResult | null>(null);
  const [busy, setBusy] = useState<number | 'all' | 'lines' | null>(null);
  // Satır seçimi: açık blok + seçili satırlar ('r:<n>' kaldırılan, 'a:<n>' eklenen)
  const [lineOpen, setLineOpen] = useState<number | null>(null);
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  const toggleBtn = useRef<HTMLButtonElement | null>(null);
  const linesRef = useRef<HTMLDivElement | null>(null);
  const [msg, setMsg] = useState('');
  const [open, setOpen] = useState(readOpen);
  const seq = useRef(0); // geç gelen eski yanıtlar yok sayılır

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
  useEffect(() => { setLineOpen(null); setPicked(new Set()); }, [path, staged, res?.stamp]);
  useEffect(() => () => { seq.current++; }, []);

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
      const r = await api.gitApplyHunks(repo, { path, staged, indices, stamp: res.stamp });
      if (!r.success) setMsg(r.stderr === 'stale' ? t('scmHunkStale') : r.stderr === 'trust-required' ? t('scmHunkTrust') : t('scmHunkFail'));
    } catch {
      setMsg(t('scmHunkFail'));
    } finally {
      setBusy(null);
      await load(); // başarıda da başarısızlıkta da liste gerçek duruma getirilir
    }
  };

  const openLines = (i: number) => {
    setPicked(new Set());
    setLineOpen((cur) => (cur === i ? null : i));
  };
  const flip = (k: string) => setPicked((cur) => { const n = new Set(cur); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const applyLines = async (mode: 'stage' | 'unstage' | 'discard') => {
    if (!api?.gitApplyLines || !res?.stamp || busy !== null || lineOpen === null || picked.size === 0) return;
    if (mode === 'discard' && !window.confirm(t('glDiscardConfirm').replace('{n}', String(picked.size)))) return;
    const pick = (c: 'r' | 'a') => [...picked].filter((k) => k[0] === c).map((k) => Number(k.slice(2)));
    setBusy('lines');
    setMsg('');
    try {
      const r = await api.gitApplyLines(repo, { path, mode, stamp: res.stamp, selection: [{ h: lineOpen, r: pick('r'), a: pick('a') }] });
      if (r.success) setMsg(t('glApplied').replace('{n}', String(r.lines ?? picked.size)) + (r.eol ? ' ' + t(r.eol === 'mixed' ? 'gwEolMixed' : 'gwEolMismatch') : ''));
      else setMsg(r.stderr === 'stale' ? t('scmHunkStale') : r.stderr === 'trust-required' ? t('scmHunkTrust') : r.stderr === 'secret-file' ? t('gwSecretFile') : t('glPatchFail'));
    } catch {
      setMsg(t('glPatchFail'));
    } finally {
      setBusy(null);
      setLineOpen(null);
      setPicked(new Set());
      await load();
    }
  };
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

  if (!api?.gitHunks || !res || !res.success) return null;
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

  return (
    <div className="border-b border-nv-border bg-nv-editor text-[12px] shrink-0 select-none">
      <div className="flex items-center h-7 ps-2 pe-3 gap-1 text-zinc-400">
        <button onClick={toggle} aria-expanded={open} title={t('scmHunks')} className="motion-press flex items-center gap-1 h-full min-w-0 rounded px-1 hover:text-zinc-200">
          {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          <span className="font-semibold uppercase tracking-wider text-[11px]">{t('scmHunks')}</span>
          <span className="tabular-nums text-zinc-500">{hunks.length}</span>
        </button>
        <span className="flex-1" />
        {hunks.length > 1 && !wholeKind && (
          <button
            onClick={() => void apply(hunks.map((_, i) => i), 'all')}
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
      {open && (
        <ul className={`${lineOpen !== null ? 'max-h-72' : 'max-h-40'} overflow-y-auto pb-1`}>
          {hunks.map((h, i) => (
            <li key={`${h.oldStart}:${h.newStart}:${i}`}>
              <div className="group flex items-center gap-2 h-7 ps-3 pe-3 hover:bg-white/5">
                <button
                  onClick={() => onReveal?.(Math.max(1, h.newStart))}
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
                {typeof api.gitApplyLines === 'function' && (
                  <button
                    ref={lineOpen === i ? toggleBtn : undefined}
                    onClick={() => openLines(i)}
                    aria-expanded={lineOpen === i}
                    title={!h.removedLines || !h.addedLines ? t('glLinesBig') : lineOpen === i ? t('glCollapseLines') : t('glExpandLines')}
                    aria-label={`${lineOpen === i ? t('glCollapseLines') : t('glExpandLines')}: ${rangeLabel(h)}`}
                    disabled={busy !== null || !h.removedLines || !h.addedLines}
                    className="icon-btn motion-press shrink-0 disabled:opacity-40"
                  >
                    <ListChecks size={14} />
                  </button>
                )}
                {!wholeKind && <button
                  onClick={() => void apply([i], i)}
                  disabled={busy !== null}
                  title={actionTip}
                  aria-label={`${actionTip}: ${rangeLabel(h)}`}
                  className="icon-btn motion-press shrink-0 disabled:opacity-40"
                >
                  {busy === i ? <Loader2 size={14} className="animate-spin" /> : <Icon size={14} />}
                </button>}
              </div>
              {lineOpen === i && h.removedLines && h.addedLines && (
                <div ref={linesRef} role="group" aria-label={`${t('glExpandLines')}: ${rangeLabel(h)}`} onKeyDown={onLinesKey} className="ms-3 me-3 mb-1 border-s border-nv-border ps-2">
                  <div className="max-h-40 overflow-y-auto font-mono text-[11px] leading-5" dir="ltr">
                    {[...h.removedLines.map((text, n) => ({ k: `r:${n}`, sign: '−', text, kind: 'glLineRemoved' as const })), ...h.addedLines.map((text, n) => ({ k: `a:${n}`, sign: '+', text, kind: 'glLineAdded' as const }))].map((ln) => (
                      <label key={ln.k} className="flex items-center gap-2 cursor-pointer rounded px-1 hover:bg-white/5">
                        <input type="checkbox" data-line="" checked={picked.has(ln.k)} onChange={() => flip(ln.k)} aria-label={`${t(ln.kind)}: ${ln.text}`} className="shrink-0" />
                        <span className={`shrink-0 ${ln.sign === '+' ? 'text-emerald-400' : 'text-rose-400'}`} aria-hidden>{ln.sign}</span>
                        <span className="truncate text-zinc-300 whitespace-pre">{ln.text || ' '}</span>
                      </label>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1 pt-1 font-sans">
                    <button type="button" className="btn-ghost" onClick={() => setPicked(new Set([...h.removedLines!.map((_, n) => `r:${n}`), ...h.addedLines!.map((_, n) => `a:${n}`)]))}>{t('glSelAll')}</button>
                    <button type="button" className="btn-ghost" onClick={() => setPicked(new Set())} disabled={picked.size === 0}>{t('glSelNone')}</button>
                    <span className="tabular-nums text-zinc-500">{t('glSelCount').replace('{n}', String(picked.size))}</span>
                    <span className="flex-1" />
                    {!staged && !wholeKind && (
                      <button type="button" className="btn-ghost text-rose-300" disabled={picked.size === 0 || busy !== null} onClick={() => void applyLines('discard')}>{t('glDiscardSel')}</button>
                    )}
                    <button type="button" className="btn-ghost" disabled={picked.size === 0 || busy !== null} onClick={() => void applyLines(staged ? 'unstage' : 'stage')}>
                      {busy === 'lines' ? <Loader2 size={12} className="inline animate-spin" /> : null} {staged ? t('glUnstageSel') : t('glStageSel')}
                    </button>
                  </div>
                  <div className="pb-1 text-[10.5px] text-zinc-500">{t('glLinesHint')}</div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
