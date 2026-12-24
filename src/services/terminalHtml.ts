// Komut bloğunu ANSI renkli HTML'e çevirir (yalnız panoya kopyalamak için): xterm hücre özellikleri -> <pre><span style>.
// Saf mantık (DOM yok). Metin kaçışları burada yapılır, renkler yalnız doğrulanmış #rrggbb değerleridir; ayrıca panoya yazmadan önce
// `terminalHtmlClip.ts` içinde dompurify ile (yalnız pre/span/br + style) bir kez daha temizlenir. Yeni bağımlılık yok.
// KVKK: yalnız panoya (kullanıcı eylemi); dosyaya/ağa/loga yazılmaz. Çıktıda parola/anahtar olabilir: terminalExport.looksSensitive uyarısı aynen geçerlidir.
import type { BufferLike } from './terminalBuffer';

/** xterm renk kipleri: palet indeksi (0-255) ya da 24 bit RGB; varsayılan renk undefined. */
export type CellColor = { p: number } | { rgb: number };
export interface StyledCell {
  chars: string;
  width: number;
  fg?: CellColor;
  bg?: CellColor;
  bold?: boolean; italic?: boolean; underline?: boolean; dim?: boolean; inverse?: boolean; strike?: boolean;
}
export interface HtmlPalette {
  /** 16 temel ANSI rengi (#rrggbb); koyu/açık temadan okunur. */
  ansi: string[];
  fg: string;
  bg: string;
}

const HEX = /^#[0-9a-fA-F]{6}$/;
export const safeHex = (v: string | undefined, fallback: string): string => (v && HEX.test(v.trim()) ? v.trim().toLowerCase() : fallback);

/** `rgb(r, g, b)` / `#rgb` / `#rrggbb` -> `#rrggbb`; tanınmayan metin boş döner. CSS değişkeni çözümünde (computed style rgb() verir) kullanılır. */
export function toHex(v: string): string {
  const s = v.trim();
  if (HEX.test(s)) return s.toLowerCase();
  const short = /^#([0-9a-fA-F])([0-9a-fA-F])([0-9a-fA-F])$/.exec(s);
  if (short) return `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`.toLowerCase();
  const m = /^rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})/.exec(s);
  if (!m) return '';
  const h = (n: string) => Math.min(255, Number(n)).toString(16).padStart(2, '0');
  return `#${h(m[1])}${h(m[2])}${h(m[3])}`;
}

const CUBE = [0, 95, 135, 175, 215, 255];
const hex2 = (n: number) => n.toString(16).padStart(2, '0');
/** Palet indeksi -> #rrggbb (0-15 temadan, 16-231 renk küpü, 232-255 gri tonlar). */
export function paletteColor(n: number, ansi: readonly string[]): string {
  if (n < 0 || n > 255 || !Number.isInteger(n)) return '#ffffff';
  if (n < 16) return safeHex(ansi[n], '#ffffff');
  if (n < 232) { const i = n - 16; return `#${hex2(CUBE[Math.floor(i / 36)])}${hex2(CUBE[Math.floor(i / 6) % 6])}${hex2(CUBE[i % 6])}`; }
  const g = 8 + (n - 232) * 10;
  return `#${hex2(g)}${hex2(g)}${hex2(g)}`;
}

