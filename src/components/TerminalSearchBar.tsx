import React, { useEffect, useRef, useState } from 'react';
import { CaseSensitive, ChevronDown, ChevronUp, Regex, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextGitExtras';
import { FIND_MAX, findInLines, firstAtOrAfter, stepIndex, type FindMatch, type FindResult } from '../services/terminalSearch';

/**
 * Terminal çıktısında arama çubuğu (Ctrl+F). Sunucu/xterm bilmez: satırları `collect` verir, seçileni `reveal` gösterir.
 * Enter / Shift+Enter: sonraki / önceki; Esc: kapat. Sayaç `role="status"` ile okunur. Veri cihazdan çıkmaz.
 */
interface Props {
  collect: () => { lines: string[]; top: number };
  reveal: (m: FindMatch | null) => void;
  onClose: () => void;
  /** Bölünmüş görünümde sol terminalin arama çubuğu ortadan önce biter. */
  anchor?: 'end' | 'mid';
}

const toggle = (on: boolean) => `p-1 rounded motion-press ${on ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800'}`;
const btn = 'p-1 rounded motion-press text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-transparent';

export const TerminalSearchBar: React.FC<Props> = ({ collect, reveal, onClose, anchor = 'end' }) => {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [cs, setCs] = useState(false);
  const [re, setRe] = useState(false);
  const [res, setRes] = useState<FindResult>({ matches: [], capped: false, invalid: false });
  const [idx, setIdx] = useState(-1);
  // Seçim yenilemesi yalnız sorgu/seçenek değişince; reveal kimliği değişse de tekrar aramayız
  const revealRef = useRef(reveal); revealRef.current = reveal;
  const collectRef = useRef(collect); collectRef.current = collect;

  useEffect(() => { input.current?.focus(); input.current?.select(); }, []);
  useEffect(() => {
    const { lines, top } = collectRef.current();
    const r = findInLines(lines, query, { caseSensitive: cs, regex: re });
    setRes(r);
    const i = firstAtOrAfter(r.matches, top);
    setIdx(i);
    revealRef.current(i >= 0 ? r.matches[i] : null);
  }, [query, cs, re]);

  const step = (dir: 1 | -1) => {
    const i = stepIndex(idx, res.matches.length, dir);
    setIdx(i);
    revealRef.current(i >= 0 ? res.matches[i] : null);
  };
  const n = res.matches.length;
  const label = !query ? '' : res.invalid ? t('gxFindBadRegex') : n === 0 ? t('gxFindNone') : `${idx + 1}/${n}${res.capped ? '+' : ''}`;

  return (
    <div role="search" aria-label={t('gxFindLabel')} dir="ltr" className={`absolute top-1 ${anchor === 'mid' ? 'end-[calc(50%+0.75rem)]' : 'end-3'} z-10 flex items-center gap-0.5 rounded-md border border-zinc-700/80 bg-nv-side px-1 py-0.5 text-xs`}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); } }}>
      <input ref={input} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('gxFindPlaceholder')} aria-label={t('gxFindLabel')} aria-invalid={res.invalid || undefined} spellCheck={false} maxLength={200}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); step(e.shiftKey ? -1 : 1); } }}
        className={`w-40 bg-nv-editor rounded px-1.5 py-0.5 text-zinc-200 outline-none border ${res.invalid ? 'border-rose-500' : 'border-transparent focus:border-indigo-500'}`} />
      <button type="button" className={toggle(cs)} aria-pressed={cs} title={t('gxFindCase')} aria-label={t('gxFindCase')} onClick={() => setCs(!cs)}><CaseSensitive size={14} /></button>
      <button type="button" className={toggle(re)} aria-pressed={re} title={t('gxFindRegex')} aria-label={t('gxFindRegex')} onClick={() => setRe(!re)}><Regex size={14} /></button>
      <span role="status" aria-live="polite" title={res.capped ? `${FIND_MAX}+` : undefined} className={`min-w-12 px-1 text-center font-mono text-[10.5px] tabular-nums ${res.invalid || (query && n === 0) ? 'text-rose-300' : 'text-zinc-400'}`}>{label}</span>
      <button type="button" className={btn} disabled={n === 0} title={t('gxFindPrev')} aria-label={t('gxFindPrev')} onClick={() => step(-1)}><ChevronUp size={14} /></button>
      <button type="button" className={btn} disabled={n === 0} title={t('gxFindNext')} aria-label={t('gxFindNext')} onClick={() => step(1)}><ChevronDown size={14} /></button>
      <button type="button" className={btn} title={t('gxFindClose')} aria-label={t('gxFindClose')} onClick={onClose}><X size={14} /></button>
    </div>
  );
};

export default TerminalSearchBar;
