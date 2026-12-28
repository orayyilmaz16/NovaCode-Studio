// Güncelleme sonrası "Yenilikler" karşılaması: uygulama sürümü en son görülen sürümden yeniyse ilk açılışta sürüm notları gösterilir.
// Notlar derleme sırasında pakete gömülür (release-notes/vX.Y.Z.md): ağ isteği yok, çevrimdışı çalışır, kişisel veri yok.
// Saklanan tek veri: son görülen sürüm numarası (yerel depo, cihazdan çıkmaz). Ayar: `whatsNewOnUpdate` (varsayılan açık).
// Ayrıntı: docs/brain/actions/updates.md

export const SEEN_KEY = 'nova.lastSeenVersion';
const MAX_VERSIONS = 5; // atlanan çok sürüm varsa en yeni bu kadarı gösterilir

type Loader = () => Promise<string>;
// Vite: release-notes/*.md ayrı küçük parçalar olarak tembel yüklenir (açılış paketine girmez)
const FILES = import.meta.glob('../../release-notes/v*.md', { query: '?raw', import: 'default' }) as Record<string, Loader>;

export function parseVersion(v: string): [number, number, number] | null {
  const m = /^v?(\d+)\.(\d+)\.(\d+)/.exec(String(v).trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

/** Ön sürüm sırası: 1.2.3-beta.N → N; kararlı sürüm her betadan yenidir (Infinity). */
function preRank(v: string): number {
  const m = /^v?\d+\.\d+\.\d+-beta\.(\d+)/.exec(String(v).trim());
  return m ? Number(m[1]) : Infinity;
}

/** a > b ise 1, a < b ise -1, eşitse 0; ayrıştırılamazsa 0. Aynı X.Y.Z'de beta, kararlıdan eskidir (1.43.3-beta.2 < 1.43.3). */
export function compareVersions(a: string, b: string): number {
  const x = parseVersion(a);
  const y = parseVersion(b);
  if (!x || !y) return 0;
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i] ? 1 : -1;
  const pa = preRank(a);
  const pb = preRank(b);
  return pa === pb ? 0 : pa > pb ? 1 : -1;
}

export type StoreLike = Pick<Storage, 'getItem' | 'setItem'>;

/** Karar: 'first' = ilk kurulum (yalnız kaydet, gösterme), 'show' = güncellendi, 'same' = değişiklik yok (ya da sürüm geri gitti). */
export function decide(prev: string | null, current: string): 'first' | 'show' | 'same' {
  if (!parseVersion(current)) return 'same';
  if (!prev || !parseVersion(prev)) return 'first';
  return compareVersions(current, prev) > 0 ? 'show' : 'same';
}

export function markSeen(store: StoreLike, version: string): void {
  try { store.setItem(SEEN_KEY, version); } catch { /* depo dolu/kapalı: sonraki açılışta yeniden denenir */ }
}

export function readSeen(store: StoreLike): string | null {
  try { return store.getItem(SEEN_KEY); } catch { return null; }
}

/** Not dosyası iki dillidir ("## Türkçe" / "## English"); arayüz diline uyan bölüm döner (tr, az → Türkçe; diğerleri → English). */
export function pickLanguage(md: string, lang: string): { title: string; date: string; body: string } {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const title = (lines.find((l) => /^#\s+/.test(l)) ?? '').replace(/^#\s+/, '').trim();
  const dateM = /(\d{2}\.\d{2}\.\d{4})/.exec(lines.slice(0, 6).join('\n'));
  const wantTr = lang === 'tr' || lang === 'az';
  const sections: Record<'tr' | 'en', string[]> = { tr: [], en: [] };
  let cur: 'tr' | 'en' | null = null;
  for (const l of lines) {
    const h = /^##\s+(.+)$/.exec(l);
    if (h && !l.startsWith('###')) {
      const name = h[1].trim().toLowerCase();
      cur = name.startsWith('türk') || name === 'tr' ? 'tr' : name.startsWith('eng') || name === 'en' ? 'en' : null;
      continue;
    }
    if (cur) sections[cur].push(l);
  }
  const chosen = (wantTr ? sections.tr : sections.en).join('\n').trim() || (wantTr ? sections.en : sections.tr).join('\n').trim();
  return { title, date: dateM ? dateM[1] : '', body: chosen || lines.join('\n').trim() };
}

export interface WhatsNewEntry { version: string; date: string; body: string }

/** (from, to] aralığındaki gömülü sürüm notları, yeniden eskiye; en çok MAX_VERSIONS. Dosyası olmayan sürüm atlanır. */
export async function loadNotes(from: string, to: string, lang: string, files: Record<string, Loader> = FILES): Promise<WhatsNewEntry[]> {
  const found: { version: string; load: Loader }[] = [];
  for (const [p, load] of Object.entries(files)) {
    const m = /v(\d+\.\d+\.\d+(?:-beta\.\d+)?)\.md$/.exec(p);
    if (!m) continue;
    if (compareVersions(m[1], from) > 0 && compareVersions(m[1], to) <= 0) found.push({ version: m[1], load });
  }
  found.sort((a, b) => compareVersions(b.version, a.version));
  const out: WhatsNewEntry[] = [];
  for (const f of found.slice(0, MAX_VERSIONS)) {
    try {
      const { date, body } = pickLanguage(await f.load(), lang);
      if (body) out.push({ version: f.version, date, body });
    } catch { /* tek dosya okunamadı: diğerleri gösterilir */ }
  }
  return out;
}

// ---- Sessiz rozet (24.12.2026): güncellemeden sonra pencere zorla açılmaz; durum çubuğunda "Yenilikler" rozeti görünür.
// Saklanan tek ek veri: bekleyen sürüm aralığı (iki sürüm numarası, yerel depo). Pencereyi açınca ya da rozeti kapatınca silinir.
export const PENDING_KEY = 'nova.whatsNewPending';
export const WHATS_NEW_EVENT = 'nova:whats-new'; // menü/palet → pencereyi açar (App'e bağ gerektirmez)
export const requestWhatsNew = () => window.dispatchEvent(new Event(WHATS_NEW_EVENT));
export interface WhatsNewPending { from: string; to: string }

export function readPending(store: Pick<Storage, 'getItem'>): WhatsNewPending | null {
  try {
    const v = JSON.parse(store.getItem(PENDING_KEY) || 'null') as Partial<WhatsNewPending> | null;
    return v && typeof v.from === 'string' && typeof v.to === 'string' && parseVersion(v.from) && parseVersion(v.to) ? { from: v.from, to: v.to } : null;
  } catch { return null; }
}

export function clearPending(store: Pick<Storage, 'removeItem'>): void {
  try { store.removeItem(PENDING_KEY); } catch { /* yok say */ }
}

/** Bu açılışta yeni bir güncelleme mi bekliyor? (önceki bekleyen kayıt yok ya da hedef sürüm değişti) — pencere yalnız o zaman kendiliğinden açılır. */
export function isNewPending(before: WhatsNewPending | null, after: WhatsNewPending | null): boolean {
  return !!after && (!before || before.to !== after.to);
}

/** Açılışta çağrılır: son görülen sürümü günceller; güncelleme varsa (ve ayar açıksa) rozeti bekletir. Bekleyen aralığı döner. */
export function noteLaunch(store: StoreLike & Pick<Storage, 'removeItem'>, current: string, enabled: boolean): WhatsNewPending | null {
  const prev = readSeen(store);
  const d = decide(prev, current);
  if (d !== 'same') markSeen(store, current); // önce işaretle: çökme/yeniden açılışta tekrarlanmaz
  if (d === 'show' && prev && enabled) {
    try { store.setItem(PENDING_KEY, JSON.stringify({ from: prev, to: current })); } catch { /* depo dolu: rozet atlanır */ }
  }
  if (!enabled) clearPending(store);
  return readPending(store);
}
