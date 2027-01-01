// Hex görünümü biçimleyicisi (GR7): bayt dizisini "ofset  16 bayt hex  |metin|" satırlarına çevirir. Saf, ağ yok.
export const BYTES_PER_ROW = 16;
export const HEX_PAGE = 4096;

export const b64ToBytes = (b64: string): Uint8Array => {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};

export function formatHexRows(bytes: Uint8Array, start: number): string[] {
  const rows: string[] = [];
  for (let i = 0; i < bytes.length; i += BYTES_PER_ROW) {
    const chunk = bytes.subarray(i, i + BYTES_PER_ROW);
    const hex = Array.from(chunk, (b) => b.toString(16).padStart(2, '0'));
    while (hex.length < BYTES_PER_ROW) hex.push('  ');
    const text = Array.from(chunk, (b) => (b >= 0x20 && b < 0x7f ? String.fromCharCode(b) : '.')).join('');
    rows.push(`${(start + i).toString(16).padStart(8, '0')}  ${hex.slice(0, 8).join(' ')}  ${hex.slice(8).join(' ')}  |${text}|`);
  }
  return rows;
}
