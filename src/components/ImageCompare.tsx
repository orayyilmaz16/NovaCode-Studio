import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minus, Plus, ScanSearch, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextViewers';
import '../i18n/uiTextViewExtra';
import { clampZoom, stepZoom, svgDataUrl } from '../services/imageInfo';
import { clampSlider, mapScroll, overlaySize, sharedFit, stepSlider, type CompareMode, type Dims } from '../services/imageCompare';

// Görsel karşılaştırma (SALT OKUNUR): iki görsel yan yana (kaydırma + yakınlaştırma eşli) ya da üst üste (kaydırıcı). Görseller yalnız <img src=data:...> ile gösterilir
// (SVG'de betik/harici kaynak çalışmaz). Dosya yalnız ana süreçten (fs:readDataUrl, 16 MB, izinli uzantı) okunur; hiçbir yere yazılmaz/gönderilmez.
export interface CmpSource { name: string; file?: string; svgText?: string }

/** Kaynaktan <img> adresi: SVG metni doğrudan, dosya ana süreçten okunur. */
function useImgSrc(s: CmpSource): { src: string; failed: boolean } {
  const [src, setSrc] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
    if (s.svgText !== undefined) { setSrc(svgDataUrl(s.svgText)); return; }
    setSrc('');
    if (!s.file) { setFailed(true); return; }
    let alive = true;
    void window.electronAPI?.readDataUrl(s.file, { viewer: true }).then((r) => {
      if (!alive) return;
      if (r.success && r.dataUrl) setSrc(r.dataUrl); else setFailed(true);
    }).catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, [s.file, s.svgText]);
  return { src, failed };
}

const PAD = 24;
const CHECKER: React.CSSProperties = { backgroundColor: '#3f3f46', backgroundImage: 'conic-gradient(#52525b 25%, transparent 0 50%, #52525b 0 75%, transparent 0)', backgroundSize: '16px 16px' };

