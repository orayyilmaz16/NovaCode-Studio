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
export const TRANSFER_ERR = {
  exists: 'rioErrExists', outside: 'rioErrOutside', 'not-a-file': 'rioErrNotFile', 'too-big': 'rioErrTooBig', 'too-many': 'rioErrMany', 'bad-name': 'rioErrName',
  'not-a-folder': 'rioErrNotFolder', disconnected: 'rioErrDisconnected', 'bad-path': 'rioErrOutside',
  'too-many-files': 'rxfErrQuota', 'too-deep': 'rxfErrDeep', 'read-failed': 'rxfErrRead', 'folder-partial': 'rxfErrPartial', 'resume-mismatch': 'rxfErrMismatch',
  'fingerprint-changed': 'rxfErrFingerprint', 'not-resumable': 'rxfErrNotResumable', link: 'rxfErrLink',
} as const;
export const transferErrKey = (code?: string): (typeof TRANSFER_ERR)[keyof typeof TRANSFER_ERR] | 'rioErrFail' => (code && Object.hasOwn(TRANSFER_ERR, code) ? TRANSFER_ERR[code as keyof typeof TRANSFER_ERR] : 'rioErrFail');

/** Kesilen aktarım kaldığı yerden sürdürülebilir mi (düğme gösterimi)? */
export const canResume = (x: Pick<SshTransfer, 'state' | 'resumable' | 'folder'>): boolean => !x.folder && x.resumable === true && (x.state === 'interrupted' || x.state === 'error');

/** Klasör aktarımında "3 / 10 dosya" için sayılar; klasör değilse null. */
export const folderCounts = (x: Pick<SshTransfer, 'folder' | 'files' | 'filesTotal'>): { a: number; b: number } | null => (x.folder ? { a: x.files ?? 0, b: x.filesTotal ?? 0 } : null);

/** İptal düğmesi: yalnız çalışan ya da (yarım dosyası silinebilen) sürdürülebilir kesik kayıtlar. */
export const canCancel = (x: Pick<SshTransfer, 'state' | 'resumable'>): boolean => x.state === 'running' || (x.state === 'interrupted' && x.resumable === true);
