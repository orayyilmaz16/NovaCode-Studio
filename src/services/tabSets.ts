// Sekme grupları: açık sekme kümesini adla kaydet, tek tıkla geri yükle, sil / tümünü unut.
// KVKK: yalnız dosya YOLLARI ve grup adı bu cihazın localStorage'ında tutulur (içerik, imleç, kaydedilmemiş metin yok); ağa gönderilmez,
// analitiğe girmez. Tümünü unut anahtarı siler. Saklama süresi: kullanıcı silene kadar. Karar mantığı saf; depo ve açma işlevleri dışarıdan verilir.
export const TAB_SETS_KEY = 'nova.tabSets.v1';
export const TAB_SETS_EVENT = 'nova:tab-sets';
export const MAX_SETS = 20;
export const MAX_PATHS = 50;
export const MAX_NAME = 40;
const MAX_PATH_LEN = 4096;

export interface TabSet { name: string; paths: string[]; active?: string; at: number }

/** Depo yüzeyi (localStorage'ın alt kümesi; testte sahte verilir). */
export interface KvStore { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }

const cleanName = (n: string): string => n.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
/** Karşılaştırma anahtarı: büyük/küçük harf ve i/ı/İ/I farkı yok sayılır ("AYIKLAMA" = "ayıklama"). */
export const normName = (n: string): string => cleanName(n).toLowerCase().replace(/\u0307/g, '').replace(/\u0131/g, 'i');
const isPath = (p: unknown): p is string => typeof p === 'string' && p.length > 0 && p.length <= MAX_PATH_LEN && !p.includes('\0');

/** Bozuk/yabancı veriyi ayıklar: yalnız geçerli, ad+yol içeren kayıtlar; sınırlar zorlanır. */
export function sanitizeSets(raw: unknown): TabSet[] {
  if (!Array.isArray(raw)) return [];
  const out: TabSet[] = [];
  const seen = new Set<string>();
  for (const r of raw) {
    if (!r || typeof r !== 'object') continue;
    const o = r as Record<string, unknown>;
    const name = typeof o.name === 'string' ? cleanName(o.name) : '';
    if (!name || seen.has(normName(name))) continue;
    const paths = Array.isArray(o.paths) ? [...new Set(o.paths.filter(isPath))].slice(0, MAX_PATHS) : [];
    if (paths.length === 0) continue;
    const active = isPath(o.active) && paths.includes(o.active) ? o.active : undefined;
    seen.add(normName(name));
    out.push({ name, paths, active, at: typeof o.at === 'number' && Number.isFinite(o.at) ? o.at : 0 });
    if (out.length >= MAX_SETS) break;
  }
  return out;
}

export function loadSets(store: KvStore | null | undefined): TabSet[] {
  try { return store ? sanitizeSets(JSON.parse(store.getItem(TAB_SETS_KEY) ?? '[]')) : []; } catch { return []; }
}
function persist(store: KvStore | null | undefined, sets: TabSet[]): boolean {
  try { if (!store) return false; store.setItem(TAB_SETS_KEY, JSON.stringify(sets)); return true; } catch { return false; }
}

export type SaveResult = { ok: true; sets: TabSet[]; replaced: boolean } | { ok: false; reason: 'name' | 'empty' | 'full' | 'storage' };

/** Aynı ada (büyük/küçük harf duyarsız) kaydedersen üzerine yazılır. Sınır dolunca yeni ad reddedilir (sessizce silinmez). */
export function saveSet(store: KvStore | null | undefined, nameRaw: string, paths: readonly string[], active?: string, now = Date.now()): SaveResult {
  const name = cleanName(nameRaw);
  if (!name) return { ok: false, reason: 'name' };
  const clean = [...new Set(paths.filter(isPath))].slice(0, MAX_PATHS);
  if (clean.length === 0) return { ok: false, reason: 'empty' };
  const sets = loadSets(store);
  const i = sets.findIndex((s) => normName(s.name) === normName(name));
  if (i < 0 && sets.length >= MAX_SETS) return { ok: false, reason: 'full' };
  const entry: TabSet = { name, paths: clean, active: active && clean.includes(active) ? active : undefined, at: now };
  const next = i >= 0 ? sets.map((s, k) => (k === i ? entry : s)) : [...sets, entry];
  return persist(store, next) ? { ok: true, sets: next, replaced: i >= 0 } : { ok: false, reason: 'storage' };
}

export function deleteSet(store: KvStore | null | undefined, name: string): TabSet[] {
  const next = loadSets(store).filter((s) => normName(s.name) !== normName(name));
  persist(store, next);
  return next;
}

/** Tümünü unut: anahtar tamamen silinir (boş liste yazılmaz). */
export function forgetAllSets(store: KvStore | null | undefined): void {
  try { store?.removeItem(TAB_SETS_KEY); } catch { /* depo yok */ }
}

const slash = (p: string): string => p.split('\\').join('/');
/** Yol çalışma klasörünün içinde mi (Windows'ta büyük/küçük harf ve ayraç duyarsız). */
export function isUnderRoot(p: string, root: string | null | undefined): boolean {
  if (!root) return false;
  const r = slash(root).replace(/\/+$/, '').toLowerCase();
  const x = slash(p).toLowerCase();
  return x.startsWith(r + '/');
}

/** Kaydedilecek sekme yolları: yalnız diskte yolu olan, fark sekmesi olmayan ve çalışma klasörü içindeki dosyalar (dışarıdakiler yeniden açılırken engellenebilir). */
export function pathsToSave(tabs: ReadonlyArray<{ path?: string; diff?: unknown }>, root: string | null | undefined): string[] {
  return tabs.filter((t) => t.path && !t.diff && isUnderRoot(t.path, root)).map((t) => t.path as string);
}

export interface RestoreDeps {
  /** Var olan yolların kümesi (çalışma klasörü içi yollar için); null = denetlenemedi, hepsi denenir. */
  existing: (paths: string[]) => Promise<Set<string> | null>;
  open: (path: string) => void;
  wait: (ms: number) => Promise<void>;
  root: string | null | undefined;
}
export interface RestoreResult { opened: number; missing: number }

/** Grubu geri yükler: var olmayan dosyaları atlar, sırayla açar, etkin sekmeyi sona bırakır (böylece öne gelir). Mevcut sekmelere dokunmaz. */
export async function restoreSet(set: TabSet, d: RestoreDeps): Promise<RestoreResult> {
  const inside = set.paths.filter((p) => isUnderRoot(p, d.root));
  const found = inside.length ? await d.existing(inside) : new Set<string>();
  const keep = (p: string) => (isUnderRoot(p, d.root) ? (found === null ? true : found.has(p)) : false);
  const list = set.paths.filter(keep);
  if (set.active && list.includes(set.active)) { list.splice(list.indexOf(set.active), 1); list.push(set.active); }
  for (const p of list) { d.open(p); await d.wait(60); }
  return { opened: list.length, missing: set.paths.length - list.length };
}
