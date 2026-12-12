#!/usr/bin/env node
// Obsidian kasası bağlantı sistemi: tüm md notlarını tek, bağlı bir grafikte tutar ve her turda kendini günceller.
//   node scripts/vault.mjs            → üretilen blokları yazar (yalnız değişen dosyalar; Obsidian gereksiz yeniden indekslemez)
//   node scripts/vault.mjs --check    → bloklar güncel mi, grafik tek parça mı, yetim/çözülemeyen/belirsiz bağlantı var mı (çıkış 1)
//   node scripts/vault.mjs --stats    → grafik özeti (JSON)
// Ürettikleri (elle düzenleme; işaretli bloklar dışı serbest):
//   docs/brain/MAP.md                    kasa haritası: tüm katmanların girişi + haritadan erişilemeyen notlar kendiliğinden listelenir
//   durum.d/README.md       vault:index  devir notları (yeniden eskiye) → içeriğine göre ilgili aksiyonlar (aksiyon tetikleyicileri)
//   changelog.d/README.md   vault:index  sürüm notu parçaları (etiket + başlık) → ilgili aksiyonlar
//   docs/brain/actions/*.md vault:links  ön yazıdaki reads/writes gerçek bağlantı olur + ilgili kullanıcı (wiki) sayfaları
//   docs/wiki/*.md          vault:lang   TR ↔ EN dil geçişi (GitHub wiki biçimi [metin](Sayfa); yorum işaretleri wikide görünmez)
// Çağıran: scripts/brain.mjs (üretim ve --check), dolayısıyla Stop hook ve CI. Ağ yok. Kural: docs/brain/actions/obsidian.md
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { makeIgnore } from "./obsidian-lib.mjs";
import { buildGraph, frontmatter, matchActions, reachable, upsertBlock } from "./vault-lib.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const MAP_FILE = "docs/brain/MAP.md";

// Kullanıcı belgesi (wiki) eşleşmeleri: TR ↔ EN çiftleri ve aksiyon → wiki sayfaları
export const WIKI_PAIRS = [
  ["Home", "Home-EN"], ["Kurulum", "Installation"], ["Yerel-Yapay-Zeka", "Local-AI"], ["Editor-ve-Gezgin", "Editor-and-Explorer"],
  ["Terminal-ve-Calistirma", "Terminal-and-Run"], ["Git-ve-GitHub", "Git-and-GitHub"], ["Yapay-Zeka-Asistani", "AI-Assistant"],
  ["Kisayollar", "Shortcuts"], ["Gizlilik-ve-Guvenlik", "Privacy-and-Security"], ["SSS", "FAQ"],
];
const WIKI_META = new Set(["_Sidebar", "_Footer"]);
export const ACTION_WIKI = {
  "ai-assistant": ["Yapay-Zeka-Asistani", "Yerel-Yapay-Zeka"], mcp: ["Yapay-Zeka-Asistani"], explorer: ["Editor-ve-Gezgin"],
  "text-buffer": ["Editor-ve-Gezgin"], preview: ["Editor-ve-Gezgin"], terminal: ["Terminal-ve-Calistirma"], debugging: ["Terminal-ve-Calistirma"],
  testing: ["Terminal-ve-Calistirma"], "git-github": ["Git-ve-GitHub"], "source-control": ["Git-ve-GitHub"], "merge-conflicts": ["Git-ve-GitHub"],
  "search-palette": ["Kisayollar"], "security-kvkk": ["Gizlilik-ve-Guvenlik"], analytics: ["Gizlilik-ve-Guvenlik"], updates: ["Kurulum"],
  release: ["Kurulum"], "remote-ssh": ["Terminal-ve-Calistirma"], wiki: ["Home", "SSS", "_Sidebar"], settings: ["Kisayollar"],
};

// Wiki dışı, aksiyona ait notlar (beceri, şablon, sunucu README'leri): aksiyonun bağlantı bloğunda listelenir
export const ACTION_NOTES = {
  release: [".claude/skills/nova-release/SKILL.md"], versioning: [".claude/skills/nova-release/SKILL.md"],
  "ci-cd": [".github/pull_request_template.md"], "qa-agile": [".github/pull_request_template.md"],
  "sync-deploy": ["server/deploy/README.md"], analytics: ["server/analytics-deploy/README.md"],
  "ui-design": ["src/assets/brands/README.md"], mcp: ["src/assets/brands/README.md"],
};

