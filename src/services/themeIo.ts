// Tema dışa/içe aktarma: etkin renk temasını JSON dosyasına yazar, dosyayı güvenle okur ve doğrular (renk biçimi, mod, kontrast).
// Okuma katı ve savunmacıdır: yalnız bilinen alanlar alınır (fazlası atılır), boyut sınırlıdır, kötü JSON/yanlış tür/geçersiz renk
// reddedilir ve hiçbir koşulda uygulamaya dokunmaz; uygulamak ayrı, kullanıcı onaylı bir adımdır. Veri cihazdan çıkmaz.
// Test: scripts/tests/theme-io.test.cjs. Arayüz: ThemeIo.tsx.
import { PALETTES, isCustomSlot, validatePaletteSeed, type PaletteSeed } from './palettes';

export const THEME_MAX_BYTES = 16 * 1024;
export const THEME_NAME_MAX = 32;
export const MIN_TEXT_CONTRAST = 4.5; // WCAG AA: gövde metni / editör zemini (altı reddedilir)
export const MIN_ACCENT_CONTRAST = 3; // sözdizimi renkleri ve vurgu (altı uyarı)

/** "Otomatik" (Nova Koyu/Açık) tema için dışa aktarma tohumları (style.css ve editorTheme.ts değerleriyle aynı). */
export const AUTO_SEEDS: Record<'dark' | 'light', PaletteSeed> = {
  dark: { mode: 'dark', editor: '#1f1f1f', side: '#181818', fg: '#cccccc', accent: '#6d75f5', tokens: { comment: '6a9955', keyword: 'c586c0', string: 'ce9178', number: 'b5cea8', type: '4ec9b0', fn: 'dcdcaa', variable: '9cdcfe' } },
  light: { mode: 'light', editor: '#ffffff', side: '#f8f8f8', fg: '#3b3b3b', accent: '#6d75f5', tokens: { comment: '6a8f55', keyword: '9b3fb0', string: 'b4552d', number: '3f7d3a', type: '1f7a6a', fn: '7a5f12', variable: '1f5fa8' } },
};

