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
//   docs/brain/details/*.md vault:links  ayrıntı notu ↔ üst aksiyon (ön yazı parent)
//   docs/brain/DECISIONS.md vault:archive en yeni DECISIONS_KEEP kayıt kalır, eskiler aylık docs/brain/decisions/karar-YYYY-MM.md'ye taşınır
//   ön yazı `type`          aksiyon / ayrinti / karar / harita (grafik renkleri ve Bases tabloları türe göre süzer)
//   docs/brain/MAP.canvas   kasa tuvali (katmanlar ve akış); yalnız anlam değişince yazılır
//   yoksa oluşturulanlar    Bases tabloları (docs/brain/bases/*.base), şablonlar (docs/brain/sablonlar/), gelen kutusu (docs/brain/notlar/)
// Çağıran: scripts/brain.mjs (üretim ve --check), dolayısıyla Stop hook ve CI. Ağ yok. Kural: docs/brain/actions/obsidian.md
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { makeIgnore } from "./obsidian-lib.mjs";
import { INVENTORY as EGRESS_INVENTORY, parseInventory } from "./egress-scan.mjs";
import { actionMatcher, buildGraph, frontmatter, nodeHeight, reachable, removeBlock, stripHtmlComments, upsertBlock } from "./vault-lib.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const MAP_FILE = "docs/brain/MAP.md";
export const CODE_MAP_FILE = "docs/brain/KOD-HARITASI.md";
export const RELEASE_MAP_FILE = "docs/brain/SURUM-HARITASI.md";
/** BACKLOG.md tablo satırlarının (KİMLİK | … | Durum) durum sözlüğü: giderildi, kabul, kısmen, yapılmadı, açık. Saf, testli. */
export function backlogStats(text) {
  const by = {};
  let total = 0;
  for (const line of String(text).split(/\r?\n/)) {
    if (!/^\|\s*[A-Z]{1,4}-\d+\s*\|/.test(line)) continue;
    const cells = line.split("|").map((c) => c.trim());
    const st = (cells[cells.length - 2] || "").toLowerCase();
    const key = /^(giderildi|kabul|kısmen|yapılmadı|açık)/.exec(st)?.[1] ?? "belirsiz";
    by[key] = (by[key] || 0) + 1; total++;
  }
  return { total, by };
}
export const PANO_FILE = "docs/brain/PANO.md";
export const CANVAS_FILE = "docs/brain/MAP.canvas";
export const CODE_CANVAS_FILE = "docs/brain/KOD.canvas";
/** Üretilen tema tuvalleri: dosya → [üretici adı, MAP.md'deki açıklama]. Hepsi anlam değişmedikçe yeniden yazılmaz. */
export const THEME_CANVASES = {
  "docs/brain/AKIS.canvas": ["buildFlowCanvas", "bir turun yaşam döngüsü: istem → çalışma → belgeleme → gönderim"],
  "docs/brain/SURUM.canvas": ["buildReleaseCanvas", "son sürümler ve yayın hattı (changelog parçasından GitHub Release'e)"],
  "docs/brain/GUVEN.canvas": ["buildTrustCanvas", "güvenlik kapıları ve dışarıya veri giden yollar"],
  "docs/brain/TEST.canvas": ["buildTestCanvas", "aksiyon ↔ onu koruyan testler (ön yazıdaki enforcedBy'dan sayılır; hiçbir aksiyonda anılmayan test görünür)"],
  "docs/brain/RAPOR.canvas": ["buildReportCanvas", "rapor üreten araçlar: tetikleyici → üretici → çıktı → sahibi aksiyon"],
  "docs/brain/IPC.canvas": ["buildIpcCanvas", "preload köprüsü → ana süreç konularındaki IPC kanalları ve onları izleyen aksiyonlar (koddan sayılır)"],
  "docs/brain/ISAKISI.canvas": ["buildWorkflowCanvas", "GitHub Actions iş akışları: her push/PR, zamanlı, olay zinciri (gizli anahtarın yalnız adı; koddan sayılır)"],
  "docs/brain/BOT.canvas": ["buildBotCanvas", "bot PR hattı: kendi PR açan iş akışları, belirteç türü ve zorunlu kontroller"],
  "docs/brain/KARAR.canvas": ["buildDecisionTimeline", "karar zaman çizelgesi: ay başına karar sayısı ve en yeni başlıklar"],
  "docs/brain/VERI.canvas": ["buildEgressCanvas", "dış istek konakları türüne göre (taslak; hukuki onay değildir, KVKK tablosu security-kvkk notunda)"],
};
export const DECISIONS_FILE = "docs/brain/DECISIONS.md";
export const DECISIONS_DIR = "docs/brain/decisions";
export const DECISIONS_KEEP = 30;
export const DETAILS_DIR = "docs/brain/details";
export const TEMPLATES_DIR = "docs/brain/sablonlar";
export const INBOX_DIR = "docs/brain/notlar";
export const BASES_DIR = "docs/brain/bases";
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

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
    { query: "[status:bayat]", color: C("64748b") }, // bayat işaretli notlar (F6): soluk kurşun, her türün önünde
    { query: "[type:harita]", color: C("0ea5e9") }, // harita (merkez); beyaz açık temada görünmezdi (kontrast 1.0), gök mavisi iki temada da seçilir
    { query: "[type:aksiyon]", color: C("6362ff") }, // aksiyonlar
    { query: "[type:ayrinti]", color: C("3b82f6") }, // aksiyon ayrıntı notları (orta ton: açık ve koyu temada kontrast >= 3)
    { query: "[type:rehber]", color: C("059669") }, // rehber notlar (mimari, sözlük)
    { query: "[type:karar] OR file:DECISIONS", color: C("d97706") }, // karar günlüğü ve arşivi
    { query: "path:docs/brain/qa", color: C("ec4899") }, // kalite
    { query: "path:docs/brain/notlar", color: C("c084fc") }, // elle yazılan notlar (gelen kutusu, taslaklar)
    { query: "path:server OR path:.claude OR path:.github", color: C("94a3b8") }, // altyapı: sunucu, beceri, şablonlar
    { query: "path:docs/brain/sablonlar", color: C("65a30d") }, // şablonlar (kopyalanıp doldurulur)
    { query: "path:docs/brain", color: C("ffb347") }, // beyin (karar, proje, durum, sürümler)
    { query: "path:docs/wiki", color: C("14b8a6") }, // kullanıcı belgeleri
    { query: "path:release-notes", color: C("707070") }, // sürüm notları
    { query: "path:durum.d", color: C("a78bfa") }, // devir notları
    { query: "path:changelog.d", color: C("f97316") }, // yayımlanmamış sürüm notları
    { query: "file:CLAUDE OR file:AGENT OR file:README OR file:SECURITY OR file:PRIVACY OR file:CHANGELOG", color: C("4caf50") }, // kök belgeler
  ],
};
const GRAPH_FILE = ".obsidian/graph.json";
/**
 * Okunabilirlik tohumu (BİR KEZ): ~300 not / ~2000 bağlantılık grafikte Obsidian varsayılanları (kalın çizgi, geç görünen etiket) tuz-biber gibi
 * görünür. Damga dosyası yoksa ya da sürümü eskiyse bu değerler yazılır; sonrasında kullanıcı Obsidian'da ne ayarlarsa kalır (damga sürümü
 * artmadıkça tekrar ezilmez). Renk grupları ve filtre (GRAPH_MANAGED) her zaman yönetilir, kuvvet/boyut yalnız tohumdadır.
 */
export const GRAPH_SEED_FILE = ".obsidian/nova-graph-seed.json";
export const GRAPH_SEED = {
  version: 1,
  values: { textFadeMultiplier: -0.6, nodeSizeMultiplier: 1.15, lineSizeMultiplier: 0.7, linkDistance: 200, repelStrength: 12, centerStrength: 0.45, linkStrength: 1, showArrow: false },
};

const LANG_LABEL = { tr: "English", en: "Türkçe" };
const pairOf = (name) => { for (const [tr, en] of WIKI_PAIRS) { if (name === tr) return { other: en, lang: "tr" }; if (name === en) return { other: tr, lang: "en" }; } return null; };

