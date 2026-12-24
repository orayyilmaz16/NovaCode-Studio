// Sekme grupları: açık sekme kümesini adla kaydet, tek tıkla geri yükle, sil / tümünü unut.
// KVKK: yalnız dosya YOLLARI ve grup adı bu cihazın localStorage'ında tutulur (içerik, imleç, kaydedilmemiş metin yok); ağa gönderilmez,
// analitiğe girmez. Tümünü unut anahtarı siler. Saklama süresi: kullanıcı silene kadar. Karar mantığı saf; depo ve açma işlevleri dışarıdan verilir.
export const TAB_SETS_KEY = 'nova.tabSets.v1';
export const TAB_SETS_EVENT = 'nova:tab-sets';
export const MAX_SETS = 20;
export const MAX_PATHS = 50;
export const MAX_NAME = 40;
const MAX_PATH_LEN = 4096;

/** `root`: yalnız o çalışma klasöründe gösterilir ("yalnız bu klasör"); yoksa her klasörde görünür. */
export interface TabSet { name: string; paths: string[]; active?: string; at: number; root?: string }

/** Depo yüzeyi (localStorage'ın alt kümesi; testte sahte verilir). */
export interface KvStore { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }

const cleanName = (n: string): string => n.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
/** Karşılaştırma anahtarı: büyük/küçük harf ve i/ı/İ/I farkı yok sayılır ("AYIKLAMA" = "ayıklama"). */
export const normName = (n: string): string => cleanName(n).toLowerCase().replace(/\u0307/g, '').replace(/\u0131/g, 'i');
/** Klasör karşılaştırma anahtarı: ayraç, sondaki ayraç ve büyük/küçük harf duyarsız. */
export const normRoot = (r: string | null | undefined): string => (r ? r.split('\\').join('/').replace(/\/+$/, '').toLowerCase() : '');
const scopeOf = (s: { root?: string }): string => normRoot(s.root);
/** Aynı ad farklı klasör kapsamında ayrı kayıttır (başka klasörün grubu üzerine yazılmaz). */
const sameSet = (s: TabSet, name: string, root: string): boolean => normName(s.name) === normName(name) && scopeOf(s) === root;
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
    const key = `${normName(name)}\0${normRoot(typeof o.root === 'string' && isPath(o.root) ? o.root : undefined)}`;
    if (!name || seen.has(key)) continue;
    const paths = Array.isArray(o.paths) ? [...new Set(o.paths.filter(isPath))].slice(0, MAX_PATHS) : [];
    if (paths.length === 0) continue;
    const active = isPath(o.active) && paths.includes(o.active) ? o.active : undefined;
    const root = isPath(o.root) ? o.root : undefined;
    seen.add(key);
    out.push({ name, paths, active, at: typeof o.at === 'number' && Number.isFinite(o.at) ? o.at : 0, ...(root ? { root } : {}) });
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

/** Aynı ad + aynı klasör kapsamında (büyük/küçük harf duyarsız) kaydedersen üzerine yazılır. Sınır dolunca yeni ad reddedilir (sessizce silinmez).
 *  `root` verilirse grup yalnız o klasörde görünür ("yalnız bu klasör"). */
export function saveSet(store: KvStore | null | undefined, nameRaw: string, paths: readonly string[], active?: string, now = Date.now(), root?: string | null): SaveResult {
  const name = cleanName(nameRaw);
  if (!name) return { ok: false, reason: 'name' };
  const clean = [...new Set(paths.filter(isPath))].slice(0, MAX_PATHS);
  if (clean.length === 0) return { ok: false, reason: 'empty' };
  const scoped = root && isPath(root) ? root : undefined;
  const sets = loadSets(store);
  const i = sets.findIndex((s) => sameSet(s, name, normRoot(scoped)));
  if (i < 0 && sets.length >= MAX_SETS) return { ok: false, reason: 'full' };
  const entry: TabSet = { name, paths: clean, active: active && clean.includes(active) ? active : undefined, at: now, ...(scoped ? { root: scoped } : {}) };
  const next = i >= 0 ? sets.map((s, k) => (k === i ? entry : s)) : [...sets, entry];
  return persist(store, next) ? { ok: true, sets: next, replaced: i >= 0 } : { ok: false, reason: 'storage' };
}

/** Ada (ve verilirse klasör kapsamına) göre siler; `root` verilmezse aynı adlı tüm kayıtlar gider. Kapsam: "" = her klasörde görünen grup. */
export function deleteSet(store: KvStore | null | undefined, name: string, root?: string | null): TabSet[] {
  const next = loadSets(store).filter((s) => !(normName(s.name) === normName(name) && (root === undefined || scopeOf(s) === normRoot(root))));
  persist(store, next);
  return next;
}

/** Bu klasörde görünen gruplar: klasöre bağlı olmayanlar + bu klasöre bağlı olanlar. `hidden`: başka klasörlere bağlı (listelenmeyen) grup sayısı. */
export function visibleSets(sets: readonly TabSet[], root: string | null | undefined): { shown: TabSet[]; hidden: number } {
  const r = normRoot(root);
  const shown = sets.filter((s) => !s.root || scopeOf(s) === r);
  return { shown, hidden: sets.length - shown.length };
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
  /** Verilirse açmadan önce çağrılır: listedeki yollar DIŞINDAKİ sekmeleri kapatır (kirli sekme onayı çağıranda). false = kullanıcı vazgeçti. */
  closeOthers?: (keepPaths: string[]) => Promise<boolean>;
}
export interface RestoreResult { opened: number; missing: number; cancelled?: boolean }

/** Grubu geri yükler: var olmayan dosyaları atlar, sırayla açar, etkin sekmeyi sona bırakır (böylece öne gelir). `closeOthers` yoksa mevcut sekmelere dokunmaz.
 *  closeOthers verilmişse yalnız açılacak dosya varsa çağrılır (boş gruba "hepsini kapat" olmaz); vazgeçilirse hiçbir şey açılmaz ya da kapanmaz. */
export async function restoreSet(set: TabSet, d: RestoreDeps): Promise<RestoreResult> {
  const inside = set.paths.filter((p) => isUnderRoot(p, d.root));
  const found = inside.length ? await d.existing(inside) : new Set<string>();
  const keep = (p: string) => (isUnderRoot(p, d.root) ? (found === null ? true : found.has(p)) : false);
  const list = set.paths.filter(keep);
  const missing = set.paths.length - list.length;
  if (d.closeOthers && list.length > 0 && !(await d.closeOthers([...list]))) return { opened: 0, missing, cancelled: true };
  if (set.active && list.includes(set.active)) { list.splice(list.indexOf(set.active), 1); list.push(set.active); }
  for (const p of list) { d.open(p); await d.wait(60); }
  return { opened: list.length, missing };
}
