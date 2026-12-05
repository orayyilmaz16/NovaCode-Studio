// Arama akıllı algoritmaları (tamamen yerel, saf TypeScript; ağ yok):
// 1) analyzeQuery: sorgunun türünü (yol / simge / regex / doğal dil) sezer ve ipucu üretir
// 2) expandTerms: doğal dil/çok sözcüklü sorguyu arama terimlerine genişletir (bölme, camel/snake, TR→EN, eş anlamlı)
// 3) rankResults: dosyaları BM25 benzeri (idf × log tf), kapsam, yakınlık, dosya adı ve yol önceliğiyle puanlar
// 4) suggestRecent: yazarken son aramalardan bulanık öneri
// AI aramada model yalnız terim listesini genişletir (ana süreç); sıralama yine burada yerelde yapılır.

import { fuzzyMatch } from './explorerSmart';

export type QueryKind = 'empty' | 'short' | 'path' | 'symbol' | 'regex' | 'natural' | 'phrase';
export type HintId = 'regex' | 'word' | 'files' | 'smart' | 'ai';
export interface QueryAnalysis {
  kind: QueryKind;
  hints: HintId[];
}

const REGEXISH = /\\[dwsb]|\.\*|\.\+|\^|[^\\]\$$|\[[^\]]+\]|\([^)]*\|[^)]*\)|\{\d+(,\d*)?\}/;
const SYMBOL = /^[\p{L}\p{N}_$.-]+$/u;

/** Sorgunun türü ve kullanıcıya önerilecek ipuçları (öncelik sırasıyla). */
export function analyzeQuery(raw: string): QueryAnalysis {
  const q = raw.trim();
  if (!q) return { kind: 'empty', hints: [] };
  if (q.length < 2) return { kind: 'short', hints: [] };
  if (REGEXISH.test(q) && !/\s{2,}/.test(q)) return { kind: 'regex', hints: ['regex'] };
  const words = q.split(/\s+/).filter(Boolean);
  if (words.length === 1) {
    if (/[\\/]/.test(q) || /^[^\s]+\.[A-Za-z0-9]{1,6}$/.test(q)) return { kind: 'path', hints: ['files'] };
    if (SYMBOL.test(q) && (/[a-z][A-Z]/.test(q) || /[_-]/.test(q))) return { kind: 'symbol', hints: ['word'] };
    return { kind: 'symbol', hints: [] };
  }
  const nonAscii = /[^\x00-\x7f]/.test(q);
  if (words.length >= 3 || q.includes('?') || (nonAscii && words.length >= 2)) return { kind: 'natural', hints: ['ai', 'smart'] };
  return { kind: 'phrase', hints: ['smart'] };
}

// ---------------------------------------------------------------- Terim genişletme

const STOP = new Set([
  've', 'ile', 'bir', 'bu', 'su', 'şu', 'icin', 'için', 'nerede', 'nasil', 'nasıl', 'neden', 'ne', 'mi', 'mı', 'mu', 'mü', 'olan', 'gibi', 'da', 'de', 'ki', 'yapiliyor', 'yapılıyor', 'yapilir', 'yapılır', 'hangi', 'nedir', 'var', 'olarak', 'kod', 'icinde', 'içinde',
  'the', 'a', 'an', 'of', 'to', 'in', 'is', 'are', 'where', 'how', 'what', 'why', 'does', 'do', 'for', 'and', 'or', 'with', 'on', 'this', 'that', 'which', 'code', 'find', 'show', 'me'
]);

/** Aksan/büyük-küçük harf duyarsız karşılaştırma biçimi (ı→i, ş→s, ç→c, ğ→g, ö→o, ü→u). */
export const fold = (s: string) =>
  s.replace(/İ/g, 'i').replace(/I/g, 'i').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').toLowerCase();

