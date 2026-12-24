// xterm tamponunu saf yapılara çevirir: satırlar (geniş karakterlerde hücre bazlı), mantıksal satırlar, komut blokları.
// xterm'e yalnız küçük arayüzlerle (BufferLike) bağlıdır; gerçek xterm olmadan sahte tamponla test edilir (scripts/tests/terminal-blocks.test.cjs).
// KVKK: tampon yalnız bellekte okunur; hiçbir yere yazılmaz/gönderilmez (kaydetme/kopyalama kullanıcı eylemidir, bkz. terminalExport.ts).
import { joinWrapped, logicalIndexOfRow, type BufRow, type CellLike, type LogicalLine } from './terminalSearch';

export interface CellApi { getChars(): string; getWidth(): number }
export interface LineApi {
  readonly isWrapped: boolean;
  readonly length: number;
  translateToString(trimRight?: boolean): string;
  getCell(x: number): CellApi | undefined;
}
export interface BufferLike { readonly length: number; getLine(y: number): LineApi | undefined }

/** Geniş (CJK/emoji), birleşik ve vekil çift karakterler U+0300 ve sonrasındadır; yalnız bu satırlar hücre hücre okunur (diğerleri hızlı yol). */
const NEEDS_CELLS = /[\u0300-\uffff]/;

const cellsOf = (l: LineApi): CellLike[] => {
  const out: CellLike[] = [];
  for (let x = 0; x < l.length; x++) { const c = l.getCell(x); out.push(c ? { chars: c.getChars(), width: c.getWidth() } : { chars: '', width: 1 }); }
  return out;
};

/** [from, to) tampon satırlarını okur. Geniş karakter içeren satır (ve ona sarılan öncekinin sonu) hücre bazlı okunur. */
export function readRows(b: BufferLike, from = 0, to = b.length): BufRow[] {
  const lo = Math.max(0, from), hi = Math.min(b.length, to);
  const texts: string[] = [], wrapped: boolean[] = [];
  for (let i = lo; i < hi; i++) { const l = b.getLine(i); texts.push(l?.translateToString(false) ?? ''); wrapped.push(!!l?.isWrapped); }
  const rows: BufRow[] = [];
  for (let k = 0; k < texts.length; k++) {
    const need = NEEDS_CELLS.test(texts[k]) || (wrapped[k + 1] === true && NEEDS_CELLS.test(texts[k + 1]));
    const line = need ? b.getLine(lo + k) : undefined;
    rows.push(line ? { text: texts[k], wrapped: wrapped[k], cells: cellsOf(line) } : { text: texts[k], wrapped: wrapped[k] });
  }
  return rows;
}

/** [from, to) aralığının mantıksal satırları (satır sırası mutlak tampon sırasıdır). */
export const readLogical = (b: BufferLike, from = 0, to = b.length): LogicalLine[] => joinWrapped(readRows(b, from, to), Math.max(0, from));

/** `y` satırını içeren mantıksal satır (sarılmış parçaların hepsi); satır yoksa null. */
export function logicalAt(b: BufferLike, y: number): LogicalLine | null {
  if (!Number.isInteger(y) || y < 0 || y >= b.length) return null;
  let s = y, e = y;
  while (s > 0 && b.getLine(s)?.isWrapped) s--;
  while (e + 1 < b.length && b.getLine(e + 1)?.isWrapped) e++;
  return readLogical(b, s, e + 1)[0] ?? null;
}

// ---- Komut blokları ----
export interface CommandBlock { first: number; end: number } // mantıksal satır aralığı [first, end); first = komutun yazıldığı satır
const PROMPT_END = /[>$#%❯»]\s*$/;

/** İşaretçi satırlarından (komut yazılan satır; sarılmış komutta son parça olabilir) blokları kurar: sıralı, yinelenmeyen, her blok sonraki komuta dek. */
export function commandBlocks(lines: readonly LogicalLine[], markRows: readonly number[]): CommandBlock[] {
  if (!lines.length) return [];
  const idx = [...new Set(markRows.filter((r) => Number.isFinite(r) && r >= 0).map((r) => logicalIndexOfRow(lines, r)))].sort((a, b) => a - b);
  return idx.map((first, i) => ({ first, end: i + 1 < idx.length ? idx[i + 1] : lines.length }));
}

export interface BlockOptions {
  /** 'last': son komut; 'view': görünümün üst satırındaki (ya da öncesindeki en yakın) komut. */
  which: 'last' | 'view';
  viewportY?: number;
  /** İmlecin tampon satırı (baseY + cursorY): son blokta alttaki boş istem satırı atılır. */
  cursorRow?: number;
  /** Komut satırını (istem + komut) çıktıyla birlikte ver. */
  withCommand?: boolean;
}

/** extractBlock ile aynı seçim: bloğun çıktı satırları lines[from, to) (sondaki boş satırlar ve alttaki boş istem satırı atılmış). Blok yoksa null. */
export function blockRange(lines: readonly LogicalLine[], markRows: readonly number[], o: BlockOptions): { from: number; to: number } | null {
  const blocks = commandBlocks(lines, markRows);
  if (!blocks.length) return null;
  let blk: CommandBlock | undefined;
  if (o.which === 'last') blk = blocks[blocks.length - 1];
  else {
    const at = logicalIndexOfRow(lines, o.viewportY ?? 0);
    for (const x of blocks) if (x.first <= at) blk = x;
  }
  if (!blk) return null;
  const from = o.withCommand ? blk.first : blk.first + 1;
  let rows = lines.slice(from, blk.end);
  while (rows.length && rows[rows.length - 1].text.trim() === '') rows = rows.slice(0, -1); // ekranın boş alt satırları
  if (blk.end === lines.length && o.cursorRow !== undefined && rows.length) {
    const last = rows[rows.length - 1];
    if (last.rows.includes(o.cursorRow) && last.text.length <= 200 && PROMPT_END.test(last.text)) rows = rows.slice(0, -1);
  }
  return { from, to: from + rows.length };
}

/** Aralığın düz metni (satır sonu boşlukları ve sondaki boş satırlar atılır). */
export function rangeText(lines: readonly LogicalLine[], r: { from: number; to: number }): string {
  const texts = lines.slice(r.from, r.to).map((l) => l.text.replace(/\s+$/, ''));
  while (texts.length && texts[texts.length - 1] === '') texts.pop();
  return texts.join('\n');
}

/**
 * Seçilen komut bloğunun düz metni (sondaki boş satırlar ve boşluklar atılır). İşaretçi ya da seçilen blok yoksa null; çıktı boşsa ''.
 * Son bloktaki imleç satırı, istem gibi görünüyorsa (`>`, `$`, `#`, `%` ile biten) sayılmaz.
 */
export function extractBlock(lines: readonly LogicalLine[], markRows: readonly number[], o: BlockOptions): string | null {
  const r = blockRange(lines, markRows, o);
  return r ? rangeText(lines, r) : null;
}

/** Tamponun tamamı düz metin (sarılmış satırlar tek satır, doldurma hücresi ve sondaki boş satırlar atılır). */
export function bufferText(b: BufferLike): string {
  const texts = readLogical(b).map((l) => l.text);
  while (texts.length && texts[texts.length - 1] === '') texts.pop();
  return texts.join('\n');
}
