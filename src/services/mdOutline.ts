// Markdown önizlemesi: içindekiler (başlık listesi) ve editör-önizleme eşzamanlı kaydırma için saf mantık.
// Başlık tespiti Markdown.tsx çiziciyle aynı kuralı izler (kod çiti dışında `#{1,6} `); her başlığa çizilme sırasıyla `index` verilir
// (çizici `data-md-h="<index>"` yazar). Her blok `data-md-line` (1 tabanlı kaynak satırı) taşır. Veri yalnız kullanıcının dosyasıdır; ağa gitmez.
// Test: scripts/tests/md-outline.test.cjs.

export interface MdHeading { index: number; level: number; text: string; line: number }

/** Satır içi işaretleri atar: `kod`, **kalın**, *italik*, [metin](url) → metin, görsel → alt metin. */
export function plainHeading(raw: string): string {
  return raw
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(?<![\w*])\*([^*\s][^*]*)\*(?![\w*])/g, '$1')
    .replace(/\s+#+\s*$/, '') // kapanış #'leri
    .trim();
}

/** Kaynaktaki başlıkları sırayla verir; kod çitinin içindekiler sayılmaz. */
export function extractHeadings(source: string): MdHeading[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const out: MdHeading[] = [];
  let fenced = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^```/.test(line)) { fenced = !fenced; continue; }
    if (fenced || !/^#{1,6}\s/.test(line)) continue;
    const level = /^#+/.exec(line)![0].length;
    const text = plainHeading(line.replace(/^#+\s*/, ''));
    out.push({ index: out.length, level, text: text || '—', line: i + 1 });
  }
  return out;
}

/** İçindekiler girintisi: en üst düzey 0; atlama olsa da girinti en çok 3 kademe artar. */
export function outlineDepths(heads: readonly MdHeading[]): number[] {
  if (!heads.length) return [];
  const min = Math.min(...heads.map((h) => h.level));
  return heads.map((h) => Math.min(h.level - min, 3));
}

export interface ScrollMark { line: number; top: number }

/**
 * Editörde üstte görünen kaynak satırına karşılık gelen önizleme kaydırma konumu.
 * `marks`: önizlemedeki blokların (satır, üst konum) çiftleri, satıra göre artan. İki blok arasında doğrusal ara değer alınır;
 * ilk bloktan önceki satırlar 0'a, son bloktan sonrakiler son bloğa yuvarlanır.
 */
export function scrollTopForLine(marks: readonly ScrollMark[], line: number): number {
  if (!marks.length || !Number.isFinite(line)) return 0;
  if (line <= marks[0].line) return 0;
  const last = marks[marks.length - 1];
  if (line >= last.line) return last.top;
  let lo = 0;
  let hi = marks.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (marks[mid].line <= line) lo = mid; else hi = mid;
  }
  const a = marks[lo];
  const b = marks[hi];
  const span = b.line - a.line;
  return span <= 0 ? a.top : a.top + ((line - a.line) / span) * (b.top - a.top);
}

/**
 * Önizlemede üstte görünen konuma (kaydırma yüksekliği) karşılık gelen kaynak satırı: `scrollTopForLine`in tersi (kesirli satır döner).
 * `marks` satıra ve üst konuma göre artan olmalıdır. İlk bloktan önce ilk satıra, son bloktan sonra son satıra yuvarlanır.
 */
export function lineForScrollTop(marks: readonly ScrollMark[], top: number): number {
  if (!marks.length || !Number.isFinite(top)) return 1;
  if (top <= marks[0].top) return marks[0].line;
  const last = marks[marks.length - 1];
  if (top >= last.top) return last.line;
  let lo = 0;
  let hi = marks.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (marks[mid].top <= top) lo = mid; else hi = mid;
  }
  const a = marks[lo];
  const b = marks[hi];
  const span = b.top - a.top;
  return span <= 0 ? a.line : a.line + ((top - a.top) / span) * (b.line - a.line);
}

export type ScrollSide = 'editor' | 'preview';

/**
 * Çift yönlü kaydırma için döngü önleyici kaynak bayrağı: bir taraf programatik kaydırılınca (`mark`) o tarafın kısa süre içindeki
 * kaydırma olayları yankı sayılır (`isEcho`) ve karşı tarafa geri yansıtılmaz; kullanıcı kaydırması işaretsizdir, normal akar.
 */
export function createScrollGuard(windowMs = 160) {
  const until: Record<ScrollSide, number> = { editor: 0, preview: 0 };
  return {
    mark(side: ScrollSide, now: number) { until[side] = now + windowMs; },
    isEcho(side: ScrollSide, now: number) { return now < until[side]; },
  };
}
export const mdScrollGuard = createScrollGuard();

// Eşzamanlı kaydırma tercihi (yalnız bu cihaz, localStorage). Varsayılan açık.
const SYNC_KEY = 'nova.preview.mdSync';
export function readMdSync(): boolean {
  try { return typeof localStorage === 'undefined' || localStorage.getItem(SYNC_KEY) !== '0'; } catch { return true; }
}
export function writeMdSync(on: boolean): void {
  try { localStorage.setItem(SYNC_KEY, on ? '1' : '0'); } catch { /* depolama kapalı */ }
}
