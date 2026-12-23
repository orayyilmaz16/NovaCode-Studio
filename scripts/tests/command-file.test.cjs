// Şablonu .nova/commands/<ad>.md olarak yazma: ana süreç yazıcısı (electron/ai/command-file.cjs, gerçek geçici klasörde), renderer servisi
// (src/services/commandFile.ts), IPC/preload/tip bağları. Çalıştırma: node scripts/tests/command-file.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const W = require('../../electron/ai/command-file.cjs');
(async () => {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-cmd-'));
  const req = (o) => W.writeCommandFile({ root: ws, trusted: true, name: 'incele', text: 'Şunu incele: {{selection}}', ...o });
  try {
    ok(req({ root: null }).error === 'no-workspace' && req({ root: undefined }).error === 'no-workspace', 'klasör yoksa reddedilir');
    ok(req({ trusted: false }).error === 'untrusted' && !fs.existsSync(path.join(ws, '.nova')), 'güvenilmeyen klasöre hiçbir şey yazılmaz (.nova bile oluşmaz)');
    for (const bad of ['', 'A', 'Kod İncele', '../x', 'a/b', 'a\\b', '.gizli', 'x'.repeat(33), 'new', 'ask', 'agent', 'test', 5, null, { a: 1 }]) {
      if (req({ name: bad }).error !== 'bad-name') ok(false, `ad reddedilmeli: ${JSON.stringify(bad)}`);
    }
    ok(true, 'ad doğrulaması: boş, büyük harf, boşluk, yol ayracı, nokta başı, uzun, yerleşik komut ve tür dışı reddedilir');
    ok(req({ text: '' }).error === 'bad-text' && req({ text: '   ' }).error === 'bad-text' && req({ text: 5 }).error === 'bad-text' && req({ text: 'x'.repeat(W.MAX_TEXT + 1) }).error === 'bad-text' && req({ text: 'a\u0000b' }).error === 'bad-text', 'metin: boş, tür dışı, çok uzun ve NUL reddedilir');
    ok(!fs.existsSync(path.join(ws, '.nova')), 'reddedilen isteklerde klasör oluşmaz');

    let r = req({});
    const file = path.join(ws, '.nova', 'commands', 'incele.md');
    ok(r.success === true && r.rel === '.nova/commands/incele.md' && r.overwritten === false && fs.readFileSync(file, 'utf8') === 'Şunu incele: {{selection}}\n', 'yeni dosya yazılır (göreli yol döner, mutlak yol sızmaz)');
    ok(!/[A-Za-z]:\\|\/Users\//.test(JSON.stringify(r)), 'yanıtta mutlak yol yok');
    r = req({ text: 'başka' });
    ok(r.success === false && r.error === 'exists' && fs.readFileSync(file, 'utf8').startsWith('Şunu'), 'var olan dosya onaysız ezilmez');
    ok(req({ text: 'başka', overwrite: 'true' }).error === 'exists' && req({ text: 'başka', overwrite: 1 }).error === 'exists', 'overwrite yalnız === true kabul edilir');
    r = req({ text: 'başka\r\nsatır', overwrite: true });
    ok(r.success && r.overwritten === true && fs.readFileSync(file, 'utf8') === 'başka\nsatır\n', 'overwrite: true ile atomik üzerine yazılır, CRLF -> LF');
    ok(fs.readdirSync(path.join(ws, '.nova', 'commands')).every((f) => !f.endsWith('.tmp')), 'geçici dosya bırakılmaz');
    // ai:commands okuyucusunun beklediği dosya adı biçimi
    ok(/^[\w-]{1,40}\.md$/.test(path.basename(file)), 'dosya adı ai:commands okuyucusunun süzgecine uyar');

    // Sembolik bağ / dosya engelleri
    const ws2 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-cmd2-'));
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-out-'));
    try {
      fs.writeFileSync(path.join(ws2, '.nova'), 'dosya');
      ok(req({ root: ws2 }).error === 'bad-dir', '.nova bir dosyaysa reddedilir');
      fs.rmSync(path.join(ws2, '.nova'));
      let linked = true;
      try { fs.symlinkSync(out, path.join(ws2, '.nova'), 'junction'); } catch { linked = false; }
      if (linked) {
        ok(req({ root: ws2 }).error === 'bad-dir' && fs.readdirSync(out).length === 0, '.nova sembolik bağ/junction ise klasör dışına yazılmaz');
        fs.rmSync(path.join(ws2, '.nova'), { recursive: false, force: true });
      } else console.log('atla  sembolik bağ oluşturulamadı (yetki yok)');
      fs.mkdirSync(path.join(ws2, '.nova', 'commands'), { recursive: true });
      fs.writeFileSync(path.join(out, 'hedef.md'), 'dış');
      let fl = true;
      try { fs.symlinkSync(path.join(out, 'hedef.md'), path.join(ws2, '.nova', 'commands', 'bag.md'), 'file'); } catch { fl = false; }
      if (fl) ok(req({ root: ws2, name: 'bag', overwrite: true }).error === 'bad-target' && fs.readFileSync(path.join(out, 'hedef.md'), 'utf8') === 'dış', 'hedef sembolik bağsa (overwrite olsa bile) yazılmaz');
      else console.log('atla  dosya sembolik bağı oluşturulamadı (yetki yok)');
    } finally { fs.rmSync(ws2, { recursive: true, force: true }); fs.rmSync(out, { recursive: true, force: true }); }

    // Ana süreç bağı
    const ai = rd('electron/ai/ai.cjs');
    ok(/ipcMain\.handle\('ai:commandWrite', \(_e, req\) => \{[\s\S]{0,400}writeCommandFile\(\{ root, trusted: !!root && isTrustedFolder\(root\)/.test(ai) && /typeof req === 'object'/.test(ai), 'ai:commandWrite: kök ana süreçten, güven denetimi, girdi türü doğrulaması');
    ok(/commandWrite: \(req\) => ipcRenderer\.invoke\('ai:commandWrite', req\)/.test(rd('electron-preload.cjs')) && /commandWrite: \(req:/.test(rd('src/types.ts')), 'preload ve tip tanımı');
    ok(!/o\.(path|dir|root)\b/.test(ai.slice(ai.indexOf("'ai:commandWrite'"), ai.indexOf("'ai:commandWrite'") + 500)), 'ai:commandWrite: renderer isteğinden yol/kök alınmaz (yalnız ad, metin, overwrite)');

    // Renderer servisi
    const { createServer } = await import('vite');
    const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
    try {
      const C = await vite.ssrLoadModule('/src/services/commandFile.ts');
      const calls = [];
      const mk = (replies) => ({ commandWrite: async (q) => { calls.push(q); return replies.shift(); } });
      let r1 = await C.writeCommand(mk([{ success: true, rel: '.nova/commands/a.md', overwritten: false }]), 'Kod İncele', 'metin', () => true);
      ok(r1.ok && calls[0].name === 'kod-incele' && calls[0].text === 'metin' && calls[0].overwrite === undefined, 'servis: ad slug yapılır, ilk istek overwrite\'sız');
      calls.length = 0;
      r1 = await C.writeCommand(mk([{ success: false, error: 'exists' }, { success: true, rel: 'r', overwritten: true }]), 'a', 'm', () => true);
      ok(r1.ok && r1.overwritten && calls.length === 2 && calls[1].overwrite === true, 'servis: var olan dosya onaylanınca ikinci istek overwrite:true');
      calls.length = 0;
      r1 = await C.writeCommand(mk([{ success: false, error: 'exists' }]), 'a', 'm', () => false);
      ok(!r1.ok && r1.error === 'cancelled' && calls.length === 1, 'servis: onay verilmezse ikinci istek gönderilmez');
      calls.length = 0;
      ok((await C.writeCommand(mk([]), 'new', 'm', () => true)).error === 'bad-name' && (await C.writeCommand(mk([]), '', 'm', () => true)).error === 'bad-name' && calls.length === 0, 'servis: yerleşik/boş ad ana sürece gitmez');
      ok((await C.writeCommand(mk([]), 'a', '  ', () => true)).error === 'bad-text', 'servis: boş metin ana sürece gitmez');
      ok((await C.writeCommand(mk([]), 'a', 'pass' + 'word=' + 'abcdefghij', () => true)).error === 'secret' && calls.length === 0, 'servis: gizli değer içeren metin klasöre yazılmaz');
      ok((await C.writeCommand(undefined, 'a', 'm', () => true)).error === 'unavailable', 'servis: API yoksa (web) güvenle reddeder');
      ok(Object.keys(C.COMMAND_ERR_KEY).every((k) => /^(aix|ax)\w+$/.test(C.COMMAND_ERR_KEY[k])), 'her hata kodunun metin anahtarı var');
    } finally { await vite.close(); }
    const dict = rd('src/i18n/uiTextAiChat.ts') + rd('src/i18n/uiTextAiTools.ts');
    ok(['aixCmdNoWs', 'aixCmdUntrusted', 'aixCmdBadDir', 'aixCmdFail', 'aixCmdSecret', 'aixOverwrite', 'aixToFolder', 'aixToFolderDone', 'axErrName', 'axErrText'].every((k) => new RegExp(`\\b${k}: \\{`).test(dict)), 'hata/onay metinleri sözlükte');
  } finally { fs.rmSync(ws, { recursive: true, force: true }); }
  console.log(fails ? `\n${fails} hata` : '\ncommand-file testleri geçti');
})();
