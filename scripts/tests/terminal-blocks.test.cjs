// Terminal: komut bloğu (kopyala/kaydet), sarılmış satırlarda bağlantılar ve geniş karakterlerde hücre bazlı konumlar.
// xterm yerine sahte tampon kullanılır (hücre/sarma/doldurma davranışı xterm'i taklit eder). Çalıştırma: node scripts/tests/terminal-blocks.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const Module = require('module');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

// ---- Sahte xterm tamponu ----
const isWide = (cp) => (cp >= 0x1100 && cp <= 0x115f) || (cp >= 0x2e80 && cp <= 0xa4cf) || (cp >= 0xac00 && cp <= 0xd7a3) || (cp >= 0xff00 && cp <= 0xff60) || (cp >= 0x1f300 && cp <= 0x1faff);
/** Metni `cols` sütunluk satırlara yazar; geniş karakter satır sonuna sığmazsa xterm gibi kalan hücreyi boş bırakıp sonraki satıra geçer. */
function layout(text, cols) {
  const rows = [{ cells: [], wrapped: false }];
  const cur = () => rows[rows.length - 1];
  for (const ch of text) {
    const w = isWide(ch.codePointAt(0)) ? 2 : 1;
    if (cur().cells.length + w > cols) {
      while (cur().cells.length < cols) cur().cells.push({ chars: '', width: 1 });
      rows.push({ cells: [], wrapped: true });
    }
    cur().cells.push({ chars: ch, width: w });
    if (w === 2) cur().cells.push({ chars: '', width: 0 });
  }
  return rows;
}
function makeBuffer(rowDefs, cols) {
  const rows = rowDefs.map((r) => {
    const cells = r.cells.slice();
    while (cells.length < cols) cells.push({ chars: '', width: 1 });
    return { cells, wrapped: r.wrapped };
  });
  const line = (r) => ({
    isWrapped: r.wrapped,
    length: cols,
    translateToString(trim) {
      let s = '';
      for (let x = 0; x < cols;) { const c = r.cells[x]; s += c.chars || ' '; x += c.width || 1; }
      return trim ? s.replace(/\s+$/, '') : s;
    },
    getCell(x) { const c = r.cells[x]; return c ? { getChars: () => c.chars, getWidth: () => c.width } : undefined; }
  });
  return { length: rows.length, getLine: (i) => (rows[i] ? line(rows[i]) : undefined) };
}
const bufOf = (texts, cols) => makeBuffer(texts.flatMap((t) => layout(t, cols)), cols);

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const S = await vite.ssrLoadModule('/src/services/terminalSearch.ts');
    const B = await vite.ssrLoadModule('/src/services/terminalBuffer.ts');
    const L = await vite.ssrLoadModule('/src/services/terminalLinks.ts');
    const E = await vite.ssrLoadModule('/src/services/terminalExport.ts');

    // ---- Öğe 3a: sarılmış satırda yol:satır bağlantısı ----
    {
      const buf = bufOf(['see src/components/Terminal.tsx:45:7 now'], 12); // 12 sütunda üç satıra sarılır
      ok(buf.length === 4 && buf.getLine(1).isWrapped, 'kontrol: metin dört tampon satırına sarıldı', String(buf.length));
      const l0 = B.logicalAt(buf, 2);
      ok(l0 && l0.text === 'see src/components/Terminal.tsx:45:7 now' && l0.rows.join() === '0,1,2,3', 'logicalAt: sarılmış parçalar birleşik, satır sırası mutlak');
      const links = L.findLinks(l0);
      ok(links.length === 1 && links[0].kind === 'file' && links[0].path === 'src/components/Terminal.tsx' && links[0].line === 45, 'sarılmış yol: dosya ve satır doğru ayrıştı', JSON.stringify(links));
      const k = links[0];
      ok(k.start.y === 1 && k.start.x === 5 && k.end.y === 3 && k.end.x === 12, 'aralık birden çok satıra yayılır (1 tabanlı, son dahil)', JSON.stringify(k));
      ok([1, 2, 3].every((y) => L.linkTouchesRow(k, y)) && !L.linkTouchesRow(k, 4), 'bağlantı kapsadığı her satırda sunulur');
      ok(B.logicalAt(buf, 0).text === l0.text && B.logicalAt(buf, 3).rows.join() === '0,1,2,3', 'sarılmış satırın herhangi bir parçasından aynı mantıksal satıra ulaşılır');
      ok(B.logicalAt(buf, -1) === null && B.logicalAt(buf, 99) === null, 'aralık dışı satır null');
      const url = L.findLinks(B.logicalAt(bufOf(['open http://localhost:5173/a/b?x=1 ok'], 14), 0));
      ok(url.length === 1 && url[0].kind === 'url' && url[0].text === 'http://localhost:5173/a/b?x=1' && url[0].end.y > url[0].start.y, 'sarılmış adres tek bağlantı');
      ok(L.findLinks({ text: '', rows: [0], starts: [0] }).length === 0, 'boş satırda bağlantı yok');
      ok(L.findLinks(B.logicalAt(bufOf(['https://a.example/x.js:3 x'], 40), 0)).every((x) => x.kind === 'url'), 'adresin içindeki x.js:3 ayrıca dosya bağlantısı sayılmaz');
    }

    // ---- Öğe 3b: geniş karakterde bağlantı konumu hücre bazlı ----
    {
      const buf = bufOf(['日本語abc src/a.ts:12 end'], 40);
      const l = B.logicalAt(buf, 0);
      ok(l.text === '日本語abc src/a.ts:12 end' && !!l.cols && !!l.cw, 'geniş karakterli satır hücre bazlı okundu');
      const k = L.findLinks(l)[0];
      // 日本語 = 6 hücre, abc = 3, boşluk = 1 -> yol 10. sütundan (0 tabanlı) başlar: x=11; "src/a.ts:12" 11 karakter -> son x=21
      ok(k.start.x === 11 && k.end.x === 21 && k.start.y === 1 && k.end.y === 1, 'bağlantı geniş karakterlerden sonra kaymaz (dizge indeksi 5 olurdu)', JSON.stringify(k));
      const plain = L.findLinks(B.logicalAt(bufOf(['abc src/a.ts:12'], 40), 0))[0];
      ok(plain.start.x === 5 && plain.end.x === 15, 'ASCII satırda konum değişmedi (hızlı yol)');
      const emoji = B.logicalAt(bufOf(['a😀 b.ts:3'], 40), 0);
      const ek = L.findLinks(emoji)[0];
      ok(emoji.text === 'a😀 b.ts:3' && ek.start.x === 5, 'emoji (2 hücre, 2 UTF-16 birimi) sonrası konum doğru', JSON.stringify(ek));
    }

    // ---- Öğe 3c: arama/seçim ofsetleri hücre bazlı (geniş + sarılmış + doldurma hücresi) ----
    {
      // 5 sütun: "ab日" ilk satıra sığar (4 hücre), "本" yalnız 1 hücre kaldığı için sonraki satıra geçer (5. hücre doldurma)
      const buf = bufOf(['ab日本語cd'], 5);
      ok(buf.length === 3, 'kontrol: üç satır', String(buf.length));
      const l = B.logicalAt(buf, 1);
      ok(l.text === 'ab日本語cd', 'doldurma hücresi metne girmez (araya boşluk karışmaz)', JSON.stringify(l.text));
      const r1 = S.findInLines([l.text], '日本');
      ok(r1.matches.length === 1 && r1.matches[0].col === 2 && r1.matches[0].len === 2, 'dizge ofsetiyle bulunur');
      const sp = S.toBufferSpan(l, 2, 2, 5);
      ok(sp.row === 0 && sp.col === 2 && sp.length === 5, '日本 seçimi: 2 + 1 (doldurma) + 2 = 5 hücre', JSON.stringify(sp));
      const sp2 = S.toBufferSpan(l, 3, 2, 5); // 本語
      ok(sp2.row === 1 && sp2.col === 0 && sp2.length === 4, '本語 seçimi ikinci satırda 4 hücre', JSON.stringify(sp2));
      const sp3 = S.toBufferSpan(l, 5, 2, 5); // cd
      ok(sp3.row === 1 && sp3.col === 4 && sp3.length === 2, 'cd seçimi: satır sonundan sonraki satıra taşar (1 + 1 hücre)', JSON.stringify(sp3));
      // emoji: vekil çift
      const e = B.logicalAt(bufOf(['a😀b'], 10), 0);
      const se = S.toBufferSpan(e, 1, 2, 10);
      ok(se.col === 1 && se.length === 2, '😀 (2 birim) tek geniş karakter: 2 hücre', JSON.stringify(se));
      const sb = S.toBufferSpan(e, 3, 1, 10);
      ok(sb.col === 3 && sb.length === 1, 'emojiden sonraki "b" 3. hücrede', JSON.stringify(sb));
      // ASCII sarılmış: eski davranış korunur
      const a = B.logicalAt(bufOf(['0123456789abcdefghij12'], 10), 0);
      const sa = S.toBufferSpan(a, 8, 4, 10);
      ok(sa.row === 0 && sa.col === 8 && sa.length === 4, 'ASCII sarılmış satırda seçim uzunluğu eskisi gibi', JSON.stringify(sa));
      ok(S.toBufferSpan({ text: 'x', rows: [3], starts: [0] }, 0, 1, 80).length === 1, 'hücre bilgisi yoksa uzunluk dizge uzunluğudur');
    }

    // ---- Öğe 1: komut blokları ----
    {
      const cols = 30;
      const buf = bufOf(['PS> ls', 'a.txt', 'b.txt', 'PS> echo hi', 'hi', 'PS> '], cols);
      const lines = B.readLogical(buf);
      const marks = [0, 3];
      ok(B.extractBlock(lines, marks, { which: 'last', cursorRow: 5 }) === 'hi', 'son komutun çıktısı: alttaki istem satırı atılır');
      ok(B.extractBlock(lines, marks, { which: 'last', cursorRow: 5, withCommand: true }) === 'PS> echo hi\nhi', 'komut satırıyla birlikte istenebilir');
      ok(B.extractBlock(lines, marks, { which: 'view', viewportY: 1, cursorRow: 5 }) === 'a.txt\nb.txt', 'görünümdeki komut: 1. satırı gören komutun çıktısı');
      ok(B.extractBlock(lines, marks, { which: 'view', viewportY: 4, cursorRow: 5 }) === 'hi', 'görünüm ikinci komutta ise onun çıktısı');
      ok(B.extractBlock(lines, [], { which: 'last' }) === null, 'işaretçi yoksa null');
      ok(B.extractBlock(lines, [3], { which: 'view', viewportY: 0 }) === null, 'görünüm ilk komuttan önceyse null');
      ok(B.extractBlock(B.readLogical(bufOf(['PS> clear', 'PS> '], cols)), [0], { which: 'last', cursorRow: 1 }) === '', 'çıktısız komut boş metin döner');
      // istem olmayan imleç satırı (çalışan program çıktısı) korunur
      const run = B.readLogical(bufOf(['PS> build', 'compiling...'], cols));
      ok(B.extractBlock(run, [0], { which: 'last', cursorRow: 1 }) === 'compiling...', 'imleç satırı istem değilse çıktıdan atılmaz');
      // uzun komut sarılır, işaretçi devam satırındadır (Enter'da imleç son parçada)
      const wrapBuf = bufOf(['PS> ' + 'x'.repeat(40), 'sonuc', 'PS> '], cols);
      const wl = B.readLogical(wrapBuf);
      ok(wl.length === 3 && B.extractBlock(wl, [1], { which: 'last', cursorRow: 3 }) === 'sonuc', 'sarılmış komutun işaretçisi devam satırında olsa da blok doğru');
      // aynı mantıksal satıra düşen yinelenen işaretçiler tek blok
      ok(B.commandBlocks(wl, [0, 1]).length === 1, 'aynı komuta ait iki işaretçi tek blok sayılır');
      ok(B.commandBlocks([], [0]).length === 0, 'boş tamponda blok yok');
      // sondaki boşluk ve boş satırlar
      const pad = B.readLogical(bufOf(['PS> x', 'cikti   ', '', '', 'PS> '], cols));
      ok(B.extractBlock(pad, [0], { which: 'last', cursorRow: 4 }) === 'cikti', 'sondaki boşluk ve boş satırlar atılır');
      // dışa aktarma metni
      ok(B.bufferText(bufOf(['abc   ', 'x'.repeat(35), '', ''], cols)) === 'abc\n' + 'x'.repeat(35), 'bufferText: sarılmış satır tek satır, sondaki boş satırlar atılır');
      ok(B.bufferText(bufOf(['ab日本語cd'], 5)) === 'ab日本語cd', 'bufferText: doldurma hücresi dışa aktarılan metne karışmaz');
    }

    // ---- Gerçek xterm tamponu (DOM'suz çalışır): sahte tamponun varsayımlarını doğrular ----
    {
      const { Terminal } = require('@xterm/xterm');
      const write = (t, d) => new Promise((r) => t.write(d, r));
      const t1 = new Terminal({ cols: 5, rows: 6, allowProposedApi: true });
      await write(t1, 'ab日本語cd');
      const b1 = t1.buffer.active;
      const l1 = B.logicalAt(b1, 1);
      ok(l1 && l1.text === 'ab日本語cd' && l1.rows.join() === '0,1,2', 'gerçek xterm: geniş karakter + sarma + doldurma hücresi tek mantıksal satır', JSON.stringify(l1 && l1.text));
      // xterm seçimi DOM olmadan denenemez; seçim aralığı (başlangıç hücresi + hücre sayısı) tampon hücreleriyle doğrulanır
      const cellAt = (t, row, col, n) => { const w = t.cols; const idx = row * w + col + n; const c = t.buffer.active.getLine(Math.floor(idx / w)).getCell(idx % w); return c ? c.getChars() + '/' + c.getWidth() : '-'; };
      const sp = S.toBufferSpan(l1, 2, 2, t1.cols); // 日本
      ok(cellAt(t1, sp.row, sp.col, 0) === '日/2' && cellAt(t1, sp.row, sp.col, sp.length - 1) === '/0' && cellAt(t1, sp.row, sp.col, sp.length) === '語/2', 'gerçek xterm: "日本" seçimi 日\'nin ilk hücresinden 本\'nin ikinci hücresine uzanır', JSON.stringify(sp));
      const sp2 = S.toBufferSpan(l1, 3, 2, t1.cols); // 本語
      ok(cellAt(t1, sp2.row, sp2.col, 0) === '本/2' && cellAt(t1, sp2.row, sp2.col, sp2.length - 1) === '/0' && cellAt(t1, sp2.row, sp2.col, sp2.length) === 'c/1', 'gerçek xterm: "本語" seçimi', JSON.stringify(sp2));
      const t2 = new Terminal({ cols: 20, rows: 6, allowProposedApi: true });
      await write(t2, '日本語 src/a.ts:12');
      const l2 = B.logicalAt(t2.buffer.active, 0);
      const k2 = L.findLinks(l2)[0];
      ok(k2 && k2.start.x === 8 && k2.end.x === 18, 'gerçek xterm: geniş karakterlerden sonra yol bağlantısı hücre sütununda', JSON.stringify(k2));
      const t3 = new Terminal({ cols: 12, rows: 8, allowProposedApi: true });
      await write(t3, 'git sonuc: src/components/Terminal.tsx:45 hata');
      const l3 = B.logicalAt(t3.buffer.active, 1);
      const k3 = L.findLinks(l3)[0];
      ok(k3 && k3.kind === 'file' && k3.line === 45 && k3.start.y < k3.end.y, 'gerçek xterm: sarılmış yol bağlantısı çok satırlı aralık', JSON.stringify(k3));
      // komut blokları: Enter anında imleç satırına işaretçi
      const t4 = new Terminal({ cols: 40, rows: 10, allowProposedApi: true });
      const marks = [];
      await write(t4, 'PS> ls');
      marks.push(t4.registerMarker(0));
      await write(t4, '\r\na.txt\r\nb.txt\r\nPS> echo hi');
      marks.push(t4.registerMarker(0));
      await write(t4, '\r\nhi\r\nPS> ');
      const b4 = t4.buffer.active;
      const rows = marks.map((m) => m.line);
      const lines4 = B.readLogical(b4);
      ok(B.extractBlock(lines4, rows, { which: 'last', cursorRow: b4.baseY + b4.cursorY }) === 'hi', 'gerçek xterm: son komut çıktısı (istem satırı atılır)', JSON.stringify([rows, lines4.map((x) => x.text), b4.baseY + b4.cursorY, B.extractBlock(lines4, rows, { which: 'last', cursorRow: b4.baseY + b4.cursorY })]));
      ok(B.extractBlock(lines4, rows, { which: 'view', viewportY: marks[0].line, cursorRow: b4.baseY + b4.cursorY }) === 'a.txt\nb.txt', 'gerçek xterm: görünümdeki komutun çıktısı');
      // kaydırma tamponu: işaretçi satırı tamponda kaldığı sürece blok bulunur
      const t5 = new Terminal({ cols: 30, rows: 3, scrollback: 100, allowProposedApi: true });
      await write(t5, 'PS> seq');
      const m5 = t5.registerMarker(0);
      await write(t5, '\r\n' + Array.from({ length: 20 }, (_, i) => String(i + 1)).join('\r\n') + '\r\nPS> ');
      const b5 = t5.buffer.active;
      const out5 = B.extractBlock(B.readLogical(b5), [m5.line], { which: 'last', cursorRow: b5.baseY + b5.cursorY });
      ok(out5.split('\n').length === 20 && out5.startsWith('1\n2\n') && out5.endsWith('19\n20'), 'gerçek xterm: kaydırma tamponuna taşan çıktı bütün alınır', out5 && out5.slice(0, 30));
      t1.dispose(); t2.dispose(); t3.dispose(); t4.dispose(); t5.dispose();
    }

    // ---- Olası sır uyarısı ----
    {
      const j = (...p) => p.join(''); // gerçek anahtar benzeri sabitler kaynağa düz yazılmaz
      ok(E.looksSensitive(j('-----BEGIN RSA PRIV', 'ATE KEY-----\nabc')), 'özel anahtar başlığı');
      ok(E.looksSensitive(j('token gh', 'p_', 'a'.repeat(30))), 'GitHub belirteci öneki');
      ok(E.looksSensitive(j('sk', '-', 'b'.repeat(30))), 'sk- ile başlayan API anahtarı');
      ok(E.looksSensitive(j('AK', 'IA', 'ABCDEFGHIJKLMNOP')), 'AWS erişim anahtarı kimliği');
      ok(E.looksSensitive(j('ey', 'J', 'a'.repeat(12), '.', 'b'.repeat(12), '.', 'c'.repeat(8))), 'JWT');
      ok(E.looksSensitive('Authorization: Bearer ' + 'z'.repeat(30)), 'Bearer belirteci');
      ok(E.looksSensitive('DB_PASSWORD=hunter22x') && E.looksSensitive('api_key: "abcdef123456"') && E.looksSensitive('secret = s3cr3tvalue'), 'parola/anahtar atamaları');
      ok(!E.looksSensitive('npm run build\n> vite build\n3 modules transformed.\ntoken count: 5\nsk-learn kurulu'), 'olağan çıktı uyarı üretmez');
      ok(!E.looksSensitive(''), 'boş metin');
      ok(E.exportFileName('PowerShell', new Date(2026, 11, 23, 9, 5), 'output') === 'powershell-output-2026-12-23-0905.txt' && E.exportFileName('gitbash', new Date(2026, 0, 2, 3, 4)) === 'gitbash-2026-01-02-0304.txt', 'dosya adı: etiketli ve etiketsiz');
    }

    // ---- saveTextFile: renderer dosya yazmaz, ana süreç köprüsünü çağırır ----
    {
      const calls = [];
      globalThis.window = { electronAPI: { pty: { saveText: async (t, n) => { calls.push([t, n]); return { ok: true, bytes: t.length }; } } } };
      ok(await E.saveTextFile('a.txt', 'merhaba') === 'saved' && calls[0][0] === 'merhaba' && calls[0][1] === 'a.txt', 'kayıt ana süreç köprüsüne gider');
      globalThis.window.electronAPI.pty.saveText = async () => ({ ok: false, error: 'cancelled' });
      ok(await E.saveTextFile('a.txt', 'x') === 'cancelled', 'iptal ayrı sonuç');
      globalThis.window.electronAPI.pty.saveText = async () => ({ ok: false, error: 'write' });
      ok(await E.saveTextFile('a.txt', 'x') === 'failed', 'yazma hatası failed');
      globalThis.window.electronAPI.pty.saveText = async () => { throw new Error('ipc'); };
      ok(await E.saveTextFile('a.txt', 'x') === 'failed', 'IPC istisnası failed');
      delete globalThis.window;
    }

    // ---- Ana süreç: pty:saveText ----
    {
      const handlers = {};
      let dialogArgs = null;
      let pickPath = null;
      const orig = Module._load;
      Module._load = function (req, ...rest) {
        if (req === 'electron') {
          return {
            app: { on: () => {} },
            ipcMain: { handle: (n, fn) => (handlers[n] = fn) },
            BrowserWindow: { fromWebContents: () => ({ id: 1 }) },
            dialog: { showSaveDialog: async (win, opts) => { dialogArgs = { win, opts }; return pickPath ? { canceled: false, filePath: pickPath } : { canceled: true }; } }
          };
        }
        return orig.call(this, req, ...rest);
      };
      const pty = require(path.join(ROOT, 'electron/terminal/pty.cjs')); // sahte electron, işleyici içindeki require için de açık kalır
      pty.register({ getWindow: () => null, isValidPath: () => true });
      const call = (...a) => handlers['pty:saveText']({ sender: {} }, ...a);
      ok(typeof handlers['pty:saveText'] === 'function', 'pty:saveText kayıtlı');
      ok(pty.safeSaveName('../../evil.exe') === 'evil.exe.txt' && pty.safeSaveName('C:\\Windows\\x.log') === 'x.log' && pty.safeSaveName('powershell-output-2026-12-23-0905.txt') === 'powershell-output-2026-12-23-0905.txt', 'önerilen ad: yol bileşeni atılır, uzantı .txt/.log');
      ok(pty.safeSaveName('..') === 'terminal.txt' && pty.safeSaveName(5) === 'terminal.txt' && pty.safeSaveName('a b?.txt') === 'a-b-.txt', 'önerilen ad: geçersiz girdi güvenli adı verir');
      ok((await call(5, 'a.txt')).error === 'invalid' && (await call('', 'a.txt')).error === 'invalid' && (await call('a\0b', 'a.txt')).error === 'invalid' && (await call('x'.repeat(16 * 1024 * 1024 + 1), 'a.txt')).error === 'invalid', 'geçersiz metin reddedilir (tür, boş, NUL, 16 MB üstü)');
      ok(dialogArgs === null, 'geçersiz girdide kayıt penceresi açılmaz');
      pickPath = null;
      ok((await call('merhaba', 'a.txt')).error === 'cancelled' && dialogArgs.opts.defaultPath === 'a.txt' && dialogArgs.win && dialogArgs.win.id === 1, 'iptalde dosya yazılmaz; pencere gönderen pencereye bağlı');
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-term-'));
      try {
        pickPath = path.join(dir, 'cikti');
        const r = await call('sonuç: çıktı\n', 'x.txt');
        ok(r.ok === true && fs.readFileSync(path.join(dir, 'cikti.txt'), 'utf8') === 'sonuç: çıktı\n' && r.bytes === Buffer.byteLength('sonuç: çıktı\n'), 'uzantısız seçimde .txt eklenir, içerik UTF-8 yazılır');
        pickPath = path.join(dir, 'k.log');
        ok((await call('log', 'x.txt')).ok === true && fs.readFileSync(path.join(dir, 'k.log'), 'utf8') === 'log', '.log seçimi korunur');
        pickPath = path.join(dir, 'yok-klasor', 'a.txt');
        ok((await call('x', 'x.txt')).error === 'write', 'yazma hatası write döner (istisna sızmaz)');
      } finally { fs.rmSync(dir, { recursive: true, force: true }); Module._load = orig; }
    }

    // ---- Bağlar (kaynak denetimi) ----
    {
      const pre = read('electron-preload.cjs');
      ok(/saveText: \(text, name\) => ipcRenderer\.invoke\('pty:saveText', String\(text\), String\(name\)\)/.test(pre), 'preload yalnız saveText köprüsünü açar');
      const pt = read('electron/terminal/pty.cjs');
      ok(/showSaveDialog/.test(pt) && /typeof text !== 'string'/.test(pt) && /MAX_SAVE/.test(pt), 'ana süreç kayıt penceresi + girdi doğrulaması');
      const term = read('src/components/Terminal.tsx');
      ok(/saveTextFile\(/.test(term) && !/downloadText/.test(term), 'Terminal.tsx dosyayı köprüyle kaydeder (renderer indirme kullanmaz)');
      const ops = read('src/services/terminalBlockOps.ts');
      ok(/getCommandOutput\(which\)/.test(ops) && /looksSensitive\(text\)/.test(ops) && /tbSecretWarn/.test(ops) && /runBlockAction\(/.test(term), 'komut çıktısı kopyalanırken/kaydedilirken sır uyarısı denetlenir (ortak terminalBlockOps)');
      ok(/data-term-block/.test(term) && /aria-haspopup="menu"/.test(term), 'komut çıktısı menüsü erişilebilir düğmeyle açılır');
      ok(/getCommandOutput/.test(read('src/components/PtyView.tsx')), 'PtyHandle komut çıktısını verir');
      const D = await vite.ssrLoadModule('/src/i18n/uiTextTerm.ts');
      const langs = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
      ok(Object.values(D.TERM_TEXT).every((e) => langs.every((l) => typeof e[l] === 'string' && e[l].trim())), 'uiTextTerm: tüm metinler 8 dilde dolu');
      ok(langs.every((l) => D.TERM_TEXT.tbCopied[l].includes('{n}') && D.TERM_TEXT.tbSaved[l].includes('{n}') && D.TERM_TEXT.tmPaneN[l].includes('{n}') && D.TERM_TEXT.tmPaneN[l].includes('{total}') && D.TERM_TEXT.tmFlipped[l].includes('{dir}') && D.TERM_TEXT.tmSplitDone[l].includes('{n}')), 'yer tutucular ({n}, {total}, {dir}) her dilde var');
    }
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTerminal komut bloğu, bağlantı ve hücre bazlı konum testleri geçti');
})().catch((e) => { console.error(e); process.exitCode = 1; });
