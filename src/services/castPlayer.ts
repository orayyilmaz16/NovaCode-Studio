// asciicast v2 ayrıştırıcı (saf): yalnız çıktı ("o") olayları, sınırlı boyut. Uygulama içi oynatıcı (CastView) için.
// Dosya yerel kalır; hiçbir şey gönderilmez. Kural: docs/brain/actions/terminal.md (Oturum kaydı → oynatıcı)
export interface CastEvent { t: number; d: string }
export interface Cast { width: number; height: number; events: CastEvent[]; duration: number; skipped: number }
export const CAST_MAX_EVENTS = 100_000;
export const CAST_MAX_CHARS = 6 * 1024 * 1024;
/** Oynatmada iki olay arasındaki bekleme üst sınırı (sn): uzun boşluklar atlanır. */
export const CAST_IDLE_CAP = 2;

/** Metni ayrıştırır; başlık geçersizse ya da hiç çıktı olayı yoksa null. Bozuk satırlar atlanır ve sayılır. */
export function parseCast(text: string): Cast | null {
  if (typeof text !== 'string' || text.length > CAST_MAX_CHARS) return null;
  const lines = text.split('\n');
  let head: { version?: unknown; width?: unknown; height?: unknown };
  try { head = JSON.parse(lines[0]); } catch { return null; }
  if (!head || typeof head !== 'object' || head.version !== 2) return null;
  const dim = (v: unknown, def: number, max: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(1, Math.floor(v))) : def);
  const events: CastEvent[] = [];
  let skipped = 0, last = 0;
  for (let i = 1; i < lines.length; i++) {
    const ln = lines[i].trim();
    if (!ln) continue;
    let e: unknown;
    try { e = JSON.parse(ln); } catch { skipped++; continue; }
    if (!Array.isArray(e) || e.length < 3 || typeof e[0] !== 'number' || !Number.isFinite(e[0]) || e[0] < 0 || typeof e[1] !== 'string' || typeof e[2] !== 'string') { skipped++; continue; }
    if (e[1] !== 'o') continue; // girdi/işaret/yeniden boyutlandırma oynatılmaz
    if (events.length >= CAST_MAX_EVENTS) { skipped++; continue; }
    last = Math.max(last, e[0]); // zaman geri giderse düzelt
    events.push({ t: last, d: e[2] });
  }
  if (!events.length) return null;
  return { width: dim(head.width, 80, 500), height: dim(head.height, 24, 200), events, duration: last, skipped };
}

/** i. olaydan önceki bekleme (sn, hız uygulanmadan): boşluklar CAST_IDLE_CAP ile kısaltılır. */
export function gapBefore(events: readonly CastEvent[], i: number): number {
  if (i <= 0 || i >= events.length) return 0;
  return Math.min(CAST_IDLE_CAP, Math.max(0, events[i].t - events[i - 1].t));
}

/** Oynatma süresi (boşluklar kısaltılmış, sn). */
export function playDuration(events: readonly CastEvent[]): number {
  let s = 0;
  for (let i = 1; i < events.length; i++) s += gapBefore(events, i);
  return s;
}
