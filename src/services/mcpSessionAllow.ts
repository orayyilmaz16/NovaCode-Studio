// Ajanın MCP araç çağrıları için "bu oturumda bu araca izin ver": sohbet oturumu + sunucu + araç başına, yalnız bellekte.
// Diske yazılmaz, uygulama kapanınca/yenilenince sıfırlanır. Yıkıcı (destructiveHint) araçlara sunulmaz; hiçbir izin sunucudaki diğer araçlara geçmez.
const allowed = new Map<string, Set<string>>();
const key = (server: string, tool: string) => `${server}\u0000${tool}`;

export const sessionAllowHas = (sessionId: string, server: string, tool: string): boolean => !!allowed.get(sessionId)?.has(key(server, tool));
export const sessionAllowAdd = (sessionId: string, server: string, tool: string): void => {
  const s = allowed.get(sessionId) ?? new Set<string>();
  s.add(key(server, tool));
  allowed.set(sessionId, s);
};
export const sessionAllowRemove = (sessionId: string, server: string, tool: string): void => { allowed.get(sessionId)?.delete(key(server, tool)); };
export const sessionAllowList = (sessionId: string): { server: string; tool: string }[] => [...(allowed.get(sessionId) ?? [])].map((k) => { const [server, tool] = k.split('\u0000'); return { server, tool }; });
/** Düzenleme araçları (dosya yazma) için oturum izni: sunucu adı sabit 'nova'. Komutlara ve riskli/gizli içerikli çağrılara asla verilmez. */
export const EDIT_TOOLS: ReadonlySet<string> = new Set(['write_file', 'replace_in_file', 'edit_lines']);
export const NOVA = 'nova';
/** Sohbet oturumu silinince ya da tüm izinler sıfırlanınca. */
export const sessionAllowClear = (sessionId?: string): void => { if (sessionId) allowed.delete(sessionId); else allowed.clear(); };
