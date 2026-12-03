// MCP etkinlik çubuğu rozeti ve kenar çubuğu hızlı eylemleri için saf mantık (arayüzden bağımsız, testli).
import type { McpServerInfo } from '../types';

export type McpLevel = 'none' | 'ok' | 'warn' | 'error';
export interface McpSummary { total: number; running: number; attention: number; tools: number; level: McpLevel }
export type McpQuick = 'trust' | 'start' | 'stop' | 'login' | 'none';

type Min = Pick<McpServerInfo, 'state' | 'disabled' | 'trusted' | 'tools'>;

/** Devre dışı sunucular sayılır ama ilgi istemez. Güvensiz, giriş bekleyen ve hatalı sunucular "ilgi bekler". */
export function summarize(servers: readonly Min[]): McpSummary {
  let running = 0;
  let attention = 0;
  let tools = 0;
  let hasError = false;
  for (const s of servers) {
    if (s.disabled) continue;
    if (s.state === 'ready') { running++; tools += s.tools.length; }
    if (!s.trusted || s.state === 'auth') attention++;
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

/** Satırdaki tek tıklık birincil eylem. */
export function quickAction(s: Pick<McpServerInfo, 'state' | 'disabled' | 'trusted'>): McpQuick {
  if (s.disabled) return 'none';
  if (!s.trusted) return 'trust';
  if (s.state === 'auth') return 'login';
  if (s.state === 'ready' || s.state === 'starting') return 'stop';
  return 'start';
}
