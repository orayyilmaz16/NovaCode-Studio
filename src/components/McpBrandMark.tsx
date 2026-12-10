import { CONNECTORS } from '../services/connectorCatalog';
import { BRANDS } from '../services/brandIcons';

/** Katalogdaki bağlayıcının resmi logosu (yerel SVG, resmi renk). Kataloğda/logosu yoksa hiçbir şey çizmez. */
export function McpBrandMark({ name, size = 16 }: { name: string; size?: number }) {
  const brand = CONNECTORS.find((c) => c.id === name)?.brand;
  const src = brand ? BRANDS[brand]?.src : undefined;
  if (!src) return null;
  return (
    <span aria-hidden className="shrink-0 flex items-center justify-center overflow-hidden rounded bg-white" style={{ width: size, height: size, padding: 2 }}>
      <img src={src} alt="" draggable={false} className="size-full object-contain" />
    </span>
  );
}
