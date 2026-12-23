// Dil başına i18n parçalama (Vite eklentisi, build + dev). Kaynak biçimi değişmez: src/i18n/uiText*.ts içinde her anahtar { tr, en, de, ru, ar, es, fr, az } nesnesi.
// Dönüşüm: dosyada yalnız tr (yedek dil) kalır; diğer 7 dilin değerleri ayrı sanal modüllere (virtual:nova-i18n-pack/<Dosya>/<dil>) taşınır
// ve src/i18n/uiText.ts içindeki registerDictPacks ile tembel yüklenir. Ayrıştırma AST ile yapılır (Vite'ın oxc ayrıştırıcısı, yeni bağımlılık yok; regex yok); değer yalnız
// string/şablon/"+" birleştirmeli sabitse dönüştürülür, aksi hâlde dosya olduğu gibi bırakılır (uyarı ile). Eşdeğerlik: scripts/tests/i18n-split.test.cjs.
// Kapatmak için: NOVA_I18N_SPLIT=0 (derleme tüm dilleri eskisi gibi tek parçada tutar). Ayrıntı: docs/brain/actions/i18n.md.
import { parseSync } from 'vite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
export const PACK_LANGS = LANGS.filter((l) => l !== 'tr');
export const PACK_PREFIX = 'virtual:nova-i18n-pack/';
const DICT_FILE_RE = /[\\/]src[\\/]i18n[\\/](uiText\w*)\.ts$/;

// ESTree (oxc ayrıştırıcısı, Vite'ın parseSync'i): TS sarmalayıcılarını (satisfies/as/parantez) soy
const unwrap = (n) => {
  while (n && (n.type === 'TSSatisfiesExpression' || n.type === 'TSAsExpression' || n.type === 'ParenthesizedExpression')) n = n.expression;
  return n;
};
const propName = (p) => {
  if (p.computed || p.type !== 'Property' || p.kind !== 'init' || p.method || p.shorthand) return null;
  if (p.key.type === 'Identifier') return p.key.name;
  if (p.key.type === 'Literal' && typeof p.key.value === 'string') return p.key.value;
  return null;
};

// Yalnız kendi başına değerlendirilebilen metin ifadeleri (başka dosyaya taşınınca anlamı değişmez)
function isPureString(n) {
  n = unwrap(n);
  if (n.type === 'Literal') return typeof n.value === 'string';
  if (n.type === 'TemplateLiteral') return n.expressions.length === 0;
  if (n.type === 'BinaryExpression' && n.operator === '+') return isPureString(n.left) && isPureString(n.right);
  return false;
}

/**
 * Bir sözlük dosyasının kaynağını böler.
 * @returns {{ stripped: string, packs: Record<string,string>, keys: number } | { error: string }}
 *  stripped: yalnız tr kalmış kaynak (ekleme kodu yok); packs[dil]: "export default {...}" modül kaynağı.
 */
export function splitDict(source, fileName = 'dict.ts') {
  const parsed = parseSync(fileName, source);
  if (parsed.errors.length) return { error: 'ayrıştırma hatası: ' + parsed.errors[0].message };
  let obj = null;
  for (const st of parsed.program.body) {
    const decl = st.type === 'ExportNamedDeclaration' ? st.declaration : st;
    if (!decl || decl.type !== 'VariableDeclaration') continue;
    for (const d of decl.declarations) {
      const init = d.init && unwrap(d.init);
      if (init && init.type === 'ObjectExpression' && d.id.type === 'Identifier' && /_TEXT$/.test(d.id.name)) {
        if (obj) return { error: 'birden fazla sözlük nesnesi' };
        obj = init;
      }
    }
  }
  if (!obj) return { error: 'sözlük nesnesi (*_TEXT) bulunamadı' };

  const removals = [];
  const lines = Object.fromEntries(PACK_LANGS.map((l) => [l, []]));
  const seen = new Set();
  let keys = 0;
  for (const entry of obj.properties) {
    const key = entry.type === 'Property' ? propName(entry) : null;
    if (key === null) return { error: 'anahtar adı çözülemedi' };
    if (seen.has(key)) return { error: `yinelenen anahtar: ${key}` };
    seen.add(key);
    const val = unwrap(entry.value);
    if (val.type !== 'ObjectExpression') return { error: `${key}: değer nesne değil` };
    const got = new Set();
    for (const p of val.properties) {
      const lang = p.type === 'Property' ? propName(p) : null;
      if (!LANGS.includes(lang)) return { error: `${key}: tanımsız/çözülemeyen dil ${lang}` };
      if (got.has(lang)) return { error: `${key}: yinelenen dil ${lang}` };
      got.add(lang);
      if (!isPureString(p.value)) return { error: `${key}.${lang}: değer sabit metin değil` };
      if (lang === 'tr') continue;
      // Özellik + varsa ardındaki virgül silinir
      let end = p.end;
      const m = /^\s*,/.exec(source.slice(end, end + 16));
      if (m) end += m[0].length;
      removals.push([p.start, end]);
      lines[lang].push(`  ${JSON.stringify(key)}: ${source.slice(p.value.start, p.value.end)},`);
    }
    if (!got.has('tr')) return { error: `${key}: tr yok` };
    keys++;
  }
  let stripped = source;
  for (const [a, b] of removals.sort((x, y) => y[0] - x[0])) stripped = stripped.slice(0, a) + stripped.slice(b);
  const packs = Object.fromEntries(PACK_LANGS.map((l) => [l, `export default {\n${lines[l].join('\n')}\n};\n`]));
  return { stripped, packs, keys };
}

