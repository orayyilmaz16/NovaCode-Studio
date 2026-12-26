import React, { useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { useConfirm } from './ConfirmDialog';

// Yapısal arama/değiştirme (G64): desen = kod parçası ($AD / $$$AD yakalar). Önizleme diske dokunmaz; uygulama onaylıdır (ana süreç `confirmed` ister, dosyayı yeniden ayrıştırır).
type Hit = { path: string; rel: string; line: number; text: string; after?: string };
const PRESETS: { key: string; pattern: string; replacement: string }[] = [
  { key: 'ssP1', pattern: 'console.log($$$ARGS)', replacement: '' },
  { key: 'ssP2', pattern: 'try { $$$BODY } catch ($E) {}', replacement: '' },
  { key: 'ssP3', pattern: '$A == $B', replacement: '$A === $B' },
  { key: 'ssP4', pattern: 'var $X = $Y;', replacement: 'let $X = $Y;' },
];
const inp = 'w-full h-7 rounded bg-zinc-900 border border-nv-border px-2 text-[12px] text-zinc-200 font-mono';
const btn = 'h-7 px-2.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11.5px] motion-press disabled:opacity-40';

export const StructuralSearch: React.FC<{ onOpen: (path: string, line: number) => void; seed?: { pattern: string; replacement: string; n: number } | null }> = ({ onOpen, seed }) => {
  const api = typeof window === 'undefined' ? undefined : window.electronAPI?.search;
  const { confirm, dialog } = useConfirm();
  const [pattern, setPattern] = useState('');
  const [replacement, setReplacement] = useState('');
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [msg, setMsg] = useState('');
  const [trunc, setTrunc] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (seed) { setPattern(seed.pattern); setReplacement(seed.replacement); setHits(null); setMsg(''); } }, [seed]);
  if (!api?.structural) return null;
  const key = (h: Hit) => `${h.path}:${h.line}`;
  const run = async () => {
    setBusy(true); setMsg(''); setHits(null);
    const r = await api.structural!({ mode: 'preview', pattern, replacement: replacement || undefined });
    setBusy(false);
    if (r.error) { setMsg(t('ssErr').replace('{e}', r.error)); return; }
    setHits(r.results); setTrunc(r.truncated); setPicked(new Set(r.results.map(key)));
  };
  const applySel = async () => {
    if (!hits) return;
    const chosen = hits.filter((h) => picked.has(key(h)));
    if (!chosen.length || !(await confirm(t('ssConfirm').replace('{n}', String(chosen.length))))) return;
    const by = new Map<string, number[]>();
    for (const h of chosen) by.set(h.path, [...(by.get(h.path) ?? []), h.line]);
    setBusy(true);
    const r = await api.structural!({ mode: 'apply', pattern, replacement, confirmed: true, selection: [...by].map(([path, lines]) => ({ path, lines })) });
    setBusy(false);
    setMsg(r.success ? t('ssDone').replace('{n}', String(r.matches ?? 0)).replace('{files}', String(r.files ?? 0)) + (r.failed?.length ? ` (${r.failed.length} ✗)` : '') : t('ssErr').replace('{e}', r.error || '?'));
    setHits(null);
  };
  return (
    <details className="mt-1.5 text-[12px]" data-structural-search>
      <summary className="cursor-pointer select-none text-zinc-400 hover:text-zinc-200">{t('ssTitle')}</summary>
      <p className="mt-1 text-zinc-500 leading-relaxed">{t('ssHelp')}</p>
      <div className="mt-1 flex flex-wrap gap-1">{PRESETS.map((p) => <button key={p.key} type="button" className={btn} onClick={() => { setPattern(p.pattern); setReplacement(p.replacement); setHits(null); }}>{t(p.key as Parameters<typeof t>[0])}</button>)}</div>
      <input dir="ltr" className={`${inp} mt-1`} placeholder={t('ssPattern')} aria-label={t('ssPattern')} value={pattern} onChange={(e) => { setPattern(e.target.value); setHits(null); }} onKeyDown={(e) => { if (e.key === 'Enter' && pattern.trim()) void run(); }} />
      <input dir="ltr" className={`${inp} mt-1`} placeholder={t('ssReplace')} aria-label={t('ssReplace')} value={replacement} onChange={(e) => { setReplacement(e.target.value); setHits(null); }} />
      <div className="mt-1 flex gap-1.5"><button type="button" className={btn} disabled={busy || !pattern.trim()} onClick={() => void run()}>{t('ssRun')}</button>
        {hits && replacement && picked.size > 0 && <button type="button" className={btn} disabled={busy} onClick={() => void applySel()}>{t('ssApply')} ({picked.size})</button>}</div>
      {hits && <p className="mt-1 text-zinc-400">{t('ssCount').replace('{n}', String(hits.length))}{trunc ? ' · ' + t('ssTruncated') : ''}</p>}
      {hits && <ul className="mt-1 max-h-60 overflow-auto space-y-0.5">{hits.map((h) => (
        <li key={key(h)} className="flex items-start gap-1.5">
          {replacement && <input type="checkbox" className="mt-0.5" checked={picked.has(key(h))} onChange={(e) => setPicked((s) => { const n = new Set(s); if (e.target.checked) n.add(key(h)); else n.delete(key(h)); return n; })} />}
          <button type="button" className="text-start min-w-0" onClick={() => onOpen(h.path, h.line)}>
            <span className="text-zinc-500">{h.rel}:{h.line}</span>
            <code dir="ltr" className="block truncate text-zinc-200">{h.text}</code>
            {h.after !== undefined && <code dir="ltr" className="block truncate text-emerald-300/80">→ {h.after}</code>}
          </button>
        </li>))}</ul>}
      {msg && <p role="status" className="mt-1 text-amber-300">{msg}</p>}
      {dialog}
    </details>
  );
};
