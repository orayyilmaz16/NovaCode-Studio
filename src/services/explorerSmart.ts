// Gezgin akıllı algoritmaları (tamamen yerel: veri cihazdan çıkmaz, yalnız dosya yolları ve zamanlar).
// 1) fuzzyMatch: bulanık (sıralı alt dizi) eşleşme + puan + vurgu aralıkları
// 2) frecency geçmişi: sık + yakın açılan dosyalar (yarı ömürlü), birlikte açılma
// 3) suggest: geçmiş + Git değişiklikleri + etkin dosyanın komşuları -> "Önerilen" listesi

export interface FuzzyResult {
  score: number;
  /** Eşleşen karakter indeksleri (vurgu için, artan sırada). */
  ranges: number[];
}

const isBoundary = (s: string, i: number) => {
  if (i === 0) return true;
  const p = s[i - 1];
  const c = s[i];
  return p === '/' || p === '\\' || p === '.' || p === '-' || p === '_' || p === ' ' || (p === p.toLowerCase() && p !== p.toUpperCase() && c !== c.toLowerCase());
};

/**
 * Sorgunun karakterleri metinde sırayla geçiyorsa puan döner, yoksa null. Büyük/küçük harf duyarsız.
 * Bonus: ardışık eşleşme, sözcük/camelCase başı, metin başı, düz alt dize; ceza: aradaki boşluk, uzun metin.
 * En iyi hizalamayı bulmak için küçük bir DP kullanır (metin ≤ 256 karakter ile sınırlı).
 */
export function fuzzyMatch(query: string, text: string): FuzzyResult | null {
  const q = query.trim().toLowerCase();
  if (!q) return { score: 0, ranges: [] };
  if (q.length > text.length) return null;
  const s = text.length > 256 ? text.slice(text.length - 256) : text;
  const offset = text.length - s.length;
  const low = s.toLowerCase();

  // Hızlı yol: düz alt dize en iyi sonuçtur
  const at = low.indexOf(q);
  if (at >= 0) {
    const ranges = Array.from({ length: q.length }, (_, k) => at + k + offset);
    const score = 100 + q.length * 8 + (at === 0 ? 40 : isBoundary(s, at) ? 25 : 0) - Math.min(30, s.length / 8);
    return { score, ranges };
  }

  const n = q.length;
  const m = low.length;
  const NEG = -1e9;
  // dp[i][j]: q[0..i] eşleşti, q[i] ↔ low[j] ile biten en iyi puan
  const dp: number[][] = Array.from({ length: n }, () => new Array<number>(m).fill(NEG));
  const from: number[][] = Array.from({ length: n }, () => new Array<number>(m).fill(-1));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      if (low[j] === q[i]) {
        const base = 10 + (isBoundary(s, j) ? 12 : 0) + (j === 0 ? 8 : 0);
        if (i === 0) {
          dp[i][j] = base - j * 0.6;
        } else {
          let best = NEG;
          let bj = -1;
          // ardışık
          if (j > 0 && dp[i - 1][j - 1] > NEG / 2) {
            best = dp[i - 1][j - 1] + base + 14;
            bj = j - 1;
          }
          // boşluklu: önceki herhangi k < j-1
          for (let k = 0; k < j - 1; k++) {
            if (dp[i - 1][k] <= NEG / 2) continue;
            const v = dp[i - 1][k] + base - (j - k - 1) * 1.2;
            if (v > best) {
              best = v;
              bj = k;
            }
          }
          if (bj >= 0) {
            dp[i][j] = best;
            from[i][j] = bj;
          }
        }
      }
    }
  }
  let end = -1;
  let top = NEG;
  for (let j = 0; j < m; j++) if (dp[n - 1][j] > top) { top = dp[n - 1][j]; end = j; }
  if (end < 0 || top <= NEG / 2) return null;
  const ranges: number[] = new Array(n);
  let j = end;
  for (let i = n - 1; i >= 0; i--) {
    ranges[i] = j + offset;
    j = from[i][j];
  }
  return { score: Math.max(1, top - Math.min(30, s.length / 8)), ranges };
}

