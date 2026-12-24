// Terminal komut blokları için kabuk entegrasyonu (OSC 133) ve Enter-tabanlı yedek sezgiler. Saf mantık (xterm/DOM yok): PtyView yalnız olayları buraya iletir.
// OSC 133 (FinalTerm / VS Code / iTerm2 ile aynı anlaşma): A = istem başlar, B = istem biter (komut yazımı başlar), C = komut çıktısı başlar, D;<kod> = komut bitti.
// Kabuktan geleni biz üretmeyiz: kabuğa geçici başlangıç betiğini ana süreç enjekte eder (electron/terminal/shell-integration.cjs), kullanıcı profiline yazılmaz.
// KVKK: yalnız bellekteki işaretçi satırları ve çıkış kodu tutulur; hiçbir yere yazılmaz/gönderilmez. Test: scripts/tests/terminal-osc.test.cjs
import { logicalIndexOfRow, type LogicalLine } from './terminalSearch';

export type Osc133 = { kind: 'A' | 'B' | 'C' } | { kind: 'D'; code: number | null };

/** `133;` sonrasındaki veri ("A", "B", "C", "D", "D;0", "D;127", "A;aid=1"). Tanınmayan/bozuk veri null (yok sayılır). */
export function parseOsc133(data: string): Osc133 | null {
  if (typeof data !== 'string' || data.length > 200) return null;
  const k = data[0];
  if (k !== 'A' && k !== 'B' && k !== 'C' && k !== 'D') return null;
  if (data.length > 1 && data[1] !== ';') return null;
  if (k !== 'D') return { kind: k };
  const field = data.split(';')[1];
  if (field === undefined || field === '') return { kind: 'D', code: null };
  if (!/^-?\d{1,10}$/.test(field)) return { kind: 'D', code: null };
  const n = Number(field);
  return { kind: 'D', code: Number.isSafeInteger(n) && n >= -2147483648 && n <= 4294967295 ? n : null };
}

export interface MarkLike { readonly line: number; readonly isDisposed: boolean }

/** Tamponda konumlanan işaretçi: `mk(0)` imlecin bulunduğu satıra, negatif sayı üstüne koyar. */
export type MarkFactory = (offset?: number) => MarkLike | undefined;

export interface ShellBlock {
  prompt?: MarkLike; // istem başlangıcı (A)
  cmd?: MarkLike; // komutun yazıldığı ilk satır (B)
  cmdCol?: number; // B anında imlecin sütunu: komut metni bu sütundan başlar (istem metni komuta karışmaz)
  out?: MarkLike; // çıktının ilk satırı (C) ya da Enter sezgisinde komutun son satırı (+1)
  outHeur?: boolean; // out gerçek C değil, Enter sezgisiyle bulundu (satır = işaretçi + 1)
  exit?: number | null; // D;<kod>; undefined: henüz bitmedi / bilinmiyor
  done?: boolean;
}

/** Arayüzün okuduğu sade görünüm (tampon satır numaraları). */
export interface ShellMark { prompt?: number; row: number; col?: number; out?: number; exit?: number | null; done: boolean }

const MAX_BLOCKS = 500;

export class ShellBlockTracker {
  /** Kabuktan en az bir OSC 133 geldi: entegrasyon çalışıyor (sezgisel işaretçiler susar). */
  active = false;
  /** Kabuk C (çıktı başlangıcı) gönderiyor: Enter sezgisi artık gerekmez. */
  nativeC = false;
  private blocks: ShellBlock[] = [];
  private cur: ShellBlock | null = null; // istemde (A görüldü, komut henüz çalışmadı)
  private prompts: MarkLike[] = []; // görülen TÜM istem başlangıçları (komut çalıştırılmayan boş istemler dahil): bir bloğun çıktısı bir sonraki istemde biter
  private running: ShellBlock | null = null;

  constructor(private readonly mk: MarkFactory, private readonly onChange?: () => void) {}

