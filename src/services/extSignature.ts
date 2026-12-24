// Eklenti imzası: arayüz tarafı saf yardımcılar (doğrulama ana süreçte, electron/workspace/ext-signature.cjs; burada YALNIZ gösterim).
// İmza "kim yayımladı ve değişti mi" sorusunu yanıtlar; zararsızlık garantisi değildir. Tasarım: docs/brain/details/eklenti-imza-magaza-tasarimi.md

export const SIGNATURE_FILE = 'SIGNATURE.json';

/** Ana sürecin tarama sonucundaki imza durumu: dev = imzasız (geliştirici modu), signed = doğrulandı, invalid = engellendi. */
export interface ExtSigInfo {
  state: 'dev' | 'signed' | 'invalid';
  code?: string;
  publisher?: string;
  keyId?: string;
  version?: string;
  firstSeen?: boolean;
  keyChanged?: boolean;
}

/** Parmak izini 8'lik gruplara böler (okunur/karşılaştırılır); geçersiz girdi → boş dize. */
export function formatFingerprint(hex: string | undefined): string {
  if (typeof hex !== 'string' || !/^[0-9a-f]{64}$/.test(hex)) return '';
  return hex.match(/.{8}/g)!.join(' ');
}

/** Engel kodu → kullanıcı metni anahtarı (uiTextExtSig.ts). Bilinmeyen kod genel "paket geçersiz" metnine düşer. */
export function blockedReasonKey(code: string | undefined): string {
  switch (code) {
    case 'file-mismatch': case 'file-missing': case 'file-extra': return 'esbSigWhyFiles';
    case 'sig-invalid': case 'bad-key': case 'sig-schema': case 'sig-json': case 'sig-too-large': case 'manifest-mismatch': return 'esbSigWhyBad';
    case 'signature-removed': return 'esbSigWhyRemoved';
    case 'downgrade': return 'esbSigWhyDowngrade';
    case 'app-too-old': return 'esbSigWhyApp';
    default: return 'esbSigWhyPkg';
  }
}

/** Ana sürecin `extsb:approve` ret nedeni → bildirim anahtarı: imza kaynaklı ret nedenini gösterir, diğerleri genel onay hatasıdır. */
export function approveFailKey(reason: string | undefined): string {
  return typeof reason === 'string' && reason.startsWith('sig-') ? blockedReasonKey(reason.slice(4)) : 'esbApproveFailed';
}
