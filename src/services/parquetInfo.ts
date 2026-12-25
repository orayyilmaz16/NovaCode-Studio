// Parquet salt okunur önizleme yardımcıları (saf). Ayrıştırma hyparquet (MIT, bağımlılıksız) ile tembel yüklenir; dosya yalnız yerelde okunur.
// Kural: docs/brain/actions/data-viewers.md (Parquet önizleme)
export const PQ_MAX_ROWS = 200;
export const PQ_MAX_BYTES = 16 * 1024 * 1024; // fs:readDataUrl görüntüleyici sınırı

/** `data:...;base64,xxxx` → bayt dizisi (başka biçim ya da bozuk base64 → null). */
export function decodeDataUrl(dataUrl: unknown): ArrayBuffer | null {
  if (typeof dataUrl !== 'string') return null;
  const i = dataUrl.indexOf(';base64,');
  if (!dataUrl.startsWith('data:') || i < 0) return null;
  try {
    const bin = atob(dataUrl.slice(i + 8));
    if (bin.length > PQ_MAX_BYTES) return null;
    const u = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k);
    return u.buffer;
  } catch { return null; }
}

export interface SchemaLine { name: string; depth: number; type: string; repetition: string }
interface El { name: string; type?: string; repetition_type?: string; num_children?: number; converted_type?: string; logical_type?: { type?: string } }

/** Düz şema listesinden (kök hariç) girintili satırlar. Çocuk sayıları num_children ile gezilir; bozuk/aşırı büyük şema 500 satırla kesilir. */
export function schemaLines(schema: readonly El[]): SchemaLine[] {
  const out: SchemaLine[] = [];
  let i = 1;
  const walk = (count: number, depth: number) => {
    for (let c = 0; c < count && i < schema.length && out.length < 500; c++) {
      const e = schema[i++];
      out.push({ name: String(e.name), depth, type: e.num_children ? 'group' : String(e.logical_type?.type ?? e.converted_type ?? e.type ?? '?'), repetition: String(e.repetition_type ?? '') });
      if (e.num_children) walk(e.num_children, depth + 1);
    }
  };
  walk(schema[0]?.num_children ?? 0, 0);
  return out;
}

/** Hücre değeri → kısa gösterim metni (BigInt, Date, bayt, iç içe değer güvenli; en çok 200 karakter). */
export function cellText(v: unknown): string {
  let s: string;
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'bigint') s = v.toString();
  else if (v instanceof Date) s = Number.isNaN(v.getTime()) ? 'Invalid Date' : v.toISOString();
  else if (v instanceof Uint8Array) s = `<${v.length} B>`;
  else if (typeof v === 'object') { try { s = JSON.stringify(v, (_k, x) => (typeof x === 'bigint' ? x.toString() : x instanceof Uint8Array ? `<${x.length} B>` : x)) ?? ''; } catch { s = '[object]'; } }
  else s = String(v);
  return s.length > 200 ? s.slice(0, 197) + '…' : s;
}
