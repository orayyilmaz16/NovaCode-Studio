// src/services/logLanguage.ts: .log renklendirme kuralları (GR9) ve dil eşlemesi.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const M = await vite.ssrLoadModule('/src/services/logLanguage.ts');
    const tok = (s) => (M.LOG_RULES.find(([re]) => re.test(s)) || [null, 'yok'])[1];
    ok(tok('2027-01-01 10:00:00,123 ok') === 'number' && tok('[2027-01-01T10:00:00Z] x') === 'number', 'zaman damgası satırı');
    ok(tok('    at foo (a.js:1:2)') === 'comment', 'yığın izi satırı');
    ok(tok('service ERROR failed') === 'invalid' && tok('x [fatal] y') === 'invalid', 'hata seviyeleri');
    ok(tok('WARN disk') === 'string' && tok('INFO up') === 'type' && tok('DEBUG x') === 'comment', 'uyarı/bilgi/hata ayıklama seviyeleri');
    ok(tok('sade satır') === 'yok', 'eşleşmeyen satır işaretlenmez');
    let reg = null; let prov = null; const mon = { languages: { register: (l) => { reg = l; }, setMonarchTokensProvider: (id, d) => { prov = [id, d]; } } };
    M.setLogMonaco(mon); M.setLogMonaco(mon);
    ok(reg.id === 'log' && prov[0] === 'log' && prov[1].tokenizer.root.length === M.LOG_RULES.length, 'Monaco dili bir kez kaydolur');
    const L = await vite.ssrLoadModule('/src/services/lang.ts');
    ok(L.languageFromName('app.LOG') === 'log' && L.languageLabel('log') === 'Log', 'uzantı .log → log, etiket Log');
    ok(/log: 'log'/.test(fs.readFileSync(path.join(root, 'electron/workspace/fs-ipc.cjs'), 'utf8')), 'ana süreç tablosu renderer ile aynı');
    console.log(`log-language: ${n} denetim geçti`);
  } finally { await vite.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
