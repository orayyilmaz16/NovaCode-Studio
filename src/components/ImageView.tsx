import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Columns2, FileText, Info, Maximize2, Minus, Pipette, Plus, ScanSearch } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextViewers';
import '../i18n/uiTextViewTools';
import '../i18n/uiTextViewExtra';
import { ImageCompare } from './ImageCompare';
import { announce } from '../services/announcer';
import { copyViewerText } from '../services/viewerClipboard';
import { dataUrlHead, parseExif, toHex } from '../services/viewerTools';
import { clampZoom, dataUrlBytes, fitZoom, formatOf, stepZoom, svgDataUrl } from '../services/imageInfo';

// Görsel görüntüleyici (png/jpg/gif/webp ve SVG): yakınlaştırma, boyut/biçim bilgisi, şeffaflık zemini. SALT OKUNUR.
// SVG yalnız <img> ile gösterilir (betik/harici kaynak çalışmaz); satır içi HTML olarak basılmaz.
type Bg = 'checker' | 'dark' | 'light';
const sizeText = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : n >= 1024 ? `${(n / 1024).toFixed(1)} KB` : `${n} B`);
const BG: Record<Bg, React.CSSProperties> = {
  // Şeffaflık denetim deseni (işlevsel; arayüz zemini değil): iki gri karenin tekrarı
  checker: { backgroundColor: '#3f3f46', backgroundImage: 'conic-gradient(#52525b 25%, transparent 0 50%, #52525b 0 75%, transparent 0)', backgroundSize: '16px 16px' },
  dark: { backgroundColor: '#18181b' },
  light: { backgroundColor: '#fafafa' },
};

interface Props { name: string; /** Yerel dosya yolu (ikili görseller). */ file?: string; /** SVG metni (düzenleyicideki güncel içerik). */ svgText?: string; onClose?: () => void; /** Karşılaştırma adayları: açık sekmelerdeki öteki görseller. */ images?: { name: string; path: string }[] }

