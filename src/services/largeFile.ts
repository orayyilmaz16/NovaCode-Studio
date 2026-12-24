// Büyük dosya (≥5 MB) salt okunur parça görünümünün saf yardımcıları. Okuma ana süreçte (fs:readChunk, yol doğrulamalı, en çok 256 KB);
// burada yalnız konum hesabı ve biçim var. Yazma yolu yoktur; içerik saklanmaz, ağa gitmez.
export const LARGE_FILE_BYTES = 5 * 1024 * 1024; // electron/workspace/fs-ipc.cjs MAX_OPEN_BYTES ile aynı (test denetler)
export const LARGE_CHUNK = 128 * 1024;

/** Bayt sayısı okunur biçimde ("5,2 MB"); sayı biçimi yerel ayardan bağımsız (ayrıntı gerekmez). */
export function formatBytes(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '0 B';
  if (n < 1024) return `${Math.round(n)} B`;
  const u = ['KB', 'MB', 'GB', 'TB'];
  let v = n / 1024;
  let i = 0;
  while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
  return `${v >= 100 ? Math.round(v) : Math.round(v * 10) / 10} ${u[i]}`;
}

/** Yüzdeye atlama konumu (0-100, bozuk değer sınırlanır); 0 hariç konum satır başına hizalanmalıdır (skipPartial). */
export function jumpTarget(size: number, percent: number): { offset: number; skipPartial: boolean } {
  const p = Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : 0;
  const offset = Math.min(Math.max(0, size - 1), Math.floor((size * p) / 100));
  return { offset, skipPartial: offset > 0 };
}

/** Sona atlama: son parça (satır başına hizalı). */
export function endTarget(size: number, chunk = LARGE_CHUNK): { offset: number; skipPartial: boolean } {
  const offset = Math.max(0, size - chunk);
  return { offset, skipPartial: offset > 0 };
}

/**
 * Önceki parça: geçmiş yığınında kayıtlı başlangıç varsa o; yoksa (atlamadan sonra) bir parça geri, satır başına hizalı.
 * Başlangıçtaysa null.
 */
export function prevTarget(stack: readonly number[], curStart: number, chunk = LARGE_CHUNK): { offset: number; skipPartial: boolean; stack: number[] } | null {
  if (curStart <= 0) return null;
  if (stack.length) return { offset: stack[stack.length - 1], skipPartial: false, stack: stack.slice(0, -1) };
  const offset = Math.max(0, curStart - chunk);
  return { offset, skipPartial: offset > 0, stack: [] };
}

/** Konum çubuğu yüzdesi (0-100, tam sayı). */
export const percentAt = (end: number, size: number): number => (size > 0 ? Math.min(100, Math.floor((end / size) * 100)) : 100);

/** Dosya adı büyük dosya görünümü için uygun mu: SQLite/görsel gibi ikili görüntüleyicisi olanlar kendi yoluna gider. */
export const wantsLargeView = (reason: string | undefined, remote: boolean): boolean => reason === 'large' && !remote;
