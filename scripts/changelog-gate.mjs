#!/usr/bin/env node
// Sürüm notu denetimi (bilgi): kullanıcıya görünen koda dokunan PR'da `changelog.d/` parçası ya da CHANGELOG.md değişikliği yoksa uyarır.
//   node scripts/changelog-gate.mjs [--base origin/main]     çıkış her zaman 0 (yalnız ::warning ve iş özeti); kural: AGENT.md §3–4
// Neden uyarı, hata değil: yalnız belge/CI/test değişikliği sürüm notu istemez; hangisinin kullanıcıya göründüğüne insan karar verir.
// Kişisel veri yok: yalnız dosya yolları.
import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";

/** Kullanıcıya görünen kod yolu mu (arayüz, ana süreç, ön yüz varlıkları)? Monaco kopyası (public/vs) hariç. */
export const USER_VISIBLE = /^(src\/|electron\/|electron-main\.cjs$|electron-preload\.cjs$|public\/(?!vs\/))/;
export const NOTE_PATH = /^(changelog\.d\/(?!README)|CHANGELOG\.md$)/;
/** Değişen dosyalar → { needs, visible: [...], hasNote }. Saf, testli. */
export function checkChangelog(changed) {
  const files = (changed || []).map((f) => String(f).replace(/\\/g, "/")).filter(Boolean);
  const visible = files.filter((f) => USER_VISIBLE.test(f));
  const hasNote = files.some((f) => NOTE_PATH.test(f));
  return { needs: visible.length > 0 && !hasNote, visible, hasNote };
}

function main(argv) {
  const bi = argv.indexOf("--base");
  const base = bi >= 0 ? argv[bi + 1] : "origin/main";
  let out;
  try { out = execFileSync("git", ["diff", "--name-only", `${base}...HEAD`], { encoding: "utf8" }); }
  catch (e) { console.log(`changelog-gate: ${base} bulunamadı, atlandı.`); return; }
  const r = checkChangelog(out.split("\n"));
  const msg = r.needs
    ? `Kullanıcıya görünen ${r.visible.length} dosya değişti ama sürüm notu parçası yok. Görünür bir değişiklikse: npm run changelog:add -- --tag fix|feat|improve --slug <ad> --tr "**Başlık:** ..." --en "**Title:** ..." (örnek dosya: ${r.visible[0]})`
    : "";
  if (msg) {
    console.log(`::warning title=Sürüm notu eksik olabilir::${msg}`);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Sürüm notu\n\n> ⚠ ${msg}\n`);
  } else console.log("changelog-gate: sürüm notu gerekmiyor ya da mevcut.");
}
if (process.argv[1] && /changelog-gate\.mjs$/.test(process.argv[1].replace(/\\/g, "/"))) main(process.argv.slice(2));
