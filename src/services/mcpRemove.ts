import type { McpServerInfo } from '../types';
import { removeServer } from './connectorConfig';
import { refreshMcp } from './mcpStore';

/** Kullanıcı yapılandırmasındaki (mcp.json) sunucu mu? Çalışma alanı ve eklenti sunucuları buradan silinmez. */
export const isRemovable = (s: McpServerInfo) => s.source === 'user';

/** Bağlı (hazır ve girişi tamam) değil mi? Hata, giriş bekleyen, durmuş ya da kapalı sunucular. */
export const isNotConnected = (s: McpServerInfo) => !(s.state === 'ready' && !(s.oauth && !s.signedIn && !s.authHeader));

/**
 * Sunucuları durdurur, oturumlarını kapatır ve kullanıcı MCP yapılandırmasından çıkarır (tek yazma).
 * Yalnız `user` kaynaklı sunucular silinir; kaç tanesinin kaldırıldığını döner.
 */
export async function removeMcpServers(list: McpServerInfo[]): Promise<number> {
  const api = typeof window !== 'undefined' ? window.electronAPI?.mcp : undefined;
  const targets = list.filter(isRemovable);
  if (!api || targets.length === 0) return 0;
  for (const s of targets) {
    if (s.signedIn) await api.logout(s.id).catch(() => undefined);
    await api.stop(s.id).catch(() => undefined);
  }
  const cfg = await api.getConfig();
  let text = cfg.text;
  for (const s of targets) {
    const r = removeServer(text, s.name);
    if (!r.ok) return 0;
    text = r.text;
  }
  const saved = await api.saveConfig(text);
  await refreshMcp();
  return saved.ok ? targets.length : 0;
}
