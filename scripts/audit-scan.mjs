#!/usr/bin/env node
// Sürekli denetim: güvenlik, performans, kalite sezgisel taraması → docs/brain/AUDIT.md (otomatik).
//   node scripts/audit-scan.mjs            → AUDIT.md + audit-baseline.json üretir
//   node scripts/audit-scan.mjs --check    → temel çizgiye göre YENİ yüksek/kritik bulgu varsa çıkış 1 (CI)
//   --quiet                                → çıktıyı bastırır
// Ağa çıkmaz, yapay zekâ çağrısı yok; saniyeler sürer. Değer/sır yazdırmaz, yalnız dosya:satır.
// Derin (elle/ajan) bulgular docs/brain/BACKLOG.md içinde tutulur. Kural: docs/brain/actions/audit.md
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { dirHygiene, GRAPH_BUDGET, graphBudget, health, healthScore, HEALTH, linkTriangle, verifyDue } from "./vault.mjs";
import { checkSchema } from "./kasa-sema.mjs";
import { contextBudget, numberDrift, styleFindings } from "./kasa-stil.mjs";
import { dueForReview, ACCEPT_REVIEW_DAYS } from "./vault-lib.mjs";
import { join } from "node:path";

const ROOT = process.cwd();
const args = new Set(process.argv.slice(2));
const check = args.has("--check");
const quiet = args.has("--quiet");
const OUT = "docs/brain/AUDIT.md";
const BASE = "docs/brain/audit-baseline.json";

