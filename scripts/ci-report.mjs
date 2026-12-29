#!/usr/bin/env node
// CI/CD sağlık raporu (tek komut): son koşuların süresi, açık CI/kararsız test issue'ları ve son kararlı Release'in zorunlu dosyaları.
//   npm run ci:report [-- --repo sahip/ad]      gh CLI girişi gerekir (salt okuma); yazma yok. Kişisel veri yok: yalnız süre, başlık, dosya adı.
import { execFileSync } from "node:child_process";
import { buildTrend } from "./ci-trend.mjs";
import { missingAssets } from "./release-verify.mjs";

const fmt = (s) => (s >= 60 ? `${Math.floor(s / 60)} dk ${String(s % 60).padStart(2, "0")} sn` : `${s} sn`);
/** Saf, testli: { trend, issues:[{number,title}], latest:{tag, assets:[ad]} | null } → Markdown. */
export function reportMd({ trend, issues, latest }) {
  const L = ["# CI/CD sağlık raporu", ""];
  const ev = Object.entries(trend.byEvent);
  L.push("## Son koşular (başarılı)");
  if (!ev.length) L.push("- Başarılı koşu yok.");
  for (const [k, v] of ev) L.push(`- **${k}:** ${v.n} koşu, ortanca ${fmt(v.median)}, p90 ${fmt(v.p90)}`);
  L.push("", "## Açık CI sorunları");
  if (!issues.length) L.push("- Yok.");
  for (const i of issues) L.push(`- #${i.number} ${i.title}`);
  L.push("", "## Son kararlı Release");
  if (!latest) L.push("- Okunamadı.");
  else {
    const miss = missingAssets(latest.tag.replace(/^v/, ""), latest.assets);
    L.push(miss.length ? `- ${latest.tag}: **EKSİK dosya:** ${miss.join(", ")}` : `- ${latest.tag}: zorunlu dosyaların hepsi var (${latest.assets.length} dosya).`);
  }
  return L.join("\n") + "\n";
}

const gh = (a) => JSON.parse(execFileSync("gh", a, { encoding: "utf8", maxBuffer: 1 << 26 }));
function main(argv) {
  const ri = argv.indexOf("--repo");
  const repo = ri >= 0 ? argv[ri + 1] : process.env.GITHUB_REPOSITORY || "orayyilmaz16/NovaCode-Studio";
  const since = new Date(Date.now() - 7 * 86400e3).toISOString().slice(0, 10);
  const runs = gh(["api", `repos/${repo}/actions/workflows/ci-cd.yml/runs?status=success&per_page=100&created=>=${since}`]).workflow_runs || [];
  const issues = gh(["issue", "list", "-R", repo, "--state", "open", "--limit", "100", "--json", "number,title"]).filter((i) => /Kararsız test|CI |Gece testleri|duman testi|imzası doğrulanamadı|Performans gerilemesi/.test(i.title));
  let latest = null;
  try { const r = gh(["api", `repos/${repo}/releases/latest`]); latest = { tag: r.tag_name, assets: r.assets.map((a) => a.name) }; } catch { /* okunamadı */ }
  process.stdout.write(reportMd({ trend: buildTrend(runs), issues, latest }));
}
if (process.argv[1] && /ci-report\.mjs$/.test(process.argv[1].replace(/\\/g, "/"))) main(process.argv.slice(2));
