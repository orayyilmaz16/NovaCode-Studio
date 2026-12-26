// Başarısız oturumdan ders çıkarma (G9): hata/araç hatası içeren sohbetin son kısmı yerel modele özetletilir ("ne denendi, ne işe yaramadı"), öneri
// kullanıcıya düzenlenebilir gösterilir; proje hafızası dosyasına YALNIZ onayla eklenir (ai:appendLesson). Kendiliğinden yazılmaz.
// Veri: sohbetin son 14 iletisi (kırpılmış, sır maskeli) yalnız yerel Ollama'ya gider; saklanmaz. Test: lessons.test.cjs
import { explain, type ExplainResult } from './debugAi';
import { redactText } from './secretMask';
import { stripThink } from './thinkTrace';
import type { ChatMsg } from './aiClient';

export const LESSON_IN_MAX = 5000;
export const LESSON_OUT_MAX = 1200;
export const LESSON_MIN_MSGS = 3;

/** Oturumda başarısızlık işareti var mı: ileti hatası ya da hatalı araç kartı. */
export function hasFailureSignal(msgs: readonly ChatMsg[] | undefined): boolean {
  return !!msgs && msgs.length >= LESSON_MIN_MSGS && msgs.some((m) => !!m.error || (m.tools ?? []).some((t) => t.status === 'error'));
}

/** Modele giden günlük: son 14 ileti; her biri için metin (≤500), araç adları ve hata/sonuç ucu (≤160). Sırlar maskelenir; boşsa null. */
export function buildLessonInput(msgs: readonly ChatMsg[]): string | null {
  const lines: string[] = [];
  for (const m of msgs.slice(-14)) {
    const body = stripThink(String(m.text ?? '')).trim().slice(0, 500);
    if (body) lines.push(`${m.role === 'user' ? 'USER' : 'ASSISTANT'}: ${body}`);
    for (const t of m.tools ?? []) lines.push(`TOOL ${String(t.name).slice(0, 40)} -> ${t.status}${t.status === 'error' && t.result ? `: ${String(t.result).replace(/\s+/g, ' ').slice(0, 160)}` : ''}`);
    if (m.error) lines.push(`ERROR: ${String(m.error).replace(/\s+/g, ' ').slice(0, 200)}`);
  }
  if (!lines.length) return null;
  const s = redactText(lines.join('\n')).text;
  return s.length > LESSON_IN_MAX ? s.slice(-LESSON_IN_MAX) : s;
}

/** Model çıktısından yalnız madde satırlarını alır (en çok 5, her biri ≤240); yoksa boş. */
export function parseLessons(text: string): string {
  const out = String(text ?? '').split('\n').map((l) => l.trim()).filter((l) => /^[-*•]\s+\S/.test(l)).slice(0, 5).map((l) => `- ${l.replace(/^[-*•]\s+/, '').slice(0, 240)}`);
  return out.join('\n').slice(0, LESSON_OUT_MAX);
}

export async function suggestLessons(msgs: readonly ChatMsg[], run: (ctx: string) => Promise<ExplainResult> = (c) => explain('lesson', c)): Promise<string | null> {
  const input = buildLessonInput(msgs);
  if (!input) return null;
  const r = await run(input);
  if (!r.ok) return null;
  return parseLessons(r.text) || null;
}
