// MCP sunucu listesi için hafif dış depo: tek `mcp:event` aboneliği, anlık görüntü yalnız değişince yenilenir (useSyncExternalStore uyumlu).
import type { McpServerInfo } from '../types';

let servers: McpServerInfo[] = [];
let started = false;
const subs = new Set<() => void>();
const emit = () => { for (const f of subs) f(); };

export const mcpAvailable = (): boolean => typeof window !== 'undefined' && !!window.electronAPI?.mcp;

/** Listeyi ana süreçten yeniden okur (hata sessizce yutulur: arayüz bozulmaz). */
export async function refreshMcp(): Promise<void> {
  const api = typeof window !== 'undefined' ? window.electronAPI?.mcp : undefined;
  if (!api) return;
  try { servers = (await api.list()).servers; emit(); } catch { /* ana süreç hazır değil */ }
}

function ensure() {
  if (started) return;
  started = true;
  const api = window.electronAPI?.mcp;
  if (!api) return;
  void refreshMcp();
  api.onEvent((ev) => { if (ev.type === 'state') { servers = ev.servers; emit(); } });
}

export const subscribeMcp = (cb: () => void): (() => void) => { ensure(); subs.add(cb); return () => { subs.delete(cb); }; };
export const getMcpServers = (): McpServerInfo[] => servers;
/** Yalnız test için. */
export const _resetMcpStore = () => { servers = []; started = false; subs.clear(); };
/** Yalnız test için: listeyi doğrudan ayarlar ve abonelere bildirir. */
export const _setMcpServers = (list: McpServerInfo[]) => { servers = list; emit(); };
