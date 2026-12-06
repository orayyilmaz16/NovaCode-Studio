// Prettier çekirdeği: hem Web Worker'da hem (yedek olarak) arayüz iş parçacığında çalışır. Yalnız ağır paketleri yükler.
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

/** Biçimlendirir; başarısızlık nedenini döndürür (durum çubuğu "satır N'de sözdizimi hatası" diyebilsin). */
export async function formatLocal(text: string, fileName: string, o: FormatOptions = {}): Promise<FormatOutcome> {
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

