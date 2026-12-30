import { useEffect } from "react";

/** Kabuk ilk karede çizilip kullanıcı girdisini alabilecek duruma gelince `nova-interactive` işaretini koyar (iki rAF: bir kare commit, bir kare boyama).
 *  Yalnız tarayıcı Performance API'si; ana süreç bunu açılış geçmişine ms olarak işler (yerel, kişisel veri yok). */
export function BootMark() {
  useEffect(() => {
    if (performance.getEntriesByName("nova-interactive").length) return;
    // Pencere görünmezken (ölçüm turu, arka plan) tarayıcı kare çizmez, rAF hiç gelmez: işaret efektten hemen sonra konur.
    if (document.visibilityState !== "visible") { const t = window.setTimeout(() => performance.mark("nova-interactive"), 0); return () => window.clearTimeout(t); }
    const id = requestAnimationFrame(() => requestAnimationFrame(() => performance.mark("nova-interactive")));
    return () => cancelAnimationFrame(id);
  }, []);
  return null;
}
