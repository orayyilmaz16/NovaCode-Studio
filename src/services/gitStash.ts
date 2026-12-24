// Stash adı doğrulaması (arayüz tarafı): ana süreçteki `cleanStashName` (electron/git/git-parse.cjs) ile aynı kural; ana süreç yine de doğrular.
export const STASH_NAME_MAX = 200;
/** Ad: boş olmayan, ≤200 karakter, denetim karakteri/satır sonu yok. Geçerliyse kırpılmış ad, değilse null. */
export function cleanStashName(name: unknown): string | null {
  if (typeof name !== 'string') return null;
  const n = name.trim();
  if (!n || n.length > STASH_NAME_MAX) return null;
  for (let i = 0; i < n.length; i++) { const c = n.charCodeAt(i); if (c <= 0x1f || c === 0x7f) return null; }
  return n;
}
/** Listede gösterilecek ad: "On main: ad" / "WIP on main: abc123 konu" → "ad" / "abc123 konu" (dal bilgisi ipucunda kalır). */
export function stashLabel(message: string): string {
  const m = /^(?:WIP on|On) [^:\r\n]{1,100}: ([\s\S]*)$/.exec(message);
  return (m ? m[1] : message).trim() || message;
}
