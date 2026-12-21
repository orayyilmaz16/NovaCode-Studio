// Son kullanılan paleti komutları (yerel): komut paleti ">" modunda boş sorguda bunları öne alır.
// Veri: yalnız komut kimliği (ör. "findTodos"); amaç: kolay erişim; yer: bu bilgisayarın tarayıcı deposu (localStorage), hiçbir yere gönderilmez;
// saklama: en çok 8 kimlik, depo silinince ya da `clearRecentCommands` ile gider. Saf çekirdek testlidir (scripts/tests/recent-commands.test.cjs).
const KEY = 'nova.recentCommands';
const MAX = 8;

/** Kimliği listenin başına alır (yinelenen kaldırılır, MAX'ta kesilir). */
export function pushCommand(list: string[], id: string, max = MAX): string[] {
  if (!id) return list;
  return [id, ...list.filter((x) => x !== id)].slice(0, max);
}

/** Komutları son kullanılanlar önde olacak biçimde sıralar; diğerlerinin göreli sırası korunur. Listede olmayan kimlikler atlanır. */
export function orderCommands<T extends { id: string }>(cmds: T[], recent: string[]): T[] {
  const byId = new Map(cmds.map((c) => [c.id, c]));
  const head = recent.map((id) => byId.get(id)).filter((c): c is T => !!c);
  const seen = new Set(head.map((c) => c.id));
  return [...head, ...cmds.filter((c) => !seen.has(c.id))];
}

export function loadRecentCommands(): string[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, MAX) : [];
  } catch { return []; }
}

export function pushRecentCommand(id: string): void {
  try { window.localStorage.setItem(KEY, JSON.stringify(pushCommand(loadRecentCommands(), id))); } catch { /* depo kapalı/dolu: önemli değil */ }
}

export function clearRecentCommands(): void {
  try { window.localStorage.removeItem(KEY); } catch { /* yok */ }
}
