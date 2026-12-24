// "Denemek için tıkla": Yenilikler notlarındaki `nova-try:<kimlik>` bağlantıları uygulama içi bir eylemi başlatır.
// Güvenlik: yalnız aşağıdaki sabit liste çalışır (kimlik bilinmiyorsa hiçbir şey olmaz); bağlantı ağa gitmez, veri taşımaz.
// Kural: docs/brain/actions/updates.md (Yenilikler)
export const TRY_ACTIONS = ['palette', 'quickopen', 'settings', 'snippets', 'themes', 'timeline'] as const;
export type TryAction = (typeof TRY_ACTIONS)[number];
export const TRY_EVENT = 'nova:try';

/** `nova-try:palette` → 'palette'; liste dışı, büyük harf/boşluk içeren, fazladan parça taşıyan değer → null. */
export function parseTryLink(url: unknown): TryAction | null {
  if (typeof url !== 'string' || url.length > 40) return null;
  const m = /^nova-try:([a-z]+)$/.exec(url);
  return m && (TRY_ACTIONS as readonly string[]).includes(m[1]) ? (m[1] as TryAction) : null;
}
export function requestTry(id: TryAction): void { window.dispatchEvent(new CustomEvent(TRY_EVENT, { detail: id })); }
