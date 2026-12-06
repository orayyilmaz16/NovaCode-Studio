#!/usr/bin/env node
// GitHub deposunun "About" bölümünü (açıklama, konu etiketleri) ve varsayılan etiket açıklamalarını .github/repo-meta.json'dan uygular.
//   node scripts/repo-meta.mjs           → uygular (npm run repo:meta)
//   node scripts/repo-meta.mjs --check   → fark varsa çıkış kodu 1 (npm run repo:meta:check)
//   node scripts/repo-meta.mjs --auto    → Stop hook: yalnız istenen durum son uygulananla farklıysa uygular; gh yok/çevrimdışı/yetki yoksa sessizce çıkar
// Konu etiketleri package.json bağımlılıklarından da türetilir (repo-meta-lib.mjs); proje değişince kendiliğinden güncellenir.
// Gerekli: `gh` oturumu açık ve depoda yönetici yetkisi (Actions'ın GITHUB_TOKEN'ı konu etiketini değiştiremez, bu yüzden yerelde çalışır).
// Web sitesi (homepage) bilerek ayarlanmaz: gerçek adres belli değilken uydurulmaz. Kural: docs/brain/actions/ci-cd.md
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { desiredTopics, validate, fingerprint } from "./repo-meta-lib.mjs";

const meta = JSON.parse(readFileSync(new URL("../.github/repo-meta.json", import.meta.url), "utf8"));
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const check = process.argv.includes("--check");
const auto = process.argv.includes("--auto");
const gh = (...a) => execFileSync("gh", a, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

const topics = desiredTopics(pkg, meta);
const errs = validate(meta, topics);
if (errs.length) { console.error(`repo-meta geçersiz: ${errs.join("; ")}`); process.exit(auto ? 0 : 1); }

// Son uygulanan durumun izi .git içinde (yerel, commit edilmez)
const stampFile = (() => { try { return execFileSync("git", ["rev-parse", "--git-path", "nova-repo-meta.stamp"], { encoding: "utf8" }).trim(); } catch { return null; } })();
const fp = fingerprint(meta, topics);
if (auto) {
  if (stampFile && existsSync(stampFile) && readFileSync(stampFile, "utf8").trim() === fp) process.exit(0); // değişiklik yok: ağa gitme
}

try {
  const cur = JSON.parse(gh("repo", "view", "--json", "description,repositoryTopics"));
  const curTopics = (cur.repositoryTopics ?? []).map((x) => x.name).sort();
  const diffs = [];
  if ((cur.description ?? "") !== meta.description) diffs.push("açıklama");
  if (curTopics.join() !== topics.join()) diffs.push("konu etiketleri");
  const labels = JSON.parse(gh("label", "list", "--limit", "200", "--json", "name,description"));
  const labelDiff = Object.entries(meta.labels ?? {}).filter(([n, d]) => labels.some((l) => l.name === n && (l.description ?? "") !== d));
  if (labelDiff.length) diffs.push(`${labelDiff.length} etiket açıklaması`);

  if (check) { console.log(diffs.length ? `Fark var: ${diffs.join(", ")}` : "Depo bilgileri güncel."); process.exit(diffs.length ? 1 : 0); }

  if (diffs.includes("açıklama")) gh("repo", "edit", "--description", meta.description);
  if (diffs.includes("konu etiketleri")) {
    const args = ["repo", "edit"];
    for (const t of topics) args.push("--add-topic", t);
    for (const t of curTopics.filter((x) => !topics.includes(x))) args.push("--remove-topic", t);
    gh(...args);
  }
  for (const [n, d] of labelDiff) gh("label", "edit", n, "--description", d);
  if (stampFile) writeFileSync(stampFile, fp + "\n");
  if (diffs.length || !auto) console.log(diffs.length ? `Depo bilgileri uygulandı: ${diffs.join(", ")}` : "Zaten güncel.");
} catch (e) {
  // Hook akışı hiçbir koşulda durmaz; elle `npm run repo:meta` ile yeniden denenir (iz yazılmadığı için sonraki turda da denenir)
  if (!auto) { console.error(`gh hatası: ${String(e.stderr || e.message).split("\n")[0]}`); process.exit(1); }
}
