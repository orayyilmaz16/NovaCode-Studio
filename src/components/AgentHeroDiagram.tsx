import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { Bot, Check, ChevronRight, FileCode2, Folder, Loader2, PanelsTopLeft, SquareTerminal } from 'lucide-react';
import { t } from '../i18n/uiText';

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const CODE = [62, 84, 48, 76, 58, 90]; // kod satırı genişlikleri (%)
const INDENT = [0, 1, 1, 2, 1, 0]; // girinti seviyesi
const STEPS = [0, 1, 2] as const; // ajan adımları

/** Fare konumuna göre hafif 3B eğim: yalnız CSS değişkenlerini günceller (yeniden çizim yok). */
function useTilt() {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || reduced()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`);
  };
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };
  return { ref, move, leave };
}

/** Editör penceresi: kod satırları sırayla "yazılır", imleç yanıp söner. Tıklayınca imleç sonraki satıra geçip yazar. */
function EditorCard({ onPulse }: { onPulse: () => void }) {
  const tilt = useTilt();
  const [line, setLine] = useState(2);
  const [paused, setPaused] = useState(false);
  const [file, setFile] = useState(0);
  useEffect(() => {
    if (paused || reduced()) return;
    const id = window.setInterval(() => setLine((l) => (l + 1) % CODE.length), 1700);
    return () => window.clearInterval(id);
  }, [paused]);
  return (
    <div
      ref={tilt.ref} onPointerMove={tilt.move} onPointerEnter={() => setPaused(true)} onPointerLeave={() => { tilt.leave(); setPaused(false); }}
      onClick={() => { setLine((l) => (l + 1) % CODE.length); onPulse(); }} data-kind="editor"
      className="aw-hero-card aw-hero-editor w-48 @2xl:w-56 rounded-xl border border-zinc-700/70 cursor-pointer select-none"
    >
      <div className="flex items-center gap-1.5 px-2.5 h-8 border-b border-zinc-700/70">
        <span className="flex gap-1" aria-hidden><i className="size-1.5 rounded-full bg-rose-400/70" /><i className="size-1.5 rounded-full bg-amber-400/70" /><i className="size-1.5 rounded-full bg-emerald-400/70" /></span>
        <PanelsTopLeft size={11} className="ms-1 text-zinc-500" />
        <span className="truncate text-[10.5px] text-zinc-300">{t('aiEditorWindow')}</span>
      </div>
      <div className="flex">
        <div className="w-14 shrink-0 border-e border-zinc-800 p-1.5 flex flex-col gap-1.5" aria-hidden>
          <span className="flex items-center gap-1 text-zinc-500"><Folder size={9} /><i className="h-1 flex-1 rounded-full bg-zinc-700/70" /></span>
          {[0, 1, 2].map((f) => (
            <button key={f} type="button" tabIndex={-1} onClick={(e) => { e.stopPropagation(); setFile(f); setLine(0); onPulse(); }} data-on={file === f} className="aw-hero-file ms-2 flex items-center gap-1 rounded px-1 py-0.5 text-zinc-500">
              <FileCode2 size={9} /><i className="h-1 flex-1 rounded-full bg-current opacity-50" />
            </button>
          ))}
        </div>
        <div className="flex-1 min-w-0 p-2 flex flex-col gap-1.5" key={file}>
          {CODE.map((w, i) => (
            <div key={i} className="aw-hero-code flex items-center h-2" data-cur={i === line} data-done={i < line} style={{ paddingInlineStart: `${INDENT[i] * 8}px` }}>
              <i className="aw-hero-ink block h-1.5 rounded-full" style={{ width: `${w - INDENT[i] * 10}%`, '--i': i } as CSSProperties} />
              {i === line && <i className="aw-hero-caret ms-0.5 block h-2.5 w-px bg-indigo-300" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Agent Window: istek → plan adımları sırayla tamamlanır → terminal ilerlemesi. Tıklayınca görev yeniden başlar. */
function AgentCard({ onPulse }: { onPulse: () => void }) {
  const tilt = useTilt();
  const [step, setStep] = useState(1);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || reduced()) return;
    const id = window.setInterval(() => setStep((s) => (s >= STEPS.length + 1 ? 0 : s + 1)), 1500);
    return () => window.clearInterval(id);
  }, [paused]);
  const done = step > STEPS.length;
  const pct = (Math.min(step, STEPS.length) / STEPS.length) * 100;
  return (
    <div
      ref={tilt.ref} onPointerMove={tilt.move} onPointerEnter={() => setPaused(true)} onPointerLeave={() => { tilt.leave(); setPaused(false); }}
      onClick={() => { setStep(0); onPulse(); }} data-kind="agent" data-done={done}
      className="aw-hero-card aw-hero-agent w-60 @2xl:w-72 rounded-xl border border-zinc-700/70 cursor-pointer select-none"
    >
      <div className="flex items-center gap-1.5 px-2.5 h-8 border-b border-zinc-700/70">
        <Bot size={12} className="text-indigo-300" />
        <span className="truncate text-[10.5px] text-zinc-300">{t('agentWinName')}</span>
        <i className="aw-hero-status ms-auto block size-1.5 rounded-full" data-done={done} aria-hidden />
      </div>
      <div className="p-2 flex flex-col gap-2">
        <div className="flex justify-end"><div className="aw-hero-bubble rounded-lg rounded-ee-sm bg-zinc-700/50 px-2 py-1.5 flex flex-col gap-1 w-[70%]"><i className="h-1 w-full rounded-full bg-zinc-400/50" /><i className="h-1 w-3/5 rounded-full bg-zinc-400/50" /></div></div>
        <div className="flex flex-col gap-1.5">
          {STEPS.map((s) => {
            const state = step > s + 1 || done ? 'done' : step === s + 1 ? 'run' : 'wait';
            return (
              <div key={s} data-state={state} className="aw-hero-step flex items-center gap-1.5 rounded-md border border-zinc-800 px-1.5 py-1">
                <span className="aw-hero-tick size-3.5 shrink-0 rounded-full border border-zinc-600 flex items-center justify-center">
                  {state === 'done' ? <Check size={9} strokeWidth={3} /> : state === 'run' ? <Loader2 size={9} className="animate-spin" /> : null}
                </span>
                <i className="block h-1 rounded-full bg-zinc-500/60" style={{ width: `${[72, 56, 64][s]}%` }} />
                {state === 'run' && <ChevronRight size={10} className="ms-auto text-indigo-300 rtl:-scale-x-100" />}
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-1.5 text-zinc-500" aria-hidden>
          <SquareTerminal size={10} />
          <span className="h-1 flex-1 rounded-full bg-zinc-800 overflow-hidden"><i className="aw-hero-fill block h-full rounded-full bg-indigo-400/80" style={{ width: `${pct}%` }} /></span>
        </div>
      </div>
    </div>
  );
}

/** Karşılama şeması: Editör penceresi ve Agent Window birbirinden bağımsız iki canlı kart; aralarında veri akışı oku. Tıklamalar oku tetikler. */
export function AgentHeroDiagram() {
  const [pulse, setPulse] = useState(0);
  return (
    <div className="aw-hero pointer-events-auto hidden @md:flex items-center gap-2 text-[10.5px] text-zinc-300" aria-hidden>
      <EditorCard onPulse={() => setPulse((p) => p + 1)} />
      <div className="aw-hero-flow relative w-10 h-5 shrink-0" key={pulse}>
        <i className="absolute inset-x-0 top-1/2 h-px bg-zinc-700" />
        <i className="aw-hero-dot absolute top-1/2 -mt-[3px] block size-1.5 rounded-full bg-indigo-300" />
      </div>
      <AgentCard onPulse={() => setPulse((p) => p + 1)} />
    </div>
  );
}
