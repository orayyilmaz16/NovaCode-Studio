// Fark editörü kenar çubuğundan satır seçimi: saf eşleme ve seçim mantığı (Monaco'ya dokunmaz; birim testlenir).
// Bloklar `git diff -U0` numaralamasındadır: eklenen satır n → değişen taraf satırı (newStart + n), kaldırılan satır n → özgün taraf satırı (oldStart + n).
// Seçim anahtarı "<blok>:<r|a>:<n>"; ana sürece yalnız (blok, satır numaraları) gider (git:applyLines), yama orada üretilir.
export interface PickHunk { oldStart: number; oldLines: number; newStart: number; newLines: number; added: number; removed: number }
export interface PickTarget { h: number; kind: 'r' | 'a'; n: number; line: number; key: string }
export interface PickMap {
  /** Değişen (sağ) taraf satır numarası → eklenen satır. */
  added: Map<number, PickTarget>;
  /** Özgün (sol) taraf satır numarası → kaldırılan satır. */
  removed: Map<number, PickTarget>;
  /** Dosya sırası: blok blok, önce kaldırılan sonra eklenen (aralık seçimi bu sıraya göre). */
  order: PickTarget[];
}

export const MAX_PICK = 20000; // git-lines.cjs MAX_SELECTED_LINES ile aynı

export function buildPickMap(hunks: PickHunk[]): PickMap {
  const added = new Map<number, PickTarget>();
  const removed = new Map<number, PickTarget>();
  const order: PickTarget[] = [];
  hunks.forEach((h, i) => {
    for (let n = 0; n < h.removed; n++) {
      const t: PickTarget = { h: i, kind: 'r', n, line: h.oldStart + n, key: `${i}:r:${n}` };
      removed.set(t.line, t);
      order.push(t);
    }
    for (let n = 0; n < h.added; n++) {
      const t: PickTarget = { h: i, kind: 'a', n, line: h.newStart + n, key: `${i}:a:${n}` };
      added.set(t.line, t);
      order.push(t);
    }
  });
  return { added, removed, order };
}

/** İmlecin/tıklamanın satırı → seçilebilir hedef (yoksa undefined). side: 'modified' = sağ/değişen, 'original' = sol. */
export function targetAt(map: PickMap, side: 'modified' | 'original', line: number): PickTarget | undefined {
  return (side === 'modified' ? map.added : map.removed).get(line);
}

/** Tek satırı aç/kapat. Üst sınır aşılırsa değişmez. */
export function toggleKey(picked: ReadonlySet<string>, key: string): Set<string> {
  const next = new Set(picked);
  if (next.has(key)) next.delete(key);
  else if (next.size < MAX_PICK) next.add(key);
  return next;
}

/** Çapa ile hedef arasındaki tüm satırları (dahil) ekler; çapa yoksa yalnız hedefi. Dönüş: yeni küme ve eklenen satır sayısı. */
export function addRange(picked: ReadonlySet<string>, order: PickTarget[], anchorKey: string | null, toKey: string): { picked: Set<string>; added: number } {
  const to = order.findIndex((t) => t.key === toKey);
  if (to < 0) return { picked: new Set(picked), added: 0 };
  const from = anchorKey ? order.findIndex((t) => t.key === anchorKey) : -1;
  const [a, b] = from < 0 ? [to, to] : [Math.min(from, to), Math.max(from, to)];
  const next = new Set(picked);
  let added = 0;
  for (let i = a; i <= b; i++) {
    if (next.size >= MAX_PICK) break;
    if (!next.has(order[i].key)) { next.add(order[i].key); added++; }
  }
  return { picked: next, added };
}

/** Seçim → git:applyLines `selection` (blok başına, sıralı, yinelenmeyen satır numaraları). Geçersiz anahtarlar yok sayılır. */
export function toSelection(picked: Iterable<string>): Array<{ h: number; r: number[]; a: number[] }> {
  const by = new Map<number, { r: number[]; a: number[] }>();
  for (const k of picked) {
    const m = /^(\d+):([ra]):(\d+)$/.exec(k);
    if (!m) continue;
    const h = Number(m[1]);
    const e = by.get(h) ?? { r: [], a: [] };
    e[m[2] as 'r' | 'a'].push(Number(m[3]));
    by.set(h, e);
  }
  return [...by.entries()].sort((x, y) => x[0] - y[0]).map(([h, e]) => ({ h, r: e.r.sort((x, y) => x - y), a: e.a.sort((x, y) => x - y) }));
}

/** Blok listesi (damga) değişince geçerli kalan anahtarlar: artık var olmayan blok/satır düşer. */
export function pruneKeys(picked: ReadonlySet<string>, hunks: PickHunk[]): Set<string> {
  const out = new Set<string>();
  for (const k of picked) {
    const m = /^(\d+):([ra]):(\d+)$/.exec(k);
    if (!m) continue;
    const h = hunks[Number(m[1])];
    if (h && Number(m[3]) < (m[2] === 'r' ? h.removed : h.added)) out.add(k);
  }
  return out;
}
