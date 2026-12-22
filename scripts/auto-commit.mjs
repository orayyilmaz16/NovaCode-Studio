#!/usr/bin/env node
// Stop hook: her Claude turu bitince OTONOM git akışı — senkronla, commit et, push et, PR aç/koru, auto-merge aç.
// main korumalı (ruleset: PR zorunlu): değişiklikler `auto/<zaman>` dalına gider; PR açılır, CI yeşil olunca auto-merge ile birleşir,
// CI'ın sürüm işi etiket + release'i üretir (bkz. docs/brain/actions/release.md ve ci-cd.md).
//
// Davranış:
//  - main'deyse: değişiklikleri yeni auto/ dalına taşır, push + PR.
//  - auto/ dalındaysa: aynı dalda devam eder (push + PR yoksa aç). PR zaten birleşmişse ve yeni commit yoksa main'e döner.
//  - Uzak main ilerlediyse (ör. release commit'i) auto/ dalına birleştirilir; çakışmada birleştirme geri alınır ve rapor edilir.
//  - Her turda sürüm denetimi (scripts/check-version.mjs) ve yerel kalite kapısı (tsc + beyin) çalışır; sonuç PR gövdesine yazılır.
// Güvenlik: gizli dosyalar, build çıktıları (release/, build/) ve -force HİÇBİR ZAMAN kullanılmaz.
// Gizli dosya bulunursa o turda hiçbir şey commit edilmez, yalnız uyarı verilir.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { commitSubject, GRAPH_FILE, graphViewOnly, rehomeAfterMerge } from "./auto-commit-lib.mjs";

const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], ...opts }).trimEnd();
const git = (...a) => run("git", ["-c", "core.quotepath=off", ...a]);

// Windows'ta gh, kurulum sonrası PATH'te olmayabilir: bilinen konuma da bak.
const GH_WIN = "C:\\Program Files\\GitHub CLI\\gh.exe";
const GH = process.env.GH_BIN || (existsSync(GH_WIN) ? GH_WIN : "gh");
const gh = (...a) => run(GH, a).trim();
const tryGit = (...a) => { try { return git(...a); } catch { return null; } };
const tryGh = (...a) => { try { return gh(...a); } catch { return null; } };

const EXCLUDE = /^(dist-electron\/|release\/|build\/|node_modules\/)/;
const NEEDS_APPROVAL = /^LICENSE(\.[a-z]+)?$/i; // kurucu onayı olmadan commit edilmez (03.12.2026 kararı)
const TEXT_FILE = /\.(md|mjs|cjs|js|ts|tsx|json|ya?ml|css|html|toml|txt)$/i;
const CONFLICT_MARK = /^(<{7} |>{7} )/m; // satır başında git çakışma işareti
const RISKY = /(^|\/)(\.env(?!\.(example|sample|template)$)(\..*)?|.*\.(pem|key|pfx|p12)|id_rsa.*|credentials.*)$/i; // .env.example/.sample/.template yer tutucu şablonudur (sır içermez)

const DRY = process.env.NOVA_AUTO_DRY === "1"; // kuru çalıştırma: karar verir ama hiçbir şeyi değiştirmez (test için)
const notes = [];
const dry = (label) => { if (DRY) notes.push(`[kuru] ${label}`); return DRY; };
const say = (msg) => process.stdout.write(JSON.stringify({ systemMessage: [msg, ...notes].filter(Boolean).join(" | ") }));
const stampNow = () => new Date().toISOString().replace(/\.\d+Z$/, "").replace(/[-:]/g, "").replace("T", "-");
const err1 = (e) => String(e.stderr || e.message || e).split("\n").find(Boolean) || "bilinmeyen hata";

// ---------- Kalite kapısı + sürüm (bilgilendirici: push'u engellemez, CI zaten engeller) ----------
function gates() {
  const out = [];
  let versionLine = "";
  try {
    versionLine = run(process.execPath, ["scripts/check-version.mjs", "--quiet"], { timeout: 20000 });
  } catch (e) {
    versionLine = String(e.stdout || "").trim() || "sürüm denetimi başarısız";
    out.push("SÜRÜM HATASI");
  }
  const tsc = "node_modules/typescript/bin/tsc";
  if (existsSync(tsc)) {
    try { run(process.execPath, [tsc, "--noEmit"], { timeout: 70000 }); out.push("tip ✓"); } catch { out.push("tip ✗ (CI engeller)"); }
  }
  try { run(process.execPath, ["scripts/brain.mjs", "--check"], { timeout: 30000 }); out.push("beyin ✓"); } catch { out.push("beyin ✗"); }
  return { line: `${versionLine} · ${out.join(", ")}`, ok: !out.some((x) => x.includes("✗") || x.includes("HATA")) };
}