/** Dönüştürülmüş modül kaynağı: tr'li kaynak + tembel dil yükleyicilerinin kaydı. */
export function transformDict(source, fileName) {
  const base = DICT_FILE_RE.exec(fileName);
  const r = splitDict(source, fileName);
  if (!base || 'error' in r) return { error: r.error ?? 'dosya adı sözlük değil' };
  const name = base[1];
  const loaders = PACK_LANGS.map((l) => `${l}: () => import('${PACK_PREFIX}${name}/${l}')`).join(', ');
  const reg = name === 'uiText' ? 'registerDictPacks' : '__nvRegisterPacks';
  const imp = name === 'uiText' ? '' : `import { registerDictPacks as __nvRegisterPacks } from './uiText';\n`;
  return { code: `${r.stripped}\n${imp}await ${reg}({ ${loaders} });\n` };
}

export default function i18nSplit() {
  let root = process.cwd();
  const enabled = process.env.NOVA_I18N_SPLIT !== '0';
  const cache = new Map(); // dosya yolu -> { source, result }
  const split = (file) => {
    const source = readFileSync(file, 'utf8');
    const hit = cache.get(file);
    if (hit && hit.source === source) return hit.result;
    const result = splitDict(source, file);
    cache.set(file, { source, result });
    return result;
  };
  return {
    name: 'nova-i18n-split',
    enforce: 'pre',
    apply: (_cfg, env) => enabled && (env.command === 'build' || env.command === 'serve'),
    configResolved(cfg) { root = cfg.root; },
    resolveId(id) { return id.startsWith(PACK_PREFIX) ? '\0' + id : null; },
    load(id) {
      if (!id.startsWith('\0' + PACK_PREFIX)) return null;
      const m = /^([A-Za-z0-9_]+)\/(\w+)$/.exec(id.slice(1 + PACK_PREFIX.length));
      if (!m || !/^uiText\w*$/.test(m[1]) || !PACK_LANGS.includes(m[2])) this.error(`geçersiz i18n parça kimliği: ${id}`);
      const file = join(root, 'src', 'i18n', m[1] + '.ts');
      this.addWatchFile(file);
      const r = split(file);
      if ('error' in r) this.error(`${m[1]}.ts bölünemedi: ${r.error}`);
      return { code: r.packs[m[2]], map: { mappings: '' } };
    },
    transform(code, id) {
      const file = id.split('?')[0];
      if (!DICT_FILE_RE.test(file)) return null;
      const r = transformDict(code, file);
      if ('error' in r) {
        this.warn(`i18n bölme atlandı (${file.split(/[\\/]/).pop()}): ${r.error}`);
        return null;
      }
      return { code: r.code, map: { mappings: '' } };
    },
    // Dev: sözlük değişince sanal parçalar eskir; geçersiz kıl, sayfayı tam yenile
    handleHotUpdate({ file, server }) {
      const m = DICT_FILE_RE.exec(file);
      if (!m) return;
      for (const l of PACK_LANGS) {
        const mod = server.moduleGraph.getModuleById('\0' + PACK_PREFIX + m[1] + '/' + l);
        if (mod) server.moduleGraph.invalidateModule(mod);
      }
      server.ws.send({ type: 'full-reload' });
      return [];
    }
  };
}
