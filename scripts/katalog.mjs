#!/usr/bin/env node
// Üretilen katalog belgeleri (KASA-YOL-HARITASI Dalga 6): docs/brain/katalog/*.md. KODDAN üretilir, elle yazılmaz; değer/anahtar/e-posta içermez.
//   node scripts/katalog.mjs           yazar (yalnız değişen dosyayı)      npm run katalog
//   node scripts/katalog.mjs --check   güncel değilse çıkış 1 (D12: "son üretim" damgası yerine içerik özeti)  npm run katalog:check
// Her belgenin ön yazısında `kaynak-ozeti` (girdilerin SHA-256'sından 12 hane) vardır: elle düzenlenirse ya da kod değişip yeniden üretilmezse --check yakalar.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { frontmatter } from "./vault-lib.mjs";
import { WIKI_PAIRS, workflowInfo } from "./vault.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const KATALOG_DIR = "docs/brain/katalog";
const rd = (root, f) => { try { return readFileSync(join(root, f), "utf8").replace(/\r\n/g, "\n"); } catch { return ""; } };
const ls = (root, dir, re) => { try { return readdirSync(join(root, dir)).filter((f) => re.test(f)).sort(); } catch { return []; } };
const tracked = (root, spec) => { try { return execFileSync("git", ["ls-files", "-z", "-co", "--exclude-standard", "--", ...spec], { cwd: root, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }).split("\0").filter(Boolean).sort(); } catch { return []; } };
const esc = (s) => String(s).replace(/[\\|]/g, "\\$&").replace(/\n/g, " ").replace(/\[\[/g, "[ [").replace(/\]\]/g, "] ]"); // metindeki çift köşeli parantez bağlantı sayılmasın
const firstComment = (text) => { for (const l of text.split("\n").slice(0, 12)) { const m = /^\s*(?:\/\/|#)\s?(?!!)(.+)$/.exec(l); if (m && !/^eslint|^@ts-|^!\//.test(m[1])) return m[1].trim().slice(0, 140); } return ""; };
const actionsOf = (root) => ls(root, "docs/brain/actions", /\.md$/).map((f) => ({ name: f.replace(/\.md$/, ""), fm: frontmatter(rd(root, `docs/brain/actions/${f}`)) }));
const wrap = (title, purpose, inputs, body) => {
  const hash = createHash("sha256").update(inputs).digest("hex").slice(0, 12);
  return `---\ntype: katalog\npurpose: ${purpose}\nkaynak-ozeti: ${hash}\n---\n# ${title}\n\n> Üretilir (\`npm run katalog\`), **elle düzenleme**. Kaynak özeti \`${hash}\`; kod değişip belge yenilenmezse \`npm run brain:check\` hata verir. Girişi: [[MAP]]. İçerikte değer, anahtar ya da e-posta yok.\n\n${body}\n`;
};

/** D1: iş akışları + zamanlama çakışması. */
function workflows(root) {
  const wf = workflowInfo(root);
  const cronKey = (c) => c.trim().split(/\s+/).slice(0, 2).join(" ");
  const byCron = new Map();
  for (const w of wf) for (const c of w.crons) { const k = cronKey(c); if (!byCron.has(k)) byCron.set(k, []); byCron.get(k).push(w.file); }
  const clash = [...byCron].filter(([, v]) => v.length > 1);
  const rows = wf.map((w) => `| \`${w.file}\` | ${esc(w.name)} | ${w.triggers.join(", ") || "—"} | ${w.crons.map((c) => `\`${c}\``).join(" ") || "—"} | ${w.jobs} | ${w.timeouts} | ${w.secrets.join(", ") || "—"} | ${w.botPr ? w.token : "—"} |`);
  const body = `${wf.length} iş akışı. Gizli anahtarın yalnız ADI yazılır.\n\n| Dosya | Ad | Tetik | Cron | İş | Zaman aşımı | Gizli anahtar adları | Bot PR belirteci |\n|---|---|---|---|---|---|---|---|\n${rows.join("\n")}\n\n## Zamanlama çakışması\n${clash.length ? clash.map(([k, v]) => `- Aynı dakika ve saat (\`${k}\`): ${v.map((x) => `\`${x}\``).join(", ")}`).join("\n") : "Aynı dakika ve saatte çalışan iki zamanlı iş akışı yok."}`;
  return ["WORKFLOWS.md", wrap("İş akışları kataloğu", "GitHub Actions iş akışları: tetikleyici, zamanlama, zaman aşımı, gizli anahtar adları", JSON.stringify(wf), body)];
}

/** D2: npm betikleri + scripts/ dosyaları. */
function betikler(root) {
  const scripts = JSON.parse(rd(root, "package.json") || "{}").scripts || {};
  const files = tracked(root, ["scripts/*.mjs", "scripts/*.cjs"]).filter((f) => !f.includes("/tests/"));
  const owners = new Map();
  for (const a of actionsOf(root)) for (const w of a.fm.watches || []) { if (!owners.has(w)) owners.set(w, []); owners.get(w).push(a.name); }
  const fileRows = files.map((f) => `| \`${f}\` | ${esc(firstComment(rd(root, f)) || "—")} | ${(owners.get(f) || []).map((x) => `[[actions/${x}|${x}]]`).join(", ") || "—"} |`);
  const npmRows = Object.entries(scripts).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `| \`npm run ${k}\` | \`${esc(v).slice(0, 110)}\` |`);
  const body = `## npm betikleri (${npmRows.length})\n| Komut | Çalıştırır |\n|---|---|\n${npmRows.join("\n")}\n\n## scripts/ dosyaları (${fileRows.length})\n| Dosya | Amaç (ilk yorum satırı) | Sahibi aksiyon (\`watches\`) |\n|---|---|---|\n${fileRows.join("\n")}`;
  return ["BETIKLER.md", wrap("Betikler kataloğu", "npm betikleri ve scripts/ dosyalarının amacı ve sahibi aksiyon", JSON.stringify([scripts, files.map((f) => [f, firstComment(rd(root, f))]), [...owners]]), body)];
}

/** D3: testler. */
function testler(root) {
  const tests = ls(root, "scripts/tests", /\.test\.cjs$/);
  const owners = new Map();
  for (const a of actionsOf(root)) for (const t of a.fm.enforcedBy || []) { const n = String(t).split("/").pop(); if (!owners.has(n)) owners.set(n, []); owners.get(n).push(a.name); }
  const rows = tests.map((t) => `| \`${t}\` | ${esc(firstComment(rd(root, `scripts/tests/${t}`)) || "—")} | ${(owners.get(t) || []).map((x) => `[[actions/${x}|${x}]]`).join(", ") || "—"} |`);
  const body = `${tests.length} test dosyası. Koşu süreleri her koşuda değiştiği için bu belgede yoktur (\`npm test\` sonunda "en yavaş" satırı).\n\n| Test | Amaç (ilk yorum satırı) | Koruduğu aksiyon (\`enforcedBy\`) |\n|---|---|---|\n${rows.join("\n")}`;
  return ["TESTLER.md", wrap("Testler kataloğu", "Test dosyaları: amaç, koruduğu aksiyon", JSON.stringify([tests.map((t) => [t, firstComment(rd(root, `scripts/tests/${t}`))]), [...owners]]), body)];
}

/** D6: ortam değişkenleri (yalnız AD, değer yok). */
function ortam(root) {
  const src = tracked(root, ["electron/**", "src/**", "server/**", "scripts/*.mjs", "scripts/*.cjs", "electron-main.cjs", "electron-preload.cjs"]).filter((f) => /\.(cjs|mjs|js|ts|tsx)$/.test(f));
  const found = new Map();
  for (const f of src) for (const m of rd(root, f).matchAll(/process\.env\.([A-Z][A-Z0-9_]{2,})/g)) { if (!found.has(m[1])) found.set(m[1], new Set()); found.get(m[1]).add(f); }
  const ci = new Map();
  for (const w of ls(root, ".github/workflows", /\.ya?ml$/)) for (const m of rd(root, `.github/workflows/${w}`).matchAll(/vars\.([A-Z][A-Z0-9_]+)/g)) { if (!ci.has(m[1])) ci.set(m[1], new Set()); ci.get(m[1]).add(w); }
  const row = (k, set) => `| \`${k}\` | ${[...set].sort().slice(0, 3).map((x) => `\`${x}\``).join(", ")}${set.size > 3 ? ` (+${set.size - 3})` : ""} |`;
  const names = [...found].filter(([k]) => /^(NOVA_|VITE_|ELECTRON_|NODE_ENV$|CI$)/.test(k) || found.get(k).size >= 1).sort(([a], [b]) => a.localeCompare(b));
  const body = `Kod içinde \`process.env\` ile okunan adlar (${names.length}) ve iş akışı değişkenleri (\`vars.*\`, ${ci.size}). **Değer yazılmaz.**\n\n## Kodda okunan\n| Ad | Okunduğu dosyalar |\n|---|---|\n${names.map(([k, v]) => row(k, v)).join("\n")}\n\n## İş akışı değişkenleri (vars)\n| Ad | İş akışları |\n|---|---|\n${[...ci].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => row(k, v)).join("\n") || "| — | — |"}`;
  return ["ORTAM.md", wrap("Ortam değişkeni envanteri", "Koddaki process.env adları ve iş akışı değişkenleri (değer yok)", JSON.stringify([[...found].map(([k, v]) => [k, [...v]]), [...ci].map(([k, v]) => [k, [...v]])]), body)];
}

