#!/usr/bin/env node
// GitHub deposunun "About" bölümünü (açıklama, konu etiketleri) ve varsayılan etiket açıklamalarını .github/repo-meta.json'dan uygular.
// Kullanım: node scripts/repo-meta.mjs [--check]   (npm run repo:meta / repo:meta:check)
// Gerekli: `gh` oturumu açık ve depoda yönetici yetkisi (Actions'ın GITHUB_TOKEN'ı konu etiketini değiştiremez, bu yüzden elle/yerelde çalışır).
// Web sitesi (homepage) bilerek ayarlanmaz: gerçek adres belli değilken uydurulmaz.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const meta = JSON.parse(readFileSync(new URL("../.github/repo-meta.json", import.meta.url), "utf8"));
const check = process.argv.includes("--check");
const gh = (...a) => execFileSync("gh", a, { encoding: "utf8" }).trim();

const topicOk = (t) => /^[a-z0-9][a-z0-9-]{0,49}$/.test(t);
const bad = meta.topics.filter((t) => !topicOk(t));
if (bad.length || meta.topics.length > 20 || meta.description.length > 350) {
  console.error(`Geçersiz meta: ${bad.length ? "konu: " + bad.join(", ") : ""} ${meta.topics.length > 20 ? "en çok 20 konu" : ""} ${meta.description.length > 350 ? "açıklama ≤350" : ""}`);
  process.exit(1);
}

const cur = JSON.parse(gh("repo", "view", "--json", "description,repositoryTopics"));
const curTopics = (cur.repositoryTopics ?? []).map((x) => x.name).sort();
const wantTopics = [...meta.topics].sort();
const diffs = [];
if ((cur.description ?? "") !== meta.description) diffs.push("açıklama");
if (curTopics.join() !== wantTopics.join()) diffs.push("konu etiketleri");

const labels = JSON.parse(gh("label", "list", "--limit", "200", "--json", "name,description"));
const labelDiff = Object.entries(meta.labels).filter(([n, d]) => labels.some((l) => l.name === n && (l.description ?? "") !== d));
if (labelDiff.length) diffs.push(`${labelDiff.length} etiket açıklaması`);

if (check) { console.log(diffs.length ? `Fark var: ${diffs.join(", ")}` : "Depo bilgileri güncel."); process.exit(diffs.length ? 1 : 0); }

if (diffs.includes("açıklama")) gh("repo", "edit", "--description", meta.description);
if (diffs.includes("konu etiketleri")) {
  const remove = curTopics.filter((t) => !meta.topics.includes(t));
  const args = ["repo", "edit"];
  for (const t of meta.topics) args.push("--add-topic", t);
  for (const t of remove) args.push("--remove-topic", t);
  gh(...args);
}
for (const [n, d] of labelDiff) gh("label", "edit", n, "--description", d);
console.log(diffs.length ? `Uygulandı: ${diffs.join(", ")}` : "Zaten güncel.");