/** Düz alt dize eşleşmesini kısa yoldan sınar (ağaç süzmede hızlı ön eleme). */
export const fuzzyTest = (query: string, text: string) => fuzzyMatch(query, text) !== null;

// ---------------------------------------------------------------- Frecency geçmişi

export interface OpenEntry {
  /** Açılma zamanları (ms), en yeni sonda; en çok MAX_STAMPS. */
  t: number[];
}
export interface OpenHistory {
  files: Record<string, OpenEntry>;
  /** a -> { b: birlikte açılma sayısı } (aynı oturum penceresinde ardışık açılanlar). */
  co: Record<string, Record<string, number>>;
  /** Son açılan dosya ve zamanı (birlikte açılma penceresi için). */
  last?: { p: string; t: number };
}

export const HALF_LIFE_MS = 3 * 24 * 3600 * 1000;
const MAX_STAMPS = 12;
const CO_WINDOW_MS = 20 * 60 * 1000;
const MAX_FILES = 400;
const MAX_CO_PER_FILE = 8;

export const emptyHistory = (): OpenHistory => ({ files: {}, co: {} });
const key = (p: string) => p.split('\\').join('/').toLowerCase();

/** Dosya açılışını kaydeder (saf: yeni nesne döner). Aynı dosya art arda ise yinelenmez. */
export function recordOpen(h: OpenHistory, path: string, now: number): OpenHistory {
  const k = key(path);
  if (!k) return h;
  if (h.last && h.last.p === k && now - h.last.t < 5000) return h;
  const files = { ...h.files };
  const prev = files[k]?.t ?? [];
  files[k] = { t: [...prev, now].slice(-MAX_STAMPS) };
  const co = { ...h.co };
  if (h.last && h.last.p !== k && now - h.last.t <= CO_WINDOW_MS) {
    for (const [a, b] of [[h.last.p, k], [k, h.last.p]] as const) {
      const row = { ...(co[a] ?? {}) };
      row[b] = (row[b] ?? 0) + 1;
      const entries = Object.entries(row).sort((x, y) => y[1] - x[1]).slice(0, MAX_CO_PER_FILE);
      co[a] = Object.fromEntries(entries);
    }
  }
  // Boyut sınırı: en az "frecency" skorlu dosyaları at
  const keys = Object.keys(files);
  if (keys.length > MAX_FILES) {
    keys.sort((a, b) => frecency(files[a], now) - frecency(files[b], now));
    for (const drop of keys.slice(0, keys.length - MAX_FILES)) {
      delete files[drop];
      delete co[drop];
    }
  }
  return { files, co, last: { p: k, t: now } };
}

/** Üstel azalan ziyaret toplamı: her açılış 1 puan, yarı ömür 3 gün. */
export function frecency(e: OpenEntry | undefined, now: number): number {
  if (!e) return 0;
  let s = 0;
  for (const t of e.t) s += Math.pow(0.5, Math.max(0, now - t) / HALF_LIFE_MS);
  return s;
}

/** Depolamadan okunan veriyi güvenle temizler (bozuk/yabancı veri yok sayılır). */
export function sanitizeHistory(raw: unknown): OpenHistory {
  const out = emptyHistory();
  if (!raw || typeof raw !== 'object') return out;
  const r = raw as Partial<OpenHistory>;
  if (r.files && typeof r.files === 'object') {
    for (const [k, v] of Object.entries(r.files).slice(0, MAX_FILES)) {
      if (v && Array.isArray((v as OpenEntry).t)) {
        const t = (v as OpenEntry).t.filter((x) => typeof x === 'number' && Number.isFinite(x)).slice(-MAX_STAMPS);
        if (t.length) out.files[k] = { t };
      }
    }
  }
  if (r.co && typeof r.co === 'object') {
    for (const [a, row] of Object.entries(r.co)) {
      if (!out.files[a] || !row || typeof row !== 'object') continue;
      const clean: Record<string, number> = {};
      for (const [b, n] of Object.entries(row as Record<string, number>)) if (out.files[b] && typeof n === 'number' && n > 0) clean[b] = Math.min(n, 1000);
      out.co[a] = clean;
    }
  }
  return out;
}

