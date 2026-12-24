// Bağlantı noktaları sekmesi için saf yardımcılar (test edilebilir).
import type { PortInfo } from '../types';

/** Port, süreç adı, PID veya adres metnine göre süzer (büyük/küçük harf duyarsız; boş sorgu hepsini verir). */
export function filterPorts(rows: PortInfo[], q: string): PortInfo[] {
  const s = q.trim().toLowerCase();
  if (!s) return rows;
  return rows.filter((r) => String(r.port).includes(s) || String(r.pid) === s || r.name.toLowerCase().includes(s) || r.addr.toLowerCase().includes(s));
}

/** İki liste aynı mı (yoklamada gereksiz yeniden çizimi önler). */
export function samePorts(a: PortInfo[], b: PortInfo[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const x = a[i]; const y = b[i];
    if (x.port !== y.port || x.pid !== y.pid || x.name !== y.name || x.local !== y.local || x.self !== y.self) return false;
  }
  return true;
}

/** Uygulama içi önizlemeyi bir yerel adresle açma isteği (App dinler, Preview yalnız yerel adresleri kabul eder). */
export const PREVIEW_URL_EVENT = 'nova:preview-url';
export const requestPreviewUrl = (port: number): void => { window.dispatchEvent(new CustomEvent(PREVIEW_URL_EVENT, { detail: portUrl(port) })); };

/** Tarayıcıda açılacak adres; yalnız geçerli port için, her zaman localhost. */
export function portUrl(port: number): string {
  return Number.isInteger(port) && port > 0 && port < 65536 ? `http://localhost:${port}` : 'http://localhost';
}
