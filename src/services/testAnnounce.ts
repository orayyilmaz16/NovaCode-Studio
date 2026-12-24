// Test koşusu duyuruları (ekran okuyucu): başlama, geçti/kırıldı (sayılarla), çöktü, durduruldu. Saf karar işlevi; DOM/React yok.
// Yalnız sayılar ve görev etiketi duyurulur; test çıktısı/hata metni okunmaz ve hiçbir yere gönderilmez. Kural: docs/brain/actions/ui-design.md (Erişilebilirlik)
import type { TextKey } from '../i18n/uiText';
import { finalSummary } from './testParse';

export interface TestAnnouncement { key: Extract<TextKey, 'anTestStart' | 'anTestPass' | 'anTestPassNoCount' | 'anTestFail' | 'anTestCrashed' | 'anTestCancelled'>; vars: Record<string, string>; assertive: boolean }

export function startAnnouncement(label: string): TestAnnouncement {
  return { key: 'anTestStart', vars: { name: label.slice(0, 60) }, assertive: false };
}

/** Koşu bitince: iptal → durduruldu; kırık test → hata (acil); çıkış ≠ 0 ve sayı yok → çöktü; aksi halde geçti. */
export function exitAnnouncement(raw: string, exit: { code: number; cancelled: boolean; error?: string }): TestAnnouncement {
  if (exit.cancelled) return { key: 'anTestCancelled', vars: {}, assertive: false };
  const s = finalSummary(raw, exit.code);
  if (s.failed > 0 || s.failures.length > 0) {
    const f = Math.max(s.failed, s.failures.length);
    return { key: 'anTestFail', vars: { f: String(f), n: String(Math.max(s.total, f)) }, assertive: true };
  }
  if (exit.code !== 0 || exit.error) return { key: 'anTestCrashed', vars: { c: String(exit.code) }, assertive: true };
  if (s.total > 0) return { key: 'anTestPass', vars: { n: String(s.total) }, assertive: false };
  return { key: 'anTestPassNoCount', vars: {}, assertive: false };
}
