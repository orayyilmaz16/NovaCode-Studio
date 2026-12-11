// Sohbet girişindeki "/" (komut) ve "@" (dosya, araç) seçicisinin saf mantığı: tetikleyici algılama, süzme/sıralama,
// seçileni metne yerleştirme ve gönderilirken modele giden bahsetme ipucu. Arayüz ve veri kaynağı bileşende; test: composer-picker.test.cjs.

export type PickKind = 'command' | 'prompt' | 'file' | 'tool';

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
}

export interface Trigger { kind: 'slash' | 'at'; query: string; start: number; end: number }

const SLASH_RE = /^\/([\w:-]*)$/;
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
export function findMentions(text: string, items: PickItem[]): { files: string[]; tools: string[] } {
  const files: string[] = [];
  const tools: string[] = [];
  const byInsert = new Map(items.filter((i) => i.kind === 'file' || i.kind === 'tool').map((i) => [i.insert, i]));
  for (const m of text.matchAll(/(?:^|\s)(@[^\s@]+)/g)) {
    const it = byInsert.get(m[1]) ?? byInsert.get(m[1].replace(/[.,;:!?)\]]+$/, '')); // cümle sonu noktalaması
    if (!it) continue;
    if (it.kind === 'file' && !files.includes(it.label)) files.push(it.label);
    else if (it.kind === 'tool' && it.toolName && !tools.includes(it.toolName)) tools.push(it.toolName);
  }
  return { files, tools };
}

/** Modele giden ek ipucu (kullanıcının görünen iletisi değişmez). Boşsa ''. Dosya içeriği gönderilmez: ajan kendi araçlarıyla okur. */
export function mentionHint(text: string, items: PickItem[]): string {
  const { files, tools } = findMentions(text, items);
  const parts: string[] = [];
  if (files.length) parts.push(`Referenced files (read them with your file tools if needed): ${files.join(', ')}`);
  if (tools.length) parts.push(`The user asks you to use these tools: ${tools.join(', ')}`);
  return parts.length ? `[${parts.join(' | ')}]\n\n` : '';
}
