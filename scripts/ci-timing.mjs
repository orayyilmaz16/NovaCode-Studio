#!/usr/bin/env node
// CI süre özeti: koşunun iş ve adım sürelerini GitHub API'sinden okuyup iş özetine tablo yazar (bilgi; hiçbir şeyi engellemez).
//   node scripts/ci-timing.mjs <run-id> [--repo sahip/ad] [--min 15]
// GH_TOKEN ortam değişkeni gerekir (Actions'ta secrets.GITHUB_TOKEN, izin: actions: read). Kişisel veri yok: yalnız iş/adım adı ve süre.
import { execFileSync } from "node:child_process";

export const secs = (a, b) => (a && b ? Math.max(0, Math.round((Date.parse(b) - Date.parse(a)) / 1000)) : 0);
/** jobs: API'nin `jobs` dizisi. Süreye göre azalan iş listesi + her işin `min` sn üstü adımları. Saf, testli. */
export function summarize(jobs, min = 15) {
  return (jobs || [])
    .filter((j) => j.started_at && j.completed_at)
    .map((j) => ({
      name: j.name,
      sec: secs(j.started_at, j.completed_at),
      conclusion: j.conclusion || "-",
      steps: (j.steps || []).map((s) => ({ name: s.name, sec: secs(s.started_at, s.completed_at) })).filter((s) => s.sec >= min).sort((a, b) => b.sec - a.sec),
    }))
    .filter((j) => j.sec > 0)
    .sort((a, b) => b.sec - a.sec);
}
/** Koşunun duvar saati: ilk işin başlangıcından son işin bitişine (sn). Saf, testli. */
export function wallSeconds(jobs) {
  const ok = (jobs || []).filter((j) => j.started_at && j.completed_at && !String(j.started_at).startsWith("0001"));
  if (!ok.length) return 0;
  return secs(new Date(Math.min(...ok.map((j) => Date.parse(j.started_at)))).toISOString(), new Date(Math.max(...ok.map((j) => Date.parse(j.completed_at)))).toISOString());
}
/** Süre bütçesi: `wall` sn bütçeyi aşarsa uyarı metni, yoksa boş. Yalnız bilgi; hiçbir işi durdurmaz. Saf, testli. */
export function budgetNote(wall, budget) {
  if (!budget || wall <= budget) return "";
  return `PR süre bütçesi aşıldı: ${fmt(wall)} (bütçe ${fmt(budget)}). Yavaşlayan işi tablodan bul; bilinçli değilse düzelt, bilinçliyse bütçeyi (ci-cd.yml) güncelle.`;
}
/**
 * Runner dakikası (işletim sistemine göre): GitHub her işi YUKARI yuvarlanmış dakika sayar. Dakikalar açık kaynak (herkese açık) depoda ücretsizdir;
 * depo özel olursa çarpanlar geçerli olur (Linux ×1, Windows ×2, macOS ×10): `weighted` o durumdaki fatura dakikasıdır. Saf, testli.
 */
export function minutesByOs(jobs) {
  const acc = { Linux: 0, Windows: 0, macOS: 0 };
  for (const j of jobs || []) {
    const sec = secs(j.started_at, j.completed_at);
    if (!sec) continue;
    const l = (j.labels || []).join(" ").toLowerCase();
    const os = l.includes("windows") ? "Windows" : l.includes("macos") ? "macOS" : "Linux";
    acc[os] += Math.ceil(sec / 60);
  }
  return { ...acc, weighted: acc.Linux + acc.Windows * 2 + acc.macOS * 10 };
}
export const minutesMd = (m) => `\nRunner dakikası (işi yukarı yuvarlar): Linux ${m.Linux}, Windows ${m.Windows}, macOS ${m.macOS}. Özel depoda çarpanlı fatura ≈ ${m.weighted} dk (açık kaynakta ücretsiz).\n`;
const fmt = (s) => (s >= 60 ? `${Math.floor(s / 60)} dk ${String(s % 60).padStart(2, "0")} sn` : `${s} sn`);
export function toMarkdown(rows, min = 15) {
  const out = ["### CI süre özeti", "", `Adımlar yalnız ${min} sn ve üstü gösterilir.`, ""];
  for (const j of rows) {
    out.push(`- **${j.name}** — ${fmt(j.sec)} (${j.conclusion})`);
    for (const s of j.steps) out.push(`  - ${s.name} — ${fmt(s.sec)}`);
  }
  return out.join("\n") + "\n";
}

function main(argv) {
  const run = argv.find((a) => /^\d+$/.test(a));
  const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
  if (!run) { console.error("kullanım: ci-timing.mjs <run-id> [--repo sahip/ad] [--min 15]"); process.exit(2); }
  const repo = opt("--repo", process.env.GITHUB_REPOSITORY);
  const min = Number(opt("--min", 15)) || 15;
  const raw = execFileSync("gh", ["api", `repos/${repo}/actions/runs/${run}/jobs?per_page=100`, "--jq", ".jobs"], { encoding: "utf8" });
  const jobs = JSON.parse(raw);
  let md = toMarkdown(summarize(jobs, min), min);
  const budget = Number(opt("--budget", 0)) || 0;
  const wall = wallSeconds(jobs);
  md += minutesMd(minutesByOs(jobs));
  md += `\nToplam süre (ilk işin başından son işin sonuna): ${fmt(wall)}\n`;
  const note = budgetNote(wall, budget);
  if (note) { md += `\n> ⚠ ${note}\n`; console.error(`::warning title=CI süre bütçesi::${note}`); }
  process.stdout.write(md);
}
if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("ci-timing.mjs")) main(process.argv.slice(2));
