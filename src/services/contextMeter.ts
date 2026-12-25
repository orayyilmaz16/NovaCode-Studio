// Bağlam penceresi göstergesi (saf): son istemin token sayısı / modelin bildirdiği en büyük bağlam. Etkin pencere Ollama'da daha küçük olabilir
// (varsayılan num_ctx modele/donanıma göre değişir); bu yüzden gösterge bir üst sınır yaklaşımıdır, otomatik kısaltma yapmaz.
// Kural: docs/brain/actions/ai-assistant.md (Bağlam göstergesi)
export type CtxLevel = 'ok' | 'warn' | 'full';
export interface CtxState { used: number; max: number; pct: number; level: CtxLevel }

/** used ≤ 0 ya da max geçersizse null. %80+ uyarı, %100+ dolu. */
export function contextState(used: number, max: number | null | undefined): CtxState | null {
  if (!Number.isFinite(used) || used <= 0 || !max || !Number.isFinite(max) || max <= 0) return null;
  const pct = Math.min(999, Math.round((used / max) * 100));
  return { used: Math.floor(used), max: Math.floor(max), pct, level: pct >= 100 ? 'full' : pct >= 80 ? 'warn' : 'ok' };
}

/** Oturumdaki son yanıtın giriş token'ı (= son istemin tam bağlamı); yoksa 0. */
export function lastPromptTokens(messages: readonly { usage?: { in?: number } | null }[] | undefined): number {
  for (let i = (messages?.length ?? 0) - 1; i >= 0; i--) {
    const n = messages![i]?.usage?.in;
    if (typeof n === 'number' && Number.isFinite(n) && n > 0) return Math.floor(n);
  }
  return 0;
}

/** Kaba token tahmini (karışık Türkçe/İngilizce/kod için ~3,5 karakter/token; bilerek temkinli). */
export const estimateTokens = (text: string): number => Math.ceil((text || '').length / 3.5);

/**
 * Otomatik kısaltma (isteğe bağlı): bütçe aşılırsa EN ESKİ iletiler sırayla atılır; son ileti (kullanıcının yeni isteği) hep kalır,
 * kalan listenin ilk iletisi kullanıcı iletisi olur (yanıtla başlayan geçmiş sağlayıcıları şaşırtır). budget ≤ 0 ya da sığıyorsa dokunulmaz.
 * Yalnız gönderilen kopyayı keser; saklanan sohbet değişmez. -> { messages, dropped }
 */
export function trimHistory<T extends { role: string; text: string }>(messages: readonly T[], budget: number): { messages: T[]; dropped: number } {
  const all = [...messages];
  if (!Number.isFinite(budget) || budget <= 0 || all.length <= 1) return { messages: all, dropped: 0 };
  const cost = all.map((m) => estimateTokens(m.text) + 4);
  let total = cost.reduce((a, b) => a + b, 0);
  let from = 0;
  while (total > budget && from < all.length - 1) { total -= cost[from]; from++; }
  while (from < all.length - 1 && all[from].role !== 'user') from++;
  return { messages: all.slice(from), dropped: from };
}
