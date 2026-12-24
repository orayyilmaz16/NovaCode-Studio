// Terminal dördüncü tur: OSC 133 kabuk entegrasyonu (komut bloğu, çıkış kodu), Enter sezgisi düzeltmeleri, "hatayı yapay zekâya sor" hazırlığı,
// renkli HTML kopyası, bölme düzeni saklama ve Alt+Ok gezintisi. Saf mantık + GERÇEK @xterm/xterm tamponu (DOM'suz). Çalıştırma: node scripts/tests/terminal-osc.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ESC = '\x1b', BEL = '\x07';
const osc = (s) => `${ESC}]133;${s}${BEL}`;

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const O = await vite.ssrLoadModule('/src/services/terminalOsc.ts');
    const B = await vite.ssrLoadModule('/src/services/terminalBuffer.ts');
    const H = await vite.ssrLoadModule('/src/services/terminalHtml.ts');
    const A = await vite.ssrLoadModule('/src/services/terminalAsk.ts');
    const LY = await vite.ssrLoadModule('/src/services/terminalLayout.ts');
    const M = await vite.ssrLoadModule('/src/services/terminalMenu.ts');
    const { Terminal } = require('@xterm/xterm');
    const write = (t, d) => new Promise((r) => t.write(d, r));

    // ---- OSC 133 ayrıştırma ----
    {
      const P = O.parseOsc133;
      ok(JSON.stringify(P('A')) === '{"kind":"A"}' && P('B').kind === 'B' && P('C').kind === 'C', 'A/B/C ayrıştırılır');
      ok(P('D;0').code === 0 && P('D;127').code === 127 && P('D;-1').code === -1, 'D;<kod> sayısal kod verir');
      ok(P('D').code === null && P('D;').code === null && P('D;abc').code === null, 'kodsuz/bozuk D: kod null (yine de bitti sayılır)');
      ok(P('A;aid=1').kind === 'A', 'ek seçenekli A kabul edilir');
      ok(P('X') === null && P('') === null && P('Ax') === null && P(5) === null && P('A'.repeat(300)) === null, 'tanınmayan/bozuk/çok uzun veri yok sayılır');
      ok(P('D;99999999999').code === null, 'taşan çıkış kodu null');
    }

    // ---- Girdi sınıflama + Enter sezgisi ----
    {
      const C = O.classifyInput;
      ok(C('\r') === 'enter' && C('\x03') === 'interrupt' && C('a') === 'text' && C('ls -la') === 'text', 'Enter, Ctrl+C, metin sınıflanır');
      ok(C('\x1b[A') === 'recall' && C('\x1b[B') === 'recall' && C('\t') === 'recall' && C('\x12') === 'recall', '↑/↓/Tab/Ctrl+R geri çağırma sayılır (satırda komut belirebilir)');
      ok(C('\x1b[D') === 'nav' && C('\x1b[C') === 'nav' && C('\x1b[H') === 'nav' && C('\x01') === 'nav', 'sol/sağ/baş/son yazı sayılmaz');
      ok(C('\x1b[200~a\rb\x1b[201~') === 'text', 'parantezli çok satırlı yapıştırma tek metindir (Enter değil)');
      ok(C('a\rb') === 'text' && C('ls\r') === 'text', 'gömülü satır sonlu yapıştırma metindir (Enter ayrıca hesaplanır)');
      ok(C('\x15') === 'clear', 'Ctrl+U satırı temizler');
      const S = O.shouldMarkEnter;
      ok(S(false, 'PS C:\\x> ') === false, 'hiçbir şey yazılmadan boş istemde Enter blok açmaz (Ctrl+C sonrası boş istem)');
      ok(S(true, 'PS C:\\x> ') === true, 'yazı yazıldıysa blok açılır');
      ok(S(false, 'PS C:\\x> git status') === true, 'geçmişten çağrılan komut (satır istem gibi bitmiyor) işaretlenir');
      ok(S(false, 'user@host:~$ ') === false && S(false, '% ') === false && S(false, '❯ ') === false, 'bash/zsh/starship boş istemleri de tanınır');
      // çok satırlı komutun ilk satırı
      const rows = ['out', 'PS C:\\> foreach ($i in 1..3) {', '>>   echo $i', '>> }'];
      const textAt = (y) => rows[y];
      ok(O.commandStartRow(textAt, 3) === 1, 'devam istemli (>> ) komutun ilk satırına çıkılır');
      ok(O.commandStartRow(textAt, 1) === 1, 'tek satırlı komut kendi satırında kalır');
      ok(O.commandStartRow(textAt, 3, (y) => y === 1) === 2, 'önceki komutun işaretli satırında durur (çıktısına taşmaz)');
      ok(O.commandStartRow((y) => '> x', 5, () => false) === 0, 'sınırsız tırmanma yok: tampon başında durur');
      ok(O.commandStartRow(() => '> x', 500) === 400, 'en çok 100 satır tırmanılır');
    }

    // ---- Tracker: sahte işaretçilerle akışlar ----
    {
      let line = 0;
      const mk = () => { const m = { line, isDisposed: false }; mk.all.push(m); return m; };
      mk.all = [];
      const changes = [];
      const tr = new O.ShellBlockTracker(mk, () => changes.push(1));
      // PowerShell akışı: C yok, Enter sezgisi
      line = 0; tr.onOsc({ kind: 'A' }, 0); tr.onOsc({ kind: 'B' }, 5);
      ok(tr.active && tr.marks().length === 0, 'A+B: entegrasyon etkin, komut henüz çalışmadı (blok yok)');
      tr.onEnter();
      ok(tr.marks().length === 1 && tr.marks()[0].row === 0 && tr.marks()[0].out === 1 && tr.marks()[0].col === 5 && !tr.marks()[0].done, 'Enter sezgisi: çıktı komut satırından sonra başlar, komut metni 5. sütundan');
      line = 3; tr.onOsc({ kind: 'D', code: 2 }); tr.onOsc({ kind: 'A' }, 0); tr.onOsc({ kind: 'B' }, 5);
      const m1 = tr.marks()[0];
      ok(m1.done && m1.exit === 2 && tr.lastFailedExit() === 2, 'D;2: komut bitti, çıkış kodu 2, son komut başarısız');
      ok(tr.failedMarkers().length === 1 && tr.failedMarkers()[0].exit === 2, 'başarısız blok işaretçisi listelenir');
      ok(tr.openPromptRow() === 3, 'açık istem satırı bilinir (son bloğun çıktısı buraya kadar)');
      // başarılı komut
      line = 3; tr.onEnter(); line = 5; tr.onOsc({ kind: 'D', code: 0 }); tr.onOsc({ kind: 'A' }, 0); tr.onOsc({ kind: 'B' }, 5);
      ok(tr.marks().length === 2 && tr.lastFailedExit() === null, 'başarılı komut sonrası "son komut başarısız" kalkar');
      ok(tr.failedMarkers().length === 1, 'eski başarısız işaretçi korunur, yenisi eklenmez');
      // boş Enter (PowerShell: D gelmez, yeni A gelir): sahte blok atılır
      line = 5; tr.onEnter(); ok(tr.marks().length === 3, 'boş Enter geçici blok açar');
      line = 6; tr.onOsc({ kind: 'A' }, 0); tr.onOsc({ kind: 'B' }, 5);
      ok(tr.marks().length === 2, 'D gelmeden yeni istem: boş Enter bloğu atıldı');
      // komut çalışmıyorken gelen D yok sayılır
      const before = changes.length; tr.onOsc({ kind: 'D', code: 1 });
      ok(tr.marks().length === 2 && changes.length === before, 'çalışan komut yokken D yok sayılır (ilk istem, boş Enter)');
    }
    {
      // bash/zsh akışı: C var
      let line = 0;
      const mk = () => ({ line, isDisposed: false });
      const tr = new O.ShellBlockTracker(mk);
      tr.onOsc({ kind: 'A' }, 0); tr.onOsc({ kind: 'B' }, 2);
      line = 0; tr.onEnter(); // ilk komut: geçici blok
      line = 1; tr.onOsc({ kind: 'C' }, 0);
      ok(tr.nativeC && tr.marks().length === 1 && tr.marks()[0].out === 1, 'C gelince geçici blok gerçek çıktı başlangıcına düzelir (çift blok yok)');
      line = 4; tr.onOsc({ kind: 'D', code: 127 }); tr.onOsc({ kind: 'A' }, 0); tr.onOsc({ kind: 'B' }, 2);
      ok(tr.lastFailedExit() === 127, 'bash: çıkış kodu 127 (komut bulunamadı)');
      line = 4; tr.onEnter(); // boş Enter: C gelmeyecek, sezgi susar
      ok(tr.marks().length === 1, 'nativeC varken boş Enter blok açmaz');
      line = 4; tr.onOsc({ kind: 'C' }, 0); line = 6; tr.onOsc({ kind: 'D', code: 0 });
      ok(tr.marks().length === 2 && tr.marks()[1].out === 4 && tr.marks()[1].exit === 0, 'sonraki komut C ile yeni blok açar');
    }
    {
      // sezgi dışı: OSC hiç gelmediyse etkin değil
      const tr = new O.ShellBlockTracker(() => ({ line: 0, isDisposed: false }));
      tr.onEnter();
      ok(!tr.active && tr.marks().length === 0, 'OSC gelmediyse tracker etkin değil (Enter sezgisi yedek kalır)');
      // tampondan düşen işaretçi
      let disposed = false;
      const tr2 = new O.ShellBlockTracker(() => ({ line: 0, get isDisposed() { return disposed; } }));
      tr2.onOsc({ kind: 'A' }, 0); tr2.onOsc({ kind: 'B' }, 0); tr2.onEnter(); tr2.onOsc({ kind: 'D', code: 1 });
      ok(tr2.marks().length === 1, 'kontrol: blok var'); disposed = true;
      ok(tr2.marks().length === 0 && tr2.failedMarkers().length === 0 && tr2.lastFailedExit() === null, 'kaydırma tamponundan düşen işaretçi atılır');
    }

    // ---- GERÇEK xterm: OSC işleyicisi + işaretçiler + blok metni ----
    const attach = (t) => {
      const tr = new O.ShellBlockTracker((off = 0) => t.registerMarker(off), undefined);
      t.parser.registerOscHandler(133, (data) => { const e = O.parseOsc133(data); if (e) tr.onOsc(e, t.buffer.active.cursorX); return true; });
      return tr;
    };
    {
      // PowerShell biçimi: D;<kod> + A + istem + B, komut yazılır, Enter (sezgi), çıktı
      const t = new Terminal({ cols: 60, rows: 20, allowProposedApi: true });
      const tr = attach(t);
      await write(t, `${osc('A')}PS C:\\x> ${osc('B')}`);
      await write(t, 'echo hi');
      tr.onEnter(); // PtyView: Enter anında imleç komut satırındadır
      await write(t, '\r\nhi\r\n');
      await write(t, `${osc('D;0')}${osc('A')}PS C:\\x> ${osc('B')}`);
      await write(t, 'badcmd');
      tr.onEnter();
      await write(t, '\r\nbadcmd : not recognized\r\n  at line 1\r\n');
      await write(t, `${osc('D;1')}${osc('A')}PS C:\\x> ${osc('B')}`);
      const b = t.buffer.active;
      const lines = B.readLogical(b);
      const blocks = O.markBlocks(lines, tr.marks(), tr.promptRows());
      ok(blocks.length === 2 && blocks[0].exit === 0 && blocks[1].exit === 1, 'gerçek xterm: iki blok, çıkış kodları 0 ve 1', JSON.stringify(blocks));
      ok(O.markBlockText(lines, blocks[0]) === 'hi', 'birinci bloğun çıktısı yalnız "hi" (istem/komut yok)', JSON.stringify(O.markBlockText(lines, blocks[0])));
      ok(O.markBlockText(lines, blocks[1]) === 'badcmd : not recognized\n  at line 1', 'başarısız bloğun çıktısı iki satır; alttaki yeni istem girmez', JSON.stringify(O.markBlockText(lines, blocks[1])));
      ok(O.markBlockCommand(lines, blocks[1]) === 'badcmd' && O.markBlockCommand(lines, blocks[0]) === 'echo hi', 'komut metni istemsiz (B sütunundan) alınır; çalışma klasörü yolu karışmaz');
      ok(O.markBlockText(lines, blocks[1], { withCommand: true }).startsWith('badcmd\n'), 'withCommand komutu başa ekler');
      ok(O.pickMarkBlock(blocks, lines, 'last') === blocks[1] && O.pickMarkBlock(blocks, lines, 'view', 0) === blocks[0], 'son ve görünümdeki blok seçimi');
      ok(tr.lastFailedExit() === 1, 'son komut başarısız (kod 1)');
      // heuristic ile aynı blockRange API'si bozulmadı
      ok(typeof B.blockRange === 'function' && B.extractBlock(B.readLogical(b), [0], { which: 'last' }) !== undefined, 'eski extractBlock hâlâ çalışır');
    }
    {
      // boş Enter / Ctrl+C sonrası istemler (komut çalıştırılmadı): önceki bloğun çıktısına karışmaz; sonraki komut yeni blok
      const t = new Terminal({ cols: 60, rows: 20, allowProposedApi: true });
      const tr = attach(t);
      await write(t, `${osc('A')}PS C:\\x> ${osc('B')}cmd /c exit 4`);
      tr.onEnter();
      await write(t, `\r\nuyari satiri\r\n${osc('D;4')}${osc('A')}PS C:\\x> ${osc('B')}`);
      tr.onEnter(); // boş Enter: yazı yok, satır istem gibi bitiyor (PtyView shouldMarkEnter ile atlar; tracker'a hiç gelmez)
      await write(t, `\r\n${osc('A')}PS C:\\x> ${osc('B')}`);
      await write(t, `\r\n${osc('A')}PS C:\\x> ${osc('B')}`); // Ctrl+C sonrası bir istem daha
      const lines = B.readLogical(t.buffer.active);
      const blocks = O.markBlocks(lines, tr.marks(), tr.promptRows());
      ok(blocks.length === 1 && O.markBlockText(lines, blocks[0]) === 'uyari satiri', 'boş istemler bloğun çıktısına girmez (çıktı ilk sonraki istemde biter)', JSON.stringify(blocks.map((b) => O.markBlockText(lines, b))));
      ok(tr.promptRows().length === 4, 'tüm istem başlangıçları izlenir (komut çalıştırılmayanlar dahil)', JSON.stringify(tr.promptRows()));
    }
    {
      // bash biçimi: C çıktı başında; çok satırlı komut (devam istemi) C ile doğru ayrılır
      const t = new Terminal({ cols: 60, rows: 20, allowProposedApi: true });
      const tr = attach(t);
      await write(t, `${osc('A')}user@h:~$ ${osc('B')}`);
      await write(t, 'for i in 1 2; do');
      tr.onEnter();
      await write(t, `\r\n> echo $i; done`);
      tr.onEnter();
      await write(t, `\r\n${osc('C')}1\r\n2\r\n`);
      await write(t, `${osc('D;3')}${osc('A')}user@h:~$ ${osc('B')}`);
      const lines = B.readLogical(t.buffer.active);
      const blocks = O.markBlocks(lines, tr.marks(), tr.promptRows());
      ok(blocks.length === 1 && blocks[0].exit === 3, 'çok satırlı komut tek blok (ikinci Enter ayrı blok açmadı)', JSON.stringify(blocks));
      ok(O.markBlockText(lines, blocks[0]) === '1\n2', 'çıktı C satırından başlar: devam satırı çıktıya karışmaz', JSON.stringify(O.markBlockText(lines, blocks[0])));
      ok(O.markBlockCommand(lines, blocks[0]) === 'for i in 1 2; do\n> echo $i; done', 'komut iki satırıyla geri verilir');
    }
    {
      // kaydırma: blok tamponun yukarısına kayınca işaretçi satırı izler
      const t = new Terminal({ cols: 40, rows: 5, scrollback: 50, allowProposedApi: true });
      const tr = attach(t);
      await write(t, `${osc('A')}$ ${osc('B')}cmd`);
      tr.onEnter();
      await write(t, '\r\n' + Array.from({ length: 12 }, (_, i) => 'satir' + i).join('\r\n') + '\r\n');
      await write(t, `${osc('D;4')}${osc('A')}$ ${osc('B')}`);
      const m = tr.marks()[0];
      ok(m.row === 0 && t.buffer.active.baseY > 0, 'komut satırı kaydırma tamponunda, işaretçi mutlak satırı korur', JSON.stringify(m));
      const lines = B.readLogical(t.buffer.active);
      ok(O.markBlockText(lines, O.markBlocks(lines, tr.marks(), tr.promptRows())[0]).split('\n').length === 12, 'kaydırılmış bloğun 12 satırı da okunur');
    }

    // ---- Heuristik (entegrasyon kapalı): çok satırlı yapıştırma ve boş istem, gerçek xterm üzerinde (PtyView ile aynı mantık) ----
    {
      const t = new Terminal({ cols: 60, rows: 20, allowProposedApi: true });
      const marks = [];
      const press = (typed) => {
        const b = t.buffer.active, cur = b.baseY + b.cursorY;
        const lineText = b.getLine(cur)?.translateToString(true) ?? '';
        if (O.shouldMarkEnter(typed, lineText)) {
          const start = O.commandStartRow((y) => b.getLine(y)?.translateToString(true), cur, (y) => marks.some((m) => m.start.line === y));
          const m = t.registerMarker(start - cur), e = t.registerMarker(0);
          if (m && e) marks.push({ start: m, end: e });
        }
      };
      const ms = () => marks.map((m) => ({ row: m.start.line, out: m.end.line + 1, done: false }));
      const out = (which, viewportY = 0) => {
        const b = t.buffer.active, lines = B.readLogical(b), blocks = O.markBlocks(lines, ms());
        const blk = O.pickMarkBlock(blocks, lines, which, viewportY); if (!blk) return null;
        const i = blocks.indexOf(blk);
        const to = O.trimBlockTail(lines, blk.out, blk.end, { cursorRow: i === blocks.length - 1 ? b.baseY + b.cursorY : undefined, nextCommand: blocks[i + 1] ? lines[blocks[i + 1].first].text : undefined });
        return B.rangeText(lines, { from: blk.out, to: Math.max(blk.out, to) });
      };
      await write(t, 'PS C:\\x> foreach ($i in 1..2) {\r\n>>   echo $i\r\n>> }');
      press(true); // yapıştırılan çok satırlı komut, Enter son satırda
      await write(t, '\r\n1\r\n2\r\nPS C:\\x> ');
      press(false); // boş Enter
      await write(t, '\r\nPS C:\\x> ');
      press(false); // Ctrl+C sonrası boş istem
      await write(t, '\r\nPS C:\\x> ls');
      press(true);
      await write(t, '\r\na.txt\r\nPS C:\\x> ');
      ok(marks.length === 2 && marks[0].start.line === 0 && marks[0].end.line === 2 && marks[1].start.line === 7, 'yapıştırılan komut ilk satırından işaretlendi, boş istemler blok açmadı', JSON.stringify(ms()));
      ok(out('view', 0) === '1\n2', 'ilk blok: çıktı yalnız "1\\n2" (devam satırları komuta ait, sondaki boş istemler atıldı)', JSON.stringify(out('view', 0)));
      ok(out('last') === 'a.txt', 'ikinci blok: ls çıktısı (boş Enter ve Ctrl+C sonrası istemler ayrı blok değil)', JSON.stringify(out('last')));
      // eski davranış: Enter son satırda tek işaretçi olsaydı önceki çıktı + devam satırları karışırdı
      ok(B.extractBlock(B.readLogical(t.buffer.active), [2], { which: 'view', viewportY: 0 }) !== '1\n2', 'kontrol: tek işaretçili eski sezgi devam satırını çıktıya katardı');
    }

    // ---- Renkli HTML ----
    {
      const pal = { ansi: ['#000000', '#cd3131', '#0dbc79', '#e5e510', '#2472c8', '#bc3fbc', '#11a8cd', '#e5e5e5', '#666666', '#f14c4c', '#23d18b', '#f5f543', '#3b8eea', '#d670d6', '#29b8db', '#ffffff'], fg: '#d4d4d4', bg: '#1e1e1e' };
      ok(H.paletteColor(1, pal.ansi) === '#cd3131' && H.paletteColor(16, pal.ansi) === '#000000' && H.paletteColor(196, pal.ansi) === '#ff0000' && H.paletteColor(231, pal.ansi) === '#ffffff' && H.paletteColor(232, pal.ansi) === '#080808' && H.paletteColor(255, pal.ansi) === '#eeeeee', 'palet: 16 tema, 6x6x6 küp, gri tonlar');
      ok(H.paletteColor(999, pal.ansi) === '#ffffff' && H.paletteColor(1.5, pal.ansi) === '#ffffff', 'geçersiz palet indeksi güvenli yedek');
      ok(H.toHex('rgb(205, 49, 49)') === '#cd3131' && H.toHex('#abc') === '#aabbcc' && H.toHex('red') === '' && H.toHex('rgba(0,0,0,0.5)') === '#000000', 'toHex: rgb()/#rgb çözülür, tanınmayan boş');
      ok(H.safeHex('javascript:x', '#111111') === '#111111' && H.safeHex('#ABCDEF', '#111111') === '#abcdef', 'safeHex yalnız #rrggbb kabul eder');
      const cell = (chars, extra = {}) => ({ chars, width: 1, ...extra });
      const html = H.rowsToHtml([[cell('E', { fg: { p: 1 }, bold: true }), cell('r', { fg: { p: 1 }, bold: true }), cell(' '), cell('<', {}), cell('b', { bg: { rgb: 0x112233 } })]], pal);
      ok(html.startsWith('<pre style="') && html.includes('<span style="color:#cd3131;font-weight:700">Er</span>') && html.includes('&lt;') && html.includes('background-color:#112233'), 'HTML: aynı biçimdeki hücreler tek span, <, kaçışlı, RGB arka plan', html);
      ok(H.isSafeHtml(html), 'üretilen HTML yalnız pre/span + style içerir');
      const evil = H.rowsToHtml([[cell('<'), cell('s'), cell('c'), cell('r'), cell('i'), cell('p'), cell('t'), cell('>'), cell('"'), cell("'"), cell('&')]], pal);
      ok(!/<script/i.test(evil) && evil.includes('&lt;script&gt;') && evil.includes('&quot;') && evil.includes('&#39;') && evil.includes('&amp;') && H.isSafeHtml(evil), 'çıktıdaki HTML/tırnak/& kaçışlanır (enjeksiyon yok)');
      ok(H.isSafeHtml('<pre style="a:b"><img src=x onerror=1></pre>') === false && H.isSafeHtml('<span onclick="x">a</span>') === false && H.isSafeHtml('<a href="x">y</a>') === false, 'isSafeHtml: img/olay özniteliği/bağlantı reddedilir');
      const inv = H.cellStyle(cell('x', { inverse: true }), pal);
      ok(inv === 'color:#1e1e1e;background-color:#d4d4d4', 'ters görünüm varsayılan renklerde zemin/ön rengi değiştirir', inv);
      ok(H.cellStyle(cell('x', { underline: true, strike: true, dim: true, italic: true }), pal) === 'font-style:italic;text-decoration:underline line-through;opacity:0.6', 'altı çizili/üstü çizili/soluk/italik');
      ok(H.rowsToHtml([[cell(' ')], []], pal).endsWith('></pre>') && !H.rowsToHtml([[cell('a')], [], []], pal).includes('\n'), 'sondaki boş satırlar atılır');
      // geniş karakter: ikinci hücre (width 0) atlanır
      ok(H.rowsToHtml([[{ chars: '日', width: 2 }, { chars: '', width: 0 }, cell('a')]], pal).includes('>日a</pre>'), 'geniş karakterin ikinci hücresi metne girmez');
      // gerçek xterm hücre özellikleri
      const t = new Terminal({ cols: 30, rows: 4, allowProposedApi: true });
      await write(t, `\x1b[31mkirmizi\x1b[0m \x1b[1;38;5;196mkalin\x1b[0m \x1b[48;2;1;2;3mrgb\x1b[0m \x1b[4mu\x1b[0m`);
      const styled = H.readStyled(t.buffer.active, 0, 1);
      const out = H.rowsToHtml(styled, pal);
      ok(out.includes('<span style="color:#cd3131">kirmizi</span>') && out.includes('color:#ff0000;font-weight:700">kalin') && out.includes('background-color:#010203">rgb') && out.includes('text-decoration:underline">u'), 'gerçek xterm hücreleri: palet, 256 renk+kalın, 24 bit zemin, altı çizili', out);
      ok(H.isSafeHtml(out), 'gerçek çıktıdan üretilen HTML güvenli');
      const w = new Terminal({ cols: 10, rows: 4, allowProposedApi: true });
      await write(w, '0123456789ab');
      ok(H.readStyled(w.buffer.active, 0, 2).length === 1, 'sarılmış satırlar tek mantıksal satırda birleşir');
    }

    // ---- "Hatayı yapay zekâya sor" hazırlığı ----
    {
      const lines = Array.from({ length: 450 }, (_, i) => `satir ${i + 1}`).join('\n');
      const lim = A.limitOutput(lines);
      ok(lim.lines === 200 && lim.cut && lim.text.startsWith('satir 251') && lim.text.endsWith('satir 450'), 'yalnız SON 200 satır gider');
      ok(A.limitOutput('a\nb').cut === false && A.limitOutput('a\nb').lines === 2, 'kısa çıktı olduğu gibi');
      ok(A.limitOutput('x'.repeat(2000)).text.length === 500 && A.limitOutput('x'.repeat(2000)).cut, 'çok uzun satır 500 karaktere kırpılır');
      const big = Array.from({ length: 200 }, () => 'y'.repeat(400)).join('\n');
      ok(A.limitOutput(big).text.length <= 12000 && A.limitOutput(big).cut, 'toplam 12.000 karakteri aşmaz (sondan korunur)');
      ok(!A.limitOutput('a\u0000b\r\nc').text.includes('\u0000') && A.limitOutput('a\r\nb').text === 'a\nb', 'NUL atılır, CRLF düzeltilir');
      const p = A.buildAskPayload({ command: 'npm run build', output: 'error TS1\nerror TS2', exit: 2, shell: 'PowerShell', intro: 'Hata (kod {code}, kabuk {shell}).', cmdLabel: 'Komut:', outLabel: 'Çıktı:' });
      ok(p.text === 'Hata (kod 2, kabuk PowerShell).\n\nKomut:\nnpm run build\n\nÇıktı:\nerror TS1\nerror TS2' && !p.sensitive && p.lines === 2 && !p.cut, 'gönderilecek metin: giriş + komut + çıktı (başka alan yok)', JSON.stringify(p.text));
      ok(!/C:\\|Users|\/home\//.test(p.text), 'çalışma klasörü/kullanıcı yolu metne eklenmez');
      ok(A.buildAskPayload({ command: 'curl', output: 'Authorization: Bearer abcdefghijklmnopqrstuvwx', exit: 1, shell: 'sh', intro: 'i', cmdLabel: 'c', outLabel: 'o' }).sensitive === true, 'olası belirteç içeren çıktı sır uyarısı alır (looksSensitive)');
      ok(A.buildAskPayload({ command: 'DB_PASSWORD=hunter2hunter2 run', output: '', exit: 1, shell: 'sh', intro: 'i', cmdLabel: 'c', outLabel: 'o' }).sensitive === true, 'komut satırındaki parola ataması da taranır');
      ok(A.buildAskPayload({ command: '', output: '', exit: 1, shell: 'sh', intro: 'i', cmdLabel: 'c', outLabel: 'o' }).text.includes('c\n-\n') , 'boş komut/çıktı "-" olur');
      ok(A.recipientFor('qwen2.5-coder:7b').kind === 'local' && A.recipientFor('gpt-oss:120b-cloud').kind === 'cloud' && A.recipientFor('kimi-k2:cloud').kind === 'cloud' && A.recipientFor('').kind === 'local', 'alıcı: yerel model yerel, :cloud/-cloud bulut');
      ok(A.isFailure(1) && A.isFailure(-1) && A.isFailure(127) && !A.isFailure(0) && !A.isFailure(null) && !A.isFailure(undefined), 'düğme yalnız çıkış kodu ≠ 0 iken (0/null/undefined değil)');
    }

    // ---- Bölme düzeni: komşu bölme + klasöre göre saklama ----
    {
      const row = { dir: 'row', ids: ['a', 'b', 'c'], sizes: [1 / 3, 1 / 3, 1 / 3] };
      const col = { dir: 'col', ids: ['a', 'b'], sizes: [0.5, 0.5] };
      ok(LY.neighborPane(row, 'a', 'right') === 'b' && LY.neighborPane(row, 'b', 'left') === 'a' && LY.neighborPane(row, 'c', 'right') === null && LY.neighborPane(row, 'a', 'left') === null, 'yan yana: Alt+←/→ komşuya geçer, uçta null (tuş kabuğa gider)');
      ok(LY.neighborPane(row, 'b', 'up') === null && LY.neighborPane(row, 'b', 'down') === null, 'yan yana düzende ↑/↓ kabuğa gider');
      ok(LY.neighborPane(col, 'a', 'down') === 'b' && LY.neighborPane(col, 'b', 'up') === 'a' && LY.neighborPane(col, 'a', 'right') === null, 'alt alta: Alt+↑/↓');
      ok(LY.neighborPane(row, 'a', 'right', true) === null && LY.neighborPane(row, 'a', 'left', true) === 'b' && LY.neighborPane(row, 'b', 'right', true) === 'a', 'RTL: ilk bölme sağda, sol/sağ ters');
      ok(LY.neighborPane(null, 'a', 'left') === null && LY.neighborPane(row, 'z', 'left') === null, 'düzen yok / bilinmeyen bölme: null');
      const key = LY.folderKey('C:\\Users\\Ada\\proje\\');
      ok(/^[0-9a-f]{8}$/.test(key) && key === LY.folderKey('c:/users/ada/proje') && key !== LY.folderKey('C:\\Users\\Ada\\baska'), 'klasör anahtarı: kısa özet, / \\ ve büyük-küçük harf farkı yok, farklı klasör farklı');
      ok(!key.toLowerCase().includes('ada') && !key.includes('proje'), 'anahtar yolu düz metin içermez');
      let st = {};
      st = LY.rememberFolder(st, 'C:\\a', { dir: 'row', ids: ['x', 'y', 'z'], sizes: [0.5, 0.3, 0.2] }, 100);
      const raw = JSON.stringify(st);
      ok(!raw.includes('C:') && LY.folderLayout(st, 'c:/a/').n === 3 && LY.folderLayout(st, 'c:/a/').dir === 'row', 'düzen yazılır ve aynı klasörde bulunur; saklanan JSON yol içermez', raw);
      const back = LY.parseFolderStore(raw);
      ok(JSON.stringify(LY.folderLayout(back, 'C:\\a').sizes) === JSON.stringify([0.5, 0.3, 0.2]), 'saklanan boyutlar geri okunur');
      ok(LY.folderLayout(LY.rememberFolder(st, 'C:\\a', null), 'C:\\a') === null && LY.folderLayout(LY.rememberFolder(st, 'C:\\a', { dir: 'row', ids: ['x'], sizes: [1] }), 'C:\\a') === null, 'bölme kalkınca (null/tek terminal) kayıt silinir');
      let many = {};
      for (let i = 0; i < 45; i++) many = LY.rememberFolder(many, 'C:\\k' + i, { dir: 'col', ids: ['a', 'b'], sizes: [0.5, 0.5] }, i);
      ok(Object.keys(many).length === 40 && LY.folderLayout(many, 'C:\\k0') === null && LY.folderLayout(many, 'C:\\k44') !== null, 'en çok 40 klasör, en eski atılır');
      ok(Object.keys(LY.parseFolderStore('{"zzzzzzzz":{"dir":"row","n":2,"sizes":[0.5,0.5],"at":1},"00000001":{"dir":"diag","n":2,"sizes":[0.5,0.5]},"00000002":{"dir":"row","n":9,"sizes":[1]},"00000003":{"dir":"row","n":2,"sizes":["a","b"]}}')).length === 0, 'bozuk anahtar/yön/sayı/boyut kayıtları yok sayılır');
      ok(Object.keys(LY.parseFolderStore('[1,2]')).length === 0 && Object.keys(LY.parseFolderStore('{bozuk')).length === 0 && Object.keys(LY.parseFolderStore('x'.repeat(30000))).length === 0 && Object.keys(LY.parseFolderStore(null)).length === 0, 'bozuk/dizi/aşırı büyük/boş depolama güvenle boş döner');
      const norm = LY.parseFolderStore('{"0000000a":{"dir":"row","n":2,"sizes":[0.01,0.99],"at":1}}')['0000000a'];
      ok(norm.sizes[0] >= LY.MIN_FRAC - 1e-9, 'saklı boyutlar en küçük paya (%15) çekilir');
    }

    // ---- Menü modeli ----
    {
      const m = M.buildBlockMenu({ hasTerminal: true });
      ok(m.length === 6 && m.map((i) => i.id).join() === 'copy:last,html:last,save:last,copy:view,html:view,save:view', 'blok menüsü: 6 işlem (kopyala, renkli HTML, kaydet) x (son, görünüm)');
      ok(m.filter((i) => i.separatorBefore).map((i) => i.id).join() === 'copy:view' && m.every((i) => !i.disabled), 'görünüm grubundan önce ayırıcı; terminal varken pasif yok');
      ok(M.buildBlockMenu({ hasTerminal: false }).every((i) => i.disabled === 'noTerminal'), 'terminal yoksa hepsi pasif');
      ok(M.blockLabelKey('html', 'last') === 'tsCopyHtmlLast' && M.blockLabelKey('save', 'view') === 'tbSaveView' && M.blockLabelKey('copy', 'last') === 'tbCopyLast', 'etiket anahtarları');
      const D = await vite.ssrLoadModule('/src/i18n/uiTextShellInt.ts');
      const langs = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
      ok(Object.values(D.SHELLINT_TEXT).every((e) => langs.every((l) => typeof e[l] === 'string' && e[l].trim())), 'uiTextShellInt: tüm metinler 8 dilde dolu');
      const keys = ['{n}', '{code}', '{model}', '{shell}'];
      let phOk = true; for (const [k, e] of Object.entries(D.SHELLINT_TEXT)) for (const ph of keys) { const has = langs.map((l) => e[l].includes(ph)); if (has.some(Boolean) && !has.every(Boolean)) { phOk = false; console.log('   yer tutucu eksik', k, ph); } }
      ok(phOk, 'yer tutucular ({n}, {code}, {model}, {shell}) her dilde aynı');
      const T = await vite.ssrLoadModule('/src/i18n/uiTextTerm.ts');
      ok(['tbCopyLast', 'tbSaveLast', 'tbCopyView', 'tbSaveView', 'tbNone', 'tbEmpty', 'tbCopied', 'tbSaved', 'tbSecretWarn', 'tbCopyFail', 'tbSaveFail'].every((k) => T.TERM_TEXT[k] || read('src/i18n/uiTextWorkflow.ts').includes(k)), 'blok işlem metinleri sözlüklerde var');
    }

    // ---- Kaynak denetimleri (arayüz bağları) ----
    {
      const pty = read('src/components/PtyView.tsx'), term = read('src/components/Terminal.tsx'), dlg = read('src/components/TerminalAskDialog.tsx'), at = read('src/components/AgentTerminal.tsx');
      ok(/registerOscHandler\(133/.test(pty) && /integration \? new ShellBlockTracker/.test(pty), 'PtyView: OSC 133 yalnız entegrasyon açık oturumda işlenir');
      ok(/registerDecoration/.test(pty) && /term-fail-mark/.test(pty) && /tsFailAnnounce/.test(pty), 'başarısız blok: çizgi işareti + ekran okuyucuya duyuru');
      ok(/e\.altKey && !e\.ctrlKey && !e\.shiftKey && !e\.metaKey/.test(pty) && /navRef\.current\?\.\(id, dir\)/.test(pty), 'Alt+Ok yalnız düz Alt ile ve komşu varsa tüketilir');
      ok(/data-term-ask-ai/.test(term) && /isFailure\(failed\[active\.id\]\)/.test(term), 'Terminal: "Hatayı yapay zekâya sor" düğmesi yalnız çıkış kodu ≠ 0 iken');
      const sendIdx = term.indexOf('askAssistant('), openIdx = term.indexOf('const openAsk');
      ok(sendIdx > openIdx && (term.match(/askAssistant\(/g) || []).length === 1 && /const sendAsk = \(\) => \{\s*if \(!ask\) return;\s*askAssistant\(ask\.payload\.text, 'ask'\)/.test(term), 'askAssistant YALNIZ sendAsk içinde (onay sonrası), yalnız sohbet kipi (ask)');
      ok(/const cancelAsk = \(\) => \{ setAsk\(null\)/.test(term) && !/askAssistant/.test(term.slice(term.indexOf('const cancelAsk'), term.indexOf('const cancelAsk') + 200)), 'vazgeçince hiçbir şey gönderilmez');
      ok(/role="dialog"/.test(dlg) && /aria-modal="true"/.test(dlg) && !/role="alert"/.test(dlg) && /cancelBtn\.current\?\.focus\(\)/.test(dlg) && /e\.key === 'Escape'/.test(dlg), 'onay penceresi: dialog, modal, Esc, odak güvenli seçenekte; canlı bölge (alert) yok');
      ok(/disabled=\{!canSend\}/.test(dlg) && /payload\.sensitive && !reviewed|!payload\.sensitive \|\| reviewed/.test(dlg), 'sır uyarısında gönder, gözden geçirme onayına kadar kapalı');
      ok(/recipient\.kind === 'cloud'/.test(dlg) && /tsAskPreview/.test(dlg) && /\{payload\.text\}/.test(dlg), 'pencere alıcıyı (yerel/bulut) ve gidecek metnin tamamını gösterir');
      ok(/shellInt \? \{ integration: true \}/.test(term) && /useSettingValue\('terminalShellIntegration'\) === true/.test(term), 'entegrasyon yalnız ayar açıkken istenir');
      ok(/buildBlockMenu\(\{ hasTerminal: live \}\)/.test(at) && /runBlockAction\(handleOf\(\)/.test(at) && /integration=\{integ\}/.test(at), 'AgentTerminal: komut bloğu menüsü terminalMenu modelinden, entegrasyon ayarı iletilir');
      ok(/restoreSplit/.test(term) && /commitLayout\(/.test(term) && !/localStorage/.test(term), 'bölme düzeni geri yükleme/saklama servis üzerinden (bileşende doğrudan localStorage yok)');
      const schema = JSON.parse(read('src/services/settingsSchema.json'));
      const st = schema.settings ? schema.settings : schema;
      const flat = JSON.stringify(st);
      ok(/"id": ?"terminalShellIntegration"[^}]*"default": ?false/.test(read('src/services/settingsSchema.json')) && flat.includes('terminalShellIntegration'), 'ayar terminalShellIntegration varsayılan KAPALI');
      // Agent Window terminali: "hatayı yapay zekâya sor" ana terminaldeki AÇIK ONAY penceresiyle aynı, sohbet akışına gider
      ok(/<TerminalAskDialog payload=\{ask\.payload\} recipient=\{recipientFor\(/.test(at) && /onSend=\{sendAsk\} onCancel=\{cancelAsk\}/.test(at), 'AgentTerminal: TerminalAskDialog (açık onay, sır uyarısı, alıcı) kullanılır');
      ok(/askAssistant\(ask\.payload\.text, 'ask'\)/.test(at) && /const sendAsk = \(\) => \{\s*if \(!ask\) return;/.test(at), 'AgentTerminal: gönderim yalnız onay penceresinden (sendAsk), yalnız sohbet kipi');
      ok(/const openAsk = \(\) => \{[\s\S]{0,260}setAsk\(\{ payload: buildAskPayload\(/.test(at) && !/askAssistant\(/.test(at.replace(/const sendAsk[\s\S]*?const cancelAsk/, '')), 'AgentTerminal: düğme yalnız pencereyi açar, doğrudan göndermez');
      ok(/isFailure\(failedExit\)/.test(at) && /onBlocks=\{onBlocks\}/.test(at) && /data-term-ask-ai/.test(at), 'AgentTerminal: düğme yalnız başarısız komutta görünür (onBlocks)');
      // kullanılmayan oiSplit/oiSplitOn/oiPaneA/oiPaneB silindi; uiTextOpenItems dağıtıldı (kalan anahtarlar uiTextTerm/uiTextExtSandbox'ta)
      const dicts = ['uiTextTerm', 'uiTextExtSandbox'].map((f) => read('src/i18n/' + f + '.ts')).join('\n');
      ok(!/\boiSplit:|\boiSplitOn:|\boiPaneA:|\boiPaneB:/.test(dicts) && !fs.existsSync(path.join(ROOT, 'src/i18n/uiTextOpenItems.ts')), 'kullanılmayan oiSplit/oiSplitOn/oiPaneA/oiPaneB silindi, uiTextOpenItems yok');
    }
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} denetim BAŞARISIZ` : '\nterminal-osc: hepsi geçti');
})().catch((e) => { console.error('HATA', e); process.exit(1); });
