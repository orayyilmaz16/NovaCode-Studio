import React, { useEffect, useRef, useState } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import '@xterm/xterm/css/xterm.css';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextViewExtra';
import { CAST_MAX_CHARS, gapBefore, parseCast, type Cast } from '../services/castPlayer';

// Terminal kaydı oynatıcısı (SALT OKUNUR): .cast (asciicast v2) dosyasını xterm ile oynatır. Dosya yerelde okunur; çıktı yalnız ekrana yazılır
// (kaçış dizileri xterm'de işlenir, HTML basılmaz, komut çalıştırılmaz). Boşluklar 2 sn ile kısaltılır; hız 1x/2x/4x; çubukla ileri/geri sarılır.
const cssVar = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || undefined;
type St = { phase: 'load' } | { phase: 'err'; msg: string } | { phase: 'ok'; cast: Cast };

export const CastView: React.FC<{ file: string; name: string }> = ({ file, name }) => {
  const [st, setSt] = useState<St>({ phase: 'load' });
  const [pos, setPos] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const host = useRef<HTMLDivElement>(null);
  const term = useRef<XTerm | null>(null);
  const posRef = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    let live = true;
    void (async () => {
      const r = await window.electronAPI?.readFile(file, { maxBytes: CAST_MAX_CHARS }).catch(() => null);
      if (!live) return;
      if (typeof r !== 'string') { setSt({ phase: 'err', msg: t('castErrRead') }); return; }
      const cast = parseCast(r);
      setSt(cast ? { phase: 'ok', cast } : { phase: 'err', msg: t('castErrFormat') });
    })();
    return () => { live = false; };
  }, [file]);

  const cast = st.phase === 'ok' ? st.cast : null;
  useEffect(() => {
    const el = host.current;
    if (!cast || !el) return;
    const x = new XTerm({ cols: cast.width, rows: cast.height, fontFamily: cssVar('--font-mono') || 'Consolas, monospace', fontSize: 13, disableStdin: true, cursorBlink: false, scrollback: 5000, convertEol: false, theme: { background: cssVar('--color-nv-side'), foreground: cssVar('--color-zinc-300') } });
    x.open(el);
    term.current = x;
    posRef.current = 0; setPos(0); setPlaying(false);
    return () => { window.clearTimeout(timer.current); x.dispose(); term.current = null; };
  }, [cast]);

  const step = () => {
    if (!cast || !term.current) return;
    const i = posRef.current;
    if (i >= cast.events.length) { setPlaying(false); return; }
    term.current.write(cast.events[i].d);
    posRef.current = i + 1; setPos(i + 1);
    if (i + 1 >= cast.events.length) { setPlaying(false); return; }
    timer.current = window.setTimeout(step, (gapBefore(cast.events, i + 1) * 1000) / speedRef.current);
  };
  const speedRef = useRef(1);
  speedRef.current = speed;
  const play = () => {
    if (!cast) return;
    if (posRef.current >= cast.events.length) seek(0);
    setPlaying(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(step, 0);
  };
  const pause = () => { window.clearTimeout(timer.current); setPlaying(false); };
  // Sarma: ekran sıfırlanır, hedefe kadar olaylar tek seferde yazılır
  const seek = (to: number) => {
    if (!cast || !term.current) return;
    window.clearTimeout(timer.current);
    const n = Math.max(0, Math.min(cast.events.length, to));
    term.current.reset();
    term.current.write(cast.events.slice(0, n).map((e) => e.d).join(''));
    posRef.current = n; setPos(n);
    if (playing && n < cast.events.length) timer.current = window.setTimeout(step, 0); else setPlaying(false);
  };

  if (st.phase === 'load') return <div className="h-full flex items-center justify-center text-[12.5px] text-zinc-500" aria-live="polite">{t('castLoading')}</div>;
  if (st.phase === 'err') return <div className="h-full flex items-center justify-center p-6 text-center text-[12.5px] text-zinc-400"><p role="alert">{st.msg}</p></div>;
  const total = st.cast.events.length;
  return (
    <div className="h-full flex flex-col text-[12.5px]" data-cast-view>
      <div className="flex flex-wrap items-center gap-2 px-2 py-1.5 border-b border-nv-border">
        <button className="icon-btn" onClick={playing ? pause : play} title={playing ? t('castPause') : t('castPlay')} aria-label={playing ? t('castPause') : t('castPlay')}>{playing ? <Pause size={14} /> : <Play size={14} />}</button>
        <button className="icon-btn" onClick={() => seek(0)} title={t('castRestart')} aria-label={t('castRestart')}><RotateCcw size={14} /></button>
        <input type="range" min={0} max={total} value={pos} onChange={(e) => seek(Number(e.target.value))} aria-label={t('castSeek')} className="flex-1 min-w-24 accent-indigo-500" />
        <label className="flex items-center gap-1 text-[11px] text-zinc-400">{t('castSpeed')}
          <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="h-6 rounded bg-nv-input border border-zinc-700 text-[11px] text-zinc-200">{[1, 2, 4].map((s) => <option key={s} value={s}>{s}x</option>)}</select>
        </label>
        <span className="text-[11px] text-zinc-500" dir="ltr">{name} · {pos}/{total}{st.cast.skipped ? ` · ${t('castSkipped').replace('{n}', String(st.cast.skipped))}` : ''}</span>
      </div>
      <div className="flex-1 min-h-0 overflow-auto p-2" aria-label={name}><div ref={host} dir="ltr" /></div>
    </div>
  );
};
