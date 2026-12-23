// Terminal bölme düzeni (saf mantık, React/DOM yok): tek yönde 2-4 terminal, ayırıcı konumları ve boyut hatırlama.
// 'row' = yan yana, 'col' = alt alta. Boyutlar kesirdir (toplam 1). Terminal.tsx yalnız çizer; ayırıcıyı sürükleme/klavye buradaki `resizeAt` ile hesaplanır.
// Veri: yalnız boyut kesirleri (kişisel veri yok), cihazda localStorage'da; ağa gitmez. Test: scripts/tests/terminal-layout.test.cjs
export type PaneDir = 'row' | 'col';
export interface PaneLayout { dir: PaneDir; ids: string[]; sizes: number[] }
export interface PaneRect { x: number; y: number; w: number; h: number } // yüzde (0-100)

export const MAX_PANES = 4;
/** Bir bölmenin en küçük payı: terminal okunamayacak kadar daralmasın (xterm en az ~10 sütun ister). */
export const MIN_FRAC = 0.15;
export const KEY_STEP = 0.02;
const STORE_KEY = 'nova.termSplit.v1';

export const equalSizes = (n: number): number[] => Array.from({ length: n }, () => 1 / n);

/** Boyutları toplamı 1 olacak biçimde düzeltir; geçersiz/uyumsuzsa eşit paylara döner, çok küçük payları MIN_FRAC'a çeker. */
export function normalizeSizes(sizes: readonly number[] | undefined, n: number): number[] {
  if (!sizes || sizes.length !== n || sizes.some((v) => !Number.isFinite(v) || v <= 0)) return equalSizes(n);
  const sum = sizes.reduce((a, b) => a + b, 0);
  let out = sizes.map((v) => v / sum);
  if (out.some((v) => v < MIN_FRAC - 1e-9)) {
    // küçükleri MIN_FRAC'a çek, fazlayı büyüklerden orantılı düş
    const small = out.map((v) => v < MIN_FRAC);
    const need = out.reduce((a, v, i) => a + (small[i] ? MIN_FRAC - v : 0), 0);
    const bigSum = out.reduce((a, v, i) => a + (small[i] ? 0 : v), 0);
    if (bigSum - need < MIN_FRAC * small.filter((s) => !s).length) return equalSizes(n);
    out = out.map((v, i) => (small[i] ? MIN_FRAC : v - need * (v / bigSum)));
  }
  return out;
}

export type SizeStore = Record<string, number[]>;
const keyOf = (dir: PaneDir, n: number) => `${dir}:${n}`;

/** Bellekteki (ya da diskten okunan) kayıttan, bu yön ve bölme sayısı için saklı boyut (yoksa eşit). */
export const savedSizes = (store: SizeStore, dir: PaneDir, n: number): number[] => normalizeSizes(store[keyOf(dir, n)], n);
export const rememberSizes = (store: SizeStore, l: PaneLayout): SizeStore => ({ ...store, [keyOf(l.dir, l.ids.length)]: l.sizes.map((v) => Math.round(v * 1000) / 1000) });

export function parseStore(raw: string | null | undefined): SizeStore {
  if (!raw || raw.length > 4000) return {};
  try {
    const v = JSON.parse(raw) as unknown;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
    const out: SizeStore = {};
    for (const [k, arr] of Object.entries(v as Record<string, unknown>)) {
      const m = /^(row|col):([2-4])$/.exec(k);
      if (m && Array.isArray(arr) && arr.length === Number(m[2]) && arr.every((x) => typeof x === 'number')) out[k] = arr as number[];
    }
    return out;
  } catch { return {}; }
}

export function loadStore(): SizeStore {
  try { return parseStore(localStorage.getItem(STORE_KEY)); } catch { return {}; }
}
export function saveStore(s: SizeStore): void {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch { /* depolama kapalı: boyut yalnız oturumluk kalır */ }
}

export const canAddPane = (l: PaneLayout | null, sessionCount: number): boolean => sessionCount < 12 && (!l || l.ids.length < MAX_PANES);

/** Bölme ekler: düzen yoksa [etkin, yeni] kurar; varsa yeni terminali etkin bölmenin hemen sonrasına koyar (yön korunur). En çok MAX_PANES. */
export function addPane(l: PaneLayout | null, activeId: string, newId: string, dir: PaneDir, store: SizeStore = {}): PaneLayout | null {
  if (!l) return { dir, ids: [activeId, newId], sizes: savedSizes(store, dir, 2) };
  if (l.ids.length >= MAX_PANES || l.ids.includes(newId)) return l;
  const at = l.ids.indexOf(activeId);
  const ids = [...l.ids];
  ids.splice(at < 0 ? ids.length : at + 1, 0, newId);
  return { dir: l.dir, ids, sizes: savedSizes(store, l.dir, ids.length) };
}

/** Bölmeyi kaldırır; kalan 1 terminal olursa düzen kalkar (null). Kalan boyutlar orantılı büyür. */
export function removePane(l: PaneLayout | null, id: string): PaneLayout | null {
  if (!l || !l.ids.includes(id)) return l;
  const ids = l.ids.filter((x) => x !== id);
  if (ids.length < 2) return null;
  const sizes = l.sizes.filter((_, i) => l.ids[i] !== id);
  return { dir: l.dir, ids, sizes: normalizeSizes(sizes, ids.length) };
}

/** Yönü değiştirir (yan yana ↔ alt alta); o yön için saklı boyut varsa o, yoksa eşit. */
export const setDir = (l: PaneLayout, dir: PaneDir, store: SizeStore = {}): PaneLayout => (l.dir === dir ? l : { ...l, dir, sizes: savedSizes(store, dir, l.ids.length) });
export const equalize = (l: PaneLayout): PaneLayout => ({ ...l, sizes: equalSizes(l.ids.length) });

/** `i`. ve `i+1`. bölme arasındaki sınırı `delta` (toplamın kesri) kadar kaydırır; iki taraf da MIN_FRAC'ın altına inmez. Değişim yoksa aynı nesne döner. */
export function resizeAt(l: PaneLayout, i: number, delta: number): PaneLayout {
  if (!Number.isInteger(i) || i < 0 || i + 1 >= l.ids.length || !Number.isFinite(delta)) return l;
  const a = l.sizes[i], b = l.sizes[i + 1], total = a + b;
  const na = Math.min(total - MIN_FRAC, Math.max(MIN_FRAC, a + delta));
  if (Math.abs(na - a) < 1e-9) return l;
  const sizes = [...l.sizes];
  sizes[i] = na; sizes[i + 1] = total - na;
  return { ...l, sizes };
}

/** Her bölmenin yüzde konumu/boyutu. */
export function paneRects(l: PaneLayout): Record<string, PaneRect> {
  const out: Record<string, PaneRect> = {};
  let at = 0;
  l.ids.forEach((id, i) => {
    const s = l.sizes[i] * 100;
    out[id] = l.dir === 'row' ? { x: at, y: 0, w: s, h: 100 } : { x: 0, y: at, w: 100, h: s };
    at += s;
  });
  return out;
}

/** Ayırıcılar: `index`. ayırıcı `index`. ve `index+1`. bölme arasındadır; `pos` yüzde (kapsayıcının başından). */
export function dividers(l: PaneLayout): { index: number; pos: number }[] {
  const out: { index: number; pos: number }[] = [];
  let at = 0;
  for (let i = 0; i + 1 < l.ids.length; i++) { at += l.sizes[i] * 100; out.push({ index: i, pos: at }); }
  return out;
}
