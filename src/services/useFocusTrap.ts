import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

// Açık tuzaklar (en üstteki sondadır): odak gövdeye düşerse (odaktaki düğme silinip kalktı) Esc/Tab yine yalnız en üsttekine gider.
const stack: HTMLElement[] = [];

/**
 * Pencere (modal) için odak tuzağı: açılınca ilk öğeye odaklanır, Tab/Shift+Tab pencere içinde döner,
 * kapanınca odak önceki öğeye iade edilir. `onEscape` verilirse Esc ile çağrılır.
 */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, active: boolean, onEscape?: () => void) {
  const esc = useRef(onEscape);
  esc.current = onEscape;
  useEffect(() => {
    if (!active) return;
    const root = ref.current;
    if (!root) return;
    const previous = document.activeElement as HTMLElement | null;
    const items = () => Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!root.contains(document.activeElement)) {
      const first = root.querySelector<HTMLElement>('[data-autofocus]') ?? items()[0];
      if (first) first.focus();
      else {
        root.tabIndex = -1;
        root.focus();
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && esc.current) {
        e.stopPropagation();
        esc.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const list = items();
      if (list.length === 0) {
        e.preventDefault();
        return;
      }
      const first = list[0];
      const last = list[list.length - 1];
      const cur = document.activeElement as HTMLElement | null;
      if (!cur || !root.contains(cur)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && cur === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && cur === last) {
        e.preventDefault();
        first.focus();
      }
    };
    root.addEventListener('keydown', onKey);
    // Odak yitimi: odaktaki öğe kalkınca etkin öğe gövde olur ve klavye olayı pencereye ulaşmaz; Esc kapatmaz, Tab dışarı kaçardı.
    stack.push(root);
    const onLost = (e: KeyboardEvent) => {
      const a = document.activeElement;
      if ((a && a !== document.body) || stack[stack.length - 1] !== root || (e.key !== 'Escape' && e.key !== 'Tab')) return;
      if (e.key === 'Escape' && !esc.current) return;
      const first = items()[0];
      if (e.key === 'Tab') { e.preventDefault(); (first ?? root).focus(); return; }
      e.stopPropagation();
      esc.current?.();
    };
    document.addEventListener('keydown', onLost, true);
    return () => {
      document.removeEventListener('keydown', onLost, true);
      const i = stack.lastIndexOf(root); if (i >= 0) stack.splice(i, 1);
      root.removeEventListener('keydown', onKey);
      if (previous && document.contains(previous)) previous.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, ref]);
}