// Türkçe → İngilizce kod sözcüğü (katlanmış anahtar)
const TR_EN: Record<string, string[]> = {
  giris: ['login', 'auth'], cikis: ['logout', 'exit'], kullanici: ['user'], hata: ['error', 'exception'], ayar: ['setting', 'config'], ayarlar: ['settings', 'config'],
  dosya: ['file'], klasor: ['folder', 'directory'], sil: ['delete', 'remove'], silme: ['delete', 'remove'], ekle: ['add', 'create'], olustur: ['create'], kaydet: ['save'],
  ac: ['open'], kapat: ['close'], arama: ['search'], ara: ['search', 'find'], surum: ['version'], tema: ['theme'], baglanti: ['connection', 'connect'], sunucu: ['server'],
  istek: ['request'], yanit: ['response'], ceviri: ['translation', 'i18n'], dil: ['language', 'locale'], renk: ['color'], yazi: ['font', 'text'], sifre: ['password'],
  parola: ['password'], yetki: ['auth', 'permission'], guvenlik: ['security'], bildirim: ['notification'], dugme: ['button'], pencere: ['window'], sekme: ['tab'],
  dal: ['branch'], guncelleme: ['update'], indir: ['download'], yukle: ['upload', 'load'], yapay: ['ai'], zeka: ['ai'], editor: ['editor'], gezgin: ['explorer', 'filetree'],
  oturum: ['session'], onay: ['approve', 'confirm'], izin: ['permission'], dogrulama: ['validate', 'verify'], kimlik: ['auth', 'identity'], hafiza: ['memory', 'cache'], onbellek: ['cache'],
  gecmis: ['history'], kisayol: ['shortcut', 'keybinding'], terminal: ['terminal'], uzak: ['remote', 'ssh'], surukle: ['drag', 'drop'], tasi: ['move'], kopyala: ['copy'], yapistir: ['paste']
};
// İngilizce eş anlam grupları: aynı gruptaki sözcükler birbirini genişletir
const GROUPS: string[][] = [
  ['login', 'signin', 'auth', 'authenticate'], ['error', 'exception', 'err'], ['delete', 'remove'], ['create', 'add', 'new'], ['setting', 'settings', 'config', 'preference'],
  ['file', 'path'], ['folder', 'directory', 'dir'], ['search', 'find', 'query'], ['save', 'write', 'persist'], ['open', 'load'], ['user', 'account'], ['request', 'fetch'],
  ['color', 'colour', 'theme'], ['language', 'lang', 'locale', 'i18n'], ['remote', 'ssh'], ['cache', 'memo'], ['permission', 'access', 'grant'], ['shortcut', 'keybinding', 'hotkey']
];
const PEERS = new Map<string, string[]>();
for (const g of GROUPS) for (const w of g) PEERS.set(w, g.filter((x) => x !== w));

// Türkçe ek soyma (katlanmış biçim): "girisi" → "giris". Yalnız sözlükte kök bulunursa döner; yanlış kök üretmez.
const TR_SUFFIX = ['larin', 'lerin', 'lari', 'leri', 'sini', 'sine', 'ini', 'ine', 'ina', 'nin', 'nun', 'lar', 'ler', 'dan', 'den', 'si', 'su', 'yi', 'yu', 'in', 'un', 'da', 'de', 'ta', 'te', 'ya', 'ye', 'i', 'u', 'a', 'e'];
function trLookup(f: string): string[] {
  if (TR_EN[f]) return TR_EN[f];
  for (const suf of TR_SUFFIX) {
    if (f.length - suf.length >= 3 && f.endsWith(suf)) {
      const stem = f.slice(0, -suf.length);
      if (TR_EN[stem]) return TR_EN[stem];
    }
  }
  return [];
}

/** Sorguyu küçük sözcüklere böler: camelCase/snake/kebab/noktalama ayrılır, dolgu sözcükleri atılır, yinelenmez. */
export function tokenize(q: string): string[] {
  const parts = q.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, '$1 $2').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of parts) {
    const w = p.replace(/İ/g, 'i').toLowerCase();
    if (w.length < 2 || STOP.has(w) || STOP.has(fold(w))) continue;
    if (seen.has(w)) continue;
    seen.add(w);
    out.push(w);
  }
  return out;
}

export const MAX_TERMS = 8;

/**
 * Arama terimleri (sıra = öncelik): özgün sözcükler → birleşik biçimler (userLogin, user_login) → çeviri/eş anlamlılar.
 * Tek sözcüklü simge sorgusu (FileTree) olduğu gibi ilk terim kalır. En çok 8, tekrarsız (büyük/küçük harf duyarsız).
 */
