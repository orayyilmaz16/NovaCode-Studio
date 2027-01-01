// Ayar araması: saf ve hızlı. Büyük/küçük harf ve aksan duyarsız (ı/İ/ş/ğ/ü/ö/ç dahil), boşlukla ayrılan her kelime eşleşmeli (VE),
// puanla sıralar (başlık başı > başlık kelimesi > başlık içi > kimlik > grup/kategori > açıklama > kaba/eksik yazım).
// Katlama karakter başına 1:1 olduğundan vurgu aralıkları özgün metne birebir oturur.

export interface SearchEntry {
  id: string;
  category: string;
  label: string;
  desc: string;
  group: string;
  catLabel: string;
  order: number;
}

interface Indexed extends SearchEntry {
  nLabel: string;
  nDesc: string;
  nId: string;
  nGroup: string;
  nCat: string;
}

export interface SearchHit { entry: SearchEntry; score: number }

const EXTRA: Record<string, string> = { 'ı': 'i', 'İ': 'i', 'ß': 's', 'ø': 'o', 'ł': 'l', 'đ': 'd', 'æ': 'a', 'œ': 'o' };

/** Uzunluğu koruyan katlama: küçük harf + aksan atma, karakter başına tam bir karakter. */
export function fold(s: string): string {
  let out = '';
  for (const ch of s) {
    if (ch.length > 1) { out += ch; continue; } // vekil çift (emoji): uzunluk korunur
    const x = EXTRA[ch];
    out += x ?? ch.normalize('NFD').charAt(0).toLowerCase();
  }
  return out;
}

/** camelCase kimliği kelimelere böler: formatOnSave → "format on save". */
const splitId = (id: string) => id.replace(/([a-z0-9])([A-Z])/g, '$1 $2');

export function buildIndex(entries: SearchEntry[]): Indexed[] {
  return entries.map((e) => ({
    ...e,
    nLabel: fold(e.label),
    nDesc: fold(e.desc),
    nId: fold(splitId(e.id)),
    nGroup: fold(e.group),
    nCat: fold(e.catLabel),
  }));
}

export function tokenize(q: string): string[] {
  return fold(q).split(/[\s,;]+/).filter(Boolean);
}

/** Eşanlamlı/çapraz dil grupları (KS1): katlanmış (küçük harf, aksansız) terimler; aynı gruptaki terim birbirinin yerine aranır ("font" ↔ "yazı tipi").
 *  Doğrudan eşleşme her zaman önce gelir; eşanlamlı eşleşme daha düşük puanlıdır. Yalnız yerelde çalışır. */
const SYNONYM_GROUPS: string[][] = [
  ['font', 'yazi tipi', 'yazitipi', 'typeface', 'schrift', 'police'],
  ['theme', 'tema', 'renk temasi', 'appearance', 'gorunum', 'dark', 'karanlik', 'light', 'aydinlik'],
  ['size', 'boyut', 'punto', 'buyukluk'],
  ['autosave', 'otomatik kayit', 'auto save', 'otomatik kaydet'],
  ['format', 'bicimlendir', 'bicimlendirme', 'prettier', 'guzellestir'],
  ['shortcut', 'kisayol', 'keybinding', 'tus atamasi', 'hotkey'],
  ['wrap', 'satir kaydir', 'kelime kaydir', 'word wrap', 'sarma'],
  ['indent', 'girinti', 'tab size', 'sekme boyutu'],
  ['minimap', 'mini harita', 'harita'],
  ['language', 'dil', 'locale', 'lokal'],
  ['terminal', 'konsol', 'console', 'shell', 'kabuk'],
  ['privacy', 'gizlilik', 'kvkk', 'telemetry', 'telemetri', 'analytics', 'analitik'],
  ['update', 'guncelle', 'guncelleme', 'upgrade', 'surum'],
  ['ai', 'yapay zeka', 'assistant', 'asistan', 'model', 'ollama'],
  ['save', 'kaydet', 'kayit'],
  ['zoom', 'yakinlastir', 'olcek', 'scale'],
];
const SYN = new Map<string, string[]>();
for (const g of SYNONYM_GROUPS) for (const term of g) SYN.set(term, [...(SYN.get(term) ?? []), ...g.filter((x) => x !== term)]);
/** Eşanlamlı eşleşmenin doğrudan eşleşmeden düşük kalması için çarpan. */
const SYN_FACTOR = 0.6;

const wordStart = (hay: string, tok: string) => hay.startsWith(tok) || hay.includes(` ${tok}`);

/** Harfler sırayla (araya karakter girerek) geçiyorsa true: "frmt" → "format". */
function subsequence(hay: string, tok: string): boolean {
  let i = 0;
  for (let j = 0; j < hay.length && i < tok.length; j++) if (hay[j] === tok[i]) i++;
  return i === tok.length;
}

function scoreToken(e: Indexed, tok: string): number {
  const direct = scoreDirect(e, tok);
  if (direct) return direct;
  const alts = SYN.get(tok);
  if (!alts) return 0;
  let best = 0;
  for (const a of alts) best = Math.max(best, scoreDirect(e, a));
  return Math.floor(best * SYN_FACTOR);
}

function scoreDirect(e: Indexed, tok: string): number {
  if (e.nLabel.startsWith(tok)) return 100;
  if (wordStart(e.nLabel, tok)) return 80;
  if (e.nLabel.includes(tok)) return 60;
  if (e.nId.includes(tok)) return 45;
  if (e.nGroup.includes(tok) || e.nCat.includes(tok)) return 35;
  if (wordStart(e.nDesc, tok)) return 25;
  if (e.nDesc.includes(tok)) return 15;
  if (tok.length >= 3 && subsequence(e.nLabel, tok)) return 8;
  return 0;
}

export function searchIndex(index: Indexed[], q: string): SearchHit[] {
  const toks = tokenize(q);
  if (!toks.length) return [];
  const hits: SearchHit[] = [];
  for (const e of index) {
    let total = 0;
    let all = true;
    for (const t of toks) {
      const s = scoreToken(e, t);
      if (!s) { all = false; break; }
      total += s;
    }
    if (!all) continue;
    // Bütün sorgu başlıkta aynen geçiyorsa küçük ödül; kısa başlık biraz önde
    if (toks.length > 1 && e.nLabel.includes(toks.join(' '))) total += 30;
    total -= Math.min(e.nLabel.length, 60) / 20;
    hits.push({ entry: e, score: total });
  }
  hits.sort((a, b) => b.score - a.score || a.entry.order - b.entry.order);
  return hits;
}

/** `text` içinde sorgu kelimelerinin geçtiği [başlangıç, bitiş) aralıkları (birleştirilmiş, sıralı). */
export function highlightRanges(text: string, toks: string[]): [number, number][] {
  if (!toks.length || !text) return [];
  const n = fold(text);
  const r: [number, number][] = [];
  for (const t of toks) {
    let i = n.indexOf(t);
    while (i !== -1) { r.push([i, i + t.length]); i = n.indexOf(t, i + t.length); }
  }
  r.sort((a, b) => a[0] - b[0]);
  const out: [number, number][] = [];
  for (const x of r) {
    const last = out[out.length - 1];
    if (last && x[0] <= last[1]) last[1] = Math.max(last[1], x[1]);
    else out.push([x[0], x[1]]);
  }
  return out;
}
