#!/usr/bin/env node
// Bulgu önceliklendirme: sağlık izleme, arayüz duman testi, QA kapıları ve statik denetim temel çizgisini TEK sıralı listede birleştirir.
// Her bulgu 0-100 öncelik skoru alır (önem × alan çarpanı + eğilim: yeni, kalıcı, bütçeye yakınlık). Ağa çıkmaz, yapay zekâ yok, deterministik.
// Kullanım: node scripts/triage.mjs [--health health-out/report.json] [--smoke smoke-ui-out/result.json] [--qa qa-results.json]
//                                   [--baseline docs/brain/audit-baseline.json] [--prev <önceki triage.json>] [--out triage-out]
// Çıktı: <out>/triage.json (tam) ve <out>/triage.md (özet; GitHub step summary'ye eklenir). Girdi dosyası yoksa o kaynak atlanır.
// Repo public: çıktıda dosya:satır, sır, kullanıcı verisi yok; yalnız kural adı, sayı ve alan. Kural: docs/brain/actions/qa-automation.md
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const arg = (name, def) => { const i = process.argv.indexOf(`--${name}`); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : def; };
const readJson = (p) => { try { return p && existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null; } catch { return null; } };

// ---------- Puanlama (saf, test edilir) ----------
export const BASE = { critical: 92, high: 72, medium: 40, low: 10 };
export const CATEGORY_WEIGHT = { security: 1.15, crash: 1.12, bug: 1.0, performance: 1.0, ux: 0.9, reliability: 1.0, quality: 0.85, maintenance: 0.7 };
export const BANDS = [["critical", 80], ["high", 60], ["medium", 30], ["low", 0]];
export const bandOf = (score) => BANDS.find(([, min]) => score >= min)[0];

const AREA_TO_CATEGORY = { "güvenlik": "security", "performans": "performance", "servis": "reliability", "senkron": "reliability", "bakım": "maintenance" };
const HEALTH_SEV = { alert: "critical", warn: "medium", info: "low" };
const ACTIONS = {
  "build-fail": "Son commit'in build çıktısını incele; en son yeşil sürümle karşılaştır.",
  "no-dist": "Sağlık izlemeyi `--build` ile çalıştır.",
  "gh-dependabot-high": "Dependabot PR'ını incele; bağımlılığı yükselt ya da override ekle.",
  cokme: "Render süreci çöküyor: `npm run smoke:ui` ile yeniden üret, konsol ve ana süreç günlüğüne bak.",
  yukleme: "dist/ bozuk ya da yol hatası: `npm run build` sonrası dosya yollarını denetle.",
  "bos-arayuz": "İlk render gelmiyor: ana pakette çalışma zamanı hatası ara.",
  "hata-siniri": "ErrorBoundary tetiklendi: konsol hatasına ve ilgili bileşene bak.",
  "konsol-hatasi": "Konsola düşen hatayı yeniden üret ve kaynağını düzelt.",
  "yavas-acilis": "Açılış yoluna giren ağır modülü tembel yükle; paket bölmeyi gözden geçir.",
  "yatay-tasma": "Uzun metin/sabit genişlik: ilgili dilde ve boyutta düzeni düzelt.",
  "adsiz-dugme": "Düğmeye aria-label ya da title ekle (8 dil).",
};
const GATE_BASE = { tsc: ["high", "bug"], tests: ["critical", "bug"], brain: ["low", "quality"], "smoke-ui": ["high", "crash"] };
const SMOKE_BASE = {
  cokme: ["critical", "crash"], yukleme: ["critical", "crash"], donma: ["critical", "crash"], "bos-arayuz": ["critical", "crash"], "bos-metin": ["high", "crash"],
  "hata-siniri": ["high", "crash"], "konsol-hatasi": ["high", "bug"], "zaman-asimi": ["high", "reliability"],
  "yavas-acilis": ["medium", "performance"], "yatay-tasma": ["medium", "ux"], "adsiz-dugme": ["low", "ux"],
};
const ruleCategory = (r) => (r.startsWith("SEC") || r.startsWith("S-") ? "security" : r.startsWith("PERF") || r.startsWith("P-") ? "performance" : r.startsWith("Q") ? "quality" : "bug");
const AUDIT_SEV = { "kritik": "critical", "yüksek": "high", "orta": "medium", "düşük": "low" };