export function expandTerms(raw: string, max = MAX_TERMS): string[] {
  const q = raw.trim();
  if (q.length < 2) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  const push = (t: string) => {
    const v = t.trim();
    if (v.length < 2 || v.length > 60) return;
    const k = v.toLowerCase();
    if (seen.has(k)) return;
    seen.add(k);
    out.push(v);
  };
  const single = !/\s/.test(q);
  if (single) push(q);
  const toks = tokenize(q);
  if (!single || toks.length > 1) for (const t of toks) push(t);
  if (toks.length === 0 && !single) push(q);
  // Türkçe çeviriler önce (eklerden arındırılmış kök ile: girişi → giris → login), sonra birleşik biçimler, sonra eş anlamlılar
  const tr: string[] = [];
  const peer: string[] = [];
  const plain: string[] = [];
  for (const t of toks) {
    const f = fold(t);
    for (const e of trLookup(f).slice(0, 2)) tr.push(e);
    for (const e of (PEERS.get(f) ?? []).slice(0, 2)) peer.push(e);
    if (f !== t && f.length >= 2) plain.push(f); // aksansız yazılmış kod (ornek) da bulunsun
  }
  for (const e of tr) push(e);
  if (!single && toks.length >= 2 && toks.length <= 3) {
    const camel = toks[0] + toks.slice(1).map((t) => t[0].toUpperCase() + t.slice(1)).join('');
    push(camel);
    push(toks.join('_'));
    push(toks.join('-'));
  }
  for (const e of [...tr, ...peer]) for (const p of (PEERS.get(e) ?? []).slice(0, 1)) peer.push(p);
  for (const e of peer) push(e);
  for (const e of plain) push(e);
  return out.slice(0, max);
}

