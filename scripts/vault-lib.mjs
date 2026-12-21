// Obsidian kasası bağlantı grafiği (saf, ağsız; test: scripts/tests/vault.test.cjs).
// Obsidian'ın çözümüne uyar: [[ad]], [[yol/ad|takma]], [[ad#başlık]], ![[gömme]] ve markdown [metin](yol) bağlantıları
// (göreli yol, kasa kökü yolu ya da tek eşleşen dosya adı; .md uzantısı isteğe bağlı; %20 çözülür). Kod blokları,
// satır içi kod ve HTML yorumları atlanır; http/mailto/# bağlantıları dış bağlantıdır. Ön yazıdaki "[[...]]" değerleri de sayılır.
// Kullanan: scripts/vault.mjs (üretici + denetim), scripts/obsidian-check.mjs.
import { posix } from "node:path";

const base = (p) => posix.basename(p).replace(/\.md$/i, "").toLowerCase();

/**
 * HTML yorumlarını (`<!-- … -->`, HTML şartnamesi gibi `--!>` ile de kapanır) tarayıcıyla çıkarır; regex zinciri yerine tek geçişli tarama:
 * iç içe/parçalı işaretler ("<!-<!---->-->") geride yorum başlangıcı bırakmaz, kapanmamış yorum metnin sonuna kadar yorum sayılır.
 */
export function stripHtmlComments(text) {
  const once = (s) => {
    let out = "", i = 0;
    for (;;) {
      const a = s.indexOf("<!--", i);
      if (a < 0) return out + s.slice(i);
      out += s.slice(i, a);
      const e1 = s.indexOf("-->", a + 4), e2 = s.indexOf("--!>", a + 4);
      const e = e1 < 0 ? e2 : e2 < 0 ? e1 : Math.min(e1, e2);
      if (e < 0) return out; // kapanmamış yorum: gerisi yorum
      i = e + (s.startsWith("--!>", e) ? 4 : 3);
    }
  };
  // çıkarma yeni bir "<!--" birleştirebilir ("<!-" + "-->" kalıntısı): başlangıç kalmayana dek tekrarla (her turda metin kısalır, biter)
  let s = String(text);
  while (s.includes("<!--")) { const next = once(s); if (next === s) break; s = next; }
  return s;
}

