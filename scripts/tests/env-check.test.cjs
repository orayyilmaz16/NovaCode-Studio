// electron/app/env-check.cjs + src/services/envReport.ts (PR7): sabit komutlar, sürüm ayrıştırma, yolsuz rapor.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('../../electron/app/env-check.cjs');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
(async () => {
  const root = path.join(__dirname, '..', '..');
  ok(E.parseVersion('git version 2.45.1.windows.1') === '2.45.1.windows.1' && E.parseVersion('v22.3.0') === '22.3.0' && E.parseVersion('Python 3.12.4') === '3.12.4', 'sürüm ayrıştırma (git, node, python)');
  ok(E.parseVersion('') === null && E.parseVersion(null) === null && E.parseVersion('komut bulunamadı') === null && E.parseVersion('9.9.9'.repeat(30)).length <= 40, 'geçersiz çıktı null, uzun çıktı kırpılır');
  ok(E.TOOLS.every((t) => Array.isArray(t.args) && t.args.length === 1 && t.args[0] === '--version') && E.TOOLS.map((t) => t.key).join() === 'node,git,python', 'yalnız sabit "--version" komutları');
  const r = await E.check(require('node:os').tmpdir());
  ok(r.items.length === 3 && r.items.find((i) => i.key === 'node').version !== null && typeof r.platform === 'string', 'gerçek ölçüm: Node bulunur, üç kalem döner');
  ok(!JSON.stringify(r).includes(root.replace(/\\/g, '\\\\')) && r.items.every((i) => Object.keys(i).sort().join() === 'key,version'), 'yanıtta yol yok');
  const src = fs.readFileSync(path.join(root, 'electron/app/env-check.cjs'), 'utf8');
  ok(/shell: false/.test(src) && /timeout:/.test(src) && /maxBuffer/.test(src), 'kabuk yok, süre ve çıktı sınırı var');
  ok(/app:envCheck[\s\S]{0,120}fromMain\(e\)/.test(fs.readFileSync(path.join(root, 'electron/app/shell-ipc.cjs'), 'utf8')), 'IPC yalnız ana pencereden, renderer argüman veremez');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const R = await vite.ssrLoadModule('/src/services/envReport.ts');
    const txt = R.buildEnvReport({ items: [{ key: 'node', version: '22.3.0' }, { key: 'python', version: null }], platform: 'win32', arch: 'x64' }, '1.2.3');
    ok(txt.includes('Node.js: 22.3.0') && txt.includes('Python: yok / not found') && txt.includes('win32/x64') && txt.includes('App 1.2.3'), 'rapor metni');
  } finally { await vite.close(); }
  console.log(`env-check: ${n} denetim geçti`);
})().catch((e) => { console.error(e); process.exit(1); });
