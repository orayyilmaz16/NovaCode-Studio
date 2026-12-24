// Bölünmüş editörde kaydırma eşitleme: iki grubun kaydırması aynı oranda birlikte hareket eder (varsayılan kapalı).
// Veri yalnız bellekte ve tek bir yerel tercih anahtarında (açık/kapalı) durur; ağa gitmez.
// Kural: docs/brain/actions/editor-tools.md (Bölünmüş editörde kaydırma eşitleme); saf oran işlevleri testlidir.
import type { GroupId } from './splitLayout';

/** Monaco editörünün kullandığımız en küçük yüzeyi (testte sahte nesneyle denenir). */
export interface ScrollEd {
  getScrollTop(): number;
  getScrollHeight(): number;
  getLayoutInfo(): { height: number };
  setScrollTop(top: number): void;
  onDidScrollChange(cb: (e: { scrollTopChanged: boolean }) => void): { dispose(): void };
}

export const SCROLL_SYNC_KEY = 'nova.scrollSync';
const EVT = 'nova:scroll-sync';

/** Kaydırılabilir aralık (içerik yüksekliği − görünür yükseklik); negatif/NaN 0 sayılır. */
export const scrollable = (height: number, view: number): number => {
  const r = height - view;
  return Number.isFinite(r) && r > 0 ? r : 0;
};

/** Kaynak konumunu hedefin aralığına oranla eşler; sınırlar [0, hedef aralık]. Kaynakta aralık yoksa 0. */
export function mapScrollTop(srcTop: number, srcRange: number, dstRange: number): number {
  if (!(srcRange > 0) || !(dstRange > 0) || !Number.isFinite(srcTop)) return 0;
  const ratio = Math.min(1, Math.max(0, srcTop / srcRange));
  return Math.round(ratio * dstRange);
}

export function isScrollSyncOn(): boolean {
  try { return localStorage.getItem(SCROLL_SYNC_KEY) === '1'; } catch { return false; }
}
export function setScrollSync(on: boolean): void {
  try { localStorage.setItem(SCROLL_SYNC_KEY, on ? '1' : '0'); } catch { /* depolama kapalı: tercih bellekte kalmaz, eşitleme kapalı sayılır */ }
  try { window.dispatchEvent(new CustomEvent(EVT, { detail: on })); } catch { /* pencere yok (test) */ }
}
export function onScrollSyncChange(cb: (on: boolean) => void): () => void {
  const h = () => cb(isScrollSyncOn());
  window.addEventListener(EVT, h);
  return () => window.removeEventListener(EVT, h);
}

const editors = new Map<GroupId, ScrollEd>();
const expected = new Map<GroupId, number>(); // kendi ayarladığımız konum: geri yankıyı yutar

const rangeOf = (e: ScrollEd) => scrollable(e.getScrollHeight(), e.getLayoutInfo().height);

/** Bir grubun editörünü kaydeder; kaydırma olunca (eşitleme açıksa) diğer grubu eşler. Dönüş: kaydı silen işlev. */
export function registerScrollEditor(group: GroupId, ed: ScrollEd): () => void {
  editors.set(group, ed);
  const sub = ed.onDidScrollChange((e) => {
    if (!e.scrollTopChanged || !isScrollSyncOn()) return;
    const top = ed.getScrollTop();
    const exp = expected.get(group);
    if (exp !== undefined && Math.abs(top - exp) < 1.5) { expected.delete(group); return; } // eşitlemenin kendi etkisi
    const other = editors.get(group === 'a' ? 'b' : 'a');
    if (!other || other === ed) return;
    const dst = mapScrollTop(top, rangeOf(ed), rangeOf(other));
    if (Math.abs(other.getScrollTop() - dst) < 1) return;
    expected.set(group === 'a' ? 'b' : 'a', dst);
    other.setScrollTop(dst);
  });
  return () => { sub.dispose(); if (editors.get(group) === ed) editors.delete(group); expected.delete(group); };
}
