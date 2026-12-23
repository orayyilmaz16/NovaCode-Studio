// Yer imleri (Ctrl+Alt+K): dosya başına satır numaraları, yalnız bu cihazda (localStorage) saklanır; dışarı gönderilmez.
// Saf mantık burada (sınır, gezinme, temizlik); Monaco bağlantısı EditorArea'da ince bir katmandır.
// KVKK: veri = dosya yolu + satır numarası (kod içeriği yok); amaç = kullanıcının kendi gezinmesi; saklama = cihazda, Ayarlar'dan temizlenebilir.

const KEY = 'nova.bookmarks';
export const MAX_FILES = 200;
export const MAX_PER_FILE = 50;

export type BookmarkMap = Record<string, number[]>;

export function loadBookmarks(): BookmarkMap {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as unknown;
    if (!raw || typeof raw !== 'object') return {};
    const out: BookmarkMap = {};
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (!Array.isArray(v)) continue;
      const lines = normalizeLines(v.filter((n): n is number => typeof n === 'number'));
      if (lines.length) out[k] = lines;
    }
    return out;
  } catch {
    return {};
  }
}

export function saveBookmarks(map: BookmarkMap): void {
  try {
    const keys = Object.keys(map).filter((k) => map[k].length);
    const trimmed: BookmarkMap = {};
    for (const k of keys.slice(-MAX_FILES)) trimmed[k] = normalizeLines(map[k]);
    localStorage.setItem(KEY, JSON.stringify(trimmed));
  } catch {
    /* depolama dolu ya da kapalı */
  }
}

/** Tamsayı, ≥ 1, tekrarsız, artan sırada, dosya başına en çok MAX_PER_FILE. */
export function normalizeLines(lines: number[]): number[] {
  return [...new Set(lines.filter((n) => Number.isFinite(n) && n >= 1).map((n) => Math.floor(n)))].sort((a, b) => a - b).slice(0, MAX_PER_FILE);
}

/** Satırda yer imi varsa kaldırır, yoksa ekler. */
export function toggleLine(lines: number[], line: number): number[] {
  return lines.includes(line) ? lines.filter((l) => l !== line) : normalizeLines([...lines, line]);
}

/** Verilen satırdan sonraki (dir=1) ya da önceki (dir=-1) yer imi; sona/başa gelince başa/sona sarar. Yer imi yoksa null. */
export function stepLine(lines: number[], from: number, dir: 1 | -1): number | null {
  if (!lines.length) return null;
  const sorted = [...lines].sort((a, b) => a - b);
  if (dir === 1) return sorted.find((l) => l > from) ?? sorted[0];
  return [...sorted].reverse().find((l) => l < from) ?? sorted[sorted.length - 1];
}

export function clearBookmarks(): void {
  try { localStorage.removeItem(KEY); } catch { /* yok say */ }
}
