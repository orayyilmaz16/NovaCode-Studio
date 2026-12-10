import type { McpServerInfo } from '../types';
import { removeServer, restoreServers } from './connectorConfig';
import { refreshMcp } from './mcpStore';

/** Kullanıcı yapılandırmasındaki (mcp.json) sunucu mu? Çalışma alanı ve eklenti sunucuları buradan silinmez. */
export const isRemovable = (s: McpServerInfo) => s.source === 'user';

/** Bağlı (hazır ve girişi tamam) değil mi? Hata, giriş bekleyen, durmuş ya da kapalı sunucular. */
export const isNotConnected = (s: McpServerInfo) => !(s.state === 'ready' && !(s.oauth && !s.signedIn && !s.authHeader));

// Geri alma: son kaldırmanın önceki yapılandırma metni bellekte tutulur (diske yazılmaz, 8 sn sonra düşer).
// Geri alınan sunucu yapılandırmaya geri yazılır ve başlatılır; kapatılan oturumlar (giriş) geri gelmez, yeniden giriş gerekir.
export interface UndoInfo { names: string[]; prev: string; ids: string[]; at: number }
const UNDO_MS = 8000;
let undo: UndoInfo | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const subs = new Set<() => void>();
const emit = () => { for (const f of subs) f(); };
export const subscribeUndo = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const getUndo = () => undo;
export const dismissUndo = () => { clearTimeout(timer); undo = null; emit(); };

/**
 * Sunucuları durdurur, oturumlarını kapatır ve kullanıcı MCP yapılandırmasından çıkarır (tek yazma).
 * Yalnız `user` kaynaklı sunucular silinir; kaç tanesinin kaldırıldığını döner. Başarılıysa 8 sn "Geri al" teklifi açılır.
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
  if (!saved.ok) return 0;
  clearTimeout(timer);
  undo = { names: targets.map((s) => s.name), prev: cfg.text, ids: targets.map((s) => s.id), at: Date.now() };
  timer = setTimeout(dismissUndo, UNDO_MS);
  emit();
  return targets.length;
}

/** Son kaldırmayı geri alır; geri konan sunucu sayısını döner (0 = süre doldu ya da yapılandırma okunamadı). */
export async function undoRemove(): Promise<number> {
  const api = typeof window !== 'undefined' ? window.electronAPI?.mcp : undefined;
  const u = undo;
  if (!api || !u || Date.now() - u.at > UNDO_MS + 1000) { dismissUndo(); return 0; }
  dismissUndo();
  const cfg = await api.getConfig();
  const r = restoreServers(cfg.text, u.prev, u.names);
  if (!r.ok) return 0;
  const saved = await api.saveConfig(r.text);
  await refreshMcp();
  if (!saved.ok) return 0;
  for (const id of u.ids) void api.start(id).then(() => refreshMcp()).catch(() => undefined);
  return u.names.length;
}
