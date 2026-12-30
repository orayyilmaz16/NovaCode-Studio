#!/usr/bin/env node
// Renderer ölçümü: üretim derlemesini (minify kapalı: bileşen adları korunur) statik sunar, headless Chrome/Edge'i CDP ile sürer,
// React DevTools kancasıyla render sayar. Kural: docs/brain/actions/performance.md → "Renderer ölçümü".
//   node scripts/render-bench.mjs [--check] [--write-baseline] [--no-build] [--browser <yol>] [--json]
//   npm run perf:render [-- --check]
// Senaryolar (yalnız web sürümü; electron yok): load (açılış), idle (3 sn etkileşimsiz), sidebar (Ctrl+B ×10), palette (Ctrl+Shift+P/Esc ×5),
// mouse (150 fare hareketi), resize (10 yeniden boyutlama), drag (40 ara boyutlu sürükleme), typing (Ctrl+N ile yeni dosya, 40 tuş vuruşu; editör açılamazsa atlanır).
// Metrikler: commit sayısı ve bileşen çizimi (PerformedWork); ayrıca açılışta inen JS/CSS (ham bayt, sıkıştırmasız) ve parça listesi.
// Yöntem notu: bir fiber, önceki commit'teki ağaçta YOKSA bu commit'te yeniden kurulmuş sayılır (bayrağı eski kalan fiber'lar çift sayılmaz).
// Çizim sayıları tahmindir (bayrak tabanlı); amaç mutlak değer değil, taban (scripts/render-baseline.json) karşısında GERİLEMEYİ yakalamaktır.
// KVKK: yalnız sayılar; yerel geçici klasör ve yerel sunucu (127.0.0.1); dış servise veri gitmez, kullanıcı verisi okunmaz.
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BASE_FILE = join(ROOT, "scripts", "render-baseline.json");
/** Ölçüm ile tabanı (main'deki son ölçüm) karşılaştıran Markdown tablo: yalnız değişen ya da tavana %80'den fazla yaklaşan satırlar (saf, testli). */
export function diffTable(flat, measured, ceiling) {
  const rows = [];
  for (const [k, v] of Object.entries(flat)) {
    const base = measured[k], cap = ceiling[k];
    const delta = base == null ? null : v - base;
    const near = cap != null && cap > 0 && v / cap >= 0.8;
    if (delta === 0 && !near) continue;
    const d = delta == null ? "yeni" : `${delta > 0 ? "+" : ""}${delta}`;
    rows.push(`| ${k} | ${base ?? "—"} | ${v} | ${d} | ${cap ?? "—"}${near ? " ⚠" : ""} |`);
  }
  if (!rows.length) return "<!-- nova-render-bench -->\n### Renderer çizim sayımı\n\nTabana göre değişiklik yok.\n";
  return ["<!-- nova-render-bench -->", "### Renderer çizim sayımı (tabana göre fark)", "", "| metrik | taban | bu PR | fark | tavan |", "|---|---|---|---|---|", ...rows, "", "_Tavan aşılırsa kapı kırılır; ⚠ = tavanın %80'inden fazlası._", ""].join("\n");
}

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : ""; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- saf yardımcılar (testli: scripts/tests/render-bench.test.cjs) ----------
/** Tavan: ölçümün 1,5 katı + 10 (küçük sayılarda gürültü payı). Yalnız `*_renders`/`*_commits` ve `startup_js_kb`. */
export const ceilingOf = (v, k) => (k === "startup_js_kb" ? Math.ceil(v * 1.25 + 20) : Math.ceil(v * 1.5 + 10));
/** Ölçüm sonucunu düz metrik tablosuna çevirir. */
export function flatten(result) {
  const out = {};
  for (const [name, s] of Object.entries(result.scenarios || {})) {
    if (!s || s.skipped) continue;
    out[`${name}_commits`] = s.commits;
    out[`${name}_renders`] = s.renders;
  }
  if (result.startup) out.startup_js_kb = result.startup.js_kb;
  return out;
}
/** Tabanı aşan metrikler: [{ key, value, ceiling }]. */
export function overBudget(flat, ceilings) {
  return Object.entries(ceilings || {}).filter(([k, c]) => flat[k] != null && flat[k] > c).map(([key, c]) => ({ key, value: flat[key], ceiling: c }));
}
export const topOf = (by, n = 8) => Object.entries(by || {}).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n);
/** Sayfaya önceden enjekte edilen React DevTools kancası (metin olarak). */
export const HOOK_SOURCE = `(() => {
  const nb = (window.__nb = { commits: 0, renders: 0, by: {} });
  let prev = new WeakSet();
  const nameOf = (f) => { const t = f.type; if (!t) return 'Anonymous'; return t.displayName || t.name || (t.render && (t.render.displayName || t.render.name)) || (t.type && (t.type.displayName || t.type.name)) || 'Anonymous'; };
  const COMP = new Set([0, 1, 11, 14, 15]);
  const walk = (root) => {
    const cur = new WeakSet();
    const stack = [root];
    while (stack.length) {
      let f = stack.pop();
      while (f) {
        cur.add(f);
        if (COMP.has(f.tag) && (f.flags & 1) && !prev.has(f)) { nb.renders++; const n = nameOf(f); nb.by[n] = (nb.by[n] || 0) + 1; }
        if (f.sibling) stack.push(f.sibling);
        f = f.child;
      }
    }
    prev = cur;
  };
  const hook = { supportsFiber: true, renderers: new Map(), inject(r) { const id = this.renderers.size + 1; this.renderers.set(id, r); return id; },
    onCommitFiberRoot(_id, root) { nb.commits++; walk(root.current); }, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, checkDCE() {}, isDisabled: false };
  Object.defineProperty(window, '__REACT_DEVTOOLS_GLOBAL_HOOK__', { value: hook, configurable: true });
})();`;

