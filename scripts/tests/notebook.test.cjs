// Notebook testleri: model (src/services/notebook.ts) ve Python çekirdeği (electron/dev/notebook-kernel.cjs).
// Çalıştırma: node scripts/tests/notebook.test.cjs
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');

(async () => {
  const file = path.join(ROOT, 'src', 'services', 'notebook.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(fs.readFileSync(file, 'utf8'), file, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));

  // 1) Okuma/yazma: bilinmeyen alanlar korunur, biçim Jupyter'inki
  const src = JSON.stringify({ cells: [
    { cell_type: 'markdown', id: 'a', metadata: {}, source: ['# Başlık\n', 'metin'], extra_alan: 7 },
    { cell_type: 'code', id: 'b', metadata: {}, source: ['x = 1\n', 'x'], outputs: [{ output_type: 'stream', name: 'stdout', text: ['a\n', 'b\n'] }], execution_count: 3 },
  ], metadata: { kernelspec: { name: 'python3' }, ozel: true }, nbformat: 4, nbformat_minor: 5 });
  const p = m.parseNotebook(src);
  ok(p.nb && p.nb.cells.length === 2, 'defter okundu');
  ok(m.sourceOf(p.nb.cells[0]) === '# Başlık\nmetin', 'satır dizisi tek metne birleşir');
  const back = JSON.parse(m.serializeNotebook(p.nb));
  ok(back.cells[0].extra_alan === 7 && back.metadata.ozel === true && back.nbformat_minor === 5, 'bilinmeyen alanlar korunur');
  ok(Array.isArray(back.cells[0].source) && back.cells[0].source[0] === '# Başlık\n', 'kaynak satır dizisi olarak yazılır');
  ok(JSON.stringify(back.cells[1].outputs[0].text) === JSON.stringify(['a\n', 'b\n']), 'stream çıktısı satır dizisi');
  ok(m.serializeNotebook(p.nb).endsWith('}\n') && /^\{\n "cells"/.test(m.serializeNotebook(p.nb)), '1 boşluk girinti ve sonda yeni satır');
  ok(m.serializeNotebook(m.parseNotebook(m.serializeNotebook(p.nb)).nb) === m.serializeNotebook(p.nb), 'yaz-oku-yaz kararlı (idempotent)');
  ok(m.parseNotebook('').nb.cells.length === 1, 'boş dosya boş defter olur');
  ok(m.parseNotebook('{bozuk').error === 'invalid' && m.parseNotebook('[]').error === 'invalid' && m.parseNotebook('{"cells":5}').error === 'invalid', 'geçersiz JSON/biçim reddedilir');
  ok(m.parseNotebook('{"cells":[],"nbformat":3}').error === 'version', 'nbformat < 4 reddedilir');
  ok(m.parseNotebook(' '.repeat(m.MAX_NOTEBOOK_BYTES + 1)).error === 'too-large', '8 MB üstü reddedilir');
  ok(m.parseNotebook('{"cells":[1,null,{"cell_type":"x"},{"cell_type":"raw","source":""}],"nbformat":4}').nb.cells.length === 1, 'geçersiz hücreler elenir');

  // 2) Hücre işlemleri
  let nb = p.nb;
  nb = m.insertCell(nb, 1, 'code'); ok(nb.cells.length === 3 && nb.cells[1].cell_type === 'code' && nb.cells[1].id !== 'b', 'hücre eklenir (benzersiz kimlik)');
  nb = m.moveCell(nb, 0, 1); ok(nb.cells[1].id === 'a', 'hücre aşağı taşınır');
  ok(m.moveCell(nb, 0, -1) === nb, 'sınırda taşıma değişmez');
  nb = m.setCellType(nb, 1, 'code'); ok(nb.cells[1].cell_type === 'code' && nb.cells[1].outputs.length === 0, 'markdown → kod: boş çıktı');
  nb = m.setCellType(nb, 2, 'markdown'); ok(nb.cells[2].cell_type === 'markdown' && !('outputs' in nb.cells[2]) && !('execution_count' in nb.cells[2]), 'kod → markdown: çıktı alanları gider');
  nb = m.setSource(nb, 0, 'yeni'); ok(m.sourceOf(nb.cells[0]) === 'yeni', 'kaynak değişir');
  nb = m.setOutputs(nb, 0, [{ output_type: 'stream', name: 'stdout', text: 'z' }], 9); ok(nb.cells[0].execution_count === 9, 'çıktı ve sayaç yazılır');
  nb = m.clearOutputs(nb); ok(nb.cells.every((c) => c.cell_type !== 'code' || (c.outputs.length === 0 && c.execution_count === null)), 'çıktılar temizlenir');
  let one = m.parseNotebook('{"cells":[{"cell_type":"code","source":""}],"nbformat":4}').nb;
  ok(m.deleteCell(one, 0).cells.length === 1, 'son hücre silinince boş hücre kalır');

  // 3) Güvenli gösterim
  const sh = m.shownOutputs([
    { output_type: 'stream', name: 'stdout', text: ['\u001b[31mkırmızı\u001b[0m\n'] },
    { output_type: 'display_data', data: { 'text/html': '<script>alert(1)</script>', 'text/plain': 'düz' } },
    { output_type: 'display_data', data: { 'image/png': 'iVBORw0KGgo=' } },
    { output_type: 'display_data', data: { 'image/png': '" onerror="alert(1)' } },
    { output_type: 'display_data', data: { 'image/svg+xml': '<svg onload="x()"/>' } },
    { output_type: 'error', ename: 'E', evalue: 'v', traceback: ['\u001b[0;31mTraceback\u001b[0m', 'E: v'] },
  ]);
  ok(sh[0].text === 'kırmızı\n', 'ANSI kaçışları temizlenir');
  ok(sh[1].text === 'düz', 'html yerine text/plain gösterilir (html çizilmez)');
  ok(sh[2].kind === 'image' && sh[2].src === 'data:image/png;base64,iVBORw0KGgo=', 'geçerli png görsel olur');
  ok(!sh.some((o) => o.kind === 'image' && /onerror/.test(o.src)), 'base64 olmayan görsel verisi reddedilir');
  ok(sh.filter((o) => o.kind === 'image').length === 1 && !sh.some((o) => /svg|onload/.test(JSON.stringify(o))), 'svg çizilmez');
  ok(sh[sh.length - 1].err === true && /Traceback/.test(sh[sh.length - 1].text) && !/\u001b/.test(sh[sh.length - 1].text), 'hata çıktısı kırmızı ve temiz');

  // 4) Çekirdek: kapı denetimleri (Python gerekmez)
  const kmod = require(path.join(ROOT, 'electron', 'dev', 'notebook-kernel.cjs'));
  const never = () => { throw new Error('başlatılmamalıydı'); };
  ok((await kmod.create({ getRoot: () => '', isTrusted: () => true, spawnFn: never }).run('1')).error === 'no-folder', 'klasör yoksa çalışmaz');
  ok((await kmod.create({ getRoot: () => ROOT, isTrusted: () => false, spawnFn: never }).run('1')).error === 'untrusted', 'güvenilmeyen klasörde çalışmaz');
  ok((await kmod.create({ getRoot: () => ROOT, isTrusted: () => true, spawnFn: never }).run(5)).error === 'bad-code', 'metin olmayan kod reddedilir');
  ok((await kmod.create({ getRoot: () => ROOT, isTrusted: () => true, spawnFn: never }).run('x'.repeat(600 * 1024))).error === 'bad-code', 'çok büyük hücre reddedilir');
  const { EventEmitter } = require('events');
  const dead = () => { const e = new EventEmitter(); e.stderr = new EventEmitter(); e.stdout = Object.assign(new EventEmitter(), { setEncoding() {} }); e.stdin = { write() {} }; setImmediate(() => e.emit('error', new Error('ENOENT'))); return e; };
  ok((await kmod.create({ getRoot: () => ROOT, isTrusted: () => true, spawnFn: dead, pyCandidates: () => [{ cmd: 'yok', args: [] }] }).run('1')).error === 'no-python', 'Python yoksa no-python');

  // 5) Çekirdek: gerçek Python (varsa)
  const py = ['python', 'python3', 'py'].find((c) => { try { return spawnSync(c, ['--version']).status === 0; } catch { return false; } });
  if (!py) console.log('atlandı: Python bulunamadı, gerçek çekirdek testleri çalışmadı');
  else {
    const k = kmod.create({ getRoot: () => ROOT, isTrusted: () => true, pyCandidates: () => [{ cmd: py, args: py === 'py' ? ['-3'] : [] }] });
    const a = await k.run('x = 5\nprint("merhaba")\nx * 2');
    ok(a.ok && a.outputs[0].text === 'merhaba\n' && a.outputs[1].data['text/plain'] === '10', 'print ve son ifade değeri', JSON.stringify(a));
    const b = await k.run('print(x + 1)');
    ok(b.ok && b.outputs[0].text === '6\n' && b.count === 2, 'durum hücreler arasında kalır, sayaç artar');
    const c = await k.run('import sys\nsys.stderr.write("uyarı")\n1/0');
    ok(c.outputs.some((o) => o.output_type === 'stream' && o.name === 'stderr' && o.text === 'uyarı') && c.outputs.at(-1).output_type === 'error' && c.outputs.at(-1).ename === 'ZeroDivisionError', 'stderr ayrı, hata çıktısı');
    ok(!c.outputs.at(-1).traceback.some((l) => /File "<string>"/.test(l)), 'hata izinde çekirdek iç çerçevesi yok');
    const d = await k.run('def f(:\n  pass');
    ok(d.outputs.at(-1).ename === 'SyntaxError', 'sözdizimi hatası da yakalanır');
    const e = await k.run('print("ç ş ğ 😀")');
    ok(e.outputs[0].text === 'ç ş ğ 😀\n', 'UTF-8 çıktı bozulmaz');
    const f = await k.run('print("a"*3000000)');
    ok(f.ok && f.outputs[0].text.length <= 1048576, 'çıktı 1 MB ile sınırlanır');
    const g = await k.run('1;');
    ok(g.ok, 'noktalı virgül yine çalışır');
    const pend = k.run('import time\ntime.sleep(30)');
    await new Promise((r) => setTimeout(r, 300));
    k.stop();
    const st = await pend;
    ok(!st.ok && st.error === 'stopped', 'durdurma bekleyen hücreyi stopped ile bitirir');
    ok(k.status().running === false, 'durdurma sonrası çekirdek kapalı');
    const h = await k.run('try:\n    x\nexcept NameError:\n    print("temiz")');
    ok(h.ok && h.outputs[0].text === 'temiz\n', 'durdurma sonrası yeni çekirdek, durum sıfır');
    // Grafik: matplotlib kurulu olmasa da çekirdeğin figs() yolu sahte matplotlib.pyplot ile sınanır (PNG → display_data, sonra figürler kapanır)
    const fake = 'import sys, types\nm = types.ModuleType("matplotlib.pyplot")\nm.open = [1, 2]\nm.get_fignums = lambda: list(m.open)\nclass F:\n    def savefig(self, b, format=None, bbox_inches=None): b.write(b"\\x89PNG-" + str(len(m.open)).encode())\nm.figure = lambda n: F()\ndef _close(w): m.open.clear()\nm.close = _close\nsys.modules["matplotlib.pyplot"] = m\nprint("çiz")';
    const fg = await k.run(fake);
    const imgs = fg.outputs.filter((o) => o.output_type === 'display_data');
    ok(fg.ok && imgs.length === 2 && imgs.every((o) => /^[A-Za-z0-9+/]+=*$/.test(o.data['image/png'])), 'açık her figür PNG display_data olur (base64, ek metin yok)', JSON.stringify(fg.outputs).slice(0, 200));
    ok(Buffer.from(imgs[0].data['image/png'], 'base64').toString('latin1').includes('PNG-2'), 'figür baytları gerçekten çıktıya taşınır');
    const fg2 = await k.run('print("sonra")');
    ok(fg2.outputs.every((o) => o.output_type !== 'display_data'), 'figürler kapatıldı: sonraki hücrede görsel tekrarlanmaz');
    k.stop();
  }

  // Hücre eylemleri: tek hücre çıktısı temizle, çoğalt
  {
    let n2 = m.parseNotebook('{"cells":[{"cell_type":"code","id":"c1","source":"x=1","metadata":{"a":1},"outputs":[{"output_type":"stream","name":"stdout","text":"1\\n"}],"execution_count":4},{"cell_type":"code","id":"c2","source":"y","outputs":[{"output_type":"stream","name":"stdout","text":"2\\n"}],"execution_count":5},{"cell_type":"markdown","id":"m1","source":"# b"}],"nbformat":4}').nb;
    const c1 = m.clearCellOutputs(n2, 0);
    ok(c1.cells[0].outputs.length === 0 && c1.cells[0].execution_count === null && c1.cells[1].outputs.length === 1, 'clearCellOutputs: yalnız seçilen hücre temizlenir');
    ok(m.clearCellOutputs(n2, 2) === undefined || m.clearCellOutputs(n2, 2).cells[2].cell_type === 'markdown', 'clearCellOutputs: markdown hücreye dokunmaz');
    const d = m.duplicateCell(n2, 0);
    ok(d.cells.length === 4 && d.cells[1].cell_type === 'code' && m.sourceOf(d.cells[1]) === 'x=1' && d.cells[1].id !== 'c1' && d.cells[1].outputs.length === 0 && d.cells[1].execution_count === null, 'duplicateCell: hemen altına, yeni kimlik, çıktısız');
    ok(d.cells[0].outputs.length === 1 && d.cells[2].id === 'c2', 'duplicateCell: asıl hücre ve sıra korunur');
    d.cells[1].metadata.a = 2;
    ok(d.cells[0].metadata.a === 1, 'duplicateCell: metadata derin kopya (asıl etkilenmez)');
    const dm = m.duplicateCell(n2, 2);
    ok(dm.cells[3].cell_type === 'markdown' && !('outputs' in dm.cells[3]), 'duplicateCell: markdown hücrede çıktı alanı oluşmaz');
    ok(m.duplicateCell(n2, 99) === n2, 'duplicateCell: geçersiz dizin değişmez');
  }
  const ch = [];
  kmod.register({ ipcMain: { handle: (c) => ch.push(c) }, getRoot: () => '', isTrusted: () => false });
  ok(['nb:run', 'nb:restart', 'nb:stop', 'nb:status'].every((c) => ch.includes(c)), 'nb:* kanalları kayıtlı');
  console.log(fails ? `${fails} test başarısız` : 'Tüm notebook testleri geçti');
})();
