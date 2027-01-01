// Seçili metne uygulanan küçük dönüşümler (ED9): kodlama/çözme. Saf işlevler; hatalı girdide null döner (editör metne dokunmaz).
// Büyük/küçük harf, sıralama, yinelenenleri silme, satır birleştirme Monaco'nun yerleşik komutlarıdır (F1); burada yalnız eksik olanlar var.
export type TextToolId = 'urlEncode' | 'urlDecode' | 'jsonEscape' | 'jsonUnescape' | 'base64Encode' | 'base64Decode';
export const TEXT_TOOLS: TextToolId[] = ['urlEncode', 'urlDecode', 'jsonEscape', 'jsonUnescape', 'base64Encode', 'base64Decode'];
export const MAX_TEXT_TOOL_CHARS = 1_000_000;

const toB64 = (s: string) => { const b = new TextEncoder().encode(s); let bin = ''; for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(bin); };
const fromB64 = (s: string) => { const bin = atob(s.replace(/\s+/g, '')); const b = Uint8Array.from(bin, (c) => c.charCodeAt(0)); return new TextDecoder('utf-8', { fatal: true }).decode(b); };

export function applyTextTool(id: TextToolId, text: string): string | null {
  if (typeof text !== 'string' || text.length === 0 || text.length > MAX_TEXT_TOOL_CHARS) return null;
  try {
    switch (id) {
      case 'urlEncode': return encodeURIComponent(text);
      case 'urlDecode': return decodeURIComponent(text);
      case 'jsonEscape': return JSON.stringify(text).slice(1, -1);
      case 'jsonUnescape': { const v: unknown = JSON.parse(`"${text.replace(/^"|"$/g, '')}"`); return typeof v === 'string' ? v : null; }
      case 'base64Encode': return toB64(text);
      case 'base64Decode': return fromB64(text);
      default: return null;
    }
  } catch { return null; }
}
