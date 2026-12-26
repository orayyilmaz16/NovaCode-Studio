// Akıllı bağlam seçici (G21): src/services/contextSuggest.ts + çip bağlantısı. Çalıştırma: node scripts/tests/context-suggest.test.cjs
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
    const C = await vite.ssrLoadModule('/src/services/contextSuggest.ts');
    const code = "import a from './util';\nimport { b } from '../lib/helper';\nconst c = require('./data.json');\nimport x from 'react';\nconst d = await import('./lazy');";
    ok(C.importSpecs(code).join() === './util,../lib/helper,./data.json,./lazy', 'içe aktarma belirteçleri: yalnız göreli (paket adı yok)', C.importSpecs(code).join());
    const files = ['src/app/main.ts', 'src/app/util.ts', 'src/lib/helper.tsx', 'src/app/data.json', 'src/app/lazy/index.ts', 'src/payment.ts', 'src/.env', 'docs/my notes.md', 'README.md'];
    const set = new Set(files);
    ok(C.resolveImport('src/app/main.ts', './util', set) === 'src/app/util.ts' && C.resolveImport('src/app/main.ts', '../lib/helper', set) === 'src/lib/helper.tsx' && C.resolveImport('src/app/main.ts', './lazy', set) === 'src/app/lazy/index.ts' && C.resolveImport('src/app/main.ts', './yok', set) === null, 'çözümleme: uzantı ve index denemesi, bulunamazsa null');
    ok(C.joinRel('a.ts', '../x') === null && C.joinRel('src/a.ts', '../../x') === null && C.joinRel('src/a.ts', '../x') === 'x', 'kök dışına çıkan yol reddedilir');
    const s = C.suggestFiles({ question: 'payment akışında hata var', activeRel: 'src/app/main.ts', activeCode: code, files, recent: ['README.md', 'src/app/main.ts'], max: 8 });
    const m = Object.fromEntries(s.map((x) => [x.path, x.why]));
    ok(m['src/payment.ts'] === 'name' && m['src/app/util.ts'] === 'import' && m['src/lib/helper.tsx'] === 'import' && m['README.md'] === 'recent', 'öneriler: ad eşleşmesi, import komşuları, son açılan', JSON.stringify(s));
    ok(s[0].path === 'src/payment.ts', 'ad eşleşmesi en üstte');
    ok(!s.some((x) => x.path === 'src/app/main.ts' || x.path === 'src/.env' || /\s/.test(x.path)), 'etkin dosya, gizli yol ve boşluklu ad önerilmez');
    ok(C.suggestFiles({ question: 'payment @src/payment.ts', files, activeRel: 'x' }).every((x) => x.path !== 'src/payment.ts'), 'zaten @ ile anılan dosya önerilmez');
    ok(C.suggestFiles({ question: 'merhaba nasılsın', files }).length === 0 && C.suggestFiles({ question: 'x', files: [] }).length === 0, 'eşleşme yoksa boş (rastgele öneri yok)');
    ok(C.suggestFiles({ question: 'util payment main README', files, activeRel: 'src/app/main.ts', max: 2 }).length === 2, 'üst sınır');
    ok(C.appendMention('şunu incele', 'a/b.ts') === 'şunu incele @a/b.ts ' && C.appendMention('', 'a.ts') === '@a.ts ' && C.appendMention('x ', 'a.ts') === 'x @a.ts ', 'giriş metnine @yol eklenir');
    const big = 'x'.repeat(300000) + "\nimport a from './late';";
    ok(C.importSpecs(big).length === 0, 'çok büyük içerikte tarama sınırlı (200 KB)');
  } finally { await vite.close(); }
  const ai = rd('src/components/AIAssistant.tsx');
  ok(/<ContextChips input=\{input\} rootPath=\{rootPath\} hasWorkspace=\{hasWorkspace\} activeFile=\{activeFile\}/.test(ai), 'sohbet girişine bağlı');
  const cc = rd('src/components/ContextChips.tsx');
  ok(/onAdd\(appendMention\(input, s\.path\)\)/.test(cc) && !/fetch\(|send|run\(/.test(cc.replace(/rootPath/g, '')), 'çip yalnız giriş metnini değiştirir; otomatik gönderim/ağ yok');
  const tx = rd('src/i18n/uiTextAiChat.ts');
  ok(['ctxSuggestTitle', 'ctxWhyImport', 'ctxWhyName', 'ctxWhyRecent'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\ncontext-suggest testleri geçti');
})();
