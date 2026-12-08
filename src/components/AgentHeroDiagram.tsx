import { useEffect, useState } from 'react';
import { FileCode2, MessageSquare, SquareTerminal, PanelsTopLeft, Bot } from 'lucide-react';
import { t } from '../i18n/uiText';

const PANES = [MessageSquare, FileCode2, SquareTerminal] as const;
const LINES = [[70, 90, 55], [85, 60, 75], [50, 80, 40]] as const;

/** Karşılama şeması: Editör penceresinden Agent Window'a geçiş. Üzerine gelince büyür, tıklayınca bölmeler sırayla vurgulanır; kendi kendine de döner. */
export function AgentHeroDiagram() {
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);
  const [flip, setFlip] = useState(false);
  useEffect(() => {
    if (hold || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % PANES.length), 2600);
    return () => window.clearInterval(id);
  }, [hold]);
  return (
    <button
      type="button" aria-hidden tabIndex={-1}
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
      onClick={() => { setFlip((f) => !f); setActive((a) => (a + 1) % PANES.length); }}
      data-flip={flip}
      className="aw-hero pointer-events-auto hidden @md:flex items-center gap-3 cursor-pointer select-none bg-transparent border-0 p-0 text-[10.5px] text-zinc-300"
    >
      <div className="aw-hero-card w-44 @2xl:w-52 rounded-lg border border-zinc-700/70">
        <div className="flex items-center gap-1.5 px-2.5 py-2 border-b border-zinc-700/70 truncate"><PanelsTopLeft size={12} className="text-zinc-500" />{t('aiEditorWindow')}</div>
        <div className="p-1.5 flex flex-col gap-1">
          {[80, 55, 68, 40].map((w, i) => <div key={i} className="aw-hero-line h-1.5 rounded-full bg-zinc-700/60" style={{ width: `${w}%`, '--i': i } as React.CSSProperties} />)}
        </div>
      </div>
      <span className="aw-hero-arrow text-zinc-500 text-[13px]" data-flip={flip}>→</span>
      <div className="aw-hero-card w-64 @2xl:w-80 rounded-lg border border-zinc-700/70">
        <div className="flex items-center gap-1.5 px-2.5 py-2 border-b border-zinc-700/70 truncate"><Bot size={12} className="text-indigo-300" />Agent Window</div>
        <div className="p-1.5 flex gap-1.5">
          {PANES.map((Icon, p) => (
            <div key={p} data-on={active === p} className="aw-hero-pane flex-1 rounded-md border border-zinc-700/60 p-1.5 flex flex-col gap-1">
              <Icon size={12} className="aw-hero-ico text-zinc-500" />
              {LINES[p].map((w, i) => <div key={i} className="h-1.5 rounded-full bg-zinc-700/60" style={{ width: `${w}%` }} />)}
            </div>
          ))}
        </div>
      </div>
    </button>
  );
}
