// Terminal oturum kaydı (src/services/terminalRecord.ts): asciicast v2, sır maskeleme, sınırlar, menü bağlantıları.
// Çalışma: node scripts/tests/terminal-record.test.cjs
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
    const R = await vite.ssrLoadModule('/src/services/terminalRecord.ts');
    const fake = 'ghp_' + 'A'.repeat(36); // sahte, çalışmaz; kaynağa düz yazılmaz
    const r = new R.TerminalRecorder(1000);
    r.push('hello ', 1100); r.push('world\r\n', 1200); r.push('token=' + fake.slice(0, 20), 1500); r.push(fake.slice(20) + '\r\n', 1600); r.push('bitti\r\n', 2000);
    ok(r.size === 5, 'olaylar sayılır');
    const o = r.finish(120, 30, 1700000000000);
    const lines = o.cast.trim().split('\n');
    const head = JSON.parse(lines[0]);
    ok(head.version === 2 && head.width === 120 && head.height === 30 && head.timestamp === 1700000000, 'asciicast v2 başlığı');
    const evs = lines.slice(1).map((l) => JSON.parse(l));
    ok(evs.every((e) => e.length === 3 && e[1] === 'o' && typeof e[0] === 'number'), 'olaylar [süre,"o",veri]');
    ok(evs[0][2] === 'hello world\r\n' && evs[0][0] === 0.1, 'satır sonuna kadar parçalar birleşir, süre ilk parçanın zamanı');
    ok(!o.cast.includes(fake) && !o.cast.includes(fake.slice(0, 20) + fake.slice(20)) && o.masked >= 1 && /«gizli»/.test(o.cast), 'iki parçaya bölünmüş sır da maskelenir', o.cast);
    ok(evs[evs.length - 1][2] === 'bitti\r\n' && evs[evs.length - 1][0] === 1, 'sonraki satır zamanı korunur');
    const dash = '-'.repeat(5); // sahte anahtar bloğu çalışma anında kurulur (kaynakta sır deseni yok)
    const pem = [dash + 'BEGIN PRIVATE' + ' KEY' + dash, 'AAAA', 'BBBB', dash + 'END PRIVATE' + ' KEY' + dash];
    const r2 = new R.TerminalRecorder(0); pem.forEach((l, i) => r2.push(l + '\n', i * 10)); r2.push('ok\n', 100);
    const o2 = r2.finish(80, 24, 0);
    ok(!/AAAA|BBBB/.test(o2.cast) && /ok/.test(o2.cast), 'çok satırlı özel anahtar bloğu maskelenir, sonrası kalır');
    const big = new R.TerminalRecorder(0); big.push('x'.repeat(R.REC_MAX_BYTES), 1); big.push('y', 2);
    ok(big.full === true && big.size === 1 || big.size === 0, 'bayt sınırı aşılınca kayıt dolar');
    const many = new R.TerminalRecorder(0); for (let i = 0; i < R.REC_MAX_EVENTS + 5; i++) many.push('a', i);
    ok(many.full && many.size === R.REC_MAX_EVENTS, 'olay sınırı');
    const e = new R.TerminalRecorder(0); e.push('', 1);
    ok(e.size === 0, 'boş veri eklenmez');
    ok(new R.TerminalRecorder(0).finish(NaN, 0, 0).cast.startsWith('{"version":2,"width":80,"height":24'), 'geçersiz boyut güvenli varsayılana düşer');
    ok(R.castFileName('PowerShell 7', new Date(2026, 11, 25, 9, 5)) === 'powershell-7-2026-12-25-0905.cast', 'dosya adı');
    const pv = rd('src/components/PtyView.tsx');
    ok(/rec\?\.push\(d, Date\.now\(\)\)/.test(pv) && !/rec\?\.push\([^)]*onData/.test(pv), 'yalnız PTY çıktısı kaydedilir (yazılan tuşlar değil)');
    ok(/toggleRecording\(/.test(rd('src/components/Terminal.tsx')) && /toggleRecording\(/.test(rd('src/components/AgentTerminal.tsx')), 'iki terminal menüsüne bağlı');
    const tx = rd('src/i18n/uiTextTerm.ts');
    ok(['tbRecStart', 'tbRecStop', 'tbRecStarted', 'tbRecSaved', 'tbRecFull', 'tbRecEmpty'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'kayıt metinleri 8 dilde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nterminal-record testleri geçti');
})();