/** Kasadaki md notları (git'te izlenen + izlenmeyen, .gitignore ve Obsidian "Excluded files" hariç). */
// Beta sürüm notları (release-notes/vX.Y.Z-beta.N.md) yalnız `beta/*` dallarında bulunur, VERSIONS'a yazılmaz; kasa grafiğine girmez (yetim sayılmasın)
const BETA_NOTE = /^release-notes\/v\d+\.\d+\.\d+-[A-Za-z]+\.\d+\.md$/;
export function listNotes(root = ROOT) {
  let filters = [];
  try { filters = JSON.parse(readFileSync(join(root, ".obsidian/app.json"), "utf8")).userIgnoreFilters ?? []; } catch { /* ayar yok */ }
  const ig = makeIgnore(filters);
  const out = execFileSync("git", ["-c", "core.quotepath=off", "ls-files", "-co", "--exclude-standard", "--", "*.md"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });
  return [...new Set(out.split(/\r?\n/).filter(Boolean))].filter((f) => !ig(f) && !BETA_NOTE.test(f) && existsSync(join(root, f))).sort();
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

/** Ön yazıya `type: x` ekler (yoksa; varsa dokunmaz). Ön yazısız metin aynen döner. LF metin. */
export function ensureType(text, type) {
  const m = /^﻿?---\n([\s\S]*?)\n---\n/.exec(text);
  if (!m || /^type:/m.test(m[1])) return text;
  return text.slice(0, m.index + m[0].length - 5) + `\ntype: ${type}` + text.slice(m.index + m[0].length - 5);
}

/** Ön yazıda `key: value` satırını ayarlar (varsa değiştirir, yoksa kapanıştan önce ekler). Ön yazısız metin aynen döner. LF metin. */
export function setField(text, key, value) {
  const m = /^\uFEFF?---\n([\s\S]*?)\n---\n/.exec(text);
  if (!m) return text;
  const line = `${key}: ${value}`;
  const re = new RegExp(`^${key}:.*$`, "m");
  const fm = re.test(m[1]) ? m[1].replace(re, line) : `${m[1]}\n${line}`;
  return text.slice(0, m.index) + text.slice(m.index, m.index + m[0].length).replace(m[1], fm) + text.slice(m.index + m[0].length);
}

// ---- karar günlüğü: kayıtlar "## GG.AA.YYYY …" başlığıyla başlar
const decKey = (entry) => { const m = /^## (\d{2})\.(\d{2})\.(\d{4})/.exec(entry); return m ? Number(m[3] + m[2] + m[1]) : 99999999; };
const monthOf = (entry) => { const m = /^## \d{2}\.(\d{2})\.(\d{4})/.exec(entry); return m ? `${m[2]}-${m[1]}` : null; };
/** Metni { head, entries } olarak ayırır (vault:archive bloğu ve ön yazı başa dahil değil). LF metin. */
export function splitDecisions(text) {
  const body = removeBlock(text, "vault:archive");
  const i = body.search(/^## /m);
  if (i < 0) return { head: body.replace(/\s*$/, "\n"), entries: [] };
  const entries = body.slice(i).split(/^(?=## )/m).map((e) => e.replace(/\s+$/, "")).filter(Boolean);
  return { head: body.slice(0, i), entries };
}
/** Yeniden eskiye kararlı sıralama (aynı gün: mevcut sıra korunur). */
export const sortDecisions = (entries) => entries.map((e, i) => [e, i]).sort((a, b) => decKey(b[0]) - decKey(a[0]) || a[1] - b[1]).map(([e]) => e);
const archiveName = (ym) => `${DECISIONS_DIR}/karar-${ym}.md`;
const archiveTitle = (ym) => { const [y, m] = ym.split("-"); return `${MONTHS[Number(m) - 1]} ${y}`; };

// ---- yoksa oluşturulan dosyalar (kullanıcı Obsidian'da değiştirirse korunur)
const BASE = (folderFilter, name, order, sortProp, dir = "DESC", extra = "") => `filters:
  and:
    - ${folderFilter}
    - file.ext == "md"
    - file.basename != "README"
${extra}views:
  - type: table
    name: ${name}
    order:
${order.map((o) => `      - ${o}`).join("\n")}
    sort:
      - property: ${sortProp}
        direction: ${dir}
`;
/** Çok görünümlü Base: görünüm başına süzgeç ve gruplama (tek dosyada tüm tablolar; gömülü ya da sekmeyle gezilir). */
const VIEW = (name, filter, order, sort, dir = "ASC", { type = "table", groupBy = null, groupDir = "ASC" } = {}) => `  - type: ${type}
    name: ${name}
    filters:
      and:
        - ${filter}
    order:
${order.map((o) => `      - ${o}`).join("\n")}
${groupBy ? `    groupBy:
      property: ${groupBy}
      direction: ${groupDir}
` : ""}    sort:
      - property: ${sort}
        direction: ${dir}
`;
export const KASA_BASE = `filters:
  and:
    - file.ext == "md"
    - file.basename != "README"
views:
${[
  VIEW("Aksiyonlar", 'file.inFolder("docs/brain/actions")', ["file.name", "purpose", "triggers", "writes", "file.mtime"], "file.name"),
  VIEW("Aksiyon kartları", 'file.inFolder("docs/brain/actions")', ["file.name", "purpose"], "file.name", "ASC", { type: "cards" }),
  VIEW("Test kapsamı", 'file.inFolder("docs/brain/actions")', ["file.name", "enforcedBy", "watches", "file.mtime"], "file.name"),
  VIEW("Ayrıntılar (üst aksiyona göre)", 'file.inFolder("docs/brain/details")', ["file.name", "purpose", "file.size", "file.mtime"], "file.name", "ASC", { groupBy: "parent" }),
  VIEW("Karar arşivi (aya göre)", 'file.inFolder("docs/brain/decisions")', ["file.name", "file.size", "file.mtime"], "file.name", "DESC", { groupBy: "month", groupDir: "DESC" }),
  VIEW("Wiki sayfaları", 'file.inFolder("docs/wiki")', ["file.name", "file.size", "file.mtime"], "file.mtime", "DESC"),
  VIEW("Devir notları", 'file.inFolder("durum.d")', ["file.name", "file.ctime"], "file.ctime", "DESC"),
  VIEW("Sürüm notu parçaları", 'file.inFolder("changelog.d")', ["file.name", "file.ctime"], "file.ctime", "DESC"),
  VIEW("Bayat notlar (en eski üstte)", 'file.inFolder("docs/brain/actions") || file.inFolder("docs/brain/details")', ["file.name", "type", "file.mtime", "file.size"], "file.mtime"),
  VIEW("Bakım (büyükten küçüğe)", 'file.inFolder("docs/brain")', ["file.name", "type", "file.size", "file.mtime"], "file.size", "DESC"),
  VIEW("Bu hafta değişenler (son 7 gün)", 'file.mtime > now() - "7d"', ["file.name", "type", "file.folder", "file.mtime"], "file.mtime", "DESC"),
  VIEW("Kararlar (güncel + arşiv, yeniden eskiye)", 'file.inFolder("docs/brain/decisions") || file.basename == "DECISIONS"', ["file.name", "month", "file.size", "file.mtime"], "file.mtime", "DESC"),
  VIEW("Boyut bütçesi (14 KB üstü aksiyon ve ayrıntı)", '(file.inFolder("docs/brain/actions") || file.inFolder("docs/brain/details")) && file.size > 14000', ["file.name", "parent", "file.size", "file.mtime"], "file.size", "DESC"),
  VIEW("Doğrulama tarihi olanlar (en eski değişen önce)", 'verified != null', ["file.name", "type", "verified", "file.mtime"], "file.mtime", "ASC"),
].join("")}`;
/** Obsidian Özellikler (Properties) türleri: ön yazı alanları panelde doğru türle (liste/metin/etiket) görünür. Kasadaki her ön yazı anahtarı burada tanımlı olmalı (vault.test.cjs denetler). */
export const PROPERTY_TYPES = { action: "text", purpose: "text", "komsu-gerekce": "text", "kaynak-ozeti": "text", status: "text", risk: "text", kvkk: "text", area: "text", verified: "text", type: "text", parent: "text", month: "text", reads: "multitext", writes: "multitext", watches: "multitext", enforcedBy: "multitext", triggers: "multitext", tags: "tags" };
export const TYPES_FILE = ".obsidian/types.json";
export const SEED_FILES = {
  [TYPES_FILE]: JSON.stringify({ types: PROPERTY_TYPES }, null, 2) + "\n",
  [`${BASES_DIR}/Kasa.base`]: KASA_BASE,
  [`${BASES_DIR}/Aksiyonlar.base`]: BASE('file.inFolder("docs/brain/actions")', "Aksiyonlar", ["file.name", "purpose", "triggers", "reads", "writes", "watches", "enforcedBy", "file.mtime"], "file.name", "ASC"),
  [`${BASES_DIR}/Test-kapsami.base`]: BASE('file.inFolder("docs/brain/actions")', "Test kapsamı (aksiyon → denetleyen test, izlenen kod)", ["file.name", "enforcedBy", "watches", "file.mtime"], "file.name", "ASC"),
  [`${BASES_DIR}/Bayat-notlar.base`]: BASE('file.inFolder("docs/brain/actions") || file.inFolder("docs/brain/details")', "Bayat notlar (en uzun süredir değişmeyen üstte; haftalık bekçi raporuyla birlikte bak)", ["file.name", "type", "file.mtime", "file.size"], "file.mtime", "ASC"),
  [`${BASES_DIR}/Bakim.base`]: BASE('file.inFolder("docs/brain")', "Bakım (büyükten küçüğe; ≥ 16 KB bölünmeye yaklaşır)", ["file.name", "type", "file.size", "file.mtime"], "file.size"),
  [`${BASES_DIR}/Ayrintilar.base`]: BASE('file.inFolder("docs/brain/details")', "Ayrıntı notları", ["file.name", "parent", "purpose", "file.size", "file.mtime"], "parent", "ASC"),
  [`${BASES_DIR}/Kararlar.base`]: BASE('file.inFolder("docs/brain/decisions")', "Karar arşivi", ["file.name", "month", "file.size", "file.mtime"], "file.name"),
  [`${BASES_DIR}/Devir-notlari.base`]: BASE('file.inFolder("durum.d")', "Devir notları", ["file.name", "file.ctime"], "file.name"),
  [`${BASES_DIR}/Surum-parcalari.base`]: BASE('file.inFolder("changelog.d")', "Sürüm notu parçaları", ["file.name", "file.ctime"], "file.name"),
  [`${TEMPLATES_DIR}/sablon-aksiyon.md`]: `---
action: {{title}}
purpose: Bu aksiyon neyi yapar, bir cümle
reads: [BRAIN]
writes: [DECISIONS]
watches: []
enforcedBy: []
triggers: ["anahtar sözcük"]
type: aksiyon
---
# Aksiyon: {{title}}

Dosya adı = \`action\` alanı. Ekledikten sonra BRAIN aksiyon tablosuna satır yaz; bağlantı bloğunu \`npm run brain\` üretir.
**Doldur:** \`watches\` = bu aksiyonun izlediği kod yolları (ör. \`src/services/x.ts\`); \`enforcedBy\` = kuralı koruyan test (\`scripts/tests/x.test.cjs\`). Boş bırakılırsa denetim "denetleyen test yok" der.

## Ne zaman

## Adımlar
1.

## Sınırlar (güvenlik, KVKK)
- Kişisel veriye dokunuyorsa: veri, amaç, hukuki sebep, saklama, yurt dışı aktarım.

## Doğrulama
`,
  [`${TEMPLATES_DIR}/sablon-ayrinti.md`]: `---
type: ayrinti
parent: aksiyon-adi
purpose: Bu ayrıntı notu neyi anlatır, bir cümle
---
# {{title}}

> \`parent\` alanına üst aksiyonun dosya adını yaz (ör. \`ai-assistant\`); yanlış kalırsa \`brain:check\` yakalar. Kural üst aksiyona, ayrıntı buraya. Not 16 KB'a yaklaşınca konu bölümlerini buraya taşı.

## {{date}} — Başlık
`,
  [`${TEMPLATES_DIR}/sablon-karar.md`]: `## {{date}} — Kısa başlık
Karar: ne seçildi. Neden: hangi seçenekler, neden bu. Sonuç: neyi değiştirir. Geri dönüş: nasıl geri alınır.
KVKK/güvenlik etkisi: yok ya da veri, amaç, hukuki sebep, saklama.
`,
  [`${TEMPLATES_DIR}/sablon-devir-notu.md`]: `- {{date}}: Ne yapıldı, bir iki cümle. Açık: yok. <!-- alan: aksiyon-adi -->
`,
  [`${TEMPLATES_DIR}/sablon-surum-parcasi.md`]: `### tr

- [improve] **Başlık:** kullanıcıya görünen değişiklik, Türkçe.

### en

- [improve] **Title:** user-visible change, English.
`,
  [`${TEMPLATES_DIR}/README-sablonlar.md`]: `# Şablonlar

Obsidian **Templates** çekirdek eklentisi bu klasörü kullanır (\`.obsidian/templates.json\`). Komut paleti → *Templates: Insert template*.

- \`sablon-aksiyon\`: yeni aksiyon oyun kitabı (\`docs/brain/actions/<ad>.md\`); denetimin istediği ön yazı alanları hazır.
- \`sablon-ayrinti\`: büyüyen aksiyonun ayrıntı notu (\`docs/brain/details/\`).
- \`sablon-karar\`: karar günlüğüne (DECISIONS) en üste eklenecek kayıt.
- \`sablon-devir-notu\`: \`durum.d/\` devir notu satırı; açık iş için \`Açık: …\` yaz. Normalde \`npm run durum:add\` kullan, bu şablon elle yazarken biçimi hatırlatır.
- \`sablon-surum-parcasi\`: \`changelog.d/\` parçası (tr+en aynı etiketle); normalde \`npm run changelog:add\`. Etiketler: feat, fix, improve, docs, breaking.

Şablonlara bağlantı yazılmaz (kopyalanınca çözülemeyen bağlantı üretmesin).
`,
  [`${INBOX_DIR}/Gelen-kutusu.md`]: `# Gelen kutusu

Obsidian'da açılan yeni notlar buraya düşer (\`.obsidian/app.json\` → \`newFileFolderPath\`); ekler \`docs/brain/ekler/\` klasörüne. Not olgunlaşınca yerine taşı: aksiyon → \`docs/brain/actions/\`, ayrıntı → \`docs/brain/details/\`, karar → karar günlüğüne kayıt. Taşınmamış notlar kasa haritasında "Diğer notlar" altında görünür, kopuk kalmaz.
`,
};

/**
 * Tüm üretimi bellekte yapar. Dönen: { writes: Map<dosya, yeni içerik>, files, graph, warnings }.
 * read: dosya içeriği (test için değiştirilebilir).
 */
export function plan({ root = ROOT, files = listNotes(root), read = (f) => readFileSync(join(root, f), "utf8") } = {}) {
  const writes = new Map();
  const warnings = [];
  const refErrors = docRefs(root, codeFiles(root), (f) => files.includes(f) || existsSync(join(root, f)));
  const broken = []; // aksiyon ön yazısı / eşleme tablosu kırık referansları: hata (sessizce kaybolmasın)
  const exists = (f) => files.includes(f) || existsSync(join(root, f));
  const cur = (f) => (writes.has(f) ? writes.get(f) : exists(f) ? read(f) : "");
  const set = (f, text) => { if (text !== cur(f)) writes.set(f, text); };
  const edit = (f, fn) => { const raw = cur(f); set(f, back(fn(toLf(raw)), raw ? NL(raw) : "\n")); };

  // ---- yoksa oluşturulanlar (Bases, şablonlar, gelen kutusu): kullanıcı değiştirirse ezilmez
  for (const [f, text] of Object.entries(SEED_FILES)) if (!exists(f)) writes.set(f, text);

  // ---- karar günlüğü: en yeni DECISIONS_KEEP kayıt kalır, eskiler aylık arşive taşınır (silinmez)
  let dec = null;
  if (exists(DECISIONS_FILE)) {
    const { head, entries } = splitDecisions(toLf(cur(DECISIONS_FILE)));
    const sorted = sortDecisions(entries);
    const kept = sorted.slice(0, DECISIONS_KEEP);
    const moved = new Map();
    for (const e of sorted.slice(DECISIONS_KEEP)) {
      const ym = monthOf(e);
      if (!ym) { kept.push(e); continue; }
      if (!moved.has(ym)) moved.set(ym, []);
      moved.get(ym).push(e);
    }
    for (const [ym, list] of moved) {
      const f = archiveName(ym);
      const old = exists(f) ? splitDecisions(toLf(cur(f))).entries : [];
      const merged = sortDecisions([...list, ...old.filter((e) => !list.includes(e))]);
      edit(f, () => `---\ntype: karar\nmonth: ${ym}\n---\n# Karar arşivi: ${archiveTitle(ym)}\n\n> [[DECISIONS|Karar günlüğünden]] taşınan eski kayıtlar (\`scripts/vault.mjs\`; en yeni ${DECISIONS_KEEP} kayıt ana günlükte kalır). Kayıtlar değişmez; kararı geri almak = ana günlüğe yeni kayıt.\n\n${merged.join("\n\n")}\n`);
    }
    dec = { head, kept };
  }

  const newMd = [...writes.keys()].filter((f) => f.endsWith(".md"));
  const all = [...new Set([...files, MAP_FILE, CODE_MAP_FILE, RELEASE_MAP_FILE, PANO_FILE, ...newMd])].sort();
  const wl = linker(all);
  const byName = nameResolver(all);

  if (dec) {
    const archives = all.filter((f) => f.startsWith(`${DECISIONS_DIR}/karar-`)).sort().reverse();
    const list = archives.map((f) => `${wl(f, archiveTitle(basename(f, ".md").slice(6)))} (${splitDecisions(toLf(cur(f))).entries.length})`).join(" · ");
    const block = `## Arşiv (otomatik)\n\nEn yeni ${DECISIONS_KEEP} kayıt burada, eskiler aylık arşivde: ${list || "_henüz yok_"}. Yeni kaydı en üste yaz; taşıma \`npm run brain\` ile kendiliğinden olur.`;
    edit(DECISIONS_FILE, () => upsertBlock(dec.head.replace(/\s*$/, "\n\n") + dec.kept.join("\n\n") + "\n", "vault:archive", block));
  }

  // ---- aksiyonlar (ön yazı)
  const actionFiles = all.filter((f) => /^docs\/brain\/actions\/[^/]+\.md$/.test(f));
  const actions = actionFiles.map((f) => {
    const fm = frontmatter(read(f));
    const name = basename(f, ".md");
    return { file: f, name, reads: fm.reads || [], writes: fm.writes || [], watches: fm.watches || [], enforcedBy: fm.enforcedBy || [], triggers: [name.replace(/-/g, " "), ...(fm.triggers || [])], purpose: fm.purpose || "" };
  });
  // ---- kod → aksiyon ters haritası (watches'tan): "bu dosyayı değiştirdim, hangi notu güncellemeliyim"
  {
    const byPath = new Map();
    for (const a of actions) for (const w of a.watches) { if (!byPath.has(w)) byPath.set(w, []); byPath.get(w).push(a); }
    const rows = [...byPath].sort(([x], [y]) => x.localeCompare(y)).map(([p, as]) => `| \`${p}\` | ${as.map((a) => wl(a.file, a.name)).join(" · ")} | ${[...new Set(as.flatMap((a) => a.enforcedBy))].map((t) => `\`${basename(t)}\``).join(", ") || "—"} |`);
    const byTest = new Map();
    for (const a of actions) for (const x of a.enforcedBy) { if (!byTest.has(x)) byTest.set(x, []); byTest.get(x).push(a); }
    const testRows = [...byTest].sort(([x], [y]) => x.localeCompare(y)).map(([x, as]) => `| \`${basename(x)}\` | ${as.map((a) => wl(a.file, a.name)).join(" · ")} |`);
    const text = [
      "---", "tags: [harita]", "type: harita", "---", "# Kod → aksiyon haritası", "",
      `> \`scripts/vault.mjs\` üretir (aksiyon ön yazısındaki \`watches\` ve \`enforcedBy\`'dan); **elle düzenleme**. Bir kod dosyasını ya da klasörü değiştirince hangi aksiyon notunu (ve hangi testi) gözden geçireceğini söyler. Bağlam: ${wl(MAP_FILE, "MAP")}.`, "",
      `${rows.length} izlenen yol, ${new Set([...byPath.values()].flat().map((a) => a.name)).size} aksiyon. Klasör yolu (\`/\` ile biten) altındaki her dosyayı kapsar.`, "",
      "| Kod yolu | Aksiyon | Denetleyen test |", "|---|---|---|", ...rows,
      "", "## Test → aksiyon", "",
      "Yeni test eklerken hangi aksiyonun `enforcedBy` listesine yazılacağını gösterir; hiçbir aksiyonda anılmayan test AUDIT'te \"sahipsiz\" çıkar.", "",
      "| Test | Koruduğu aksiyon |", "|---|---|", ...testRows,
    ].join("\n") + "\n";
    const old = exists(CODE_MAP_FILE) ? read(CODE_MAP_FILE) : "";
    if (toLf(old) !== text) writes.set(CODE_MAP_FILE, back(text, old ? NL(old) : "\n"));
  }
  const actLink = (name) => { const a = actions.find((x) => x.name === name); return a ? wl(a.file, name) : null; };
  const details = all.filter((f) => f.startsWith(DETAILS_DIR + "/")).map((f) => ({ file: f, parent: frontmatter(cur(f)).parent || "" }));

  // ---- karar arşivleri: konu etiketi (ön yazı tags) ve konu dizini. Kayıtların metnine dokunulmaz; konu tahmindir (aksiyon tetikleyicileri)
  {
    const archFiles = all.filter((f) => f.startsWith(`${DECISIONS_DIR}/karar-`));
    for (const f of archFiles) {
      const entries = splitDecisions(toLf(cur(f))).entries;
      const match = actionMatcher(actions, entries);
      const byTopic = new Map();
      for (const e of entries) for (const n of match(e)) { if (!byTopic.has(n)) byTopic.set(n, []); byTopic.get(n).push(e.split("\n")[0].replace(/^## /, "").replace(/\s+/g, " ").slice(0, 70)); }
      const topics = [...byTopic].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
      const tags = topics.filter(([, t]) => t.length >= 2).slice(0, 8).map(([n]) => n);
      const lines = ["**Konular (tahmini, aksiyon tetikleyicilerine göre):**", ""];
      for (const [n, t] of topics.slice(0, 12)) lines.push(`- **${n}** (${t.length}): ${t.slice(0, 3).join("; ")}${t.length > 3 ? ` …(+${t.length - 3})` : ""}`);
      if (!topics.length) lines.push("_Eşleşen konu yok._");
      edit(f, (t) => upsertBlock(setField(t, "tags", `[${tags.join(", ")}]`), "vault:topics", lines.join("\n"), (txt, block) => { const k = txt.search(/^## /m); return k < 0 ? txt + "\n" + block + "\n" : txt.slice(0, k) + block + "\n\n" + txt.slice(k); }));
    }
  }

  // ---- bağlam eşlemeleri (tahmini): açık işler, kararlar ve sürümler → aksiyon. Not metnine dokunulmaz; yalnız aksiyon notlarına üretilen blok.
  const ctx = (() => {
    const names = new Set(actions.map((a) => a.name));
    const areasOf = (text, match) => { const m = /<!--\s*alan:\s*([^>]*?)\s*-->/.exec(text); const named = m ? m[1].split(/[,\s]+/).filter((n) => names.has(n)) : []; return named.length ? named : match(text).slice(0, 2); }; // işaretsiz notta en çok 2 tahmin (gürültüyü sınırla)
    const push = (map, key, item, max) => { const l = map.get(key) || []; if (l.length < max) { l.push(item); map.set(key, l); } };
    // açık işler: tüm devir notları, en yeni önce (alan işareti varsa o, yoksa içerik eşleşmesi)
    const durumFiles = all.filter((f) => f.startsWith("durum.d/") && !/\/README\.md$/i.test(f)).sort().reverse();
    const openText = (raw) => { const body = stripHtmlComments(raw).replace(/\s+/g, " ").trim(); const m = /A[çÇ]ık(?:\s+i[şŞ](?:ler)?)?\s*:\s*(.+)$/u.exec(body); const x = m ? m[1].replace(/[[\]|]/g, "").trim() : ""; return !x || /^(yok|—|-|none)(?![\p{L}\p{N}])/iu.test(x) ? "" : x; };
    // eşleşme metni: not adı + açık cümle (tüm not metni değil: gürültüyü azaltır)
    const probe = (f) => `${slugOf(basename(f)).replace(/-/g, " ")}. ${openText(cur(f))}`;
    const dMatch = actionMatcher(actions, durumFiles.map(probe));
    const open = [];
    const seenOpen = new Set();
    const openKey = (c) => c.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().slice(0, 40);
    for (const f of durumFiles) {
      const raw = cur(f);
      const text = openText(raw);
      if (!text) continue;
      // Aynı cümle birden çok notta tekrarlanıyorsa yalnız EN YENİ nottakini göster (notlar en yeni önce gelir); açık iş listesi şişmesin
      const fresh = text.split(/\s*;\s*/).filter((c) => { const k = openKey(c); if (!k || seenOpen.has(k)) return false; seenOpen.add(k); return true; });
      if (!fresh.length) continue;
      open.push({ file: f, label: `${stampDate(basename(f))} · ${slugOf(basename(f))}`, text: fresh.join("; "), areas: areasOf(raw, () => dMatch(probe(f))) });
    }
    const openBy = new Map();
    for (const o of open) for (const n of o.areas) push(openBy, n, o, 5);
    // son devir notları: yalnız açıkça `<!-- alan: ad -->` ile işaretli notlar (tahmin yok), en yeni önce; kapalı işler de aksiyona bağlanır
    const notesBy = new Map();
    for (const f of durumFiles) {
      const m = /<!--\s*alan:\s*([^>]*?)\s*-->/.exec(cur(f));
      for (const n of m ? m[1].split(/[,\s]+/).filter((x) => names.has(x)) : []) push(notesBy, n, f, 3);
    }
    // kararlar: canlı günlük + aylık arşivler, en yeni önce; bağlantı başlığa (Obsidian başlık bağlantısı)
    const isEntry = (e) => /^## .*(\d{2}\.\d{2}\.\d{4}|\d{4}-\d{2}-\d{2})/.test(e.split("\n")[0]);
    const decList = [];
    if (dec) for (const e of dec.kept) if (isEntry(e)) decList.push({ file: DECISIONS_FILE, e });
    for (const f of all.filter((x) => x.startsWith(`${DECISIONS_DIR}/karar-`)).sort().reverse()) for (const e of sortDecisions(splitDecisions(toLf(cur(f))).entries)) if (isEntry(e)) decList.push({ file: f, e });
    // eşleşme: yalnız başlık (tüm metin çok gürültülü: her kayıt birçok alandan söz eder) + metinde açıkça anılan aksiyon (`ad` ya da actions/ad.md)
    const decTitle = (e) => e.split("\n")[0].replace(/^## /, "");
    const titleMatch = actionMatcher(actions, decList.map((x) => decTitle(x.e)));
    const decMatch = (e) => [...new Set([...titleMatch(decTitle(e)), ...actions.filter((a) => e.includes("`" + a.name + "`") || e.includes(`actions/${a.name}.md`)).map((a) => a.name)])].slice(0, 3);
    const heading = (e) => e.split("\n")[0].replace(/^## /, "").replace(/\s+/g, " ").trim();
    const anchor = (h) => h.replace(/[#|^:%?[\]]/g, " ").replace(/\s+/g, " ").trim();
    const decLink = ({ file, e }, max = 56) => { const h = heading(e); const tgt = wl(file).replace(/^\[\[|\]\]$/g, ""); const label = h.length > max ? h.slice(0, max - 1) + "…" : h; return tgt.includes("](") ? label : `[[${tgt}#${anchor(h)}|${label.replace(/[|\]]/g, " ")}]]`; };
    const decBy = new Map();
    const decAreas = decList.map((x) => decMatch(x.e));
    decList.forEach((x, i) => { for (const n of decAreas[i]) push(decBy, n, x, 5); });
    // sürümler: son sürüm notları (içerik eşleşmesi)
    const relFiles = all.filter((f) => /^release-notes\/v\d+\.\d+\.\d+\.md$/.test(f))
      .sort((a, b) => { const q = (x) => basename(x, ".md").slice(1).split(".").map(Number); const p1 = q(a), p2 = q(b); return p2[0] - p1[0] || p2[1] - p1[1] || p2[2] - p1[2]; });
    // eşleşme: kalın başlıklar ("Patch sürümü / patch release" kalıbı hariç: her sürümde var, anlam taşımaz)
    const relTitles = (f) => [...cur(f).matchAll(/\*\*([^*\n]{3,80}?)\*\*/g)].map((m) => m[1]).filter((x) => !/sürümü\s*\/\s*\w+ release/i.test(x)).join(" . ");
    const rMatch = actionMatcher(actions, relFiles.map(relTitles));
    const relAreas = relFiles.map((f) => rMatch(relTitles(f)));
    const relBy = new Map();
    relFiles.forEach((f, i) => { for (const n of relAreas[i]) push(relBy, n, f, 3); });
    return { open, openBy, notesBy, decList, decAreas, decBy, decLink, relFiles, relAreas, relBy, heading, anchor };
  })();
  // sürüm → aksiyon haritası (üretilen dosya; kamuya açık sürüm notlarına dokunmaz)
  {
    const rows = ctx.relFiles.map((f, i) => `| ${wl(f)} | ${ctx.relAreas[i].map(actLink).filter(Boolean).join(" · ") || "—"} |`);
    const text = [
      "---", "tags: [harita]", "type: harita", "---", "# Sürüm → aksiyon haritası", "",
      `> \`scripts/vault.mjs\` üretir; **elle düzenleme**. Aksiyon eşleşmesi sürüm notunun metnine göre **tahminidir** (aksiyon tetikleyicileri); kamuya açık \`release-notes/\` dosyalarına dokunulmaz. Bağlam: ${wl(MAP_FILE, "MAP")}.`, "",
      `${ctx.relFiles.length} sürüm.`, "",
      "| Sürüm | Etkilenen aksiyonlar (tahmini) |", "|---|---|", ...rows,
    ].join("\n") + "\n";
    const old = exists(RELEASE_MAP_FILE) ? read(RELEASE_MAP_FILE) : "";
    if (toLf(old) !== text) writes.set(RELEASE_MAP_FILE, back(text, old ? NL(old) : "\n"));
  }

  // ---- karar günlüğü: konu dizini (canlı kayıtlar → aksiyon). Kayıt metnine dokunulmaz; aksiyon notunda "İlgili kararlar" ters yönü verir
  if (dec) {
    const byTopic = new Map();
    ctx.decList.forEach((x, i) => { if (x.file !== DECISIONS_FILE) return; for (const n of ctx.decAreas[i]) { if (!byTopic.has(n)) byTopic.set(n, []); byTopic.get(n).push(x); } });
    const topics = [...byTopic].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])).slice(0, 14);
    const lines = ["**Konular (tahmini, aksiyon tetikleyicilerine göre):**", ""];
    for (const [n, xs] of topics) lines.push(`- ${actLink(n)} (${xs.length}): ${xs.slice(0, 3).map((x) => ctx.decLink(x, 48)).join(" · ")}${xs.length > 3 ? ` …(+${xs.length - 3})` : ""}`);
    if (!topics.length) lines.push("_Eşleşen konu yok._");
    // yerleşim: ilk kayıttan önce; kayıt yoksa arşiv bloğunun (kendi "## Arşiv" başlığı var) DIŞINDA, önünde
    edit(DECISIONS_FILE, (tx) => upsertBlock(tx, "vault:topics", lines.join("\n"), (txt, block) => {
      const arch = txt.indexOf("<!-- vault:archive:start -->"); let k = txt.search(/^## /m);
      if (arch >= 0 && (k < 0 || k > arch)) k = arch;
      return k < 0 ? txt.replace(/\s*$/, "") + "\n\n" + block + "\n" : txt.slice(0, k) + block + "\n\n" + txt.slice(k);
    }));
  }

  // ---- ayrıntı notları: üst aksiyon ve kardeşler
  for (const d of details) {
    const lines = ["## Bağlantılar (otomatik)", ""];
    const p = actLink(d.parent);
    if (p) lines.push(`- **Üst aksiyon:** ${p}`);
    else warnings.push(`${d.file}: parent '${d.parent}' bir aksiyona çözülmüyor`);
    const sib = details.filter((x) => x !== d && x.parent === d.parent);
    if (sib.length) lines.push(`- **Kardeş notlar:** ${sib.map((x) => wl(x.file)).join(" · ")}`);
    lines.push(`- **Harita:** ${wl(MAP_FILE, "MAP")}`);
    edit(d.file, (t) => upsertBlock(ensureType(t, "ayrinti"), "vault:links", lines.join("\n"), undefined, { keepForeign: true, onKept: (n) => console.warn(`Korundu: ${d.file} bloğundaki ${n} elle yazılmış bölüm blok dışına taşındı (üretilen bloğa elle yazma).`) }));
  }

  // ---- komşu aksiyonlar: aynı kodu ya da aynı testi paylaşan aksiyonlar (gerçek ön yazı verisinden, tahmin yok)
  const neighbours = neighbourActions(actions);
  // ---- aksiyon blokları: reads/writes → bağlantı, wiki sayfaları
  for (const a of actions) {
    const refs = (list) => list.map((n) => { const f = byName(n); if (!f) broken.push(`${a.file}: ${a.reads.includes(n) ? "reads" : "writes"} içindeki '${n}' bir nota çözülmüyor`); return f ? wl(f, n) : null; }).filter(Boolean);
    const lines = ["## Bağlantılar (otomatik)", ""];
    const r = refs(a.reads); const w = refs(a.writes);
    if (r.length) lines.push(`- **Okur:** ${r.join(" · ")}`);
    if (w.length) lines.push(`- **Yazar:** ${w.join(" · ")}`);
    const wiki = (ACTION_WIKI[a.name] || []).flatMap((tr) => { const p = pairOf(tr); return p ? [tr, p.other] : [tr]; })
      .map((n) => all.find((f) => f === `docs/wiki/${n}.md`)).filter(Boolean);
    for (const f of root === ROOT ? ACTION_NOTES[a.name] || [] : []) if (!all.includes(f)) broken.push(`scripts/vault.mjs ACTION_NOTES: ${a.name} → ${f} yok`);
    for (const n of root === ROOT ? ACTION_WIKI[a.name] || [] : []) if (!all.includes(`docs/wiki/${n}.md`)) broken.push(`scripts/vault.mjs ACTION_WIKI: ${a.name} → docs/wiki/${n}.md yok`);
    const extra = (ACTION_NOTES[a.name] || []).filter((f) => all.includes(f));
    if (extra.length) lines.push(`- **İlgili notlar:** ${extra.map((f) => wl(f, f.startsWith(".claude/") ? "nova-release becerisi" : f.startsWith(".github/") ? "PR şablonu" : dirname(f) + "/README")).join(" · ")}`);
    if (wiki.length) lines.push(`- **Kullanıcı belgesi:** ${wiki.map((f) => wl(f)).join(" · ")}`);
    const kids = details.filter((d) => d.parent === a.name);
    if (kids.length) lines.push(`- **Ayrıntı notları:** ${kids.map((d) => wl(d.file)).join(" · ")}`);
    for (const w of a.watches) if (!exists(w)) broken.push(`${a.file}: watches içindeki '${w}' yok (dosya taşındı/silindi mi?)`);
    for (const t of a.enforcedBy) if (!exists(t)) broken.push(`${a.file}: enforcedBy içindeki '${t}' yok (test taşındı/silindi mi?)`);
    if (a.enforcedBy.length) lines.push(`- **Denetleyen testler:** ${a.enforcedBy.map((t) => `\`${t.replace(/^scripts\/tests\//, "")}\``).join(", ")}`);
    if (a.watches.length) lines.push(`- **İzlediği kod:** ${a.watches.map((w) => `\`${w}\``).join(", ")} (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)`);
    const nb = neighbours.get(a.name) || [];
    if (nb.length) lines.push(`- **Komşu aksiyonlar:** ${nb.map((n) => `${actLink(n.name)} (${n.why})`).join(" · ")}`);
    const ctxOpen = ctx.openBy.get(a.name) || [];
    if (ctxOpen.length) lines.push(`- **Açık işler:** ${ctxOpen.map((o) => `${wl(o.file, o.label)}: ${o.text.length > 90 ? o.text.slice(0, 89) + "…" : o.text}`).join(" · ")}`);
    const recent = (ctx.notesBy.get(a.name) || []).filter((f) => !ctxOpen.some((o) => o.file === f));
    if (recent.length) lines.push(`- **Son devir notları:** ${recent.map((f) => wl(f, `${stampDate(basename(f))} · ${slugOf(basename(f))}`)).join(" · ")}`);
    const ctxDec = ctx.decBy.get(a.name) || [];
    if (ctxDec.length) lines.push(`- **İlgili kararlar (tahmini):** ${ctxDec.map((x) => ctx.decLink(x)).join(" · ")}`);
    const ctxRel = ctx.relBy.get(a.name) || [];
    if (ctxRel.length) lines.push(`- **Son sürümler (tahmini):** ${ctxRel.map((f) => wl(f)).join(" · ")}`);
    lines.push(`- **Harita:** ${wl(MAP_FILE, "MAP")}`);
    edit(a.file, (t) => upsertBlock(ensureType(t, "aksiyon"), "vault:links", lines.join("\n"), undefined, { keepForeign: true, onKept: (n) => console.warn(`Korundu: ${a.file} bloğundaki ${n} elle yazılmış bölüm blok dışına taşındı (üretilen bloğa elle yazma).`) }));
  }

  // ---- dizinler: durum.d ve changelog.d
  const indexOf = (dir, title, describe) => {
    const readme = `${dir}/README.md`;
    if (!all.includes(readme)) return;
    const notes = all.filter((f) => f.startsWith(dir + "/") && !/\/README\.md$/i.test(f)).sort().reverse();
    const lines = [`## ${title} (otomatik)`, ""];
    if (!notes.length) lines.push("_Şu an parça yok._");
    const match = actionMatcher(actions, notes.map(cur));
    for (const f of notes) {
      const text = cur(f);
      // Açık alan (durum:add --area): <!-- alan: mcp, ui-design --> tahmini geçersiz kılar
      const area = /<!--\s*alan:\s*([^>]*?)\s*-->/.exec(text);
      const named = area ? area[1].split(/[,\s]+/).filter((n) => actions.some((a) => a.name === n)) : [];
      const rel = (named.length ? named : match(text)).map(actLink).filter(Boolean);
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
  // Devir notlarındaki "Açık: …" cümleleri (ctx.open: tüm notlar, en yeni önce, en çok 25 madde): açık iş yaşlandı diye kaybolmasın; giderilince not `Açık: yok` yapılır
  const openItems = ctx.open.slice(0, 25).map((o) => { const rel = o.areas.map(actLink).filter(Boolean); return `- ${wl(o.file, o.label)}: ${o.text.length > 220 ? o.text.slice(0, 217) + "…" : o.text}${rel.length ? ` → ${rel.join(" · ")}` : ""}`; });
  const archives = all.filter((f) => f.startsWith(`${DECISIONS_DIR}/karar-`)).sort().reverse();
  const templates = all.filter((f) => f.startsWith(TEMPLATES_DIR + "/"));
  const inbox = all.filter((f) => f.startsWith(INBOX_DIR + "/"));
  const katalog = all.filter((f) => f.startsWith("docs/brain/katalog/") && f.endsWith(".md")).sort();
  const has = (f) => all.includes(f);
  const L = (f, label) => (has(f) ? wl(f, label, MAP_FILE) : null);
  const join2 = (xs) => xs.filter(Boolean).join(" · ");
  const rootDocs = ["README.md", "AGENT.md", "CLAUDE.md", "SECURITY.md", "PRIVACY.md", "SUPPORT.md", "CODE_OF_CONDUCT.md", "CHANGELOG.md", "ROADMAP.md"].map((f) => L(f, basename(f, ".md")));
  const brain = ["BRAIN", "PROJECT", "DECISIONS", "BACKLOG", "STATE", "LOG", "AUDIT", "VERSIONS", "DOCKER"].map((n) => L(`docs/brain/${n}.md`, n));
  const guide = ["MIMARI", "SOZLUK", "ONBOARDING"].map((n) => L(`docs/brain/${n}.md`, n)).filter(Boolean);
  const qa = all.filter((f) => f.startsWith("docs/brain/qa/")).map((f) => wl(f));
  const wikiTr = WIKI_PAIRS.map(([tr]) => L(`docs/wiki/${tr}.md`));
  const wikiEn = WIKI_PAIRS.map(([, en]) => L(`docs/wiki/${en}.md`));
  const wikiMeta = [...WIKI_META].map((n) => L(`docs/wiki/${n}.md`));
  const releases = all.filter((f) => /^release-notes\/v\d+\.\d+\.\d+\.md$/.test(f))
    .sort((a, b) => { const v = (s) => basename(s, ".md").slice(1).split(".").map(Number); const x = v(a), y = v(b); return y[0] - x[0] || y[1] - x[1] || y[2] - x[2]; });
  const head = [
    "---",
    "tags: [harita]",
    "type: harita",
    "---",
    "# Kasa haritası",
    "",
    "> `scripts/vault.mjs` üretir (`npm run brain` / Stop hook); **elle düzenleme**. Her not bu haritadan en çok birkaç adımda erişilir; erişilemeyen yeni notlar en altta kendiliğinden listelenir. Kural: " + (actLink("obsidian") || "obsidian") + ".",
    "",
    "## Beyin",
    `- **Başla:** ${join2(brain.slice(0, 4))}`,
    `- **Üretilen:** ${join2(brain.slice(4))}`,
    guide.length ? `- **Anlamak için:** ${guide.join(" · ")}` : null,
    `- **Aksiyonlar:** ${actions.length} oyun kitabı, liste ${L("docs/brain/BRAIN.md", "BRAIN")} içinde; kod → aksiyon: ${L(CODE_MAP_FILE, "KOD-HARITASI")}; sürüm → aksiyon: ${L(RELEASE_MAP_FILE, "SURUM-HARITASI")}`,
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
    "",
    "## Açık işler (devir notlarından)",
    ...(openItems.length ? openItems : ["_Devir notlarında açık iş yok._"]),
    "",
    "## Çalışma alanı",
    details.length ? `- **Ayrıntı notları:** ${join2(details.map((d) => wl(d.file)))}` : null,
    archives.length ? `- **Karar arşivi:** ${join2(archives.map((f) => wl(f)))}` : null,
    templates.length ? `- **Şablonlar:** ${join2(templates.map((f) => wl(f)))}` : null,
    katalog.length ? `- **Kataloglar (koddan üretilir, \`npm run katalog\`):** ${join2(katalog.map((f) => wl(f)))}` : null,
    inbox.length ? `- **Gelen kutusu:** ${join2(inbox.map((f) => wl(f)))}` : null,
    `- **Pano:** ${L(PANO_FILE, "PANO") ?? "PANO"} (tüm Bases tabloları tek notta gömülü ve canlı; tuvaller; ajan okuma sırası)`,
    `- **Tablolar (Bases):** \`${BASES_DIR}/\` (çok görünümlü [[Kasa.base|Kasa]] + aksiyonlar, test kapsamı, bakım, ayrıntılar, karar arşivi, devir notları, sürüm notu parçaları)`,
    `- **Tuval:** \`${CANVAS_FILE}\` (katmanlar ve akış, tek bakışta)`,
    `- **Kod tuvali:** \`${CODE_CANVAS_FILE}\` (arayüz → köprü → ana süreç modülleri; her alanı izleyen aksiyonlar, \`watches\` ön yazısından üretilir)`,
    ...Object.entries(THEME_CANVASES).map(([f, [, d]]) => `- **${f.split("/").pop().replace(".canvas", "")} tuvali:** \`${f}\` (${d})`),
    "",
    "## Grafik görünümleri",
    "Grafik görünümünde süzgeç kutusuna yapıştır (renkler türe göre kalır):",
    ...GRAPH_VIEWS.map(([label, q]) => `- ${label}: \`${q}\``),
    // Karar arşivi: ay ayrı süzgeç (dosya adı karar-YYYY-AA)
    ...archives.map((f) => { const n = f.split("/").pop().replace(/\.md$/, ""); return `- Karar arşivi, ${n.replace(/^karar-/, "")}: \`file:${n}\``; }),
    "",
    "## Göreve göre odak",
    "Hangi iş için hangi süzgeç, tuval ve tablo (süzgeç adları yukarıdaki listeden):",
    "",
    "| Görev | Grafik süzgeci | Tuval | Tablo |",
    "|---|---|---|---|",
    ...FOCUS_SETS.map(([task, view, canvas, base]) => `| ${task} | ${view} | \`${canvas}\` | \`${base}\` |`),
    "",
    "Yetim notlar için grafik ayarında \"Yetim\" açık kalır; bayat notlar için Bakım ve Bayat-notlar tablolarına bak.",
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

  // ---- tuval: katmanlar ve akış (anlam değişmedikçe yazılmaz; Obsidian'ın biçim farkı sayılmaz)
  const allCanvases = [CANVAS_FILE, CODE_CANVAS_FILE, ...Object.keys(THEME_CANVASES)];
  const canvas = decorateCanvas(buildCanvas({ wl, has, actions, details, archives, releases }), CANVAS_FILE, allCanvases);
  let oldCanvas = null;
  try { oldCanvas = exists(CANVAS_FILE) ? JSON.stringify(JSON.parse(read(CANVAS_FILE))) : null; } catch { /* bozuk: yeniden yazılır */ }
  if (oldCanvas !== JSON.stringify(canvas)) writes.set(CANVAS_FILE, JSON.stringify(canvas, null, "\t") + "\n");
  // ---- kod tuvali: katmanlar ↔ aksiyonlar (watches ön yazısından)
  const codeCanvas = decorateCanvas(buildCodeCanvas({ wl, actions }), CODE_CANVAS_FILE, allCanvases);
  let oldCode = null;
  try { oldCode = exists(CODE_CANVAS_FILE) ? JSON.stringify(JSON.parse(read(CODE_CANVAS_FILE))) : null; } catch { /* bozuk: yeniden yazılır */ }
  if (oldCode !== JSON.stringify(codeCanvas)) writes.set(CODE_CANVAS_FILE, JSON.stringify(codeCanvas, null, "\t") + "\n");

  // ---- tema tuvalleri (akış, sürüm, güvenlik)
  const builders = { buildFlowCanvas, buildReleaseCanvas, buildTrustCanvas, buildIpcCanvas, buildTestCanvas, buildReportCanvas, buildWorkflowCanvas, buildBotCanvas, buildDecisionTimeline, buildEgressCanvas };
  const wf = root === ROOT ? workflowInfo(root) : [];
  const decs = root === ROOT ? decisionMonths(root) : new Map();
  const egress = root === ROOT ? egressInventory(root) : [];
  const testcov = root === ROOT ? testCoverage(root, actions) : { total: 0, byTest: new Map(), orphan: [] }; // sahte kasalarda scripts/tests yok: tuval üretilmez
  const ipc = root === ROOT ? ipcCounts(root) : { total: 0, byArea: new Map() }; // sahte kasalarda electron/ yok: IPC tuvali üretilmez
  for (const [file, [fn]] of Object.entries(THEME_CANVASES)) {
    if (fn === "buildIpcCanvas" && !ipc.total) continue;
    if (fn === "buildTestCanvas" && !testcov.total) continue;
    if ((fn === "buildWorkflowCanvas" || fn === "buildBotCanvas") && !wf.length) continue;
    if (fn === "buildDecisionTimeline" && !decs.size) continue;
    if (fn === "buildEgressCanvas" && !egress.length) continue;
    const cv = decorateCanvas(builders[fn]({ wl, has, releases, actions, ipc, testcov, wf, decs, egress }), file, allCanvases);
    let old = null;
    try { old = exists(file) ? JSON.stringify(JSON.parse(read(file))) : null; } catch { /* bozuk: yeniden yazılır */ }
    if (old !== JSON.stringify(cv)) writes.set(file, JSON.stringify(cv, null, "\t") + "\n");
  }

  // ---- kasa panosu: tüm Bases tabloları tek notta gömülü (canlı), tuvaller ve ajan okuma sırası; MAP'ten bağlanır
  {
    let bases = [];
    try { bases = readdirSync(join(root, BASES_DIR)).filter((f) => f.endsWith(".base")); } catch { /* klasör henüz yok */ }
    for (const f of Object.keys(SEED_FILES)) if (f.startsWith(`${BASES_DIR}/`) && f.endsWith(".base")) bases.push(f.slice(BASES_DIR.length + 1));
    const canvases = [CANVAS_FILE, CODE_CANVAS_FILE, ...Object.keys(THEME_CANVASES)].filter((f) => f === CANVAS_FILE || f === CODE_CANVAS_FILE || exists(f) || writes.has(f));
    const text = buildPano({ wl, has: (f) => all.includes(f), actions, bases: [...new Set(bases)], canvases, themes: THEME_CANVASES, backlog: backlogStats(exists("docs/brain/BACKLOG.md") ? read("docs/brain/BACKLOG.md") : "") });
    const old = exists(PANO_FILE) ? read(PANO_FILE) : "";
    if (toLf(old) !== text) writes.set(PANO_FILE, back(text, old ? NL(old) : "\n"));
  }

  // ---- grafik görünümü (yönetilen anahtarlar; geri kalan kullanıcı ayarı korunur)
  if (existsSync(join(root, GRAPH_FILE))) {
    let g = {};
    try { g = JSON.parse(read(GRAPH_FILE)); } catch { warnings.push(`${GRAPH_FILE} geçersiz JSON; yeniden yazılıyor`); }
    let stamp = null;
    try { stamp = exists(GRAPH_SEED_FILE) ? JSON.parse(read(GRAPH_SEED_FILE)) : null; } catch { /* bozuk damga: yeniden tohumlanır */ }
    const seed = !stamp || !(stamp.version >= GRAPH_SEED.version); // damga yok/eski: okunabilirlik tohumu bir kez uygulanır
    const next = { ...g, ...(seed ? GRAPH_SEED.values : {}), ...GRAPH_MANAGED };
    const same = Object.entries(next).every(([k, v]) => JSON.stringify(g[k]) === JSON.stringify(v));
    if (!same) writes.set(GRAPH_FILE, JSON.stringify(next, null, 2) + "\n");
    if (seed) writes.set(GRAPH_SEED_FILE, JSON.stringify({ version: GRAPH_SEED.version, note: "Grafik okunabilirlik tohumu uygulandı; sonraki kuvvet/boyut ayarların korunur. Sürüm artınca bir kez daha uygulanır." }, null, 2) + "\n");
  }

  const finalRead = (f) => (writes.has(f) ? writes.get(f) : read(f));
  const graph = buildGraph(all, finalRead);
  if (loose.length) warnings.push(`haritadan doğrudan erişilemeyen ${loose.length} not "Diğer notlar" altında: ${loose.join(", ")}`);
  // Her aksiyon kuralını koruyan en az bir test bağlar (yalnız gerçek kasada; sahte kasalar ön yazı taşımaz)
  const unenforced = root === ROOT ? actionMeta(root, files).filter((a) => !(a.fm.enforcedBy || []).length).map((a) => a.name) : [];
  return { writes, files: all, graph, warnings, loose, broken, refErrors, unenforced };
}

// Hazır grafik süzgeçleri (MAP'te listelenir): [etiket, Obsidian arama sorgusu]
export const GRAPH_VIEWS = [
  ["Yalnız beyin (aksiyon, ayrıntı, karar)", "path:docs/brain"],
  ["Aksiyonlar ve ayrıntıları", "[type:aksiyon] OR [type:ayrinti] OR [type:harita]"],
  ["Kullanıcı belgeleri", "path:docs/wiki"],
  ["Sürüm notları hariç (sade grafik)", "-path:release-notes -path:changelog.d -path:docs/brain/decisions"],
  ["Devir notları ve aksiyonlar", "path:durum.d OR [type:aksiyon]"],
  ["Rehberler (mimari, sözlük)", "[type:rehber] OR file:BRAIN OR file:MAP"],
  ["Aksiyon ağı (yalnız aksiyonlar, komşu bağlarıyla)", "[type:aksiyon]"],
  ["Sürüm hattı", "path:release-notes OR file:VERSIONS OR file:SURUM-HARITASI"],
  ["Karar günlüğü", "[type:karar] OR file:DECISIONS"],
  ["Altyapı: sunucu, beceri, şablonlar", "path:server OR path:.claude OR path:.github OR [type:aksiyon]"],
  ["Kalite ve test (aksiyonlar + qa)", "path:docs/brain/qa OR path:docs/brain/actions/testing OR path:docs/brain/actions/qa-automation OR path:docs/brain/actions/qa-agile"],
  ["Raporlar (üreticiler ve sahibi aksiyonlar)", "file:RAPORLAR OR file:PANO OR file:monitoring OR file:autopilot OR file:audit OR file:analytics OR file:obsidian OR file:AUDIT"],
  ["Şablonlar ve gelen kutusu", "path:docs/brain/sablonlar OR path:docs/brain/notlar OR file:MAP"],
  ["Sağlık ve denetim", "file:AUDIT OR file:STATE OR file:BACKLOG OR file:monitoring OR file:audit OR file:RAPORLAR"],
  ["Güvenlik ve gizlilik", "[type:aksiyon] path:docs/brain/actions/security OR file:SECURITY OR file:PRIVACY"],
  ["CI ve iş akışı", "file:ci-cd OR file:workflow OR file:autopilot OR file:monitoring OR path:.github"],
  ["Test ve kapsam", "file:testing OR file:qa OR file:TEST OR path:docs/brain/qa"],
  ["Hub'sız sade grafik (dizin notları gizli)", "-file:STATE -file:SURUM-HARITASI -file:VERSIONS -file:KOD-HARITASI -file:LOG"],
  ["Açık işler ve bulgular", "path:durum.d OR file:BACKLOG OR file:AUDIT"],
  ["Sürüm ve yayın", "file:versioning OR file:updates OR file:VERSIONS OR file:SURUM-HARITASI OR path:release-notes"],
];

// Göreve göre odak seti (MAP'te tablo): görev → grafik süzgeci + tuval + tablo. İsimler üretilen/seed dosyalarla birebir aynıdır (testle sınanır).
export const FOCUS_SETS = [
  ["Sürüm çıkarma", "Sürüm ve yayın", "SURUM.canvas", "Surum-parcalari.base"],
  ["Yeni özellik", "Aksiyonlar ve ayrıntıları", "KOD.canvas", "Aksiyonlar.base"],
  ["Hata ayıklama", "Kalite ve test (aksiyonlar + qa)", "TEST.canvas", "Test-kapsami.base"],
  ["Güvenlik incelemesi", "Güvenlik ve gizlilik", "GUVEN.canvas", "Bakim.base"],
  ["CI ve iş akışı", "CI ve iş akışı", "AKIS.canvas", "Bakim.base"],
  ["Kasa bakımı", "Sağlık ve denetim", "RAPOR.canvas", "Bayat-notlar.base"],
];

/** JSON Canvas (Obsidian .canvas): katman kutuları (metin düğümleri, hafif) ve akış okları. */
function buildCanvas({ wl, has, actions, details, archives, releases }) {
  const L = (f, label) => (has(f) ? wl(f, label) : null);
  const list = (xs) => xs.filter(Boolean).join(" · ");
  const W = 460;
  // Yükseklik metne göre hesaplanır; her sütunda kutular alt alta dizilir (boşluk 40 px), çakışma ve kırpılma olmaz.
  const col = { 0: 0, 680: 0 };
  const node = (id, x, _y, _h, color, title, body) => {
    const text = `## ${title}\n\n${body}`;
    const height = nodeHeight(text, W);
    const y = col[x];
    col[x] = y + height + 40;
    return { id, type: "text", text, x, y, width: W, height, color };
  };
  const nodes = [
    node("giris", 0, 0, 200, "6", "Giriş", `${list([L(MAP_FILE, "MAP"), L("docs/brain/BRAIN.md", "BRAIN"), L("CLAUDE.md", "CLAUDE"), L("AGENT.md", "AGENT")])}\n\nÖnce harita, sonra okuma sırası.`),
    node("beyin", 680, 0, 260, "2", "Beyin", `**Elle:** ${list(["PROJECT", "DECISIONS", "BACKLOG"].map((n) => L(`docs/brain/${n}.md`, n)))}\n\n**Üretilen:** ${list(["STATE", "LOG", "AUDIT", "VERSIONS", "DOCKER"].map((n) => L(`docs/brain/${n}.md`, n)))}`),
    node("aksiyon", 0, 320, 520, "5", `Aksiyonlar (${actions.length})`, list(actions.map((a) => wl(a.file, a.name)))),
    node("ayrinti", 680, 380, 260, "5", "Ayrıntı ve arşiv", `**Ayrıntı:** ${list(details.map((d) => wl(d.file))) || "—"}\n\n**Karar arşivi:** ${list(archives.map((f) => wl(f))) || "—"}`),
    node("surum", 0, 920, 240, "3", "Sürüm ve devir", `${list([L("changelog.d/README.md", "changelog.d"), L("CHANGELOG.md", "CHANGELOG"), L("docs/brain/VERSIONS.md", "VERSIONS")])}\n\n**Son sürümler:** ${list(releases.slice(0, 3).map((f) => wl(f))) || "—"}\n\n**Devir:** ${list([L("durum.d/README.md", "durum.d"), L("AGENT.md", "AGENT")])}`),
    node("wiki", 680, 740, 200, "4", "Kullanıcı belgeleri", `${list([L("docs/wiki/Home.md", "Home (TR)"), L("docs/wiki/Home-EN.md", "Home (EN)"), L("README.md", "README")])}\n\nTR ↔ EN her sayfanın sonunda.`),
  ];
  const edge = (from, fromSide, to, toSide, label) => ({ id: `${from}-${to}`, fromNode: from, fromSide, toNode: to, toSide, label });
  const edges = [
    edge("giris", "right", "beyin", "left", "okuma sırası"),
    edge("giris", "bottom", "aksiyon", "top", "işe uygun aksiyon"),
    edge("aksiyon", "right", "ayrinti", "left", "ayrıntı"),
    edge("aksiyon", "bottom", "surum", "top", "her tur: sürüm ve devir notu"),
    edge("surum", "right", "wiki", "left", "kullanıcıya görünen"),
    edge("beyin", "bottom", "ayrinti", "top", "eski kararlar"),
  ];
  return { nodes, edges };
}

// ---- tema tuvalleri -------------------------------------------------------------------------------------------------
// Ortak yerleşim: sütunlar (x), her sütunda kutular alt alta (yükseklik metinden), her sütun bir group; oklar group'lar ve kutular arası.
function layoutColumns(cols, { W = 420, step = 640, labelOf = (c) => c.title, grow = 1 } = {}) {
  const nodes = [], gid = (i) => `kat-${i}`;
  cols.forEach((c, i) => {
    const x = i * step; let y = 0;
    const g = { id: gid(i), type: "group", label: c.title, x: x - 24, y: -64, width: W + 48, height: 0, color: c.color };
    nodes.push(g);
    for (const it of c.items) {
      if (it.file) { nodes.push({ id: it.id, type: "file", file: it.file, x, y, width: W, height: it.height ?? 260, color: c.color }); y += (it.height ?? 260) + 40; continue; }
      const text = `## ${it.title}\n\n${it.body}`; const h = Math.ceil(nodeHeight(text, W) * grow) + (grow > 1 ? 16 : 0); // grow: kod/liste ağırlıklı kutularda gerçek Obsidian çizimi tahminden uzun çıkar (obsidian:live ölçümü)
      nodes.push({ id: it.id, type: "text", text, x, y, width: W, height: h, color: c.color }); y += h + 40;
    }
    g.height = y - 40 + 64 + 24;
  });
  return { nodes, gid };
}
/** Tuvaller arası gezinti kutusu (sol üst) ve kenar renkleri: kenar, hedef düğümün rengini alır. Anlam değişmez, yalnız okunabilirlik. */
function decorateCanvas(cv, selfFile, others) {
  const nodes = cv.nodes.map((n) => ({ ...n }));
  const color = new Map(nodes.filter((n) => n.color).map((n) => [n.id, n.color]));
  const edges = cv.edges.map((e) => (e.color || !color.has(e.toNode) ? e : { ...e, color: color.get(e.toNode) }));
  if (nodes.length) {
    const minX = Math.min(...nodes.map((n) => n.x)), minY = Math.min(...nodes.map((n) => n.y));
    const links = others.filter((f) => f !== selfFile).map((f) => `[[${f.split("/").pop()}|${f.split("/").pop().replace(".canvas", "")}]]`).join(" · ");
    const text = `## Tuvaller\n\n${links}`;
    nodes.push({ id: "nav-tuvaller", type: "text", text, x: minX, y: minY - 24 - nodeHeight(text, 520), width: 520, height: nodeHeight(text, 520) });
  }
  return { nodes, edges };
}
const edgeOf = (id, from, fs, to, ts, label) => ({ id, fromNode: from, fromSide: fs, toNode: to, toSide: ts, ...(label ? { label } : {}) });

/** Bir turun yaşam döngüsü: istem → çalışma → belgeleme → gönderim. */
function buildFlowCanvas({ wl, has }) {
  const lk = (f, label) => (has(f) ? wl(f, label) : label);
  const A = (n) => lk(`docs/brain/actions/${n}.md`, n);
  const cols = [
    { title: "1 · İstem", color: "6", items: [
      { id: "istem", title: "İstem gelir", body: `\`UserPromptSubmit\` kancası belge kuralını hatırlatır; istem metni hiçbir yere kaydedilmez. ${A("doc-sync")}` },
      { id: "oku", title: "Önce harita", body: `${lk("docs/brain/MAP.md", "MAP")} → ${lk("docs/brain/BRAIN.md", "BRAIN")} okuma sırası → işe uygun aksiyon notu. Tüm repo taranmaz.` },
    ] },
    { title: "2 · Çalışma", color: "4", items: [
      { id: "kod", title: "Kod ve ayar", body: `Önce \`Grep\`/\`Glob\`, sonra gereken satırlar; IPC'de yol doğrulama; her yeni metin 8 dilde. ${A("security-kvkk")} · ${A("i18n")}` },
      { id: "test", title: "Doğrulama", body: `\`npm test\`, \`tsc\`, \`perf:render\`, \`live:check\`, \`obsidian:live\`. ${A("testing")} · ${A("performance")}` },
    ] },
    { title: "3 · Belgeleme", color: "3", items: [
      { id: "belge", title: "Aksiyon ve karar", body: `İlgili aksiyon notu, tarihli ${lk("docs/brain/DECISIONS.md", "DECISIONS")} kaydı; bağlantıları \`npm run brain\` üretir. ${A("obsidian")}` },
      { id: "surumnotu", title: "Sürüm ve devir notu", body: `\`changelog.d/\` parçası (tr+en), Durum notu, wiki TR+EN. ${A("versioning")} · ${A("wiki")}` },
    ] },
    { title: "4 · Gönderim", color: "2", items: [
      { id: "stop", title: "Stop kancası", body: `Belge eksikse turu bir kez durdurur; sonra günlüğe işler, \`brain:check\` ve otomatik commit. ${A("autopilot")}` },
      { id: "pr", title: "PR ve CI", body: `\`auto/\` dalı → PR → CI yeşilse auto-merge. Yeşil olmadan "yayında" denmez. ${A("ci-cd")}` },
      { id: "yayin", title: "Sürüm", body: `PR içinde hazırlanır; birleşince etiket ve GitHub Release (tr+en). ${A("release")}` },
    ] },
    { title: "5 · Ajan araç zinciri", color: "5", items: [
      { id: "arac", title: "Araç çağrısı", body: `Ajan dosya okur/düzenler, komut önerir; araçlar ana süreçte, yalnız güvenilen klasörde. ${A("ai-assistant")}` },
      { id: "onay", title: "Kullanıcı onayı", body: `Düzenleme ve komut onay ister (satır satır kabul, otomatik onay yalnız ayarla). ${A("agent-board")}` },
      { id: "ipcdog", title: "IPC doğrulama", body: `Her kanal yolu, boyutu ve türü ana süreçte doğrular; renderer'a Node yok. ${A("security-kvkk")}` },
      { id: "guvkapi", title: "Güvenlik kapısı", body: `Yeni IPC işleyicisi \`ipc-reviewed.json\` ve testle kapıdan geçer; sır tarama ve yol sınırı. ${A("testing")}` },
    ] },
  ];
  const { nodes, gid } = layoutColumns(cols);
  const edges = [
    edgeOf("g1-2", gid(0), "right", gid(1), "left", "işe başla"),
    edgeOf("g2-3", gid(1), "right", gid(2), "left", "yaz"),
    edgeOf("g3-4", gid(2), "right", gid(3), "left", "gönder"),
    edgeOf("g4-5", gid(3), "right", gid(4), "left", "ajan çalışırsa"),
    edgeOf("arac-onay", "arac", "bottom", "onay", "top", ""),
    edgeOf("onay-ipc", "onay", "bottom", "ipcdog", "top", "onaylanınca"),
    edgeOf("ipc-guv", "ipcdog", "bottom", "guvkapi", "top", ""),
    edgeOf("istem-oku", "istem", "bottom", "oku", "top", ""),
    edgeOf("kod-test", "kod", "bottom", "test", "top", "değişince"),
    edgeOf("belge-surum", "belge", "bottom", "surumnotu", "top", ""),
    edgeOf("stop-pr", "stop", "bottom", "pr", "top", ""),
    edgeOf("pr-yayin", "pr", "bottom", "yayin", "top", "birleşince"),
  ];
  return { nodes, edges };
}

/** Son sürümler (release-notes dosya düğümleri) ve yayın hattı. */
function buildReleaseCanvas({ wl, has, releases }) {
  const lk = (f, label) => (has(f) ? wl(f, label) : label);
  const A = (n) => lk(`docs/brain/actions/${n}.md`, n);
  const last = releases.slice(0, 4).reverse(); // eskiden yeniye, soldan sağa
  const W = 420, step = 560;
  const nodes = [], edges = [];
  nodes.push({ id: "sg", type: "group", label: "Son sürümler (eskiden yeniye)", x: -24, y: -64, width: last.length * step - (step - W) + 48, height: 340, color: "5" });
  last.forEach((f, i) => { nodes.push({ id: `s${i}`, type: "file", file: f, x: i * step, y: 0, width: W, height: 252, color: "5" }); if (i) edges.push(edgeOf(`s${i - 1}-s${i}`, `s${i - 1}`, "right", `s${i}`, "left", "sonraki")); });
  const stages = [
    ["parca", "Sürüm notu parçası", `\`changelog.d/\` altında tr+en çift; etiket düzeyi belirler. ${A("versioning")}`],
    ["duzey", "Düzey hesabı", "Varsayılan patch; `[feat]` ≥ 2 ya da ≥ 6 madde minor; major yalnız elle; `[docs]` sürüm çıkarmaz."],
    ["hazir", "Sürüm PR'ı", "`release.mjs prepare`: `package.json`, `CHANGELOG`, `release-notes/`, `VERSIONS`, üst belgeler."],
    ["etiket", "Etiket ve Release", `CI açıklamalı \`vX.Y.Z\` etiketini atar, Release'i Türkçe + İngilizce çıkarır. ${A("release")} · ${A("ci-cd")}`],
    ["wiki", "Wiki yansıtma", `\`main\`'e girince wiki TR+EN GitHub Wiki'ye aynalanır. ${A("wiki")}`],
  ];
  const sw = 360, sstep = 440; let h2 = 0;
  nodes.push({ id: "hg", type: "group", label: "Yayın hattı", x: -24, y: 340, width: stages.length * sstep - (sstep - sw) + 48, height: 0, color: "2" });
  stages.forEach(([id, title, body], i) => {
    const text = `## ${title}\n\n${body}`; const h = nodeHeight(text, sw); h2 = Math.max(h2, h);
    nodes.push({ id, type: "text", text, x: i * sstep, y: 400, width: sw, height: h, color: "2" });
    if (i) edges.push(edgeOf(`${stages[i - 1][0]}-${id}`, stages[i - 1][0], "right", id, "left", ""));
  });
  nodes.find((n) => n.id === "hg").height = 60 + h2 + 40;
  if (last.length) edges.push(edgeOf("hat-surum", "hg", "top", "sg", "bottom", "çıktısı"));
  return { nodes, edges };
}

/** Güvenlik kapıları ve dışarıya veri giden yollar (PRIVACY ile uyumlu özet; ayrıntı orada). */
/** IPC kanalları: electron/ ve electron-main.cjs içindeki `ipcMain.handle/on('kanal')` kayıtları, kod alanına (electron/<konu>) göre. Salt okunur. */
export function ipcCounts(root = ROOT) {
  const files = [];
  const walk = (d) => { let es = []; try { es = readdirSync(join(root, d), { withFileTypes: true }); } catch { return; } for (const e of es) { const p = `${d}/${e.name}`; if (e.isDirectory()) walk(p); else if (e.name.endsWith(".cjs")) files.push(p); } };
  walk("electron");
  if (existsSync(join(root, "electron-main.cjs"))) files.push("electron-main.cjs");
  const byArea = new Map();
  let total = 0;
  for (const f of files) {
    let src = "";
    try { src = readFileSync(join(root, f), "utf8"); } catch { continue; }
    const area = codeArea(f);
    for (const m of src.matchAll(/ipcMain\.(?:handle|on)\(\s*['"]([\w:.-]+)['"]/g)) {
      const a = byArea.get(area) || { n: 0, prefixes: new Map() };
      a.n++; total++;
      const pre = m[1].includes(":") ? m[1].split(":")[0] : "(öneksiz)";
      a.prefixes.set(pre, (a.prefixes.get(pre) || 0) + 1);
      byArea.set(area, a);
    }
  }
  return { total, byArea };
}

/** IPC tuvali: preload köprüsü → ana süreç konuları (kanal sayısı, önekler, izleyen aksiyonlar) → kapılar. */
/**
 * Test kapsamı (koddan): scripts/tests/*.test.cjs dosyaları ile aksiyonların ön yazıdaki enforcedBy listeleri eşlenir.
 * orphan = hiçbir aksiyonun anmadığı test (kural→test bağı eksik); byTest = test → onu koruyan aksiyonlar.
 */
export function testCoverage(root, actions) {
  let tests = [];
  try { tests = readdirSync(join(root, "scripts", "tests")).filter((f) => /\.test\.cjs$/.test(f)).sort(); } catch { /* test klasörü yok */ }
  const byTest = new Map(tests.map((t) => [t, []]));
  for (const a of actions) for (const t of a.enforcedBy || []) { const b = String(t).split("/").pop(); if (byTest.has(b)) byTest.get(b).push(a.name); }
  return { total: tests.length, byTest, orphan: [...byTest].filter(([, v]) => !v.length).map(([t]) => t) };
}

/** PANO'da her tablonun altına yazılan tek satır: ne işe yarar, ne zaman bakılır (T8). */
export const BASE_PURPOSE = {
  "Kasa.base": "tüm görünümler tek dosyada; ne aradığına göre sekme seç (aksiyonlar, kararlar, bu hafta değişenler, boyut bütçesi). Ne zaman: genel bakış gerektiğinde.",
  "Aksiyonlar.base": "her aksiyonun amacı, tetikleyicisi, yazdığı yerler. Ne zaman: işe başlarken doğru aksiyon notunu bulmak için.",
  "Test-kapsami.base": "her aksiyonu hangi testin koruduğu ve hangi kodu izlediği. Ne zaman: değişiklikten sonra hangi testi koşturacağını seçerken.",
  "Bayat-notlar.base": "en uzun süredir dokunulmayan notlar. Ne zaman: belge temizliği ve gözden geçirme turunda.",
  "Bakim.base": "kasadaki notlar boyuta göre. Ne zaman: bölünecek ya da şişen not ararken.",
  "Ayrintilar.base": "ayrıntı notları üst aksiyonuna göre gruplu. Ne zaman: bir aksiyonun tarihli ayrıntısını ararken.",
  "Kararlar.base": "aylık karar arşivi dosyaları. Ne zaman: eski bir kararın gerekçesini ararken.",
  "Devir-notlari.base": "oturumlar arası devir notları, yeniden eskiye. Ne zaman: işe başlarken son durumu görmek için.",
  "Surum-parcalari.base": "yayımlanmamış sürüm notu parçaları. Ne zaman: sürüm öncesi neyin çıkacağını görmek için.",
};
const BASE_TITLES = { "Kasa.base": "Kasa: tüm görünümler tek dosyada (sekmelerle gez)", "Aksiyonlar.base": "Aksiyonlar", "Test-kapsami.base": "Test kapsamı: aksiyon → denetleyen test", "Bayat-notlar.base": "Bayat notlar", "Bakim.base": "Bakım: büyükten küçüğe", "Ayrintilar.base": "Ayrıntı notları", "Kararlar.base": "Karar arşivi", "Devir-notlari.base": "Devir notları", "Surum-parcalari.base": "Sürüm notu parçaları" };

/** Kasa panosu (docs/brain/PANO.md): Bases tabloları gömülü, tuval bağlantıları ve ajan okuma sırası. Üretilir; elle yazılmaz. */
export function buildPano({ wl, has, actions, bases, canvases, themes, backlog }) {
  const L = (f, label) => (has(f) ? wl(f, label) : label);
  const order = (b) => (b === "Kasa.base" ? "0" : "1") + b;
  const sorted = [...bases].sort((a, b) => order(a).localeCompare(order(b)));
  const baseTitle = (b) => BASE_TITLES[b] || b.replace(/\.base$/, "").replace(/-/g, " ");
  const canvasDesc = (f) => (f === CANVAS_FILE ? "katmanlar ve akış, tek bakışta" : f === CODE_CANVAS_FILE ? "arayüz → köprü → ana süreç modülleri" : themes[f] ? themes[f][1] : "");
  return [
    "---", "tags: [harita]", "type: harita", "---", "# Kasa panosu", "",
    `> \`scripts/vault.mjs\` üretir; **elle düzenleme**. Aşağıdaki tablolar Obsidian Bases ile **canlı** gömülüdür (not açıkken güncel kalır). Giriş: ${L(MAP_FILE, "MAP")} · ${L("docs/brain/BRAIN.md", "BRAIN")}.`, "",
    `**${actions.length}** aksiyon · **${sorted.length}** tablo · **${canvases.length}** tuval.`,
    ...(!backlog || !backlog.total ? [] : [`**Bulgular** ([[BACKLOG]]): ${backlog.total} kayıt · ${Object.entries(backlog.by).map(([k, v]) => `${k} ${v}`).join(" · ")}.`]), "",
    "## Ajan için okuma sırası",
    `1. ${L("docs/brain/BRAIN.md", "BRAIN")}: okuma sırası ve aksiyon listesi`,
    `2. ${L(MAP_FILE, "MAP")}: kasanın girişi (türe göre katmanlar, açık işler)`,
    `3. İlgili aksiyon notu (\`docs/brain/actions/\`): ön yazıdaki \`watches\` (izlenen kod) ve \`enforcedBy\` (koruyan test)`,
    `4. ${L("AGENT.md", "AGENT")}: devir notu (Durum) · ${L("docs/brain/DECISIONS.md", "DECISIONS")}: karar günlüğü`,
    `5. ${L("docs/brain/RAPORLAR.md", "RAPORLAR")}: rapor üreten araçlar, tetikleyiciler, çıktılar (grafik: RAPOR tuvali)`,
    "", "## Tablolar (canlı)", "",
    ...sorted.flatMap((b) => [`### ${baseTitle(b)}`, ...(BASE_PURPOSE[b] ? [`*${BASE_PURPOSE[b]}*`, ""] : []), `![[${b}]]`, ""]),
    "## Tuvaller",
    ...canvases.map((f) => `- [[${f.split("/").pop()}|${f.split("/").pop().replace(".canvas", "")}]]: ${canvasDesc(f)}`),
    "", "## Grafik görünümü",
    `Süzgeç görünümleri ve renk grupları ${L(MAP_FILE, "MAP")} içinde listelenir; okunabilirlik ayarları \`.obsidian/nova-graph-seed.json\` damgasıyla bir kez uygulanır.`,
  ].join("\n") + "\n";
}

/** Test tuvali: özet + aksiyonlar (alfabetik, üç sütun) ve her birini koruyan testler. */
export function buildTestCanvas({ wl, has, actions, testcov }) {
  const lk = (f, label) => (has(f) ? wl(f, label) : label);
  const short = (t) => t.replace(/\.test\.cjs$/, "");
  const sorted = [...actions].sort((a, b) => a.name.localeCompare(b.name));
  const withTests = sorted.filter((a) => (a.enforcedBy || []).length);
  const shared = [...testcov.byTest].filter(([, v]) => v.length > 1).length;
  const item = (a) => {
    const names = (a.enforcedBy || []).map((t) => short(String(t).split("/").pop()));
    const shown = names.slice(0, 6).map((n) => `\`${n}\``).join(" · ");
    return { id: `t-${a.name}`, title: `${a.name} (${names.length} test)`, body: `${lk(a.file, a.name)}\n\n${shown || "—"}${names.length > 6 ? ` · +${names.length - 6}` : ""}` };
  };
  const per = Math.ceil(sorted.length / 3);
  const part = (i) => sorted.slice(i * per, (i + 1) * per);
  const chunk = (i) => part(i).map(item);
  const range = (i) => { const p = part(i); return p.length ? `${p[0].name} … ${p[p.length - 1].name}` : "—"; };
  const cols = [
    { title: "Özet", color: "1", items: [
      { id: "t-ozet", title: "Kural → test bağı", body: `**${actions.length}** aksiyon, **${testcov.total}** test dosyası. Ön yazıda \`enforcedBy\` olan aksiyon: **${withTests.length}/${actions.length}**. Birden çok aksiyonun paylaştığı test: **${shared}**.` },
      { id: "t-yetim", title: "Hiçbir aksiyonda anılmayan test", body: testcov.orphan.length ? testcov.orphan.slice(0, 12).map((t) => `\`${short(t)}\``).join(" · ") + (testcov.orphan.length > 12 ? ` · +${testcov.orphan.length - 12}` : "") : "Yok: her test en az bir aksiyonun kuralını korur (\`brain:check\` denetler)." },
      { id: "t-nasil", title: "Nasıl okunur", body: `Kutu = aksiyon; altındaki adlar onu koruyan testlerdir (\`scripts/tests/<ad>.test.cjs\`). Yeni kural yazınca testini aksiyonun \`enforcedBy\` listesine ekle. ${lk("docs/brain/actions/testing.md", "testing")} · ${lk("docs/brain/actions/qa-automation.md", "qa-automation")}` },
    ] },
    { title: `Aksiyonlar: ${range(0)}`, color: "4", items: chunk(0) },
    { title: `Aksiyonlar: ${range(1)}`, color: "6", items: chunk(1) },
    { title: `Aksiyonlar: ${range(2)}`, color: "5", items: chunk(2) },
  ];
  const { nodes, gid } = layoutColumns(cols, { step: 520, W: 440 });
  const edges = [edgeOf("t-1", gid(0), "right", gid(1), "left", "aksiyonlar"), edgeOf("t-2", gid(1), "right", gid(2), "left", ""), edgeOf("t-3", gid(2), "right", gid(3), "left", "")];
  return { nodes, edges };
}

export function buildIpcCanvas({ wl, has, actions, ipc }) {
  const lk = (f, label) => (has(f) ? wl(f, label) : label);
  const watchers = (area) => actions.filter((a) => a.watches.some((w) => codeArea(w) === area)).map((a) => a.name);
  const areas = [...ipc.byArea].sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0]));
  const items = areas.map(([area, a], i) => {
    const pre = [...a.prefixes].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).slice(0, 4).map(([p, n]) => `\`${p}\` ${n}`).join(" · ");
    const ws = watchers(area).slice(0, 4).map((n) => lk(`docs/brain/actions/${n}.md`, n));
    return { id: `ipc-${i}`, title: `${area} (${a.n} kanal)`, body: `Önekler: ${pre}\n\nİzleyen aksiyonlar: ${ws.length ? ws.join(" · ") : "—"}` };
  });
  const cols = [
    { title: "Köprü", color: "1", items: [
      { id: "preload", title: "electron-preload.cjs", body: `Renderer'a yalnız adlandırılmış işlevler verir (\`window.electronAPI\`); her biri bir kanala gider. Toplam **${ipc.total}** kanal kaydı, ${areas.length} kod alanında.` },
    ] },
    { title: "Ana süreç: kanallar (koddan sayılır)", color: "4", items },
    { title: "Kapılar", color: "3", items: [
      { id: "kapi-guard", title: "Çağıran doğrulaması", body: "`security/ipc-guard.cjs`: kanal yalnız ana pencere ya da Ajanlar penceresinden çağrılabilir (`fromMain`)." },
      { id: "kapi-inc", title: "Girdi incelemesi", body: `Doğrulama işareti olmayan işleyiciler \`scripts/ipc-reviewed.json\` içinde gerekçeyle listelenir (\`npm run ipc:girdi\`). ${lk("docs/brain/actions/security-kvkk.md", "security-kvkk")}` },
    ] },
  ];
  const { nodes, gid } = layoutColumns(cols, { step: 660 });
  const edges = [edgeOf("i-pre", gid(0), "right", gid(1), "left", "IPC kanalı"), edgeOf("i-kapi", gid(1), "right", gid(2), "left", "kapıdan geçen")];
  return { nodes, edges };
}

/** Dış istek konak envanteri (C1): izin listesinden { host, kind, note }; liste yoksa boş. */
export function egressInventory(root = ROOT) {
  try { return parseInventory(readFileSync(join(root, EGRESS_INVENTORY), "utf8")); } catch { return []; }
}

/** İş akışı envanteri (C2/C3): `.github/workflows/*.yml` dosyalarından ad, tetikleyici, cron, iş sayısı, gizli anahtar ADLARI (değer yok), bot PR işareti. Yalnız yerel okur. */
export function workflowInfo(root = ROOT) {
  const dir = join(root, ".github", "workflows");
  let names = [];
  try { names = readdirSync(dir).filter((f) => /\.ya?ml$/.test(f)).sort(); } catch { return []; }
  const KNOWN = ["push", "pull_request", "pull_request_target", "merge_group", "schedule", "workflow_run", "workflow_dispatch", "workflow_call", "release", "issues", "issue_comment", "check_suite"];
  return names.map((file) => {
    const text = readFileSync(join(dir, file), "utf8").replace(/\r\n/g, "\n");
    const name = (/^name:\s*["']?(.+?)["']?\s*$/m.exec(text) || [, file])[1];
    const onBlock = (/^on:\s*\n((?:[ \t]+.*\n|\n)*)/m.exec(text) || [, ""])[1];
    const onInline = (/^on:\s*\[?([^\n\[\]]+)\]?\s*$/m.exec(text) || [, ""])[1];
    const triggers = KNOWN.filter((k) => new RegExp(`^[ \\t]{2}${k}\\s*:`, "m").test(onBlock) || new RegExp(`\\b${k}\\b`).test(onInline));
    const crons = [...onBlock.matchAll(/cron:\s*["']([^"']+)["']/g)].map((m) => m[1]);
    const jobsBlock = (/^jobs:\s*\n([\s\S]*)$/m.exec(text) || [, ""])[1];
    const jobs = (jobsBlock.match(/^  [A-Za-z0-9_-]+:\s*$/gm) || []).length;
    const secrets = [...new Set([...text.matchAll(/secrets\.([A-Z][A-Z0-9_]*)/g)].map((m) => m[1]))].filter((s) => s !== "GITHUB_TOKEN").sort();
    const botPr = /gh pr create|create-pull-request|gh pr merge|--auto --squash/.test(text);
    const token = /RELEASE_TOKEN/.test(text) ? "RELEASE_TOKEN" : /GITHUB_TOKEN|github\.token/.test(text) ? "GITHUB_TOKEN" : "—";
    return { file, name, triggers, crons, jobs, secrets, botPr, token, timeouts: (text.match(/timeout-minutes:/g) || []).length };
  });
}

/** Karar günlüğü ay özeti (C5): DECISIONS.md ve arşivlerindeki `## GG.AA.YYYY — başlık` satırları → Map("2026-12" → { count, titles:[{d,t}] }), yeniden eskiye. */
export function decisionMonths(root = ROOT) {
  const files = [DECISIONS_FILE];
  try { for (const f of readdirSync(join(root, DECISIONS_DIR)).filter((x) => x.endsWith(".md")).sort()) files.push(`${DECISIONS_DIR}/${f}`); } catch { /* arşiv yok */ }
  const months = new Map();
  for (const f of files) {
    let text = ""; try { text = readFileSync(join(root, f), "utf8"); } catch { continue; }
    for (const m of text.matchAll(/^##\s+(\d{2})\.(\d{2})\.(\d{4})\s*[—-]\s*(.+)$/gm)) {
      const key = `${m[3]}-${m[2]}`;
      if (!months.has(key)) months.set(key, { count: 0, titles: [] });
      const e = months.get(key); e.count++; e.titles.push({ d: `${m[1]}.${m[2]}`, t: m[4].trim() });
    }
  }
  return new Map([...months].sort((a, b) => (a[0] < b[0] ? 1 : -1)));
}

const TRIG_AD = { pull_request: "PR", pull_request_target: "PR(hedef)", workflow_dispatch: "elle", workflow_run: "zincir", schedule: "zamanlı" };
const trigText = (w) => w.triggers.map((t) => TRIG_AD[t] || t).join(", ") || "—";
const wfBody = (w) => `\`${w.file}\`\n\nTetik: ${trigText(w)}${w.crons.length ? ` · cron ${w.crons.join(" ; ")}` : ""}\n\nİş: ${w.jobs} · zaman aşımı: ${w.timeouts}${w.secrets.length ? `\n\nGizli anahtar adları: ${w.secrets.join(", ")}` : ""}`;
const wfId = (w) => `w-${w.file.replace(/\.ya?ml$/, "")}`;

/** C2: iş akışı tuvali. Üç sütun: her push/PR, zamanlı, olay zinciri/elle. Üretilir; gizli anahtarın yalnız ADI görünür, değeri hiçbir yerde yok. */
export function buildWorkflowCanvas({ wf }) {
  const pick = (w) => (w.triggers.some((t) => ["push", "pull_request", "pull_request_target", "merge_group"].includes(t)) ? 0 : w.triggers.includes("schedule") ? 1 : 2);
  const titles = ["Her push ve PR", "Zamanlı (cron)", "Olay zinciri, elle, çağrılan"];
  const cols = titles.map((title, i) => ({ title: `${title} (${wf.filter((w) => pick(w) === i).length})`, color: ["4", "5", "6"][i], items: wf.filter((w) => pick(w) === i).map((w) => ({ id: wfId(w), title: w.name, body: wfBody(w) })) }));
  const { nodes, gid } = layoutColumns(cols, { step: 480, grow: 1.2 });
  return { nodes, edges: [edgeOf("wf-0-2", gid(0), "right", gid(2), "left", "workflow_run zinciri"), edgeOf("wf-1-2", gid(1), "right", gid(2), "left", "zamanlı iş sonucu")] };
}

/** C3: bot PR hattı. Kendi PR açan/birleştiren iş akışları, kullandıkları belirteçle ayrılır (RELEASE_TOKEN PR olayını tetikler, GITHUB_TOKEN tetiklemez). */
export function buildBotCanvas({ wf, wl, has }) {
  const lk = (f, label) => (has(f) ? wl(f, label) : label);
  const bots = wf.filter((w) => w.botPr);
  const cols = [
    { title: "RELEASE_TOKEN: PR olayı CI'yi tetikler", color: "4", items: bots.filter((w) => w.token === "RELEASE_TOKEN").map((w) => ({ id: wfId(w), title: w.name, body: wfBody(w) })) },
    { title: "GITHUB_TOKEN: CI'yi tetiklemez", color: "2", items: bots.filter((w) => w.token !== "RELEASE_TOKEN").map((w) => ({ id: wfId(w), title: w.name, body: wfBody(w) })) },
    { title: "Kural", color: "6", items: [{ id: "bot-kural", title: "Zorunlu kontroller", body: `\`main\` korumalı: PR squash, "Kalite, Güvenlik ve Performans" ve "Statik kod taraması (Semgrep)" yeşil olmadan birleşmez. Ayrıntı: ${lk("docs/brain/actions/ci-cd.md", "ci-cd")}, ${lk("docs/brain/actions/autopilot.md", "autopilot")}.` }] },
  ];
  const { nodes, gid } = layoutColumns(cols, { step: 480, grow: 1.2 });
  return { nodes, edges: [edgeOf("bot-0-2", gid(0), "right", gid(2), "left", "kapıdan geçer"), edgeOf("bot-1-2", gid(1), "right", gid(2), "left", "kapıdan geçer")] };
}

/** C5: karar zaman çizelgesi: ay başına bir sütun (karar sayısı + en yeni 6 başlık). DECISIONS ve arşivlerden okunur. */
export function buildDecisionTimeline({ decs, wl, has }) {
  const lk = (f, label) => (has(f) ? wl(f, label) : label);
  const months = [...decs].slice(0, 6).reverse(); // en eski → en yeni, en çok 6 ay
  const cols = months.map(([key, m], i) => ({ title: `${key} · ${m.count} karar`, color: ["3", "4", "5", "6", "2", "1"][i % 6], items: [{ id: `ay-${key}`, title: key, body: m.titles.slice(0, 6).map((x) => `- ${x.d} ${x.t.length > 78 ? `${x.t.slice(0, 75)}…` : x.t}`).join("\n") + `\n\nTümü: ${lk(key >= "2026-12" ? "docs/brain/DECISIONS.md" : `docs/brain/decisions/karar-${key}.md`, key >= "2026-12" ? "DECISIONS" : `karar-${key}`)}` }] }));
  const { nodes, gid } = layoutColumns(cols, { step: 480, grow: 1.2 });
  const edges = months.slice(1).map((_, i) => edgeOf(`ay-${i}`, gid(i), "right", gid(i + 1), "left", "sonraki ay"));
  return { nodes, edges };
}

/** C1: dış istek veri akışı taslağı: konaklar türüne göre (istek, bağlayıcı, tıklama, örnek). Kaynak `security-dis-istekler.md` izin listesi. HUKUKİ ONAY İÇERMEZ: hukuki sebep, saklama, yurt dışı aktarım kurucu onayıyla `security-kvkk` tablosunda. */
export function buildEgressCanvas({ egress, wl, has }) {
  const lk = (f, label) => (has(f) ? wl(f, label) : label);
  const KINDS = [["istek", "İstek: uygulama kendisi ağa gider", "1"], ["bağlayıcı", "Bağlayıcı: kullanıcının eklediği MCP sunucusu", "2"], ["tıklama", "Tıklama: yalnız kullanıcı tıklayınca tarayıcıda açılır", "4"], ["örnek", "Örnek: ağ isteği yok (karşılaştırma/arayüz örneği)", "6"]];
  const cols = KINDS.map(([k, title, color]) => ({ title: `${k} (${egress.filter((x) => x.kind === k).length})`, color, items: [{ id: `egress-${k}`, title, body: egress.filter((x) => x.kind === k).map((x) => `- \`${x.host}\`: ${x.note}`).join("\n") || "—" }] }));
  const { nodes, gid } = layoutColumns(cols, { step: 480, grow: 1.2 });
  nodes.push({ id: "egress-not", type: "text", text: `## Taslak, hukuki onay değil\n\nBu tuval koddaki gerçek konak adreslerinden üretilir (izin listesi + \`egress-scan\`). Veri türü, amaç, hukuki sebep, saklama süresi ve yurt dışı aktarım değerlendirmesi ${lk("docs/brain/actions/security-kvkk.md", "security-kvkk")} tablosunda ve kurucu onayına tabidir; bu tuval onların yerine geçmez.`, x: 0, y: -380, width: 900, height: 200, color: "1" });
  nodes[nodes.length - 1].height = nodeHeight(nodes[nodes.length - 1].text, 900);
  nodes[nodes.length - 1].y = -64 - 24 - nodes[nodes.length - 1].height - 40;
  const edges = [edgeOf("egress-n0", "egress-not", "bottom", gid(0), "top"), edgeOf("egress-n1", "egress-not", "bottom", gid(1), "top"), edgeOf("egress-n2", "egress-not", "bottom", gid(2), "top"), edgeOf("egress-n3", "egress-not", "bottom", gid(3), "top")];
  return { nodes, edges };
}

function buildReportCanvas({ wl, has }) {
  const lk = (f, label) => (has(f) ? wl(f, label) : label);
  const A = (n) => lk(`docs/brain/actions/${n}.md`, n);
  const cols = [
    { title: "Tetikleyici", color: "1", items: [
      { id: "t-6s", title: "Her 6 saatte (CI)", body: "`health-monitor.yml`: build + bütçe + açık denetimi." },
      { id: "t-gun", title: "Günlük ve haftalık (CI)", body: "`dep-advisory.yml` günlük danışma, `dep-autopilot.yml` pazartesi güncelleme PR'ı." },
      { id: "t-hafta", title: "Haftalık (CI)", body: "`kasa-bekci.yml`: pazartesi, tek issue." },
      { id: "t-elle", title: "Elle (npm komutu)", body: "`ipc:girdi`, `analytics:report`, `obsidian:live`." },
    ] },
    { title: "Üretici (scripts/)", color: "3", items: [
      { id: "u-health", title: "health-monitor.mjs", body: "Sağlık, güvenlik, boyut bütçesi." },
      { id: "u-dep", title: "dep-update.mjs / dep-review.mjs", body: "`npm outdated` + `npm audit`; güvenli (patch/minor) ve major ayrılır." },
      { id: "u-bekci", title: "kasa-bekci.mjs", body: "Bayat belge, kod kayması, wiki kayması, karar yaşlanması, gizli bilgi şüphesi." },
      { id: "u-ipc", title: "ipc-input-report.mjs", body: "IPC işleyicilerinde girdi doğrulama adayları (sezgisel)." },
      { id: "u-an", title: "analytics-report.mjs", body: "Anonim toplam sayılar; kişi ve IP yok." },
      { id: "u-live", title: "obsidian-live.mjs", body: "Gerçek Obsidian'da tuval ve Base ölçümü." },
    ] },
    { title: "Çıktı ve sahibi", color: "4", items: [
      { id: "c-health", title: "health-out/report.md + issue", body: `Alarm varsa tek issue; düzelince kapanır. ${A("monitoring")}` },
      { id: "c-dep", title: ".dep-autopilot/report.md + PR", body: `Doğrulama (tsc, test, build) geçerse otomatik birleşir. ${A("autopilot")}` },
      { id: "c-bekci", title: "Kasa bekçisi issue'su", body: `Sorun kalmayınca kendisi kapanır. ${A("obsidian")}` },
      { id: "c-ipc", title: "Konsol + ipc-reviewed.json", body: `Karar insana kalır; gerekçe dosyada. ${A("audit")}` },
      { id: "c-an", title: "Konsol tablosu", body: `Jeton yalnız ortam değişkeninde. ${A("analytics")}` },
      { id: "c-live", title: "rapor.json + ekran görüntüleri", body: "Geçici klasör; kasaya girmez." },
    ] },
  ];
  const { nodes, gid } = layoutColumns(cols, { step: 660 });
  nodes.push({ id: "r-hub", type: "text", text: `## Rapor merkezi\n\nTüm araçlar, çıktılar ve okuma notları: ${lk("docs/brain/RAPORLAR.md", "RAPORLAR")} · tablolar: ${lk("docs/brain/PANO.md", "PANO")}`, x: 660, y: -64 - 24 - 170, width: 420, height: 150 });
  const edges = [
    edgeOf("r-t-u", gid(0), "right", gid(1), "left", "çalıştırır"),
    edgeOf("r-u-c", gid(1), "right", gid(2), "left", "üretir"),
    edgeOf("r-hub-c", "r-hub", "right", gid(2), "top", "özet"),
  ];
  return { nodes, edges };
}

function buildTrustCanvas({ wl, has }) {
  const lk = (f, label) => (has(f) ? wl(f, label) : label);
  const A = (n) => lk(`docs/brain/actions/${n}.md`, n);
  const P = lk("PRIVACY.md", "PRIVACY");
  const cols = [
    { title: "Güvenilmeyen: arayüz", color: "1", items: [
      { id: "renderer", title: "Renderer", body: `React + Monaco. Node erişimi yok, \`contextIsolation\` açık; HTML basılan her yerde \`dompurify\`. ${lk("docs/brain/MIMARI.md", "MIMARI")}` },
      { id: "preload", title: "Preload köprüsü", body: "Yalnız adlandırılmış işlevler (`window.electronAPI`); her biri bir `ipcMain.handle` kanalına gider." },
    ] },
    { title: "Kapılar: ana süreç", color: "3", items: [
      { id: "yol", title: "Yol doğrulama", body: `Dosya IPC'si çalışma klasörü kapsamında; doğrulamasız işleyici testte "bekleyen". ${A("security-kvkk")}` },
      { id: "guven", title: "Klasör güveni", body: "Terminal, test, notebook ve Dev Container yalnız güvenilen klasörde ve kullanıcı eylemiyle çalışır." },
      { id: "ag", title: "Ağ koruması", body: "Dış istekler `netguard` üzerinden; her konak `egress` envanterinde olmalı (`egress:check`)." },
      { id: "riza", title: "Rıza", body: `Analitik ve ticari ileti yalnız onayla; yönetici adına rıza verilmez. Şu an analitik adresi tanımsız. ${A("analytics")}` },
    ] },
    { title: "Dış dünya", color: "4", items: [
      { id: "ollama", title: "Yerel Ollama", body: "AI, tamamlama, arama ve dikte yalnız bu makinede; bağlam makineden çıkmaz." },
      { id: "github", title: "GitHub (ABD)", body: "Giriş, depo/PR işlemleri; güncelleme denetiminde IP, sürüm, platform." },
      { id: "vsx", title: "Open VSX", body: "Eklenti arama sözcüğü ve IP; kullanıcı verisi yok." },
      { id: "sunucu", title: "Senin sunucuların", body: "Ortak düzenleme (`wss://`), SSH/SFTP ve MCP sunucuları: yalnız sen kurup açarsan, girdiğin adrese." },
    ] },
  ];
  const { nodes, gid } = layoutColumns(cols, { step: 660 });
  nodes.push({ id: "gizlilik", type: "text", text: `## Hukuki dayanak\n\nVeri, amaç, saklama ve yurt dışı aktarım: ${P} · ${lk("SECURITY.md", "SECURITY")}`, x: 660, y: -64 - 24 - 140, width: 420, height: nodeHeight(`## Hukuki dayanak\n\nVeri, amaç, saklama ve yurt dışı aktarım: ${P} · ${lk("SECURITY.md", "SECURITY")}`, 420), color: "6" });
  const edges = [
    edgeOf("r-p", "renderer", "bottom", "preload", "top", "çağrı"),
    edgeOf("g-ren", gid(0), "right", gid(1), "left", "IPC kanalı"),
    edgeOf("g-dis", gid(1), "right", gid(2), "left", "yalnız kapıdan geçen"),
    edgeOf("g-priv", "gizlilik", "right", gid(2), "top", "veri akışı"),
  ];
  return { nodes, edges };
}

/** Kod alanı → bu alanı izleyen (ön yazı `watches`) aksiyonlar. Alan: electron/<konu>, electron-köprü, src/<katman>, scripts, .github, server, docs, diğer. */
export function codeArea(p) {
  const x = String(p).replace(/\\/g, "/");
  let m = /^electron\/([^/]+)\//.exec(x);
  if (m) return `electron/${m[1]}`;
  if (/^electron-(main|preload)\.cjs$/.test(x)) return "electron-köprü";
  m = /^src\/(components|services|i18n)\b/.exec(x);
  if (m) return `src/${m[1]}`;
  if (/^src\//.test(x)) return "src";
  m = /^(scripts|server|docs)\b/.exec(x);
  if (m) return m[1];
  if (/^\.github\//.test(x)) return ".github";
  return "diğer";
}

/** JSON Canvas: kod katmanları (arayüz → köprü → ana süreç modülleri; betik/CI) ve her alanı izleyen aksiyonlar. `watches` ön yazısından üretilir. */
export function buildCodeCanvas({ wl, actions }) {
  const byArea = new Map();
  for (const a of actions) for (const w of a.watches) {
    const k = codeArea(w);
    if (!byArea.has(k)) byArea.set(k, new Map());
    byArea.get(k).set(a.name, a);
  }
  const W = 400;
  const layers = [
    // [anahtarlar, x, renk, başlık]
    [["src/components", "src/services", "src/i18n", "src"], 0, "4", "Arayüz (renderer)"],
    [["electron-köprü"], 640, "6", "Köprü ve ana süreç"],
    [["electron/ai", "electron/git", "electron/mcp", "electron/remote", "electron/terminal", "electron/dev", "electron/workspace", "electron/security", "electron/app"], 1280, "2", "Ana süreç modülleri"],
    [["scripts", ".github", "server", "docs", "diğer"], 1920, "3", "Betik, CI ve belge"],
  ];
  const nodes = [];
  const present = new Set();
  for (const [keys, x, color, title] of layers) {
    const groupAt = nodes.length; // katman kutusu (group): başlık etiketi, içindeki alanları çerçeveler; boyutu içeriğe göre sonra yazılır
    nodes.push({ id: `kat-${x}`, type: "group", label: title, x: x - 24, y: -64, width: W + 48, height: 0, color });
    let y = 0;
    for (const k of keys) {
      const set = byArea.get(k);
      if (!set || !set.size) continue;
      const list = [...set.values()].sort((a, b) => a.name.localeCompare(b.name));
      const id = `alan-${k.replace(/[^a-z0-9]+/gi, "-")}`;
      const text = `## \`${k}\` (${list.length})\n\n${list.map((a) => wl(a.file, a.name)).join(" · ")}`;
      const h = nodeHeight(text, W);
      nodes.push({ id, type: "text", text, x, y, width: W, height: h, color });
      present.add(id);
      y += h + 40;
    }
    nodes[groupAt].height = y - 40 + 64 + 24;
  }
  // Oklar katman başlıkları arasında (okunur, birbirine girmez); alan içi iki bağ ayrıca
  const hdr = (x) => `kat-${x}`;
  const edge = (id, from, fs, to, ts, label) => ({ id, fromNode: from, fromSide: fs, toNode: to, toSide: ts, label });
  const edges = [
    edge("kat-ui-kopru", hdr(0), "right", hdr(640), "left", "preload köprüsü"),
    edge("kat-kopru-ana", hdr(640), "right", hdr(1280), "left", "IPC kanalı"),
    edge("kat-ana-betik", hdr(1280), "right", hdr(1920), "left", "testler ve CI"),
  ];
  const idOf = (k) => `alan-${k.replace(/[^a-z0-9]+/gi, "-")}`;
  if (present.has(idOf("src/components")) && present.has(idOf("src/services"))) edges.push(edge("comp-serv", idOf("src/components"), "bottom", idOf("src/services"), "top", "durum ve servis"));
  if (present.has(idOf("scripts")) && present.has(idOf(".github"))) edges.push(edge("scr-gh", idOf("scripts"), "bottom", idOf(".github"), "top", "CI'da koşar"));
  return { nodes, edges };
}

/** Koddaki (yorum, ileti, betik) `docs/brain|wiki/….md` yolları var mı. Bölme/taşıma sonrası kırık referansı yakalar. */
export function codeFiles(root = ROOT) {
  try {
    const out = execFileSync("git", ["-c", "core.quotepath=off", "ls-files", "-co", "--exclude-standard", "--", "src", "electron", "server", "scripts", ".github", "electron-main.cjs", "electron-preload.cjs", "package.json"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] });
    return [...new Set(out.split(/\r?\n/).filter((f) => /\.(tsx?|[cm]?js|json|ya?ml|css)$/.test(f) && !/^scripts\/tests\//.test(f)))];
  } catch { return []; }
}
export function docRefs(root, files, exists = (f) => existsSync(join(root, f))) {
  const seen = new Set(); const bad = [];
  for (const f of files) {
    let t; try { t = readFileSync(join(root, f), "utf8"); } catch { continue; }
    for (const m of t.matchAll(/docs\/(?:brain|wiki)\/[A-Za-z0-9_./-]+\.md/g)) {
      const k = `${f}|${m[0]}`;
      if (seen.has(k) || /YYYY/.test(m[0]) || exists(m[0])) continue; // YYYY: yer tutucu (karar-YYYY-MM.md)
      seen.add(k); bad.push({ file: f, ref: m[0] });
    }
  }
  return bad;
}

/** Kasa sağlığı (AUDIT raporu için): büyüyen notlar ve uzun süredir dokunulmayanlar. Salt okunur; ağ yok. */
export const HEALTH = { splitKb: 20, warnKb: 16, decisionsKb: 40, anyKb: 60, staleDays: 90, driftDays: 14, wikiDriftDays: 7 };
/** Notta `<!-- doğrulandı: GG.AA.YYYY -->` varsa o günün UTC saniyesi; yoksa 0. */
export function verifiedAt(root, f) {
  try {
    const text = readFileSync(join(root, f), "utf8");
    // Ön yazıdaki `verified: GG.AA.YYYY` (F1) ya da eski `<!-- doğrulandı: GG.AA.YYYY -->` işareti; ikisi varsa yenisi sayılır
    const m = /<!--\s*doğrulandı:\s*(\d{2})\.(\d{2})\.(\d{4})\s*-->/u.exec(text) || /^verified:\s*["']?(\d{2})\.(\d{2})\.(\d{4})["']?\s*$/mu.exec(text.slice(0, 2000));
    return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) / 1000 : 0;
  } catch { return 0; }
}

/** F5: doğrulama tarihi (ön yazı `verified` ya da eski işaret) taşıyan ama \`days\` günden eski aksiyon/ayrıntı/wiki notları. İşareti olmayan not bayatlıkta git tarihine göre sayılır, burada görünmez. */
export function verifyDue(root = ROOT, files = listNotes(root), now = new Date(), days = 180) {
  return files.filter((f) => /^docs\/(brain\/(actions|details)|wiki)\//.test(f)).map((f) => ({ f, t: verifiedAt(root, f) })).filter((x) => x.t && (now / 1000 - x.t) / 86400 > days).map((x) => ({ f: x.f, d: new Date(x.t * 1000).toISOString().slice(0, 10) })).sort((a, b) => a.d.localeCompare(b.d));
}

export function health(root = ROOT, files = listNotes(root), now = new Date()) {
  // Boyut ölçüsü elle yazılan metindir: üretilen `vault:*` blokları (otomatik bağlantılar) sayılmaz; yoksa bağlantı listesi büyüdükçe not "bölünmeli" görünürdü
  const kb = (f) => Math.round(Buffer.byteLength(readFileSync(join(root, f), "utf8").replace(/<!-- vault:[\w-]+:start -->[\s\S]*?<!-- vault:[\w-]+:end -->/g, "")) / 1024);
  const generated = (f) => /^(CHANGELOG|docs\/brain\/(STATE|LOG|AUDIT|VERSIONS|MAP|PANO|KOD-HARITASI|SURUM-HARITASI))\.md$|^docs\/brain\/katalog\/|^release-notes\/|^durum\.d\/|^changelog\.d\/|^docs\/brain\/decisions\//.test(f);
  const rows = files.filter((f) => !generated(f)).map((f) => ({ f, kb: kb(f) }));
  const split = rows.filter((r) => /^docs\/brain\/(actions|details)\//.test(r.f) && r.kb >= HEALTH.splitKb);
  const near = rows.filter((r) => /^docs\/brain\/(actions|details)\//.test(r.f) && r.kb >= HEALTH.warnKb && r.kb < HEALTH.splitKb);
  const big = rows.filter((r) => !/^docs\/brain\/(actions|details)\//.test(r.f) && (r.f === DECISIONS_FILE ? r.kb >= HEALTH.decisionsKb : r.kb >= HEALTH.anyKb));
  // Son değişiklik zamanı (sn): tek git çağrısı
  const last = lastCommit(root, ["docs/brain/actions", "docs/brain/details", "docs/wiki"]);
  // "Doğrulandı" işareti: içeriği elle gözden geçiren kişi `<!-- doğrulandı: GG.AA.YYYY -->` bırakır (npm run not:dogrula); bayatlık sayacı git tarihi ile bu tarihin yenisinden başlar
  for (const [f, t] of last) { const v = verifiedAt(root, f); if (v > t) last.set(f, v); }
  const drift = watchDrift(root, files, now);
  const iso = (t) => new Date(t * 1000).toISOString().slice(0, 10);
  const stale = [...last].filter(([f, t]) => files.includes(f) && (now / 1000 - t) / 86400 > HEALTH.staleDays).map(([f, t]) => ({ f, d: iso(t) })).sort((a, b) => a.d.localeCompare(b.d));
  // Wiki TR↔EN kayması: çiftin bir sayfası güncellenmiş, karşılığı HEALTH.wikiDriftDays günden fazla geride
  const wiki = WIKI_PAIRS.map(([tr, en]) => {
    const a = last.get(`docs/wiki/${tr}.md`), b = last.get(`docs/wiki/${en}.md`);
    if (!a || !b) return null;
    const days = Math.floor(Math.abs(a - b) / 86400);
    return days > HEALTH.wikiDriftDays ? { tr, en, days, behind: a < b ? tr : en } : null;
  }).filter(Boolean).sort((x, y) => y.days - x.days);
  return { split, near, big, stale, drift, wiki, enforce: enforcement(root, files), links: linkHealth(root, files) };
}

/**
 * Kasa sağlık skoru (0-100, yüksek iyi). Salt okunur özet: her kalem tavanlı ceza düşer, tek sorun skoru yıkmaz.
 * Kalemler: bölünmesi gereken not (5), yaklaşan boyut (2), kod notun önüne geçti (1, en çok 10), bayat (1, en çok 10),
 * wiki kayması (2), testsiz aksiyon (4), anılmayan test (2), az bağlı not (1, en çok 10). Dönen: { score, parts:[[etiket, ceza]] }.
 */
export function healthScore(h) {
  const cap = (n, per, max) => Math.min(max, n * per);
  const parts = [
    ["bölünmesi gereken not", cap(h.split.length, 5, 25)],
    ["yaklaşan boyut", cap(h.near.length, 2, 10)],
    ["kod notun önüne geçti", cap(h.drift.length, 1, 10)],
    ["bayat not", cap(h.stale.length, 1, 10)],
    ["wiki TR↔EN kayması", cap(h.wiki.length, 2, 10)],
    ["testsiz aksiyon", cap(h.enforce.uncovered.length, 4, 20)],
    ["hiçbir aksiyonda anılmayan test", cap((h.enforce.orphanTests || h.enforce.unreferenced || []).length, 2, 10)],
    ["az bağlı not", cap(h.links.weakTotal, 1, 10)],
  ].filter(([, p]) => p > 0);
  return { score: Math.max(0, 100 - parts.reduce((n, [, p]) => n + p, 0)), parts };
}

/**
 * Dizin hijyeni (salt okunur, git'in izlediği dosyalar; yerel boş klasörler sayılmaz, çıktı makineden bağımsız kalır):
 * hiçbir notun bağlamadığı `.base`/`.canvas`/ek dosyaları ve yalnız `.gitkeep` taşıyan klasörler. `docs/brain` altına bakar.
 */
export function dirHygiene(root = ROOT) {
  let tracked = [];
  try { tracked = execFileSync("git", ["ls-files", "-z", "docs/brain"], { cwd: root, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 }).split("\0").filter(Boolean); } catch { return { orphans: [], keepOnly: [] }; }
  const targets = new Set();
  for (const f of tracked.filter((x) => x.endsWith(".md") || x.endsWith(".canvas"))) {
    let text = ""; try { text = readFileSync(join(root, f), "utf8"); } catch { continue; }
    for (const m of text.matchAll(/\[\[([^\]|#]+)/g)) targets.add(m[1].trim().replace(/^.*\//, "").replace(/\.(base|canvas)$/i, "").toLowerCase());
    if (f.endsWith(".canvas")) for (const m of text.matchAll(/"file"\s*:\s*"([^"]+)"/g)) targets.add(m[1].replace(/^.*\//, "").replace(/\.[^.]+$/, "").toLowerCase());
  }
  const attach = tracked.filter((f) => /\.(base|canvas|png|jpe?g|gif|svg|pdf)$/i.test(f));
  const orphans = attach.filter((f) => !targets.has(basename(f).replace(/\.[^.]+$/, "").toLowerCase()) && !/\bMAP\.canvas$/.test(f)).sort();
  const dirs = new Map();
  for (const f of tracked) { const d = dirname(f); if (!dirs.has(d)) dirs.set(d, []); dirs.get(d).push(basename(f)); }
  const keepOnly = [...dirs].filter(([, fs]) => fs.every((n) => n === ".gitkeep")).map(([d]) => d).sort();
  return { orphans, keepOnly };
}

/**
 * Bağıntı sağlığı: en az bağlı elle yazılan notlar (üretilen ve toplu dizinler hariç) ve komşusu olmayan aksiyonlar.
 * Salt okunur; amaç "bu not grafikte neden yalnız?" sorusuna erken cevap vermek. Eşik: toplam bağ (giden + gelen) ≤ 4.
 */
export function linkHealth(root, files, { weakMax = 4, top = 8 } = {}) {
  const md = files.filter((f) => f.endsWith(".md"));
  const read = (f) => { try { return readFileSync(join(root, f), "utf8"); } catch { return ""; } };
  const g = buildGraph(md, read);
  const skip = /^(CHANGELOG\.md|docs\/brain\/(STATE|LOG|AUDIT|VERSIONS|MAP|PANO|KOD-HARITASI|SURUM-HARITASI|DOCKER)\.md|docs\/brain\/katalog\/|release-notes\/|durum\.d\/|changelog\.d\/|docs\/brain\/decisions\/|docs\/brain\/sablonlar\/|docs\/wiki\/_)/;
  const weak = md.filter((f) => !skip.test(f)).map((f) => ({ f, n: g.out.get(f).size + g.inn.get(f).size })).filter((x) => x.n <= weakMax)
    .sort((a, b) => a.n - b.n || a.f.localeCompare(b.f));
  const acts = actionMeta(root, files).map((a) => ({ name: a.name, watches: a.fm.watches || [], enforcedBy: a.fm.enforcedBy || [], why: String(a.fm["komsu-gerekce"] || "").trim() }));
  const nb = neighbourActions(acts);
  const alone = acts.filter((a) => !nb.has(a.name));
  // Ön yazıda `komsu-gerekce` (neden tek başına durduğu) yazılı aksiyon bilinçli ayrıktır: bilgi listesinden çıkar, ayrıca sayılır.
  const lonely = alone.filter((a) => !a.why).map((a) => a.name);
  const reasoned = alone.filter((a) => a.why).map((a) => a.name);
  return { weak: weak.slice(0, top), weakTotal: weak.length, lonely, reasoned };
}

/** Aksiyon ön yazıları (bir kez okunur): [{ name, file, fm }] */
/**
 * Bağlantı üçgeni (G7): aksiyon → ayrıntı → test → karar. Salt okunur bilgi raporu; "bu aksiyonun kararı/ayrıntısı/testi nerede?" sorusuna cevap.
 * Dönen: { noDecision:[ad], noDetail:[ad], noTest:[ad], total }. Karar = DECISIONS ve karar arşivlerinde `actions/<ad>` ya da `[[<ad>]]` anılması.
 */
export function linkTriangle(root = ROOT, files = listNotes(root)) {
  const acts = actionMeta(root, files);
  const read = (f) => { try { return readFileSync(join(root, f), "utf8"); } catch { return ""; } };
  const decisionText = files.filter((f) => f === DECISIONS_FILE || /^docs\/brain\/decisions\//.test(f)).map(read).join("\n");
  const parents = new Set();
  for (const f of files.filter((x) => /^docs\/brain\/details\//.test(x))) { const p = frontmatter(read(f)).parent; if (p) parents.add(String(p)); }
  const noDecision = acts.filter((a) => !new RegExp(`actions/${a.name}\\b|\\[\\[${a.name}(\\||\\])`).test(decisionText)).map((a) => a.name);
  const noDetail = acts.filter((a) => !parents.has(a.name)).map((a) => a.name);
  const noTest = acts.filter((a) => !(a.fm.enforcedBy || []).length).map((a) => a.name);
  return { noDecision, noDetail, noTest, total: acts.length };
}

/** Grafik bütçesi (G6): not sayısı ve en çok bağlı 10 notun kenar payı. Eşik aşılırsa arşiv klasörlerini grafikten süzmek önerilir (bilgi, kapı değil). */
export const GRAPH_BUDGET = { notes: 600, hubShare: 45 };
export function graphBudget(root = ROOT, files = listNotes(root)) {
  const md = files.filter((f) => f.endsWith(".md"));
  const read = (f) => { try { return readFileSync(join(root, f), "utf8"); } catch { return ""; } };
  const g = buildGraph(md, read);
  const deg = md.map((f) => ({ f, out: g.out.get(f).size, n: g.out.get(f).size + g.inn.get(f).size })).sort((a, b) => b.n - a.n);
  const top = new Set(deg.slice(0, 10).map((x) => x.f));
  let edges = 0, viaTop = 0;
  for (const f of md) for (const t of g.out.get(f)) { edges++; if (top.has(f) || top.has(t)) viaTop++; }
  return { notes: md.length, edges, hubShare: edges ? Math.round((100 * viaTop) / edges) : 0, hubs: deg.slice(0, 4).map((x) => `${x.f.replace(/^docs\/brain\//, "")} (${x.n})`) };
}

function actionMeta(root, files) {
  return files.filter((f) => /^docs\/brain\/actions\/[^/]+\.md$/.test(f)).map((f) => {
    let fm = {};
    try { fm = frontmatter(readFileSync(join(root, f), "utf8")); } catch { /* okunamadı */ }
    return { name: basename(f, ".md"), file: f, fm };
  });
}

/**
 * Komşu aksiyonlar: iki aksiyon aynı `watches` yolunu (ya da biri diğerinin klasörünü) ya da aynı `enforcedBy` testini
 * paylaşıyorsa birbirine bağlanır. Çok aksiyonda geçen ortak test/kod (kapsam kapıları gibi) ayırt edici değildir, sayılmaz.
 * Dönen: ad → [{ name, why, score }] (en çok 4, ağırlığa göre).
 */
export function neighbourActions(actions, { common = 6, limit = 4 } = {}) {
  const under = (dir, p) => dir.endsWith("/") && p.startsWith(dir) && p !== dir;
  const spread = (key) => { const m = new Map(); for (const a of actions) for (const x of new Set(a[key] || [])) m.set(x, (m.get(x) || 0) + 1); return m; };
  const wSpread = spread("watches");
  const tSpread = spread("enforcedBy");
  const res = new Map();
  for (const a of actions) {
    const list = [];
    for (const b of actions) {
      if (b === a) continue;
      const tests = (a.enforcedBy || []).filter((t) => (b.enforcedBy || []).includes(t) && (tSpread.get(t) || 0) <= common);
      const code = (a.watches || []).filter((w) => (wSpread.get(w) || 0) <= common && (b.watches || []).some((v) => v === w || under(v, w) || under(w, v)));
      const score = tests.length * 2 + code.length;
      if (!score) continue;
      const why = [code.length ? `kod ×${code.length}` : "", tests.length ? `test ×${tests.length}` : ""].filter(Boolean).join(", ");
      list.push({ name: b.name, why, score });
    }
    list.sort((x, y) => y.score - x.score || x.name.localeCompare(y.name));
    if (list.length) res.set(a.name, list.slice(0, limit));
  }
  return res;
}

/** Süreç içi önbellek: kök + HEAD başına tüm dosyaların son commit zamanı (health bunu birkaç kez ister; her git log ≈ 2 sn). */
const HISTORY = new Map();
function fileHistory(root) {
  let head = "";
  try { head = execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return null; }
  const key = root + "|" + head;
  if (HISTORY.has(key)) return HISTORY.get(key);
  // Yol süzgeci (`-- yollar`) git'te yüzlerce yol için her commit'te ağaç eşlemesi yapar (≈ 4 sn); süzgeçsiz tek geçiş daha hızlı ve sonuç aynı.
  const out = execFileSync("git", ["-c", "core.quotepath=off", "log", "--format=#%ct", "--name-only"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });
  const all = new Map();
  let t = 0;
  for (const line of out.split(/\r?\n/)) { if (line.startsWith("#")) t = Number(line.slice(1)); else if (line && !all.has(line)) all.set(line, t); }
  HISTORY.set(key, all);
  return all;
}

/** Yollar için en yeni commit zamanı (sn): tek `git log` (HEAD başına önbellekli); git yoksa boş Map. */
export function lastCommit(root, spec) {
  const ts = new Map();
  if (!spec.length) return ts;
  try {
    const all = fileHistory(root);
    if (!all) return ts;
    const want = new Set(spec.map((w) => w.replace(/\\/g, "/").replace(/\/$/, "")));
    for (const [file, t] of all) {
      // dosyanın kendisi ya da üst klasörlerinden biri istenen yollar arasında mı
      let p = file;
      for (;;) {
        if (want.has(p)) { ts.set(file, t); break; }
        const k = p.lastIndexOf("/");
        if (k < 0) break;
        p = p.slice(0, k);
      }
    }
  } catch { /* git yok */ }
  return ts;
}

/** Kural → denetleyen test bağı (`enforcedBy`): testi olmayan aksiyonlar ve hiçbir aksiyonda anılmayan testler. */
export function enforcement(root, files) {
  const acts = actionMeta(root, files);
  const referenced = new Set(acts.flatMap((a) => a.fm.enforcedBy || []));
  let tests = [];
  try { tests = execFileSync("git", ["-c", "core.quotepath=off", "ls-files", "-co", "--exclude-standard", "--", "scripts/tests/*.test.cjs", "scripts/tests/*.test.mjs"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split(/\r?\n/).filter(Boolean); } catch { /* git yok */ }
  return { actions: acts.length, covered: acts.filter((a) => (a.fm.enforcedBy || []).length).length, uncovered: acts.filter((a) => !(a.fm.enforcedBy || []).length).map((a) => a.name), tests: tests.length, orphanTests: tests.filter((t) => !referenced.has(t)) };
}

/**
 * Kod notun önüne geçti mi: aksiyonun `watches` yolları, aksiyon + ayrıntı notlarından HEALTH.driftDays günden fazla sonra
 * commit edilmişse eskimiş olabilir. Tek `git log` çağrısı; git yoksa boş.
 */
export function watchDrift(root, files, now = new Date()) {
  const acts = actionMeta(root, files).filter((a) => (a.fm.watches || []).length).map((a) => {
    const notes = [a.file, ...files.filter((d) => d.startsWith(DETAILS_DIR + "/") && frontmatter(readFileSync(join(root, d), "utf8")).parent === a.name)];
    return { name: a.name, watches: a.fm.watches, notes };
  });
  if (!acts.length) return [];
  const ts = lastCommit(root, [...new Set(acts.flatMap((a) => [...a.watches, ...a.notes]))]);
  const under = (path, w) => path === w || path.startsWith(w.endsWith("/") ? w : w + "/");
  const out = [];
  for (const a of acts) {
    let code = 0, doc = 0, codeFile = "";
    for (const [path, t] of ts) {
      if (a.notes.includes(path)) doc = Math.max(doc, t);
      else if (a.watches.some((w) => under(path, w)) && t > code) { code = t; codeFile = path; }
    }
    const days = Math.floor((code - doc) / 86400);
    if (code && days > HEALTH.driftDays) out.push({ action: a.name, days, file: codeFile, code: new Date(code * 1000).toISOString().slice(0, 10), doc: doc ? new Date(doc * 1000).toISOString().slice(0, 10) : "—" });
  }
  return out.sort((x, y) => y.days - x.days);
}

export function stats(p) {
  const g = p.graph;
  return { notes: p.files.length, links: g.links, edges: g.edges, components: g.components.length, orphans: g.orphans.length, unresolved: g.unresolved.length, ambiguous: g.ambiguous.length, loose: p.loose.length };
}

/** Bekleyen ama hata sayılmayan yazımlar: Obsidian'ın geri yazabildiği ayarlar, karar arşivi taşıması, eksik ilk kurulum dosyaları. */
const isSoft = (f) => f === GRAPH_FILE || f === GRAPH_SEED_FILE || f === CANVAS_FILE || f === CODE_CANVAS_FILE || f in THEME_CANVASES || f === DECISIONS_FILE || f.startsWith(DECISIONS_DIR + "/") || f in SEED_FILES;
export function softPending(p) { return [...p.writes.keys()].filter((f) => isSoft(f) && f !== GRAPH_FILE); }
export function graphDrift(p) { return p.writes.has(GRAPH_FILE); }

/** Planı diske yazar (eksik klasörleri açar). */
export function apply(p, root = ROOT) {
  for (const [f, text] of p.writes) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); }
}

/** Denetim hataları (boş = tamam). */

export function problems(p) {
  const errors = [];
  for (const f of p.writes.keys()) {
    if (isSoft(f)) continue; // grafik/tuval ayarı, karar arşivi ve ilk kurulum dosyaları: uyarı (softPending), hata değil
    errors.push(`üretilen bağlantı bloğu eski: ${f} (npm run brain ya da node scripts/vault.mjs)`);
  }
  for (const b of p.broken || []) errors.push(`kırık referans: ${b}`);
  for (const a of p.unenforced || []) errors.push(`aksiyonda denetleyen test yok: docs/brain/actions/${a}.md (ön yazıya enforcedBy: [scripts/tests/….test.cjs] ekle; kural testsiz kalmasın)`);
  for (const r of p.refErrors || []) errors.push(`koddaki belge yolu yok: ${r.file} → ${r.ref} (belge taşındı/bölündü mü? yolu güncelle)`);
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
    for (const b of p.broken) console.log(`uyarı: ${b}`);
    const h = health();
    for (const r of h.split) console.log(`uyarı: ${r.f} ${r.kb} KB: bölme zamanı (ayrıntı notuna taşı, eşik ${HEALTH.splitKb} KB)`);
    const soft = softPending(p);
    if (soft.length) console.log(`uyarı: üretim bekliyor (npm run brain): ${soft.join(", ")}`);
    if (graphDrift(p)) console.log(`uyarı: ${GRAPH_FILE} renk grupları/filtresi beklenenden farklı (Obsidian açıkken eski ayarı geri yazmış olabilir): npm run brain, sonra Obsidian'da "Reload app without saving"`);
    const errs = problems(p);
    for (const e of errs) console.error(`HATA: ${e}`);
    const s = stats(p);
    if (!quiet || errs.length) console.log(`Kasa grafiği: ${s.notes} not, ${s.edges} bağlantı, ${s.components} parça, ${s.orphans} yetim (${Date.now() - t0} ms)`);
    process.exit(errs.length ? 1 : 0);
  }
  apply(p);
  const s = stats(p);
  if (!quiet) {
    console.log(`Kasa grafiği: ${s.notes} not, ${s.edges} bağlantı, ${s.components} parça, ${s.orphans} yetim; ${p.writes.size} dosya güncellendi (${Date.now() - t0} ms)`);
    for (const w of p.warnings) console.log(`  uyarı: ${w}`);
  }
}
