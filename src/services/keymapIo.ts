// Kısayol haritasını dosyaya aktarma/dosyadan alma (KS8). Yalnız kullanıcının KENDİ geçersiz kılmaları (komut kimliği → tuş); başka veri yok.
// İçe aktarmada her girdi `sanitizeOverrides` ile süzülür (bilinmeyen komut, geçersiz/ayrılmış tuş atılır); dosya 64 KB ile sınırlıdır.
import { sanitizeOverrides, type Overrides } from './keybindings';

export const KEYMAP_KIND = 'keymap';
export const MAX_KEYMAP_BYTES = 64 * 1024;

export function exportKeymap(overrides: Overrides): string {
  return JSON.stringify({ app: 'novacode-studio', kind: KEYMAP_KIND, version: 1, overrides: sanitizeOverrides(overrides) }, null, 2) + '\n';
}

/** Geçerli bir harita dosyasıysa süzülmüş geçersiz kılmalar, aksi halde null (boş ama geçerli harita {} döner). */
export function parseKeymap(text: string): Overrides | null {
  if (typeof text !== 'string' || !text || text.length > MAX_KEYMAP_BYTES) return null;
  let j: unknown;
  try { j = JSON.parse(text.replace(/^\uFEFF/, '')); } catch { return null; }
  if (!j || typeof j !== 'object' || Array.isArray(j)) return null;
  const o = j as { kind?: unknown; overrides?: unknown };
  if (o.kind !== KEYMAP_KIND || !o.overrides || typeof o.overrides !== 'object' || Array.isArray(o.overrides)) return null;
  return sanitizeOverrides(o.overrides);
}