/** D8: doğrudan bağımlılıklar ve lisansları (yerel node_modules; yoksa "kurulu değil"). */
function lisans(root) {
  const pkg = JSON.parse(rd(root, "package.json") || "{}");
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  const rows = Object.keys(deps).sort().map((n) => { let lic = "kurulu değil"; try { const p = JSON.parse(rd(root, `node_modules/${n}/package.json`)); lic = typeof p.license === "string" ? p.license : p.license?.type || (p.licenses ? "çoklu" : "belirtilmemiş"); } catch { /* kurulu değil */ } return { n, v: deps[n], lic, dev: !!(pkg.devDependencies || {})[n] }; });
  const copyleft = rows.filter((r) => /GPL|AGPL|LGPL|SSPL|EUPL|CC-BY-NC/i.test(r.lic));
  const counts = new Map(); for (const r of rows) counts.set(r.lic, (counts.get(r.lic) || 0) + 1);
  const body = `${rows.length} doğrudan bağımlılık (çalışma zamanı ${rows.filter((r) => !r.dev).length}, geliştirme ${rows.filter((r) => r.dev).length}). Lisans bilgisi kurulu paketin \`package.json\`'ından okunur; bu belge hukuki görüş değildir.\n\n## Lisans dağılımı\n${[...counts].sort((a, b) => b[1] - a[1]).map(([k, v]) => `- ${k}: ${v}`).join("\n")}\n\n## Dikkat (copyleft / ticari kısıt belirten lisans)\n${copyleft.length ? copyleft.map((r) => `- \`${r.n}\` ${r.lic}${r.dev ? " (geliştirme)" : " (çalışma zamanı)"}`).join("\n") : "Doğrudan bağımlılıklarda yok."}\n\n## Liste\n| Paket | İstenen sürüm | Lisans | Tür |\n|---|---|---|---|\n${rows.map((r) => `| \`${r.n}\` | \`${r.v}\` | ${esc(r.lic)} | ${r.dev ? "geliştirme" : "çalışma zamanı"} |`).join("\n")}`;
  return ["LISANS.md", wrap("Bağımlılık ve lisans envanteri", "Doğrudan bağımlılıklar ve lisansları, copyleft uyarısı", JSON.stringify(rows), body)];
}

