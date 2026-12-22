// Kabuk dinleyicileri: App.tsx'ten çıkarılan, bileşen durumuna sıkı bağlı olmayan küçük etkiler.
// Davranış birebir aynıdır; yalnız yer değiştirdi (App.tsx bölmesi, 22.12.2026). Kural: docs/brain/actions/performance.md
import { useEffect, useRef, type MutableRefObject } from 'react';

/** Tam ekran durumunu `fullscreenchange` olayına göre bildirir. */
export function useFullscreenState(setIsFullScreen: (v: boolean) => void) {
  useEffect(() => {
    const onFs = () => setIsFullScreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, [setIsFullScreen]);
}

/** Yerleşim yoğunluğunu `<html data-density>` özniteliğine yazar (CSS bunu okur). */
export function useDensityAttribute(density: 'compact' | 'default') {
  useEffect(() => { document.documentElement.dataset.density = density; }, [density]);
}

/** Ctrl+K sonra Z: Zen modu (VS Code ile aynı); Zen'de Esc'e iki kez basmak çıkar. Dinleyici tek sefer kurulur, güncel işleyiciye ref ile yönlenir. */
export function useZenShortcuts(toggleRef: MutableRefObject<() => void>, activeRef: MutableRefObject<boolean>) {
  useEffect(() => {
    let kAt = 0;
    let escAt = 0;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && k === 'k') { kAt = Date.now(); return; }
      if (kAt && Date.now() - kAt < 1500 && k === 'z' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const el = e.target as HTMLElement | null;
        const textInput = el && (el.tagName === 'INPUT' || (el.tagName === 'TEXTAREA' && !el.classList.contains('inputarea')) || el.isContentEditable);
        kAt = 0;
        if (!textInput) { e.preventDefault(); e.stopPropagation(); toggleRef.current(); }
        return;
      }
      if (e.key === 'Escape' && activeRef.current) {
        const now = Date.now();
        if (now - escAt < 600) { escAt = 0; toggleRef.current(); } else escAt = now;
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [toggleRef, activeRef]);
}

/** Terminal çıktısında yakalanan yerel sunucu adresi (`nova:localhost` olayı): önizleme panelinde tek tıkla açılır. */
export function useLocalhostUrl(setLocalUrl: (u: string | null) => void) {
  useEffect(() => {
    const on = (e: Event) => setLocalUrl(String((e as CustomEvent).detail || '') || null);
    window.addEventListener('nova:localhost', on);
    return () => window.removeEventListener('nova:localhost', on);
  }, [setLocalUrl]);
}

/** Ayarlar penceresi: Esc ile kapanır (palet veya güncelleme penceresi açıksa onlar önce kapanır). */
export function useEscClose(open: boolean, blocked: boolean, close: () => void) {
  const closeRef = useRef(close);
  closeRef.current = close; // satır içi işlev her render'da yenilenir: dinleyici yeniden kurulmasın
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !blocked) closeRef.current(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, blocked]);
}
