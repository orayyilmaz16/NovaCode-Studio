// Sohbet girişindeki "/" (komut) ve "@" (dosya, araç) seçicisinin saf mantığı: tetikleyici algılama, süzme/sıralama,
// seçileni metne yerleştirme ve gönderilirken modele giden bahsetme ipucu. Arayüz ve veri kaynağı bileşende; test: composer-picker.test.cjs.

export type PickKind = 'command' | 'prompt' | 'file' | 'tool' | 'server' | 'ctx';

export interface PickItem {
  id: string;
  kind: PickKind;
  /** Listede görünen ad (örn. "new", "src/App.tsx", "github/create_issue"). */
  label: string;
  /** Giriş kutusuna yazılacak metin (tetikleyici dahil: "/new", "@src/App.tsx"). */
  insert: string;
  hint: string;
  /** Araçlar için modelin gördüğü tam ad (mcp__sunucu__araç). */
  toolName?: string;
  /** Araç/sunucu öğesinin MCP sunucusu (gruplama ve logo). */
  server?: { id: string; name: string; target?: string; transport?: 'stdio' | 'http'; tools?: number };
  /** Araç işaretleri: salt okunur ya da yıkıcı. */
  flag?: 'ro' | 'danger';
}

/** Listede bir başlık altındaki öğeler (komutlar, eklentiler, bir sunucunun araçları, dosyalar). */
export interface PickGroup { key: string; kind: PickKind; server?: PickItem['server']; items: PickItem[] }

export interface Trigger { kind: 'slash' | 'at'; query: string; start: number; end: number }

const SLASH_RE = /^\/([\w:./-]*)$/; // "/github/cre" gibi sunucu/araç sorgusu da
const AT_RE = /^@([^\s@]*)$/;

/**
 * İmlecin bulunduğu sözcük tetikleyiciyse döndürür. "/": yalnız girişin başında (komut). "@": girişin başında veya boşluktan sonra.
 * Birleşik yazı (IME) sürerken tetiklenmez (çağıran denetler).
 */
export function detectTrigger(text: string, caret: number): Trigger | null {
  const c = Math.max(0, Math.min(caret, text.length));
  let s = c;
  while (s > 0 && !/\s/.test(text[s - 1])) s--;
  const word = text.slice(s, c);
  if (word.startsWith('/') && s === 0) { const m = SLASH_RE.exec(word); return m ? { kind: 'slash', query: m[1], start: s, end: c } : null; }
  if (word.startsWith('@')) { const m = AT_RE.exec(word); return m ? { kind: 'at', query: m[1], start: s, end: c } : null; }
  return null;
}

/** Puan: ad başı eşleşmesi > dosya adı (son parça) başı > içeren > harf sırası (benzer arama). Eşleşmeyen -1. */
function score(label: string, q: string): number {
  if (!q) return 1;
  const l = label.toLowerCase();
  const base = l.slice(Math.max(l.lastIndexOf('/'), l.lastIndexOf('\\')) + 1);
  if (l.startsWith(q)) return 100 - Math.min(l.length, 50) / 100;
  if (base.startsWith(q)) return 80;
  const i = l.indexOf(q);
  if (i >= 0) return 60 - Math.min(i, 40) / 10;
  let k = 0;
  for (const ch of l) { if (ch === q[k]) k++; if (k === q.length) return 20; }
  return -1;
}

export function filterItems(items: PickItem[], query: string, limit = 8): PickItem[] {
  const q = query.toLowerCase();
  return items
    .map((it) => ({ it, s: Math.max(score(it.label, q), it.toolName ? score(it.toolName, q) - 5 : -1) }))
    .filter((x) => x.s >= 0)
    .sort((a, b) => b.s - a.s || a.it.label.length - b.it.label.length)
    .slice(0, limit)
    .map((x) => x.it);
}

/** Seçileni tetikleyici sözcüğün yerine koyar; arkasına boşluk ekler. Yeni imleç konumunu da verir. */
export function applyPick(text: string, trg: Trigger, insert: string): { text: string; caret: number } {
  const tail = text.slice(trg.end);
  const sp = tail.startsWith(' ') ? '' : ' ';
  const out = text.slice(0, trg.start) + insert + sp + tail;
  return { text: out, caret: trg.start + insert.length + 1 };
}

