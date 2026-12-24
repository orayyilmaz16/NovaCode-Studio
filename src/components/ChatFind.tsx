import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiChat';
import { cleanQuery, counterText, findAcrossParts, FIND_MAX_MATCHES, stepIndex, type FindPart } from '../services/chatSearch';

// Sohbet içi arama (Ctrl+F): ileti alanındaki görünen metinde eşleşmeleri CSS Özel Vurgu API'siyle (CSS.highlights) boyar;
// DOM'a işaret öğesi eklenmez, ileti metni ve akış bozulmaz. Metin düğümleri bloğa göre birleştirilip aranır (eşleşme kalın/kod/bağlantı sınırını aşabilir). Veri yalnız ekrandaki metindir.
const HL = 'nova-chat-find';
const HL_CUR = 'nova-chat-find-cur';
type HlRegistry = { set: (k: string, v: unknown) => void; delete: (k: string) => void };
const registry = (): HlRegistry | null => (typeof CSS !== 'undefined' ? (CSS as unknown as { highlights?: HlRegistry }).highlights ?? null : null);
const HighlightCtor = (): (new (...r: Range[]) => unknown) | null => (globalThis as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight ?? null;
const clearHl = () => { const r = registry(); r?.delete(HL); r?.delete(HL_CUR); };

const BLOCK_SEL = 'p,li,pre,h1,h2,h3,h4,h5,h6,td,th,blockquote,div,tr,br';

/** Kök içindeki iletilerin (".ai-msg") metinlerinde eşleşme aralıkları (Range) üretir; eşleşme satır içi öğeleri (kalın, kod, bağlantı) aşabilir. */
function collect(root: HTMLElement, query: string): Range[] {
  const out: Range[] = [];
  for (const msg of Array.from(root.querySelectorAll('.ai-msg'))) {
    const nodes: Text[] = [];
    const parts: FindPart[] = [];
    const walker = document.createTreeWalker(msg, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const text = n.nodeValue ?? '';
      if (!text) continue;
      nodes.push(n as Text);
      parts.push({ text, block: (n.parentElement?.closest(BLOCK_SEL)) ?? msg });
    }
    for (const m of findAcrossParts(parts, query, FIND_MAX_MATCHES - out.length)) {
      const r = document.createRange();
      r.setStart(nodes[m.startPart], m.startOffset); r.setEnd(nodes[m.endPart], m.endOffset);
      out.push(r);
    }
    if (out.length >= FIND_MAX_MATCHES) return out;
  }
  return out;
}

interface Props {
  rootRef: React.RefObject<HTMLElement | null>;
  /** Sohbet içeriği değişince (akış, yeni ileti) eşleşmeler yeniden hesaplanır. */
  dep: unknown;
  onClose: () => void;
}

export function ChatFind({ rootRef, dep, onClose }: Props) {
  const [query, setQuery] = useState('');
  const [cur, setCur] = useState(-1);
  const [count, setCount] = useState(0);
  const rangesRef = useRef<Range[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrolled = useRef('');
  const q = cleanQuery(query);

  useEffect(() => { inputRef.current?.focus(); inputRef.current?.select(); return clearHl; }, []);

  // Eşleşmeleri bul (sorgu ya da sohbet değişince); mevcut sıra korunur
  useEffect(() => {
    const root = rootRef.current;
    const ranges = root && q ? collect(root, q) : [];
    rangesRef.current = ranges;
    setCount(ranges.length);
    setCur((c) => (ranges.length === 0 ? -1 : c >= 0 && c < ranges.length ? c : 0));
  }, [q, dep, rootRef]);

  // Boyama + geçerli eşleşmeye kaydırma
  useEffect(() => {
    const reg = registry();
    const H = HighlightCtor();
    if (!reg || !H) return;
    const ranges = rangesRef.current;
    if (!ranges.length) { clearHl(); return; }
    reg.set(HL, new H(...ranges));
    if (cur >= 0 && ranges[cur]) {
      reg.set(HL_CUR, new H(ranges[cur]));
      // Yalnız sıra ya da sorgu değişince kaydır: akış sürerken görünüm yerinde kalır
      const key = `${cur}|${q}`;
      if (scrolled.current !== key) { scrolled.current = key; ranges[cur].startContainer.parentElement?.scrollIntoView({ block: 'center', behavior: 'auto' }); }
    } else reg.delete(HL_CUR);
  }, [cur, count, dep, q]);

  const step = useCallback((dir: 1 | -1) => setCur((c) => stepIndex(c, rangesRef.current.length, dir)), []);
  const none = q.length > 0 && count === 0;
  const btn = 'size-6 rounded flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-nv-hover motion-press disabled:opacity-40';

  return (
    <div role="search" aria-label={t('aixFind')} className="mx-3 mt-2 flex items-center gap-1 rounded-lg border border-nv-border bg-nv-input px-1.5 h-8 shrink-0">
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => { setQuery(e.target.value); setCur(-1); }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { e.preventDefault(); step(e.shiftKey ? -1 : 1); }
          else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); }
        }}
        spellCheck={false}
        maxLength={200}
        placeholder={t('aixFindPh')}
        aria-label={t('aixFind')}
        className="flex-1 min-w-0 bg-transparent outline-none text-[12px] text-zinc-100 px-1.5 placeholder:text-zinc-500"
      />
      <span aria-live="polite" className={`shrink-0 text-[11px] tabular-nums ${none ? 'text-rose-300' : 'text-zinc-500'}`}>{none ? t('aixFindNone') : counterText(cur, count)}</span>
      <button type="button" className={btn} onClick={() => step(-1)} disabled={count === 0} title={t('aixFindPrev')} aria-label={t('aixFindPrev')}><ChevronUp size={14} /></button>
      <button type="button" className={btn} onClick={() => step(1)} disabled={count === 0} title={t('aixFindNext')} aria-label={t('aixFindNext')}><ChevronDown size={14} /></button>
      <button type="button" className={btn} onClick={onClose} title={t('aixFindClose')} aria-label={t('aixFindClose')}><X size={13} /></button>
    </div>
  );
}
