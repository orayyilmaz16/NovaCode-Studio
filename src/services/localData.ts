// Yerel verilerim (GV2): cihazdaki `nova.*` yerel depo kayıtlarını listele, dışa aktar, temizle (KVKK m.11 hakları için yerel karşılık).
// Kayıtlar `scripts/storage-keys.json` ile sınıflanır: tercih (arayüz tercihi) / içerik (ad, yol, geçmiş içerebilir: kişisel veri sayılabilir).
// Sınıfı bilinmeyen anahtar ihtiyatla "içerik" sayılır. Hepsi yalnız cihazda; dışa aktarma kullanıcının indirdiği dosyadır, ağa hiçbir şey gitmez.
// Kural: docs/brain/actions/security-kvkk.md
export type KeyClass = 'tercih' | 'icerik';
export type ClassMap = Record<string, unknown>;
type Store = Pick<Storage, 'length' | 'key' | 'getItem' | 'removeItem'>;

export interface LocalEntry { key: string; tur: KeyClass; bytes: number; }
export interface LocalSummary { entries: LocalEntry[]; total: number; bytes: number; tercih: number; icerik: number; }

const PREFIX = 'nova';
const isOurs = (k: string) => k === PREFIX || k.startsWith(`${PREFIX}.`) || k.startsWith(`${PREFIX}-`) || k.startsWith(`${PREFIX}_`);

export function classOf(key: string, classes: ClassMap): KeyClass {
  const c = classes[key] as { tur?: string } | undefined;
  return c && typeof c === 'object' && c.tur === 'tercih' ? 'tercih' : 'icerik';
}

function ownKeys(s: Store): string[] {
  const out: string[] = [];
  for (let i = 0; i < s.length; i++) { const k = s.key(i); if (k && isOurs(k)) out.push(k); }
  return out.sort();
}

/** Değerler okunmaz/gösterilmez; yalnız anahtar adı, sınıf ve boyut (UTF-16 birim) döner. */
export function summarize(s: Store, classes: ClassMap): LocalSummary {
  const entries = ownKeys(s).map((key) => ({ key, tur: classOf(key, classes), bytes: (s.getItem(key) ?? '').length * 2 }));
  return {
    entries, total: entries.length, bytes: entries.reduce((a, e) => a + e.bytes, 0),
    tercih: entries.filter((e) => e.tur === 'tercih').length, icerik: entries.filter((e) => e.tur === 'icerik').length,
  };
}

/** Dışa aktarma nesnesi: varsayılan yalnız tercihler; içerik sınıfı ancak açıkça istenirse eklenir. */
export function buildExport(s: Store, classes: ClassMap, includeContent: boolean, now = new Date()) {
  const items: Record<string, string> = {};
  for (const k of ownKeys(s)) {
    if (!includeContent && classOf(k, classes) !== 'tercih') continue;
    const v = s.getItem(k);
    if (v !== null) items[k] = v;
  }
  return { app: 'NovaCode Studio', kind: 'local-data-export', exportedAt: now.toISOString(), includesContent: includeContent, items };
}

/** 'icerik': yalnız içerik sınıfı silinir (tercihler kalır); 'hepsi': tüm nova.* kayıtları. Silinen anahtar sayısı döner. */
export function clearLocal(s: Store, classes: ClassMap, scope: 'icerik' | 'hepsi'): number {
  let n = 0;
  for (const k of ownKeys(s)) {
    if (scope === 'icerik' && classOf(k, classes) !== 'icerik') continue;
    try { s.removeItem(k); n++; } catch { /* yazılamayan kayıt atlanır */ }
  }
  return n;
}
