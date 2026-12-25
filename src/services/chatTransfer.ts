// Sohbeti JSON olarak dışa/içe aktarma (G43; Markdown dışa aktarma zaten vardı: sessionToMarkdown). Dışa aktarma: yalnız rol + metin (araç çıktıları, onaylar,
// görseller, kullanım sayaçları yok), sır benzeri değerler maskelenir. İçe aktarma: kullanıcının seçtiği yerel dosya; boyut/biçim/uzunluk doğrulanır,
// bilinmeyen alanlar atılır, yeni kimlikle eklenir (mevcut sohbetin üzerine yazmaz). Ağ yok. Test: chat-transfer.test.cjs
import { newSession, uid, type AiSession, type ChatMsg } from './aiClient';
import { redactText } from './secretMask';
import { stripThink } from './thinkTrace';

export const CHAT_FORMAT = 'nova-chat';
export const CHAT_VERSION = 1;
export const MAX_IMPORT_BYTES = 2_000_000;
export const MAX_IMPORT_MSGS = 500;
export const MAX_MSG_CHARS = 50_000;

export function exportJson(s: AiSession): string {
  const messages = s.messages.filter((m) => stripThink(m.text).trim()).map((m) => ({ role: m.role, text: redactText(stripThink(m.text)).text }));
  return JSON.stringify({ format: CHAT_FORMAT, version: CHAT_VERSION, title: redactText(s.title || '').text, mode: s.mode, createdAt: s.createdAt, messages }, null, 2);
}

export type ImportResult = { ok: true; session: AiSession; skipped: number } | { ok: false; error: 'too-big' | 'bad-json' | 'bad-format' | 'bad-version' | 'empty' };

export function parseImport(raw: string): ImportResult {
  if (typeof raw !== 'string' || raw.length > MAX_IMPORT_BYTES) return { ok: false, error: 'too-big' };
  let j: unknown;
  try { j = JSON.parse(raw); } catch { return { ok: false, error: 'bad-json' }; }
  if (!j || typeof j !== 'object' || Array.isArray(j) || (j as { format?: unknown }).format !== CHAT_FORMAT || !Array.isArray((j as { messages?: unknown }).messages)) return { ok: false, error: 'bad-format' };
  const o = j as { version?: unknown; title?: unknown; mode?: unknown; createdAt?: unknown; messages: unknown[] };
  if (o.version !== CHAT_VERSION) return { ok: false, error: 'bad-version' };
  const msgs: ChatMsg[] = [];
  let skipped = 0;
  for (const m of o.messages.slice(0, MAX_IMPORT_MSGS)) {
    const r = m as { role?: unknown; text?: unknown } | null;
    if (!r || typeof r !== 'object' || (r.role !== 'user' && r.role !== 'assistant') || typeof r.text !== 'string' || !r.text.trim()) { skipped++; continue; }
    msgs.push({ id: uid(), role: r.role, text: r.text.replace(/\u0000/g, '').slice(0, MAX_MSG_CHARS) });
  }
  skipped += Math.max(0, o.messages.length - MAX_IMPORT_MSGS);
  if (!msgs.length) return { ok: false, error: 'empty' };
  const s = newSession(o.mode === 'agent' ? 'agent' : 'ask');
  s.title = (typeof o.title === 'string' ? o.title : '').replace(/[\r\n\u0000-\u001f]+/g, ' ').trim().slice(0, 120);
  if (s.title) s.titleLocked = true;
  if (typeof o.createdAt === 'number' && Number.isFinite(o.createdAt) && o.createdAt > 0 && o.createdAt <= Date.now()) s.createdAt = o.createdAt;
  s.messages = msgs;
  return { ok: true, session: s, skipped };
}
