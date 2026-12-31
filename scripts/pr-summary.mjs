#!/usr/bin/env node
// PR özeti (anahtarsız, ücretsiz, ağsız): PR farkını KURALLARLA inceler, projeye özgü riskleri PR yorumuna yazar. ENGELLEMEZ (çıkış hep 0).
// Tarayıcıların (CodeQL, Semgrep, OSV) görmediklerine bakar: sabitlenmemiş action, genişleyen workflow izni, yeni bağımlılık, yeni IPC kanalı,
// testsiz kod değişikliği, çok büyük PR. Hiçbir veri dışarı çıkmaz (yalnız `gh pr diff` çıktısı yerelde okunur); LLM yok.
//   node scripts/pr-summary.mjs <fark-dosyası> <çıktı.md>
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

export const MARK = "<!-- nova-pr-summary -->";
const CODE = /^(src|electron|server|scripts)\/.+\.(ts|tsx|cjs|mjs|js)$|^electron-.*\.cjs$/;
const TEST = /^scripts\/tests\//;
const GENERATED = /^(CHANGELOG\.md|package-lock\.json|AGENT\.md|README\.md|SECURITY\.md|docs\/|release-notes\/|durum\.d\/|changelog\.d\/|\.obsidian\/)/;

/** Birleşik fark → [{ path, added: [{ n, text }] }] (yalnız eklenen satırlar, yeni dosyadaki satır numarasıyla). */
export function parseDiff(raw) {
  const files = [];
  let cur = null; let n = 0;
  for (const line of String(raw).split("\n")) {
    const h = /^diff --git a\/(.+?) b\/(.+)$/.exec(line);
    if (h) { cur = { path: h[2], added: [], removed: [] }; files.push(cur); n = 0; continue; }
    if (!cur) continue;
    const hh = /^@@ -\d+(?:,\d+)? \+(\d+)/.exec(line);
    if (hh) { n = Number(hh[1]); continue; }
    if (line.startsWith("+++") || line.startsWith("---")) continue;
    if (line.startsWith("+")) { cur.added.push({ n, text: line.slice(1) }); n++; }
    else if (line.startsWith("-")) cur.removed.push(line.slice(1));
    else n++;
  }
  return files;
}

