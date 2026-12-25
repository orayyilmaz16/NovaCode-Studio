// Terminal kaydı oynatıcısı: src/services/castPlayer.ts (asciicast v2 ayrıştırma, sınırlar, zamanlama) + CastView bağlantıları.
// Çalışma: node scripts/tests/cast-player.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const C = await vite.ssrLoadModule('/src/services/castPlayer.ts');
    const head = JSON.stringify({ version: 2, width: 100, height: 30 });
    const ev = (t, k, d) => JSON.stringify([t, k, d]);
    let c = C.parseCast([head, ev(0.1, 'o', 'a'), ev(0.5, 'i', 'gizli'), ev(1.2, 'o', 'b\r\n'), '', 'bozuk{', ev('x', 'o', 'c'), ev(-1, 'o', 'd'), ev(1.0, 'o', 'geri')].join('\n'));
    ok(c && c.width === 100 && c.height === 30 && c.events.length === 3 && c.skipped === 3, 'başlık okunur; yalnız çıktı olayları, bozuk satırlar sayılır', JSON.stringify(c));
    ok(c.events[2].t === 1.2 && c.duration === 1.2, 'geriye giden zaman düzeltilir');
    ok(!c.events.some((e) => e.d === 'gizli'), 'girdi ("i") olayları oynatılmaz');
    ok(C.parseCast('') === null && C.parseCast('{bozuk') === null && C.parseCast(JSON.stringify({ version: 1 })) === null && C.parseCast(head) === null && C.parseCast(5) === null, 'geçersiz başlık / sürüm / olaysız → null');
    c = C.parseCast([JSON.stringify({ version: 2, width: 99999, height: -4 }), ev(0, 'o', 'x')].join('\n'));
    ok(c.width === 500 && c.height === 1, 'boyutlar sınırlanır');
    c = C.parseCast([JSON.stringify({ version: 2 }), ev(0, 'o', 'x')].join('\n'));
    ok(c.width === 80 && c.height === 24, 'boyut yoksa 80x24');
    ok(C.parseCast(head + '\n' + ev(0, 'o', 'x'.repeat(C.CAST_MAX_CHARS))) === null, 'boyut sınırı aşılınca reddedilir');
    const many = [head]; for (let i = 0; i < C.CAST_MAX_EVENTS + 5; i++) many.push(ev(i, 'o', 'x'));
    c = C.parseCast(many.join('\n'));
    ok(c.events.length === C.CAST_MAX_EVENTS && c.skipped === 5, 'olay sayısı sınırlanır');
    const e = [{ t: 0, d: '' }, { t: 0.5, d: '' }, { t: 60, d: '' }];
    ok(C.gapBefore(e, 0) === 0 && C.gapBefore(e, 1) === 0.5 && C.gapBefore(e, 2) === C.CAST_IDLE_CAP && C.gapBefore(e, 9) === 0 && C.playDuration(e) === 0.5 + C.CAST_IDLE_CAP, 'uzun boşluklar kısaltılır; süre buna göre');
    // Kaydedici çıktısı oynatıcıda okunur (gidiş-dönüş)
    const R = await vite.ssrLoadModule('/src/services/terminalRecord.ts');
    const rec = new R.TerminalRecorder(1000); rec.push('merhaba\r\n', 1100); rec.push('dünya\r\n', 1600);
    const back = C.parseCast(rec.finish(90, 20, 1000).cast);
    ok(back && back.width === 90 && back.height === 20 && back.events.length === 2 && back.events[1].d === 'dünya\r\n', 'kaydedicinin .cast çıktısı oynatıcıda okunur');
    const v = fs.readFileSync(path.join(root, 'src/components/CastView.tsx'), 'utf8');
    ok(/disableStdin: true/.test(v) && /parseCast\(r\)/.test(v) && /maxBytes: CAST_MAX_CHARS/.test(v) && !/innerHTML/.test(v) && /term\.current\.reset\(\)/.test(v) && /x\.dispose\(\)/.test(v), 'görünüm: salt okunur, sınırlı okuma, sarmada sıfırlama, temizlik');
    ok(/\\\.cast\$\/i\.test\(activeFile\.name\)/.test(fs.readFileSync(path.join(root, 'src/components/EditorArea.tsx'), 'utf8')), 'EditorArea .cast için oynatıcıyı açar');
    const tx = fs.readFileSync(path.join(root, 'src/i18n/uiTextViewExtra.ts'), 'utf8');
    ok(['castLoading', 'castErrRead', 'castErrFormat', 'castPlay', 'castPause', 'castRestart', 'castSeek', 'castSpeed', 'castSkipped'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\ncast-player testleri geçti');
})();