// ---------- altyapı ----------
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".wasm": "application/wasm", ".map": "application/json" };
/** Derleme klasörünü önceden tarar: URL yolu → dosya tablosu. İstek yolu hiçbir zaman dosya yoluna eklenmez (path traversal yok). */
export function indexDir(dir) {
  const map = new Map();
  const walk = (d, prefix) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) walk(join(d, e.name), `${prefix}${e.name}/`);
      else if (e.isFile()) map.set(`${prefix}${e.name}`, join(d, e.name));
    }
  };
  walk(dir, "/");
  return map;
}
function serve(dir) {
  const files = indexDir(dir);
  const srv = createServer((req, res) => {
    let p = (req.url || "/").split("?")[0];
    try { p = decodeURIComponent(p); } catch { res.writeHead(400); res.end(); return; }
    if (p.endsWith("/")) p += "index.html";
    const target = files.get(p) || files.get("/index.html");
    res.writeHead(200, { "content-type": MIME[extname(target)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(readFileSync(target));
  });
  return new Promise((ok) => srv.listen(0, "127.0.0.1", () => ok({ srv, port: srv.address().port })));
}
function findBrowser() {
  const given = opt("--browser") || process.env.CHROME_BIN;
  const list = [given, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"];
  return list.find((p) => p && existsSync(p)) || null;
}
class Cdp {
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map(); this.handlers = []; ws.addEventListener("message", (m) => this.onMsg(JSON.parse(String(m.data)))); }
  static open(url) { return new Promise((ok, no) => { const ws = new WebSocket(url); ws.addEventListener("open", () => ok(new Cdp(ws))); ws.addEventListener("error", () => no(new Error("CDP bağlanamadı"))); }); }
  onMsg(m) {
    if (m.id && this.pending.has(m.id)) { const p = this.pending.get(m.id); this.pending.delete(m.id); m.error ? p.no(new Error(`${p.method}: ${m.error.message}`)) : p.ok(m.result); }
    else if (m.method) for (const h of this.handlers) h(m);
  }
  send(method, params = {}, sessionId) { const id = ++this.id; const msg = { id, method, params, ...(sessionId ? { sessionId } : {}) }; return new Promise((ok, no) => { this.pending.set(id, { ok, no, method }); this.ws.send(JSON.stringify(msg)); }); }
  on(h) { this.handlers.push(h); }
  close() { try { this.ws.close(); } catch { /* kapalı */ } }
}
function build(outDir) {
  const vite = join(ROOT, "node_modules", "vite", "bin", "vite.js");
  const r = spawnSync(process.execPath, [vite, "build", "--minify", "false", "--outDir", outDir, "--emptyOutDir"], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`vite build düştü:\n${String(r.stdout + r.stderr).split("\n").slice(-15).join("\n")}`);
}

// ---------- ölçüm ----------
async function measure() {
  const browser = findBrowser();
  if (!browser) { console.log("Chrome/Edge bulunamadı (--browser <yol> ya da CHROME_BIN). Atlandı."); return null; }
  const work = mkdtempSync(join(tmpdir(), "nova-render-"));
  const dist = join(work, "dist");
  let srv, proc, cdp;
  try {
    if (!flag("--no-build") || !existsSync(opt("--dist") || "")) build(dist);
    const root = opt("--dist") && flag("--no-build") ? resolve(opt("--dist")) : dist;
    const s = await serve(root); srv = s.srv;
    const chromeArgs = ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--mute-audio", `--user-data-dir=${join(work, "profile")}`, "--remote-debugging-port=0", "--window-size=1280,800"];
    if (process.platform === "linux") chromeArgs.push("--no-sandbox");
    chromeArgs.push("about:blank");
    proc = spawn(browser, chromeArgs, { stdio: ["ignore", "ignore", "pipe"] });
    const wsUrl = await new Promise((ok, no) => {
      const t = setTimeout(() => no(new Error("tarayıcı DevTools adresi vermedi")), 30000);
      let buf = ""; proc.stderr.on("data", (d) => { buf += d; const m = /DevTools listening on (ws:\/\/\S+)/.exec(buf); if (m) { clearTimeout(t); ok(m[1]); } });
      proc.on("exit", () => no(new Error("tarayıcı beklenmedik biçimde kapandı")));
    });
    cdp = await Cdp.open(wsUrl);
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    const S = (m, p) => cdp.send(m, p, sessionId);
    const resources = new Map();
    cdp.on((m) => {
      if (m.sessionId !== sessionId) return;
      if (m.method === "Network.responseReceived") resources.set(m.params.requestId, { url: m.params.response.url, type: m.params.type, bytes: 0 });
      else if (m.method === "Network.loadingFinished" && resources.has(m.params.requestId)) resources.get(m.params.requestId).bytes = m.params.encodedDataLength;
    });
    await S("Page.enable"); await S("Runtime.enable"); await S("Network.enable");
    await S("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await S("Page.addScriptToEvaluateOnNewDocument", { source: HOOK_SOURCE });
    const evalJs = async (expr) => { const r = await S("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text); return r.result.value; };
    const snap = () => evalJs("({ commits: window.__nb.commits, renders: window.__nb.renders, by: { ...window.__nb.by } })");
    const diff = (a, b) => { const by = {}; for (const [k, v] of Object.entries(b.by)) { const d = v - (a.by[k] || 0); if (d > 0) by[k] = d; } return { commits: b.commits - a.commits, renders: b.renders - a.renders, top: topOf(by) }; };
    const key = (k, extra = {}) => { const code = k.length === 1 ? `Key${k.toUpperCase()}` : k; return { key: k, code, windowsVirtualKeyCode: k.length === 1 ? k.toUpperCase().charCodeAt(0) : 0, ...extra }; };
    const press = async (k, modifiers = 0) => { const d = key(k, { modifiers }); await S("Input.dispatchKeyEvent", { type: "rawKeyDown", ...d }); await S("Input.dispatchKeyEvent", { type: "keyUp", ...d }); };
    const settle = async (quietMs = 700, maxMs = 15000) => { const t0 = Date.now(); let last = (await snap()).commits, since = Date.now(); while (Date.now() - t0 < maxMs) { await sleep(150); const c = (await snap()).commits; if (c !== last) { last = c; since = Date.now(); } else if (Date.now() - since >= quietMs) return; } };

    // load
    const loaded = new Promise((ok) => cdp.on((m) => { if (m.sessionId === sessionId && m.method === "Page.loadEventFired") ok(); }));
    await S("Page.navigate", { url: `http://127.0.0.1:${s.port}/index.html` });
    await Promise.race([loaded, sleep(30000)]);
    await settle(1500, 25000);
    const after = await snap();
    const scenarios = { load: { commits: after.commits, renders: after.renders, top: topOf(after.by) } };
    const startupRes = [...resources.values()];
    const js = startupRes.filter((r) => /\.(m?js)(\?|$)/.test(r.url) || r.type === "Script");
    const startup = { js_kb: Math.round(js.reduce((a, r) => a + r.bytes, 0) / 1024), css_kb: Math.round(startupRes.filter((r) => /\.css(\?|$)/.test(r.url)).reduce((a, r) => a + r.bytes, 0) / 1024), chunks: js.map((r) => `${r.url.split("/").pop().split("?")[0]} ${Math.round(r.bytes / 1024)} KB`).sort() };

    const run = async (name, fn, quiet = 600) => { const a = await snap(); await fn(); await settle(quiet, 8000); scenarios[name] = diff(a, await snap()); };
    await run("idle", () => sleep(3000), 100);
    await run("sidebar", async () => { for (let i = 0; i < 10; i++) { await press("b", 2); await sleep(120); } });
    await run("palette", async () => { for (let i = 0; i < 5; i++) { await press("p", 2 | 8); await sleep(250); await press("Escape"); await sleep(150); } });
    // nav: palet açıkken 20 ok tuşu gezinmesi (yalnız seçili satır değişir; 50 satırın tamamı çizilmemeli)
    await run("nav", async () => { await press("p", 2 | 8); await sleep(400); for (let i = 0; i < 20; i++) { await press("ArrowDown"); await sleep(40); } await press("Escape"); await sleep(150); });
    await run("mouse", async () => { for (let i = 0; i < 150; i++) { await S("Input.dispatchMouseEvent", { type: "mouseMoved", x: 100 + ((i * 7) % 1000), y: 80 + ((i * 5) % 640) }); await sleep(5); } });
    await run("resize", async () => { for (let i = 0; i < 10; i++) { await S("Emulation.setDeviceMetricsOverride", { width: i % 2 ? 1280 : 1100, height: 800, deviceScaleFactor: 1, mobile: false }); await sleep(120); } });
    // drag: sürükleyerek yeniden boyutlama (2 px adımlı 40 ara boyut): her pikselde değil adım eşiklerinde çizilmeli (useWindowLayout VW_STEP)
    await run("drag", async () => { for (let i = 0; i < 40; i++) { await S("Emulation.setDeviceMetricsOverride", { width: 1100 + i * 2, height: 800, deviceScaleFactor: 1, mobile: false }); await sleep(40); } });
    // typing: yeni dosya aç, editörün gelmesini bekle, 40 tuş vuruşu
    let typing = { skipped: "editör açılamadı" };
    await press("n", 2); await sleep(500);
    const hasEditor = async () => evalJs("!!document.querySelector('.monaco-editor textarea, .monaco-editor .inputarea')");
    for (let i = 0; i < 40 && !(await hasEditor()); i++) await sleep(250);
    if (await hasEditor()) {
      // Monaco kendi odak durumunu izler: textarea.focus() yetmez, editör API'si kullanılır (yoksa textarea'ya düşer)
      await evalJs("(() => { const ed = window.monaco?.editor?.getEditors?.()[0]; if (ed) { ed.focus(); return true; } (document.querySelector('.monaco-editor textarea') || document.querySelector('.monaco-editor .inputarea')).focus(); return true; })()");
      await settle(800, 8000);
      const a = await snap();
      const keyMs = [];
      for (let i = 0; i < 40; i++) { const t0 = Date.now(); await S("Input.dispatchKeyEvent", { type: "keyDown", key: "a", code: "KeyA", text: "a", unmodifiedText: "a", windowsVirtualKeyCode: 65 }); await S("Input.dispatchKeyEvent", { type: "keyUp", key: "a", code: "KeyA", windowsVirtualKeyCode: 65 }); keyMs.push(Date.now() - t0); await sleep(25); }
      await settle(800, 8000);
      typing = diff(a, await snap());
      typing.per_key_renders = Math.round((typing.renders / 40) * 10) / 10;
      // Tuş başına süre (CDP gidiş-dönüş: olay işleyicileri bitene kadar): yalnız bilgi, bütçeye girmez (makineye göre oynar)
      keyMs.sort((x, y) => x - y); typing.key_ms_p50 = keyMs[Math.floor(keyMs.length * 0.5)]; typing.key_ms_p95 = keyMs[Math.floor(keyMs.length * 0.95)];
      // Doğrulama: metin gerçekten editöre girdi mi (girmediyse 0 çizim yanıltıcı olurdu)
      if (process.env.RB_DEBUG) console.log("debug:", await evalJs("JSON.stringify({ active: document.activeElement && (document.activeElement.tagName + '.' + document.activeElement.className), editors: document.querySelectorAll('.monaco-editor').length, ta: (document.querySelector('.monaco-editor textarea')||{}).value, lines: (document.querySelector('.monaco-editor .view-lines')||{}).textContent, landing: !!document.querySelector('[data-landing], .landing') })"));
      const typed = await evalJs("(document.querySelector('.monaco-editor .view-lines')?.textContent || '').replace(/\\u00a0/g, ' ').split('a').length - 1");
      typing.typed_chars = typed;
      if (typed < 30) typing = { skipped: `metin editöre girmedi (${typed}/40)` };
    }
    scenarios.typing = typing;
    return { browser: browser.split(/[\\/]/).pop(), startup, scenarios };
  } finally {
    try { cdp && cdp.close(); } catch { /* kapalı */ }
    try { proc && proc.kill(); } catch { /* kapalı */ }
    try { srv && srv.close(); } catch { /* kapalı */ }
    await sleep(300);
    try { rmSync(work, { recursive: true, force: true }); } catch { /* geçici klasör */ }
  }
}

async function main() {
  const result = await measure();
  if (!result) return;
  const flat = flatten(result);
  if (flag("--json")) console.log(JSON.stringify({ ...result, flat }, null, 2));
  else {
    console.log(`Tarayıcı: ${result.browser} · açılışta JS ${result.startup.js_kb} KB, CSS ${result.startup.css_kb} KB (ham, sıkıştırmasız)`);
    for (const [name, s] of Object.entries(result.scenarios)) console.log(s.skipped ? `  ${name.padEnd(8)} atlandı (${s.skipped})` : `  ${name.padEnd(8)} commit ${String(s.commits).padStart(4)} · çizim ${String(s.renders).padStart(5)}  ${s.top.slice(0, 4).map(([n, c]) => `${n}×${c}`).join(" ")}`);
    if (result.scenarios.typing && result.scenarios.typing.per_key_renders != null) console.log(`  tuş başına çizim: ${result.scenarios.typing.per_key_renders} · tuş süresi p50 ${result.scenarios.typing.key_ms_p50} ms, p95 ${result.scenarios.typing.key_ms_p95} ms`);
  }
  if (process.env.GITHUB_STEP_SUMMARY && flag("--summary")) {
    const b = existsSync(BASE_FILE) ? JSON.parse(readFileSync(BASE_FILE, "utf8")) : {};
    const rows = Object.entries(flat).map(([k, v]) => `| ${k} | ${v} | ${(b.ceiling && b.ceiling[k] != null) ? b.ceiling[k] : "—"} |`);
    writeFileSync(process.env.GITHUB_STEP_SUMMARY, ["", "### Renderer ölçümü (web derlemesi, headless)", "", "| metrik | ölçüm | tavan |", "|---|---|---|", ...rows, "", `Açılışta inen JS: ${result.startup.js_kb} KB · parçalar: ${result.startup.chunks.join(", ")}`, ""].join("\n"), { flag: "a" });
  }
  // --comment-out <dosya>: tabana (main'deki ölçüm) göre farkı PR yorumu için Markdown olarak yazar (C5). Yalnız sayaçlar, kişisel veri yok.
  const ci = args.indexOf("--comment-out");
  if (ci >= 0 && args[ci + 1]) {
    const b = existsSync(BASE_FILE) ? JSON.parse(readFileSync(BASE_FILE, "utf8")) : {};
    writeFileSync(args[ci + 1], diffTable(flat, b.measured || {}, b.ceiling || {}));
  }
  if (flag("--write-baseline")) {
    const ceiling = {}; for (const [k, v] of Object.entries(flat)) ceiling[k] = ceilingOf(v, k);
    writeFileSync(BASE_FILE, JSON.stringify({ measured: flat, ceiling, at: new Date().toISOString().slice(0, 10), startup_chunks: result.startup.chunks }, null, 2) + "\n");
    console.log("Taban yazıldı:", BASE_FILE);
    return;
  }
  if (flag("--check")) {
    if (!existsSync(BASE_FILE)) { console.log("Taban yok (--write-baseline ile oluştur); denetim atlandı."); return; }
    const bad = overBudget(flat, JSON.parse(readFileSync(BASE_FILE, "utf8")).ceiling);
    if (bad.length) { for (const b of bad) console.error(`BÜTÇE AŞILDI: ${b.key} = ${b.value} (tavan ${b.ceiling})`); process.exit(1); }
    console.log("Renderer bütçesi içinde.");
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e && e.message); process.exit(1); });
