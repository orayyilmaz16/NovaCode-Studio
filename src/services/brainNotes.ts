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

/** Not başına tam metin dizinine alınacak en çok bayt (E1): büyük notlar kırpılır, bellek sınırlı kalır. */
export const BODY_INDEX_LIMIT = 256 * 1024;

/** E1: gövde metinlerinde (küçük harfe çevrilmiş) kelimelerin hepsini arar; ad/yol eşleşmesi önce gelir. `bodies` yoksa yalnız ad/yol sayılır. */
export function searchFullText(index: BrainNote[], bodies: Map<string, string>, query: string): BrainNote[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return index;
  const byName: BrainNote[] = [];
  const byBody: BrainNote[] = [];
  for (const n of index) {
    const rel = n.rel.toLowerCase();
    if (words.every((w) => rel.includes(w))) { byName.push(n); continue; }
    const b = bodies.get(n.path);
    if (b && words.every((w) => b.includes(w))) byBody.push(n);
  }
  return [...byName, ...byBody];
}

/** E2: `target` notuna [[bağlantı]] veren notlar (kendisi hariç). `rawBodies` ön yazısız ham metindir; çözüm resolveTarget ile yapılır. */
export function findBacklinks(target: BrainNote, index: BrainNote[], rawBodies: Map<string, string>): BrainNote[] {
  const out: BrainNote[] = [];
  for (const n of index) {
    if (n.path === target.path) continue;
    const text = rawBodies.get(n.path);
    if (!text) continue;
    if (parseWikilinks(text).some((l) => resolveTarget(l.target, index)?.path === target.path)) out.push(n);
  }
  return out;
}

export interface BrainHeading { level: number; text: string; slug: string }
/** E9: Markdown başlıklarından (#, ##, ###; kod bloğu içindekiler hariç) içindekiler çıkarır. */
export function extractHeadings(text: string): BrainHeading[] {
  const out: BrainHeading[] = [];
  let fence = false;
  for (const line of text.replace(/\r\n/g, '\n').split('\n')) {
    if (/^\s*```/.test(line)) { fence = !fence; continue; }
    if (fence) continue;
    const m = /^(#{1,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const t = m[2].replace(/[`*_]/g, '').replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2').replace(/\[\[([^\]]+)\]\]/g, '$1').trim();
    if (t) out.push({ level: m[1].length, text: t, slug: t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') });
  }
  return out;
}

/** E3: sabitlenen/son açılan not listeleri (yalnız not yolu; yerel ayar). Saf: yeni liste döner. */
export function pushRecent(list: string[], path: string, max = 8): string[] {
  return [path, ...list.filter((p) => p !== path)].slice(0, max);
}
export function togglePin(list: string[], path: string, max = 12): string[] {
  return list.includes(path) ? list.filter((p) => p !== path) : [path, ...list].slice(0, max);
}
/** E3: yerelde saklanan listeyi güvenle okur (bozuk/yanlış tür → boş); yalnız dizindeki yollar kalır. */
export function sanitizeStored(raw: string | null, index: BrainNote[]): string[] {
  try {
    const v: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(v)) return [];
    const known = new Set(index.map((n) => n.path));
    return v.filter((p): p is string => typeof p === 'string' && known.has(p)).slice(0, 12);
  } catch { return []; }
}

/** E5: aksiyon notlarının `watches` ön yazısından, verilen dosyayı (çalışma klasörüne göre göreli, `/` ayraçlı) izleyen aksiyonlar. Klasör yolu (`/` ile biten) altındaki her dosyayı kapsar. */
export function notesForFile(relPath: string, index: BrainNote[], raw: Map<string, string>): BrainNote[] {
  const f = relPath.replace(/\\/g, '/').replace(/^\.?\/+/, '');
  if (!f) return [];
  const out: BrainNote[] = [];
  for (const n of index) {
    if (!n.rel.startsWith('actions/')) continue;
    const text = raw.get(n.path);
    const m = text ? /^watches:\s*\[(.*)\]\s*$/m.exec(text.replace(/\r\n/g, '\n').slice(0, 4000)) : null;
    if (!m) continue;
    const ws = m[1].split(',').map((s) => s.trim()).filter(Boolean);
    if (ws.some((w) => w === f || (w.endsWith('/') && f.startsWith(w)))) out.push(n);
  }
  return out;
}

/** Yolu çalışma klasörüne göre göreli yapar; klasör dışındaysa null (başka projenin dosyası için not aranmaz). */
export function relativeTo(root: string | null, p: string | null | undefined): string | null {
  if (!root || !p) return null;
  const r = root.replace(/\\/g, '/').replace(/\/+$/, '');
  const f = p.replace(/\\/g, '/');
  return f.toLowerCase().startsWith(r.toLowerCase() + '/') ? f.slice(r.length + 1) : null;
}

/** E7: sabit satır yüksekliğiyle sanallaştırma penceresi: görünen satır aralığı [start, end). */
export function windowRows(total: number, scrollTop: number, viewport: number, rowH: number, overscan = 8): { start: number; end: number } {
  if (total <= 0 || rowH <= 0) return { start: 0, end: 0 };
  const start = Math.min(total, Math.max(0, Math.floor(scrollTop / rowH) - overscan));
  const end = Math.min(total, Math.ceil((scrollTop + viewport) / rowH) + overscan);
  return { start, end: Math.max(start, end) };
}

export interface MiniNode { path: string; label: string; x: number; y: number; kind: 'self' | 'out' | 'in' | 'both' }
export interface MiniGraph { nodes: MiniNode[]; edges: { from: string; to: string }[]; omitted: number }
/** E4: derinlik 1 bağlantı grafiği (giden + gelen), en çok `max` düğüm; yarıçaplı yerleşim (merkez + halka). SVG çizimi için saf veri. */
export function miniGraph(center: BrainNote, index: BrainNote[], raw: Map<string, string>, max = 40, size = 220): MiniGraph {
  const out = new Map<string, BrainNote>();
  for (const l of parseWikilinks(stripFrontmatter(raw.get(center.path) ?? ''))) { const n = resolveTarget(l.target, index); if (n && n.path !== center.path) out.set(n.path, n); }
  const inn = new Map<string, BrainNote>();
  for (const n of findBacklinks(center, index, raw)) inn.set(n.path, n);
  const all = [...new Set([...out.keys(), ...inn.keys()])];
  const picked = all.slice(0, Math.max(0, max - 1));
  const c = size / 2, r = size / 2 - 22;
  const nodes: MiniNode[] = [{ path: center.path, label: center.name, x: c, y: c, kind: 'self' }];
  picked.forEach((p, i) => {
    const a = (2 * Math.PI * i) / Math.max(1, picked.length) - Math.PI / 2;
    const note = out.get(p) ?? inn.get(p)!;
    nodes.push({ path: p, label: note.name, x: Math.round(c + r * Math.cos(a)), y: Math.round(c + r * Math.sin(a)), kind: out.has(p) && inn.has(p) ? 'both' : out.has(p) ? 'out' : 'in' });
  });
  const edges = picked.flatMap((p) => [...(out.has(p) ? [{ from: center.path, to: p }] : []), ...(inn.has(p) ? [{ from: p, to: center.path }] : [])]);
  return { nodes, edges, omitted: Math.max(0, all.length - picked.length) };
}
