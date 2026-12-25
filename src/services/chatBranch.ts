// İletiyi düzenle ve oradan yeniden üret (G41): düzenlenen kullanıcı iletisi ve sonrası "eski sürüm" dalına KOPYALANIR, etkin sohbet o iletinin
// öncesine kısaltılır; düzenlenecek metin giriş kutusuna konur. Hiçbir ileti kaybolmaz (eski dal ayrı sohbet olarak kalır, silinebilir).
// Saf mantık; yalnız bu cihazda. Test: chat-branch.test.cjs
import { newSession, uid, type AiSession, type ChatMsg } from './aiClient';

export interface BranchResult { current: AiSession; branch: AiSession; text: string }

/** Düzenlenecek iletinin kimliği geçerli bir kullanıcı iletisi değilse null. Sabitlenmiş durum eski dala geçmez. */
export function editFromMessage(s: AiSession, msgId: string, suffix: string): BranchResult | null {
  const i = s.messages.findIndex((m) => m.id === msgId);
  const m = s.messages[i];
  if (i < 0 || m.role !== 'user' || !m.text.trim() || m.text === '🖼') return null;
  const clone = (x: ChatMsg): ChatMsg => ({ ...x, id: uid(), streaming: false, tools: x.tools?.map((t) => ({ ...t })), approvals: x.approvals?.map((a) => ({ ...a })) });
  const branch = newSession(s.mode);
  branch.title = `${(s.title || '').slice(0, 60)} (${suffix})`.trim();
  branch.titleLocked = true;
  branch.createdAt = s.createdAt;
  branch.messages = s.messages.map(clone);
  const current: AiSession = { ...s, messages: s.messages.slice(0, i), updatedAt: Date.now() };
  return { current, branch, text: m.text };
}
