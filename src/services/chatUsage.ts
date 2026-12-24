// Sohbet oturumunun token toplamı (yalnız sayı; istem/yanıt içeriği okunmaz, saklanmaz). Saf işlevler.
// Kural: docs/brain/details/ai-chat.md (oturum toplamı). Veri zaten oturum kaydındaki `usage` alanıdır; yeni veri toplanmaz.
export interface UsageMsg { usage?: { in?: number; out?: number } | null }

const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);

/** Oturumdaki tüm iletilerin giriş/çıkış token toplamı. Eksik/geçersiz değerler 0 sayılır. */
export function sessionUsage(messages: readonly UsageMsg[] | undefined): { in: number; out: number; n: number } {
  let i = 0, o = 0, n = 0;
  for (const m of messages ?? []) {
    const a = num(m?.usage?.in), b = num(m?.usage?.out);
    if (a || b) { i += a; o += b; n++; }
  }
  return { in: i, out: o, n };
}

/** Dil bağımsız kısa sayı: 999 → 999, 1234 → 1.2k, 12345 → 12k, 1.2M. */
export function compactCount(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '0';
  if (n < 1000) return String(Math.floor(n));
  const fmt = (v: number, s: string) => `${v >= 10 ? Math.round(v) : Math.round(v * 10) / 10}${s}`;
  return n < 1_000_000 ? fmt(n / 1000, 'k') : fmt(n / 1_000_000, 'M');
}
