#!/usr/bin/env node
// Yayın imzası doğrulama: bir GitHub Release'in imzalı dosyalarını (.exe .dmg .zip .AppImage .deb, sbom.cdx.json) indirir ve
// `gh attestation verify` ile sağlayıcı (SLSA provenans) imzasını sınar. latest*.yml ve .blockmap bilerek imzasızdır, atlanır.
//   node scripts/release-verify.mjs v1.33.3 [--repo sahip/depo] [--json]    çıkış: 0 hepsi doğrulandı, 1 en az biri başarısız, 2 kullanım/ağ hatası
// Sürümü ENGELLEMEZ (ayrı iş, yayından sonra çalışır); başarısızlıkta CI issue açar. Gizli değer yazılmaz; GH_TOKEN yalnız ortamdan okunur.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const TAG_RE = /^v\d+\.\d+\.\d+$/;
const SIGNED_RE = /\.(exe|dmg|zip|AppImage|deb)$|^sbom\.cdx\.json$/;
/** Release varlıklarından imzalı olması beklenenler (ad listesi → süzülmüş, sıralı). */
export const selectSigned = (names) => names.filter((n) => SIGNED_RE.test(n)).sort();
/** Doğrulama sonuçlarını özetler: { ok, failed:[ad], total } */
export const summarize = (results) => ({ ok: results.every((r) => r.ok), failed: results.filter((r) => !r.ok).map((r) => r.name), total: results.length });

const STEP_TIMEOUT_MS = 8 * 60 * 1000; // dosya başına indirme/doğrulama sınırı: ağ takılırsa iş sonsuza dek beklemez
function gh(args, opts = {}) { return execFileSync("gh", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26, timeout: STEP_TIMEOUT_MS, ...opts }); }

export function verify(tag, repo) {
  if (!TAG_RE.test(tag)) throw new Error(`geçersiz etiket: ${tag}`);
  const assets = JSON.parse(gh(["release", "view", tag, "-R", repo, "--json", "assets"])).assets.map((a) => a.name);
  const names = selectSigned(assets);
  if (!names.length) throw new Error(`${tag}: imzalı dosya bulunamadı (release varlıkları: ${assets.length})`);
  const dir = mkdtempSync(join(tmpdir(), "nova-verify-"));
  const results = [];
  try {
    for (const name of names) {
      try {
        gh(["release", "download", tag, "-R", repo, "-p", name, "-D", dir, "--clobber"]);
        gh(["attestation", "verify", join(dir, name), "-R", repo]);
        results.push({ name, ok: true });
      } catch (e) { results.push({ name, ok: false, error: String(e.stderr || e.message).split("\n").find(Boolean)?.slice(0, 160) || "bilinmeyen hata" }); }
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
  return { tag, repo, results, ...summarize(results) };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const a = process.argv.slice(2);
  const tag = a.find((x) => !x.startsWith("--") && a[a.indexOf(x) - 1] !== "--repo");
  const ri = a.indexOf("--repo");
  const repo = ri >= 0 ? a[ri + 1] : process.env.GITHUB_REPOSITORY || "orayyilmaz16/NovaCode-Studio";
  if (!tag) { console.error("kullanım: node scripts/release-verify.mjs vX.Y.Z [--repo sahip/depo] [--json]"); process.exit(2); }
  let out;
  try { out = verify(tag, repo); } catch (e) { console.error(`HATA: ${e.message}`); process.exit(2); }
  if (a.includes("--json")) console.log(JSON.stringify(out, null, 1));
  else { for (const r of out.results) console.log(`${r.ok ? "doğrulandı" : "BAŞARISIZ "} ${r.name}${r.ok ? "" : ` (${r.error})`}`); console.log(`${out.total - out.failed.length}/${out.total} imza doğrulandı`); }
  process.exit(out.ok ? 0 : 1);
}
