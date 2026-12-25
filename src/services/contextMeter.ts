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