  private prune() {
    this.blocks = this.blocks.filter((b) => !(b.cmd?.isDisposed || (b.out?.isDisposed && b.cmd === undefined)));
    if (this.blocks.length > MAX_BLOCKS) this.blocks = this.blocks.slice(-MAX_BLOCKS);
  }

  /** Kabuktan gelen bir OSC 133 olayı. `col`: o andaki imleç sütunu (B için komut metninin başlangıcı). */
  onOsc(e: Osc133, col = 0): void {
    this.active = true;
    if (e.kind === 'A') {
      // Önceki Enter sezgisiyle açılmış ama hiç bitmemiş blok: boş Enter'dı, at
      if (this.running && !this.running.done && !this.running.out?.isDisposed && this.running.outHeur) this.blocks = this.blocks.filter((b) => b !== this.running);
      this.running = null;
      this.cur = { prompt: this.mk(0) };
      if (this.cur.prompt) { this.prompts.push(this.cur.prompt); if (this.prompts.length > 2 * MAX_BLOCKS) this.prompts = this.prompts.slice(-MAX_BLOCKS); }
    } else if (e.kind === 'B') {
      const b = (this.cur ??= {});
      b.cmd = this.mk(0); b.cmdCol = Math.max(0, Math.floor(col));
    } else if (e.kind === 'C') {
      this.nativeC = true;
      const r = this.running;
      if (r && !r.done && r.outHeur) { r.out = this.mk(0); r.outHeur = false; } // Enter sezgisiyle açılan bloğu gerçek C ile düzelt
      else {
        const b = this.cur ?? {};
        b.out = this.mk(0);
        this.commit(b);
      }
    } else if (e.kind === 'D' && this.running && !this.running.done) {
      this.running.exit = 'code' in e ? e.code : null; this.running.done = true;
      this.running = null;
    } else return; // komut çalışmıyorken gelen D (ilk istem, boş Enter) yok sayılır
    this.prune();
    this.onChange?.();
  }

  private commit(b: ShellBlock) { this.blocks.push(b); this.running = b; this.cur = null; }

  /**
   * Kullanıcı Enter'a bastı (imleç komutun son satırında). Kabuk C göndermiyorsa (PowerShell) çıktının başlangıcı buradan bulunur;
   * C gönderen kabuklarda (bash/zsh) bu çağrı yalnız ilk komuttan önce geçici blok açar, C gelince düzeltilir.
   */
  onEnter(): void {
    if (!this.active || !this.cur?.cmd || this.cur.out) return;
    if (this.nativeC) return; // C gelecek: boş Enter'da sahte blok açma
    const b = this.cur;
    b.out = this.mk(0); b.outHeur = true;
    this.commit(b);
    this.onChange?.();
  }

  /** Açık istemin (komut bekleyen) satırı: son bloğun çıktısı buraya kadardır. */
  openPromptRow(): number | undefined {
    const p = this.cur?.prompt;
    return p && !p.isDisposed ? p.line : undefined;
  }

  /** Tampondan düşmemiş tüm istem başlangıçlarının satırları (artan): boş Enter / Ctrl+C sonrası istemler de bir önceki bloğun çıktısını bitirir. */
  promptRows(): number[] {
    return this.prompts.filter((p) => !p.isDisposed && p.line >= 0).map((p) => p.line).sort((a, b) => a - b);
  }

  /** Tampondan düşmemiş blokların sade görünümü (eskiden yeniye). */
  marks(): ShellMark[] {
    const out: ShellMark[] = [];
    for (const b of this.blocks) {
      const c = b.cmd ?? b.prompt;
      if (!c || c.isDisposed || c.line < 0) continue;
      const o = b.out && !b.out.isDisposed && b.out.line >= 0 ? b.out.line + (b.outHeur ? 1 : 0) : undefined;
      out.push({ prompt: b.prompt && !b.prompt.isDisposed && b.prompt.line >= 0 ? b.prompt.line : undefined, row: c.line, col: b.cmdCol, out: o, exit: b.exit, done: !!b.done });
    }
    return out;
  }

