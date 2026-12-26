// Uzun sohbet özeti (G23): bağlam bütçesi aşılınca atılan eski iletiler (isteğe bağlı, kapalı varsayılan) yerel modelle KISA bir özete çevrilir;
// özet sohbette görünür/düzenlenir/silinir ve sonraki isteklerde ilk ileti olarak modele gider. Sır benzeri değerler özetlenmeden önce maskelenir
// (redactText), ana süreçte ayrıca scrubSecrets. Yalnız yerel Ollama, yalnız bu cihaz. Test: chat-summary.test.cjs
import { explain, type ExplainResult } from './debugAi';
import { redactText } from './secretMask';
import { stripThink } from './thinkTrace';

export interface ChatSummary { text: string; /** özetin kapsadığı son iletinin kimliği */ upTo: string; /** kullanıcı elle düzenledi mi */ edited?: boolean }
export const SUMMARY_IN_MAX = 5500;   // modele giden en çok karakter (ana süreç sınırının altında)
export const SUMMARY_OUT_MAX = 1500;  // saklanan özet üst sınırı
type Msg = { id: string; role: string; text: string };

/** Özetlenecek iletileri düz metne çevirir: düşünme izleri atılır, sırlar maskelenir; en yeni kısım korunarak sınırlanır. Boşsa null. */
export function buildSummaryInput(dropped: readonly Msg[], prev?: ChatSummary | null): string | null {
  const lines: string[] = [];
  if (prev?.text.trim()) lines.push(`ÖNCEKİ ÖZET: ${prev.text.trim()}`);
  for (const m of dropped) {
    const body = stripThink(String(m.text ?? '')).trim();
    if (!body) continue;
    lines.push(`${m.role === 'user' ? 'KULLANICI' : 'ASİSTAN'}: ${body.slice(0, 1200)}`);
  }
  if (lines.length === (prev?.text.trim() ? 1 : 0)) return null;
  let s = redactText(lines.join('\n')).text;
  if (s.length > SUMMARY_IN_MAX) s = s.slice(-SUMMARY_IN_MAX);
  return s;
}

/** Modelin döndürdüğü özeti temizler ve sınırlar. */
export const cleanSummary = (s: string): string => String(s ?? '').replace(/\r\n/g, '\n').trim().slice(0, SUMMARY_OUT_MAX);

/** Atılan iletileri özetler; başarısızlıkta null (çağıran düz kırpmaya döner). */
export async function summarize(dropped: readonly Msg[], prev: ChatSummary | null, run: (ctx: string) => Promise<ExplainResult> = (c) => explain('chat-summary', c)): Promise<ChatSummary | null> {
  const input = buildSummaryInput(dropped, prev);
  if (!input || !dropped.length) return null;
  const r = await run(input);
  if (!r.ok) return null;
  const text = cleanSummary(r.text);
  return text ? { text, upTo: dropped[dropped.length - 1].id } : null;
}

/** Artımlı plan: özet, atılanların hepsini kapsıyorsa yeniden kullan; sonradan atılanlar varsa yalnız onları (önceki özetle birleştirerek) özetle;
 *  özetin kapsadığı ileti artık atılanlar arasında değilse (sohbet değişmiş) sıfırdan başla. */
export function planSummary<T extends Msg>(sum: ChatSummary | null | undefined, dropped: readonly T[]): { reuse: boolean; fresh: T[]; prev: ChatSummary | null } {
  const i = sum ? dropped.findIndex((m) => m.id === sum.upTo) : -1;
  if (!sum || i < 0) return { reuse: false, fresh: [...dropped], prev: null };
  if (i === dropped.length - 1) return { reuse: true, fresh: [], prev: sum };
  return { reuse: false, fresh: dropped.slice(i + 1), prev: sum };
}

/** Özeti modele giden ileti dizisinin başına ekler (ilk ileti kullanıcı rolünde: sohbet şablonları user ile başlar). */
export function withSummary<T extends { role: string; text: string }>(msgs: T[], sum: ChatSummary | null | undefined, label: string): T[] {
  if (!sum?.text.trim()) return msgs;
  return [{ role: 'user', text: `${label}\n${sum.text.trim()}` } as T, ...msgs];
}
