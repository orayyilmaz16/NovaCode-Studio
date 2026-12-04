// Belge biçimlendirici: Prettier (tarayıcı sürümü, yerel çalışır; kod hiçbir sunucuya gitmez).
// Monaco'nun yerleşik biçimlendiricisi Markdown/YAML/SCSS/LESS gibi dilleri bilmez; bu servis dosya uzantısından ayrıştırıcıyı seçer.
// Ağır paketler yalnız ilk biçimlendirmede ve yalnız gereken dil için yüklenir (dinamik import).
import type { CursorOptions, Plugin } from 'prettier';
import type { PrettierConfig } from './formatConfig';

type PluginKey = 'babel' | 'estree' | 'postcss' | 'html' | 'markdown' | 'yaml';
interface Spec { parser: string; plugins: PluginKey[] }

const JS: Spec = { parser: 'babel', plugins: ['babel', 'estree'] };
// babel-ts: TypeScript'i ~2 MB'lık typescript eklentisi yerine babel ile ayrıştırır (çıktı aynı; paket bütçesi ve #308)
const TS: Spec = { parser: 'babel-ts', plugins: ['babel', 'estree'] };
const JSON_: Spec = { parser: 'json', plugins: ['babel', 'estree'] };
const SPECS: Record<string, Spec> = {
  js: JS, jsx: JS, mjs: JS, cjs: JS,
  ts: TS, tsx: TS, mts: TS, cts: TS,
  json: JSON_, jsonc: { parser: 'jsonc', plugins: ['babel', 'estree'] }, json5: { parser: 'json5', plugins: ['babel', 'estree'] },
  css: { parser: 'css', plugins: ['postcss'] }, scss: { parser: 'scss', plugins: ['postcss'] }, less: { parser: 'less', plugins: ['postcss'] },
  html: { parser: 'html', plugins: ['html', 'postcss', 'babel', 'estree'] }, htm: { parser: 'html', plugins: ['html', 'postcss', 'babel', 'estree'] },
  md: { parser: 'markdown', plugins: ['markdown'] }, markdown: { parser: 'markdown', plugins: ['markdown'] },
  yaml: { parser: 'yaml', plugins: ['yaml'] }, yml: { parser: 'yaml', plugins: ['yaml'] }
};

const extOf = (fileName: string) => (fileName.split(/[\\/]/).pop() ?? '').split('.').slice(1).pop()?.toLowerCase() ?? '';

/** Dosya için Prettier ayrıştırıcı adı; desteklenmiyorsa null (durum çubuğu göstergesi de bunu kullanır). */
export const prettierParserFor = (fileName: string): string | null => {
  // package.json/composer.json gibi özel adlar json ayrıştırıcısıyla çalışır; .prettierrc gibi uzantısız ad yok sayılır
  const spec = SPECS[extOf(fileName)];
  return spec ? spec.parser : null;
};

const loaders: Record<PluginKey, () => Promise<Plugin>> = {
  babel: () => import('prettier/plugins/babel') as Promise<Plugin>,
  estree: () => import('prettier/plugins/estree') as Promise<Plugin>,
  postcss: () => import('prettier/plugins/postcss') as Promise<Plugin>,
  html: () => import('prettier/plugins/html') as Promise<Plugin>,
  markdown: () => import('prettier/plugins/markdown') as Promise<Plugin>,
  yaml: () => import('prettier/plugins/yaml') as Promise<Plugin>
};

export interface FormatOptions {
  tabSize?: number; insertSpaces?: boolean; cursorOffset?: number; printWidth?: number;
  semi?: boolean; singleQuote?: boolean; trailingComma?: 'all' | 'es5' | 'none';
  /** 'collapse': nesneler sığıyorsa tek satıra toplanır (karşılaştırma için normalleştirme; Git "yalnız biçim" kararı kullanır). */
  objectWrap?: 'preserve' | 'collapse';
  /** Proje .prettierrc değerleri: verilen alanlar yukarıdaki ayarların önüne geçer. */
  project?: PrettierConfig | null;
}
export interface FormatResult { text: string; cursorOffset: number }

/** Biçimlendirme sonucu ayrıntılı: başarısızlıkta nedeni (ve biliniyorsa sözdizimi hatasının satırını) söyler. */
export type FormatOutcome = ({ ok: true } & FormatResult) | { ok: false; reason: 'unsupported' | 'syntax' | 'other'; line?: number };

/**
 * Metni biçimlendirir. Desteklenmeyen uzantıda, sözdizimi hatasında ya da başka bir hatada `null` döner
 * (çağıran metni olduğu gibi bırakır; yarım ya da bozuk çıktı yazılmaz).
 */
export async function formatWithPrettier(text: string, fileName: string, o: FormatOptions = {}): Promise<FormatResult | null> {
  const r = await formatDetailed(text, fileName, o);
  return r.ok ? { text: r.text, cursorOffset: r.cursorOffset } : null;
}

/** `formatWithPrettier` ile aynı işi yapar ama başarısızlık nedenini döndürür (durum çubuğu "satır N'de sözdizimi hatası" diyebilsin). */
export async function formatDetailed(text: string, fileName: string, o: FormatOptions = {}): Promise<FormatOutcome> {
  const spec = SPECS[extOf(fileName)];
  if (!spec) return { ok: false, reason: 'unsupported' };
  try {
    const [{ formatWithCursor }, ...plugins] = await Promise.all([
      import('prettier/standalone'),
      ...spec.plugins.map((k) => loaders[k]())
    ]);
    const opts: CursorOptions = {
      parser: spec.parser,
      plugins,
      tabWidth: o.tabSize ?? 2,
      useTabs: o.insertSpaces === false,
      printWidth: o.printWidth ?? 100,
      ...(o.semi !== undefined ? { semi: o.semi } : {}),
      ...(o.singleQuote !== undefined ? { singleQuote: o.singleQuote } : {}),
      ...(o.trailingComma ? { trailingComma: o.trailingComma } : {}),
      ...(o.objectWrap ? { objectWrap: o.objectWrap } : {}),
      ...(o.project ?? {}),
      cursorOffset: Math.max(0, Math.min(o.cursorOffset ?? 0, text.length))
    };
    const r = await formatWithCursor(text, opts);
    return { ok: true, text: r.formatted, cursorOffset: r.cursorOffset };
  } catch (e) {
    // sözdizimi hatası: dosyaya dokunulmaz. Prettier hatası konum taşır (loc.start.line); yoksa genel hata sayılır
    const line = (e as { loc?: { start?: { line?: unknown } } } | null)?.loc?.start?.line;
    const syntax = (e as { name?: unknown } | null)?.name === 'SyntaxError' || typeof line === 'number';
    return { ok: false, reason: syntax ? 'syntax' : 'other', ...(typeof line === 'number' ? { line } : {}) };
  }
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
