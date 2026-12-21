// Snippet dışa/içe aktarma (src/services/snippetsIo.ts): metin denetimi, dosya adı, arayüz bağı, 8 dil.
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
(async () => {
  const file = path.join(ROOT, 'src', 'services', 'snippetsIo.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(rd('src/services/snippetsIo.ts'), file, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));
  ok(m.checkImportText('{"A":{"prefix":"a","body":"x"}}').ok === true, 'geçerli nesne kabul');
  ok(m.checkImportText('\uFEFF{"A":{}}').text === '{"A":{}}', 'BOM atılır');
  ok(m.checkImportText('').error === 'empty' && m.checkImportText('   \n').error === 'empty', 'boş metin ret');
  ok(m.checkImportText('{bozuk').error === 'not-json' && m.checkImportText('[1,2]').error === 'not-json' && m.checkImportText('null').error === 'not-json' && m.checkImportText('"x"').error === 'not-json', 'JSON olmayan, dizi, null ve ilkel değer ret');
  ok(m.checkImportText('{"a":"' + 'x'.repeat(m.MAX_IMPORT_BYTES) + '"}').error === 'too-large', '256 KB üstü ret');
  ok(m.snippetsExportName('user') === 'nova-snippets.json' && m.snippetsExportName('workspace') === 'nova-snippets-workspace.json', 'dışa aktarma dosya adı sabit');
  const ed = rd('src/components/SnippetsEditor.tsx');
  ok(/checkImportText\(await f\.text\(\)\)/.test(ed) && /f\.size > MAX_IMPORT_BYTES/.test(ed) && /accept="\.json,application\/json"/.test(ed), 'editör: içe aktarma boyut ve biçimi denetler');
  ok(/setText\(r\.text\)/.test(ed) && !/api\.save\([^)]*r\.text/.test(ed), 'içe aktarılan metin yalnız kutuya yazılır; kaydetme kullanıcının Kaydet eylemiyle (ana süreç doğrular)');
  const tx = rd('src/i18n/uiTextDev.ts');
  for (const k of ['snImport', 'snExport', 'snImported', 'snImportBig', 'snImportBad']) {
    const b = new RegExp(`\\b${k}: \\{([\\s\\S]*?)\\n  \\},`).exec(tx);
    ok(b && ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}: "`).test(b[1])), `${k}: 8 dilde`);
  }
  console.log(fails ? `\n${fails} hata` : '\nsnippets-io testleri geçti');
})();
