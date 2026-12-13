import { CONNECTORS } from '../services/connectorCatalog';
import { BRANDS } from '../services/brandIcons';
import { mcpInitials, resolveMcpBrand } from '../services/mcpDiagnose';

const BRAND_KEYS = Object.keys(BRANDS);

/** Sunucunun marka anahtarı (katalog kimliği, uzak adres alan adı ya da paket adı). Yoksa null. */
export const mcpBrandOf = (name: string, target = '', transport?: 'stdio' | 'http') => resolveMcpBrand(name, target, transport, CONNECTORS, BRAND_KEYS);

/**
 * Bağlayıcının resmi logosu (yerel SVG, resmi renk). Logo bulunamazsa: `fallback` verilmişse baş harf karosu, yoksa hiçbir şey.
 * `target`/`transport` verilirse yalnız ada değil, adresin alan adına ve stdio paket adına da bakılır.
 */
export function McpBrandMark({ name, size = 16, target, transport, fallback = false }: { name: string; size?: number; target?: string; transport?: 'stdio' | 'http'; fallback?: boolean }) {
  const brand = target !== undefined ? mcpBrandOf(name, target, transport) : CONNECTORS.find((c) => c.id === name)?.brand;
  const src = brand ? BRANDS[brand]?.src : undefined;
  if (!src) {
    if (!fallback) return null;
    return (
      <span aria-hidden className="shrink-0 flex items-center justify-center rounded bg-zinc-700 text-zinc-200 font-medium leading-none" style={{ width: size, height: size, fontSize: Math.max(8, Math.round(size * 0.5)) }}>
        {mcpInitials(name)}
      </span>
    );
  }
  return (
    <span aria-hidden className="shrink-0 flex items-center justify-center overflow-hidden rounded bg-white" style={{ width: size, height: size, padding: 2 }}>
      <img src={src} alt="" draggable={false} className="size-full object-contain" />
    </span>
  );
}
