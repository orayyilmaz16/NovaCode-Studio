import { useEffect, useId } from 'react';

const EVT = 'nova:menu-open';

/** Aynı anda tek açılır menü: biri açılınca (open=true) diğerleri kendini kapatır. */
export function useExclusiveMenu(open: boolean, close: () => void) {
  const id = useId();
  useEffect(() => {
    const on = (e: Event) => { if ((e as CustomEvent<string>).detail !== id) close(); };
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, [id, close]);
  useEffect(() => { if (open) window.dispatchEvent(new CustomEvent(EVT, { detail: id })); }, [open, id]);
}
