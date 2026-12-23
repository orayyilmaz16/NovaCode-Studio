// Ortak düzenleme: katılımcı listesi için YEREL takma ad/renk tercihi ve "kime git" yardımcıları. Saf işlevler (scripts/tests/collab-peers.test.cjs).
// KVKK: tercihler yalnız bu bilgisayarın localStorage'ında (anahtar: katılımcının GitHub kullanıcı adı) durur; awareness'a, sunucuya ya da başka katılımcılara ASLA gönderilmez.
// Hukuki sebep: kullanıcının kendi ekran tercihi (açık talep); saklama: kullanıcı silene/sıfırlayana dek; yurt dışı aktarım yok.
const KEY = 'nova.collab.peerPrefs';
export const MAX_ALIAS = 24;
export const MAX_PREFS = 100;
export interface PeerPref { alias?: string; color?: number }
export type PeerPrefs = Record<string, PeerPref>;

const LOGIN_OK = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const COLORS = 8;

/** Takma ad: yalnız harf/rakam/boşluk/. _ - (CSS içine güvenle yazılır); boşluklar sadeleşir, en çok 24 karakter. Boşsa ''. */
export function sanitizeAlias(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, MAX_ALIAS).trim();
}
export const prefKey = (login: string): string => String(login).toLowerCase();

/** Depodan okur; bozuk/uygunsuz kayıtlar atılır (CSS enjeksiyonuna karşı takma ad yeniden temizlenir). */
export function readPeerPrefs(storage: Pick<Storage, 'getItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null): PeerPrefs {
  const out: PeerPrefs = {};
  try {
    const j = JSON.parse(storage?.getItem(KEY) || '{}');
    if (!j || typeof j !== 'object') return out;
    for (const [k, v] of Object.entries(j as Record<string, unknown>)) {
      if (!LOGIN_OK.test(k) || !v || typeof v !== 'object' || Object.keys(out).length >= MAX_PREFS) continue;
      const alias = sanitizeAlias((v as PeerPref).alias);
      const c = (v as PeerPref).color;
      const color = typeof c === 'number' && Number.isInteger(c) && c >= 0 && c < COLORS ? c : undefined;
      if (alias || color !== undefined) out[k.toLowerCase()] = { ...(alias ? { alias } : {}), ...(color !== undefined ? { color } : {}) };
    }
  } catch { /* bozuk */ }
  return out;
}

/** Tercihi yazar (boş alias + renk yok = kaydı siler). Dönüş: yeni tercih haritası. */
export function writePeerPref(login: string, pref: PeerPref, storage: Pick<Storage, 'getItem' | 'setItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null): PeerPrefs {
  const prefs = readPeerPrefs(storage);
  const k = prefKey(login);
  if (!LOGIN_OK.test(login)) return prefs;
  const alias = sanitizeAlias(pref.alias);
  const color = typeof pref.color === 'number' && Number.isInteger(pref.color) && pref.color >= 0 && pref.color < COLORS ? pref.color : undefined;
  if (!alias && color === undefined) delete prefs[k];
  else if (Object.keys(prefs).length < MAX_PREFS || prefs[k]) prefs[k] = { ...(alias ? { alias } : {}), ...(color !== undefined ? { color } : {}) };
  try { storage?.setItem(KEY, JSON.stringify(prefs)); } catch { /* depolama kapalı: bu oturumda uygulanmaz */ }
  return prefs;
}

/** Görünen ad ve renk sırası: yerel tercih varsa o, yoksa verilen. */
export function applyPeerPref(login: string, prefs: PeerPrefs, colorIdx: number): { name: string; colorIdx: number; aliased: boolean } {
  const p = LOGIN_OK.test(login) ? prefs[prefKey(login)] : undefined;
  return { name: p?.alias || login, colorIdx: p?.color ?? colorIdx, aliased: !!p?.alias };
}

/**
 * Katılımcının imleç konumu (metin kayması). state: awareness durumu ({ selection: { head } }); resolve: göreli konumu (Yjs) mutlak indekse çevirir.
 * Imleç yoksa/çözülemezse null.
 */
export function peerHeadIndex(state: unknown, resolve: (rel: unknown) => number | null): number | null {
  const head = (state as { selection?: { head?: unknown } } | null)?.selection?.head;
  if (head === undefined || head === null) return null;
  try { const n = resolve(head); return typeof n === 'number' && Number.isInteger(n) && n >= 0 ? n : null; } catch { return null; }
}
