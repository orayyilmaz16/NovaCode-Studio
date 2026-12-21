// Son açılan dosyalar (yerel): komut paleti boş sorguda bunları öne alır. Veri: dosya yolu; amaç: kolay erişim; yer: yalnız bu bilgisayarın
// tarayıcı deposu (localStorage), hiçbir yere gönderilmez; saklama: en çok 30 yol, "Son açılanları temizle" ile ya da depo silinince gider.
// Saf çekirdek (`pushPath`, `orderByRecent`) testlidir; yalnız `loadRecent`/`pushRecent` depoya dokunur.
const KEY = 'nova.recentFiles';
const MAX = 30;

/** Yolu listenin başına alır (yinelenen kaldırılır, MAX'ta kesilir). Yol ayırıcıları normalleşmez: aynı dosya aynı biçimle gelir. */
export function pushPath(list: string[], path: string, max = MAX): string[] {
  if (!path) return list;
  return [path, ...list.filter((p) => p !== path)].slice(0, max);
}

/** Dosya listesini son açılanlar önde olacak biçimde sıralar; diğerlerinin göreli sırası korunur. Listede olmayan yollar atlanır. */
export function orderByRecent(files: string[], recent: string[]): string[] {
  const set = new Set(files);
  const head = recent.filter((p) => set.has(p));
  const seen = new Set(head);
  return [...head, ...files.filter((f) => !seen.has(f))];
}

export function loadRecent(): string[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, MAX) : [];
  } catch { return []; }
}

export function pushRecent(path: string): void {
  try { window.localStorage.setItem(KEY, JSON.stringify(pushPath(loadRecent(), path))); } catch { /* depo kapalı/dolu: önemli değil */ }
}

export function clearRecent(): void {
  try { window.localStorage.removeItem(KEY); } catch { /* yok */ }
}
