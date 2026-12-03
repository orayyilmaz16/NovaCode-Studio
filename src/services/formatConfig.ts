// Proje Prettier ayarı: .prettierrc / .prettierrc.json / package.json "prettier" alanı.
// Yalnız güvenli, bilinen biçim seçenekleri okunur (beyaz liste + tür kontrolü); dosyadaki kod/eklenti ASLA çalıştırılmaz.
// Yerel dosya okuma `electronAPI.readFile` ile (yol doğrulaması ana süreçte); veri 3. tarafa gitmez.

export interface PrettierConfig {
  printWidth?: number;
  tabWidth?: number;
  useTabs?: boolean;
  semi?: boolean;
  singleQuote?: boolean;
  trailingComma?: 'all' | 'es5' | 'none';
  bracketSpacing?: boolean;
  bracketSameLine?: boolean;
  arrowParens?: 'always' | 'avoid';
  proseWrap?: 'always' | 'never' | 'preserve';
  quoteProps?: 'as-needed' | 'consistent' | 'preserve';
}

const BOOL = ['useTabs', 'semi', 'singleQuote', 'bracketSpacing', 'bracketSameLine'] as const;
const ENUM: Record<string, readonly string[]> = {
  trailingComma: ['all', 'es5', 'none'],
  arrowParens: ['always', 'avoid'],
  proseWrap: ['always', 'never', 'preserve'],
  quoteProps: ['as-needed', 'consistent', 'preserve']
};

/** Ham JSON nesnesinden yalnız geçerli, bilinen seçenekleri alır; geri kalanı sessizce atar. */
export function sanitizePrettierConfig(raw: unknown): PrettierConfig {
  const out: Record<string, unknown> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out as PrettierConfig;
  const r = raw as Record<string, unknown>;
  for (const k of BOOL) if (typeof r[k] === 'boolean') out[k] = r[k];
  for (const [k, allowed] of Object.entries(ENUM)) if (typeof r[k] === 'string' && allowed.includes(r[k] as string)) out[k] = r[k];
  for (const k of ['printWidth', 'tabWidth'] as const) {
    const v = r[k];
    if (typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 400) out[k] = v;
  }
  return out as PrettierConfig;
}

/** Bir yapılandırma dosyasının metninden ayar çıkarır; `package.json` ise "prettier" alanına bakar. Okunamazsa null. */
export function parseConfigFile(name: string, text: string): PrettierConfig | null {
  try {
    const json = JSON.parse(text) as unknown;
    if (name === 'package.json') {
      const p = (json as { prettier?: unknown } | null)?.prettier;
      return p && typeof p === 'object' ? sanitizePrettierConfig(p) : null; // "prettier": "paylaşılan-ayar" (dize) desteklenmez
    }
    return sanitizePrettierConfig(json);
  } catch {
    return null; // YAML/JS/TOML biçimleri ve bozuk JSON: yok sayılır (kod çalıştırılmaz)
  }
}

const NAMES = ['.prettierrc', '.prettierrc.json', 'package.json'] as const;
const MAX_UP = 8;
const TTL_MS = 5000;
const cache = new Map<string, { at: number; cfg: PrettierConfig | null }>();

const parentOf = (p: string) => {
  const i = Math.max(p.lastIndexOf('/'), p.lastIndexOf('\\'));
  return i > 0 ? p.slice(0, i) : '';
};

/** Dosyadan yukarı doğru en yakın proje ayarını bulur (en fazla 8 klasör). Uzak (ssh://) yollar ve okuma hatası: null. */
export async function loadProjectConfig(filePath: string): Promise<PrettierConfig | null> {
  const api = typeof window !== 'undefined' ? window.electronAPI : undefined;
  if (!api?.readFile || !filePath || /^[a-z]+:\/\//i.test(filePath)) return null;
  let dir = parentOf(filePath);
  for (let i = 0; i < MAX_UP && dir; i++) {
    const hit = cache.get(dir);
    if (hit && Date.now() - hit.at < TTL_MS) { if (hit.cfg) return hit.cfg; dir = parentOf(dir); continue; }
    let found: PrettierConfig | null = null;
    for (const name of NAMES) {
      try {
        const sep = dir.includes('\\') ? '\\' : '/';
        const r = await api.readFile(dir + sep + name);
        if (typeof r === 'string') {
          const cfg = parseConfigFile(name, r);
          if (cfg) { found = cfg; break; }
        }
      } catch { /* dosya yok ya da çalışma klasörü dışı */ }
    }
    cache.set(dir, { at: Date.now(), cfg: found });
    if (found) return found;
    dir = parentOf(dir);
  }
  return null;
}