export const ImageCompare: React.FC<{ a: CmpSource; b: CmpSource; onClose: () => void }> = ({ a, b, onClose }) => {
  const A = useImgSrc(a);
  const B = useImgSrc(b);
  // Ölçüler kaynak adresiyle birlikte tutulur: adres değişince eski ölçü geçersiz sayılır (onLoad, efektten önce gelse de ezilmez)
  const [rawA, setRawA] = useState<(Dims & { src: string }) | null>(null);
  const [rawB, setRawB] = useState<(Dims & { src: string }) | null>(null);
  const da: Dims | null = rawA && rawA.src === A.src ? rawA : null;
  const db: Dims | null = rawB && rawB.src === B.src ? rawB : null;
  const [mode, setMode] = useState<CompareMode>('side');
  const [pct, setPct] = useState(50);
  const [zoom, setZoom] = useState(1);
  const [fit, setFit] = useState(true);
  const boxA = useRef<HTMLDivElement>(null);
  const boxB = useRef<HTMLDivElement>(null);
  const boxO = useRef<HTMLDivElement>(null);
  const lock = useRef<'a' | 'b' | null>(null);

  // "Sığdır" açıkken kutu boyutu/kip değişince ortak oran yeniden hesaplanır
  useEffect(() => {
    const el = mode === 'side' ? boxA.current : boxO.current; // yan yana: tek bölmenin ölçüsü (bölme zaten yarım genişlik)
    if (!el || !da || !db || !fit) return;
    const calc = () => setZoom(sharedFit(da, db, el.clientWidth - PAD, el.clientHeight - PAD, 'overlay'));
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [da, db, fit, mode]);

  const setManual = (z: number) => { setFit(false); setZoom(clampZoom(z)); };
  // Eşli kaydırma: konum oranla taşınır; yalnız değer değişiyorsa kilit konur (olay gelmezse takılı kalmaz)
  const sync = (from: 'a' | 'b') => {
    if (lock.current === from) { lock.current = null; return; }
    const src = from === 'a' ? boxA.current : boxB.current;
    const dst = from === 'a' ? boxB.current : boxA.current;
    if (!src || !dst) return;
    const l = mapScroll(src.scrollLeft, src.scrollWidth - src.clientWidth, dst.scrollWidth - dst.clientWidth);
    const tp = mapScroll(src.scrollTop, src.scrollHeight - src.clientHeight, dst.scrollHeight - dst.clientHeight);
    if (dst.scrollLeft === l && dst.scrollTop === tp) return;
    lock.current = from === 'a' ? 'b' : 'a';
    dst.scrollLeft = l; dst.scrollTop = tp;
  };
  const wheel = (e: React.WheelEvent) => { if (e.ctrlKey && da && db) { e.preventDefault(); setManual(stepZoom(zoom, e.deltaY < 0 ? 1 : -1)); } };

  const failed = A.failed || B.failed;
  const ready = !!(da && db);
  const imgStyle = (d: Dims | null): React.CSSProperties | undefined => (d ? { width: d.w * zoom, height: d.h * zoom, imageRendering: zoom >= 3 ? 'pixelated' : 'auto' } : undefined);
  const pane = (side: 'a' | 'b', src: string, name: string, d: Dims | null, set: (d: Dims) => void) => (
    <div className="flex-1 min-w-0 flex flex-col border-e border-nv-border last:border-e-0">
      <div className="px-2 py-1 text-[11px] text-zinc-400 truncate border-b border-nv-border" dir="ltr" title={name}><span className="text-zinc-500">{side === 'a' ? t('vxCmpImgA') : t('vxCmpImgB')}: </span>{name}{d ? ` · ${d.w} × ${d.h} px` : ''}</div>
      <div ref={side === 'a' ? boxA : boxB} className="flex-1 min-h-0 overflow-auto p-3" style={CHECKER} onScroll={() => sync(side)} onWheel={wheel} role="region" aria-label={`${side === 'a' ? t('vxCmpImgA') : t('vxCmpImgB')}: ${name}`} tabIndex={0}>
        {src && <div className="flex min-h-full min-w-full"><img src={src} alt={name} draggable={false} onLoad={(e) => set({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })} className="m-auto max-w-none" style={imgStyle(d)} /></div>}
      </div>
    </div>
  );
  const ov = da && db ? overlaySize(da, db, zoom) : null;

  return (
    <div className="h-full flex flex-col text-[12.5px]">
      <div className="flex flex-wrap items-center gap-2 px-2 py-1.5 border-b border-nv-border">
        <button className="icon-btn" onClick={() => setManual(stepZoom(zoom, -1))} disabled={!ready} title={t('vwZoomOut')} aria-label={t('vwZoomOut')}><Minus size={14} /></button>
        <span className="w-12 text-center tabular-nums text-zinc-300">{Math.round(zoom * 100)}%</span>
        <button className="icon-btn" onClick={() => setManual(stepZoom(zoom, 1))} disabled={!ready} title={t('vwZoomIn')} aria-label={t('vwZoomIn')}><Plus size={14} /></button>
        <button className="icon-btn" onClick={() => setManual(1)} disabled={!ready} title={t('vwZoom100')} aria-label={t('vwZoom100')}><ScanSearch size={14} /></button>
        <button className={`icon-btn ${fit ? 'text-indigo-300' : ''}`} onClick={() => setFit(true)} disabled={!ready} aria-pressed={fit} title={t('vwZoomFit')} aria-label={t('vwZoomFit')}><Maximize2 size={14} /></button>
        <div role="group" aria-label={t('vxCmpMode')} className="flex items-center gap-1">
          {(['side', 'overlay'] as CompareMode[]).map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)} aria-pressed={mode === m} className={`motion-press h-7 px-2 rounded text-[12px] ${mode === m ? 'bg-white/10 text-zinc-50' : 'text-zinc-400 hover:text-zinc-200'}`}>{m === 'side' ? t('vxCmpSide') : t('vxCmpOverlay')}</button>
          ))}
        </div>
        {mode === 'overlay' && (
          <input type="range" min={0} max={100} step={1} value={pct} onChange={(e) => setPct(clampSlider(Number(e.target.value)))} aria-label={t('vxCmpSlider')} aria-valuetext={`${pct}%`}
            onKeyDown={(e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setPct((p) => stepSlider(p, e.key === 'ArrowRight' ? 1 : -1, e.shiftKey)); } }} className="w-40 accent-indigo-400" />
        )}
        <span className="ms-auto text-[11px] text-zinc-500">{mode === 'side' ? t('vxCmpSync') : ''}</span>
        <button className="icon-btn" onClick={onClose} title={t('vxCmpClose')} aria-label={t('vxCmpClose')}><X size={14} /></button>
      </div>
      {failed ? <div className="flex-1 flex items-center justify-center text-zinc-400 text-center px-6">{t('vxCmpFail')}</div> : mode === 'side' ? (
        <div className="flex-1 min-h-0 flex">
          {pane('a', A.src, a.name, da, (d) => setRawA({ ...d, src: A.src }))}
          {pane('b', B.src, b.name, db, (d) => setRawB({ ...d, src: B.src }))}
        </div>
      ) : (
        <div ref={boxO} className="flex-1 min-h-0 overflow-auto p-3" style={CHECKER} onWheel={wheel} role="region" aria-label={`${a.name} / ${b.name}`} tabIndex={0}>
          {/* Alt katman: ikinci görsel; üst katman: birinci görsel, kaydırıcı oranında soldan kırpılır */}
          <div className="relative m-auto" style={ov ? { width: ov.w, height: ov.h } : { width: 1, height: 1 }}>
            {B.src && <img src={B.src} alt={b.name} draggable={false} onLoad={(e) => setRawB({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight, src: B.src })} className="absolute left-0 top-0 max-w-none" style={imgStyle(db)} />}
            <div className="absolute left-0 top-0 h-full overflow-hidden" style={{ width: `${pct}%` }}>
              {A.src && <img src={A.src} alt={a.name} draggable={false} onLoad={(e) => setRawA({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight, src: A.src })} className="absolute left-0 top-0 max-w-none" style={imgStyle(da)} />}
            </div>
            <div className="absolute top-0 h-full w-0.5 bg-indigo-400" style={{ left: `${pct}%` }} aria-hidden="true" />
          </div>
        </div>
      )}
    </div>
  );
};
