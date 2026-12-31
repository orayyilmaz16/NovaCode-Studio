// Pencere genişliği ve "pencereli görünüm" bilgisi: dar ekranda paneller editörü ezmesin, üst çubuk kompakt olsun.
// Tam ekran/büyütülmüş değilse <html data-win="windowed"> (style.css). Yeniden boyutlandırmada kare başına tek güncelleme.
// App.tsx'ten ayrıldı (14.12.2026); davranış aynı.
import { useEffect, useState } from 'react';

// vw 16 px'lik adımlara yuvarlanır: sürüklerek yeniden boyutlamada her piksel App'i yeniden çizmesin (yalnız eşik kararları vw'ye bakar;
// sürekli genişlikler App.tsx'te CSS birimleriyle (min()/vw) yazılır, bu yüzden görünüm sıçramaz).
const VW_STEP = 16;
const quantize = (w: number) => Math.round(w / VW_STEP) * VW_STEP;
const isWindowed = () => !document.fullscreenElement && window.outerWidth < window.screen.availWidth - 8;

export function useWindowLayout() {
  const [vw, setVw] = useState(() => quantize(window.innerWidth));
  const [windowed, setWindowed] = useState(() => window.outerWidth < window.screen.availWidth - 8);

  useEffect(() => {
    const mark = () => {
      const w = isWindowed();
      document.documentElement.dataset.win = w ? 'windowed' : 'full';
      setWindowed((cur) => (cur === w ? cur : w));
    };
    mark();
    let raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const q = quantize(window.innerWidth);
        setVw((cur) => (cur === q ? cur : q));
        mark();
      });
    };
    window.addEventListener('resize', on);
    document.addEventListener('fullscreenchange', on);
    return () => { window.removeEventListener('resize', on); document.removeEventListener('fullscreenchange', on); if (raf) cancelAnimationFrame(raf); };
  }, []);

  return { vw, windowed };
}

/**
 * Pencere genişliğinden türeyen kabuk yerleşimi (App.tsx'ten taşındı, G1, 31.12.2026; davranış aynı).
 * Sürekli genişlik CSS'te (vw her pikselde değil 16 px adımlarla gelir); sbW yalnız eşik hesabı için sayısal karşılığı.
 */
export function shellLayout(vw: number, windowed: boolean, sidebarWidth: number) {
  const compactMenu = vw < 1340 || windowed; // dar pencerede menü başlıkları tek "Menü" düğmesine toplanır
  // Telefon/dar tablet: kenar çubuğu editörü ezmez, üstüne biner (sağ paneller gibi); dışına dokunmak veya dosya seçmek kapatır
  const compactLeft = vw < 760;
  const sbCss = compactLeft ? `max(200px, min(${sidebarWidth}px, 320px, calc(100vw - 96px)))` : `min(${sidebarWidth}px, max(180px, 34vw))`;
  const sbW = compactLeft ? Math.max(200, Math.min(sidebarWidth, 320, vw - 96)) : Math.min(sidebarWidth, Math.max(180, Math.round(vw * 0.34)));
  return { compactMenu, compactLeft, sbCss, sbW };
}
