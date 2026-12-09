/**
 * Agent Window'da gözatılan GitHub deposu (tam ad, ör. `sahip/depo`; yokken ''). Konum seçici ve sol şerit bunu
 * açık klasörün yerinde gösterir. Yalnız bellekte tutulur, kalıcı depolama ve ağ yok.
 */
let active = '';
const subs = new Set<() => void>();

export const getActiveRepo = () => active;
export const subscribeActiveRepo = (fn: () => void) => { subs.add(fn); return () => { subs.delete(fn); }; };
export function setActiveRepo(fullName: string) {
  if (fullName === active) return;
  active = fullName;
  subs.forEach((f) => f());
}
