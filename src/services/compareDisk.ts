// "Diskle karşılaştır": bir sekmedeki kaydedilmemiş içerik ile diskteki dosyanın yan yana farkı (git gerekmez).
// Saf karar mantığı burada; okuma ve sekme açma useFileOperations.ts içindedir. KVKK: veri yalnız bu cihazda okunur, saklanmaz, gönderilmez.
export const COMPARE_DISK_EVENT = 'nova:compare-disk';

/** Satır sonu farkı (CRLF/LF) değişiklik sayılmaz: Monaco modeli ile disk dosyasının satır sonu farklı olabilir. */
export const normalizeEol = (s: string): string => s.replace(/\r\n?/g, '\n');

export type DiskCompare =
  | { kind: 'same' }
  | { kind: 'diff'; original: string; modified: string };

/** `disk`: diskteki metin; `live`: sekmedeki güncel metin. Aynıysa fark sekmesi açılmaz. */
export function planDiskCompare(disk: string, live: string): DiskCompare {
  return normalizeEol(disk) === normalizeEol(live) ? { kind: 'same' } : { kind: 'diff', original: disk, modified: live };
}

/** Fark sekmesi kimliği: aynı dosya için tek sekme, yeniden karşılaştırınca yerinde yenilenir. */
export const compareDiskId = (path: string): string => `diff:disk:${path}`;
