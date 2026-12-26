// Ajan çıktısı için erişilebilirlik (G79): akan metin ekran okuyucuya HİÇ okutulmaz (canlı bölge yok); yalnız iki kısa olay duyurulur
// (onay bekliyor, yanıt bitti). Onay/ret klavyeyle: Alt+Y / Alt+N (panel odağındayken). Onay kısayolu yalnız düşük riskli düzenleme/MCP
// onaylarında çalışır; komut, riskli ya da yıkıcı eylem yalnız düğmeyle onaylanır. Ret her zaman klavyeyle verilebilir. Test: ai-live.test.cjs
import type { ChatMsg, Approval } from './aiClient';
import { EDIT_TOOLS } from './mcpSessionAllow';

export const LIVE_SUMMARY_MAX = 80;

/** Alt+Y → onay, Alt+N → ret; başka tuş/değiştirici → null. */
export function keyDecision(e: { key: string; altKey: boolean; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }): 'allow' | 'deny' | null {
  if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return null;
  const k = e.key.toLowerCase();
  return k === 'y' ? 'allow' : k === 'n' ? 'deny' : null;
}

/** En eski karar bekleyen onay (iletiler sırasıyla). */
export function firstPending(messages: ChatMsg[]): { msgId: string; approval: Approval } | null {
  for (const m of messages) for (const a of m.approvals ?? []) if (!a.decided) return { msgId: m.id, approval: a };
  return null;
}

/** Klavyeyle onaylanabilir mi: riskli, yıkıcı ya da komut/diğer araçlar değil. */
export const canKeyAllow = (a: Approval): boolean => !a.risk && !a.destructive && (EDIT_TOOLS.has(a.tool) || a.tool === 'mcp');

/** Duyuru metni için özeti tek satıra ve kısa tutar (önizleme/içerik okunmaz: yol ya da araç adı yeter). */
export const clipSummary = (s: string): string => { const one = s.replace(/\s+/g, ' ').trim(); return one.length > LIVE_SUMMARY_MAX ? one.slice(0, LIVE_SUMMARY_MAX - 1) + '…' : one; };
