#!/usr/bin/env node
// Kasa bekçisi (haftalık, otonom): bayat belge, kod kayması, wiki kayması, boyut bütçesi (+ bölme taslağı), karar yaşlanması,
// belge gizli bilgi şüphesi ve dış istek envanteri sapmasını TEK raporda toplar. Hiçbir dosyayı DEĞİŞTİRMEZ (bölme yalnız taslak,
// uygulama onayla). CI: `.github/workflows/kasa-bekci.yml` raporu tek bir issue olarak açar/günceller, sorun kalmayınca kapatır.
//   node scripts/kasa-bekci.mjs [--out rapor.md] [--json]   çıkış her zaman 0 (bekçi uyarır, CI'ı kırmaz)
// Gizlilik/KVKK: yalnız yerel dosya ve git geçmişi okunur; rapora gizli değer yazılmaz (doc-secrets yalnız ön ek verir).
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DECISIONS_DIR, DECISIONS_FILE, HEALTH, health, healthScore, splitDecisions } from "./vault.mjs";
import { scanDocs } from "./doc-secrets.mjs";
import { scan as egressScan } from "./egress-scan.mjs";
import { scan as openScan, OPEN_STALE_DAYS } from "./open-items.mjs";
import { flakyStats } from "./run-tests.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const BEKCI = { decisionDays: 180, splitTargetKb: 14, listMax: 12 };
const DAY = 86400000;
const trDate = (d) => `${String(d.getUTCDate()).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")}.${d.getUTCFullYear()}`;
const parseTr = (s) => { const m = /(\d{2})\.(\d{2})\.(\d{4})/.exec(s); return m ? new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])) : null; };

