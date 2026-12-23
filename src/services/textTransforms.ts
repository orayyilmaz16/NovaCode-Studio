// Satır ve metin dönüştürücüleri (saf işlevler): sırala, yinelenenleri sil, ters çevir, boş satırları sil, harf/biçim dönüştürme.
// Editör bağlantısı: editorBridge.transformActive. Komut listesi: editorToolCommands.ts. Hepsi cihazda çalışır, hiçbir veri saklanmaz ya da gönderilmez.

export type TransformId =
  | 'sortAsc' | 'sortDesc' | 'unique' | 'reverse' | 'blank'
  | 'upper' | 'lower' | 'title' | 'camel' | 'pascal' | 'snake' | 'kebab' | 'constant';

/** Satır işleri: seçim tam satırlara genişletilir (seçim yoksa tüm belge). Öbürleri seçili metne (yoksa imlecin kelimesine) uygulanır. */
export const LINE_TRANSFORMS: ReadonlySet<TransformId> = new Set<TransformId>(['sortAsc', 'sortDesc', 'unique', 'reverse', 'blank']);

const EOL = /\r\n|\n/;
// Sayıları sayı gibi, harf büyüklüğünü yok sayarak karşılaştırır ("a2" < "a10"); eşitlikte özgün metin sırası belirler (kararlı)
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
const cmp = (a: string, b: string) => collator.compare(a, b) || (a < b ? -1 : a > b ? 1 : 0);

/** Kelimelere böler: harf/rakam dışı ayraçlar, küçük→BÜYÜK sınırı (fooBar) ve kısaltma sonu (HTTPServer → HTTP, Server). */
export function splitWords(s: string): string[] {
  return s
    .replace(/(\p{Ll}|\p{N})(\p{Lu})/gu, '$1 $2')
    .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

const cap = (w: string) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : w);

const WORD_CASE: Partial<Record<TransformId, (words: string[]) => string>> = {
  camel: (w) => w.map((x, i) => (i === 0 ? x.toLowerCase() : cap(x))).join(''),
  pascal: (w) => w.map(cap).join(''),
  snake: (w) => w.map((x) => x.toLowerCase()).join('_'),
  kebab: (w) => w.map((x) => x.toLowerCase()).join('-'),
  constant: (w) => w.map((x) => x.toUpperCase()).join('_'),
};

/** Her satırın baştaki/sondaki boşluğunu koruyup ortasını dönüştürür (girinti bozulmaz, boş satır olduğu gibi kalır). */
function perLine(text: string, fn: (core: string) => string): string {
  return text.split(EOL).map((line) => {
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(line);
    return m && m[2] ? m[1] + fn(m[2]) + m[3] : line;
  }).join('\n');
}

/** Metni dönüştürür. Satır işlerinde satır sonları '\n' olur (Monaco yazarken belgenin kendi satır sonuna çevirir). */
export function transformText(id: TransformId, text: string): string {
  switch (id) {
    case 'sortAsc': return text.split(EOL).sort(cmp).join('\n');
    case 'sortDesc': return text.split(EOL).sort((a, b) => cmp(b, a)).join('\n');
    case 'unique': return [...new Set(text.split(EOL))].join('\n');
    case 'reverse': return text.split(EOL).reverse().join('\n');
    case 'blank': return text.split(EOL).filter((l) => l.trim() !== '').join('\n');
    case 'upper': return text.toUpperCase();
    case 'lower': return text.toLowerCase();
    case 'title': return perLine(text, (c) => c.replace(/[\p{L}\p{N}]+/gu, cap));
    default: {
      const f = WORD_CASE[id];
      return f ? perLine(text, (c) => f(splitWords(c))) : text;
    }
  }
}

/**
 * Seçimin kapsadığı satır aralığı (1 tabanlı, dahil). Seçim sonraki satırın başında bitiyorsa (tam satır seçimi) o satır dışarıda kalır.
 */
export function lineSpan(startLine: number, endLine: number, endColumn: number): { from: number; to: number } {
  const from = Math.min(startLine, endLine);
  let to = Math.max(startLine, endLine);
  if (to > from && endColumn === 1) to -= 1;
  return { from, to };
}