// ---------- Renk matematiği ----------
const lin = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
/** WCAG göreli parlaklık (0–1); girdi `#rrggbb` ya da `rrggbb`. */
export function luminance(hex: string): number {
  const x = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => lin(parseInt(x.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** WCAG kontrast oranı (1–21). */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// ---------- Dışa aktarma ----------
export const slugThemeName = (raw: string): string => String(raw ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, THEME_NAME_MAX);

export function exportTheme(name: string, p: PaletteSeed): string {
  return JSON.stringify({ app: 'novacode-studio', kind: 'theme', version: 1, name: slugThemeName(name) || 'Custom', palette: { mode: p.mode, editor: p.editor, side: p.side, fg: p.fg, accent: p.accent, tokens: p.tokens } }, null, 2);
}

/** Dışa aktarılacak dosya adı: `nova-theme-<ad>.json` (ad ASCII slug). */
export function themeFileName(name: string): string {
  const slug = slugThemeName(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24);
  return `nova-theme-${slug || 'custom'}.json`;
}

// ---------- İçe aktarma ----------
export type ThemeError = 'json' | 'kind' | 'size' | 'name' | 'color' | 'mode' | 'contrast';
export interface ThemeWarnings { weakTokens: string[]; weakAccent: boolean }
export type ThemeCheck =
  | { ok: true; name: string; palette: PaletteSeed; ratio: number; warnings: ThemeWarnings }
  | { ok: false; error: ThemeError; ratio?: number };

/** Dosya metnini doğrular. Sıra: boyut → JSON → tür → ad → renkler → mod yönü → metin kontrastı (ölümcül) → zayıf renkler (uyarı). */
export function parseTheme(text: string): ThemeCheck {
  const raw = String(text ?? '').replace(/^\uFEFF/, '');
  if (raw.length > THEME_MAX_BYTES) return { ok: false, error: 'size' };
  let j: unknown;
  try { j = JSON.parse(raw); } catch { return { ok: false, error: 'json' }; }
  if (!j || typeof j !== 'object' || Array.isArray(j)) return { ok: false, error: 'json' };
  const o = j as Record<string, unknown>;
  if (o.kind !== 'theme' || (o.app !== undefined && o.app !== 'novacode-studio')) return { ok: false, error: 'kind' };
  const name = typeof o.name === 'string' ? slugThemeName(o.name) : '';
  if (!name) return { ok: false, error: 'name' };
  const palette = validatePaletteSeed(o.palette);
  if (!palette) {
    const m = o.palette && typeof o.palette === 'object' ? (o.palette as Record<string, unknown>).mode : undefined;
    return { ok: false, error: m === 'dark' || m === 'light' ? 'color' : 'mode' };
  }
  const c = checkPalette(palette);
  if (!c.ok) return c.error === 'contrast' ? { ok: false, error: 'contrast', ratio: c.ratio } : { ok: false, error: c.error };
  return { ok: true, name, palette, ratio: c.ratio, warnings: c.warnings };
}

/** Palet denetimi (içe aktarma ve canlı düzenleyici ortak): mod/zemin tutarlılığı, metin kontrastı (≥ 4,5 zorunlu), zayıf jeton/vurgu uyarıları. */
export function checkPalette(palette: PaletteSeed): { ok: true; ratio: number; warnings: ThemeWarnings } | { ok: false; error: 'mode' | 'contrast'; ratio?: number } {
  const dark = palette.mode === 'dark';
  const lEd = luminance(palette.editor), lFg = luminance(palette.fg);
  if (dark ? lEd >= lFg : lEd <= lFg) return { ok: false, error: 'mode' }; // koyu temada zemin metinden koyu, açıkta açık olmalı
  const ratio = contrastRatio(palette.fg, palette.editor);
  if (ratio < MIN_TEXT_CONTRAST) return { ok: false, error: 'contrast', ratio };
  const weakTokens = Object.entries(palette.tokens).filter(([, v]) => contrastRatio(v, palette.editor) < MIN_ACCENT_CONTRAST).map(([k]) => k);
  return { ok: true, ratio, warnings: { weakTokens, weakAccent: contrastRatio(palette.accent, palette.editor) < MIN_ACCENT_CONTRAST } };
}

// ---------- Canlı düzenleyici ----------
export const SURFACE_KEYS = ['editor', 'side', 'fg', 'accent'] as const;
export const TOKEN_KEYS_UI = ['comment', 'keyword', 'string', 'number', 'type', 'fn', 'variable'] as const;
export type PaletteColorKey = (typeof SURFACE_KEYS)[number] | (typeof TOKEN_KEYS_UI)[number];
export const isPaletteColorKey = (k: unknown): k is PaletteColorKey => (SURFACE_KEYS as readonly unknown[]).includes(k) || (TOKEN_KEYS_UI as readonly unknown[]).includes(k);

/** Seçilen rengi değiştirir (yeni nesne; girdiyi bozmaz). Yalnız bilinen anahtar ve `#rrggbb` kabul edilir; yoksa null. Yüzeyler `#rrggbb`, jetonlar `rrggbb` saklanır. */
export function setPaletteColor(seed: PaletteSeed, key: unknown, hex: unknown): PaletteSeed | null {
  if (!isPaletteColorKey(key) || typeof hex !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(hex)) return null;
  const v = hex.toLowerCase();
  if ((SURFACE_KEYS as readonly string[]).includes(key)) return { ...seed, [key]: v };
  return { ...seed, tokens: { ...seed.tokens, [key]: v.slice(1) } };
}
/** Bir renk anahtarının editör zeminine göre kontrast oranı (zeminin kendisi için yan çubukla). */
export function colorContrast(seed: PaletteSeed, key: PaletteColorKey): number {
  const val = (SURFACE_KEYS as readonly string[]).includes(key) ? (seed as unknown as Record<string, string>)[key] : (seed.tokens as Record<string, string>)[key];
  return contrastRatio(val, key === 'editor' ? seed.side : seed.editor);
}

/** Etkin renk temasının dışa aktarılacak tohumu: seçili palet, yoksa otomatik koyu/açık. */
export function currentSeed(colorTheme: unknown, mode: 'dark' | 'light', custom: PaletteSeed | null): PaletteSeed {
  if (isCustomSlot(colorTheme) && custom) return custom; // özel tema yuvaları (custom…custom5): çağıran yuvanın temasını verir
  if (typeof colorTheme === 'string' && Object.prototype.hasOwnProperty.call(PALETTES, colorTheme)) return PALETTES[colorTheme];
  return AUTO_SEEDS[mode];
}