const SKIP = new Set(["node_modules", "dist", "release", "dist-electron", ".git", "build", "coverage", ".venv"]);
const walk = (dir, re, out = []) => {
  const abs = join(ROOT, dir);
  if (!existsSync(abs)) return out;
  for (const e of readdirSync(abs, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const rel = dir ? `${dir}/${e.name}` : e.name;
    if (e.isDirectory()) walk(rel, re, out);
    else if (re.test(e.name)) out.push(rel);
  }
  return out;
};
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");

// Ana süreç: kökteki giriş dosyaları (main, preload) + electron/ altındaki tüm modüller
const MAIN = [...readdirSync(ROOT).filter((f) => /^electron-.*\.cjs$/.test(f)), ...walk("electron", /\.cjs$/)];
const SRC = walk("src", /\.(ts|tsx)$/);
const SERVER = walk("server", /\.(mjs|cjs|js)$/);
const ALL_CODE = [...MAIN, ...SRC, ...SERVER];
const cache = new Map();
const text = (f) => (cache.has(f) ? cache.get(f) : (cache.set(f, read(f)), cache.get(f)));

// bulgu: { id, sev: kritik|yüksek|orta|düşük, cat: güvenlik|performans|kalite, file, line, msg }
const findings = [];
// Elle doğrulanmış yanlış pozitifler: bulgu gizlenmez, gerekçesiyle raporun "Doğrulanmış yanlış pozitifler" bölümünde durur.
// Yeni giriş = kodda doğrulama + gerekçe + tarih. Aynı dosyada yeni bir sorun çıkarsa (farklı kural) yine görünür.
const VERIFIED = [
  { id: "SEC-HTML", file: "src/components/Preview.tsx", on: "14.12.2026", by: "kurucu", why: "önizleme allow-same-origin olmayan sandbox'lı iframe'de çalışır; gelen mesajlar kaynak denetiminden geçer; ham HTML kullanıcının kendi sayfası ve sabit köprü betiği (DOMPurify değil sandbox korur)" },
  { id: "PERF-LISTENER-LEAK", file: "src/components/Preview.tsx", on: "14.12.2026", by: "kurucu", why: "3 dinleyici iframe'e enjekte edilen köprü betiğinin içinde (şablon metin) ve iframe ile birlikte yok olur; pencere 'message' dinleyicisi temizlenir" },
  { id: "PERF-LISTENER-LEAK", file: "src/main.tsx", on: "14.12.2026", by: "kurucu", why: "uygulama ömrü boyunca duran genel hata/ret kancaları; kaldırmak gerekmez" },
  { id: "PERF-LISTENER-LEAK", file: "src/components/ResizeHandle.tsx", on: "14.12.2026", by: "kurucu", why: "pagehide/visibilitychange boşaltma dinleyicileri sayfa ömrü boyunca tek sefer (flushHooked) kurulur; kaldırılmaları gerekmez" },
  { id: "PERF-LS-WRITE", file: "src/components/DiffHunks.tsx", on: "14.12.2026", by: "kurucu", why: "yalnız tıklamayla açma/kapama (tek boolean); sık yol değil" },
  { id: "PERF-LS-WRITE", file: "src/components/GitPanel.tsx", on: "14.12.2026", by: "kurucu", why: "bölüm açma/kapama durumu yalnız tıklamayla değişir (effect yalnız [open] bağımlı); taslak yazımı zaten 400 ms gecikmeli" },
  { id: "SEC-EVAL", file: "electron/dev/notebook-kernel.cjs", on: "18.12.2026", by: "kurucu", why: "eval JavaScript'te değil, çekirdeğe gömülü Python metnindedir (hücrenin son ifadesinin değerini hesaplar). Çalıştırma yalnız kullanıcı \"Çalıştır\"a tıklayınca ve GÜVENİLEN klasörde olur; hücre kodu zaten kullanıcı kodudur (terminal ile aynı güven modeli, notebook.md)" },
  { id: "SEC-HTTP", file: "electron/ai/ai-provider.cjs", on: "16.12.2026", by: "kurucu", why: "http:// yalnız localhost/127.0.0.1/[::1] için kabul edilir, başka adres https:// zorunlu (satır 21 denetimi)" },
  { id: "SEC-HTTP", file: "server/analytics-server.mjs", on: "16.12.2026", by: "kurucu", why: "`new URL(req.url, \"http://x\")` yalnız göreli yolu ayrıştırmak için sahte taban; ağa istek gitmez" },
  { id: "SEC-HTTP", file: "src/services/agentPaneUtils.ts", on: "16.12.2026", by: "kurucu", why: "şemasız girdiye http:// eklenir ama yalnız localhost/127.0.0.1 kabul edilir, kullanıcı bilgisi reddedilir" },
  { id: "PERF-DYN-RE", file: "src/components/Preview.tsx", on: "16.12.2026", by: "kurucu", why: "köprü betiği başına tek sefer kurulan sabit desen; döngüde değil" },
  { id: "PERF-DYN-RE", file: "src/services/testParse.ts", on: "16.12.2026", by: "kurucu", why: "test çıktısı ayrıştırmada çalıştırıcı başına birkaç kez; desen yalnız sabit sözcük içerir (kullanıcı girdisi yok)" },
  { id: "Q-EMPTY-CATCH", file: "src/components/Preview.tsx", on: "16.12.2026", by: "kurucu", why: "satır, iframe'e gömülen köprü betiği şablon metninin içinde; önizleme sayfasında postMessage hatası bilerek yutulur" },
  { id: "Q-TODO", file: "src/i18n/uiTextAi.ts", on: "16.12.2026", by: "kurucu", why: "arayüz metni (\"TODO notlarını bul\" hızlı komutu), gerçek yapılacak iş değil" },
  { id: "Q-CONSOLE", file: "src/components/SnippetsEditor.tsx", on: "16.12.2026", by: "kurucu", why: "kullanıcıya gösterilen kod parçası örneği (metin), gerçek console.log çağrısı değil" },
  { id: "Q-CONSOLE", file: "src/mockFiles.ts", on: "16.12.2026", by: "kurucu", why: "örnek dosya içeriği (metin), uygulama kodu değil" },
];
const suppressed = [];
const add = (id, sev, cat, file, line, msg) => {
  const v = VERIFIED.find((x) => x.id === id && x.file === file);
  if (v) { if (!suppressed.includes(v)) suppressed.push(v); return; }
  findings.push({ id, sev, cat, file, line, msg });
};

// Satır bazlı kural: regex eşleşen her satır (yorum satırları atlanır)
function rule(files, re, id, sev, cat, msg, { skip, once } = {}) {
  for (const f of files) {
    const lines = text(f).split("\n");
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      if (/^\s*(\/\/|\*|\/\*)/.test(l)) continue;
      if (re.test(l) && !(skip && skip.test(l))) {
        add(id, sev, cat, f, i + 1, msg);
        if (once) break;
      }
    }
  }
}