export function collect({ health, smoke, qa, baseline }) {
  const items = [];
  const push = (source, id, category, severity, title, extra = {}) => items.push({ source, id, category, severity, title, ...extra });
  for (const f of health?.findings ?? []) {
    const m = /(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)\s*KB/.exec(f.title || "");
    const ratio = m ? Number(m[1].replace(",", ".")) / Number(m[2].replace(",", ".")) : null;
    push("health", f.id, AREA_TO_CATEGORY[f.area] || "reliability", HEALTH_SEV[f.sev] || "low", f.title, { ratio, action: ACTIONS[f.id] });
  }
  for (const f of smoke?.findings ?? []) {
    const rule = String(f.rule || "").replace(/^matris-/, "");
    const [sev, cat] = SMOKE_BASE[rule] ?? (f.severity === "error" ? ["high", "bug"] : ["low", "ux"]);
    push("smoke", f.rule, cat, f.severity === "warn" && sev === "critical" ? "medium" : sev, f.detail, { action: ACTIONS[rule] });
  }
  for (const r of qa?.results ?? []) {
    if (r.status !== "fail") continue;
    const [sev, cat] = GATE_BASE[r.gate] ?? ["high", "bug"];
    push("qa", `gate:${r.gate}`, cat, sev, `QA kapısı başarısız: ${r.gate}`, { action: "Actions'taki qa-sweep koşusunu aç; otomatik açılan issue'ya bak." });
  }
  // Statik denetim: kural başına tek satır (dosya:satır public çıktıya girmez)
  const byRule = new Map();
  for (const it of baseline?.items ?? []) {
    const rule = String(it.k).split("|")[0];
    const cur = byRule.get(rule) ?? { n: 0, sev: "low" };
    cur.n += it.n || 1;
    const rank = ["low", "medium", "high", "critical"];
    const s = AUDIT_SEV[it.sev] || "low";
    if (rank.indexOf(s) > rank.indexOf(cur.sev)) cur.sev = s;
    byRule.set(rule, cur);
  }
  for (const [rule, v] of byRule) push("audit", `audit:${rule}`, ruleCategory(rule), v.sev, `Statik denetim ${rule}: ${v.n} yerde`, { count: v.n, action: "Ayrıntı yerelde: `npm run audit` (docs/brain/AUDIT.md)." });
  return items;
}

/** Skor: önem × alan çarpanı + eğilim. prev: önceki koşunun { id → {age, score} } haritası. */
export function score(items, prev = {}) {
  return items.map((it) => {
    let s = BASE[it.severity] ?? 10;
    s *= CATEGORY_WEIGHT[it.category] ?? 1;
    if (it.count > 1) s += Math.min(8, Math.log2(it.count) * 2); // çok yerde tekrar
    if (it.ratio != null && it.ratio >= 0.95) s += 10; // bütçe sınırına dayandı
    else if (it.ratio != null && it.ratio >= 0.85) s += 4;
    const was = prev[it.id];
    const age = was ? (was.age || 1) + 1 : 1;
    let trend = "yeni";
    if (was) {
      trend = "kalıcı";
      s += Math.min(12, (age - 1) * 3); // her koşuda açık kalan bulgu yükselir: ihmal edilmesin
      if (it.severity !== was.severity && (BASE[it.severity] ?? 0) > (BASE[was.severity] ?? 0)) { trend = "kötüleşti"; s += 10; }
    } else if (Object.keys(prev).length) s += 8; // önceki koşuda yoktu: regresyon adayı
    return { ...it, score: Math.max(0, Math.min(100, Math.round(s))), age, trend };
  }).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}

export function build(inputs, prevDoc) {
  const prev = Object.fromEntries((prevDoc?.items ?? []).map((i) => [i.id, { age: i.age, score: i.score, severity: i.severity }]));
  const ranked = score(collect(inputs), prev);
  const resolved = (prevDoc?.items ?? []).filter((p) => !ranked.some((r) => r.id === p.id)).map((p) => p.id);
  const summary = Object.fromEntries(BANDS.map(([b]) => [b, ranked.filter((r) => bandOf(r.score) === b).length]));
  return { generatedAt: new Date().toISOString(), summary, total: ranked.length, items: ranked, resolved };
}

export function toMarkdown(doc) {
  const icon = { critical: "🔴", high: "🟠", medium: "🟡", low: "⚪" };
  const L = [`### Öncelik sırası — ${doc.total} bulgu`, "", `🔴 kritik ${doc.summary.critical} · 🟠 yüksek ${doc.summary.high} · 🟡 orta ${doc.summary.medium} · ⚪ düşük ${doc.summary.low}`, ""];
  const top = doc.items.slice(0, 10);
  if (!top.length) L.push("Açık bulgu yok. ✅");
  else {
    L.push("| # | Skor | Alan | Bulgu | Eğilim |", "|---|---|---|---|---|");
    top.forEach((it, i) => L.push(`| ${i + 1} | ${icon[bandOf(it.score)]} ${it.score} | ${it.category} | ${String(it.title).replace(/\|/g, "/")} | ${it.trend}${it.age > 1 ? ` (${it.age} koşu)` : ""} |`));
    const first = doc.items.find((i) => i.action);
    if (first) L.push("", `**İlk adım:** ${first.action}`);
  }
  if (doc.resolved.length) L.push("", `Giderilenler (${doc.resolved.length}): ${doc.resolved.slice(0, 8).map((x) => "`" + x + "`").join(", ")}`);
  return L.join("\n") + "\n";
}

// ---------- CLI ----------
if (process.argv[1]?.endsWith("triage.mjs")) {
  const out = arg("out", "triage-out");
  const doc = build(
    { health: readJson(arg("health", "health-out/report.json")), smoke: readJson(arg("smoke", "smoke-ui-out/result.json")), qa: readJson(arg("qa", "qa-results.json")), baseline: readJson(arg("baseline", "docs/brain/audit-baseline.json")) },
    readJson(arg("prev", join(out, "triage.json"))),
  );
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "triage.json"), JSON.stringify(doc, null, 2));
  const md = toMarkdown(doc);
  writeFileSync(join(out, "triage.md"), md);
  console.log(md);
}
