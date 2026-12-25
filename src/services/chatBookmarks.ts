// Sohbet yer imleri (G47): önemli iletiyi işaretle, sohbet içi "yer imleri" listesinden ona git. İşaret iletinin üstünde saklanır (mevcut oturum deposu,
// yalnız bu cihazda), sohbet silinince gider. Sohbet başına en çok 50. Saf mantık. Test: chat-bookmarks.test.cjs
import type { ChatMsg } from './aiClient';
import { stripThink } from './thinkTrace';

export const MAX_BOOKMARKS = 50;
export interface BookmarkItem { id: string; role: 'user' | 'assistant'; label: string }

/** İşareti aç/kapat. Sınır doluyken yeni işaret konmaz (kapatmak her zaman serbest). Bilinmeyen kimlikte aynı liste döner. */
export function toggleBookmark(msgs: readonly ChatMsg[], id: string): ChatMsg[] {
  const m = msgs.find((x) => x.id === id);
  if (!m) return [...msgs];
  if (!m.bookmark && msgs.filter((x) => x.bookmark).length >= MAX_BOOKMARKS) return [...msgs];
  return msgs.map((x) => (x.id === id ? (x.bookmark ? { ...x, bookmark: undefined } : { ...x, bookmark: true }) : x));
}

/** Liste etiketi: düşünme izi ve kod çitleri atılır, ilk anlamlı satırın başı (≤70 karakter). */
export function labelOf(text: string): string {
  const t = stripThink(String(text ?? '')).replace(/```[\s\S]*?(?:```|$)/g, ' ');
  const line = t.split(/\r?\n/).map((l) => l.replace(/^[\s#>*\-+\d.)]+/, '').replace(/[*_`~]/g, '').trim()).find(Boolean) ?? '';
  return line.length > 70 ? line.slice(0, 69) + '…' : line;
}

export function bookmarkList(msgs: readonly ChatMsg[]): BookmarkItem[] {
  return msgs.filter((m) => m.bookmark).slice(0, MAX_BOOKMARKS).map((m) => ({ id: m.id, role: m.role, label: labelOf(m.text) || '…' }));
}