const resolve = (c: CellColor | undefined, pal: HtmlPalette): string | undefined => {
  if (!c) return undefined;
  if ('p' in c) return paletteColor(c.p, pal.ansi);
  const v = c.rgb & 0xffffff;
  return `#${hex2((v >> 16) & 255)}${hex2((v >> 8) & 255)}${hex2(v & 255)}`;
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Hücrenin satır içi biçimi (boşsa varsayılan görünüm). Ters görünümde ön/arka renk yer değiştirir. */
export function cellStyle(c: StyledCell, pal: HtmlPalette): string {
  let fg = resolve(c.fg, pal), bg = resolve(c.bg, pal);
  if (c.inverse) { const f = fg ?? pal.fg, b = bg ?? pal.bg; fg = b; bg = f; }
  const css: string[] = [];
  if (fg) css.push(`color:${fg}`);
  if (bg) css.push(`background-color:${bg}`);
  if (c.bold) css.push('font-weight:700');
  if (c.italic) css.push('font-style:italic');
  const deco = [c.underline ? 'underline' : '', c.strike ? 'line-through' : ''].filter(Boolean).join(' ');
  if (deco) css.push(`text-decoration:${deco}`);
  if (c.dim) css.push('opacity:0.6');
  return css.join(';');
}

const trimRight = (cells: StyledCell[]): StyledCell[] => {
  let n = cells.length;
  while (n > 0) { const c = cells[n - 1]; if ((c.chars === '' || c.chars === ' ') && !c.bg && !c.inverse) n--; else break; }
  return cells.slice(0, n);
};

/** Mantıksal satırlar (her biri hücre listesi) -> <pre> bloğu. Sondaki boş satırlar atılır; yazı tipi/zemin kopyada okunur kalsın diye zemin ve ön renk eklenir. */
export function rowsToHtml(lines: readonly (readonly StyledCell[])[], pal: HtmlPalette): string {
  const rows = lines.map((l) => trimRight([...l]));
  while (rows.length && rows[rows.length - 1].length === 0) rows.pop();
  const out: string[] = [];
  for (const cells of rows) {
    let html = '', cur = '', style = '';
    const flush = () => { if (cur) { html += style ? `<span style="${style}">${esc(cur)}</span>` : esc(cur); cur = ''; } };
    for (const c of cells) {
      if (c.width === 0) continue; // geniş karakterin ikinci hücresi
      const st = cellStyle(c, pal);
      if (st !== style) { flush(); style = st; }
      cur += c.chars || ' ';
    }
    flush();
    out.push(html);
  }
  const bg = safeHex(pal.bg, '#1e1e1e'), fg = safeHex(pal.fg, '#d4d4d4');
  return `<pre style="margin:0;padding:8px 10px;background-color:${bg};color:${fg};font-family:Consolas,'Cascadia Mono',monospace;font-size:13px;line-height:1.35;white-space:pre-wrap">${out.join('\n')}</pre>`;
}

// ---- xterm tamponundan okuma ----
export interface StyledCellApi {
  getChars(): string; getWidth(): number;
  getFgColor?(): number; getBgColor?(): number;
  isFgRGB?(): boolean | number; isBgRGB?(): boolean | number; isFgPalette?(): boolean | number; isBgPalette?(): boolean | number;
  isBold?(): number | boolean; isItalic?(): number | boolean; isUnderline?(): number | boolean; isDim?(): number | boolean; isInverse?(): number | boolean; isStrikethrough?(): number | boolean;
}
const colorOf = (rgb: boolean | number | undefined, pal: boolean | number | undefined, v: number | undefined): CellColor | undefined =>
  rgb ? { rgb: v ?? 0 } : pal && typeof v === 'number' ? { p: v } : undefined;

/** Tampon satırlarını [from, to) okur: sarılmış satırlar tek mantıksal satırda birleşir, her hücre biçimiyle birlikte. */
export function readStyled(b: BufferLike, from: number, to: number): StyledCell[][] {
  const out: StyledCell[][] = [];
  for (let y = Math.max(0, from); y < Math.min(b.length, to); y++) {
    const line = b.getLine(y);
    if (!line) continue;
    const cells: StyledCell[] = [];
    for (let x = 0; x < line.length; x++) {
      const c = line.getCell(x) as unknown as StyledCellApi | undefined;
      if (!c) { cells.push({ chars: '', width: 1 }); continue; }
      cells.push({
        chars: c.getChars(), width: c.getWidth(),
        fg: colorOf(c.isFgRGB?.(), c.isFgPalette?.(), c.getFgColor?.()), bg: colorOf(c.isBgRGB?.(), c.isBgPalette?.(), c.getBgColor?.()),
        bold: !!c.isBold?.(), italic: !!c.isItalic?.(), underline: !!c.isUnderline?.(), dim: !!c.isDim?.(), inverse: !!c.isInverse?.(), strike: !!c.isStrikethrough?.(),
      });
    }
    if (line.isWrapped && out.length) out[out.length - 1].push(...cells);
    else out.push(cells);
  }
  return out;
}

/** HTML dizgesinde yalnız izinli etiket/öznitelik var mı (ek savunma testi): pre, span, style; başka etiket/olay özniteliği yok. */
export function isSafeHtml(html: string): boolean {
  const tags = html.match(/<\/?[a-zA-Z][^>]*>/g) ?? [];
  return tags.every((t) => /^<(?:pre|span)(?: style="[^"<>]*")?>$/.test(t) || /^<\/(?:pre|span)>$/.test(t));
}