/** D9: i18n kapsamı (dil başına anahtar sayısı; eksik dil = sayı farkı). */
function i18n(root) {
  const LANGS = ["tr", "en", "de", "ru", "ar", "es", "fr", "az"];
  const files = ls(root, "src/i18n", /^uiText.*\.ts$/);
  const rows = files.map((f) => { const t = rd(root, `src/i18n/${f}`); const c = Object.fromEntries(LANGS.map((l) => [l, (t.match(new RegExp(`\\b${l}\\s*:\\s*['"\`]`, "g")) || []).length])); const max = Math.max(...LANGS.map((l) => c[l])); const gaps = LANGS.filter((l) => c[l] !== max); return { f, c, max, gaps }; });
  const body = `${rows.length} sözlük dosyası, 8 dil (${LANGS.join(", ")}). Sayı dil başına \`dil: '…'\` girdisidir; dillerden biri farklıysa **eksik** olabilir (kesin denetim \`i18n.test.cjs\`).\n\n| Dosya | ${LANGS.join(" | ")} | Tutarlı |\n|---|${LANGS.map(() => "---").join("|")}|---|\n${rows.map((r) => `| \`${r.f}\` | ${LANGS.map((l) => r.c[l]).join(" | ")} | ${r.gaps.length ? `**hayır** (${r.gaps.join(", ")})` : "evet"} |`).join("\n")}`;
  return ["I18N-KAPSAMA.md", wrap("i18n kapsama raporu", "Sözlük dosyası başına dil kapsamı", JSON.stringify(rows), body)];
}

/** D10: analitik olay sözlüğü (kaynak: src/services/analytics.ts). */
function analitik(root) {
  const t = rd(root, "src/services/analytics.ts");
  const langs = (/LANG_EVENTS\s*=\s*\[([^\]]+)\]/.exec(t) || [, ""])[1].match(/'([a-z]+)'/g)?.map((x) => x.replace(/'/g, "")) || [];
  const union = (/export type AnalyticsEvent\s*=([\s\S]*?);/.exec(t) || [, ""])[1];
  const events = [...new Set([...union.matchAll(/'([a-z_]+)'/g)].map((m) => m[1]))];
  const consent = /setConsent/.test(t) && /Rıza yalnız kullanıcı eyleminden gelir; varsayılan kapalı/.test(t);
  const body = `Kaynak \`src/services/analytics.ts\`. Olay adı sabit bir birleşimdir; serbest metin, kullanıcı adı, dosya adı ya da yol gönderilemez. Rıza kapısı (\`setConsent\`, varsayılan kapalı) koddan doğrulandı: **${consent ? "evet" : "HAYIR, incele"}**.\n\n## Olaylar (${events.length + langs.length + 1})\n${[...events.filter((e) => !/^lang_/.test(e))].map((e) => `- \`${e}\``).join("\n")}\n- \`lang_<dil>\`: ${langs.length} dil (${langs.join(", ")}) + \`lang_other\`\n\nKişisel veri etkisi, hukuki sebep ve saklama: [[actions/analytics|analytics]] ve [[actions/security-kvkk|security-kvkk]].`;
  return ["ANALITIK.md", wrap("Analitik olay sözlüğü", "Gönderilebilecek anonim olay adları ve rıza kapısı", t, body)];
}

