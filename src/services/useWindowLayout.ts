// Pencere genişliği ve "pencereli görünüm" bilgisi: dar ekranda paneller editörü ezmesin, üst çubuk kompakt olsun.
// Tam ekran/büyütülmüş değilse <html data-win="windowed"> (style.css). Yeniden boyutlandırmada kare başına tek güncelleme.
// App.tsx'ten ayrıldı (14.12.2026); davranış aynı.
import { useEffect, useState } from 'react';

const isWindowed = () => !document.fullscreenElement && window.outerWidth < window.screen.availWidth - 8;

export function useWindowLayout() {
  const [vw, setVw] = useState(() => window.innerWidth);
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
        setVw((cur) => (cur === window.innerWidth ? cur : window.innerWidth));
        mark();
      });
    };
    window.addEventListener('resize', on);
    document.addEventListener('fullscreenchange', on);
    return () => { window.removeEventListener('resize', on); document.removeEventListener('fullscreenchange', on); if (raf) cancelAnimationFrame(raf); };
  }, []);

  return { vw, windowed };
}