// ---------- PR ----------
function latestPr(branch) {
  const j = tryGh("pr", "list", "--head", branch, "--state", "all", "--limit", "1", "--json", "number,state,url,mergedAt");
  try { return JSON.parse(j || "[]")[0] || null; } catch { return null; }
}

function ensurePr(branch, title, body) {
  const open = (() => { try { return JSON.parse(tryGh("pr", "list", "--head", branch, "--state", "open", "--json", "number,url") || "[]")[0]; } catch { return null; } })();
  let url = open && open.url;
  if (dry(`PR ${url ? "zaten açık: " + url : "açılacak"}; auto-merge açılacak`)) return url;
  if (!url) {
    try { url = gh("pr", "create", "--base", "main", "--head", branch, "--title", title, "--body", body); }
    catch (e) { notes.push(`PR açılamadı: ${err1(e)}. Elle: gh pr create --base main --head ${branch}`); return null; }
  }
  let merge = "auto-merge açık";
  try { gh("pr", "merge", branch, "--auto", "--squash", "--delete-branch"); }
  catch { merge = "auto-merge açılamadı (PR elle birleştirilmeli)"; }
  let conflict = "";
  try { if (JSON.parse(gh("pr", "view", branch, "--json", "mergeStateStatus")).mergeStateStatus === "DIRTY") conflict = " ÇAKIŞMA VAR: PR'ı elle çöz."; } catch { /* durum okunamadı */ }
  notes.push(`PR: ${url} (${merge})${conflict}`);
  return url;
}

// ---------- Senkron ----------
function syncMainFastForward() {
  // Onay bekleyen dosyalar (LICENSE) ağacı "kirli" saydırıp ileri sarmayı sonsuza dek engellemesin; git ff-merge, o dosya uzakta da değiştiyse zaten reddeder.
  const dirty = git("status", "--porcelain").split("\n").filter(Boolean).filter((l) => !NEEDS_APPROVAL.test(l.slice(3).replace(/^"|"$/g, "")));
  try { if (!dirty.length) git("merge", "--ff-only", "-q", "origin/main"); } catch { /* ileri sarılamadı */ }
}

// auto/ dalına uzak main'i birleştir (squash-merge sonrası release commit'i vb.). Çakışmada geri al.
function mergeMainInto(branch) {
  const behind = Number(tryGit("rev-list", "--count", `${branch}..origin/main`) || 0);
  if (!behind) return true;
  if (dry(`main'den ${behind} commit birleştirilecek`)) return true;
  try { git("merge", "--no-edit", "-q", "origin/main"); notes.push(`main'den ${behind} commit birleştirildi`); return true; }
  catch (e) {
    tryGit("merge", "--abort");
    // Bilinen çakışmaları (CHANGELOG, sürüm blokları, Durum notları...) sync-main çözer; ağaç kirliyse sonraki turda (commit sonrası) denenir.
    if (!tryGit("status", "--porcelain")) {
      const r = spawnSync(process.execPath, ["scripts/sync-main.mjs"], { encoding: "utf8", timeout: 120000 });
      if (r.status === 0) { notes.push("main ile çakışma sync-main ile çözüldü"); return true; }
      tryGit("merge", "--abort"); // kalan çakışma elle çözülecek: yarım birleştirme bırakılmaz
      notes.push(`main ile birleştirme ÇAKIŞTI, sync-main tümünü çözemedi (geri alındı): npm run sync:main`);
      return false;
    }
    notes.push(`main ile birleştirme ÇAKIŞTI (geri alındı): ${err1(e)} — commit sonrası sonraki turda sync-main denenir ya da: npm run sync:main`);
    return false;
  }
}

// Birleşmiş (harcanmış) auto/ dalından main'e dön; yerel değişiklikler taşınır.
function leaveSpentBranch(branch) {
  const dirty = !!tryGit("status", "--porcelain");
  // 1) Stash'siz yol (önerilen): yerel main'i (checkout'ta değil) ileri sar, değişiklikleri taşıyarak geç. `git switch` çakışma yoksa taşır.
  tryGit("fetch", "-q", "origin", "main:main");
  if (tryGit("switch", "-q", "main") !== null) {
    tryGit("merge", "--ff-only", "-q", "origin/main");
  } else {
    // 2) Yedek: stash. `git add -N` (intent-to-add) kayıtları stash'i bozar ("not uptodate"); önce indeksi sıfırla (çalışma ağacı korunur).
    if (dirty) { tryGit("reset", "-q"); git("stash", "push", "-u", "-q", "-m", "nova-auto-carry"); }
    git("switch", "-q", "main");
    git("merge", "--ff-only", "-q", "origin/main");
    if (dirty) {
      try { git("stash", "pop", "-q"); }
      catch (e) { throw new Error(`stash geri alınamadı (çakışma); değişiklikler 'nova-auto-carry' stash'inde saklı: ${err1(e)}`); }
    }
  }
  tryGit("branch", "-D", branch);
  notes.push(`${branch} birleşmişti; main'e dönüldü`);
}