/** T1: açık işler tablosu: `durum.d` devir notlarındaki `Açık: …` cümleleri (ön yazı yerine üretilen görünüm). "Doğrulama" sütunu `<!-- doğrula: … -->` koşulu var mı. Tarih dosya adından (yaş hesabı yok: belge sabit kalsın). */
function acikIsler(root) {
  const files = ls(root, "durum.d", /^\d{8}-.+\.md$/);
  const rows = [];
  for (const f of files) {
    const raw = rd(root, `durum.d/${f}`);
    const area = (/<!--\s*alan:\s*([^>]*?)\s*-->/.exec(raw) || [, ""])[1];
    const hasCheck = /<!--\s*doğrula:/u.test(raw);
    let stripped = raw;
    for (let prev = ""; prev !== stripped;) { prev = stripped; stripped = stripped.replace(/<!--[\s\S]*?-->/g, ""); } // kalıp kalmayana dek (CodeQL: çok karakterli temizleme)
    const body = stripped.replace(/\s+/g, " ").trim();
    const m = /A[çÇ]ık(?:\s+i[şŞ](?:ler)?)?\s*:\s*(.+)$/u.exec(body);
    if (!m || /^(yok|—|-)\b/i.test(m[1].trim())) continue;
    const d = `${f.slice(6, 8)}.${f.slice(4, 6)}.${f.slice(0, 4)}`;
    rows.push(`| ${d} | ${esc(f.replace(/^\d{8}-\d{6}-/, "").replace(/(-[0-9a-f]{4})?\.md$/, ""))} | ${esc(area || "—")} | ${esc(m[1].slice(0, 140))}${m[1].length > 140 ? "…" : ""} | ${hasCheck ? "var" : "yok"} |`);
  }
  const body = `${rows.length} devir notunda açık iş var (${rows.filter((r) => r.endsWith("| var |")).length} tanesinde otomatik doğrulama koşulu). Kaynak \`durum.d/\`; kapanış: \`npm run durum:dogrula -- --kapat\`. Yeni nota \`--dogrula\` ekle.\n\n| Tarih | Not | Alan | Açık iş | Doğrulama |\n|---|---|---|---|---|\n${rows.join("\n")}`;
  return ["ACIK-ISLER.md", wrap("Açık işler", "Devir notlarındaki açık işler: tarih, alan, metin, otomatik doğrulama var mı", JSON.stringify(rows), body)];
}

