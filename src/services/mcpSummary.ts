// MCP etkinlik çubuğu rozeti ve kenar çubuğu hızlı eylemleri için saf mantık (arayüzden bağımsız, testli).
import type { McpServerInfo } from '../types';

export type McpLevel = 'none' | 'ok' | 'warn' | 'error';
export interface McpSummary { total: number; running: number; attention: number; tools: number; level: McpLevel }
export type McpQuick = 'trust' | 'start' | 'stop' | 'login' | 'none';

type Min = Pick<McpServerInfo, 'state' | 'disabled' | 'trusted' | 'tools'> & Partial<Pick<McpServerInfo, 'oauth' | 'signedIn' | 'authHeader'>>;

/** Devre dışı sunucular sayılır ama ilgi istemez. Güvensiz, giriş bekleyen ve hatalı sunucular "ilgi bekler". */
export function summarize(servers: readonly Min[]): McpSummary {
  let running = 0;
  let attention = 0;
  let tools = 0;
  let hasError = false;
  for (const s of servers) {
    if (s.disabled) continue;
    const linked = isMcpLinked({ state: s.state, oauth: !!s.oauth, signedIn: !!s.signedIn, authHeader: s.authHeader });
    if (linked) { running++; tools += s.tools.length; }
    if (!s.trusted || s.state === 'auth' || (s.state === 'ready' && !linked)) attention++;
    else if (s.state === 'error') { attention++; hasError = true; }
  }
  const level: McpLevel = hasError ? 'error' : attention > 0 ? 'warn' : running > 0 ? 'ok' : 'none';
  return { total: servers.length, running, attention, tools, level };
}

/** Rozet metni: ilgi bekleyen varsa onların sayısı, yoksa çalışan sayısı; hiçbiri yoksa rozet yok. */
export function badge(sum: McpSummary): { text: string; level: McpLevel } | null {
  if (sum.level === 'none') return null;
  const n = sum.level === 'ok' ? sum.running : sum.attention;
  return { text: n > 99 ? '99+' : String(n), level: sum.level };
}

/** Gerçekten bağlı: hazır VE (OAuth gerekmiyor / giriş yapılmış / belirteç başlığı var). Girişsiz "hazır" bağlı sayılmaz. */
export function isMcpLinked(s: Pick<McpServerInfo, 'state' | 'oauth' | 'signedIn'> & { authHeader?: boolean }): boolean {
  return s.state === 'ready' && (!s.oauth || s.signedIn || !!s.authHeader);
}

/** Satırdaki durum noktası anahtarı: hazır ama girişsiz sunucu "auth" (sarı) görünür, yeşil değil. */
export function mcpDotState(s: Pick<McpServerInfo, 'state' | 'oauth' | 'signedIn'> & { authHeader?: boolean }): McpServerInfo['state'] {
  return s.state === 'ready' && !isMcpLinked(s) ? 'auth' : s.state;
}

/** Satırdaki tek tıklık birincil eylem. */
export function quickAction(s: Pick<McpServerInfo, 'state' | 'disabled' | 'trusted'>): McpQuick {
  if (s.disabled) return 'none';
  if (!s.trusted) return 'trust';
  if (s.state === 'auth') return 'login';
  if (s.state === 'ready' || s.state === 'starting') return 'stop';
  return 'start';
}
