#!/usr/bin/env node
// Belge otomasyonu: her istemde hatırlatır, her tur sonunda "kod değişti ama beyin güncellenmedi" durumunu yakalar,
// değişiklik günlüğünü (docs/brain/LOG.md) kendisi yazar. Kural: docs/brain/actions/doc-sync.md
//
// Kullanım (hook'lar .claude/settings.json içinde):
//   node scripts/doc-sync.mjs prompt   → UserPromptSubmit: Claude'a belgeleme kuralını hatırlatır (bağlama ekler).
//   node scripts/doc-sync.mjs stop     → Stop: denetle → günlüğe yaz → scripts/auto-commit.mjs'i çalıştır.
//   node scripts/doc-sync.mjs check    → yalnız denetim, sonucu yazdırır (elle/test için; hiçbir şeyi değiştirmez).
//
// Davranış (stop):
//  - Kod değişmişse (src/, electron-*, electron/, server/, scripts/, .github/) ve gereken belge güncellenmemişse tur BİR KEZ engellenir
//    (decision: block); Claude eksik belgeyi yazıp tekrar bitirir. İkinci kez (stop_hook_active) engellenmez: döngü yok, eksik günlüğe işlenir.
//  - Engellenirse auto-commit çalışmaz (yarım belgeli commit çıkmaz); belgeler tamamlanınca sonraki Stop'ta gider.
//  - Günlüğe istem METNİ yazılmaz (gizli bilgi/kişisel veri riski, KVKK); yalnız dosya yolları, alanlar ve belge durumu.
//  - Belge tamamsa sürüm de hazırlanır (varsayılan KAPALI: bulutta auto-release.yml hazırlar; yerelde istersen NOVA_RELEASE=local).
// Kapatmak için: NOVA_DOCSYNC=off
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const MODE = process.argv[2] || "check";
const OFF = process.env.NOVA_DOCSYNC === "off";
const LOG = "docs/brain/LOG.md";
const MAX_ENTRIES = 40;

const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], ...opts }).trimEnd();
const tryRun = (cmd, args) => { try { return run(cmd, args); } catch { return ""; } };
const RISKY = /(^|\/)(\.env(\..*)?|.*\.(pem|key|pfx|p12)|id_rsa.*|credentials.*)$/i;

// ---------- Sınıflandırma ----------
const isCode = (f) => /^(src\/|server\/|electron-[^/]+\.cjs$|electron\/|scripts\/|\.github\/)/.test(f);
const isUi = (f) => /^(src\/|electron-[^/]+\.cjs$|electron\/|server\/)/.test(f) && !/\.test\.[cm]?[jt]sx?$/.test(f);
const isGenerated = (f) => f.startsWith("docs/brain/katalog/") || f === "docs/brain/STATE.md" || f === "docs/brain/AUDIT.md" || f === "docs/brain/DOCKER.md" || f === "docs/brain/KOD-HARITASI.md" || f === "docs/brain/SURUM-HARITASI.md" || f === "docs/brain/PANO.md" || f === LOG;
const isDoc = (f) => /^(CHANGELOG\.md|changelog\.d\/[^/]+\.md|durum\.d\/[^/]+\.md|AGENT\.md|CLAUDE\.md|docs\/brain\/.+\.md|docs\/wiki\/.+\.md)$/.test(f) && !isGenerated(f);
const isBrainDoc = (f) => /^(AGENT\.md|CLAUDE\.md|docs\/brain\/(actions\/.+|details\/.+|DECISIONS|PROJECT|BRAIN)\.md)$/.test(f);

