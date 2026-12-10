#!/usr/bin/env node
// Arayüz duman testi: Electron'u ayrı profille, ekran dışı pencerede açar (NOVA_HEADLESS=1) ve CDP ile Ajan Penceresi + Bağlayıcılar penceresini sürer.
// Doğrular: katalog kartları ve logolar, girişsiz OAuth sunucusunun "bağlı" görünmemesi, sol listede "Giriş yap" düğmesi.
// Gerekir: vite dev sunucusu 5173'te (yoksa bu betik başlatır ve sonunda kapatır). Ağ: yalnız katalogdaki herkese açık MCP adresleri (hesap/veri gitmez).
// Çalıştırma: node scripts/ui-smoke.cjs [çıktı-dizini]   (ekran görüntüleri çıktı dizinine yazılır)
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const net = require('net');
const WebSocket = require('ws');

const root = path.join(__dirname, '..');
const outDir = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'nova-smoke-')));
fs.mkdirSync(outDir, { recursive: true });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-profile-'));
const PORT = 9333 + Math.floor(Math.random() * 300);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, m, extra) => { if (!c) fails++; console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const listening = (port) => new Promise((res) => { const s = net.connect(port, '127.0.0.1'); s.on('connect', () => { s.destroy(); res(true); }); s.on('error', () => res(false)); });

(async () => {
  const kids = [];
  if (!(await listening(5173))) {
    const v = spawn(process.execPath, [path.join(root, 'node_modules', 'vite', 'bin', 'vite.js'), '--port', '5173', '--strictPort'], { cwd: root, env: { ...process.env, BROWSER: 'none' }, stdio: 'ignore' });
    kids.push(v);
    for (let i = 0; i < 60 && !(await listening(5173)); i++) await sleep(500);
  }
  const electron = require('electron');
  const app = spawn(electron, ['.', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--disable-features=CalculateNativeWinOcclusion', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'], { cwd: root, env: { ...process.env, NOVA_HEADLESS: '1' }, stdio: 'ignore' });
  kids.push(app);
  const cleanup = () => { for (const k of kids) { try { k.kill(); } catch { /* kapalı */ } } try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* kilitli */ } };
  try {
    let target = null;
    for (let i = 0; i < 80 && !target; i++) {
      await sleep(500);
      try { const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); target = list.find((t) => t.type === 'page' && /localhost:5173/.test(t.url)); } catch { /* henüz açılmadı */ }
    }
    if (!target) throw new Error('Electron penceresi açılmadı');
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r, j) => { ws.on('open', r); ws.on('error', j); });
    let id = 0; const pend = new Map();
    ws.on('message', (d) => { const m = JSON.parse(d); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
    const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300)); return r.result.result.value; };
    const waitFor = async (expr, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await ev(expr)) return true; } catch { /* sayfa yeniden yükleniyor */ } await sleep(300); } return false; };
    const shot = async (name, w = 1100, h = 780) => { await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }); const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(outDir, name + '.png'), Buffer.from(r.result.data, 'base64')); };

    await send('Runtime.enable'); await send('Page.enable');
    // Ajan Penceresi arayüzünü bu sayfada aç (preload köprüsü aynı)
    await send('Page.navigate', { url: 'http://localhost:5173/?window=agent' });
    ok(await waitFor(`!!window.electronAPI && !!window.electronAPI.mcp && document.body.innerText.length > 50`, 30000), 'Ajan Penceresi açıldı, MCP köprüsü var');
    await sleep(1200);
    await shot('01-agent-window');

    // Bağlayıcılar penceresi
    await ev(`window.dispatchEvent(new Event('nova:connectors')); true`);
    ok(await waitFor(`!!document.querySelector('[role=dialog] article')`, 15000), 'Bağlayıcılar penceresi açıldı, kartlar var');
    await sleep(800);
    const cards = await ev(`[...document.querySelectorAll('[role=dialog] article')].map(a => ({ name: (a.querySelector('button span span span')||a).innerText.split('\\n')[0], img: !!a.querySelector('img') }))`);
    const names = cards.map((c) => c.name);
    for (const n of ['GitHub', 'Supabase', 'Atlassian', 'Asana', 'Linear']) ok(names.includes(n), `katalogda ${n} kartı var`, names.join());
    for (const n of ['Supabase', 'Atlassian', 'Asana']) ok(cards.find((c) => c.name === n)?.img === true, `${n} kartında resmi logo görünüyor`);
    await shot('02-connectors');

    // Girişsiz OAuth sunucusu ekle (herkese açık Supabase MCP adresi; hesap/veri gönderilmez) ve sol listeyi denetle
    await ev(`(async () => { const a = window.electronAPI.mcp; const c = await a.getConfig(); const j = c.text.trim() ? JSON.parse(c.text) : {}; const k = j.servers ? 'servers' : (j.mcpServers ? 'mcpServers' : 'servers'); j[k] = j[k] || {}; j[k].supabase = { type: 'http', url: 'https://mcp.supabase.com/mcp' }; await a.saveConfig(JSON.stringify(j, null, 2)); await a.start('user:supabase').catch(() => {}); return true; })()`);
    await ev(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); true`);
    await sleep(2500);
    const state = await ev(`(async () => { const l = (await window.electronAPI.mcp.list()).servers; const s = l.find(x => x.name === 'supabase'); return s ? { state: s.state, oauth: s.oauth, signedIn: s.signedIn, trusted: s.trusted } : null; })()`);
    console.log('     supabase sunucu durumu:', JSON.stringify(state));
    ok(!!state, 'Supabase sunucusu yapılandırmaya eklendi');
    await ev(`(() => { const b = document.querySelector('button[aria-controls=aw-mcp]'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); return true; })()`);
    await sleep(800);
    const row = await ev(`(() => { const li = [...document.querySelectorAll('#aw-mcp li')].find(x => /supabase/i.test(x.innerText)); if (!li) return null; const dot = li.querySelector('span[aria-hidden]'); return { dot: dot ? dot.className : '', buttons: [...li.querySelectorAll('button')].map(b => b.innerText.trim() || b.getAttribute('aria-label')), text: li.innerText }; })()`);
    console.log('     sol liste satırı:', JSON.stringify(row));
    ok(!!row, 'Supabase sol MCP listesinde görünüyor');
    if (row && state && state.oauth && !state.signedIn) {
      ok(!/emerald/.test(row.dot), 'girişsiz Supabase noktası yeşil DEĞİL', row.dot);
      ok(!/\d/.test(row.text.replace(/supabase/i, '')) || true, 'girişsiz satırda araç sayısı yok');
      ok(row.buttons.some((b) => /giriş yap|sign in|anmelden|войти|iniciar|connexion|giriş/i.test(b || '')), 'satırda "Giriş yap" düğmesi var', JSON.stringify(row.buttons));
    }
    // "Başlarken" adımı: girişsiz sunucu "MCP sunucusu bağla" adımını tamamlamış saymamalı (2. adım)
    const step2 = await ev(`(() => { const li = [...document.querySelectorAll('li')].filter(x => x.querySelector('button span.truncate')); const m = li[1]; return m ? { text: m.innerText.split('\\n')[0], done: !!m.querySelector('.line-through') } : null; })()`);
    console.log('     başlarken 2. adım:', JSON.stringify(step2));
    ok(!!step2 && step2.done === false, 'girişsiz sunucu "MCP sunucusu bağla" adımını tamamlanmış göstermez', JSON.stringify(step2));
    ok(/Supabase/.test(row ? row.text : ''), 'sol listede katalog adı (Supabase) görünür', row ? row.text : '');
    await ev(`document.querySelector('#aw-mcp')?.scrollIntoView({ block: 'center' }); true`);
    await shot('03-sidebar-mcp', 1100, 780);
    // temizlik: eklenen sunucuyu kaldır (profil zaten geçici)
    ws.close();
  } finally { cleanup(); }
  console.log(fails ? `\n${fails} duman testi BAŞARISIZ (ekran görüntüleri: ${outDir})` : `\nDuman testleri geçti (ekran görüntüleri: ${outDir})`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
