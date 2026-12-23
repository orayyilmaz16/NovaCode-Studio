// Hızlı aç (Ctrl+P) sorgusundan "dosya:satır[:sütun]" ayrıştırır. Saf; yan etkisi yok, hiçbir şey saklanmaz.
// Örn. "app.tsx:42" → { name: "app.tsx", line: 42 }. Sürücü harfi ("c:\x") ve ":" ile biten yazım yarıda kalmış sayılır (satır yok).
export interface QuickOpenQuery { name: string; line: number | null; col: number | null }

const MAX_LINE = 9_999_999;

export function parseFileLine(query: string): QuickOpenQuery {
  const q = query.trim();
  const m = /^(.+?):(\d{1,7})(?::(\d{1,5}))?$/.exec(q);
  if (m) {
    const line = Number(m[2]);
    if (line >= 1 && line <= MAX_LINE && m[1].trim() && !/^[A-Za-z]$/.test(m[1])) {
      return { name: m[1].trim(), line, col: m[3] ? Math.max(1, Number(m[3])) : null };
    }
  }
  // "dosya:" ve "dosya:12:" gibi yarım yazımlar: iki noktayı at, eşleşmeyi bozmasın
  const open = /^(.+?)(?::\d{0,7})?:$/.exec(q);
  if (open && !/^[A-Za-z]$/.test(open[1])) return { name: open[1].trim(), line: null, col: null };
  return { name: q, line: null, col: null };
}