/** Satırlarda terimleri vurgulamak için tek RegExp (uzun terim önce); geçersizse null. */
export function buildTermMatcher(terms: string[], caseSensitive = false): RegExp | null {
  const list = [...new Set(terms.filter((t) => t.length >= 2))].sort((a, b) => b.length - a.length);
  if (!list.length) return null;
  try {
    return new RegExp(list.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), caseSensitive ? 'g' : 'gi');
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- Sıralama

export interface RankHit {
  path: string;
  rel: string;
  line: number;
  text: string;
  /** Satırda bulunan terim indeksleri. */
  t: number[];
}
export interface RankName {
  path: string;
  rel: string;
  t: number[];
}
export interface RankedGroup {
  rel: string;
  path: string;
  /** Ham puan. */
  score: number;
  /** 0..1: en iyi dosyaya göre oransal (arayüz çubuğu için). */
  rank: number;
  /** Bu dosyada bulunan terim indeksleri (idf'e göre en önemli başta). */
  terms: number[];
  /** Dosya adında/yolunda eşleşen terim sayısı. */
  nameTerms: number;
  /** Önce en çok farklı terim içeren satırlar, sonra satır sırası. */
  hits: RankHit[];
}
export interface RankInput {
  hits: RankHit[];
  names?: RankName[];
  termCount: number;
  /** Çalışma alanına özgü ek puan (ör. sık açılan dosya); 0..~4 önerilir. */
  boost?: (path: string) => number;
}

const PRIOR: [RegExp, number][] = [
  [/(^|\/)(node_modules|dist|build|coverage|release)\//, 0.15],
  [/(\.min\.|(^|\/)package-lock\.json$|\.lock$|-lock\.)/, 0.1],
  [/(^|\/)(CHANGELOG|LOG|VERSIONS)\.md$|(^|\/)release-notes\//i, 0.45],
  [/(^|\/)docs?\//, 0.7],
  [/\.md$/, 0.85],
  [/(^|\/)(tests?|__tests__)\/|\.(test|spec)\./, 0.9],
  [/(^|\/)(src|lib|app|server)\//, 1.15]
];
const priorOf = (rel: string) => PRIOR.reduce((m, [re, f]) => (re.test(rel) ? m * f : m), 1);

/**
 * Dosya puanı = Σ(terim: idf × (1 + ln tf)) × (0.6 + 0.8·kapsam²) + yakınlık + dosya adı + boost, sonra yol önceliği ile çarpılır.
 * idf = ln((N+1)/(df+0.5)) + 1: az dosyada geçen terim daha değerli. Kapsam = bulunan farklı terim / toplam terim.
 * Yakınlık: aynı 6 satırlık pencerede ≥2 farklı terim (+1.5 / ek terim, en çok +6).
 */
export function rankResults({ hits, names = [], termCount, boost }: RankInput): RankedGroup[] {
  const byFile = new Map<string, RankHit[]>();
  for (const h of hits) {
    const a = byFile.get(h.rel);
    if (a) a.push(h);
    else byFile.set(h.rel, [h]);
  }
  const nameBy = new Map<string, RankName>();
  for (const n of names) nameBy.set(n.rel, n);
  const N = Math.max(1, byFile.size);
  const total = Math.max(1, termCount);
  // terim -> kaç dosyada geçiyor (içerik + ad)
  const df = new Array<number>(total).fill(0);
  const perFile = new Map<string, number[]>(); // dosya -> terim başına satır sayısı
  for (const [rel, hs] of byFile) {
    const c = new Array<number>(total).fill(0);
    for (const h of hs) for (const k of h.t) if (k < total) c[k]++;
    perFile.set(rel, c);
    const nm = nameBy.get(rel);
    if (nm) for (const k of nm.t) if (k < total && c[k] === 0) c[k] = 0.5; // yalnız adda geçen terim yarım ağırlık
    c.forEach((v, k) => { if (v > 0) df[k]++; });
  }
  const idf = df.map((d) => Math.log((N + 1) / (d + 0.5)) + 1);
  const out: RankedGroup[] = [];
  for (const [rel, hs] of byFile) {
    const c = perFile.get(rel)!;
    let termScore = 0;
    const present: number[] = [];
    c.forEach((v, k) => {
      if (v <= 0) return;
      present.push(k);
      termScore += idf[k] * (1 + Math.log(Math.max(1, v)));
    });
    const coverage = present.length / total;
    // yakınlık: sıralı satırlar üzerinde 6 satırlık pencere
    const sorted = [...hs].sort((a, b) => a.line - b.line);
    let bestUnion = 1;
    for (let i = 0, j = 0; i < sorted.length; i++) {
      while (sorted[i].line - sorted[j].line > 6) j++;
      const u = new Set<number>();
      for (let k = j; k <= i; k++) for (const x of sorted[k].t) u.add(x);
      if (u.size > bestUnion) bestUnion = u.size;
    }
    const proximity = Math.min(6, (bestUnion - 1) * 1.5);
    const nm = nameBy.get(rel);
    let nameBonus = 0;
    let nameTerms = 0;
    if (nm) {
      nameTerms = nm.t.length;
      nameBonus = nm.t.length * 3;
    }
    const extra = boost ? Math.max(0, Math.min(4, boost(hs[0].path))) * 0.5 : 0;
    const score = (termScore * (0.6 + 0.8 * coverage * coverage) + proximity + nameBonus + extra) * priorOf(rel);
    const ordered = [...hs].sort((a, b) => b.t.length - a.t.length || a.line - b.line);
    out.push({
      rel,
      path: hs[0].path,
      score,
      rank: 0,
      terms: present.sort((a, b) => idf[b] - idf[a] || a - b),
      nameTerms,
      hits: ordered
    });
  }
  out.sort((a, b) => b.score - a.score || a.rel.localeCompare(b.rel));
  const max = out.length ? out[0].score : 1;
  for (const g of out) g.rank = max > 0 ? Math.max(0.05, g.score / max) : 0;
  return out;
}

// ---------------------------------------------------------------- Yazarken öneri

/** Yazılanla bulanık eşleşen son aramalar (aynısı hariç), en iyi eşleşme başta. */
export function suggestRecent(prefix: string, recent: string[], limit = 3): string[] {
  const p = prefix.trim();
  if (p.length < 2) return [];
  const scored: { q: string; s: number }[] = [];
  for (const q of recent) {
    if (q === p || q.length < p.length) continue;
    const m = fuzzyMatch(p, q);
    if (m) scored.push({ q, s: m.score });
  }
  scored.sort((a, b) => b.s - a.s || a.q.length - b.q.length);
  return scored.slice(0, limit).map((x) => x.q);
}

// Eşleşme vurgusu (Tam mod): sorgudan (düz/regex/tam sözcük) aynı kuralla RegExp kurar; geçersizse vurgusuz kalır.
export function buildMatcher(query: string, regex: boolean, wholeWord: boolean, caseSensitive: boolean): RegExp | null {
  try {
    let src = regex ? query : query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (wholeWord) src = `\\b(?:${src})\\b`;
    return new RegExp(src, caseSensitive ? 'g' : 'gi');
  } catch { return null; }
}
