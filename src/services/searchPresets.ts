// Arama kapsamı önayarları (saf): "yalnız açık sekmeler" ve "Git ile değişenler" → arama IPC'sinin "dahil" glob listesi.
// Her dosya TEK desen olur (kökten, yazım biçimi korunur); üst sınır ana sürecin MAX_PATTERNS değeriyle aynıdır (search-glob.cjs).
// Üst klasörde bulunan dosya "./ad" olarak yazılır: yalnız kökteki o dosya (her derinlikteki aynı ad değil). Dosya adında "{ } , * ?" olanlar
// glob söz diziminde güvenle yazılamadığı için atlanır ve sayılır. Yeni IPC/veri yok: yalnız mevcut yol listesi dizgeye çevrilir.
export const PRESET_MAX = 100; // electron/workspace/search-glob.cjs MAX_PATTERNS ile aynı olmalı (test denetler)
const MAX_LEN = 200;
const UNSAFE = /[{},*?\0\r\n]/;

export type PresetId = 'open' | 'changed' | 'recent';
export interface PresetPlan { include: string; count: number; capped: boolean; skipped: number }

const slash = (p: string): string => p.split('\\').join('/');

/** Kökün altındaysa göreli yol ('/' ayraçlı), değilse null. */
export function relUnderRoot(p: string, root: string | null | undefined): string | null {
  if (!root) return null;
  const r = slash(root).replace(/\/+$/, '');
  const x = slash(p);
  return x.toLowerCase().startsWith(r.toLowerCase() + '/') ? x.slice(r.length + 1) : null;
}

/** Göreli yollardan (sonu "/" olan = klasör) dahil listesi üretir. */
export function presetInclude(rel: readonly string[]): PresetPlan {
  const pats: string[] = [];
  let skipped = 0;
  let capped = false;
  for (const raw of new Set(rel)) {
    const p = slash(raw).replace(/^\.?\/+/, '');
    if (!p) continue;
    const dir = p.endsWith('/');
    const body = dir ? p.replace(/\/+$/, '') : p;
    if (!body || UNSAFE.test(body)) { skipped++; continue; }
    const pat = dir ? `${body}/**` : body.includes('/') ? body : `./${body}`;
    if (pat.length > MAX_LEN) { skipped++; continue; }
    if (pats.length >= PRESET_MAX) { capped = true; continue; }
    pats.push(pat);
  }
  return { include: pats.join(','), count: pats.length, capped, skipped };
}

/** Hiçbir dosyayla eşleşmeyen dahil deseni: önayar açıkken kaynak liste boşsa boş dizge (= tüm proje) yerine bu kullanılır. */
export const NO_MATCH_INCLUDE = './\uFFFFnova-no-files';

export type ChangedAvailability = 'ok' | 'locked' | 'norepo' | 'none';

/** "Git ile değişenler" önayarı kullanılabilir mi: GitHub oturumu yoksa (git:status kilitli), depo değilse ya da değişiklik yoksa neden döner. */
export function changedAvailability(status: { isRepo: boolean; locked?: boolean; files?: ReadonlyArray<{ path: string }> } | null | undefined): ChangedAvailability {
  if (status?.locked) return 'locked';
  if (!status?.isRepo) return 'norepo';
  return (status.files ?? []).length > 0 ? 'ok' : 'none';
}

/** Önayarın kök göreli kaynak yolları. Açık sekmeler: kök altındakiler; değişenler: Git durumundaki dosyalar + izlenmeyen klasörler (dir/). */
export function presetSource(
  id: PresetId,
  src: { openPaths: readonly string[]; root: string | null | undefined; changedRel: readonly string[]; recentRel?: readonly string[] }
): string[] {
  if (id === 'changed') return [...src.changedRel];
  if (id === 'recent') return [...(src.recentRel ?? [])]; // son N dakikada değişenler (recentChanged.findRecent, en yeni önce)
  return src.openPaths.map((p) => relUnderRoot(p, src.root)).filter((x): x is string => !!x);
}