// Yol → aksiyon dosyası (öneri için). İlk eşleşen kazanır.
const AREAS = [
  [/aiCompletion|CompletionMenu|CompletionIcon|electron\/ai\/|AIAssistant|ModelMenu/, "ai-assistant"],
  [/electron\/git\/|GitPanel|BranchPicker/, "git-github"],
  [/settings|Settings|settingsSchema/, "settings"],
  [/FileTree|explorer/i, "explorer"],
  [/Terminal|electron\/terminal\//i, "terminal"],
  [/electron\/workspace\/ext\.|Extension/, "extensions"],
  [/CommandPalette|electron\/workspace\/search/, "search-palette"],
  [/debug/i, "debugging"],
  [/lsp/i, "lsp"],
  [/Preview/, "preview"],
  [/style\.css|motion/i, "motion"],
  [/i18n|uiText/, "i18n"],
  [/UpdateDialog|UpdateIndicator|electron\/app\/update/i, "updates"],
  [/textbuffer|text-buffer|TextBuffer/i, "text-buffer"],
  [/Diff|source-control|Problems/, "source-control"],
  [/release\.mjs|release\.test|check-version/, "versioning"],
  [/^\.github\/|check-bundle/, "ci-cd"],
  [/scripts\/tests\//, "testing"],
  [/electron-main|electron-preload|electron\/security\//, "security-kvkk"],
  [/^scripts\/audit-scan/, "audit"],
  [/^scripts\/(brain|doc-sync|auto-commit)/, "brain-maintenance"],
  [/.*/, "ui-design"],
];
const areaOf = (f) => AREAS.find(([re]) => re.test(f))[1];

// Kod → aksiyon sahipliği: aksiyon notlarının `watches` ön yazısı (regex tahmininden kesin); `enforcedBy` testleri öneri olarak döner.
const listOf = (txt, key) => { const m = new RegExp(`^${key}: \\[(.*)\\]`, "m").exec(txt); return m ? m[1].split(",").map((x) => x.trim()).filter(Boolean) : []; };
export function loadOwners(dir = "docs/brain/actions") {
  const out = [];
  try {
    for (const f of readdirSync(dir)) {
      if (!f.endsWith(".md")) continue;
      const txt = readFileSync(`${dir}/${f}`, "utf8").slice(0, 3000);
      out.push({ name: f.replace(/\.md$/, ""), file: `${dir}/${f}`, watches: listOf(txt, "watches"), tests: listOf(txt, "enforcedBy"), triggers: listOf(txt, "triggers").map((t) => t.replace(/^["']|["']$/g, "").toLocaleLowerCase("tr")) });
    }
  } catch { /* aksiyon klasörü yok: regex tahminine düşer */ }
  return out;
}
export const ownersOf = (file, owners) => owners.filter((o) => o.watches.some((w) => w === file || (w.endsWith("/") && file.startsWith(w))));

/**
 * İstem → olası aksiyonlar: aksiyonun `triggers` sözcükleri istemde geçiyorsa puanlanır (en çok 2). Yalnız bellekte çalışır; istem metni
 * hiçbir yere yazılmaz (KVKK/gizli bilgi). Kısa/genel sözcükler (<4 harf) sayılmaz; aksiyon adı geçmesi 2 puan.
 */
export function suggestActions(prompt, owners, max = 2) {
  const t = String(prompt || "").toLocaleLowerCase("tr");
  if (t.length < 8) return [];
  const scored = owners.map((o) => {
    let n = 0;
    if (t.includes(o.name.replace(/-/g, " ")) || t.includes(o.name)) n += 2;
    for (const w of o.triggers || []) if (w.length >= 4 && t.includes(w)) n += 1;
    return { o, n };
  }).filter((x) => x.n >= 2).sort((a, b) => b.n - a.n).slice(0, max);
  return scored.map((x) => x.o.name);
}

// ---------- Değişiklikler (commit edilmemiş: bu turun işi) ----------
function changedFiles() {
  const out = tryRun("git", ["-c", "core.quotepath=off", "status", "--porcelain", "-uall"]);
  const files = [];
  for (const line of out.split("\n")) {
    if (!line.trim()) continue;
    let p = line.slice(3).trim();
    if (p.includes(" -> ")) p = p.split(" -> ").pop();
    p = p.replace(/^"|"$/g, "").replace(/\\/g, "/");
    if (p) files.push(p);
  }
  return [...new Set(files)];
}

function assess(files) {
  const safe = files.filter((f) => !RISKY.test(f));
  const code = safe.filter(isCode);
  const docs = safe.filter(isDoc);
  // Sürüm notu: CHANGELOG.md ya da changelog.d/ parçası. [feat]/[breaking]/[security] maddeleri (README + wiki kapıları) ikisinden de sayılır.
  const hasChangelog = docs.includes("CHANGELOG.md") || docs.some((f) => /^changelog\.d\//.test(f));
  const addedNotable = () => {
    const re = /^- \[(feat|breaking|security)\]/;
    const fromDiff = tryRun("git", ["diff", "HEAD", "-U0", "--", "CHANGELOG.md"]).split("\n").filter((l) => /^\+- \[(feat|breaking|security)\]/.test(l.replace(/\r$/, "")));
    const fromFragments = docs.filter((f) => /^changelog\.d\//.test(f)).flatMap((f) => { try { return readFileSync(f, "utf8").split("\n").filter((l) => re.test(l.replace(/\r$/, ""))); } catch { return []; } });
    return [...fromDiff, ...fromFragments];
  };
  const need = [];
  // Sahiplik: önce `watches` (kesin), izlenmeyen dosya için regex tahmini
  const owners = loadOwners();
  const owned = code.map((f) => ({ f, o: ownersOf(f, owners) }));
  const areas = [...new Set(owned.flatMap(({ f, o }) => (o.length ? o.map((x) => x.name) : [areaOf(f)])))];
  const unwatched = owned.filter(({ f, o }) => !o.length && /^(src\/|electron\/)/.test(f) && !/\.test\./.test(f)).map(({ f }) => f);
  const tests = [...new Set(owned.flatMap(({ o }) => o.flatMap((x) => x.tests)))].filter((t) => existsSync(t));
  if (code.length) {
    if (!docs.some(isBrainDoc)) {
      const targets = areas.map((a) => (existsSync(`docs/brain/actions/${a}.md`) ? `docs/brain/actions/${a}.md` : null)).filter(Boolean);
      need.push(`ilgili aksiyon dosyasını güncelle (${targets.length ? targets.join(", ") : "docs/brain/actions/*"}) ve karar varsa docs/brain/DECISIONS.md'ye tarihli kayıt ekle`);
    } else {
      // Bir beyin belgesi değişti ama dokunulan kodun SAHİBİ aksiyon değişmedi (ör. yalnız başka alanın notu güncellendi): hatırlat
      const touched = owned.filter(({ o }) => o.length).filter(({ o }) => !o.some((x) => docs.includes(x.file)));
      const names = [...new Set(touched.flatMap(({ o }) => o.map((x) => x.name)))];
      if (touched.length && names.length) need.push(`kodun sahibi aksiyon notu güncellenmedi: ${names.slice(0, 4).map((n) => `docs/brain/actions/${n}.md`).join(", ")}`);
    }
    // AGENT.md "Durum" (devir notu): kod değişen her turda güncellenir (tek engelleme)
    if (!docs.includes("AGENT.md") && !docs.some((f) => /^durum\.d\//.test(f) && !/\/README\.md$/i.test(f))) need.push("AGENT.md Durum notu → `npm run durum:add -- --slug <ad> --text \"...\"` (ya da `npm run taslak` ile yoldan taslak üret, doldur, `npm run taslak:onayla`; durum.d/ parçası; AGENT.md Durum bloğunu docs:sync basar)");
    if (code.some(isUi) && !hasChangelog) need.push("Sürüm notu → `npm run changelog:add -- --tag <feat|fix|improve|...> --slug <ad> --tr \"...\" --en \"...\"` (changelog.d/ parçası; ya da CHANGELOG.md `Unreleased` tr+en; kullanıcıya görünen değişiklik)");
  }
  // README kapısı: bu turda CHANGELOG'a [feat]/[breaking]/[security] maddesi eklendiyse README.md de değişmeli (özellik anlatısı çürümesin).
  // Gürültüsüz: [fix]/[improve]/[docs] tetiklemez. Engelleme tek seferdir; README gerçekten etkilenmiyorsa bir sonraki bitirişte geçilir.
  if (hasChangelog && !safe.includes("README.md")) {
    const added = addedNotable();
    if (added.length) need.push(`README.md → bu turda ${added.length} yeni özellik/güvenlik maddesi var; özellik, gizlilik veya sınırlar bölümünü güncelle (etkilemiyorsa dokunma, bir sonraki bitirişte geçilir)`);
  }
  // Wiki kapısı: kullanıcıya görünen özellik/güvenlik değişikliğinde docs/wiki/ ilgili sayfa (TR + EN) güncellenmeli.
  // Yayın otomatiktir (.github/workflows/wiki-sync.yml); bu kapı yalnız kaynağın güncel kalmasını ister. Kural: docs/brain/actions/wiki.md
  if (hasChangelog && !safe.some((f) => f.startsWith("docs/wiki/"))) {
    const added = addedNotable();
    if (added.length) need.push(`docs/wiki/ → bu turda ${added.length} yeni özellik/güvenlik maddesi var; ilgili wiki sayfasını TR + EN güncelle (etkilemiyorsa dokunma, bir sonraki bitirişte geçilir)`);
  }
  return { safe, code, docs, areas, need, tests, unwatched, hidden: files.length - safe.length };
}

// ---------- Günlük (docs/brain/LOG.md) ----------
const HEAD = [
  "# Değişiklik günlüğü (otomatik)",
  "",
  "`scripts/doc-sync.mjs` her Claude turu sonunda yazar; **elle düzenleme**. Yeniden üretilen [[STATE]] gibi koddan türer, ama yalnız son " + MAX_ENTRIES + " tur tutulur.",
  "İstem metni kaydedilmez (KVKK/gizli bilgi); yalnız dosya yolları, alanlar ve belge durumu. Kural: [[doc-sync]]. Neden/karar için [[DECISIONS]], kullanıcı notu için [[CHANGELOG]].",
  "",
].join("\n");

const stamp = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

function writeLog(a, status) {
  if (!a.code.length && !a.docs.length) return false; // kayda değer değişiklik yok
  const branch = tryRun("git", ["rev-parse", "--abbrev-ref", "HEAD"]) || "?";
  const list = (xs, n) => xs.slice(0, n).map((x) => "`" + x + "`").join(", ") + (xs.length > n ? ` … (+${xs.length - n})` : "");
  const sig = [...a.code, "|", ...a.docs, "|", status].join(",");
  const entry = [
    `## ${stamp()} · ${branch}`,
    `<!-- sig:${Buffer.from(sig).toString("base64").slice(0, 40)} -->`,
    `- Alan: ${a.areas.length ? a.areas.map((x) => `[[actions/${x}|${x}]]`).join(", ") : "—"}`,
    `- Kod (${a.code.length}): ${a.code.length ? list(a.code, 12) : "—"}`,
    `- Belge (${a.docs.length}): ${a.docs.length ? list(a.docs, 8) : "—"}`,
    `- Durum: ${status}`,
    "",
  ].join("\n");

  const prev = existsSync(LOG) ? readFileSync(LOG, "utf8") : "";
  const body = prev.includes("\n## ") ? prev.slice(prev.indexOf("\n## ") + 1) : "";
  const entries = body ? body.split(/\n(?=## )/).filter(Boolean) : [];
  if (entries[0] && entries[0].includes(entry.split("\n")[1])) return false; // aynı imza: tekrar yazma
  const next = HEAD + "\n" + [entry, ...entries].slice(0, MAX_ENTRIES).map((e) => e.trimEnd()).join("\n\n") + "\n";
  mkdirSync(dirname(LOG), { recursive: true });
  writeFileSync(LOG, next);
  return true;
}

// ---------- Kasa kapısı ----------
/**
 * Tur sonu kasa denetimi: önce üretilenleri yeniler (brain), sonra `brain --check`. Hata satırları döner (boş = temiz).
 * `scripts/brain.mjs` yoksa (başka depo/test) atlanır. Commit'i ENGELLEMEZ: yalnız tur bir kez durdurulup Claude'a söylenir (döngü yok);
 * ikinci seferde commit gider ve CI yakalar. NOVA_BRAINGATE=off ile kapanır.
 */
function brainGate(cwd = process.cwd()) {
  if (process.env.NOVA_BRAINGATE === "off" || !existsSync(`${cwd}/scripts/brain.mjs`)) return [];
  try { execFileSync(process.execPath, ["scripts/brain.mjs", "--quiet"], { cwd, stdio: "ignore", timeout: 40000 }); } catch { /* üretim hatası denetimde görünür */ }
  try { execFileSync(process.execPath, ["scripts/brain.mjs", "--check"], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 40000 }); return []; }
  catch (e) {
    const lines = `${e.stdout || ""}\n${e.stderr || ""}`.split(/\r?\n/).map((l) => l.trim()).filter((l) => /^(HATA|kırık|✗)/i.test(l));
    return lines.length ? lines : ["brain:check başarısız (ayrıntı: npm run brain:check)"];
  }
}

// ---------- Kipler ----------
const out = (o) => process.stdout.write(JSON.stringify(o));

function readStdin() {
  try { return JSON.parse(readFileSync(0, "utf8") || "{}"); } catch { return {}; }
}

if (OFF) {
  if (MODE === "stop") { try { execFileSync(process.execPath, ["scripts/auto-commit.mjs"], { stdio: ["ignore", "inherit", "inherit"] }); } catch { /* auto-commit kendi raporunu verir */ } }
  process.exit(0);
}

if (MODE === "prompt") {
  const picked = suggestActions(readStdin().prompt, loadOwners()); // istem metni yalnız eşleştirmede kullanılır, saklanmaz/yazılmaz
  out({
    hookSpecificOutput: {
      hookEventName: "UserPromptSubmit",
      additionalContext:
        (picked.length ? `Olası aksiyon notu: ${picked.map((n) => `docs/brain/actions/${n}.md`).join(", ")} (önce oku; tüm repoyu tarama). ` : "") +
        "Belgeleme kuralı (otomatik, docs/brain/actions/doc-sync.md): bu istemde kod/ayar/davranış değişirse turu bitirmeden önce " +
        "(1) ilgili docs/brain/actions/<alan>.md, (2) karar varsa docs/brain/DECISIONS.md (tarihli), (3) kullanıcıya görünen değişiklikte CHANGELOG.md `Unreleased` tr+en, " +
        "(4) yeni metinse 8 dil i18n güncelle. (5) Değişiklik README.md veya SECURITY.md içeriğini etkiliyorsa (özellik, komut, kurulum, güvenlik modeli, veri akışı) bunları da otonom güncelle; (6) Kullanıcıya görünen özellik/kısayol/gizlilik değişikliğinde docs/wiki/ ilgili sayfayı TR + EN güncelle (main'e girince wiki-sync.yml wikiyi kendisi yayınlar). (7) Kod değiştiyse AGENT.md `## Durum` devir notunu güncelle. LICENSE'a yalnız kurucu onayıyla dokun. Stop hook eksikse turu bir kez engeller. docs/brain/LOG.md ve STATE.md otomatiktir, elle yazma.",
    },
  });
  process.exit(0);
}

const files = changedFiles();
const a = assess(files);

if (MODE === "check") {
  console.log(JSON.stringify({ code: a.code.length, docs: a.docs.length, areas: a.areas, eksik: a.need, onerilenTestler: a.tests, izlenmeyen: a.unwatched, gizliAtlandi: a.hidden }, null, 2));
  process.exit(a.need.length ? 1 : 0);
}

if (MODE === "stop") {
  const input = readStdin();
  if (a.need.length && !input.stop_hook_active) {
    out({
      decision: "block",
      reason:
        "Belge otomasyonu: kod değişti ama beyin güncellenmedi. Bitirmeden önce: " + a.need.map((x, i) => `${i + 1}) ${x}`).join("; ") +
        ". Sonra `npm run brain` çalıştır. (docs/brain/LOG.md ve STATE.md otomatik; elle yazma.)" +
        (a.tests.length ? ` Dokunduğun alanların testleri: ${a.tests.slice(0, 6).map((t) => t.replace(/^scripts\/tests\//, "")).join(", ")}${a.tests.length > 6 ? ` … (+${a.tests.length - 6})` : ""}.` : "") +
        (a.unwatched.length ? ` Hiçbir aksiyonun watches alanında olmayan dosya: ${a.unwatched.slice(0, 3).join(", ")} (ilgili aksiyonun watches satırına ekle).` : "") +
        " Kural: docs/brain/actions/doc-sync.md",
    });
    process.exit(0); // auto-commit çalışmaz: yarım belgeli commit çıkmasın
  }
  // Kasa kapısı: tur sonunda üretilenler yenilenir, denetim hatası varsa tur BİR KEZ durdurulur (belge kuralıyla aynı desen)
  if (!a.need.length) {
    const bad = brainGate();
    if (bad.length && !input.stop_hook_active) {
      out({ decision: "block", reason: `Kasa denetimi (brain:check) ${bad.length} hata verdi; commit öncesi düzelt: ${bad.slice(0, 5).map((x, i) => `${i + 1}) ${x.slice(0, 220)}`).join("; ")}${bad.length > 5 ? ` … +${bad.length - 5}` : ""}. Sonra \`npm run brain\` çalıştır. (Kapatmak: NOVA_BRAINGATE=off)` });
      process.exit(0);
    }
  }
  let status = a.need.length ? `⚠ eksik belge: ${a.need.map((x) => x.split(" (")[0].split(" →")[0]).join("; ")}` : a.code.length ? "✓ belgelendi" : "✓ yalnız belge değişti";
  // Sürüm hazırlığı: belge tamamsa CHANGELOG Unreleased maddelerinden sürümü hazırlar (package.json, CHANGELOG, release-notes, VERSIONS.md,
  // CLAUDE.md/AGENT.md blokları). Etiketi PR birleşince CI atar. Belgesiz tur sürüm çıkarmaz. Kural: docs/brain/actions/versioning.md
  // 25.11.2026: sürüm hazırlığı artık bulutta (auto-release.yml); yerelde yalnız NOVA_RELEASE=local ile çalışır (çift hazırlık yarışmasın).
  if (!a.need.length && process.env.NOVA_RELEASE === "local") {
    const firstLine = (t) => String(t).split(/\r?\n/).find(Boolean) || "";
    try { status += " · " + firstLine(run(process.execPath, ["scripts/release.mjs", "prepare"])); } catch (e) { status += " · sürüm hazırlanamadı: " + firstLine(e.stderr || e.message); }
  }
  // README.md/SECURITY.md sürüm blokları (LICENSE'a dokunmaz). Kural: docs/brain/actions/doc-sync.md
  try { run(process.execPath, ["scripts/top-docs.mjs"]); } catch { /* üst belge senkronu akışı durdurmaz */ }
  // GitHub About/konu etiketleri/etiket açıklamaları: istenen durum (.github/repo-meta.json + package.json bağımlılıkları) son uygulananla farklıysa gh ile uygular.
  // Çevrimdışı/gh yok/yetki yok: sessiz geçer, sonraki turda yeniden dener. Kural: docs/brain/actions/ci-cd.md
  try { run(process.execPath, ["scripts/repo-meta.mjs", "--auto"], { timeout: 30000 }); } catch { /* depo bilgisi senkronu akışı durdurmaz */ }
  try { writeLog(a, status); } catch { /* günlük yazılamadıysa akış durmaz */ }
  try { execFileSync(process.execPath, ["scripts/auto-commit.mjs"], { stdio: ["ignore", "inherit", "inherit"] }); } catch { /* auto-commit kendi raporunu verir */ }
}
