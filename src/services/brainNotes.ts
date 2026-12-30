// Proje beyni gezgini (salt okunur) için saf yardımcılar: not dizini, wikilink çözümü, ön yazı ayıklama, süzgeç.
// Dosya sistemine dokunmaz; yollar yalnız çalışma klasöründen listelenen girdilerdir (kullanıcı girdisi yola dönüşmez).

export interface BrainNote { name: string; rel: string; path: string }
export interface BrainLink { target: string; label: string }

/** Bir klasör listesinden (görünen ad + göreli klasör) not dizini kurar; yalnız .md. `rel` = klasör/ad (uzantısız). */
export function buildIndex(entries: { dir: string; files: { name: string; path: string }[] }[]): BrainNote[] {
  const out: BrainNote[] = [];
  for (const e of entries) {
    for (const f of e.files) {
      if (!/\.md$/i.test(f.name)) continue;
      const name = f.name.replace(/\.md$/i, '');
      out.push({ name, rel: e.dir ? `${e.dir}/${name}` : name, path: f.path });
    }
  }
  return out.sort((a, b) => a.rel.localeCompare(b.rel));
}

/** Ön yazıyı (--- … ---) atar; gövdeyi döner. */
export function stripFrontmatter(text: string): string {
  const t = text.replace(/\r\n/g, '\n');
  if (!t.startsWith('---\n')) return t;
  const end = t.indexOf('\n---', 4);
  if (end < 0) return t;
  return t.slice(end + 4).replace(/^\n+/, '');
}

const WIKI = /(!?)\[\[([^\]\n]+)\]\]/g;

/** Metindeki [[hedef|etiket]] bağlantılarını (gömme ![[...]] hariç) sırayla, tekrarsız döner. */
export function parseWikilinks(text: string): BrainLink[] {
  const seen = new Set<string>();
  const out: BrainLink[] = [];
  for (const m of text.matchAll(WIKI)) {
    if (m[1] === '!') continue;
    const [rawTarget, rawLabel] = m[2].split('|');
    const target = rawTarget.split('#')[0].trim();
    if (!target || seen.has(target.toLowerCase())) continue;
    seen.add(target.toLowerCase());
    out.push({ target, label: (rawLabel ?? rawTarget).trim() });
  }
  return out;
}

/** Görüntü için: [[a|b]] → b, [[a]] → a, ![[x]] kaldırılır (Markdown bileşeni bu sözdizimini bilmez). */
export function wikiToText(text: string): string {
  return text.replace(WIKI, (_m, bang: string, inner: string) => (bang ? '' : (inner.split('|')[1] ?? inner.split('#')[0]).trim()));
}

/** Wikilink hedefini dizindeki nota çözer: yol nitelikliyse (`actions/audit`, `docs/brain/actions/audit`) sonek eşlemesi, değilse ad (büyük/küçük harf yok sayılır). */
export function resolveTarget(target: string, index: BrainNote[]): BrainNote | null {
  const t = target.replace(/\.md$/i, '').replace(/^\/+/, '').toLowerCase();
  if (!t) return null;
  if (t.includes('/')) {
    const key = t.replace(/^docs\/brain\//, '').replace(/^brain\//, '');
    return index.find((n) => n.rel.toLowerCase() === key || n.rel.toLowerCase().endsWith('/' + key)) ?? null;
  }
  return index.find((n) => n.name.toLowerCase() === t) ?? null;
}

/** Aranan metin ad ya da yolda geçer (kelimelerin hepsi); boş sorgu hepsini döner. */
export function filterNotes(index: BrainNote[], query: string): BrainNote[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return index;
  return index.filter((n) => words.every((w) => n.rel.toLowerCase().includes(w)));
}
