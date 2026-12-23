// Sohbet bağlamı (AI'ya giden etkin dosya): ne gönderileceği tek yerde hesaplanır, çipte aynı hesap gösterilir (şeffaflık).
// Gizli dosyalar (.env, anahtar, kimlik bilgisi) hiç gönderilmez: ana süreçteki araç/tamamlama korumasıyla AYNI desen
// (electron/security/secret-files.cjs); iki kopyanın aynı kaldığını scripts/tests/ai-context.test.cjs denetler.
// KVKK: dosya içeriği yalnız kullanıcı çipi açık bırakırsa ve dosya gizli değilse modele gider (tek sağlayıcı yerel Ollama: cihazdan çıkmaz); gizli değer istem ve sohbet geçmişine de girmesin diye engellenir.

export const MAX_CONTEXT_CHARS = 20000;

export const SECRET_FILE_RE = /(^|[\\/])(\.env(\..*)?|.*\.(pem|key|p12|pfx)|id_(rsa|ed25519|ecdsa)(\.pub)?|\.npmrc|\.netrc|\.pypirc|\.git-credentials|credentials(\.json)?|\.git[\\/]config|\.docker[\\/]config\.json|\.aws[\\/].*|\.ssh[\\/].*|\.kube[\\/]config)$/i;

export interface ContextFile { name: string; path?: string; language?: string; content?: string }

export const isSecretFileName = (f: Pick<ContextFile, 'name' | 'path'>): boolean => SECRET_FILE_RE.test(f.path || f.name);

export type ContextKind = 'secret' | 'selection' | 'file' | 'truncated' | 'empty';

/** Çipte gösterilecek ve gönderilecek içeriğin özeti. chars: gönderilecek karakter sayısı. */
export function contextInfo(f: ContextFile, selection: string): { kind: ContextKind; chars: number } {
  if (isSecretFileName(f)) return { kind: 'secret', chars: 0 };
  if (selection) return { kind: 'selection', chars: selection.length };
  const len = (f.content ?? '').length;
  if (!len) return { kind: 'empty', chars: 0 };
  return len > MAX_CONTEXT_CHARS ? { kind: 'truncated', chars: MAX_CONTEXT_CHARS } : { kind: 'file', chars: len };
}

/** Mesaja eklenen <context> bloğu; gizli dosya, boş içerik ya da kapalı bağlamda boş dize. */
export function buildContextBlock(f: ContextFile, selection: string): string {
  const info = contextInfo(f, selection);
  if (info.kind === 'secret' || info.kind === 'empty') return '';
  const body = selection || (f.content ?? '').slice(0, MAX_CONTEXT_CHARS);
  const safeName = f.name.replace(/["<>\r\n]/g, '_'); // etiketi bozan karakterler
  return `<context file="${safeName}" language="${f.language ?? ''}"${selection ? ' selection="true"' : ''}>\n${body}\n</context>\n\n`;
}

/** 12400 → "12,1 KB" benzeri kısa boyut (dile bağlı ondalık ayırıcı için toLocaleString). */
export function formatChars(n: number): string {
  return n < 1000 ? String(n) : `${(n / 1000).toLocaleString(undefined, { maximumFractionDigits: 1 })}K`;
}