// ---------------------------------------------------------------- Öneri motoru

export type SuggestReason = 'frequent' | 'changed' | 'together' | 'nearby';
export interface Suggestion {
  /** Dosyanın gerçek yolu (ağaçtaki biçim). */
  path: string;
  reason: SuggestReason;
  score: number;
}
export interface SuggestInput {
  history: OpenHistory;
  /** Çalışma alanındaki tüm dosyaların yolları (yalnız bunlar önerilir; silinenler elenir). */
  allPaths: string[];
  /** Git durum haritası: normalleştirilmiş yol -> M/A/U/D/R/dir. */
  gitDecor?: Record<string, string>;
  activePath?: string | null;
  /** Zaten açık sekmelerin yolları (önerilmez). */
  openPaths?: string[];
  now: number;
  limit?: number;
}

/**
 * Puan = frecency (0..) + Git değişikliği (2.5, silinmiş hariç) + birlikte açılma (etkin dosya ile, en çok 3) + komşuluk (aynı klasör, 0.6).
 * Etkin ve zaten açık dosyalar önerilmez. Sebep: en yüksek katkıyı veren bileşen.
 */
export function suggest(inp: SuggestInput): Suggestion[] {
  const { history, allPaths, gitDecor, activePath, openPaths = [], now } = inp;
  const limit = inp.limit ?? 5;
  const skip = new Set(openPaths.map(key));
  if (activePath) skip.add(key(activePath));
  const activeKey = activePath ? key(activePath) : '';
  const activeDir = activeKey.includes('/') ? activeKey.slice(0, activeKey.lastIndexOf('/')) : '';
  const coRow = (activeKey && history.co[activeKey]) || {};
  const out: Suggestion[] = [];
  for (const p of allPaths) {
    const k = key(p);
    if (skip.has(k)) continue;
    const fr = Math.min(4, frecency(history.files[k], now));
    const st = gitDecor?.[k];
    const git = st && st !== 'D' && st !== 'dir' ? 2.5 : 0;
    const co = Math.min(3, (coRow[k] ?? 0) * 0.75);
    const near = activeDir && history.files[k] && k.slice(0, k.lastIndexOf('/')) === activeDir ? 0.6 : 0;
    const score = fr + git + co + near;
    if (score < 0.5) continue;
    const parts: [SuggestReason, number][] = [['frequent', fr], ['changed', git], ['together', co], ['nearby', near]];
    parts.sort((a, b) => b[1] - a[1]);
    out.push({ path: p, reason: parts[0][0], score });
  }
  out.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path));
  return out.slice(0, limit);
}

// ---------------------------------------------------------------- Kalıcılık (yerel, çalışma alanı başına)

const STORE_KEY = 'nova.explorer.history.v1';
type Store = Record<string, OpenHistory>;

export function loadHistory(root: string | null | undefined, storage: Pick<Storage, 'getItem'> | undefined = typeof localStorage === 'undefined' ? undefined : localStorage): OpenHistory {
  if (!root || !storage) return emptyHistory();
  try {
    const all = JSON.parse(storage.getItem(STORE_KEY) || '{}') as Store;
    return sanitizeHistory(all[key(root)]);
  } catch {
    return emptyHistory();
  }
}

export function saveHistory(root: string | null | undefined, h: OpenHistory, storage: Pick<Storage, 'getItem' | 'setItem'> | undefined = typeof localStorage === 'undefined' ? undefined : localStorage) {
  if (!root || !storage) return;
  try {
    const all = JSON.parse(storage.getItem(STORE_KEY) || '{}') as Store;
    all[key(root)] = h;
    // En çok 20 çalışma alanı sakla
    const roots = Object.keys(all);
    if (roots.length > 20) delete all[roots[0]];
    storage.setItem(STORE_KEY, JSON.stringify(all));
  } catch {
    /* kota/özel mod: sessizce geç */
  }
}