// Obsidian grafik görünümü: katman renkleri (ilk eşleşen grup kazanır) ve filtresiz tam görünüm. Yalnız bu anahtarlar yönetilir;
// yakınlaştırma, kuvvetler ve düğüm boyutu kullanıcıda kalır (Obsidian açıkken onları kendisi yazar).
const C = (hex) => ({ a: 1, rgb: parseInt(hex, 16) });
export const GRAPH_MANAGED = {
  search: "",
  showOrphans: true,
  hideUnresolved: false,
  showTags: false,
  colorGroups: [
    { query: "file:MAP", color: C("ffffff") }, // harita (merkez)
    { query: "path:docs/brain/actions", color: C("6362ff") }, // aksiyonlar
    { query: "path:docs/brain/qa", color: C("ec4899") }, // kalite
    { query: "path:docs/brain", color: C("ffb347") }, // beyin (karar, proje, durum, sürümler)
    { query: "path:docs/wiki", color: C("14b8a6") }, // kullanıcı belgeleri
    { query: "path:release-notes", color: C("707070") }, // sürüm notları
    { query: "path:durum.d", color: C("a78bfa") }, // devir notları
    { query: "path:changelog.d", color: C("f97316") }, // yayımlanmamış sürüm notları
    { query: "file:CLAUDE OR file:AGENT OR file:README OR file:SECURITY OR file:PRIVACY OR file:CHANGELOG", color: C("4caf50") }, // kök belgeler
  ],
};
const GRAPH_FILE = ".obsidian/graph.json";

const LANG_LABEL = { tr: "English", en: "Türkçe" };
const pairOf = (name) => { for (const [tr, en] of WIKI_PAIRS) { if (name === tr) return { other: en, lang: "tr" }; if (name === en) return { other: tr, lang: "en" }; } return null; };

/** Kasadaki md notları (git'te izlenen + izlenmeyen, .gitignore ve Obsidian "Excluded files" hariç). */
export function listNotes(root = ROOT) {
  let filters = [];
  try { filters = JSON.parse(readFileSync(join(root, ".obsidian/app.json"), "utf8")).userIgnoreFilters ?? []; } catch { /* ayar yok */ }
  const ig = makeIgnore(filters);
  const out = execFileSync("git", ["-c", "core.quotepath=off", "ls-files", "-co", "--exclude-standard", "--", "*.md"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });
  return [...new Set(out.split(/\r?\n/).filter(Boolean))].filter((f) => !ig(f) && existsSync(join(root, f))).sort();
}

/**
 * Benzersiz bağlantı: ad tek ise [[ad|etiket]], değilse yol nitelikli [[yol/ad|etiket]]. Kökteki dosyanın adı başka klasörlerde de varsa
 * (README) yol nitelikli wikilink de belirsiz kalır: kaynağa göre göreli markdown bağlantısı yazılır.
 */
function linker(files) {
  const count = new Map();
  for (const f of files) { const n = basename(f, ".md").toLowerCase(); count.set(n, (count.get(n) || 0) + 1); }
  return (file, label, from = "") => {
    const n = basename(file, ".md");
    if (count.get(n.toLowerCase()) === 1) return label && label !== n ? `[[${n}|${label}]]` : `[[${n}]]`;
    if (!file.includes("/")) {
      const up = from.includes("/") ? "../".repeat(from.split("/").length - 1) : "";
      return `[${label || n}](${up}${file.replace(/ /g, "%20")})`;
    }
    return `[[${file.replace(/\.md$/i, "")}|${label || n}]]`;
  };
}

/** Ön yazıdaki ad → dosya: tam harf eşleşmesi önce (AUDIT ≠ audit), sonra tek eşleşen. */
function nameResolver(files) {
  return (name) => {
    const exact = files.filter((f) => basename(f, ".md") === name);
    if (exact.length === 1) return exact[0];
    const ci = files.filter((f) => basename(f, ".md").toLowerCase() === String(name).toLowerCase());
    return ci.length === 1 ? ci[0] : null;
  };
}