/** Karar yaşlanması: tarihi (ya da "Gözden geçirildi: GG.AA.YYYY" işareti) `days` günden eski kayıtlar. `[sabit]` başlığı muaf. */
export function agedDecisions(entries, now = new Date(), days = BEKCI.decisionDays) {
  const out = [];
  for (const e of entries) {
    const head = e.split("\n", 1)[0];
    const d0 = parseTr(head.replace(/^##\s*/, ""));
    if (!d0 || /\[sabit\]/i.test(head)) continue;
    const rv = [...e.matchAll(/G[öo]zden ge[çc]irildi:\s*(\d{2}\.\d{2}\.\d{4})/gi)].map((m) => parseTr(m[1])).filter(Boolean);
    const last = new Date(Math.max(d0.getTime(), ...rv.map((x) => x.getTime())));
    const age = Math.floor((now.getTime() - last.getTime()) / DAY);
    if (age > days) out.push({ title: head.replace(/^##\s*/, "").slice(0, 110), date: trDate(d0), age });
  }
  return out.sort((a, b) => b.age - a.age);
}

/** Tüm kararlar (canlı günlük + aylık arşivler). */
export function allDecisions(root = ROOT) {
  const entries = [];
  const live = join(root, DECISIONS_FILE);
  if (existsSync(live)) entries.push(...splitDecisions(readFileSync(live, "utf8").replace(/\r\n/g, "\n")).entries);
  const dir = join(root, DECISIONS_DIR);
  if (existsSync(dir)) for (const f of readdirSync(dir)) if (/^karar-\d{4}-\d{2}\.md$/.test(f)) entries.push(...splitDecisions(readFileSync(join(dir, f), "utf8").replace(/\r\n/g, "\n")).entries);
  return entries;
}

/** Bölme taslağı: `##` bölümlerini boyutlarıyla çıkarır; not hedef boyuta inene dek SONDAKİ bölümleri ayrıntı notuna önerir. Dosyaya yazmaz. */
export function splitPlan(text, name, targetKb = BEKCI.splitTargetKb) {
  const t = String(text).replace(/\r\n/g, "\n");
  const body = t.replace(/<!-- vault:links:start -->[\s\S]*?<!-- vault:links:end -->/g, "");
  const secs = body.split(/^(?=## )/m).slice(1).map((s) => ({ title: s.split("\n", 1)[0].replace(/^##\s*/, "").trim(), kb: Buffer.byteLength(s) / 1024 }));
  let total = Buffer.byteLength(t) / 1024;
  const move = [];
  for (const s of [...secs].reverse()) {
    if (total <= targetKb) break;
    if (/^(Bağlantılar|Test|Açık işler)\b/i.test(s.title) || s.kb < 1) continue; // kuralın kendisi, bağlantılar ve taşımaya değmeyen küçük bölümler ana notta kalır
    move.push(s); total -= s.kb;
  }
  const slug = (x) => x.toLowerCase().replace(/[ıİ]/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  return { name, totalKb: Math.round((Buffer.byteLength(t) / 1024) * 10) / 10, afterKb: Math.round(total * 10) / 10, move: move.reverse().map((s) => ({ title: s.title, kb: Math.round(s.kb * 10) / 10, target: `docs/brain/details/${name}-${slug(s.title)}.md` })) };
}

/** Yerel kararsız test geçmişi (run-tests yazar; node_modules/.cache, yalnız bu makine). Yoksa boş. */
function flakyHistory(root) {
  try { return flakyStats(JSON.parse(readFileSync(join(root, "node_modules", ".cache", "nova-test-flaky.json"), "utf8"))); } catch { return []; }
}

/** Haftanın özeti (bilgi, bakılacak iş sayısına GİRMEZ): son 7 günde eklenen/değişen not ve yeni karar başlıkları. git yoksa null. Saf parça: weekFromGit. */
export function weekFromGit(nameStatus, decisionsDiff) {
  const added = [], changed = new Set();
  for (const l of String(nameStatus).split(/\r?\n/)) {
    const m = /^([AMR]\d*)\t(?:.*\t)?(.+\.md)$/.exec(l.trim());
    if (!m || /^(release-notes|durum\.d|changelog\.d|docs\/brain\/(LOG|STATE|KOD-HARITASI|MAP|PANO|AUDIT|katalog))/.test(m[2])) continue;
    if (m[1][0] === "A") added.push(m[2]); else changed.add(m[2]);
  }
  const decisions = String(decisionsDiff).split(/\r?\n/).filter((l) => /^\+## \d\d\.\d\d\.\d{4}/.test(l)).map((l) => l.slice(4).trim());
  return { added: [...new Set(added)], changed: changed.size, decisions };
}
function weekSummary(root, now) {
  try {
    const since = new Date(now.getTime() - 7 * 864e5).toISOString().slice(0, 10);
    const git = (a) => execFileSync("git", ["-C", root, ...a], { encoding: "utf8", maxBuffer: 1 << 26 });
    return weekFromGit(git(["log", `--since=${since}`, "--name-status", "--pretty=format:", "--", "*.md"]), git(["log", `--since=${since}`, "-p", "--pretty=format:", "--", "docs/brain/DECISIONS.md"]));
  } catch { return null; }
}

/** Rapor verisi (saf; `h` = vault.health sonucu). */
export function collect({ root = ROOT, now = new Date(), h = health(root, undefined, now) } = {}) {
  const plans = h.split.map((r) => splitPlan(readFileSync(join(root, r.f), "utf8"), r.f.replace(/^.*\//, "").replace(/\.md$/, "")));
  return { h, plans, aged: agedDecisions(allDecisions(root), now), secrets: scanDocs(root), egress: egressScan(root), open: openScan(root, now), flaky: flakyHistory(root), week: weekSummary(root, now) };
}

export function actionable(d) {
  return d.h.stale.length + d.h.drift.length + d.h.wiki.length + d.h.split.length + d.h.big.length + d.aged.length + d.secrets.length + d.egress.unknown.length + (d.h.enforce.uncovered || []).length + (d.open || []).filter((o) => o.state === "kapanabilir" || o.stale).length;
}

const cap = (a, n = BEKCI.listMax) => (a.length > n ? [...a.slice(0, n), null] : a);
const more = (a, n = BEKCI.listMax) => (a.length > n ? [`- … ve ${a.length - n} tane daha`] : []);
const scoreOf = (h) => { try { return healthScore(h).score; } catch { return "—"; } };
export function toMarkdown(d, now = new Date()) {
  const { h } = d, L = [];
  L.push(`# Kasa bekçisi haftalık raporu (${trDate(now)})`, "", `Bekçi **hiçbir dosyayı değiştirmez**; aşağıdakiler bakılacak işler. Sorun kalmayınca bu issue kendiliğinden kapanır.`, "");
  const sec = (title, items, empty) => { L.push(`## ${title}`, "", ...(items.length ? items : [empty]), ""); };
  sec(`Bayat belge (kod ${HEALTH.staleDays}+ gündür değişmemiş not, içerik hâlâ doğru mu?)`, [...h.stale.slice(0, BEKCI.listMax).map((x) => `- \`${x.f}\` (son: ${x.d})`), ...more(h.stale)], "_Yok._");
  sec(`Kod notun önüne geçti (${HEALTH.driftDays}+ gün)`, [...h.drift.slice(0, BEKCI.listMax).map((x) => `- \`${x.action}\`: ${x.days} gün (\`${x.file}\` ${x.code}, not ${x.doc})`), ...more(h.drift)], "_Yok._");
  sec(`Wiki TR↔EN kayması (${HEALTH.wikiDriftDays}+ gün)`, [...h.wiki.slice(0, BEKCI.listMax).map((x) => `- ${x.tr} ↔ ${x.en}: ${x.days} gün, geride: ${x.behind}`), ...more(h.wiki)], "_Yok._");
  const bud = [...h.big.map((r) => `- **Büyük:** \`${r.f}\` ${r.kb} KB`), ...h.near.map((r) => `- Yaklaşıyor: \`${r.f}\` ${r.kb} KB (≥ ${HEALTH.warnKb} KB)`)];
  for (const p of d.plans) bud.push(`- **Bölünmeli:** \`${p.name}\` ${p.totalKb} KB → hedef ${BEKCI.splitTargetKb} KB. Taslak (uygulamak için onay iste):`, ...p.move.map((m) => `  - \`## ${m.title}\` (${m.kb} KB) → \`${m.target}\``), `  - Bölünce ana not ≈ ${p.afterKb} KB; ayrıntı notlarına \`parent: ${p.name}\` ön yazısı gerekir.`, `  - Hazır komut (onaydan sonra; \`--apply\` dosya yazar, sonra \`npm run brain\` ve \`brain:check\`): \`node scripts/kasa-split.mjs ${p.name} --apply\``);
  sec("Boyut bütçesi", bud, "_Bütçe içinde._");
  sec(`Karar yaşlanması (${BEKCI.decisionDays}+ gün; hâlâ geçerliyse kayda \`Gözden geçirildi: GG.AA.YYYY\` yaz, kalıcıysa başlığa \`[sabit]\`)`, [...d.aged.slice(0, BEKCI.listMax).map((x) => `- ${x.date} (${x.age} gün): ${x.title}`), ...more(d.aged)], "_Yok._");
  sec("Belgelerde gizli bilgi şüphesi (değer yazılmaz)", d.secrets.slice(0, BEKCI.listMax).map((x) => `- \`${x.file}:${x.line}\` ${x.kind} (${x.level}) ${x.hint}`).concat(more(d.secrets)), "_Şüphe yok._");
  sec("Dış istek envanteri (KVKK)", [...d.egress.unknown.map((u) => `- **Envanterde yok:** \`${u.host}\` (${u.files.slice(0, 2).join(", ")})`), ...d.egress.stale.map((s) => `- Bayat satır: \`${s}\``)], "_Kodla envanter uyumlu._");
  const oi = d.open || [];
  sec(`Açık işler (devir notları; ${OPEN_STALE_DAYS}+ gün koşulsuz açık = bayat)`, [
    ...oi.filter((o) => o.state === "kapanabilir").map((o) => `- **Kapanabilir** (koşullar sağlandı): \`${o.file}\`: kapatmak için \`npm run durum:dogrula -- --kapat\``),
    ...oi.filter((o) => o.stale).map((o) => `- **Bayat** (${o.age} gün, koşulsuz): \`${o.file}\`: bitti mi? Bittiyse notta \`Açık: yok\`; sürüyorsa \`--dogrula\` koşulu ekle`),
  ], "_Kapanabilir ya da bayat açık iş yok._");
  sec("Kararsız testler (yerel koşu geçmişi, ≥ 2 kez; bilgi, sayıya girmez)", (d.flaky || []).slice(0, BEKCI.listMax).map((x) => `- \`${x.test}\`: ${x.count} koşuda ilk denemede düştü`), "_Tekrarlayan kararsız test yok (geçmiş yalnız bu makinede tutulur)._");
  sec("Kural → test bağı (enforcedBy)", (h.enforce.uncovered || []).map((a) => `- Testi olmayan aksiyon: \`${a}\``), "_Tüm aksiyonlar testle bağlı._");
  if (d.week) sec("Haftanın özeti (bilgi, sayıya girmez)", [`- Yeni not: ${d.week.added.length} · değişen not: ${d.week.changed} · yeni karar: ${d.week.decisions.length} · sağlık skoru: ${scoreOf(h)}/100`, ...d.week.decisions.slice(0, 5).map((x) => `  - ${x}`)], "");
  L.push(`<!-- kasa-bekci:sayi=${actionable(d)} -->`);
  return L.join("\n");
}

function main() {
  const args = process.argv.slice(2);
  const d = collect();
  const md = toMarkdown(d);
  const oi = args.indexOf("--out");
  if (oi >= 0 && args[oi + 1]) writeFileSync(args[oi + 1], md + "\n");
  if (args.includes("--json")) console.log(JSON.stringify({ actionable: actionable(d), stale: d.h.stale.length, drift: d.h.drift.length, wiki: d.h.wiki.length, split: d.h.split.length, aged: d.aged.length, secrets: d.secrets.length, egressUnknown: d.egress.unknown.length }));
  else console.log(oi >= 0 ? `Rapor yazıldı (${args[oi + 1]}); bakılacak iş: ${actionable(d)}` : md);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
