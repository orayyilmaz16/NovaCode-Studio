// Komut bloğunu renkli HTML + düz metin olarak panoya yazar (yalnız panoya; dosya/ağ yok). HTML, dompurify ile bir kez daha temizlenir:
// yalnız pre/span etiketleri ve style özniteliği kalır (betik, olay özniteliği, bağlantı, görsel atılır). Pano API'si yoksa düz metne düşer.
import DOMPurify from 'dompurify';

export const sanitizeBlockHtml = (html: string): string =>
  DOMPurify.sanitize(html, { ALLOWED_TAGS: ['pre', 'span'], ALLOWED_ATTR: ['style'], KEEP_CONTENT: true });

export type ClipResult = 'html' | 'text' | 'failed';

export async function copyHtmlBlock(html: string, text: string): Promise<ClipResult> {
  const clean = sanitizeBlockHtml(html);
  try {
    const Item = (globalThis as { ClipboardItem?: typeof ClipboardItem }).ClipboardItem;
    if (Item && navigator.clipboard?.write) {
      await navigator.clipboard.write([new Item({ 'text/html': new Blob([clean], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]);
      return 'html';
    }
  } catch { /* HTML yazılamadı: düz metne düş */ }
  try { await navigator.clipboard.writeText(text); return 'text'; } catch { return 'failed'; }
}
