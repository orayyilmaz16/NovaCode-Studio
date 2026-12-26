// Yerel model önerileri ve bellek uygunluğu (G39): src/services/ollamaAdvice.ts + ai:systemMemory + Ollama yöneticisi bağlantısı + 8 dil.
// Çalıştırma: node scripts/tests/ollama-advice.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const A = await vite.ssrLoadModule('/src/services/ollamaAdvice.ts');
    const O = await vite.ssrLoadModule('/src/services/ollamaModels.ts');
    ok(A.RECOMMENDED.length >= 5 && A.RECOMMENDED.every((r) => O.validModelName(r.name) && r.gb > 0), 'önerilen adların hepsi geçerli model adı');
    ok(A.RECOMMENDED.every((r, i, a) => i === 0 || r.gb >= a[i - 1].gb), 'öneriler boyuta göre sıralı');
    ok(A.fit(4.7, 16, 10) === 'ok' && A.fit(4.7, 8, 8) === 'ok', '7b: 16 GB ve 8 GB toplam bellekte uygun');
    ok(A.fit(4.7, 8, 3) === 'tight', 'toplam yeter ama boş bellek az: sınırda');
    ok(A.fit(20, 16, 12) === 'low' && A.fit(9, 8, 8) === 'low', 'büyük model küçük bellekte yetersiz');
    ok(A.fit(1, null, null) === 'unknown' && A.fit(1, 0, 0) === 'unknown' && A.fit(1, NaN, 2) === 'unknown', 'bellek bilinmiyorsa unknown');
    ok(A.fit(1, 8, null) === 'ok' && A.fit(1, 8, NaN) === 'ok', 'boş bellek bilinmiyorsa toplam bellekle karar');
    ok(A.isInstalled('qwen2.5-coder:7b', ['Qwen2.5-Coder:7B']) && A.isInstalled('llama3', ['llama3:latest']) && !A.isInstalled('qwen2.5-coder:7b', ['qwen2.5-coder:14b']) && !A.isInstalled('x', []), 'kurulu eşleşmesi: büyük/küçük harf ve :latest');
    ok(A.toMemory({ totalGB: 16, freeGB: 7.5 }).totalGB === 16 && A.toMemory(null) === null && A.toMemory({ totalGB: 'x', freeGB: 1 }) === null && A.toMemory({ totalGB: 16, freeGB: -1 }) === null && A.toMemory({ totalGB: 1e9, freeGB: 1 }) === null && A.toMemory({ totalGB: Infinity, freeGB: 1 }) === null, 'ana süreç yanıtı doğrulanır');
  } finally { await vite.close(); }
  const ai = rd('electron/ai/ai.cjs');
  ok(/ipcMain\.handle\('ai:systemMemory', \(\) =>/.test(ai) && /os\.totalmem\(\)/.test(ai) && !/ai:systemMemory', \(_e/.test(ai), 'ai:systemMemory argüman almaz, yalnız iki sayı döner');
  ok(/systemMemory: \(\) => ipcRenderer\.invoke\('ai:systemMemory'\)/.test(rd('electron-preload.cjs')) && /systemMemory\?:/.test(rd('src/types.ts')), 'preload ve tip bağlı');
  const mgr = rd('src/components/OllamaManager.tsx');
  ok(/RECOMMENDED\.map/.test(mgr) && /setName\(r\.name\)/.test(mgr) && !/ollamaPull\(\{ name: r\.name/.test(mgr), "'Seç' yalnız adı yazar; indirme onaylı akıştan (start) geçer");
  const txt = rd('src/i18n/uiTextAiPreview.ts');
  const keys = ['aipOllRecTitle', 'aipOllRecMem', 'aipOllRoleComplete', 'aipOllRoleChat', 'aipOllRoleAgent', 'aipOllFitOk', 'aipOllFitTight', 'aipOllFitLow', 'aipOllFitUnknown', 'aipOllInstalled', 'aipOllUse', 'aipOllRecNote'];
  ok(keys.every((k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nollama-advice testleri geçti');
})();
