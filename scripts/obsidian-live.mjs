#!/usr/bin/env node
// Gerçek Obsidian ile tuval doğrulaması (yerel; CI'da koşmaz). Kasanın GEÇİCİ kopyasını ayrı profille ikinci bir Obsidian'da açar,
// her .canvas'ı çizdirir, kutulardaki gerçek içerik yüksekliğini ölçer (kırpılma / fazla boşluk) ve ekran görüntüsü alır.
// Senin açık Obsidian'ına, kasana ve ayarlarına dokunmaz; yalnız kendi başlattığı süreci kapatır. Ağ ve yapay zekâ yok.
// Kullanım: node scripts/obsidian-live.mjs [--out <klasör> | --surum] [--keep] [--tol <px>]    (npm run obsidian:live)
// Çıkış 1: kırpılan kutu var. Obsidian bulunamazsa 0 ile atlar (yerel araç). Kural: docs/brain/actions/obsidian.md
import { execFileSync, spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import WebSocket from "ws";

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
// C8: `--surum` ekran görüntülerini depo içindeki yerel arşive (.kasa-ekran/v<sürüm>/, .gitignore'da) yazar; repoya girmez, sürüm başına tazelenir
const ROOT_DIR = join(dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const VERSION = (() => { try { return JSON.parse(readFileSync(join(ROOT_DIR, "package.json"), "utf8")).version; } catch { return "yerel"; } })();
const OUT = process.argv.includes("--surum") ? join(ROOT_DIR, ".kasa-ekran", `v${VERSION}`) : arg("--out", join(tmpdir(), "nova-obsidian-live"));
const TOL = Number(arg("--tol", "6"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findObsidian() {
  const c = [process.env.OBSIDIAN_PATH, "C:/Program Files/Obsidian/Obsidian.exe", join(process.env.LOCALAPPDATA || "", "Programs/Obsidian/Obsidian.exe"), "/Applications/Obsidian.app/Contents/MacOS/Obsidian", "/usr/bin/obsidian", "/opt/Obsidian/obsidian"];
  return c.find((p) => p && existsSync(p));
}
const exe = findObsidian();
if (!exe) { console.log("Obsidian bulunamadı (OBSIDIAN_PATH ile yol ver); gerçek çizim denetimi atlandı."); process.exit(0); }

const work = mkdtempSync(join(tmpdir(), "nova-obs-"));
const vault = join(work, "vault");
const profile = join(work, "profile");
mkdirSync(vault, { recursive: true }); mkdirSync(profile, { recursive: true }); mkdirSync(OUT, { recursive: true });
// Yalnız izlenen not/tuval/base/ayar dosyaları kopyalanır (gizli dosya, node_modules, .git yok)
const tracked = execFileSync("git", ["-c", "core.quotepath=off", "ls-files", "-z", "-co", "--exclude-standard", "--", "*.md", "*.canvas", "*.base", ".obsidian"], { encoding: "utf8", maxBuffer: 1 << 28 }).split("\0").filter(Boolean);
for (const f of tracked) { if (!existsSync(f) || f === ".obsidian/workspace.json") continue; mkdirSync(dirname(join(vault, f)), { recursive: true }); cpSync(f, join(vault, f)); }
// Çok görünümlü Base'ler (Kasa.base): görünüm başına tek görünümlü GEÇİCİ kopya (yalnız ölçüm kasasında) yazılır; her görünüm ayrı açılıp sınanır
const viewBases = [];
for (const f of tracked) {
  if (!f.endsWith(".base") || !existsSync(f)) continue;
  const txt = readFileSync(f, "utf8").replace(/\r\n/g, "\n");
  const at = txt.indexOf("\nviews:\n");
  if (at < 0) continue;
  const head = txt.slice(0, at + "\nviews:\n".length);
  const views = txt.slice(at + "\nviews:\n".length).split(/\n(?=  - type:)/).map((v) => v.replace(/\s+$/, "") + "\n");
  if (views.length < 2) continue; // tek görünümlü: kendisi açılır
  views.forEach((v, i) => { const g = f.replace(/\.base$/, `__gorunum-${i + 1}.base`); writeFileSync(join(vault, g), head + (i ? "  " + v.trimStart() : v)); viewBases.push(g); });
}
writeFileSync(join(profile, "obsidian.json"), JSON.stringify({ vaults: { novalive0000001: { path: vault, ts: Date.now(), open: true } } }));

const port = 9300 + Math.floor(Math.random() * 500);
// Ölçüm penceresi başka pencerenin altında/arka planda kalsa da çizilmeye devam etmeli: Chromium örtülü pencereyi çizmeyi durdurur (kutu yüksekliği 0, ekran görüntüsü donar; 22.12.2026'da tekrarlayan "kırpılır h:0" nedeni)
const RENDER_FLAGS = ["--disable-backgrounding-occluded-windows", "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "--disable-features=CalculateNativeWinOcclusion"];
const child = spawn(exe, [`--user-data-dir=${profile}`, `--remote-debugging-port=${port}`, ...RENDER_FLAGS], { stdio: "ignore", detached: false });
const cleanup = () => { try { child.kill(); } catch { /* kapanmış */ } if (process.platform === "win32" && child.pid) { try { execFileSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" }); } catch { /* yok */ } } try { rmSync(work, { recursive: true, force: true }); } catch { /* kilit */ } };
process.on("exit", cleanup);

let page;
for (let i = 0; i < 60 && !page; i++) {
  try { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); page = l.find((t) => t.type === "page" && /index\.html/.test(t.url)); } catch { /* henüz açılmadı */ }
  if (!page) await sleep(1000);
}
if (!page) { console.error("HATA: kasa penceresi açılmadı"); process.exit(2); }
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.on("open", r));
let seq = 0; const pend = new Map();
ws.on("message", (m) => { const d = JSON.parse(m); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++seq; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression) => { const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300)); return r.result.result.value; };
const call = async (fn, ...args) => {
  const win = await send("Runtime.evaluate", { expression: "window" });
  const r = await send("Runtime.callFunctionOn", { objectId: win.result.result.objectId, functionDeclaration: fn, arguments: args.map((value) => ({ value })), awaitPromise: true, returnByValue: true });
  if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300));
  return r.result.result.value;
};
for (let i = 0; i < 60; i++) { if (await ev("!!(window.app && app.vault && app.vault.getFiles().length > 10)")) break; await sleep(1000); }
for (let i = 0; i < 60; i++) { if (await ev("!!(app.workspace.layoutReady && app.workspace.rootSplit && app.workspace.getLeavesOfType('empty').length + app.workspace.getLeavesOfType('markdown').length + app.workspace.getLeavesOfType('file-explorer').length > 0)")) break; await sleep(1000); }
await sleep(1500);
await send("Emulation.setDeviceMetricsOverride", { width: 1600, height: 1000, deviceScaleFactor: 1, mobile: false });

const canvases = tracked.filter((f) => f.endsWith(".canvas") && existsSync(f));
let clipped = 0; const report = [];
for (const f of canvases) {
  // Dosya yolu koda GÖMÜLMEZ (CodeQL js/bad-code-sanitization): sabit işlev + argüman olarak geçer
  await call("async function (f) { window.__l = app.workspace.getLeaf(true); await window.__l.openFile(app.vault.getAbstractFileByPath(f)); app.workspace.setActiveLeaf(window.__l, { focus: true }); }", f);
  await sleep(2500);
  await ev("(()=>{const c=window.__l.view.canvas; if(c&&c.zoomToFit)c.zoomToFit();})()"); await sleep(1200);
  // Gerçek ölçüm: kutunun içindeki son çocuğun alt kenarı, kutu yüksekliğine göre (tuval ölçeği hesaba katılır). İçerik = ilk çocuğun üstünden son çocuğun altına.
  const measureJs = `(()=>{const cv=window.__l.view.canvas;return [...cv.nodes.entries()].filter(([id,nd])=>nd.getData().type==='text').map(([id,nd])=>{const n=nd.nodeEl;const box=n.getBoundingClientRect();const w=document.createTreeWalker(n.querySelector('.canvas-node-content')||n,NodeFilter.SHOW_TEXT);let bottom=box.top,t;while((t=w.nextNode())){if(!t.textContent.trim())continue;const r=document.createRange();r.selectNodeContents(t);for(const q of r.getClientRects())if(q.height>0)bottom=Math.max(bottom,q.bottom);}const sc=n.offsetHeight?box.height/n.offsetHeight:1;return {id,h:n.offsetHeight,used:Math.round((bottom-box.top)/sc)+14,text:id}})})()`;
  // Kutular çizilene (yükseklik > 0) dek sınırlı süre yeniden ölç: yavaş makinede ilk ölçüm çizimden önce kalabiliyordu (h:0 → sahte "kırpılır")
  let rows = [];
  const drawn = () => rows.length > 0 && rows.every((r) => r.h > 0);
  for (let k = 0; k < 10 && !drawn(); k++) { rows = await ev(measureJs); if (!drawn()) await sleep(1000); }
  if (!drawn()) { // hâlâ çizilmediyse (arka plan sekmesi çizimi durdurmuş olabilir): tuvali bir kez yeniden açıp odakla, tekrar ölç
    console.log(`not     ${f}: çizilmedi, yeniden açılıyor`);
    await call("async function (f) { window.__l = app.workspace.getLeaf(true); await window.__l.openFile(app.vault.getAbstractFileByPath(f)); app.workspace.setActiveLeaf(window.__l, { focus: true }); }", f);
    await sleep(3000); await ev("(()=>{const c=window.__l.view.canvas; if(c&&c.zoomToFit)c.zoomToFit();})()"); await sleep(1500);
    for (let k = 0; k < 10 && !drawn(); k++) { rows = await ev(measureJs); if (!drawn()) await sleep(1000); }
  }
  const want = JSON.parse(readFileSync(f, "utf8")).nodes.filter((n) => n.type === "text").length;
  if (rows.length !== want) { console.error(`HATA: ${f}: ${want} metin kutusu beklenirken ${rows.length} ölçüldü (Obsidian arayüzü değişmiş olabilir)`); process.exit(2); }

  const bad = rows.filter((r) => r.used > r.h + TOL);
  clipped += bad.length;
  const slack = rows.map((r) => r.h - r.used).filter((s) => s > 0);
  report.push({ canvas: f, nodes: rows.length, clipped: bad.length, avgSlack: slack.length ? Math.round(slack.reduce((a, b) => a + b, 0) / slack.length) : 0, rows });
  const shot = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(OUT, `${f.split("/").pop()}.png`), Buffer.from(shot.result.data, "base64"));
  console.log(`${bad.length ? "KIRPILIR" : "tamam   "} ${f}: ${rows.length} kutu, kırpılan ${bad.length}, ortalama boşluk ${report.at(-1).avgSlack}px${bad.length ? " → " + bad.map((r) => `"${r.text.trim()}" ${r.used}>${r.h}`).join("; ") : ""}`);
}
// Bases: her .base dosyası açılır; tablo satır çizmeli ve hata göstermemeli (satır çizimi ve görünür hata gerçek Obsidian'da sınanır; formül sonucu sınanmaz)
const bases = [...tracked.filter((f) => f.endsWith(".base") && existsSync(f)), ...viewBases];
let baseBad = 0;
for (const f of bases) {
  await call("async function (f) { window.__b = app.workspace.getLeaf(true); await window.__b.openFile(app.vault.getAbstractFileByPath(f)); app.workspace.setActiveLeaf(window.__b, { focus: true }); }", f);
  await sleep(2500);
  const r = await ev(`(()=>{const c=window.__b.view.containerEl;const rows=c.querySelectorAll('.bases-tr, tr.bases-tr, .bases-table-row, tbody tr, [class*="bases-cards"][class*="item"], [class*="bases-cards"][class*="card"]').length;const eEl=[...c.querySelectorAll('.bases-error, .mod-error, .bases-view-error')];const err=eEl.filter((e)=>e.innerText.trim()&&e.offsetParent!==null).length;return {rows,err,eInfo:eEl.map((e)=>e.className+'|'+e.innerText.slice(0,60)).join(' ; '),text:(c.querySelector('.bases-table-container, .bases-view')||c).innerText.slice(0,160)}})()`);
  // Ölçülen: tablo en az 1 satır çizer ve görünür hata kutusu yok. ÖLÇÜLMEZ: formül sonuçları (bozuk formül de aynı çıktıyı verdi, 21.12.2026 denendi); bu yüzden kasada formüllü Base yok.
  const bad = r.err > 0 || r.rows < 1;
  if (bad) baseBad++;
  console.log(`${bad ? "BOZUK   " : "tamam   "} ${f}: ${r.rows} satır${r.err ? `, ${r.err} hata [${r.eInfo}]` : ""}`);
}
// Pano: PANO.md açılır; gömülü Bases tabloları satır çizmeli ve görünür hata göstermemeli
let panoBad = 0;
if (existsSync("docs/brain/PANO.md")) {
  await call("async function (f) { window.__p = app.workspace.getLeaf(true); await window.__p.openFile(app.vault.getAbstractFileByPath(f)); app.workspace.setActiveLeaf(window.__p, { focus: true }); }", "docs/brain/PANO.md");
  const want = (readFileSync("docs/brain/PANO.md", "utf8").match(/^!\[\[[^\]]+\.base\]\]/gm) || []).length;
  // Obsidian ekran dışındaki gömmeleri tembel çizer: sayfa adım adım kaydırılır, her gömme (src) satır çizdiği anda bir kez sayılır
  const seen = new Map(); let err = 0;
  const probe = `(()=>{const c=window.__p.view.containerEl;const sc=[...c.querySelectorAll('.cm-scroller, .markdown-preview-view')].find((e)=>e.scrollHeight>e.clientHeight+10)||null;const em=[...c.querySelectorAll('.internal-embed')].filter((e)=>/\\.base/i.test(e.getAttribute('src')||'')).map((e)=>({src:e.getAttribute('src'),rows:e.querySelectorAll('.bases-tr, tr.bases-tr, tbody tr, [class*="bases-cards"][class*="item"]').length}));const err=[...c.querySelectorAll('.bases-error, .mod-error, .bases-view-error')].filter((e)=>e.innerText.trim()&&e.offsetParent!==null).length;return {em,err,top:sc?sc.scrollTop:0,max:sc?sc.scrollHeight-sc.clientHeight:0};})()`;
  for (let k = 0; k < 40; k++) {
    await sleep(900);
    const r = await ev(probe);
    for (const e of r.em) if (e.rows > 0) seen.set(e.src, e.rows); else if (!seen.has(e.src)) seen.set(e.src, 0);
    err = Math.max(err, r.err);
    if ([...seen.values()].filter((n) => n > 0).length >= want) break;
    await ev(`(()=>{const c=window.__p.view.containerEl;const sc=[...c.querySelectorAll('.cm-scroller, .markdown-preview-view')].find((e)=>e.scrollHeight>e.clientHeight+10);if(sc){sc.scrollTop=sc.scrollTop+Math.max(200,sc.clientHeight*0.6)>=sc.scrollHeight-sc.clientHeight?0:sc.scrollTop+Math.max(200,sc.clientHeight*0.6);}})()`);
  }
  const pr = { embeds: seen.size, rows: [...seen.values()].filter((n) => n > 0).length, err };
  // Tüm gömmeler satır çizmeli (22.12.2026: yük altında 3/9 çıkıyordu; koşu sırasında başka iş çalıştırma).
  const bad = pr.rows < want || pr.err > 0;
  if (bad) panoBad++;
  const shot = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(OUT, "PANO.md.png"), Buffer.from(shot.result.data, "base64"));
  console.log(`${bad ? "BOZUK   " : "tamam   "} docs/brain/PANO.md: ${pr.rows}/${want} gömülü Base satır çizdi${pr.err ? `, ${pr.err} hata` : ""}`);
}
writeFileSync(join(OUT, "rapor.json"), JSON.stringify(report, null, 1));
console.log(`Görüntüler ve rapor: ${OUT}`);
ws.close();
process.exit(clipped || baseBad || panoBad ? 1 : 0);
