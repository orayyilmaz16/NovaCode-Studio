#!/usr/bin/env node
// Commit imzalama kurulumu (E7 hazırlığı): bu depo için ÖZEL, parolasız bir SSH imza anahtarı üretir ve yalnız BU deponun git ayarına yazar
// (global ayara dokunmaz). Parolasız çünkü Stop hook'u (auto-commit) gözetimsiz commit atar; anahtar yalnız imza içindir (GitHub'a giriş/erişim yetkisi yok).
//   node scripts/setup-signing.mjs            durumu gösterir (yazmaz)
//   node scripts/setup-signing.mjs --apply    anahtarı üretir (yoksa), yerel git ayarını yazar, genel anahtarı basar
//   node scripts/setup-signing.mjs --undo     yerel imza ayarlarını kaldırır (anahtar dosyasına dokunmaz)
// Sonra: genel anahtarı GitHub'a "Signing key" olarak ekle: `gh auth refresh -s admin:ssh_signing_key` ve `gh ssh-key add <dosya.pub> --type signing --title nova-signing`.
// Özel anahtar ASLA paylaşılmaz/commit edilmez. Kural: docs/brain/details/ci-cd-kurucu-adimlari.md (E7)
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export const KEY_NAME = "nova_signing_ed25519";
export const LOCAL_KEYS = ["gpg.format", "user.signingkey", "commit.gpgsign", "tag.gpgsign", "gpg.ssh.allowedSignersFile"];
/** Saf: yerel ayar nesnesi → eksik/yanlış ayar listesi (testli). */
export function missingConfig(cfg, keyPath) {
  const want = { "gpg.format": "ssh", "user.signingkey": keyPath + ".pub", "commit.gpgsign": "true" };
  return Object.entries(want).filter(([k, v]) => (cfg[k] || "") !== v).map(([k]) => k);
}
const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim();
const gitLocal = (k) => { try { return git("config", "--local", "--get", k); } catch { return ""; } };

function main(argv) {
  const dir = join(homedir(), ".ssh"), key = join(dir, KEY_NAME).replace(/\\/g, "/");
  const cfg = Object.fromEntries(LOCAL_KEYS.map((k) => [k, gitLocal(k)]));
  if (argv.includes("--undo")) {
    for (const k of LOCAL_KEYS) { try { git("config", "--local", "--unset", k); } catch { /* yoktu */ } }
    console.log("Yerel imza ayarları kaldırıldı (anahtar dosyası duruyor)."); return;
  }
  if (!argv.includes("--apply")) {
    const miss = missingConfig(cfg, key);
    console.log(`Anahtar: ${existsSync(key) ? "var" : "yok"} (${key})\nEksik yerel ayar: ${miss.length ? miss.join(", ") : "yok (imzalama açık)"}\nKurmak için: node scripts/setup-signing.mjs --apply`);
    return;
  }
  if (!existsSync(key)) {
    mkdirSync(dir, { recursive: true });
    execFileSync("ssh-keygen", ["-t", "ed25519", "-N", "", "-C", "nova-signing (yalnız commit imzası)", "-f", key], { stdio: "ignore" });
    console.log("Yeni imza anahtarı üretildi.");
  }
  const pub = readFileSync(key + ".pub", "utf8").trim();
  const email = (() => { try { return git("config", "user.email"); } catch { return ""; } })();
  const signers = join(dir, "nova_allowed_signers").replace(/\\/g, "/");
  if (email) writeFileSync(signers, `${email} ${pub}\n`);
  git("config", "--local", "gpg.format", "ssh");
  git("config", "--local", "user.signingkey", key + ".pub");
  git("config", "--local", "commit.gpgsign", "true");
  if (email) git("config", "--local", "gpg.ssh.allowedSignersFile", signers);
  console.log(`Yerel git ayarı yazıldı (yalnız bu depo). Genel anahtar (paylaşılabilir):\n${pub}\n\nGitHub'a ekle: gh auth refresh -s admin:ssh_signing_key  ve  gh ssh-key add "${key}.pub" --type signing --title nova-signing`);
}
if (process.argv[1] && /setup-signing\.mjs$/.test(process.argv[1].replace(/\\/g, "/"))) main(process.argv.slice(2));
