// Gezgin geri alma (src/services/fileUndo.ts): yığın sınırı, ters işlem planı, kaynak bağları, 8 dilli metinler.
// Çalıştırma: node scripts/tests/file-undo.test.cjs
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
(async () => {
  const file = path.join(ROOT, 'src', 'services', 'fileUndo.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(fs.readFileSync(file, 'utf8'), file, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));

  const a = { kind: 'rename', from: 'C:\\w\\a.txt', to: 'C:\\w\\b.txt' };
  const s1 = m.pushUndo([], a);
  ok(s1.length === 1 && s1[0] === a, 'pushUndo: kayıt eklenir');
  const base = []; m.pushUndo(base, a);
  ok(base.length === 0, 'pushUndo: verilen diziyi değiştirmez');
  let st = [];
  for (let i = 0; i < m.UNDO_LIMIT + 7; i++) st = m.pushUndo(st, { kind: 'copy', to: `x${i}` });
  ok(st.length === m.UNDO_LIMIT && st[0].to === 'x7' && st[st.length - 1].to === `x${m.UNDO_LIMIT + 6}`, 'pushUndo: sınırı aşınca en eskiyi atar');
  ok(m.pushUndo([a, a, a], a, 2).length === 2, 'pushUndo: özel sınır');

  ok(JSON.stringify(m.planUndo(a)) === JSON.stringify({ op: 'rename', from: 'C:\\w\\b.txt', to: 'C:\\w\\a.txt' }), 'planUndo: yeniden adlandırma tersine çevrilir');
  ok(m.planUndo({ kind: 'move', from: '/w/a.txt', to: '/w/sub/a.txt' }).op === 'rename', 'planUndo: taşıma geri taşınır');
  const cp = m.planUndo({ kind: 'copy', to: '/w/a copy.txt' });
  ok(cp.op === 'trash' && cp.path === '/w/a copy.txt', 'planUndo: kopya çöp kutusuna gider (kalıcı silme planı yok)');
  const cr = m.planUndo({ kind: 'create', to: '/w/yeni.txt' });
  ok(cr.op === 'trash' && cr.path === '/w/yeni.txt', 'planUndo: yeni oluşturulan çöp kutusuna gider');
  ok(m.baseName('C:\\w\\sub\\a.txt') === 'a.txt' && m.baseName('/w/sub/a.txt') === 'a.txt' && m.baseName('a.txt') === 'a.txt', 'baseName: iki ayırıcı');

  // Kaynak bağları: kayıt noktaları, geri alma işleyicisi, tuş ve menü, App bağı
  const ops = rd('src/services/useFileOperations.ts');
  const moves = rd('src/services/useFileMoves.ts');
  ok(/record\?\.\(\{ kind: 'rename'/.test(moves) && /record\?\.\(\{ kind: 'move'/.test(moves), 'taşıma ve yeniden adlandırma geri alma yığınına yazılır');
  ok(/record\(\{ kind: 'copy', to: dest \}\)/.test(ops), 'çoğalt/yapıştır (kopya) geri alma yığınına yazılır');
  ok(/api\.deleteItem\(plan\.path\)/.test(ops) && !/permanent/.test(ops.slice(ops.indexOf('handleUndo'))), 'geri alma kopyayı çöp kutusuna taşır, kalıcı silme istemez');
  ok(/\[currentRootPath\]\);/.test(ops) && /undoRef\.current = \[\]/.test(ops), 'çalışma klasörü değişince yığın sıfırlanır');
  ok(/existed = await api\.readDirectory\(parent\)/.test(ops) && /if \(made && !existed\) record\(\{ kind: 'create'/.test(ops), 'oluştur: yalnız önceden olmayan öğe geri alma yığınına yazılır (var olan dosya çöpe gitmez)');
  ok(/handleCompare = async/.test(ops) && /liveContent\.current\.get\(f\.id\)/.test(ops) && /diff:compare:/.test(ops), 'karşılaştır: iki dosya okunur, kaydedilmemiş içerik önceliklidir, fark sekmesi açılır');
  ok(/many\.length === 2 && many\.every\(\(i\) => i\.type === 'file'/.test(rd('src/components/FileTree.tsx')) && /onCompare=\{eCompare\}/.test(appSource()), 'karşılaştır: yalnız tam iki dosya seçiliyken etkin, App bağlar');
  const tree = rd('src/components/FileTree.tsx');
  ok(/expCopyName/.test(rd('src/components/FileTree.tsx')) && /expCopyPaths/.test(rd('src/components/FileTree.tsx')) && /expProperties/.test(rd('src/components/FileTree.tsx')), 'gezgin menüsü: adı kopyala, yolları kopyala (çoklu seçim) ve Özellikler var');
  ok(/e\.altKey && !e\.shiftKey[^\n]*'Enter'[^\n]*onProperties/.test(rd('src/components/FileTree.tsx')) && /e\.altKey && e\.shiftKey[^\n]*'c'/.test(rd('src/components/FileTree.tsx')), 'gezgin klavyesi: Alt+Enter Özellikler, Shift+Alt+C yolu kopyalar');
  ok(/e\.key\.toLowerCase\(\) === 'z'/.test(tree) && /closest\?\.\('input, textarea'\)/.test(tree) && /t\('expUndo'\)/.test(tree), 'Ctrl+Z (giriş alanında devre dışı) ve menü satırı var');
  ok(/onUndo=\{eUndo\}/.test(appSource()) && /canUndo=\{undoCount > 0\}/.test(appSource()), 'App geri almayı gezgine bağlar');
  const ui = rd('src/i18n/uiText.ts');
  ok(['expUndo', 'expUndone', 'expUndoFail'].every((k) => new RegExp(`${k}: \\{\\n\\s+tr: [^\\n]*en: [^\\n]*de: [^\\n]*ru: [^\\n]*ar: [^\\n]*es: [^\\n]*fr: [^\\n]*az: `).test(ui)), 'geri alma metinleri 8 dilde');
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm geri alma testleri geçti');
})();
