// Komut bloğunu yeniden çalıştır (terminalBlockOps.rerunBlock, terminalMenu.buildRerunMenu) ve bağlantıları.
// Çalışma: node scripts/tests/block-rerun.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const M = await vite.ssrLoadModule('/src/services/terminalMenu.ts');
    const O = await vite.ssrLoadModule('/src/services/terminalBlockOps.ts');
    const m = M.buildRerunMenu({ hasTerminal: true });
    ok(m.map((i) => i.id).join() === 'rerun:last,rerun:view' && m[0].separatorBefore && m.every((i) => !i.disabled), 'yeniden çalıştır menüsü: son + görünüm, ayırıcı önde');
    ok(M.buildRerunMenu({ hasTerminal: false }).every((i) => i.disabled === 'noTerminal'), 'terminal yoksa pasif');
    ok(M.rerunLabelKey('last') === 'tbRerunLast' && M.rerunLabelKey('view') === 'tbRerunView', 'etiket anahtarları');
    const run = async (cmd) => {
      const sent = [], msgs = [];
      const h = cmd === undefined ? undefined : { getCommandText: () => cmd };
      await O.rerunBlock(h, 'last', (l) => { sent.push(l); }, (t, w) => msgs.push([t, !!w]));
      return { sent, msgs };
    };
    let r = await run('npm test');
    ok(r.sent.join() === 'npm test\r' && r.msgs.length === 1 && !r.msgs[0][1], 'tek satır komut kabuğa komut + Enter olarak yazılır');
    r = await run('  ls -la  ');
    ok(r.sent[0] === 'ls -la\r', 'kenar boşlukları atılır');
    r = await run('echo a\necho b');
    ok(r.sent.length === 0 && r.msgs[0][1] === true, 'çok satırlı komut gönderilmez (uyarı)');
    r = await run('echo a\rrm -rf x');
    ok(r.sent.length === 0, 'satır başı (CR) içeren komut gönderilmez');
    r = await run('a'.repeat(4001));
    ok(r.sent.length === 0, '4000 karakterden uzun komut gönderilmez');
    r = await run('   ');
    ok(r.sent.length === 0, 'boş komut gönderilmez');
    r = await run(null);
    ok(r.sent.length === 0, 'blok yoksa gönderilmez');
    r = await run(undefined);
    ok(r.sent.length === 0, 'terminal yoksa gönderilmez');
    r = await run('x'.repeat(100));
    ok(r.sent.length === 1 && r.msgs[0][0].includes('…') && r.msgs[0][0].length < 90, 'bildirimde uzun komut kısaltılır');
    const term = rd('src/components/Terminal.tsx'), at = rd('src/components/AgentTerminal.tsx'), pv = rd('src/components/PtyView.tsx');
    ok(/buildRerunMenu\(/.test(term) && /rerunBlock\(/.test(term) && /buildRerunMenu\(/.test(at) && /rerunBlock\(handleOf\(\)/.test(at), 'Terminal ve Ajanlar penceresi menüsüne bağlı');
    ok(/getCommandText/.test(pv) && /markBlockCommand\(p\.lines, p\.blk\)/.test(pv), 'PtyView: komut metni işaretçilerden okunur');
    const tx = rd('src/i18n/uiTextTerm.ts');
    ok(['tbRerunLast', 'tbRerunView', 'tbRerunDone', 'tbRerunMulti'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'yeni metinler 8 dilde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nblock-rerun testleri geçti');
})();
