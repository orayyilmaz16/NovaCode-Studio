// Toplu yeniden adlandırma planı (saf): desen belirteçleri {ad} (uzantısız ad), {ext} (noktalı uzantı), {n} / {n:3} (sayaç, 3 haneli sıfır dolgulu).
// Çakışma ve geçersiz ad denetimi burada yapılır; uygulama gezgin tarafında tek tek `renameItem` ile (ana süreç yolu yine doğrular).
// KVKK: yalnız dosya adları bellekte işlenir, hiçbir yere gönderilmez/saklanmaz.

export const MAX_BULK = 200;
const BAD_CHARS = /[\\/:*?"<>|\u0000-\u001f]/;
const RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i; // Windows ayrılmış adları

export interface BulkRow { from: string; to: string; error?: 'empty' | 'invalid' | 'duplicate' | 'exists' | 'same' }

export function splitName(name: string): { stem: string; ext: string } {
  const i = name.lastIndexOf('.');
  return i > 0 ? { stem: name.slice(0, i), ext: name.slice(i) } : { stem: name, ext: '' };
}

export function applyPattern(pattern: string, name: string, index: number): string {
  const { stem, ext } = splitName(name);
  return pattern
    .replace(/\{ad\}/g, stem)
    .replace(/\{ext\}/g, ext)
    .replace(/\{n(?::(\d{1,2}))?\}/g, (_m, pad) => String(index + 1).padStart(pad ? Math.min(Number(pad), 10) : 0, '0'));
}

/** names: seçilen öğelerin adları (sıralı); siblings: aynı klasördeki TÜM adlar (seçilenler dahil). */
export function planBulkRename(names: string[], pattern: string, siblings: string[]): BulkRow[] {
  const selected = new Set(names.map((n) => n.toLowerCase()));
  const others = new Set(siblings.map((n) => n.toLowerCase()).filter((n) => !selected.has(n)));
  const seen = new Map<string, number>();
  const rows: BulkRow[] = names.slice(0, MAX_BULK).map((from, i) => {
    const to = applyPattern(pattern, from, i);
    const row: BulkRow = { from, to };
    if (!to.trim()) row.error = 'empty';
    else if (to === from) row.error = 'same';
    else if (BAD_CHARS.test(to) || to === '.' || to === '..' || /[. ]$/.test(to) || /^\s/.test(to) || RESERVED.test(to) || to.length > 200) row.error = 'invalid';
    else if (others.has(to.toLowerCase())) row.error = 'exists';
    return row;
  });
  rows.forEach((r) => { const k = r.to.toLowerCase(); seen.set(k, (seen.get(k) ?? 0) + 1); });
  for (const r of rows) if (!r.error && (seen.get(r.to.toLowerCase()) ?? 0) > 1) r.error = 'duplicate';
  return rows;
}

/** Uygulanabilir mi: en az bir gerçek değişiklik var ve ('same' dışında) hata yok. */
export function bulkReady(rows: BulkRow[]): boolean {
  return rows.some((r) => !r.error) && rows.every((r) => !r.error || r.error === 'same');
}
