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

/** Dal oluştur (G40): sohbeti seçilen iletiye KADAR (o ileti dahil) yeni bir sohbete kopyalar; `branchOf` kök sohbeti işaretler. Asıl sohbet değişmez. */
export function branchAt(s: AiSession, msgId: string, suffix: string): AiSession | null {
  const i = s.messages.findIndex((m) => m.id === msgId);
  const m = s.messages[i];
  if (i < 0 || m.streaming || !m.text?.trim()) return null;
  const clone = (x: ChatMsg): ChatMsg => ({ ...x, id: uid(), streaming: false, bookmark: undefined, tools: x.tools?.map((t) => ({ ...t })), approvals: x.approvals?.map((a) => ({ ...a })) });
  const b = newSession(s.mode);
  b.title = `${(s.title || '').slice(0, 60)} (${suffix})`.trim();
  b.titleLocked = true;
  b.branchOf = s.branchOf ?? s.id; // dal dalı da aynı köke bağlanır
  b.messages = s.messages.slice(0, i + 1).map(clone);
  return b;
}

/** Aynı köke bağlı sohbetler (kök dahil), kökten başlayarak; etkin sohbet bir dal değilse ve dalı yoksa boş döner. */
export function relatedBranches(all: AiSession[], cur: AiSession): AiSession[] {
  const root = cur.branchOf ?? cur.id;
  const rel = all.filter((x) => x.id === root || x.branchOf === root);
  return rel.length > 1 ? rel.sort((a, b) => (a.id === root ? -1 : b.id === root ? 1 : a.createdAt - b.createdAt)) : [];
}
