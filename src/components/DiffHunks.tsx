import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Loader2, Minus, Plus } from 'lucide-react';
import type { GitHunk, GitHunksResult } from '../types';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';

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
  const [busy, setBusy] = useState<number | 'all' | null>(null);
  const [msg, setMsg] = useState('');
  const [open, setOpen] = useState(readOpen);
  const seq = useRef(0); // geç gelen eski yanıtlar yok sayılır

  const load = useCallback(async () => {
    if (!api?.gitHunks) return;
    const mine = ++seq.current;
    const r = await api.gitHunks(repo, { path, staged });
    if (mine === seq.current) setRes(r);
  }, [api, repo, path, staged]);

  useEffect(() => { setMsg(''); void load(); }, [load, original, modified]);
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

  if (!api?.gitHunks || !res || !res.success) return null;
  const hunks = res.hunks ?? [];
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
        {hunks.length > 1 && (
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
      {msg && <div role="status" className="px-3 pb-1 text-[11px] text-amber-300">{msg}</div>}
      {open && (
        <ul className="max-h-40 overflow-y-auto pb-1">
          {hunks.map((h, i) => (
            <li key={`${h.oldStart}:${h.newStart}:${i}`} className="group flex items-center gap-2 h-7 ps-3 pe-3 hover:bg-white/5">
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
              <button
                onClick={() => void apply([i], i)}
                disabled={busy !== null}
                title={actionTip}
                aria-label={`${actionTip}: ${rangeLabel(h)}`}
                className="icon-btn motion-press shrink-0 disabled:opacity-40"
              >
                {busy === i ? <Loader2 size={14} className="animate-spin" /> : <Icon size={14} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
