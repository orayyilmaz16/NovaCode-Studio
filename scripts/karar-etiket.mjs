// Karar başlıklarına konu etiketi ekler (KASA-YOL-HARITASI P7): "## 31.12.2026 — [kasa] Başlık". Varsayılan DENEME (yazmaz); --apply yazar.
// Etiket başlık + ilk 300 karakterden anahtar kelimeyle seçilir (ilk eşleşen kazanır); eşleşmezse "genel". Zaten etiketli başlığa dokunmaz. Ağa çıkmaz.
//   node scripts/karar-etiket.mjs [--apply]
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const TOPICS = [
  ["kvkk", /kvkk|gizlilik|kişisel veri|rıza|analitik|telemetri|çerez/i],
  ["güvenlik", /güvenlik|zaafiyet|açık\b|codeql|gitleaks|sandbox|izolasyon|path traversal|sızıntı|sır\b|sırlar/i],
  ["ci", /\bci\b|ci\/cd|workflow|iş akışı|actions|pr hattı|auto-merge|bot pr|release hattı/i],
  ["sürüm", /sürüm|release|etiket|changelog|semver/i],
  ["kasa", /kasa|obsidian|proje beyni|brain|grafik|tuval|canvas|aksiyon|katalog|base\b|vault/i],
  ["ai", /yapay zek|\bai\b|ajan|mcp|model|ollama|asistan/i],
  ["git", /\bgit\b|github|dal\b|commit|merge|çakışma/i],
  ["arayüz", /arayüz|tema|ui\b|animasyon|hareket|tipografi|logo|erişilebilir|i18n|8 dil/i],
  ["performans", /performans|hız|bellek|bundle|önbellek|gecikme/i],
  ["test", /\btest\b|kapsam|fuzz|e2e|smoke/i],
  ["eklenti", /eklenti|open vsx|extension/i],
];
export function topicOf(title, body = "") {
  const hay = `${title}\n${String(body).slice(0, 300)}`;
  const t = TOPICS.find(([, re]) => re.test(title)) || TOPICS.find(([, re]) => re.test(hay));
  return t ? t[0] : "genel";
}
/** Saf: metindeki etiketsiz karar başlıklarına etiket ekler → { text, changed }. */
export function tagText(text) {
  const lines = String(text).split("\n");
  let changed = 0;
  for (let i = 0; i < lines.length; i++) {
    const m = /^(## \d{2}\.\d{2}\.\d{4} — )(?!\[[^\]]+\] )(.+)$/.exec(lines[i]);
    if (!m) continue;
    const body = [];
    for (let j = i + 1; j < lines.length && !/^## /.test(lines[j]); j++) body.push(lines[j]);
    lines[i] = `${m[1]}[${topicOf(m[2], body.join(" "))}] ${m[2]}`;
    changed++;
  }
  return { text: lines.join("\n"), changed };
}
export function files(root = ROOT) {
  const d = join(root, "docs/brain/decisions");
  return ["docs/brain/DECISIONS.md", ...(existsSync(d) ? readdirSync(d).filter((f) => f.endsWith(".md")).sort().map((f) => `docs/brain/decisions/${f}`) : [])];
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const apply = process.argv.includes("--apply");
  const dist = {};
  let total = 0;
  for (const f of files()) {
    const raw = readFileSync(join(ROOT, f), "utf8");
    const crlf = raw.includes("\r\n");
    const r = tagText(raw.replace(/\r\n/g, "\n"));
    for (const m of r.text.matchAll(/^## \d{2}\.\d{2}\.\d{4} — \[([^\]]+)\]/gm)) dist[m[1]] = (dist[m[1]] || 0) + 1;
    total += r.changed;
    if (apply && r.changed) writeFileSync(join(ROOT, f), crlf ? r.text.replace(/\n/g, "\r\n") : r.text);
  }
  console.log(`${apply ? "Yazıldı" : "Deneme (yazılmaz)"}: ${total} başlığa etiket eklenir. Dağılım: ${Object.entries(dist).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(", ")}`);
}