function finishDry() { say("KURU ÇALIŞTIRMA"); return 0; }

try {
  tryGit("fetch", "-q", "--tags", "origin");
  let startBranch = git("rev-parse", "--abbrev-ref", "HEAD");

  if (startBranch === "main") syncMainFastForward();
  else if (startBranch.startsWith("auto/")) {
    const pr = latestPr(startBranch);
    if (pr && pr.state === "MERGED" && pr.mergedAt) {
      const after = Number(tryGit("rev-list", "--count", `--since=${pr.mergedAt}`, "HEAD") || 0);
      if (after === 0) {
        if (dry(`${startBranch} birleşmiş, main'e dönülecek`)) process.exit(finishDry());
        leaveSpentBranch(startBranch);
        startBranch = "main";
      } else {
        // Birleşmeden SONRA commit eklenmiş: harcanmış dalda devam etmek değişikliği PR'sız bırakır. Yeni dalı origin/main'den aç, o commit'leri taşı.
        if (dry(`${startBranch} birleşmiş, ${after} yeni commit var: origin/main'den yeni dala taşınacak`)) process.exit(finishDry());
        const r = rehomeAfterMerge({ git, branch: startBranch, mergedAt: pr.mergedAt, newBranch: `auto/${stampNow()}` });
        if (r.ok) { notes.push(`${startBranch} birleşmişti; ${r.moved} yeni commit ${r.branch} dalına taşındı (origin/main'den)${r.warn ? ` — ${r.warn}` : ""}`); startBranch = r.branch; }
        else notes.push(`${startBranch} birleşmişti ama yeni dala taşınamadı (${r.reason}); aynı dalda devam ediliyor`);
      }
    }
  }

  // Proje beyni: STATE.md'yi koddan yeniden üret; değişiklikler aynı commit'e girer. Hata commit'i engellemez.
  try { run(process.execPath, ["scripts/brain.mjs", "--quiet"], { timeout: 30000 }); } catch { /* beyin güncellenemezse devam */ }

  // Sürekli denetim: AUDIT.md + temel çizgi her turda tazelenir (ağsız, <1 sn). Hata commit'i engellemez.
  try { run(process.execPath, ["scripts/audit-scan.mjs", "--quiet"], { timeout: 30000 }); } catch { /* denetim çalışmazsa devam */ }

  const entries = git("status", "--porcelain").split("\n").filter(Boolean);
  const paths = entries.map((l) => l.slice(3).replace(/^"|"$/g, ""));

  const risky = paths.filter((p) => RISKY.test(p));
  if (risky.length) {
    say(`Auto-commit DURDU: gizli olabilecek dosya var, commit edilmedi: ${risky.join(", ")}`);
    process.exit(0);
  }

  // Çözülmemiş çakışma: indekste birleşmemiş yol ya da dosyada satır başı çakışma işareti varsa commit edilmez.
  // (Stash geri açılırken kalan işaretler 1.19.2 sürüm PR'ına CHANGELOG'da girmişti; bu kapı onu önler.)
  const unmerged = entries.filter((l) => /^(UU|AA|DD|AU|UA|DU|UD) /.test(l)).map((l) => l.slice(3).replace(/^"|"$/g, ""));
  const marked = paths.filter((p) => TEXT_FILE.test(p) && existsSync(p) && CONFLICT_MARK.test(readFileSync(p, "utf8")));
  const conflicted = [...new Set([...unmerged, ...marked])];
  if (conflicted.length) {
    say(`Auto-commit DURDU: çözülmemiş çakışma var, commit edilmedi: ${conflicted.join(", ")}`);
    process.exit(0);
  }

  const held = paths.filter((p) => NEEDS_APPROVAL.test(p));
  if (held.length) say(`Onay bekliyor, commit edilmedi: ${held.join(", ")} (kurucu onayı gerekir)`);
  // Obsidian'ın yakınlaştırma/kuvvet yazımı tek başına commit/PR açmasın (yönetilen anahtarlar aynıysa atla)
  const graphNoise = paths.includes(GRAPH_FILE) && existsSync(GRAPH_FILE) && graphViewOnly(tryGit("show", `HEAD:${GRAPH_FILE}`) || "", readFileSync(GRAPH_FILE, "utf8"), paths);
  const files = paths.filter((p) => !EXCLUDE.test(p) && !NEEDS_APPROVAL.test(p) && !(graphNoise && p === GRAPH_FILE));
  let subject = "";
  let list = [];
  let stat = "";
  if (files.length && DRY) { dry(`${files.length} dosya commit edilecek`); subject = "(kuru)"; }
  else if (files.length) {
    // Zaten sahnelenmiş silmeler (diskte yok, indekste yok) pathspec hatası verir; onları atla
    const indexed = new Set(git("ls-files").split("\n").filter(Boolean));
    const addable = files.filter((p) => existsSync(p) || indexed.has(p));
    // Önceki bir `git add -N` (intent-to-add) kalıntısı varsa tam sahnele: sıradan `add -A` bunu da düzeltir
    if (addable.length) git("add", "-A", "--", ...addable);
    // Windows'ta (core.fileMode=false) yeni .sh dosyaları 100644 girer; kurulum betikleri Linux'ta çalıştırılabilir olmalı
    const shells = addable.filter((p) => /\.sh$/.test(p) && existsSync(p));
    if (shells.length) tryGit("update-index", "--chmod=+x", "--", ...shells);
    list = git("diff", "--cached", "--name-only").split("\n").filter(Boolean);
    if (list.length) {
      stat = git("diff", "--cached", "--shortstat").trim();
      subject = commitSubject(list); // ör. "chore(auto): 16 files · electron, tests, ai, docs"
      git("commit", "-q", "-m", subject, "-m", list.join("\n"));
    }
  }

  const onMain = startBranch === "main";
  const onAuto = startBranch.startsWith("auto/");

  // main'de commit yoksa yapılacak bir şey yok
  if (onMain && !subject) process.exit(0);

  // main'deyse commit'i ayrı bir auto/ dalına taşı; yerel main uzakla eşitlenir.
  let branch = startBranch;
  if (DRY) { dry(`dal: ${startBranch}, ${onMain ? "yeni auto/ dalı açılacak" : onAuto ? "aynı dalda devam" : "auto/ değil"}`); }
  if (onMain && !DRY) {
    branch = `auto/${stampNow()}`;
    git("switch", "-q", "-c", branch);
    git("branch", "-f", "main", "origin/main");
  } else if (onAuto) {
    mergeMainInto(branch);
  }
  if (DRY) {
    const g0 = gates();
    notes.push(`kapı: ${g0.line}`);
    const pr0 = latestPr(branch);
    notes.push(`son PR: ${pr0 ? `#${pr0.number} ${pr0.state}` : "yok"}; main'in ${tryGit("rev-list", "--count", `origin/main..${branch}`) ?? "?"} commit önünde`);
    ensurePr(branch, "x", "x");
    process.exit(finishDry());
  }

  // auto/ dalında: yeni commit yoksa ve uzakla aynıysa ve açık PR varsa yapılacak bir şey yok
  const aheadOfRemote = Number(tryGit("rev-list", "--count", `origin/${branch}..${branch}`) ?? 1);
  if (onAuto && !subject && aheadOfRemote === 0) {
    const hasOpen = (() => { try { return JSON.parse(tryGh("pr", "list", "--head", branch, "--state", "open", "--json", "number") || "[]").length > 0; } catch { return false; } })();
    const diffVsMain = !!tryGit("diff", "--shortstat", "origin/main", "HEAD");
    if (hasOpen || !diffVsMain) process.exit(0);
  }

  git("push", "-q", "-u", "origin", branch);

  if (!onMain && !onAuto) {
    say(`Commit + push tamam (${branch}): ${subject || "değişiklik yok"}. PR açılmadı; bu dal auto/ veya main değil.`);
    process.exit(0);
  }

  const g = gates();
  const ahead = tryGit("rev-list", "--count", `origin/main..${branch}`) || "?";
  const body = [
    "Otomatik oturum kaydı (Claude Code Stop hook).",
    "",
    list.length ? `Bu turda değişen dosyalar (${list.length}):` : "Bu turda yeni değişiklik yok; dal main'in önünde olduğu için PR açıldı/korundu.",
    ...list.slice(0, 60).map((f) => `- ${f}`),
    list.length > 60 ? `- … (+${list.length - 60})` : "",
    "",
    stat ? `Özet: ${stat}` : "",
    `Dal main'in ${ahead} commit önünde.`,
    `Yerel kapı: ${g.line}`,
    "",
    "CI (Kalite, Güvenlik ve Performans) yeşil olunca auto-merge ile birleşir; sürüm etiketi ve release CI'da üretilir. Çakışma varsa PR açık kalır.",
  ].filter((l) => l !== "").join("\n");

  notes.push(`kapı: ${g.line}`);
  ensurePr(branch, subject || `chore(auto): sync ${branch}`, body);
  say(subject ? `Commit + push: ${subject}` : "Dal senkronlandı");
} catch (err) {
  say(`Auto-commit hatası: ${String(err.message || err).split("\n")[0]}`);
}
