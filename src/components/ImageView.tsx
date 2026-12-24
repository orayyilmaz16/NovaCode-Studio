import React, { useEffect, useRef, useState } from 'react';
import { FileText, Maximize2, Minus, Plus, ScanSearch } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextViewers';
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

interface Props { name: string; /** Yerel dosya yolu (ikili görseller). */ file?: string; /** SVG metni (düzenleyicideki güncel içerik). */ svgText?: string; onClose?: () => void }

export const ImageView: React.FC<Props> = ({ name, file, svgText, onClose }) => {
  const [src, setSrc] = useState('');
  const [err, setErr] = useState('');
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [fit, setFit] = useState(true);
  const [bg, setBg] = useState<Bg>('checker');
  const box = useRef<HTMLDivElement>(null);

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

  const setManual = (z: number) => { setFit(false); setZoom(clampZoom(z)); };
  const bytes = src ? dataUrlBytes(src) : 0;
  const fmt = formatOf(name);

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
        <span className="ms-auto text-[11px] text-zinc-500" dir="ltr">{[fmt, nat ? `${nat.w} × ${nat.h} px` : '', bytes ? sizeText(bytes) : ''].filter(Boolean).join(' · ')}</span>
        {onClose && <button className="icon-btn" onClick={onClose} title={t('vwBackToText')} aria-label={t('vwBackToText')}><FileText size={14} /></button>}
      </div>
      <div ref={box} className="flex-1 min-h-0 overflow-auto p-3" style={BG[bg]}
        onWheel={(e) => { if (e.ctrlKey && nat) { e.preventDefault(); setManual(stepZoom(zoom, e.deltaY < 0 ? 1 : -1)); } }}>
        {err ? <div className="h-full flex items-center justify-center text-zinc-400 text-center px-6 bg-nv-editor rounded">{err}</div> : src && (
          <div className="flex min-h-full min-w-full">
            <img src={src} alt={name} draggable={false} onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })} onError={() => setErr(t('vwImgFail'))}
              className="m-auto max-w-none" style={nat ? { width: nat.w * zoom, height: nat.h * zoom, imageRendering: zoom >= 3 ? 'pixelated' : 'auto' } : undefined} />
          </div>
        )}
      </div>
    </div>
  );
};
