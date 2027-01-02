// Markdown yardımcıları (GR5): içindekiler üretme ve tablo hizalama. Saf işlevler; ağ/dosya yok, yalnız verilen metni dönüştürür.
export const MAX_MD_CHARS = 1_000_000;

/** GitHub biçimli bağlantı kimliği: küçük harf, noktalama atılır, boşluk → tire (Unicode harf/rakam korunur). */
export function slugify(title: string): string {
  return title.trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');
}

/** Başlıklardan madde imli içindekiler. Kod çitleri içindeki `#` satırları atlanır; aynı başlık için -1, -2 eki. */
export function buildToc(md: string, maxLevel = 4): string {
  if (typeof md !== 'string' || md.length > MAX_MD_CHARS) return '';
  const seen = new Map<string, number>();
  const items: { level: number; text: string; slug: string }[] = [];
  let fence: string | null = null;
  for (const line of md.split(/\r?\n/)) {
    const f = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    if (f) { if (!fence) fence = f[1][0]; else if (f[1][0] === fence) fence = null; continue; }
    if (fence) continue;
    const m = /^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m || m[1].length > maxLevel) continue;
    const text = m[2].replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*_]/g, '').trim();
    if (!text) continue;
    const base = slugify(text);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    items.push({ level: m[1].length, text, slug: n ? `${base}-${n}` : base });
  }
  if (!items.length) return '';
  const top = Math.min(...items.map((i) => i.level));
  return items.map((i) => `${'  '.repeat(i.level - top)}- [${i.text}](#${i.slug})`).join('\n');
}

const cells = (line: string): string[] => {
  const s = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const out: string[] = []; let cur = '';
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\' && s[i + 1] === '|') { cur += '\\|'; i++; } else if (s[i] === '|') { out.push(cur.trim()); cur = ''; } else cur += s[i];
  }
  out.push(cur.trim());
  return out;
};
const isSep = (c: string[]) => c.length > 0 && c.every((x) => /^:?-{1,}:?$/.test(x));

/** Seçili GFM tablosunu sütun genişliklerine göre hizalar; tablo değilse null. Hizalama işaretleri (:--, :-:, --:) korunur. */
export function formatTable(text: string): string | null {
  if (typeof text !== 'string' || !text.trim() || text.length > MAX_MD_CHARS) return null;
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2 || !lines.every((l) => l.includes('|'))) return null;
  const rows = lines.map(cells);
  if (!isSep(rows[1])) return null;
  const n = Math.max(...rows.map((r) => r.length));
  const pad = (r: string[]) => Array.from({ length: n }, (_, i) => r[i] ?? '');
  const body = [rows[0], ...rows.slice(2)].map(pad);
  const sepCells = pad(rows[1]);
  const w = Array.from({ length: n }, (_, i) => Math.max(3, ...body.map((r) => [...r[i]].length)));
  const fill = (s: string, i: number) => s + ' '.repeat(w[i] - [...s].length);
  const sep = sepCells.map((c, i) => { const l = c.startsWith(':'); const r = c.endsWith(':') && c.length > 1; return (l ? ':' : '-') + '-'.repeat(w[i] - 2) + (r ? ':' : '-'); });
  return [body[0], ...[sep], ...body.slice(1)].map((r, k) => '| ' + (k === 1 ? r : r.map(fill)).join(' | ') + ' |').join('\n');
}