/** Bağlantı aranırken yok sayılan bölümler (uzunluk korunmaz; yalnız eşleşme için). */
export function stripNonLinks(text) {
  const noFence = String(text).replace(/```[\s\S]*?```/g, "").replace(/~~~[\s\S]*?~~~/g, "");
  // çit temizliği yorum işaretini açığa çıkarabilir ("<!-```x```-" gibi): yorumlar çitlerden SONRA ve tarayıcıyla temizlenir
  return stripHtmlComments(noFence).replace(/`[^`\n]*`/g, "");
}

/** Bir notun ham bağlantı hedefleri: { kind: 'wiki'|'md', target } (başlık/blok/takma ad ayıklanmış). */
export function extractLinks(text) {
  const t = stripNonLinks(text);
  const out = [];
  for (const m of t.matchAll(/!?\[\[([^\]\n]+)\]\]/g)) {
    const target = m[1].split("|")[0].split("#")[0].split("^")[0].trim();
    if (target) out.push({ kind: "wiki", target });
  }
  // [metin](hedef) — resim ![..](..) dahil; hedefte boşluk yoksa ya da <...> içindeyse
  for (const m of t.matchAll(/!?\[(?:[^\]\n]|\][^(\n])*?\]\((<[^>\n]+>|[^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    let target = m[1].replace(/^<|>$/g, "");
    if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("#")) continue; // dış bağlantı ya da aynı dosya
    target = target.split("#")[0].split("?")[0];
    try { target = decodeURIComponent(target); } catch { /* bozuk kodlama: olduğu gibi */ }
    if (target) out.push({ kind: "md", target });
  }
  return out;
}

/** Kasa dizini: dosya listesinden ad ve yol eşlemeleri. files: kasa köküne göre "/" ayraçlı .md yolları. */
export function makeIndex(files) {
  const byName = new Map();
  const byPath = new Map();
  for (const f of files) {
    const n = base(f);
    if (!byName.has(n)) byName.set(n, []);
    byName.get(n).push(f);
    byPath.set(f.replace(/\.md$/i, "").toLowerCase(), f);
  }
  return { files, byName, byPath };
}

/**
 * Hedefi bir nota çözer. Dönen: { file } | { unresolved: true } | { ambiguous: [...] } | { asset: true } (md olmayan ek).
 * Sıra (Obsidian): yol içeriyorsa önce kaynağa göre göreli, sonra kasa kökü, sonra yol soneki; yalnız ad ise tek eşleşen dosya.
 */
export function resolveLink(idx, from, link) {
  let t = link.target.replace(/\\/g, "/");
  if (/\.(png|jpe?g|gif|svg|webp|pdf|mp4|webm|mp3|canvas|base|json|ya?ml|cjs|mjs|js|ts|tsx|css|html|txt|ico|zip)$/i.test(t)) return { asset: true };
  t = t.replace(/\.md$/i, "");
  if (t.startsWith("/")) t = t.slice(1);
  const key = t.toLowerCase();
  if (t.includes("/") || link.kind === "md") {
    const rel = posix.normalize(posix.join(posix.dirname(from), t)).toLowerCase();
    if (!rel.startsWith("..") && idx.byPath.has(rel)) return { file: idx.byPath.get(rel) };
    if (idx.byPath.has(key)) return { file: idx.byPath.get(key) };
    if (t.includes("/")) {
      const hits = idx.files.filter((f) => f.replace(/\.md$/i, "").toLowerCase().endsWith("/" + key.replace(/^(\.\.\/)+/, "")));
      if (hits.length === 1) return { file: hits[0] };
      if (hits.length > 1) return { ambiguous: hits };
      return { unresolved: true };
    }
  }
  const hit = idx.byName.get(key);
  if (!hit) return { unresolved: true };
  if (hit.length > 1) return { ambiguous: hit };
  return { file: hit[0] };
}

/**
 * Grafik: read(file) içeriği verir. Dönen: out/in kenar kümeleri, çözülemeyen ve belirsiz bağlantılar, bağlı bileşenler (yönsüz), yetimler.
 */
export function buildGraph(files, read) {
  const idx = makeIndex(files);
  const out = new Map(files.map((f) => [f, new Set()]));
  const inn = new Map(files.map((f) => [f, new Set()]));
  const unresolved = [];
  const ambiguous = [];
  let links = 0;
  for (const f of files) {
    for (const l of extractLinks(read(f))) {
      const r = resolveLink(idx, f, l);
      if (r.asset) continue;
      links++;
      if (r.unresolved) { if (l.kind === "wiki") unresolved.push({ from: f, target: l.target }); continue; } // md bağlantısı kasa dışı kaynak olabilir
      if (r.ambiguous) { ambiguous.push({ from: f, target: l.target, hits: r.ambiguous }); continue; }
      if (r.file !== f) { out.get(f).add(r.file); inn.get(r.file).add(f); }
    }
  }
  const seen = new Set();
  const components = [];
  for (const f of files) {
    if (seen.has(f)) continue;
    const stack = [f];
    const comp = [];
    seen.add(f);
    while (stack.length) {
      const x = stack.pop();
      comp.push(x);
      for (const y of [...out.get(x), ...inn.get(x)]) if (!seen.has(y)) { seen.add(y); stack.push(y); }
    }
    components.push(comp.sort());
  }
  components.sort((a, b) => b.length - a.length);
  const orphans = files.filter((f) => out.get(f).size === 0 && inn.get(f).size === 0);
  const edges = [...out.values()].reduce((a, s) => a + s.size, 0);
  return { idx, out, inn, unresolved, ambiguous, components, orphans, links, edges };
}

/** Kökten (ör. MAP) yönlü erişilebilen notlar. */
export function reachable(graph, roots) {
  const seen = new Set();
  const stack = roots.filter((r) => graph.out.has(r));
  for (const r of stack) seen.add(r);
  while (stack.length) {
    const x = stack.pop();
    for (const y of graph.out.get(x)) if (!seen.has(y)) { seen.add(y); stack.push(y); }
  }
  return seen;
}

/**
 * Bloğun eski içinden, üretecin yazmadığı elle yazılmış `## ` bölümlerini ayırır (md koruma): blok yeniden üretilirken bu bölümler
 * silinmesin diye bloğun önüne taşınır. Bir bölüm = yeni gövdede olmayan `## ` başlığından sonraki başlığa/bloğun sonuna kadar olan satırlar.
 * Yalnız bu başlık biçiminde yabancı metin kurtarılır; üretilen satırlar (`- ` maddeleri vb.) her zaman yeniden yazılır.
 */
export function foreignSections(oldInner, newBody) {
  const keep = [];
  const lines = oldInner.split("\n");
  const fresh = new Set(newBody.split("\n").map((l) => l.trim()));
  let cur = null;
  for (const l of lines) {
    if (/^## /.test(l)) { cur = fresh.has(l.trim()) ? null : [l]; if (cur) keep.push(cur); continue; }
    if (cur) cur.push(l);
  }
  return keep.map((sec) => sec.join("\n").replace(/\s+$/, "")).filter((x) => x.split("\n").length > 1);
}

/** İşaretli bloğu (<!-- ad:start --> … <!-- ad:end -->) değiştirir; yoksa sona (ya da `where` işlevinin verdiği konuma) ekler.
 *  opts.keepForeign: blok içine elle yazılmış `## ` bölümlerini silmek yerine bloğun önüne taşır (opts.onKept(bölümSayısı) çağrılır). */
export function upsertBlock(text, name, body, where, opts = {}) {
  const start = `<!-- ${name}:start -->`;
  const end = `<!-- ${name}:end -->`;
  const block = `${start}\n${body.replace(/\s+$/, "")}\n${end}`;
  const i = text.indexOf(start);
  const j = text.indexOf(end);
  if (i >= 0 && j > i) {
    let head = text.slice(0, i);
    if (opts.keepForeign) {
      const kept = foreignSections(text.slice(i + start.length, j), body);
      if (kept.length) { head = head.replace(/\s*$/, "") + "\n\n" + kept.join("\n\n") + "\n\n"; if (opts.onKept) opts.onKept(kept.length); }
    }
    return head + block + text.slice(j + end.length);
  }
  // Yetim işaret (bölme/taşıma sırasında bloğun yarısı kopmuş): temizlenmezse her üretimde yeni blok birikir (idempotent olmaz)
  text = text.split(end).join("").split(start).join("");
  if (where) return where(text, block);
  return text.replace(/\s*$/, "") + "\n\n" + block + "\n";
}

/** Bloğu kaldırır (yoksa metin aynen döner). */
export function removeBlock(text, name) {
  const start = `<!-- ${name}:start -->`;
  const end = `<!-- ${name}:end -->`;
  const i = text.indexOf(start);
  const j = text.indexOf(end);
  if (i < 0 || j < i) return text;
  return (text.slice(0, i).replace(/\s*$/, "") + "\n" + text.slice(j + end.length).replace(/^\s*/, "\n")).replace(/\n{3,}/g, "\n\n");
}

/** Ön yazı (YAML) içinden basit alanlar: tek satır dizi [a, b] ya da metin. */
export function frontmatter(text) {
  const m = /^﻿?---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  const fm = {};
  if (!m) return fm;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (!kv) continue;
    const v = kv[2].trim();
    if (v.startsWith("[") && v.endsWith("]")) {
      fm[kv[1]] = v.slice(1, -1).split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
    } else fm[kv[1]] = v.replace(/^["']|["']$/g, "");
  }
  return fm;
}

/** Metnin ilgili olduğu aksiyonlar: aksiyonun tetikleyici sözcükleri (büyük/küçük harf ve Türkçe İ/ı duyarsız) metinde geçiyorsa. */
const lowTr = (s) => String(s).toLocaleLowerCase("tr");
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Tetikleyici sözcük regex'i: sözcük başında; 3 harfli tam sözcük ("ses" ≠ "sessiz"), uzunlar ek alabilir ("ajanı"). */
function triggerRe(w) {
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escRe(w)}${w.length <= 3 ? "(?![\\p{L}\\p{N}])" : ""}`, "u");
}
const usable = (trg) => { const w = lowTr(trg).trim(); return w.length >= 3 ? w : null; };

/** Metni aksiyonlarla eşler: tetikleyici sözcükleri (aksiyon ön yazısı `triggers`) puanlanır; en iyi `limit` aksiyon adı. skip: yok sayılan tetikleyiciler. */
export function matchActions(text, actions, limit = 3, skip = new Set()) {
  const t = lowTr(stripNonLinks(text));
  const scored = [];
  for (const a of actions) {
    let score = 0;
    for (const trg of a.triggers) {
      const w = usable(trg);
      if (!w || skip.has(w)) continue;
      if (triggerRe(w).test(t)) score += w.length > 5 ? 2 : 1;
    }
    if (score) scored.push({ name: a.name, score });
  }
  return scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).slice(0, limit).map((x) => x.name);
}

/**
 * Bir not kümesi için eşleyici: kümenin çoğunda geçen tetikleyiciler (ör. "claude", "oturum") ayırt edici değildir, yok sayılır
 * (belge sıklığı > maxShare, küme en az 8 not). Aksiyon adı tetikleyicisi her zaman kalır. Dönen: (metin) → aksiyon adları.
 */
export function actionMatcher(actions, corpus, { limit = 3, maxShare = 0.35 } = {}) {
  const skip = new Set();
  if (corpus.length >= 8) {
    const texts = corpus.map((x) => lowTr(stripNonLinks(x)));
    const names = new Set(actions.map((a) => lowTr(a.name.replace(/-/g, " "))));
    for (const w of new Set(actions.flatMap((a) => a.triggers.map(usable).filter(Boolean)))) {
      if (names.has(w)) continue;
      const re = triggerRe(w);
      const df = texts.filter((t) => re.test(t)).length;
      if (df / texts.length > maxShare) skip.add(w);
    }
  }
  const fn = (text) => matchActions(text, actions, limit, skip);
  fn.skipped = skip;
  return fn;
}

/** Kabul edilmiş (elle incelenmiş) kayıtlardan yeniden inceleme zamanı gelenler. Girdi: [{ label, on: "GG.AA.YYYY" }]; tarihi okunamayan kayıt da "geçersiz" sayılıp döner. */
export const ACCEPT_REVIEW_DAYS = 180;
export function dueForReview(entries, now = new Date(), days = ACCEPT_REVIEW_DAYS) {
  const out = [];
  for (const e of entries) {
    const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(String(e.on || ""));
    if (!m) { out.push({ label: e.label, on: e.on ?? "", age: null }); continue; }
    const t = Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
    const age = Math.floor((now.getTime() - t) / 86400000);
    if (!Number.isFinite(age) || age > days) out.push({ label: e.label, on: e.on, age });
  }
  return out;
}

/** Markdown'dan görünen metin (tuval kutusunda çizilen): bağlantı sözdizimi, kalın/kod işaretleri ve başlık # işaretleri atılır. */
export function renderedText(md) {
  return String(md).replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2").replace(/\[\[([^\]]*)\]\]/g, "$1").replace(/[*`]/g, "").replace(/^#+\s*/gm, "");
}

/**
 * Tuval metin kutusu için yükseklik tahmini (px). Obsidian taşan metni kırpar, bu yüzden kutu metne göre büyür.
 * Parametreler gerçek Obsidian 1.15 ölçümüyle uyduruldu (`npm run obsidian:live`): 16 px yazı, ~8 px/karakter, gövde satırı 24 px,
 * başlık satırı 32 px, boş satır yarım satır, kelime kaydırma payı %5, alt+üst iç boşluk 44 px. Ölçülen en dar pay +7 px.
 */
export function nodeHeight(text, width, { charW = 8, lineH = 24, headH = 32, pad = 44, min = 100 } = {}) {
  const cpl = Math.max(8, Math.floor(((width - 40) / charW) * 0.95));
  let body = 0, head = 0;
  for (const raw of String(text).split("\n")) {
    const t = renderedText(raw);
    if (t.trim() === "") { body += 0.5; continue; }
    const n = Math.ceil(t.length / cpl);
    if (/^#+\s/.test(raw)) head += n; else body += n;
  }
  return Math.max(min, Math.ceil(body * lineH + head * headH + pad));
}