  /** Son biten komut başarısızsa (çıkış kodu 0 değil) kodu; değilse null. */
  lastFailedExit(): number | null {
    const m = this.marks().filter((x) => x.done);
    const last = m[m.length - 1];
    return last && typeof last.exit === 'number' && last.exit !== 0 ? last.exit : null;
  }

  /** Henüz görüntülenmemiş başarısız blok işaretçileri için: çıkış kodu ≠ 0 ve bitmiş blokların komut işaretçisi. */
  failedMarkers(): { marker: MarkLike; exit: number }[] {
    return this.blocks.filter((b) => b.done && typeof b.exit === 'number' && b.exit !== 0 && b.cmd && !b.cmd.isDisposed).map((b) => ({ marker: b.cmd as MarkLike, exit: b.exit as number }));
  }
}

// ---- Enter-tabanlı yedek sezgiler (kabuk entegrasyonu kapalıyken) ----
/** İstem satırı gibi biten metin (`>`, `$`, `#`, `%`, `❯`, `»`): komutsuz boş istem. */
export const PROMPT_END = /[>$#%❯»]\s*$/;

export type InputKind = 'enter' | 'interrupt' | 'clear' | 'text' | 'recall' | 'nav';

/** Terminale yazılan veri parçasını sınıflar. Yapıştırma ("a\rb" gibi) metindir; yalnız tek '\r' Enter'dır. */
export function classifyInput(d: string): InputKind {
  if (d === '\r' || d === '\n') return 'enter';
  if (d === '\x03') return 'interrupt';
  if (d === '\x15' || d === '\x0b') return 'clear'; // Ctrl+U / Ctrl+K: satırı temizler
  if (/^\x1b\[(?:1;\d)?[CDHF]$/.test(d) || d === '\x1bOC' || d === '\x1bOD' || d === '\x1bOH' || d === '\x1bOF' || d === '\x01' || d === '\x05') return 'nav'; // sol/sağ/baş/son
  if (d.startsWith('\x1b[200~')) return 'text'; // parantezli yapıştırma
  if (/^\x1b/.test(d) || d === '\t' || d === '\x12' || d === '\x10' || d === '\x0e') return 'recall'; // ↑/↓, Tab, Ctrl+R/P/N: satırda komut belirebilir
  return /[^\x00-\x1f\x7f]/.test(d) ? 'text' : 'nav';
}

/**
 * Enter'da blok işaretçisi konulmalı mı? `typed`: son Enter/Ctrl+C'den beri yazı/geri çağırma oldu.
 * Hiçbir şey yazılmadıysa ve imleç satırı boş bir istem gibiyse (Ctrl+C sonrası ya da boş Enter) blok açılmaz.
 */
export const shouldMarkEnter = (typed: boolean, cursorLineText: string): boolean => typed || !PROMPT_END.test(cursorLineText);

const CONTINUATION = /^(?:>>|>|\.\.\.|More\?)\s/;
const MAX_CONT = 100;

/**
 * Çok satırlı (yapıştırılan ya da devam isteminli) komutun ilk satırı: imleç satırından yukarı, devam istemiyle (`>> `, `> `, `... `) başlayan satırlar boyunca çıkılır.
 * `isMarked(y)`: bu satır önceki bir komutun işaretçisi mi (orada durulur: önceki komutun çıktısına taşmasın). Dönen: ilk satırın tampon sırası.
 */
export function commandStartRow(textAt: (y: number) => string | undefined, cursorRow: number, isMarked: (y: number) => boolean = () => false): number {
  let y = cursorRow, n = 0;
  while (y > 0 && n < MAX_CONT && CONTINUATION.test(textAt(y) ?? '') && !isMarked(y - 1)) { y--; n++; }
  return y;
}

// ---- Tracker işaretlerinden blok çıktısı ----
export interface MarkBlock { first: number; out: number; end: number; exit: number | null | undefined; done: boolean; cmdCol: number }

/** İşaretlerden mantıksal satır aralıkları: first = komut satırı, out = çıktının ilk satırı, end = (dışlayan) çıktıdan sonraki ilk istem (`promptRows`) ya da sonraki komut. */
export function markBlocks(lines: readonly LogicalLine[], marks: readonly ShellMark[], promptRows?: readonly number[]): MarkBlock[] {
  if (!lines.length) return [];
  const li = (r: number) => logicalIndexOfRow(lines, r);
  const sorted = [...marks].sort((a, b) => a.row - b.row);
  const prompts = promptRows ? [...new Set(promptRows.map(li))].sort((a, b) => a - b) : null; // mantıksal satır sırası
  return sorted.map((m, i) => {
    const first = li(m.row);
    const out = m.out !== undefined ? Math.max(first + 1, li(m.out)) : first + 1;
    const next = sorted[i + 1];
    // Entegrasyonda çıktı, çıktı başladıktan sonraki İLK istemde biter (komut çalıştırılmayan boş istemler dahil); yedek sezgide sonraki komut satırında
    const end = prompts ? (prompts.find((p) => p >= out) ?? lines.length) : next ? li(next.prompt ?? next.row) : lines.length;
    return { first, out, end: Math.max(out, end), exit: m.exit, done: m.done, cmdCol: m.col ?? 0 };
  });
}

/** Blokta yazılan komut (istem metni olmadan; çok satırlı komutta devam satırları da). */
export function markBlockCommand(lines: readonly LogicalLine[], b: MarkBlock): string {
  const rows = lines.slice(b.first, b.out).map((l, i) => l.text.slice(i === 0 ? b.cmdCol : 0).replace(/\s+$/, ''));
  return rows.join('\n').trim();
}

/** Bloğun düz metni: sondaki boş satırlar ve boşluklar atılır. `withCommand`: komut satırı(ları) da başa eklenir (istem metni olmadan). */
export function markBlockText(lines: readonly LogicalLine[], b: MarkBlock, opt: { withCommand?: boolean } = {}): string {
  const trim = (s: string) => s.replace(/\s+$/, '');
  const body = lines.slice(b.out, b.end).map((l) => trim(l.text));
  while (body.length && body[body.length - 1] === '') body.pop();
  if (!opt.withCommand) return body.join('\n');
  const cmd = lines.slice(b.first, b.out).map((l, i) => trim(i === 0 ? l.text.slice(b.cmdCol) : l.text));
  return [...cmd, ...body].join('\n');
}

/**
 * Bloğun çıktı aralığının sonunu (dışlayan) temizler: sondaki boş satırlar atılır. Kabuk entegrasyonu yokken ayrıca
 * (a) imleç satırı istem gibi bitiyorsa (`cursorRow`, yalnız son blok) ve (b) sonraki komut satırının başı olan boş istem satırları (`nextCommand`: boş Enter / Ctrl+C sonrası istemler) atılır.
 */
export function trimBlockTail(lines: readonly LogicalLine[], from: number, to: number, o: { cursorRow?: number; nextCommand?: string } = {}): number {
  let end = Math.min(to, lines.length);
  const blank = () => end > from && lines[end - 1].text.trim() === '';
  while (blank()) end--;
  while (end > from) {
    const l = lines[end - 1], tx = l.text.replace(/\s+$/, '');
    const cursorPrompt = o.cursorRow !== undefined && l.rows.includes(o.cursorRow) && tx.length <= 200 && PROMPT_END.test(tx);
    const barePrompt = o.nextCommand !== undefined && tx.length > 0 && PROMPT_END.test(tx) && o.nextCommand.startsWith(tx);
    if (!cursorPrompt && !barePrompt) break;
    end--;
    while (blank()) end--;
  }
  return end;
}

/** Bloğu seçer: 'last' son komut, 'view' görünümün üstündeki ya da öncesindeki en yakın komut. Yoksa null. */
export function pickMarkBlock(blocks: readonly MarkBlock[], lines: readonly LogicalLine[], which: 'last' | 'view', viewportY = 0): MarkBlock | null {
  if (!blocks.length) return null;
  if (which === 'last') return blocks[blocks.length - 1];
  const at = logicalIndexOfRow(lines, viewportY);
  let pick: MarkBlock | null = null;
  for (const b of blocks) if (b.first <= at) pick = b;
  return pick;
}
