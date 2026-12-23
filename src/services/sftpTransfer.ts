// SFTP aktarım arayüzü yardımcıları: saf işlevler (scripts/tests/sftp-ui.test.cjs).
import type { SshTransfer } from '../types';

/** Yüzde (0-100). Toplam 0 ise bitmişse 100, değilse 0. */
export const percent = (x: Pick<SshTransfer, 'done' | 'total' | 'state'>): number => {
  if (x.state === 'done') return 100;
  if (!(x.total > 0)) return 0;
  return Math.max(0, Math.min(100, Math.floor((x.done / x.total) * 100)));
};

/** Okunur boyut: 1,5 MB (ondalık ayracı yerel sayı biçimiyle). */
export function sizeText(n: number, locale?: string): string {
  const v = Number.isFinite(n) && n > 0 ? n : 0;
  const u = ['B', 'KB', 'MB', 'GB'];
  let i = 0; let x = v;
  while (x >= 1024 && i < u.length - 1) { x /= 1024; i++; }
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: i === 0 ? 0 : 1 }).format(x)} ${u[i]}`;
}

/** Olayı listeye işler (aynı kimlik güncellenir, yoksa eklenir); en çok 20 kayıt. */
export function applyTransferEvent(list: SshTransfer[], ev: SshTransfer): SshTransfer[] {
  const i = list.findIndex((x) => x.id === ev.id);
  const next = i >= 0 ? list.map((x, k) => (k === i ? { ...x, ...ev } : x)) : [...list, ev];
  return next.slice(-20);
}

/** Ana süreç hata kodu -> metin anahtarı (bilinmeyen kod genel hataya düşer). */
export const TRANSFER_ERR: Record<string, 'rioErrExists' | 'rioErrOutside' | 'rioErrNotFile' | 'rioErrTooBig' | 'rioErrMany' | 'rioErrName' | 'rioErrFail' | 'rioErrNotFolder' | 'rioErrDisconnected'> = {
  exists: 'rioErrExists', outside: 'rioErrOutside', 'not-a-file': 'rioErrNotFile', 'too-big': 'rioErrTooBig', 'too-many': 'rioErrMany', 'bad-name': 'rioErrName',
  'not-a-folder': 'rioErrNotFolder', disconnected: 'rioErrDisconnected', 'bad-path': 'rioErrOutside',
};
export const transferErrKey = (code?: string) => (code && TRANSFER_ERR[code]) || 'rioErrFail';
