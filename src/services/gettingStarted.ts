// "Başlarken" listesi: karşılama sayfasında 6 adımlık ilk kullanım rehberi. Yalnız kapalı listedeki adım kimlikleri ve "gizli" bayrağı
// bu cihazda (localStorage, nova.gettingStarted.v1) tutulur; dosya adı, yol, içerik, kullanıcı kimliği yok; ağa gitmez.
// Saf mantık + küçük dış depo (test Vite SSR ile yükler). Kural: docs/brain/actions/smart-welcome.md
export const GS_STEPS = ['openFolder', 'newFile', 'ai', 'git', 'terminal', 'shortcuts'] as const;
export type GsStep = (typeof GS_STEPS)[number];
export interface GsData { done: GsStep[]; hidden: boolean }

export const GS_KEY = 'nova.gettingStarted.v1';
export const isGsStep = (v: unknown): v is GsStep => typeof v === 'string' && (GS_STEPS as readonly string[]).includes(v);

/** Bozuk/yabancı veriyi güvenli biçime çevirir: bilinmeyen kimlik atılır, tekrarlar silinir, sıra GS_STEPS sırasıdır. */
export function sanitizeGs(raw: unknown): GsData {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const got = new Set(Array.isArray(r.done) ? r.done.filter(isGsStep) : []);
  return { done: GS_STEPS.filter((s) => got.has(s)), hidden: r.hidden === true };
}

type KV = { getItem(k: string): string | null; setItem(k: string, v: string): void };

/** Her değişiklikte `get()` yeni nesne döner (useSyncExternalStore için kararlı anlık görüntü). Depolama hataları yutulur. */
export function createGsStore(storage: KV | null) {
  const load = (): GsData => { try { const raw = storage?.getItem(GS_KEY); return sanitizeGs(raw ? JSON.parse(raw) : null); } catch { return sanitizeGs(null); } };
  let data = load();
  const listeners = new Set<() => void>();
  const commit = (next: GsData) => {
    data = next;
    try { storage?.setItem(GS_KEY, JSON.stringify(next)); } catch { /* kota/erişim yok: bellekte devam */ }
    listeners.forEach((l) => l());
  };
  return {
    get: (): GsData => data,
    subscribe(l: () => void): () => void { listeners.add(l); return () => { listeners.delete(l); }; },
    /** Adımı tamamlandı yapar (zaten yapıldıysa dokunmaz). */
    markDone(step: unknown): void { if (isGsStep(step) && !data.done.includes(step)) commit(sanitizeGs({ done: [...data.done, step], hidden: data.hidden })); },
    /** Elle işaretle/kaldır. */
    toggle(step: unknown): void {
      if (!isGsStep(step)) return;
      commit(sanitizeGs({ done: data.done.includes(step) ? data.done.filter((s) => s !== step) : [...data.done, step], hidden: data.hidden }));
    },
    setHidden(hidden: boolean): void { commit({ ...data, hidden }); },
  };
}

function browserStorage(): KV | null {
  try { return typeof window !== 'undefined' ? window.localStorage : null; } catch { return null; }
}
export const gettingStarted = createGsStore(browserStorage());
