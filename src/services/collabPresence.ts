// "Kim nerede" (ortak düzenleme): odadaki katılımcıların bulunduğu dosya, gezgin satırında ve katılımcı listesinde gösterilir.
// KAYNAK: yalnız zaten paylaşılan awareness verisi (GitHub kullanıcı adı doğrulanmış ad + renk). Yeni veri, sunucu yazımı ya da yeni alan YOK.
// Dosya odası dosya başına ayrıdır (collabRoom.collabFileRoom); bu yüzden bağlı olunan odadaki katılımcılar aynı dosyadadır. Başka dosyadaki katılımcı
// bu bağlantıdan görünmez (ayrı odada); bunun için yeni bir "varlık odası" gerekir (bilinen sınır, docs/brain/actions/data-viewers.md).
// KVKK: takma ad (yerel tercih) ve dosya adı YALNIZ bellekte ve bu oturumda durur; diske, localStorage'a, günlüğe ve sunucuya yazılmaz.
import { normPath } from './problems';

export interface PresencePeer { name: string; color: string }
type Snapshot = ReadonlyMap<string, readonly PresencePeer[]>;

const groups = new Map<string, { path: string; peers: PresencePeer[] }>();
const listeners = new Set<() => void>();
let snap: Snapshot = new Map();
const MAX_PEERS = 50;

const rebuild = (): void => {
  const m = new Map<string, PresencePeer[]>();
  for (const g of groups.values()) {
    if (!g.path || !g.peers.length) continue;
    const k = normPath(g.path);
    m.set(k, [...(m.get(k) ?? []), ...g.peers]);
  }
  snap = m;
  listeners.forEach((l) => l());
};

/** Bir düzenleyici grubunun etkin dosyasındaki katılımcıları yayımlar (path boş / peers boş = temizle). Ad ve renk kopyalanır, uzunluk sınırlanır. */
export function publishPresence(groupId: string, path: string | null | undefined, peers: readonly PresencePeer[]): void {
  if (!path || peers.length === 0) { if (groups.delete(groupId)) rebuild(); return; }
  const clean = peers.slice(0, MAX_PEERS).map((p) => ({ name: String(p.name).slice(0, 40), color: String(p.color).slice(0, 16) }));
  const prev = groups.get(groupId);
  if (prev && prev.path === path && prev.peers.length === clean.length && prev.peers.every((p, i) => p.name === clean[i].name && p.color === clean[i].color)) return; // değişmediyse yeniden çizdirme
  groups.set(groupId, { path, peers: clean });
  rebuild();
}

/** Oturum bitince (ortak düzenleme kapanınca, çalışma alanı değişince) hepsini siler. */
export function clearPresence(): void { if (groups.size) { groups.clear(); rebuild(); } }

export const subscribePresence = (cb: () => void): (() => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
export const getPresence = (): Snapshot => snap;
/** Dosya yoluna göre katılımcılar (yol büyük/küçük harf ve ayraç duyarsız eşleşir). */
export const peersAt = (s: Snapshot, path: string | undefined): readonly PresencePeer[] => (path ? s.get(normPath(path)) ?? [] : []);
/** Rozet metni: "Bu dosyada: ad1, ad2" (anahtar yerine çağıran çevirir). */
export const peerNames = (peers: readonly PresencePeer[], max = 6): string => peers.slice(0, max).map((p) => p.name).join(', ') + (peers.length > max ? ` +${peers.length - max}` : '');
