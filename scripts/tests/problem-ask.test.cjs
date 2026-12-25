// Sorunlar paneli "yapay zekâ ile açıkla/düzelt" (src/services/problemAsk.ts, ProblemsPanel.tsx).
// Çalıştırma: node scripts/tests/problem-ask.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const fakeToken = 'gh' + 'p_' + 'a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8';
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const A = await vite.ssrLoadModule('/src/services/problemAsk.ts');
    const text = Array.from({ length: 10 }, (_, i) => `satir ${i + 1}`).join('\n');
    const ex = A.excerptLines(text, 5);
    ok(ex.split('\n').length === 7 && ex.includes('> 5: satir 5') && ex.includes('  2: satir 2') && ex.includes('  8: satir 8') && !ex.includes('satir 9'), 'çevre ±3 satır, hata satırı işaretli', ex);
    ok(A.excerptLines(text, 1).split('\n').length === 4 && A.excerptLines(text, 10).split('\n').length === 4, 'dosya başı/sonu sınırları');
    ok(A.excerptLines(text, 99) === '' && A.excerptLines(text, 0) === '' && A.excerptLines('', 1) === '' && A.excerptLines(text, 1.5) === '', 'aralık dışı / boş / geçersiz satır → boş');
    ok(A.excerptLines('a\r\nb\r\nc', 2).includes('> 2: b'), 'CRLF');
    ok(A.excerptLines('x'.repeat(1000), 1).length < 260, 'uzun satır kısaltılır');
    for (const p of ['/p/.env', 'C:\\p\\.env.local', '/p/id_rsa', '/p/k/server.pem', '/p/a.key', '/p/.npmrc', '/p/credentials.json']) ok(A.isSecretLikePath(p), 'gizli yol: ' + p);
    for (const p of ['/p/src/env.ts', '/p/src/keyboard.ts', '/p/README.md', '/p/a.keys.md']) ok(!A.isSecretLikePath(p), 'gizli değil: ' + p);
    const pr = A.buildProblemPrompt('Açıkla.', { path: 'x', line: 3, col: 7, severity: 'error', message: 'Cannot find\n name   foo', source: 'ts', code: '2304' }, 'src/a.ts', A.excerptLines(text, 3));
    ok(pr.startsWith('Açıkla.\n\nsrc/a.ts:3:7 error (ts 2304)\nCannot find name foo') && pr.includes('> 3: satir 3'), 'istem biçimi', pr);
    const sec = A.buildProblemPrompt('x', { path: 'x', line: 1, col: 1, severity: 'error', message: 'token ' + fakeToken }, 'a.ts', 'const t = "' + fakeToken + '"\n```');
    ok(!sec.includes(fakeToken) && !/```\n.*```[^\n]/.test(sec), 'sırlar maskelenir, iç çit etkisiz');
    ok(!A.buildProblemPrompt('x', { path: 'x', line: 1, col: 1, severity: 'error', message: 'm' }, 'a.ts', '').includes('```'), 'çevre yoksa kod bloğu yok');
    ok(A.buildProblemPrompt('x', { path: 'x', line: 1, col: 1, severity: 'error', message: 'm'.repeat(2000) }, 'a.ts', '').length < 800, 'uzun ileti kısaltılır');

    const pp = fs.readFileSync(path.join(root, 'src/components/ProblemsPanel.tsx'), 'utf8');
    ok(/isSecretLikePath\(p\.path\)/.test(pp) && /askAssistant\(buildProblemPrompt/.test(pp) && /kind === 'fix' \? 'agent' : 'ask'/.test(pp), 'panel: gizli dosya atlanır, açıklama = sohbet kipi, düzeltme = ajan');
    ok(/data-problem-explain/.test(pp) && /data-problem-fix/.test(pp) && /severity === 'error' \|\| p\.severity === 'warning'/.test(pp), 'panel: yalnız hata/uyarıda düğmeler');
    const tx = fs.readFileSync(path.join(root, 'src/i18n/uiTextScm.ts'), 'utf8');
    ok(['pnlProbExplain', 'pnlProbFix', 'pnlProbExplainPrompt', 'pnlProbFixPrompt'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nproblem-ask testleri geçti');
})();
