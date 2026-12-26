// .env değer maskesi (G73): src/services/envMask.ts — aralık hesabı, dosya adı tanıma, açma/kapama, Monaco bağlama.
// Çalıştırma: node scripts/tests/env-mask.test.cjs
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
    const M = await vite.ssrLoadModule('/src/services/envMask.ts');
    ok(['.env', '.env.local', '.env.production', 'C:\\p\\.env', '/a/b/.ENV', 'prod.env', '/x/.env.example'].every(M.isEnvFile) && !['env.ts', '.environment', 'a/.envrc', 'readme.md', '/x/dotenv.js'].some(M.isEnvFile), 'dosya adı tanıma');
    const txt = ['# yorum KEY=1', 'API_URL=https://x.test', 'export TOKEN = "abc def"  ', "SINGLE='x y'", 'EMPTY=', 'NOEQ', '  SPACED=val # not', 'A.B-C=1', '=bad', 'PWD=a#b'].join('\n');
    const r = M.envValueRanges(txt);
    const at = (l) => r.find((x) => x.line === l);
    const sl = (l) => { const x = at(l); return x ? txt.split('\n')[l - 1].slice(x.start - 1, x.end - 1) : null; };
    ok(sl(1) === null && sl(5) === null && sl(6) === null && sl(9) === null, 'yorum, boş değer, = olmayan ve anahtarsız satırlar atlanır');
    ok(sl(2) === 'https://x.test' && sl(3) === '"abc def"' && sl(4) === "'x y'", 'düz, export+boşluklu ve tırnaklı değerler (tırnaklar dahil)', [sl(2), sl(3), sl(4)].join('|'));
    ok(sl(7) === 'val' && sl(8) === '1' && sl(10) === 'a#b', "satır sonu yorumu maskeye girmez; # değer içindeyse kalır", [sl(7), sl(8), sl(10)].join('|'));
    ok(M.envValueRanges('A=1\r\nB=2\r\n').length === 2 && M.envValueRanges('').length === 0, 'CRLF ve boş metin');
    ok(M.envValueRanges('K=' + 'x'.repeat(6000)).length === 0, 'aşırı uzun satır atlanır');
    // bağlama: sahte editör
    const mk = (p, val) => { const ctl = { sets: [], model: { uri: { path: p }, getValue: () => val }, onModel: null, onContent: null, disposed: null };
      const ed = { createDecorationsCollection: () => ({ set: (d) => ctl.sets.push(d) }), getModel: () => ctl.model, onDidChangeModel: (f) => { ctl.onModel = f; }, onDidChangeModelContent: (f) => { ctl.onContent = f; }, onDidDispose: (f) => { ctl.disposed = f; } };
      return { ed, ctl }; };
    globalThis.window = { setTimeout, clearTimeout }; // dispose işleyicisi window.clearTimeout çağırır
    M.resetReveal();
    const a = mk('/w/.env', 'K=secret\nL=2');
    M.attachEnvMask(a.ed);
    const last = () => a.ctl.sets[a.ctl.sets.length - 1];
    ok(last().length === 2 && last()[0].options.inlineClassName === 'nova-env-masked' && last()[0].range.startColumn === 3 && last()[0].range.endColumn === 9, 'ilk açılışta varsayılan MASKELİ', JSON.stringify(last()));
    ok(M.isRevealed() === false && M.toggleReveal() === true && last().length === 0, 'göster: süsler kalkar');
    ok(M.toggleReveal() === false && last().length === 2, 'gizle: süsler geri gelir');
    const b = mk('/w/readme.md', 'K=secret');
    M.attachEnvMask(b.ed);
    ok(b.ctl.sets[b.ctl.sets.length - 1].length === 0, '.env olmayan dosyada maske yok');
    a.ctl.disposed(); const n = a.ctl.sets.length; M.toggleReveal(); M.toggleReveal();
    ok(a.ctl.sets.length === n, 'editör kapanınca dinleyici düşer (sızıntı yok)');
    ok(!/color: ?transparent/.test('') && /nova-env-masked \{ color: transparent/.test(rd('src/style.css')), 'CSS: metin saydam, düz çubuk');
  } finally { await vite.close(); }
  ok(/attachEnvMask\(ed\)/.test(rd('src/components/EditorArea.tsx')) && /id: 'envReveal'/.test(rd('src/services/appMenus.ts')), 'editöre ve palete bağlı');
  const txt = rd('src/i18n/uiTextHelp.ts');
  ok(['envToggle', 'envShown', 'envHidden'].every((k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nenv-mask testleri geçti');
})();
