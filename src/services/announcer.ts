// Ekran okuyucu duyuruları: görünmeyen canlı bölgeye (aria-live) kısa durum cümleleri yazar (sekme değişti, kaydedildi).
// Saf karar mantığı (`diffAnnouncement`) ve küçük dış depo; React/DOM yok (test Vite SSR ile yükler). Metin yalnız bu cihazda,
// dosya adı ekrana/ekran okuyucuya gider, hiçbir yere kaydedilmez ya da gönderilmez. Kural: docs/brain/actions/ui-design.md (Erişilebilirlik)
import type { TextKey } from '../i18n/uiText';

export type Politeness = 'polite' | 'assertive';
export interface Live { text: string; seq: number }

/** Aynı cümle art arda gelirse ekran okuyucu yeniden okusun diye sona görünmez bir boşluk eklenir/kaldırılır. */
export function nextLiveText(prev: string, msg: string): string {
  const clean = msg.replace(/\u00A0+$/, '');
  return prev === clean ? clean + '\u00A0' : clean;
}

const state: Record<Politeness, Live> = { polite: { text: '', seq: 0 }, assertive: { text: '', seq: 0 } };
const listeners = new Set<() => void>();
export const getLive = (p: Politeness): Live => state[p];
export const subscribeLive = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** Kısa duyuru: "polite" mevcut okumayı bölmez; "assertive" yalnız hata gibi acil durumlarda. Boş metin yok sayılır. */
export function announce(msg: string, p: Politeness = 'polite'): void {
  const m = msg.trim();
  if (!m) return;
  state[p] = { text: nextLiveText(state[p].text, m), seq: state[p].seq + 1 };
  listeners.forEach((l) => l());
}

export interface TabSnap { activeId: string | null; activeName: string; activeModified: boolean; count: number }
export interface Announcement { key: Extract<TextKey, 'anTab' | 'anSaved' | 'anNoTab'>; name?: string }

// Gerçek kayıt işareti: "kirli -> temiz" geçişi geri alma (Ctrl+Z) ile de olur; "kaydedildi" yalnız kaydetme olayı işaretlediyse söylenir.
const SAVE_MARK_MS = 5000;
const savedMarks = new Map<string, number>();
/** Kaydetme akışı (yazma başarılı) çağırır; işaret kısa süre geçerlidir. */
export function noteSaved(id: string, now: number = Date.now()): void {
  savedMarks.set(id, now);
  if (savedMarks.size > 64) for (const [k, t0] of savedMarks) if (now - t0 > SAVE_MARK_MS) savedMarks.delete(k);
}
/** İşaret varsa ve taze ise true döner ve işareti tüketir (bir kayıt = en çok bir duyuru). */
export function takeSaved(id: string, now: number = Date.now()): boolean {
  const t0 = savedMarks.get(id);
  savedMarks.delete(id);
  return t0 !== undefined && now - t0 <= SAVE_MARK_MS;
}

/** Önceki ve yeni sekme anlık görüntüsünden duyuru çıkarır: sekme değişti, gerçekten kaydedildi (kirli -> temiz ve kayıt işareti) ya da sekme kalmadı. */
export function diffAnnouncement(prev: TabSnap | null, next: TabSnap, wasSaved: (id: string) => boolean = () => false): Announcement | null {
  if (!prev) return null; // ilk çizim: açılışta duyuru yok
  if (next.activeId !== prev.activeId) {
    if (next.activeId) return { key: 'anTab', name: next.activeName };
    return prev.activeId ? { key: 'anNoTab' } : null;
  }
  if (next.activeId && prev.activeModified && !next.activeModified && wasSaved(next.activeId)) return { key: 'anSaved', name: next.activeName };
  return null;
}