/** Bahsedilen dosya yolları ve araç adları: yalnız bilinen öğeler sayılır (rastgele "@kisi" metni etkisiz). */
export function findMentions(text: string, items: PickItem[]): { files: string[]; folders: string[]; tools: string[]; servers: string[] } {
  const files: string[] = [];
  const folders: string[] = [];
  const tools: string[] = [];
  const servers: string[] = [];
  const byInsert = new Map(items.filter((i) => i.kind === 'file' || i.kind === 'tool' || i.kind === 'server').map((i) => [i.insert, i]));
  for (const m of text.matchAll(/(?:^|\s)(@[^\s@]+)/g)) {
    const it = byInsert.get(m[1]) ?? byInsert.get(m[1].replace(/[.,;:!?)\]]+$/, '')); // cümle sonu noktalaması
    if (!it) continue;
    if (it.kind === 'file' && it.label.endsWith('/')) { if (!folders.includes(it.label)) folders.push(it.label); }
    else if (it.kind === 'file' && !files.includes(it.label)) files.push(it.label);
    else if (it.kind === 'tool' && it.toolName && !tools.includes(it.toolName)) tools.push(it.toolName);
    else if (it.kind === 'server' && it.toolName && !servers.includes(it.toolName)) servers.push(it.toolName);
  }
  return { files, folders, tools, servers };
}

/** Modele giden ek ipucu (kullanıcının görünen iletisi değişmez). Boşsa ''. Dosya içeriği gönderilmez: ajan kendi araçlarıyla okur. */
export function mentionHint(text: string, items: PickItem[]): string {
  const { files, folders, tools, servers } = findMentions(text, items);
  const parts: string[] = [];
  if (servers.length) parts.push(`The user asks you to use the tools of these MCP servers: ${servers.map((p) => `${p}*`).join(', ')}`);
  if (files.length) parts.push(`Referenced files (read them with your file tools if needed): ${files.join(', ')}`);
  if (folders.length) parts.push(`Referenced folders (list them with your file tools if needed): ${folders.join(', ')}`);
  if (tools.length) parts.push(`The user asks you to use these tools: ${tools.join(', ')}`);
  return parts.length ? `[${parts.join(' | ')}]\n\n` : '';
}

const MAX_TOOLS_SLASH = 80;

/**
 * Tetikleyiciye göre gruplu liste.
 * "/": komutlar, ardından hazır MCP sunucularının araçları sunucu başına gruplu ("/github" ya da "/github/iss" sunucuya daraltır).
 * "@": eklentiler (hazır MCP sunucuları), sorgu "sunucu/" içeriyorsa o sunucunun araçları, ardından dosyalar.
 * Gruplar öğelerin özgün sırasını (sunucu sırası) korur; grup içinde puana göre sıralanır.
 */
export function buildPickGroups(items: PickItem[], trg: Trigger): PickGroup[] {
  const q = trg.query;
  const groups: PickGroup[] = [];
  const push = (key: string, kind: PickKind, list: PickItem[], server?: PickItem['server']) => { if (list.length) groups.push({ key, kind, server, items: list }); };
  const toolGroups = (tools: PickItem[], query: string, limit: number) => {
    const slash = query.indexOf('/');
    let pool = tools;
    let tq = query;
    if (slash > 0) {
      const sv = query.slice(0, slash).toLowerCase();
      pool = tools.filter((t) => (t.server?.name || '').toLowerCase().replace(/\s+/g, '_').startsWith(sv));
      tq = query.slice(slash + 1);
    }
    const hits = tq ? filterItems(pool, tq, limit) : pool.slice(0, limit); // sorgu yoksa sunucunun kendi araç sırası
    const order = new Map<string, number>();
    tools.forEach((t, i) => { const k = t.server?.id || ''; if (!order.has(k)) order.set(k, i); });
    const by = new Map<string, PickItem[]>();
    for (const h of hits) { const k = h.server?.id || ''; if (!by.has(k)) by.set(k, []); by.get(k)!.push(h); }
    for (const k of [...by.keys()].sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0))) push(`tool:${k}`, 'tool', by.get(k)!, by.get(k)![0].server);
  };
  const tools = items.filter((i) => i.kind === 'tool');
  if (trg.kind === 'slash') {
    push('cmd', 'command', filterItems(items.filter((i) => i.kind === 'command' || i.kind === 'prompt'), q.includes('/') ? '\u0000' : q, 12));
    toolGroups(tools, q, MAX_TOOLS_SLASH);
  } else {
    const hasSlash = q.indexOf('/') > 0;
    if (!hasSlash) push('srv', 'server', filterItems(items.filter((i) => i.kind === 'server'), q, 12));
    if (hasSlash) toolGroups(tools, q, 30);
    if (!hasSlash) push('ctx', 'ctx', filterItems(items.filter((i) => i.kind === 'ctx'), q, 6));
    push('file', 'file', filterItems(items.filter((i) => i.kind === 'file'), q, 8));
  }
  return groups;
}

/** Gruplardan klavye gezintisi için düz liste. */
export const flattenGroups = (g: PickGroup[]): PickItem[] => g.flatMap((x) => x.items);