/** T3: wiki TR↔EN çiftleri: iki sayfa da var mı, boyut ve başlık sayısı farkı (çeviri kayması sezgisi). */
function wikiEsleri(root) {
  const pairs = WIKI_PAIRS;
  const info = (n) => { const t = rd(root, `docs/wiki/${n}.md`); return { ok: !!t, bytes: Buffer.byteLength(t), heads: (t.match(/^#{1,3} /gm) || []).length, lines: t ? t.split("\n").length : 0 }; };
  let skewed = 0;
  const rows = pairs.map(([tr, en]) => {
    const a = info(tr), b = info(en);
    const warn = !a.ok || !b.ok ? "eksik" : Math.abs(a.heads - b.heads) > 2 ? "başlık farkı" : "";
    if (warn) skewed++;
    return `| ${esc(tr)} | ${esc(en)} | ${a.ok ? a.lines : "—"} / ${b.ok ? b.lines : "—"} | ${a.heads} / ${b.heads} | ${warn || "—"} |`;
  });
  const body = `${pairs.length} sayfa çifti; ${skewed} çiftte uyarı. Satır ve başlık sayıları TR / EN sırasıyla. "başlık farkı": başlık sayıları 2'den fazla ayrışıyor, çeviri güncel olmayabilir (sezgisel).\n\n| TR sayfa | EN sayfa | Satır | Başlık | Uyarı |\n|---|---|---|---|---|\n${rows.join("\n")}`;
  return ["WIKI-ESLERI.md", wrap("Wiki TR↔EN eşleri", "Wiki sayfa çiftleri: var mı, boyut ve başlık sayısı farkı", JSON.stringify(pairs.map(([a, b]) => [a, b, info(a), info(b)])), body)];
}

/** W4: SECURITY.md (TR) "Otomatik korumalar" maddeleri ↔ anılan kod yolları ↔ onları anan testler. */
function guvenlik(root) {
  const sec = rd(root, "SECURITY.md");
  const start = sec.indexOf("### Otomatik korumalar");
  const end = sec.indexOf("\n## English");
  const block = start >= 0 ? sec.slice(start, end > start ? end : undefined) : "";
  const items = block.split("\n").filter((l) => /^- /.test(l)).map((l) => l.slice(2));
  const tests = ls(root, "scripts/tests", /\.test\.cjs$/).map((f) => [f, rd(root, `scripts/tests/${f}`)]);
  let covered = 0;
  const rows = items.map((it, i) => {
    const paths = [...new Set([...it.matchAll(/`((?:electron|src|scripts|server|\.github)\/[\w./-]+?\.(?:cjs|mjs|ts|tsx|yml))`/g)].map((m) => m[1]))].filter((p) => existsSync(join(root, p)));
    const chans = [...new Set([...it.matchAll(/`([a-z]+:[A-Za-z]+)(?:\/[A-Za-z]+)?`/g)].map((m) => m[1]))];
    const keys = [...paths.map((p) => p.split("/").pop()), ...chans];
    const owners = keys.length ? tests.filter(([, body]) => keys.some((k) => body.includes(k))).map(([f]) => f) : [];
    if (owners.length) covered++;
    const text = it.replace(/`/g, "").slice(0, 100) + (it.length > 100 ? "…" : "");
    return `| ${i + 1} | ${esc(text)} | ${[...paths.map((p) => `\`${p}\``), ...chans.map((c) => `\`${c}\``)].join("<br>") || "—"} | ${owners.slice(0, 4).map((x) => `\`${x}\``).join("<br>") || "—"} |`;
  });
  const body = `SECURITY.md "Otomatik korumalar" bölümünde ${items.length} madde var; ${covered} maddede anılan koda bağlı en az bir test bulundu (test metninde dosya adı ya da IPC kanalı geçer). \`—\` kod yolu anılmayan ya da testi dosya adıyla anmayan maddedir; bunlar eksik demek değildir, eşleme sezgiseldir.\n\n| # | Koruma (özet) | Kod | Testler |\n|---|---|---|---|\n${rows.join("\n")}`;
  return ["GUVENLIK-ESLEME.md", wrap("Güvenlik koruma eşlemesi", "SECURITY.md korumaları, anılan kod yolları ve onları anan testler", JSON.stringify([items, rows]), body)];
}

/** D13: aksiyon kimlik kartları (tek tablo). */
function kartlar(root) {
  const acts = actionsOf(root);
  const details = new Map();
  for (const f of ls(root, "docs/brain/details", /\.md$/)) { const p = frontmatter(rd(root, `docs/brain/details/${f}`)).parent; if (p) details.set(p, (details.get(p) || 0) + 1); }
  const rows = acts.map((a) => { const w = a.fm.watches || [], e = a.fm.enforcedBy || []; return `| [[actions/${a.name}|${a.name}]] | ${esc(a.fm.purpose || "—").slice(0, 120)} | ${w.length} | ${e.length} | ${details.get(a.name) || 0} |`; });
  const body = `${acts.length} aksiyon. İzlenen kod yolu (\`watches\`) ve koruyan test (\`enforcedBy\`) sayıları; ayrıntı sayısı \`parent\` ile. Ajan önce bu tabloya bakıp tek notu açar.\n\n| Aksiyon | Amaç | İzlenen kod | Test | Ayrıntı |\n|---|---|---|---|---|\n${rows.join("\n")}`;
  return ["AKSIYON-KARTLARI.md", wrap("Aksiyon kimlik kartları", "Her aksiyon için amaç ve izlenen kod, test, ayrıntı sayıları", JSON.stringify(acts.map((a) => [a.name, a.fm.purpose, a.fm.watches, a.fm.enforcedBy, details.get(a.name) || 0])), body)];
}

export function generate(root = ROOT) {
  // Lisans belgesi kurulu node_modules ister; yoksa (ör. bağımlılıksız ortam) üretilmez ve bayat sayılmaz
  const parts = [workflows(root), betikler(root), testler(root), ortam(root), i18n(root), analitik(root), kartlar(root), guvenlik(root), wikiEsleri(root), acikIsler(root)];
  if (existsSync(join(root, "node_modules", ".package-lock.json")) || existsSync(join(root, "node_modules", "vite"))) parts.push(lisans(root));
  return new Map(parts.map(([f, t]) => [`${KATALOG_DIR}/${f}`, t]));
}

/** { stale:[dosya], written:[dosya] }: check=true yazmaz. */
export function run(root = ROOT, { check = false } = {}) {
  const out = generate(root); const stale = [], written = [];
  for (const [f, text] of out) {
    const cur = rd(root, f);
    if (cur === text) continue;
    stale.push(f);
    if (!check) { mkdirSync(join(root, dirname(f)), { recursive: true }); writeFileSync(join(root, f), text); written.push(f); }
  }
  return { stale, written, total: out.size };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  const r = run(ROOT, { check });
  if (check) { if (r.stale.length) { console.error(`HATA: katalog güncel değil (npm run katalog): ${r.stale.join(", ")}`); process.exitCode = 1; } else console.log(`Katalog güncel (${r.total} belge).`); }
  else console.log(`Katalog: ${r.total} belge, ${r.written.length} dosya güncellendi.`);
}
