// Yerel model önerileri ve bellek uygunluğu (G39): Ayarlar > Yapay zekâ > Ollama yöneticisinde "önerilen modeller". Saf mantık.
// Boyutlar YAKLAŞIK (4-bit nicemlenmiş Ollama etiketleri); gerçek kullanım bağlam uzunluğuna ve işletim sistemine göre değişir. Hiçbir şey kendiliğinden
// indirilmez: "Çek" adı kutuya yazar, indirme yine onay penceresiyle başlar (indirmeyi Ollama yapar). Test: ollama-advice.test.cjs
export interface Recommended { name: string; gb: number; role: 'complete' | 'chat' | 'agent' }
/** Yaklaşık disk/bellek boyutu (GB) ve tipik rol. */
export const RECOMMENDED: readonly Recommended[] = [
  { name: 'qwen2.5-coder:0.5b', gb: 0.4, role: 'complete' },
  { name: 'qwen2.5-coder:1.5b', gb: 1.0, role: 'complete' },
  { name: 'qwen2.5-coder:3b', gb: 1.9, role: 'chat' },
  { name: 'qwen2.5-coder:7b', gb: 4.7, role: 'agent' },
  { name: 'qwen2.5-coder:14b', gb: 9, role: 'agent' },
  { name: 'qwen2.5-coder:32b', gb: 20, role: 'agent' },
];

export type Fit = 'ok' | 'tight' | 'low' | 'unknown';
/** Gereken bellek ≈ model boyutu × 1,3 + 1 GB (bağlam + çalışma payı). Toplam yetmiyorsa 'low'; toplam yeter ama boş bellek yetmiyorsa 'tight'. */
export function fit(gb: number, totalGB: number | null, freeGB: number | null): Fit {
  if (!totalGB || totalGB <= 0 || !Number.isFinite(totalGB)) return 'unknown';
  const need = gb * 1.3 + 1;
  if (totalGB < need) return 'low';
  if (freeGB != null && Number.isFinite(freeGB) && freeGB < need) return 'tight';
  return 'ok';
}

/** Kurulu mu: tam ad ya da `:latest` eşleşmesi (büyük/küçük harf duyarsız). */
export function isInstalled(name: string, installed: readonly string[]): boolean {
  const n = name.toLowerCase();
  return installed.some((i) => { const l = i.toLowerCase(); return l === n || l === `${n}:latest`; });
}

/** Ana süreç yanıtını doğrular: sayılar sonlu ve makul değilse null. */
export function toMemory(r: unknown): { totalGB: number; freeGB: number } | null {
  if (!r || typeof r !== 'object') return null;
  const o = r as Record<string, unknown>;
  const ok = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v > 0 && v < 100000;
  return ok(o.totalGB) && typeof o.freeGB === 'number' && Number.isFinite(o.freeGB) && o.freeGB >= 0 ? { totalGB: o.totalGB as number, freeGB: o.freeGB } : null;
}
