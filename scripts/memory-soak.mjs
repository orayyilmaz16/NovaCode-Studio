#!/usr/bin/env node
// Bellek sızıntısı denetimi (uzun oturum taklidi): üretim derlemesini headless Chrome/Edge'de açar, aynı işlemleri CYCLES kez tekrarlar
// (kenar çubuğunu aç/kapat, paleti aç/gezin/kapat, yeniden boyutla), her denemeden sonra çöp toplayıp JS yığınını, DOM düğümlerini ve
// olay dinleyicilerini ölçer. Isınma (WARM. döngü) ile son döngü arasındaki BÜYÜME sızıntı göstergesidir; mutlak değer değil.
//   node scripts/memory-soak.mjs [--check] [--no-build] [--dist <klasör>] [--cycles N] [--browser <yol>] [--json]
//   npm run perf:memory [-- --check]
// KVKK: yalnız sayılar; yerel geçici klasör ve yerel sunucu (127.0.0.1); dış servise veri gitmez, kullanıcı verisi okunmaz.
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : ""; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CYCLES = Number(opt("--cycles")) || 40;
const WARM = 5;
// Tavan (ısınma → son): ölçülen büyümenin (363 KB / 28 düğüm / 1 dinleyici, 29.12.2026) ~5 katı; 60 KB/döngü üstü sızıntıyı yakalar.
export const LIMITS = { heap_kb: 2048, nodes: 150, listeners: 30 };
/** Isınma ve son ölçüm arasındaki büyüme. */
export const growth = (a, b) => ({ heap_kb: Math.round((b.heap - a.heap) / 1024), nodes: b.nodes - a.nodes, listeners: b.listeners - a.listeners });
/** Tavanı aşan metrikler: [{ key, value, limit }]. */
export const overLimits = (g, limits = LIMITS) => Object.entries(limits).filter(([k, l]) => g[k] > l).map(([key, limit]) => ({ key, value: g[key], limit }));

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".wasm": "application/wasm" };
function indexDir(dir, base = "", out = new Map()) {
  for (const e of readdirSync(dir)) { const p = join(dir, e); if (statSync(p).isDirectory()) indexDir(p, `${base}/${e}`, out); else out.set(`${base}/${e}`, p); }
  return out;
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
  const list = [opt("--browser"), process.env.CHROME_BIN, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"];
  return list.find((p) => p && existsSync(p)) || null;
}

async function main() {
  const browser = findBrowser();
  if (!browser) { console.log("Chrome/Edge bulunamadı (--browser <yol> ya da CHROME_BIN). Atlandı."); return; }
  const work = mkdtempSync(join(tmpdir(), "nova-soak-"));
  let srv, proc, sock;
  try {
    let root = work;
    if (flag("--no-build") && existsSync(opt("--dist") || "")) root = resolve(opt("--dist"));
    else {
      const vite = join(ROOT, "node_modules", "vite", "bin", "vite.js");
      root = join(work, "dist");
      const r = spawnSync(process.execPath, [vite, "build", "--minify", "false", "--outDir", root, "--emptyOutDir"], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
      if (r.status !== 0) throw new Error("vite build düştü");
    }
    const s = await serve(root); srv = s.srv;
    const flags = ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--mute-audio", `--user-data-dir=${join(work, "profile")}`, "--remote-debugging-port=0", "--js-flags=--expose-gc"];
    if (process.platform === "linux") flags.push("--no-sandbox");
    proc = spawn(browser, [...flags, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
    const wsUrl = await new Promise((ok, no) => {
      const t = setTimeout(() => no(new Error("tarayıcı DevTools adresi vermedi")), 30000); let b = "";
      proc.stderr.on("data", (d) => { b += d; const m = /DevTools listening on (ws:\/\/\S+)/.exec(b); if (m) { clearTimeout(t); ok(m[1]); } });
    });
    sock = new WebSocket(wsUrl); await new Promise((ok, no) => { sock.onopen = ok; sock.onerror = no; });
    let id = 0; const pend = new Map();
    sock.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
    const send = (method, params = {}, sessionId) => new Promise((ok) => { const i = ++id; pend.set(i, ok); sock.send(JSON.stringify({ id: i, method, params, sessionId })); });
    const { result: { targetId } } = await send("Target.createTarget", { url: "about:blank" });
    const { result: { sessionId } } = await send("Target.attachToTarget", { targetId, flatten: true });
    const S = (m, p) => send(m, p, sessionId);
    await S("Page.enable"); await S("Runtime.enable"); await S("HeapProfiler.enable");
    await S("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await S("Page.navigate", { url: `http://127.0.0.1:${s.port}/index.html` });
    await sleep(4000);
    const press = async (k, modifiers = 0) => {
      const code = k === "`" ? "Backquote" : k.length === 1 ? `Key${k.toUpperCase()}` : k, vk = k === "`" ? 192 : k.length === 1 ? k.toUpperCase().charCodeAt(0) : ({ Escape: 27, ArrowDown: 40 }[k] || 0);
      await S("Input.dispatchKeyEvent", { type: "rawKeyDown", key: k, code, windowsVirtualKeyCode: vk, modifiers });
      await S("Input.dispatchKeyEvent", { type: "keyUp", key: k, code, windowsVirtualKeyCode: vk, modifiers });
    };
    const measure = async () => {
      await S("HeapProfiler.collectGarbage"); await S("HeapProfiler.collectGarbage");
      const h = (await S("Runtime.getHeapUsage")).result;
      const d = (await send("Memory.getDOMCounters", {}, sessionId)).result;
      return { heap: h.usedSize, nodes: d.nodes, listeners: d.jsEventListeners };
    };
    const series = []; let warm = null;
    for (let c = 1; c <= CYCLES; c++) {
      await press("b", 2); await sleep(80); await press("b", 2); await sleep(80);
      // Terminal paneli (Ctrl+`) ve AI paneli (Ctrl+Shift+L) aç/kapa döngüsü (C3): panel bileşenlerinin dinleyici/DOM sızıntısı
      await press("`", 2); await sleep(150); await press("`", 2); await sleep(150);
      await press("l", 2 | 8); await sleep(150); await press("l", 2 | 8); await sleep(150);
      await press("p", 2 | 8); await sleep(200); for (let i = 0; i < 3; i++) { await press("ArrowDown"); await sleep(30); } await press("Escape"); await sleep(120);
      await S("Emulation.setDeviceMetricsOverride", { width: c % 2 ? 1100 : 1280, height: 800, deviceScaleFactor: 1, mobile: false }); await sleep(100);
      if (c === WARM || c === CYCLES || c % 10 === 0) { const m = await measure(); series.push({ cycle: c, ...m }); if (c === WARM) warm = m; }
    }
    const last = series[series.length - 1];
    const g = growth(warm, last);
    const bad = overLimits(g);
    if (flag("--json")) console.log(JSON.stringify({ cycles: CYCLES, series, growth: g, limits: LIMITS }, null, 2));
    else {
      console.log(`Tarayıcı: ${browser.split(/[\\/]/).pop()} · ${CYCLES} döngü (ısınma: ${WARM}. döngü)`);
      for (const m of series) console.log(`  döngü ${String(m.cycle).padStart(3)}  yığın ${(m.heap / 1048576).toFixed(1).padStart(6)} MB · DOM düğümü ${String(m.nodes).padStart(6)} · dinleyici ${String(m.listeners).padStart(5)}`);
      console.log(`Büyüme (${WARM}. → ${CYCLES}. döngü): yığın ${g.heap_kb} KB · düğüm ${g.nodes} · dinleyici ${g.listeners} (tavan: ${LIMITS.heap_kb} KB / ${LIMITS.nodes} / ${LIMITS.listeners})`);
    }
    if (flag("--check") && bad.length) { for (const b of bad) console.error(`SIZINTI ŞÜPHESİ: ${b.key} büyümesi ${b.value} (tavan ${b.limit})`); process.exitCode = 1; }
    else if (flag("--check")) console.log("Bellek büyümesi tavan içinde.");
  } finally {
    try { sock && sock.close(); } catch { /* kapalı */ }
    try { proc && proc.kill(); } catch { /* kapalı */ }
    try { srv && srv.close(); } catch { /* kapalı */ }
    await sleep(300); try { rmSync(work, { recursive: true, force: true }); } catch { /* geçici klasör */ }
  }
}
if (resolve(process.argv[1] || "") === fileURLToPath(import.meta.url)) main().catch((e) => { console.error("memory-soak:", e.message); process.exit(1); });