export const ImageView: React.FC<Props> = ({ name, file, svgText, onClose, images = [] }) => {
  const [src, setSrc] = useState('');
  const [err, setErr] = useState('');
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [fit, setFit] = useState(true);
  const [bg, setBg] = useState<Bg>('checker');
  const box = useRef<HTMLDivElement>(null);
  const imgEl = useRef<HTMLImageElement>(null);
  const drag = useRef<{ x: number; y: number; l: number; t: number } | null>(null);
  const [pick, setPick] = useState(false);
  const [showExif, setShowExif] = useState(false);
  const [showGps, setShowGps] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [cmp, setCmp] = useState<{ name: string; path: string } | null>(null); // karşılaştırılan ikinci görsel
  const [cmpPick, setCmpPick] = useState(false);
  // EXIF yalnız JPEG'de aranır; data: URL'in ilk ~75 KB'ı çözülür, hiçbir yere gönderilmez
  const exif = useMemo(() => (showExif && src.startsWith('data:image/jpeg') ? parseExif(dataUrlHead(src)) : null), [showExif, src]);

  useEffect(() => {
    setNat(null); setErr('');
    if (svgText !== undefined) { setSrc(svgDataUrl(svgText)); return; }
    setSrc('');
    if (!file) { setErr(t('vwImgFail')); return; } // uzak (ssh://) görseller de ana süreçte SFTP'den okunur (16 MB sınırı)
    let alive = true;
    void window.electronAPI?.readDataUrl(file, { viewer: true }).then((r) => {
      if (!alive) return;
      if (r.success && r.dataUrl) setSrc(r.dataUrl);
      else setErr(r.error === 'size' ? t('vwImgTooBig') : t('vwImgFail'));
    }).catch(() => alive && setErr(t('vwImgFail')));
    return () => { alive = false; };
  }, [file, svgText]);

  // "Sığdır" açıkken kutu boyutu değişince oran yeniden hesaplanır
  useEffect(() => {
    const el = box.current;
    if (!el || !nat || !fit) return;
    const calc = () => setZoom(fitZoom(nat.w, nat.h, el.clientWidth - 24, el.clientHeight - 24));
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [nat, fit]);

  // Renk seçici: tıklanan pikselin HEX değeri panoya (tuval yalnız bellekte; data: URL kaynaklı olduğundan kirlenmez)
  const pickAt = async (e: React.MouseEvent) => {
    const im = imgEl.current;
    if (!im || !nat) return;
    const r = im.getBoundingClientRect();
    const x = Math.min(nat.w - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * nat.w)));
    const y = Math.min(nat.h - 1, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * nat.h)));
    try {
      const cv = document.createElement('canvas'); cv.width = 1; cv.height = 1;
      const cx = cv.getContext('2d', { willReadFrequently: true });
      if (!cx) throw new Error('ctx');
      cx.drawImage(im, x, y, 1, 1, 0, 0, 1, 1);
      const d = cx.getImageData(0, 0, 1, 1).data;
      const hex = toHex(d[0], d[1], d[2]);
      announce((await copyViewerText(hex)) ? t('vtColorCopied').replace('{c}', hex) : t('vtCopyFail'));
    } catch { announce(t('vtPickFail')); }
  };
  // Kaydırma: yakınlaştırılmış görselde sürükleyerek gezinme (renk seçici kapalıyken)
  const onDown = (e: React.PointerEvent) => {
    const el = box.current;
    if (pick || e.button !== 0 || !el || (el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight)) return;
    drag.current = { x: e.clientX, y: e.clientY, l: el.scrollLeft, t: el.scrollTop };
    el.setPointerCapture?.(e.pointerId); setDragging(true);
  };
  const onMove = (e: React.PointerEvent) => { const d = drag.current; const el = box.current; if (d && el) { el.scrollLeft = d.l - (e.clientX - d.x); el.scrollTop = d.t - (e.clientY - d.y); } };
  const onUp = () => { drag.current = null; setDragging(false); };
  const setManual = (z: number) => { setFit(false); setZoom(clampZoom(z)); };
  const bytes = src ? dataUrlBytes(src) : 0;
  const fmt = formatOf(name);

  if (cmp) return <ImageCompare a={{ name, file, svgText }} b={{ name: cmp.name, file: cmp.path }} onClose={() => setCmp(null)} />;

  return (
    <div className="h-full flex flex-col text-[12.5px]">
      <div className="flex flex-wrap items-center gap-2 px-2 py-1.5 border-b border-nv-border">
        <button className="icon-btn" onClick={() => setManual(stepZoom(zoom, -1))} disabled={!nat} title={t('vwZoomOut')} aria-label={t('vwZoomOut')}><Minus size={14} /></button>
        <span className="w-12 text-center tabular-nums text-zinc-300" aria-live="polite">{Math.round(zoom * 100)}%</span>
        <button className="icon-btn" onClick={() => setManual(stepZoom(zoom, 1))} disabled={!nat} title={t('vwZoomIn')} aria-label={t('vwZoomIn')}><Plus size={14} /></button>
        <button className="icon-btn" onClick={() => setManual(1)} disabled={!nat} title={t('vwZoom100')} aria-label={t('vwZoom100')}><ScanSearch size={14} /></button>
        <button className={`icon-btn ${fit ? 'text-indigo-300' : ''}`} onClick={() => setFit(true)} disabled={!nat} aria-pressed={fit} title={t('vwZoomFit')} aria-label={t('vwZoomFit')}><Maximize2 size={14} /></button>
        <label className="flex items-center gap-1.5 text-[12px] text-zinc-400">{t('vwBg')}
          <select value={bg} onChange={(e) => setBg(e.target.value as Bg)} className="h-7 rounded bg-nv-input px-1.5 text-[12px] text-zinc-200 outline-none">
            <option value="checker">{t('vwBgChecker')}</option><option value="dark">{t('vwBgDark')}</option><option value="light">{t('vwBgLight')}</option>
          </select>
        </label>
        <button className={`icon-btn ${pick ? 'text-indigo-300' : ''}`} onClick={() => setPick((v) => !v)} disabled={!nat} aria-pressed={pick} title={t('vtPick')} aria-label={t('vtPick')}><Pipette size={14} /></button>
        <button className={`icon-btn ${cmpPick ? 'text-indigo-300' : ''}`} onClick={() => setCmpPick((v) => !v)} aria-pressed={cmpPick} title={t('vxCmpOpen')} aria-label={t('vxCmpOpen')}><Columns2 size={14} /></button>
        {src.startsWith('data:image/jpeg') && <button className={`icon-btn ${showExif ? 'text-indigo-300' : ''}`} onClick={() => setShowExif((v) => !v)} aria-pressed={showExif} title={t('vtExif')} aria-label={t('vtExif')}><Info size={14} /></button>}
        <span className="ms-auto text-[11px] text-zinc-500" dir="ltr">{[fmt, nat ? `${nat.w} × ${nat.h} px` : '', bytes ? sizeText(bytes) : ''].filter(Boolean).join(' · ')}</span>
        {onClose && <button className="icon-btn" onClick={onClose} title={t('vwBackToText')} aria-label={t('vwBackToText')}><FileText size={14} /></button>}
      </div>
      {cmpPick && (
        <div className="px-3 py-2 border-b border-nv-border text-[12px] text-zinc-300" role="region" aria-label={t('vxCmpOpen')}>
          {images.length === 0 ? <p className="text-zinc-400">{t('vxCmpNone')}</p> : (
            <label className="flex items-center gap-2 text-zinc-400">{t('vxCmpPick')}
              <select value="" onChange={(e) => { const im = images[Number(e.target.value)]; if (im) { setCmp(im); setCmpPick(false); } }} className="h-7 max-w-72 rounded bg-nv-input px-1.5 text-[12px] text-zinc-200 outline-none">
                <option value="" disabled>—</option>
                {images.map((im, i) => <option key={im.path} value={i}>{im.name}</option>)}
              </select>
            </label>
          )}
        </div>
      )}
      {showExif && (
        <div className="px-3 py-2 border-b border-nv-border text-[12px] text-zinc-300" role="region" aria-label={t('vtExif')}>
          {!exif ? <p className="text-zinc-400">{t('vtExifNone')}</p> : (
            <dl className="grid grid-cols-[max-content_1fr] gap-x-3 gap-y-0.5" dir="ltr">
              {([[t('vtExifDevice'), [exif.make, exif.model].filter(Boolean).join(' ')], [t('vtExifDate'), exif.date], [t('vtExifExposure'), [exif.exposure && `${exif.exposure} s`, exif.fNumber, exif.iso && `ISO ${exif.iso}`].filter(Boolean).join(' · ')], [t('vtExifFocal'), exif.focal]] as [string, string | undefined][]).filter(([, v]) => v).map(([k, v]) => <React.Fragment key={k}><dt className="text-zinc-500">{k}</dt><dd>{v}</dd></React.Fragment>)}
              {exif.hasGps && showGps && exif.gps && <><dt className="text-zinc-500">{t('vtExifGps')}</dt><dd>{exif.gps.lat.toFixed(5)}, {exif.gps.lon.toFixed(5)}</dd></>}
            </dl>
          )}
          {exif?.hasGps && (
            <p className="mt-1.5 flex flex-wrap items-center gap-2 text-amber-200">{t('vtGpsWarn')}
              {exif.gps && <button type="button" className="motion-press h-6 px-2 rounded bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200" onClick={() => setShowGps((v) => !v)} aria-pressed={showGps}>{showGps ? t('vtGpsHide') : t('vtGpsShow')}</button>}
            </p>
          )}
          <p className="mt-1 text-[11px] text-zinc-500">{t('vtExifLocal')}</p>
        </div>
      )}
      <div ref={box} className={`flex-1 min-h-0 overflow-auto p-3 ${pick ? 'cursor-crosshair' : dragging ? 'cursor-grabbing' : 'cursor-grab'}`} style={BG[bg]} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} title={pick ? t('vtPick') : t('vtPanHint')}
        onWheel={(e) => { if (e.ctrlKey && nat) { e.preventDefault(); setManual(stepZoom(zoom, e.deltaY < 0 ? 1 : -1)); } }}>
        {err ? <div className="h-full flex items-center justify-center text-zinc-400 text-center px-6 bg-nv-editor rounded">{err}</div> : src && (
          <div className="flex min-h-full min-w-full">
            <img ref={imgEl} src={src} alt={name} draggable={false} onClick={(e) => { if (pick) void pickAt(e); }} onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })} onError={() => setErr(t('vwImgFail'))}
              className="m-auto max-w-none" style={nat ? { width: nat.w * zoom, height: nat.h * zoom, imageRendering: zoom >= 3 ? 'pixelated' : 'auto' } : undefined} />
          </div>
        )}
      </div>
    </div>
  );
};
