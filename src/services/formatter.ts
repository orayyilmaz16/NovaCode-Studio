// Belge biçimlendirici: Prettier (tarayıcı sürümü, yerel çalışır; kod hiçbir sunucuya gitmez).
// Monaco'nun yerleşik biçimlendiricisi Markdown/YAML/SCSS/LESS gibi dilleri bilmez; bu servis dosya uzantısından ayrıştırıcıyı seçer.
// Ağır paketler yalnız ilk biçimlendirmede ve yalnız gereken dil için yüklenir (dinamik import).
import type { FormatOptions, FormatOutcome, FormatResult } from './prettierCore';
import { formatLocal, prettierParserFor } from './prettierCore';
export { prettierParserFor };
export type { FormatOptions, FormatOutcome, FormatResult };

// Prettier ayrı bir Web Worker'da çalışır (büyük dosyada arayüzü dondurmaz: ölçüm 06.12.2026, 145 KB iki sürüm ~2,6 sn).
// Worker açılamazsa (test ortamı, kısıtlı CSP) arayüz iş parçacığındaki yedek yola düşer.
type Pending = { resolve: (r: FormatOutcome) => void };
let worker: Worker | null | undefined;
let seq = 0;
const pending = new Map<number, Pending>();
function getWorker(): Worker | null {
  if (worker !== undefined) return worker;
  try {
    if (typeof Worker === 'undefined') return (worker = null);
    const w = new Worker(new URL('../workers/prettier.worker.ts', import.meta.url), { type: 'module' });
    w.onmessage = (e: MessageEvent<{ id: number; out: FormatOutcome }>) => { pending.get(e.data.id)?.resolve(e.data.out); pending.delete(e.data.id); };
    w.onerror = () => { // worker çöktü: bekleyenleri yedek yola aktar, sonra yeniden kurulabilsin
      worker = null; w.terminate();
      const rest = [...pending.values()]; pending.clear();
      rest.forEach((p) => p.resolve({ ok: false, reason: 'other' }));
    };
    return (worker = w);
  } catch { return (worker = null); }
}

/**
 * Metni biçimlendirir. Desteklenmeyen uzantıda, sözdizimi hatasında ya da başka bir hatada `null` döner
 * (çağıran metni olduğu gibi bırakır; yarım ya da bozuk çıktı yazılmaz).
 */
export async function formatWithPrettier(text: string, fileName: string, o: FormatOptions = {}): Promise<FormatResult | null> {
  const r = await formatDetailed(text, fileName, o);
  return r.ok ? { text: r.text, cursorOffset: r.cursorOffset } : null;
}

/** `formatWithPrettier` ile aynı işi yapar ama başarısızlık nedenini döndürür (durum çubuğu "satır N'de sözdizimi hatası" diyebilsin). */
/** Harici biçimlendirici (Biome/Black) bu dosya türünü yapabilir mi? Uzantı izin listesi ana süreçtekiyle aynıdır (orada yeniden doğrulanır). */
const EXTERNAL: Record<string, string[]> = { biome: ['js', 'jsx', 'mjs', 'cjs', 'ts', 'tsx', 'json', 'jsonc', 'css'], black: ['py'] };
export const externalExt = (tool: string | undefined, fileName: string): string | null => {
  const ext = /\.([A-Za-z0-9]+)$/.exec(fileName)?.[1]?.toLowerCase() ?? '';
  return tool && EXTERNAL[tool]?.includes(ext) ? ext : null;
};

/** Seçilen harici biçimlendiriciyle biçimlendirir; araç yok/güvensiz klasör/hata → { ok:false } (Prettier'a sessizce dönülmez). */
export async function formatExternal(text: string, fileName: string, tool: string, cursor = 0): Promise<FormatOutcome> {
  const ext = externalExt(tool, fileName);
  const api = window.electronAPI?.formatExternal;
  if (!ext || !api) return { ok: false, reason: 'unsupported' };
  try {
    const r = await api(tool, ext, text);
    return r.ok ? { ok: true, text: r.text, cursorOffset: Math.max(0, Math.min(cursor, r.text.length)) } : { ok: false, reason: 'other' };
  } catch { return { ok: false, reason: 'other' }; }
}

export function formatDetailed(text: string, fileName: string, o: FormatOptions = {}): Promise<FormatOutcome> {
  if (!prettierParserFor(fileName)) return Promise.resolve({ ok: false, reason: 'unsupported' });
  const w = getWorker();
  if (!w) return formatLocal(text, fileName, o);
  return new Promise<FormatOutcome>((resolve) => {
    const id = ++seq;
    pending.set(id, { resolve });
    try { w.postMessage({ id, text, fileName, o }); } catch { pending.delete(id); void formatLocal(text, fileName, o).then(resolve); }
  });
}

/**
 * Eski ve yeni metin arasındaki en küçük tek değişiklik aralığı (ortak başlangıç ve son eki atar).
 * Düzenleyiciye yalnız gerçekten değişen kısım yazılır: belgenin tamamı yeniden yazılmadığı için imleç, kaydırma ve seçim yerinde kalır.
 * Dönen `start`/`end` eski metindeki karakter konumlarıdır; `text` yerine yazılacak metindir. Fark yoksa null.
 */
export function minimalEdit(before: string, after: string): { start: number; end: number; text: string } | null {
  if (before === after) return null;
  const max = Math.min(before.length, after.length);
  let a = 0;
  while (a < max && before.charCodeAt(a) === after.charCodeAt(a)) a++;
  let b = 0;
  while (b < max - a && before.charCodeAt(before.length - 1 - b) === after.charCodeAt(after.length - 1 - b)) b++;
  return { start: a, end: before.length - b, text: after.slice(a, after.length - b) };
}

/** İki metin arasında değişen satır sayısı (en küçük düzenleme aralığındaki eski/yeni satırların büyüğü); fark yoksa 0. */
export function changedLines(before: string, after: string): number {
  const e = minimalEdit(before, after);
  if (!e) return 0;
  const count = (t: string) => (t === '' ? 0 : t.split('\n').length);
  return Math.max(count(before.slice(e.start, e.end)), count(e.text), 1);
}

/**
 * "Bu metin bu ayarlarla zaten biçimlendirildi" hafızası: dosya yolu başına son biçimli metin ve ayar anahtarı.
 * Metin ve ayarlar değişmediyse Prettier tekrar çalıştırılmaz (Ctrl+S'e her basışta boşuna işlem ve gösterge olmaz).
 */
export function createFormattedMemo(max = 30) {
  const m = new Map<string, { text: string; key: string }>();
  return {
    has: (path: string, text: string, key: string) => { const h = m.get(path); return !!h && h.text === text && h.key === key; },
    set: (path: string, text: string, key: string) => {
      m.delete(path);
      m.set(path, { text, key });
      if (m.size > max) m.delete(m.keys().next().value as string);
    },
    clear: () => m.clear()
  };
}
