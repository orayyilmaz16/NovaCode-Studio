import { useEffect, useRef, useState } from 'react';
import { Palette, RotateCcw } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';
import { ACCENTS, ACCENT_HEX, resetChatPrefs, setChatPrefs, useChatPrefs, type ChatPrefs } from '../services/chatPrefs';
import { onRadioKeyDown, radioTab } from '../services/radioNav';

// Sohbet görünümünü özelleştirme: genişlik, yazı boyutu, yoğunluk, balon biçimi, vurgu rengi. Anında uygulanır.
function Seg<K extends keyof ChatPrefs>({ label, k, items, value }: { label: string; k: K; items: { v: ChatPrefs[K]; text: string }[]; value: ChatPrefs[K] }) {
  return (
    <div>
      <div className="mb-1 text-[11px] text-zinc-500">{label}</div>
      <div className="grid gap-0.5 p-0.5 rounded-lg bg-nv-input/60" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }} onKeyDown={onRadioKeyDown} role="radiogroup" aria-label={label}>
        {items.map((it, ix) => (
          <button key={String(it.v)} type="button" role="radio" aria-checked={value === it.v} tabIndex={radioTab(ix, items.findIndex((x) => x.v === value))} onClick={() => setChatPrefs({ [k]: it.v } as Partial<ChatPrefs>)}
            className={`h-7 rounded-md text-[12px] truncate px-1 motion-press ${value === it.v ? 'bg-indigo-500/25 text-indigo-50' : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.06]'}`}>{it.text}</button>
        ))}
      </div>
    </div>
  );
}

export function ChatAppearance() {
  const p = useChatPrefs();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey, true); };
  }, [open]);
  return (
    <div ref={box} className="relative shrink-0">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="dialog" aria-expanded={open} title={t('chatPrefTitle')} aria-label={t('chatPrefTitle')}
        className="size-7 rounded-md flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-nv-hover aria-expanded:bg-white/[0.08] aria-expanded:text-zinc-100 motion-press"><Palette size={15} /></button>
      {open && (
        <div role="dialog" aria-label={t('chatPrefTitle')} className="aw-pop float-card absolute end-0 top-full mt-1.5 z-50 w-72 max-w-[85vw] rounded-[var(--r-lg)] border border-nv-border bg-nv-side p-3 space-y-3 text-[12.5px]">
          <div className="flex items-center">
            <span className="flex-1 font-medium text-zinc-100">{t('chatPrefTitle')}</span>
            <button type="button" onClick={resetChatPrefs} title={t('chatPrefReset')} aria-label={t('chatPrefReset')} className="size-6 rounded flex items-center justify-center text-zinc-500 hover:text-zinc-200 hover:bg-white/10 motion-press"><RotateCcw size={13} /></button>
          </div>
          <Seg label={t('chatPrefWidth')} k="width" value={p.width} items={[{ v: 'cozy', text: t('chatPrefCozy') }, { v: 'wide', text: t('chatPrefWide') }, { v: 'full', text: t('chatPrefFull') }]} />
          <Seg label={t('chatPrefSize')} k="size" value={p.size} items={[{ v: 's', text: 'A−' }, { v: 'm', text: 'A' }, { v: 'l', text: 'A+' }]} />
          <Seg label={t('chatPrefDensity')} k="density" value={p.density} items={[{ v: 'compact', text: t('chatPrefCompact') }, { v: 'cozy', text: t('chatPrefNormal') }, { v: 'roomy', text: t('chatPrefRoomy') }]} />
          <Seg label={t('chatPrefBubbles')} k="bubbles" value={p.bubbles} items={[{ v: 'soft', text: t('chatPrefSoft') }, { v: 'flat', text: t('chatPrefFlat') }]} />
          <div>
            <div className="mb-1 text-[11px] text-zinc-500">{t('chatPrefAccent')}</div>
            <div className="flex items-center gap-2" role="radiogroup" aria-label={t('chatPrefAccent')} onKeyDown={onRadioKeyDown}>
              {ACCENTS.map((a, ix) => (
                <button key={a} type="button" role="radio" aria-checked={p.accent === a} tabIndex={radioTab(ix, ACCENTS.indexOf(p.accent))} aria-label={a} onClick={() => setChatPrefs({ accent: a })}
                  style={{ background: ACCENT_HEX[a][3] }} className={`size-6 rounded-full motion-press ${p.accent === a ? 'ring-2 ring-offset-2 ring-offset-[var(--color-nv-side)] ring-white/80' : 'opacity-80 hover:opacity-100'}`} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