const stampDate = (name) => { const m = /^(\d{4})(\d{2})(\d{2})-/.exec(name); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
const slugOf = (name) => name.replace(/\.md$/, "").replace(/^\d{8}-\d{6}-/, "").replace(/-[0-9a-f]{4}$/, "");
const NL = (s) => (s.includes("\r\n") ? "\r\n" : "\n");
const toLf = (s) => s.replace(/\r\n/g, "\n");
const back = (s, nl) => (nl === "\n" ? s : s.replace(/\n/g, nl));

/**
 * Tüm üretimi bellekte yapar. Dönen: { writes: Map<dosya, yeni içerik>, files, graph, warnings }.
 * read: dosya içeriği (test için değiştirilebilir).
 */
export function plan({ root = ROOT, files = listNotes(root), read = (f) => readFileSync(join(root, f), "utf8") } = {}) {
  const writes = new Map();
  const warnings = [];
  const cur = (f) => (writes.has(f) ? writes.get(f) : existsSync(join(root, f)) || files.includes(f) ? read(f) : "");
  const set = (f, text) => { if (text !== cur(f)) writes.set(f, text); };
  const all = files.includes(MAP_FILE) ? files : [...files, MAP_FILE].sort();
  const wl = linker(all);
  const byName = nameResolver(all);

  // ---- aksiyonlar (ön yazı)
  const actionFiles = all.filter((f) => /^docs\/brain\/actions\/[^/]+\.md$/.test(f));
  const actions = actionFiles.map((f) => {
    const fm = frontmatter(read(f));
    const name = basename(f, ".md");
    return { file: f, name, reads: fm.reads || [], writes: fm.writes || [], triggers: [name.replace(/-/g, " "), ...(fm.triggers || [])], purpose: fm.purpose || "" };
  });
  const actLink = (name) => { const a = actions.find((x) => x.name === name); return a ? wl(a.file, name) : null; };

  // ---- aksiyon blokları: reads/writes → bağlantı, wiki sayfaları
  for (const a of actions) {
    const refs = (list) => list.map((n) => { const f = byName(n); if (!f) warnings.push(`${a.file}: '${n}' bir nota çözülmüyor`); return f ? wl(f, n) : null; }).filter(Boolean);
    const lines = ["## Bağlantılar (otomatik)", ""];
    const r = refs(a.reads); const w = refs(a.writes);
    if (r.length) lines.push(`- **Okur:** ${r.join(" · ")}`);
    if (w.length) lines.push(`- **Yazar:** ${w.join(" · ")}`);
    const wiki = (ACTION_WIKI[a.name] || []).flatMap((tr) => { const p = pairOf(tr); return p ? [tr, p.other] : [tr]; })
      .map((n) => all.find((f) => f === `docs/wiki/${n}.md`)).filter(Boolean);
    const extra = (ACTION_NOTES[a.name] || []).filter((f) => all.includes(f));
    if (extra.length) lines.push(`- **İlgili notlar:** ${extra.map((f) => wl(f, f.startsWith(".claude/") ? "nova-release becerisi" : f.startsWith(".github/") ? "PR şablonu" : dirname(f) + "/README")).join(" · ")}`);
    if (wiki.length) lines.push(`- **Kullanıcı belgesi:** ${wiki.map((f) => wl(f)).join(" · ")}`);
    lines.push(`- **Harita:** ${wl(MAP_FILE, "MAP")}`);
    const raw = read(a.file);
    const nl = NL(raw);
    set(a.file, back(upsertBlock(toLf(raw), "vault:links", lines.join("\n")), nl));
  }

  // ---- dizinler: durum.d ve changelog.d
  const indexOf = (dir, title, describe) => {
    const readme = `${dir}/README.md`;
    if (!all.includes(readme)) return;
    const notes = all.filter((f) => f.startsWith(dir + "/") && !/\/README\.md$/i.test(f)).sort().reverse();
    const lines = [`## ${title} (otomatik)`, ""];
    if (!notes.length) lines.push("_Şu an parça yok._");
    for (const f of notes) {
      const text = read(f);
      const rel = matchActions(text, actions).map(actLink).filter(Boolean);
      lines.push(`- ${wl(f, describe(f, text))}${rel.length ? ` → ${rel.join(" · ")}` : ""}`);
    }
    lines.push("", `Bağlam: ${wl(MAP_FILE, "MAP")}`);
    const raw = cur(readme);
    set(readme, back(upsertBlock(toLf(raw), "vault:index", lines.join("\n")), NL(raw)));
  };
  indexOf("durum.d", "Notlar", (f) => `${stampDate(basename(f))} · ${slugOf(basename(f))}`);
  indexOf("changelog.d", "Parçalar", (f, text) => {
    const m = /^- \[(\w+)\]\s*\*\*([^*]+?):?\*\*/m.exec(text);
    return m ? `${m[1]} · ${m[2].replace(/[[\]|]/g, "").trim()}` : slugOf(basename(f));
  });

  // ---- wiki dil geçişi (yalnız çiftli sayfalar; Home ↔ Home-EN zaten bağlıdır ama tutarlılık için onlar da)
  for (const f of all.filter((x) => /^docs\/wiki\/[^/]+\.md$/.test(x))) {
    const n = basename(f, ".md");
    if (WIKI_META.has(n)) continue;
    const p = pairOf(n);
    if (!p) { warnings.push(`${f}: TR/EN çifti tanımlı değil (scripts/vault.mjs WIKI_PAIRS)`); continue; }
    if (!all.includes(`docs/wiki/${p.other}.md`)) { warnings.push(`${f}: karşılık sayfa yok (${p.other})`); continue; }
    const raw = read(f);
    set(f, back(upsertBlock(toLf(raw), "vault:lang", `---\n🌐 [${LANG_LABEL[p.lang]}](${p.other})`), NL(raw)));
  }

  // ---- MAP: katman girişleri + haritadan erişilemeyen notlar (yeni dosyalar kendiliğinden bağlanır)
  const has = (f) => all.includes(f);
  const L = (f, label) => (has(f) ? wl(f, label, MAP_FILE) : null);
  const join2 = (xs) => xs.filter(Boolean).join(" · ");
  const rootDocs = ["README.md", "AGENT.md", "CLAUDE.md", "SECURITY.md", "PRIVACY.md", "CHANGELOG.md"].map((f) => L(f, basename(f, ".md")));
  const brain = ["BRAIN", "PROJECT", "DECISIONS", "BACKLOG", "STATE", "LOG", "AUDIT", "VERSIONS", "DOCKER"].map((n) => L(`docs/brain/${n}.md`, n));
  const qa = all.filter((f) => f.startsWith("docs/brain/qa/")).map((f) => wl(f));
  const wikiTr = WIKI_PAIRS.map(([tr]) => L(`docs/wiki/${tr}.md`));
  const wikiEn = WIKI_PAIRS.map(([, en]) => L(`docs/wiki/${en}.md`));
  const wikiMeta = [...WIKI_META].map((n) => L(`docs/wiki/${n}.md`));
  const releases = all.filter((f) => /^release-notes\/v\d+\.\d+\.\d+\.md$/.test(f))
    .sort((a, b) => { const v = (s) => basename(s, ".md").slice(1).split(".").map(Number); const x = v(a), y = v(b); return y[0] - x[0] || y[1] - x[1] || y[2] - x[2]; });
  const head = [
    "---",
    "tags: [harita]",
    "---",
    "# Kasa haritası",
    "",
    "> `scripts/vault.mjs` üretir (`npm run brain` / Stop hook); **elle düzenleme**. Her not bu haritadan en çok birkaç adımda erişilir; erişilemeyen yeni notlar en altta kendiliğinden listelenir. Kural: " + (actLink("obsidian") || "obsidian") + ".",
    "",
    "## Beyin",
    `- **Başla:** ${join2(brain.slice(0, 4))}`,
    `- **Üretilen:** ${join2(brain.slice(4))}`,
    `- **Aksiyonlar:** ${actions.length} oyun kitabı, liste ${L("docs/brain/BRAIN.md", "BRAIN")} içinde`,
    qa.length ? `- **Kalite (QA):** ${qa.join(" · ")}` : null,
    "",
    "## Kök belgeler",
    `- ${join2(rootDocs)}`,
    "",
    "## Kullanıcı belgeleri (wiki)",
    `- **Türkçe:** ${join2(wikiTr)}`,
    `- **English:** ${join2(wikiEn)}`,
    wikiMeta.some(Boolean) ? `- **Wiki çerçevesi:** ${join2(wikiMeta)}` : null,
    "",
    "## Sürüm ve devir",
    `- **Sürümler:** ${join2([L("docs/brain/VERSIONS.md", "VERSIONS"), ...releases.slice(0, 3).map((f) => wl(f))])}${releases.length > 3 ? ` (tümü VERSIONS içinde, ${releases.length} sürüm)` : ""}`,
    `- **Yayımlanmamış sürüm notları:** ${join2([L("changelog.d/README.md", "changelog.d"), L("CHANGELOG.md", "CHANGELOG")])}`,
    `- **Devir notları:** ${join2([L("durum.d/README.md", "durum.d"), L("AGENT.md", "AGENT")])}`,
  ].filter((x) => x !== null);

  // Erişilebilirlik: üretilen blokları da hesaba katmak için grafiği yazılacak içerikle kur
  const readPlanned = (f) => (f === MAP_FILE ? head.join("\n") : cur(f));
  const g0 = buildGraph(all, readPlanned);
  const seen = reachable(g0, [MAP_FILE]);
  const loose = all.filter((f) => !seen.has(f) && f !== MAP_FILE);
  const body = [...head];
  if (loose.length) {
    body.push("", "## Diğer notlar", "", "_Haritadaki katmanlardan erişilemeyen notlar (yeni belge, şablon, alt klasör README'si). Uygun aksiyondan ya da belgeden bağlantı verilirse buradan kalkar._", "");
    const byDir = new Map();
    for (const f of loose) { const d = f.includes("/") ? f.slice(0, f.lastIndexOf("/")) : "(kök)"; if (!byDir.has(d)) byDir.set(d, []); byDir.get(d).push(f); }
    for (const [d, fs] of [...byDir].sort()) body.push(`- \`${d}\`: ${fs.map((f) => wl(f)).join(" · ")}`);
  }
  const mapText = body.join("\n") + "\n";
  const oldMap = existsSync(join(root, MAP_FILE)) ? read(MAP_FILE) : "";
  if (toLf(oldMap) !== mapText) writes.set(MAP_FILE, back(mapText, oldMap ? NL(oldMap) : "\n"));

  // ---- grafik görünümü (yönetilen anahtarlar; geri kalan kullanıcı ayarı korunur)
  if (existsSync(join(root, GRAPH_FILE))) {
    let g = {};
    try { g = JSON.parse(read(GRAPH_FILE)); } catch { warnings.push(`${GRAPH_FILE} geçersiz JSON; yeniden yazılıyor`); }
    const same = Object.entries(GRAPH_MANAGED).every(([k, v]) => JSON.stringify(g[k]) === JSON.stringify(v));
    if (!same) writes.set(GRAPH_FILE, JSON.stringify({ ...g, ...GRAPH_MANAGED }, null, 2) + "\n");
  }

  const finalRead = (f) => (writes.has(f) ? writes.get(f) : read(f));
  const graph = buildGraph(all, finalRead);
  if (loose.length) warnings.push(`haritadan doğrudan erişilemeyen ${loose.length} not "Diğer notlar" altında: ${loose.join(", ")}`);
  return { writes, files: all, graph, warnings, loose };
}

export function stats(p) {
  const g = p.graph;
  return { notes: p.files.length, links: g.links, edges: g.edges, components: g.components.length, orphans: g.orphans.length, unresolved: g.unresolved.length, ambiguous: g.ambiguous.length, loose: p.loose.length };
}

/** Denetim hataları (boş = tamam). */
export function graphDrift(p) { return p.writes.has(GRAPH_FILE); }

export function problems(p) {
  const errors = [];
  for (const f of p.writes.keys()) {
    if (f === GRAPH_FILE) continue; // Obsidian açıkken kendi bellekteki ayarı geri yazabilir: uyarı (aşağıda), hata değil
    errors.push(`üretilen bağlantı bloğu eski: ${f} (npm run brain ya da node scripts/vault.mjs)`);
  }
  const g = p.graph;
  if (g.components.length > 1) errors.push(`kasa grafiği ${g.components.length} parçaya bölünmüş; ana parça dışı: ${g.components.slice(1).map((c) => c.join("+")).join(" | ")}`);
  for (const o of g.orphans) errors.push(`yetim not (hiç bağlantı yok): ${o}`);
  for (const u of g.unresolved) errors.push(`çözülemeyen bağlantı: ${u.from} → [[${u.target}]]`);
  for (const a of g.ambiguous) errors.push(`belirsiz bağlantı: ${a.from} → ${a.target} (${a.hits.join(" | ")})`);
  return errors;
}

// ---------- komut satırı
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = new Set(process.argv.slice(2));
  const quiet = args.has("--quiet");
  const t0 = Date.now();
  const p = plan();
  if (args.has("--stats")) { console.log(JSON.stringify({ ...stats(p), pending: [...p.writes.keys()], warnings: p.warnings }, null, 2)); process.exit(0); }
  if (args.has("--check")) {
    for (const w of p.warnings) console.log(`uyarı: ${w}`);
    if (graphDrift(p)) console.log(`uyarı: ${GRAPH_FILE} renk grupları/filtresi beklenenden farklı (Obsidian açıkken eski ayarı geri yazmış olabilir): npm run brain, sonra Obsidian'da "Reload app without saving"`);
    const errs = problems(p);
    for (const e of errs) console.error(`HATA: ${e}`);
    const s = stats(p);
    if (!quiet || errs.length) console.log(`Kasa grafiği: ${s.notes} not, ${s.edges} bağlantı, ${s.components} parça, ${s.orphans} yetim (${Date.now() - t0} ms)`);
    process.exit(errs.length ? 1 : 0);
  }
  for (const [f, text] of p.writes) writeFileSync(join(ROOT, f), text);
  const s = stats(p);
  if (!quiet) {
    console.log(`Kasa grafiği: ${s.notes} not, ${s.edges} bağlantı, ${s.components} parça, ${s.orphans} yetim; ${p.writes.size} dosya güncellendi (${Date.now() - t0} ms)`);
    for (const w of p.warnings) console.log(`  uyarı: ${w}`);
  }
}
