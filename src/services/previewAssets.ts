/** Önizleme varlık okuma yardımcıları (saf, test edilebilir).
 *  Sorun: HTML önizleme her yeniden kurulumda (350 ms debounce, her tuş vuruşundan sonra) CSS/JS/görsel/yazı tiplerini diskten IPC ile yeniden okuyup base64'lüyordu ve hepsini sırayla bekliyordu.
 *  Çözüm: (1) aynı yol için okuma bir kez yapılır (uçuştaki istek de paylaşılır), (2) okumalar sınırlı paralellikle yapılır.
 *  Bayatlık: dosya izleyici herhangi bir değişiklik bildirince önbellek TAMAMEN boşaltılır; editördeki kaydedilmemiş içerik önbelleğe hiç girmez. */
export interface AssetCache<T> {
  get(key: string, load: () => Promise<T | null>): Promise<T | null>;
  clear(): void;
  readonly size: number;
}

export function createAssetCache<T>(max = 200): AssetCache<T> {
  const map = new Map<string, Promise<T | null>>();
  return {
    get(key, load) {
      const hit = map.get(key);
      if (hit) return hit;
      const p = load().then(
        (v) => { if (v === null && map.get(key) === p) map.delete(key); return v; }, // bulunamayan/okunamayan sonuç saklanmaz: dosya sonradan eklenebilir
        (e) => { if (map.get(key) === p) map.delete(key); throw e; },
      );
      map.set(key, p);
      while (map.size > max) map.delete(map.keys().next().value as string); // en eski çıkar
      return p;
    },
    clear() { map.clear(); },
    get size() { return map.size; },
  };
}

/** Sıra korunarak en çok `limit` eşzamanlı çalıştırır (disk/IPC'yi boğmaz). */
export async function mapLimit<I, O>(items: readonly I[], limit: number, fn: (item: I, index: number) => Promise<O>): Promise<O[]> {
  const out = new Array<O>(items.length);
  let next = 0;
  const worker = async () => { for (;;) { const i = next++; if (i >= items.length) return; out[i] = await fn(items[i], i); } };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, worker));
  return out;
}
