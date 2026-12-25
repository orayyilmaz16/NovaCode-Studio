// Terminal çıktısından hata ayıklama (G72): src/services/terminalAsk.ts extractErrors + Terminal.tsx bağlantısı. Çalıştırma: node scripts/tests/terminal-errors.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const { extractErrors: x } = await vite.ssrLoadModule('/src/services/terminalAsk.ts');
    const log = ['> build', 'compiling a.ts', 'compiling b.ts', 'src/a.ts(3,1): error TS2304: Cannot find name foo', '  at line 3', 'compiling c.ts', 'compiling d.ts', 'compiling e.ts', 'compiling f.ts', 'npm ERR! code ELIFECYCLE', 'npm ERR! exit 1', 'bitti'].join('\n');
    const d = x(log);
    ok(d.matched === 3 && d.total === 12, 'eşleşen ve toplam satır sayısı', JSON.stringify(d));
    ok(d.text.includes('error TS2304') && d.text.includes('compiling b.ts') && d.text.includes('  at line 3') && d.text.includes('npm ERR! exit 1') && !d.text.includes('compiling d.ts'), 'eşleşme ±1 satır bağlamla gelir, alakasız satırlar atılır', d.text);
    ok(d.text.split('\n').includes('…'), 'kopuk aralıklar … ile ayrılır');
    ok(x('a\nb\nc').matched === 0 && x('a\nb\nc').text === 'a\nb\nc', 'eşleşme yoksa son satırlar');
    ok(x(Array.from({ length: 30 }, (_, i) => 'satir ' + i).join('\n')).text.split('\n').length === 10, 'eşleşme yoksa en çok son 10 satır');
    ok(x(Array.from({ length: 500 }, (_, i) => 'error ' + i).join('\n')).text.split('\n').length === 60, 'en çok 60 satır');
    ok(x('').text === '' && x('\n\n').total === 0, 'boş çıktı');
    ok(x('Hata: dosya yok').matched === 1 && x('FAILED tests/a').matched === 1 && x('✗ test 1').matched === 1 && x('ENOENT: no such file').matched === 1 && x('Traceback (most recent call last):').matched === 1, 'yaygın hata kalıpları (TR/EN, ENOENT, Traceback, ✗)');
    ok(x('errorless run, no problem').matched === 0 && x('terrorist').matched === 0, 'kelime sınırı: "errorless"/"terrorist" eşleşmez');
    ok(x('a'.repeat(5000) + ' error').text.length <= 500, 'uzun satır kırpılır');
    const tm = fs.readFileSync(path.join(root, 'src/components/Terminal.tsx'), 'utf8');
    ok(/extractErrors\(f\.output\)/.test(tm) && /navigator\.clipboard\?\.writeText\(d\.text\)/.test(tm) && /data-term-copy-errors/.test(tm) && !/askAssistant\([^)]*extractErrors/.test(tm), 'terminal: yerel kopyalama, ağ/model çağrısı yok');
    const tx = fs.readFileSync(path.join(root, 'src/i18n/uiTextShellInt.ts'), 'utf8');
    ok(['tsErrDigestBtn', 'tsErrDigestTip', 'tsErrDigestDone'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nterminal-errors testleri geçti');
})();
