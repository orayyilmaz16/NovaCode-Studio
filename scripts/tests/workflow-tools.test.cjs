// Editör/gezgin/terminal ikinci tur: diskle karşılaştır, yalnız değişen dosyalar süzgeci, terminal çıktısını dışa aktarma.
// Çalıştırma: node scripts/tests/workflow-tools.test.cjs
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    // ---- Diskle karşılaştır
    const C = await vite.ssrLoadModule('/src/services/compareDisk.ts');
    ok(C.planDiskCompare('a\r\nb', 'a\nb').kind === 'same', 'diskle karşılaştır: yalnız satır sonu farkı değişiklik sayılmaz');
    const d = C.planDiskCompare('a\nb', 'a\nc');
    ok(d.kind === 'diff' && d.original === 'a\nb' && d.modified === 'a\nc', 'diskle karşılaştır: özgün = disk, değiştirilmiş = sekme');
    ok(C.planDiskCompare('', 'x').kind === 'diff' && C.planDiskCompare('', '').kind === 'same', 'diskle karşılaştır: boş dosya');
    ok(C.compareDiskId('C:/a/b.ts') === 'diff:disk:C:/a/b.ts', 'diskle karşılaştır: kimlik dosya başına tek');

    // ---- Yalnız değişen dosyalar
    const F = await vite.ssrLoadModule('/src/services/changedFilter.ts');
    const f = (name, p) => ({ id: p, name, path: p, type: 'file' });
    const dir = (name, p, children, extra) => ({ id: p, name, path: p, type: 'folder', children, ...(extra || {}) });
    const tree = [
      dir('src', 'C:/r/src', [f('a.ts', 'C:/r/src/a.ts'), f('b.ts', 'C:/r/src/b.ts'), dir('deep', 'C:/r/src/deep', [f('c.ts', 'C:/r/src/deep/c.ts')])]),
      dir('docs', 'C:/r/docs', [f('x.md', 'C:/r/docs/x.md')]),
      f('README.md', 'C:/r/README.md'),
    ];
    const decor = { 'c:/r/src/a.ts': 'M', 'c:/r/src/deep/c.ts': 'U', 'c:/r/src': 'dir', 'c:/r/src/deep': 'dir' };
    const out = F.pruneToChanged(tree, decor);
    ok(out.length === 1 && out[0].name === 'src', 'değişenler: değişiklik içermeyen klasör ve dosyalar budanır');
    ok(out[0].children.map((k) => k.name).join() === 'a.ts,deep', 'değişenler: yalnız değişen dosya + onlara giden klasör kalır');
    ok(tree[0].children.length === 3, 'değişenler: kaynak ağaç değişmez (saf)');
    ok(F.pruneToChanged(tree, {}).length === 0 && F.pruneToChanged(tree, undefined).length === 0, 'değişenler: işaret yoksa boş');
    ok(F.pruneToChanged([f('A.TS', 'C:\\R\\A.TS')], { 'c:/r/a.ts': 'M' }).length === 1, 'değişenler: yol büyük/küçük harf ve ters bölü farkını yok sayar');
    ok(F.isChangedFile({ 'c:/r/d': 'dir' }, 'C:/r/d') === false, 'değişenler: klasör işareti dosya sayılmaz');
    const lazy = [dir('big', 'C:/r/big', [], { lazy: true }), dir('big2', 'C:/r/big2', [], { lazy: true })];
    const lz = F.pruneToChanged(lazy, { 'c:/r/big': 'dir' });
    ok(lz.length === 1 && lz[0].name === 'big', 'değişenler: içi okunmamış klasör, işaretliyse korunur; değilse atılır');

    // ---- Terminal dışa aktarma
    const E = await vite.ssrLoadModule('/src/services/terminalExport.ts');
    ok(E.bufferToText([{ text: 'abc  ' }, { text: 'def', wrapped: true }, { text: 'x' }, { text: '' }, { text: '   ' }]) === 'abc  def\nx', 'dışa aktar: sarılmış satırlar birleşir (aradaki boşluk korunur), sondaki boşluk/boş satırlar atılır');
    ok(E.bufferToText([]) === '', 'dışa aktar: boş tampon');
    ok(E.stripAnsi('\u001b[31mkırmızı\u001b[0m \u001b]0;başlık\u0007ok \u001b]8;;http://x\u001b\\bağ\u001b]8;;\u001b\\') === 'kırmızı ok bağ', 'ANSI: renk, OSC başlık ve bağlantı kaçışları temizlenir');
    ok(E.pipeOutputToText('\u001b[32mPS C:\\>\u001b[0m dir  \r\nx\r\n\r\n\r\n') === 'PS C:\\> dir\nx', 'boru çıktısı: ANSI, CRLF ve sondaki boş satırlar temizlenir');
    ok(E.exportFileName('PowerShell', new Date(2026, 11, 3, 9, 5)) === 'powershell-2026-12-03-0905.txt', 'dosya adı: kabuk adı + tarih-saat');
    ok(E.exportFileName('Git Bash/../x', new Date(2026, 0, 1, 0, 0)).startsWith('git-bash-x-2026-01-01-0000') && !/[\\/]/.test(E.exportFileName('a/b\\c', new Date())), 'dosya adı: yol ayırıcılar ve özel karakterler temizlenir');
    ok(E.exportFileName('???', new Date(2026, 0, 1)).startsWith('terminal-'), 'dosya adı: boş ad terminal olur');
    ok(E.countLines('') === 0 && E.countLines('a') === 1 && E.countLines('a\nb') === 2, 'satır sayacı');

    // ---- 8 dil
    const W = await vite.ssrLoadModule('/src/i18n/uiTextWorkflow.ts');
    const keys = Object.keys(W.WF_TEXT);
    ok(keys.length >= 9, 'sözlük anahtarları var');
    for (const k of keys) {
      const miss = LANGS.filter((l) => typeof W.WF_TEXT[k][l] !== 'string' || !W.WF_TEXT[k][l].trim());
      ok(miss.length === 0, `${k}: 8 dil dolu`, miss.join());
      const ph = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join(',');
      ok(LANGS.every((l) => ph(W.WF_TEXT[k][l]) === ph(W.WF_TEXT[k].en)), `${k}: yer tutucular aynı`);
    }

    // ---- Bağlantılar
    const ops = rd('src/services/useFileOperations.ts');
    ok(/COMPARE_DISK_EVENT/.test(ops) && /planDiskCompare\(/.test(ops) && /compareDiskId\(/.test(ops), 'dosya işlemleri: diskle karşılaştır dinleyicisi bağlı');
    ok(/COMPARE_DISK_EVENT/.test(rd('src/components/TabContextMenu.tsx')) && /COMPARE_DISK_EVENT/.test(rd('src/services/editorToolCommands.ts')), 'sekme menüsü ve komut paleti komutu tetikler');
    ok(/pruneToChanged\(/.test(rd('src/components/FileTree.tsx')) && /wfChangedOnly/.test(rd('src/components/FileTree.tsx')), 'gezgin: Görünüm menüsünde "yalnız değişenler" var');
    ok(/saveActive/.test(rd('src/components/Terminal.tsx')) && /getText/.test(rd('src/components/PtyView.tsx')), 'terminal: kaydet düğmesi ve tampon okuma bağlı');
    ok(!/localStorage|fetch\(|sendBeacon|XMLHttpRequest/.test(rd('src/services/compareDisk.ts') + rd('src/services/changedFilter.ts') + rd('src/services/terminalExport.ts')), 'KVKK: yeni servisler depolama/ağ kullanmaz');
    ok(!/role="alert"/.test(rd('src/components/Terminal.tsx').match(/saveActive[\s\S]{0,400}/)[0]), 'canlı duyuru role=alert kullanmaz');
  } finally { await vite.close(); }
  if (fails) { console.error(`${fails} denetim BAŞARISIZ`); process.exit(1); }
  console.log('Workflow araçları testleri geçti');
})();
