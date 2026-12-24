// role="radio" grupları için ok tuşlu "roving tabindex" (WAI-ARIA APG): grup tek Tab durağıdır, seçili düğme (yoksa ilki) tabIndex=0,
// diğerleri -1; Ok tuşları odağı komşuya taşır ve seçimi o düğmeye verir (APG: seçim odağı izler), Home/End uçlara gider.
// Saf mantık (nextRadio, radioTab) birim testlidir; onRadioKeyDown DOM'a yalnız odak + click uygular, veri/ağ yok. Test: scripts/tests/radio-nav.test.cjs
import type { KeyboardEvent } from 'react';

/** Seçili düğmenin dizini (yoksa -1) → bu düğme Tab durağı mı. Hiçbiri seçili değilse ilk düğme durak olur (grup klavyeyle erişilemez kalmaz). */
export const radioTab = (index: number, checkedIndex: number): 0 | -1 => (index === (checkedIndex >= 0 ? checkedIndex : 0) ? 0 : -1);

/** Basılan tuşun hedef dizini; ilgisiz tuşta null. Uçlarda sarar. RTL'de Sol/Sağ yer değiştirir (Yukarı/Aşağı değişmez). */
export function nextRadio(key: string, current: number, count: number, rtl: boolean): number | null {
  if (count < 1) return null;
  const cur = current < 0 ? 0 : Math.min(current, count - 1);
  switch (key) {
    case 'ArrowDown': return (cur + 1) % count;
    case 'ArrowUp': return (cur - 1 + count) % count;
    case 'ArrowRight': return rtl ? (cur - 1 + count) % count : (cur + 1) % count;
    case 'ArrowLeft': return rtl ? (cur + 1) % count : (cur - 1 + count) % count;
    case 'Home': return 0;
    case 'End': return count - 1;
    default: return null;
  }
}

/** Grup kabına (role=radiogroup) `onKeyDown={onRadioKeyDown}` olarak bağlanır. */
export function onRadioKeyDown(e: KeyboardEvent<HTMLElement>): void {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const box = e.currentTarget;
  const radios = [...box.querySelectorAll<HTMLElement>('[role="radio"]')].filter((r) => !(r as HTMLButtonElement).disabled && r.getAttribute('aria-disabled') !== 'true');
  const from = radios.findIndex((r) => r === document.activeElement || r.contains(document.activeElement));
  if (from < 0) return;
  const to = nextRadio(e.key, from, radios.length, getComputedStyle(box).direction === 'rtl');
  if (to === null) return;
  e.preventDefault();
  e.stopPropagation();
  radios[to].focus();
  if (to !== from) radios[to].click();
}