// ---------- Güvenlik ----------
rule(["electron-main.cjs", "electron/app/agent-window.cjs"], /sandbox:\s*false/, "SEC-SANDBOX", "yüksek", "güvenlik", "BrowserWindow sandbox kapalı (renderer ele geçirilirse etki büyür)");
rule(MAIN, /nodeIntegration:\s*true|contextIsolation:\s*false|webSecurity:\s*false|allowRunningInsecureContent:\s*true/, "SEC-WEBPREFS", "kritik", "güvenlik", "Tehlikeli webPreferences ayarı");
rule(ALL_CODE, /\beval\s*\(|new Function\s*\(/, "SEC-EVAL", "yüksek", "güvenlik", "eval / new Function kullanımı");
rule(SRC, /dangerouslySetInnerHTML|\.innerHTML\s*=|insertAdjacentHTML/, "SEC-HTML", "orta", "güvenlik", "Ham HTML basımı; DOMPurify ile temizlendiğini doğrula", { skip: /DOMPurify|sanitize/i });
// Yerel HTTP sunucusu istek yolundan dosya yolu kuruyorsa (CodeQL js/path-injection): istekten türeyen değişken join/resolve/normalize'a girmemeli;
// yol önceden indekslenmiş tablodan sunulmalı (render-bench `indexDir`, 16.12.2026). Saf yardımcı: scripts/tests/audit.test.cjs.
function srvPathHit(t) {
  if (!/\breq\.url\b/.test(t)) return 0;
  const tainted = new Set(["req.url"]);
  for (const m of t.matchAll(/(?:let|const|var)\s+(\w+)\s*=\s*[^;\n]*(?:req\.url|decodeURIComponent|\.pathname)/g)) tainted.add(m[1]);
  const lines = t.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const m = /\b(?:join|resolve|normalize)\(([^)]*)\)/.exec(lines[i]);
    const args = m ? m[1].replace(/(["'`])(?:\\.|(?!\1).)*\1/g, '""') : ""; // dize sabitleri değişken sayılmaz
    if (m && [...tainted].some((v) => new RegExp("(^|[^\\w.])" + v.replace(".", "\\.") + "([^\\w]|$)").test(args))) return i + 1;
  }
  return 0;
}
for (const f of [...SERVER, ...walk("scripts", /\.(mjs|cjs)$/).filter((f) => !/audit\.test\.cjs$/.test(f))]) {
  const line = srvPathHit(text(f));
  if (line) add("SEC-SRV-PATH", "yüksek", "güvenlik", f, line, "Yerel sunucu istek yolundan dosya yolu kuruyor (path traversal / CodeQL js/path-injection); yolu önceden indekslenmiş tablodan sun");
}
// openExternal: dosyada safeHttpsUrl (electron/security/external-url.cjs) kullanılmıyorsa bildir; kullanılıyorsa adres ayrıştırılıp doğrulanmıştır
for (const f of MAIN) {
  if (f.endsWith('external-url.cjs')) continue;
  const t = text(f);
  if (/shell\.openExternal\(/.test(t) && !/safeHttpsUrl\(/.test(t)) add("SEC-OPENEXT", "orta", "güvenlik", f, t.split("\n").findIndex((l) => /shell\.openExternal\(/.test(l)) + 1, "openExternal: URL safeHttpsUrl ile doğrulanmıyor (yalnız https, kimlik bilgisi yok)");
}
rule(MAIN, /\b(exec|execSync)\s*\(\s*[`'"].*(\$\{|\+)/, "SEC-EXEC", "yüksek", "güvenlik", "Birleştirilmiş dizeyle exec: komut enjeksiyonu riski (execFile + argüman dizisi kullan)");
rule(MAIN, /spawn\([^)]*shell:\s*true/, "SEC-SHELL", "yüksek", "güvenlik", "spawn shell:true: argüman enjeksiyonu riski");
rule(ALL_CODE, /http:\/\/(?!localhost|127\.0\.0\.1|\[::1\]|www\.w3\.org|schemas\.microsoft\.com)/, "SEC-HTTP", "düşük", "güvenlik", "Şifresiz http:// adresi");
rule(ALL_CODE, /rejectUnauthorized:\s*false|NODE_TLS_REJECT_UNAUTHORIZED/, "SEC-TLS", "kritik", "güvenlik", "TLS doğrulaması kapatılmış");
rule(ALL_CODE, /\b(?:sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,})/, "SEC-SECRET", "kritik", "güvenlik", "Kodda gizli anahtar benzeri değer (değer gösterilmez)");
// IPC gönderen doğrulaması tek yerde (ipc-guard: ipcMain.handle/on/once sarılır). Kurulu ve ilk kayıttan önce ise tek tek bildirmeye gerek yok; kurulu değilse her işleyici bildirilir.
const ipcGuarded = /ipc-guard\.cjs'\)\.install\(/.test(text("electron-main.cjs"));
if (!ipcGuarded) rule(MAIN, /ipcMain\.(handle|on)\(['"`][^'"`]+['"`]\s*,\s*(async\s*)?\(\s*\)\s*=>/, "SEC-IPC-NOEVT", "düşük", "güvenlik", "IPC işleyicisi gönderen (event.senderFrame) doğrulamıyor ve ipc-guard kurulu değil");

// CSP
if (existsSync(join(ROOT, "index.html"))) {
  const html = text("index.html");
  if (!/Content-Security-Policy/i.test(html) && !MAIN.some((f) => /Content-Security-Policy/i.test(text(f)))) {
    add("SEC-CSP", "orta", "güvenlik", "index.html", 1, "Content-Security-Policy tanımı yok (index.html ve ana süreçte)");
  }
}
// Açık yüzey: preload'dan sızan genel IPC (invoke(channel) kaçışı)
if (existsSync(join(ROOT, "electron-preload.cjs"))) {
  const lines = text("electron-preload.cjs").split("\n");
  lines.forEach((l, i) => {
    if (/ipcRenderer\.(invoke|send|on)\(\s*(channel|ch|name)\b/.test(l)) add("SEC-PRELOAD-GENERIC", "yüksek", "güvenlik", "electron-preload.cjs", i + 1, "Preload keyfi kanal adı iletiyor (kanal beyaz listesi yok)");
  });
}
// Eylem sabitleme (CI)
for (const wf of walk(".github/workflows", /\.ya?ml$/)) {
  text(wf).split("\n").forEach((l, i) => {
    const m = l.match(/uses:\s*([\w./-]+)@([\w.-]+)/);
    if (m && !/^[0-9a-f]{40}$/.test(m[2]) && !/^(actions|github)\//.test(m[1])) add("SEC-ACTION-PIN", "düşük", "güvenlik", wf, i + 1, `3. parti action sürüm etiketiyle çağrılıyor (SHA'ya sabitle): ${m[1]}`);
  });
}

// ---------- Performans ----------
rule(["electron-main.cjs"], /^(const|let|var)\s.*require\(['"](node-llama-cpp|@node-llama-cpp|yjs|y-websocket|electron-llm)/, "PERF-EAGER-REQ", "orta", "performans", "Ağır modül açılışta yükleniyor (tembel require'a çevir)");
rule(MAIN, /\b(readFileSync|writeFileSync|readdirSync|statSync|execSync|spawnSync|execFileSync)\(/, "PERF-SYNC-FS", "düşük", "performans", "Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar)", { once: false });
rule(SRC, /new\s+RegExp\([^)]*\+/, "PERF-DYN-RE", "düşük", "performans", "Döngüde dinamik RegExp üretimi olabilir");
rule(SRC, /JSON\.parse\(JSON\.stringify\(/, "PERF-DEEPCLONE", "düşük", "performans", "JSON ile derin kopya (structuredClone kullan)");
// localStorage yazımı: yalnız SIK tetiklenen yolda (useEffect, işaretçi/giriş/kaydırma olayı) ve yakında zamanlayıcı/debounce yoksa bildir.
// Tıklamayla tek seferlik açma/kapama yazımı ucuzdur (eşzamanlı ama seyrek); onları saymak gerçek sorunları gömüyordu (14.12.2026).
const HOT_CTX = /useEffect\(|onPointerMove|onMouseMove|onInput|onChange|onScroll|onWheel|addEventListener\(['"](?:pointermove|mousemove|scroll|resize|input)/;
for (const f of SRC) {
  const ls = text(f).split("\n");
  ls.forEach((l, i) => {
    if (!/localStorage\.setItem\(/.test(l) || /^\s*(\/\/|\*)/.test(l)) return;
    const near = ls.slice(Math.max(0, i - 8), i + 1).join("\n");
    if (HOT_CTX.test(near) && !/debounce|setTimeout|requestAnimationFrame/.test(near)) add("PERF-LS-WRITE", "düşük", "performans", f, i + 1, "localStorage yazımı sık tetiklenen yolda (effect/işaretçi/giriş): debounce et");
  });
}

// Temizlenmeyen dinleyiciler: dosya bazında addEventListener sayısı > removeEventListener
for (const f of SRC.filter((x) => x.endsWith(".tsx"))) {
  const t = text(f);
  const a = (t.match(/addEventListener\(/g) || []).length;
  const r = (t.match(/removeEventListener\(/g) || []).length;
  if (a > r) add("PERF-LISTENER-LEAK", "orta", "performans", f, 1, `addEventListener (${a}) > removeEventListener (${r}): temizlenmeyen dinleyici olabilir`);
  const si = (t.match(/setInterval\(/g) || []).length;
  const ci = (t.match(/clearInterval\(/g) || []).length;
  if (si > ci) add("PERF-INTERVAL-LEAK", "orta", "performans", f, 1, `setInterval (${si}) > clearInterval (${ci})`);
}

// Büyük dosyalar (tek bileşen şişmesi → gereksiz yeniden render)
const sizes = ALL_CODE.map((f) => ({ f, n: text(f).split("\n").length })).sort((a, b) => b.n - a.n);
for (const { f, n } of sizes.filter((s) => s.n >= 1200)) add("PERF-BIGFILE", "orta", "performans", f, 1, `${n} satır: bölünmeli / memo ile ayrıştırılmalı`);

// Paket boyutu (dist varsa)
const distAssets = existsSync(join(ROOT, "dist/assets")) ? readdirSync(join(ROOT, "dist/assets")).filter((f) => f.endsWith(".js")).map((f) => ({ f, kb: Math.round(statSync(join(ROOT, "dist/assets", f)).size / 1024) })).sort((a, b) => b.kb - a.kb) : [];
const initialKb = distAssets.reduce((s, a) => s + a.kb, 0);
for (const a of distAssets.filter((x) => x.kb > 1500)) add("PERF-CHUNK", "orta", "performans", `dist/assets/${a.f}`, 1, `${a.kb} KB: kod bölme ile küçült`);

// ---------- Kalite ----------
rule(ALL_CODE, /catch\s*(\([^)]*\))?\s*\{\s*\}/, "Q-EMPTY-CATCH", "düşük", "kalite", "Boş catch: hata yutuluyor");
rule(ALL_CODE, /\b(TODO|FIXME|HACK|XXX)\b/, "Q-TODO", "düşük", "kalite", "Açık TODO/FIXME");
rule(SRC, /:\s*any\b|as any\b/, "Q-ANY", "düşük", "kalite", "`any` kullanımı (strict tip güvenliği)");
rule(SRC, /\bconsole\.(log|debug)\(/, "Q-CONSOLE", "düşük", "kalite", "Kalan console.log");
rule(SRC, /\btransition[^;]*\b\d{2,4}ms|animation[^;]*\b\d{2,4}ms/, "Q-HARDMS", "düşük", "kalite", "Sabit ms (CLAUDE.md kural 9: motion jetonları kullan)");

// i18n: görünür sabit metin kuşkusu (JSX içinde düz Türkçe/İngilizce kelime)
// skip: `=>` TypeScript tip satırlarını (`=> Promise<void>`), "Prettier" marka adını eler (16.12.2026: 8 yanlış alarm); `{` içeren JSX satırları zaten atlanır.
rule(SRC.filter((f) => f.endsWith(".tsx")), />\s*[A-ZÇĞİÖŞÜ][a-zçğıöşü]{3,}(\s+[a-zçğıöşü]+){0,4}\s*</, "Q-I18N-HARD", "orta", "kalite", "JSX içinde sabit metin olabilir (8 dil kuralı)", { skip: /t\(|\{|=>|>Prettier</ });

// Erişilebilirlik: etiketsiz simge düğmesi
rule(SRC.filter((f) => f.endsWith(".tsx")), /<button(?![^>]*(aria-label|title))[^>]*>\s*<(svg|Icon|[A-Z]\w*Icon)/, "Q-A11Y-BTN", "orta", "kalite", "Etiketsiz simge düğmesi (aria-label/title yok)");

// ---------- Sıralama ve özet ----------
const SEV = { kritik: 0, yüksek: 1, orta: 2, düşük: 3 };
findings.sort((a, b) => SEV[a.sev] - SEV[b.sev] || a.id.localeCompare(b.id) || a.file.localeCompare(b.file) || a.line - b.line);

// Aynı kuralın aynı dosyadaki çok sayıdaki satırı tek satıra katlanır (rapor okunur kalsın)
const groups = new Map();
for (const f of findings) {
  const k = `${f.id}|${f.file}`;
  const g = groups.get(k) || { ...f, lines: [], count: 0 };
  g.lines.push(f.line); g.count++;
  groups.set(k, g);
}
const grouped = [...groups.values()];
const fp = (g) => `${g.id}|${g.file}`; // parmak izi: satır kaymasından etkilenmez

const prev = existsSync(join(ROOT, BASE)) ? JSON.parse(read(BASE)) : null;
const prevMap = new Map((prev?.items || []).map((i) => [i.k, i.n]));
const cur = grouped.map((g) => ({ k: fp(g), n: g.count, sev: g.sev }));
const curMap = new Map(cur.map((i) => [i.k, i.n]));
const added = grouped.filter((g) => !prevMap.has(fp(g)) || g.count > prevMap.get(fp(g)));
const resolved = [...prevMap.keys()].filter((k) => !curMap.has(k));

const tally = (cat) => Object.fromEntries(["kritik", "yüksek", "orta", "düşük"].map((s) => [s, findings.filter((f) => f.cat === cat && f.sev === s).length]));
const T = { güvenlik: tally("güvenlik"), performans: tally("performans"), kalite: tally("kalite") };

if (check) {
  const bad = added.filter((g) => g.sev === "kritik" || g.sev === "yüksek");
  if (prev && bad.length) {
    console.log(`::error::Denetim: temel çizgiye göre ${bad.length} YENİ yüksek/kritik bulgu`);
    for (const g of bad) console.log(`  [${g.sev}] ${g.id} ${g.file}:${g.lines[0]} — ${g.msg}`);
    process.exit(1);
  }
  if (!quiet) console.log(`Denetim ✓ (yeni yüksek/kritik yok; kritik ${findings.filter((f) => f.sev === "kritik").length})`);
  process.exit(0);
}

const date = new Date().toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric" });
const row = (g) => `| ${g.sev} | ${g.id} | \`${g.file}:${g.lines.slice(0, 3).join(",")}${g.count > 3 ? `…(+${g.count - 3})` : ""}\` | ${g.msg}${g.count > 1 ? ` (${g.count}×)` : ""} |`;
const section = (title, cat) => {
  const rows = grouped.filter((g) => g.cat === cat);
  return `## ${title}\n| Önem | Kural | Konum | Sorun |\n|---|---|---|---|\n${rows.length ? rows.map(row).join("\n") : "| — | — | — | Bulgu yok |"}\n`;
};
const cnt = (cat) => { const t = T[cat]; return `kritik ${t.kritik} · yüksek ${t.yüksek} · orta ${t.orta} · düşük ${t.düşük}`; };

const vh = health();
// Kabul listeleri (VERIFIED + ipc-reviewed.json) 180 günde bir yeniden incelenir: eski kayıt sessizce kalıcılaşmasın
let ipcReviewedOn = ""; try { ipcReviewedOn = JSON.parse(readFileSync(join(ROOT, "scripts", "ipc-reviewed.json"), "utf8"))._inceleme ?? ""; } catch { /* dosya yok */ }
const accBy = VERIFIED.reduce((m, v) => (m[v.by] = (m[v.by] || 0) + 1, m), {}); // inceleyen: "agent" (oturum incelemesi) ya da "kurucu" (kurucu onayı)
const accDue = dueForReview([...VERIFIED.map((v) => ({ label: `${v.id} ${v.file}`, on: v.on })), { label: "scripts/ipc-reviewed.json", on: ipcReviewedOn }]);
// Aksiyon adları wiki sayfalarıyla çakışabilir (ai-assistant ↔ AI-Assistant): yol nitelikli bağlantı
const kbList = (rows) => rows.map((r) => { const n = r.f.split("/").pop().replace(/\.md$/, ""); return `[[${r.f.replace(/^docs\/brain\//, "").replace(/\.md$/, "")}|${n}]] ${r.kb} KB`; }).join(", ");
const vs = healthScore(vh);
const dh = dirHygiene();
const lt = linkTriangle();
const gb = graphBudget();
const vd = verifyDue();
const sc = checkSchema();
const cb = contextBudget();
const nd = numberDrift();
const sf = styleFindings();
// Kasa ölçümü (KASA-YOL-HARITASI O5): sayılar koddan sayılır, notlara elle yazılmaz; önce/sonra karşılaştırması için
const cntFiles = (dir, re) => { try { return readdirSync(join(ROOT, dir)).filter((f) => re.test(f)).length; } catch { return 0; } };
let colorGroups = 0; try { colorGroups = (JSON.parse(readFileSync(join(ROOT, ".obsidian", "graph.json"), "utf8")).colorGroups || []).length; } catch { /* graph.json yok */ }
const measure = { actions: cntFiles("docs/brain/actions", /\.md$/), details: cntFiles("docs/brain/details", /\.md$/), canvas: cntFiles("docs/brain", /\.canvas$/), bases: cntFiles("docs/brain/bases", /\.base$/), tests: cntFiles("scripts/tests", /\.test\.cjs$/), colorGroups };
const vaultHealth = [
  `- **Kasa sağlık skoru: ${vs.score}/100**${vs.parts.length ? ` (ceza: ${vs.parts.map(([k, p]) => `${k} −${p}`).join(", ")})` : " (ceza yok)"}`,
  `- Kabul listesi inceleyeni: ${Object.entries(accBy).map(([k, c]) => `${k} ${c}`).join(", ")}${accBy.agent ? " (agent incelemesi kurucu onayı yerine geçmez; kurucu gözden geçirince kayda `by: \"kurucu\"` yaz)" : ""}`,
  `- Bölme zamanı (aksiyon/ayrıntı ≥ ${HEALTH.splitKb} KB): ${vh.split.length ? kbList(vh.split) + " → konu bölümlerini \`docs/brain/details/\` ayrıntı notuna taşı" : "yok"}`,
  `- Yaklaşan (≥ ${HEALTH.warnKb} KB): ${vh.near.length ? kbList(vh.near) : "yok"}`,
  `- Diğer büyük notlar: ${vh.big.length ? vh.big.map((r) => `\`${r.f}\` ${r.kb} KB`).join(", ") : "yok"}`,
  `- Kod notun önüne geçti (izlenen kod, aksiyon notundan >${HEALTH.driftDays} gün sonra değişti; ön yazı \`watches\`): ${vh.drift.length ? vh.drift.slice(0, 8).map((d) => `[[actions/${d.action}|${d.action}]] (${d.days} gün; \`${d.file}\` ${d.code}, not ${d.doc})`).join(", ") + (vh.drift.length > 8 ? ` …(+${vh.drift.length - 8})` : "") : "yok"}`,
  `- Wiki TR↔EN kayması (çiftin biri >${HEALTH.wikiDriftDays} gün geride): ${vh.wiki.length ? vh.wiki.map((w) => `\`${w.behind}\` geride (${w.days} gün; çift ${w.tr} / ${w.en})`).join(", ") : "yok"}`,
  `- Az bağlı notlar (toplam bağ ≤ 4, üretilen ve toplu dizinler hariç; ${vh.links.weakTotal} not): ${vh.links.weak.length ? vh.links.weak.map((x) => `\`${x.f}\` (${x.n})`).join(", ") : "yok"}`,
  `- Komşusu olmayan aksiyon (ortak kod/test yok; sorun değil, bilgi): ${vh.links.lonely.length ? vh.links.lonely.join(", ") : "yok"}${(vh.links.reasoned || []).length ? ` · gerekçeli ayrık: ${vh.links.reasoned.length}` : ""}`,
  `- Kasa ölçümü: ${measure.actions} aksiyon, ${measure.details} ayrıntı, ${measure.canvas} tuval, ${measure.bases} Base dosyası, ${measure.colorGroups} grafik renk grubu, ${measure.tests} test dosyası`,
  `- Doğrulama tarihi (>180 gün, \`verified\` ya da eski işaretle; "içerik hâlâ doğru mu?"): ${vd.length ? vd.slice(0, 8).map((x) => `\`${x.f.split("/").pop().replace(/\.md$/, "")}\` (${x.d})`).join(", ") : "yok"}`,
  `- Bağlam bütçesi (bilgi): sabit okuma ${cb.baseKb} KB (BRAIN + ONBOARDING), ortanca aksiyon ${cb.medianKb} KB, tipik işe başlangıç ≈ ${cb.medianTokens} jeton; en büyükler: ${cb.biggest.join(", ")}`,
  `- Tutarsız sayı (canlı belgelerde "N aksiyon/tuval/iş akışı" ≠ gerçek): ${nd.length ? nd.slice(0, 6).map((x) => `\`${x.f}\` "${x.says}" (gerçek ${x.actual})`).join(", ") : "yok"}`,
  `- Yazım denetimi (el yazısı notlar): ISO tarih ${sf.iso.length}, e-posta ${sf.mail.length}, anahtar kalıbı ${sf.secret.length}${sf.iso.length ? ` (${sf.iso.slice(0, 3).map((x) => `${x.f.split("/").pop()} ${x.v}`).join(", ")})` : ""}`,
  `- Ön yazı şeması: ${sc.checked} not, ${sc.withStatus} notta \`status\`, ${sc.errors.length} hata`,
  `- Grafik bütçesi: ${gb.notes}/${GRAPH_BUDGET.notes} not; en çok bağlı 10 notun kenar payı %${gb.hubShare} (uyarı eşiği %${GRAPH_BUDGET.hubShare}); en büyük merkezler: ${gb.hubs.join(", ")}${gb.notes >= GRAPH_BUDGET.notes || gb.hubShare >= GRAPH_BUDGET.hubShare ? " → grafikte arşiv klasörlerini (decisions, eski details) süz" : ""}`,
  `- Bağlantı üçgeni (aksiyon → ayrıntı → test → karar; bilgi): kararda anılmayan ${lt.noDecision.length}/${lt.total}${lt.noDecision.length ? ` (${lt.noDecision.slice(0, 8).join(", ")}${lt.noDecision.length > 8 ? ", …" : ""})` : ""}, ayrıntısı olmayan ${lt.noDetail.length}/${lt.total}, testsiz ${lt.noTest.length}/${lt.total}`,
  `- Dizin hijyeni (hiçbir notun bağlamadığı tuval/Base/ek: ${dh.orphans.length ? dh.orphans.map((f) => `\`${f}\``).join(", ") : "yok"}; yalnız .gitkeep taşıyan klasör: ${dh.keepOnly.length ? dh.keepOnly.map((f) => `\`${f}\``).join(", ") : "yok"})`,
  `- Kural→test bağı (\`enforcedBy\`): ${vh.enforce.covered}/${vh.enforce.actions} aksiyonda tanımlı${vh.enforce.uncovered.length ? `; testsiz: ${vh.enforce.uncovered.slice(0, 12).join(", ")}${vh.enforce.uncovered.length > 12 ? ` …(+${vh.enforce.uncovered.length - 12})` : ""}` : ""}; hiçbir aksiyonda anılmayan test: ${vh.enforce.orphanTests.length}/${vh.enforce.tests}`,
  `- ${HEALTH.staleDays} günden uzun süredir dokunulmayan aksiyon/ayrıntı/wiki sayfası: ${vh.stale.length ? vh.stale.slice(0, 12).map((x) => `\`${x.f.split("/").pop().replace(/\.md$/, "")}\` (${x.d})`).join(", ") + (vh.stale.length > 12 ? ` …(+${vh.stale.length - 12})` : "") : "yok"} (kod değiştiyse içerik güncel mi bak)`,
  `- Kabul listesi yeniden inceleme (>${ACCEPT_REVIEW_DAYS} gün): ${accDue.length ? accDue.slice(0, 8).map((x) => `\`${x.label}\` (${x.on || "tarihsiz"})`).join(", ") : "yok"}`,
  "",
].join("\n");

const md = `<!-- Bu dosya scripts/audit-scan.mjs tarafından otomatik üretilir; elle düzenleme. -->
# Denetim raporu (otomatik)

Son tarama: ${date} · Kaynak: \`npm run audit\` (her Claude turunda ve CI'da haftalık/her push'ta) · Derin/elle bulgular: [[BACKLOG]] · Kural: [[actions/audit|audit]]

## Özet
| Alan | Bulgu |
|---|---|
| Güvenlik | ${cnt("güvenlik")} |
| Performans | ${cnt("performans")} |
| Kalite | ${cnt("kalite")} |

Bu sezgisel taramadır (regex); yanlış pozitif olabilir. Gerçek açıklar ve ayrıntılı bulgular [[BACKLOG]] içinde doğrulanmış olarak tutulur. Bağımlılık açıkları \`npm audit\` ve CodeQL/gitleaks ile ayrıca taranır ([[ci-cd]]).

## Önceki taramaya göre
- Yeni/artan: ${added.length ? added.map((g) => `\`${g.id}\` ${g.file}`).slice(0, 15).join(", ") : "yok"}
- Giderilen: ${resolved.length ? resolved.map((k) => `\`${k.split("|").join(" ")}\``).slice(0, 15).join(", ") : "yok"}

${section("Güvenlik", "güvenlik")}
${section("Performans", "performans")}
${section("Kalite ve arayüz", "kalite")}
${suppressed.length ? `## Doğrulanmış yanlış pozitifler (elle incelendi, sayıma girmez)\n${suppressed.map((v) => `- \`${v.id}\` \`${v.file}\` (${v.on}): ${v.why}`).join("\n")}\n\n` : ""}## Kasa sağlığı (Obsidian notları)
${vaultHealth}
## Ölçümler
- En büyük kaynak dosyalar: ${sizes.slice(0, 6).map((s) => `\`${s.f}\` ${s.n}`).join(", ")}
- Üretim paketi (dist varsa): ${distAssets.length ? `toplam JS ${initialKb} KB; en büyük: ${distAssets.slice(0, 4).map((a) => `${a.f} ${a.kb} KB`).join(", ")}` : "dist yok (\`npm run build\` sonrası dolar)"}
`;

writeFileSync(join(ROOT, OUT), md);
writeFileSync(join(ROOT, BASE), JSON.stringify({ date, items: cur }, null, 1) + "\n");
if (!quiet) console.log(`AUDIT.md güncellendi — güvenlik: ${cnt("güvenlik")} | performans: ${cnt("performans")} | kalite: ${cnt("kalite")}`);