/** Saf analiz: [{ level: "uyarı"|"bilgi", title, detail, where? }]. */
/** S5: değişen kod yollarını izleyen aksiyon notları (ön yazı `watches`; klasör yolu `/` ile biter). Saf kısım `actionsFor`; dosya okuma yalnız kök verilince. */
export function actionsFor(paths, watchMap) {
  const out = new Map();
  for (const [name, ws] of watchMap) { const hit = paths.filter((p) => ws.some((w) => w === p || (w.endsWith("/") && p.startsWith(w)))); if (hit.length) out.set(name, hit.length); }
  return [...out].sort((a, b) => b[1] - a[1]);
}
export function readWatchMap(root = ".") {
  const dir = `${root}/docs/brain/actions`;
  const map = new Map();
  if (!existsSync(dir)) return map;
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".md"))) {
    const m = /^watches:\s*\[(.*)\]\s*$/m.exec(readFileSync(`${dir}/${f}`, "utf8").replace(/\r\n/g, "\n").slice(0, 4000));
    if (m) map.set(f.replace(/\.md$/, ""), m[1].split(",").map((s) => s.trim()).filter(Boolean));
  }
  return map;
}
export function analyze(raw, watchMap = readWatchMap()) {
  const files = parseDiff(raw);
  const out = [];
  const add = (level, title, detail, where) => out.push({ level, title, detail, where });
  const wf = files.filter((f) => /^\.github\/workflows\/.+\.ya?ml$/.test(f.path));
  for (const f of wf) {
    const writes = []; const coe = [];
    for (const l of f.added) {
      const u = /^\s*-?\s*uses:\s*([^\s#]+)/.exec(l.text);
      if (u && !u[1].startsWith("./") && !/@[0-9a-f]{40}$/.test(u[1])) add("uyarı", "Action sürüm etiketiyle çağrılıyor (SHA'ya sabitlenmemiş)", `\`${u[1]}\`: etiket başka bir commit'e taşınabilir (tedarik zinciri); 40 karakterlik commit SHA'sı kullan`, `${f.path}:${l.n}`);
      const w = /^\s*(contents|pull-requests|issues|actions|security-events|packages|id-token|checks|statuses):\s*write\b/.exec(l.text);
      if (w) writes.push(w[1]);
      if (/^\s*permissions:\s*write-all\b/.test(l.text)) add("uyarı", "write-all izni", "Tüm izinler yazma: işe özgü dar izinler yaz", `${f.path}:${l.n}`);
      if (/continue-on-error:\s*true/.test(l.text)) coe.push(l.n);
      if (/^\s*-?\s*run:/.test(l.text) && /\$\{\{\s*github\.event\.(pull_request|issue|comment|head_commit)\.(title|body|head\.ref|message)[^}]*\}\}/.test(l.text)) add("uyarı", "Kullanıcı girdisi doğrudan `run:` içinde", "PR başlığı/gövdesi/dal adı kabuğa enjekte edilebilir: ortam değişkeniyle geçir", `${f.path}:${l.n}`);
    }
    if (writes.length) add("bilgi", "Workflow yazma izni eklendi", `${[...new Set(writes)].map((x) => "`" + x + ": write`").join(", ")}: gerçekten gerekli mi, en dar iş düzeyinde mi?`, f.path);
    if (coe.length) add("bilgi", `Adım hatayı yutuyor (continue-on-error, ${coe.length} yer)`, "Bilerek bilgi amaçlıysa belgede yaz; kapı olması gereken bir adım mı?", `${f.path}:${coe[0]}`);
    // kapı gevşetme: sert kapı belirteçleri bu dosyada eklenenden çok silinmişse
    const GATE = /fail-on-vuln:\s*true|--error\b|exit 1\b|--audit-level=(?:high|moderate)/;
    const lost = f.removed.filter((x) => GATE.test(x)).length - f.added.filter((x) => GATE.test(x.text)).length;
    if (lost > 0) add("uyarı", "Bir kapı gevşetilmiş olabilir", "Bu workflow'dan sert kapı belirteçleri (`fail-on-vuln`, `--error`, `exit 1`, `--audit-level`) eklenenden fazla silinmiş: bilerek mi?", f.path);
  }
  const pkg = files.find((f) => f.path === "package.json");
  if (pkg) {
    const deps = pkg.added.map((l) => /^\s*"(@?[a-z0-9][\w.\-/]*)":\s*"[\^~]?\d[^"]*"\s*,?\s*$/i.exec(l.text)).filter(Boolean).map((m) => m[1]).filter((n) => !/^(version|name|node|npm)$/i.test(n));
    if (deps.length) add("bilgi", `package.json'da eklenen/değişen ${deps.length} bağımlılık satırı`, `${deps.slice(0, 8).map((d) => "`" + d + "`").join(", ")}${deps.length > 8 ? "…" : ""}: yeni bağımlılığın nedeni PR açıklamasında/kararda yazılı mı (proje kuralı 6)?`);
  }
  const ipc = [];
  for (const f of files.filter((x) => /^electron(-.+)?(\/.+)?\.cjs$/.test(x.path))) for (const l of f.added) { const m = /ipcMain\.handle\(\s*['"`]([^'"`]+)['"`]/.exec(l.text); if (m) ipc.push(m[1]); }
  if (ipc.length) add("bilgi", `${ipc.length} yeni/değişen IPC kanalı`, `${ipc.slice(0, 6).map((c) => "`" + c + "`").join(", ")}${ipc.length > 6 ? "…" : ""}: giriş doğrulaması (yol, tip) var mı? \`npm run ipc:girdi\` ile bak; preload ve sözleşme testi güncel mi?`);
  const code = files.filter((f) => CODE.test(f.path) && !TEST.test(f.path));
  const tests = files.filter((f) => TEST.test(f.path));
  if (code.length >= 3 && !tests.length) add("bilgi", "Kod değişti ama hiçbir test değişmedi", `${code.length} kod dosyası değişti, \`scripts/tests/\` altında değişiklik yok: davranış değiştiyse test ekle/güncelle (\`npm run test:changed\` ilgili testleri gösterir)`);
  const real = files.filter((f) => !GENERATED.test(f.path));
  if (real.length > 40) add("bilgi", `Büyük PR (${real.length} dosya)`, "İncelemesi zor olur; mümkünse bölünmeye uygun mu bak");
  // S5 (bilgi): değişen koda göre güncellenmesi gereken aksiyon notları
  const codePaths = files.map((f) => f.path).filter((p) => CODE.test(p) && !TEST.test(p));
  const acts = actionsFor(codePaths, watchMap).slice(0, 6);
  if (acts.length) add("bilgi", "Güncellenmesi gereken notlar (tahmini)", `Değişen kodu izleyen aksiyonlar: ${acts.map(([n, c]) => `\`docs/brain/actions/${n}.md\` (${c} dosya)`).join(", ")}. Davranış değiştiyse notu, karar varsa \`DECISIONS.md\`'yi güncelle.`, "");
  return out;
}

export function format(items, fileCount) {
  const L = [MARK, "### 🔎 PR özeti (kural tabanlı, anahtarsız; bilgi amaçlı, birleşmeyi engellemez)", ""];
  for (const it of items) L.push(`- ${it.level === "uyarı" ? "⚠️ **uyarı**" : "ℹ️ bilgi"}: **${it.title}**${it.where ? ` \`${it.where}\`` : ""}${it.detail ? `\n  ${it.detail}` : ""}`);
  L.push("", `<sub>${fileCount} dosya tarandı · LLM ve dış servis yok, yalnız PR farkı yerelde okundu · yanlış alarm olabilir, karar sende.</sub>`);
  return L.join("\n");
}

function main() {
  const [inFile, outFile] = process.argv.slice(2);
  if (!inFile || !outFile) { console.log("kullanım: pr-summary.mjs <fark> <çıktı.md>"); return; }
  const raw = readFileSync(inFile, "utf8");
  const items = analyze(raw);
  console.log(`tarandı: ${parseDiff(raw).length} dosya; madde: ${items.length}`);
  if (items.length) writeFileSync(outFile, format(items, parseDiff(raw).length));
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
