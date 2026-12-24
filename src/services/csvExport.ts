// CSV görüntüleyicisinden dosyaya aktarma için veri hazırlığı (saf, scripts/tests/viewers-extra.test.cjs ile sınanır).
// CSV metnini RENDERER ÜRETMEZ: tablo verisi ana sürece (viewer:exportCsv) gider; RFC 4180 alıntılama, formül enjeksiyonu önlemi (= + - @ TAB CR → başına ')
// ve kayıt diyaloğu orada. Burada yalnız hangi satırların gideceği seçilir ve satırlar dikdörtgene tamamlanır.
export type ExportScope = 'view' | 'all';
export const EXPORT_MAX_ROWS = 200_000; // ana süreç sınırıyla aynı (viewer-io.cjs MAX_ROWS)

/**
 * scope 'view': süzülmüş ve sıralanmış görünür satırlar (order sırası); 'all': dosyadaki tüm gövde satırları, özgün sırayla.
 * Eksik hücreler '' ile tamamlanır (satırlar sütun sayısı kadar), fazlası atılır. Başlık = sütun adları.
 */
export function buildExport(body: string[][], order: number[], names: string[], scope: ExportScope): { columns: string[]; rows: string[][] } {
  const cols = names.length;
  const pick = scope === 'all' ? body.map((_, i) => i) : order;
  const rows: string[][] = [];
  for (const i of pick) {
    if (rows.length >= EXPORT_MAX_ROWS) break;
    const r = body[i];
    if (!r) continue;
    const out = new Array<string>(cols);
    for (let c = 0; c < cols; c++) out[c] = r[c] ?? '';
    rows.push(out);
  }
  return { columns: names.slice(), rows };
}

/** Ana süreç hata kodu → metin anahtarı. İptal sessizdir (null). */
export function exportErrorKey(code: string | undefined): 'vxCsvFail' | null {
  return code === 'cancelled' ? null : 'vxCsvFail';
}
