// "Son N dakikada değişenler" arama önayarı (saf + enjekte edilen okuyucular): çalışma klasörü ağacı bir kez taranır (ana sürecin sınırlı fs:readDir'i,
// gizli/ignored/içi okunmamış klasörler atlanır), dosya yolları tek fs:statMany çağrısıyla mtime'a bakılır ve süzülür. Yeni IPC yok, ağ yok, hiçbir şey saklanmaz.
// Performans sınırı: en çok RECENT_SCAN_CAP dosya (statMany üst sınırı 5000 ile aynı); aşılırsa `capped` işaretlenir ve kullanıcıya söylenir.
import type { FileItem } from '../types';
import { flattenFiles } from './changedNav';
import { relUnderRoot } from './searchPresets';

export const RECENT_MINUTES = [5, 15, 60, 240, 1440] as const;
export const DEFAULT_RECENT_MIN = 60;
export const RECENT_SCAN_CAP = 5000; // electron/workspace/fs-ipc.cjs fs:statMany üst sınırı ile aynı olmalı (test denetler)
const SKEW_MS = 60_000; // saat farkı toleransı: gelecekteki mtime (en çok 1 dk) yine "yeni" sayılır

/** Seçilebilir süreler dışındaki değeri varsayılana çeker (yazılan/bozuk değer dizgeye ya da büyük aralığa sızmaz). */
export const clampMinutes = (n: unknown): number => (typeof n === 'number' && (RECENT_MINUTES as readonly number[]).includes(n) ? n : DEFAULT_RECENT_MIN);

/** [mtimeMs, boyut] haritasından son `minutes` dakikada değişen DOSYA yolları, en yeni önce. Klasör kayıtları (boyut 0 ve klasör) çağıran tarafından zaten verilmez. */
export function pickRecent(stats: Record<string, [number, number]> | undefined, nowMs: number, minutes: number): string[] {
  const since = nowMs - clampMinutes(minutes) * 60_000;
  const until = nowMs + SKEW_MS;
  return Object.entries(stats ?? {})
    .filter(([, v]) => Array.isArray(v) && Number.isFinite(v[0]) && v[0] >= since && v[0] <= until)
    .sort((a, b) => b[1][0] - a[1][0])
    .map(([p]) => p);
}

export type RecentResult = { ok: true; rel: string[]; scanned: number; capped: boolean } | { ok: false };

/** Kök göreli, son `minutes` dakikada değişen dosyalar. `readDir` kökü okur (yol doğrulaması ana süreçte), `statMany` fs:statMany köprüsüdür. */
export async function findRecent(
  root: string,
  minutes: number,
  deps: { readDir: (dir: string) => Promise<FileItem[]>; statMany: (paths: string[]) => Promise<{ success: boolean; stats?: Record<string, [number, number]> }>; now?: () => number }
): Promise<RecentResult> {
  let tree: FileItem[];
  try { tree = await deps.readDir(root); } catch { return { ok: false }; }
  const all = flattenFiles(tree, RECENT_SCAN_CAP + 1);
  const capped = all.length > RECENT_SCAN_CAP;
  const paths = all.slice(0, RECENT_SCAN_CAP);
  if (paths.length === 0) return { ok: true, rel: [], scanned: 0, capped: false };
  let res: Awaited<ReturnType<typeof deps.statMany>>;
  try { res = await deps.statMany(paths); } catch { return { ok: false }; }
  if (!res?.success) return { ok: false };
  const picked = pickRecent(res.stats, (deps.now ?? Date.now)(), minutes);
  const rel = picked.map((p) => relUnderRoot(p, root)).filter((x): x is string => !!x);
  return { ok: true, rel, scanned: paths.length, capped };
}
