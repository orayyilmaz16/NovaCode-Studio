// src/services/mdTools.ts (GR5): içindekiler ve tablo hizalama.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const M = await vite.ssrLoadModule('/src/services/mdTools.ts');
    const md = '# Başlık\n\n## Kurulum ve Çalıştırma\ntext\n```sh\n# yorum, başlık değil\n```\n### Alt `kod` [bağ](http://x)\n## Kurulum ve Çalıştırma\n##### Derin\n';
    const toc = M.buildToc(md).split('\n');
    ok(toc[0] === '- [Başlık](#başlık)' && toc[1] === '  - [Kurulum ve Çalıştırma](#kurulum-ve-çalıştırma)', 'başlıklar, girinti ve Unicode bağlantı kimliği');
    ok(!toc.join().includes('yorum') && toc.some((l) => l.includes('#kurulum-ve-çalıştırma-1')), 'kod çiti içi atlanır; yinelenen başlığa -1 eki');
    ok(toc.some((l) => l.trim() === '- [Alt kod bağ](#alt-kod-bağ)') && !toc.join().includes('Derin'), 'satır içi işaretler temizlenir; varsayılan en çok seviye 4');
    ok(M.buildToc('düz metin') === '' && M.buildToc(null) === '', 'başlık yoksa ya da geçersiz girdide boş');
    const t = '|a|bb|c|\n|:--|--:|---|\n|uzun metin|x|\u00e7\u00f6|\n';
    const f = M.formatTable(t).split('\n');
    ok(f.length === 3 && f[0] === '| a          | bb  | c   |' && f[1] === '| :--------- | --: | --- |' && f[2] === '| uzun metin | x   | çö  |', 'sütunlar hizalanır, hizalama işaretleri korunur');
    ok(M.formatTable('sadece metin') === null && M.formatTable('a|b\nc|d') === null && M.formatTable('') === null, 'tablo değilse null (editör metne dokunmaz)');
    ok(M.formatTable('| a | b \\| c |\n|---|---|\n| 1 | 2 |').includes('b \\| c'), 'kaçışlı | hücreyi bölmez');
    const ea = fs.readFileSync(path.join(root, 'src/components/EditorArea.tsx'), 'utf8');
    ok(/nova\.mdToc/.test(ea) && /nova\.mdTable/.test(ea) && /editorLangId == 'markdown'/.test(ea), 'editör eylemleri yalnız markdown dosyasında');
    console.log(`md-tools: ${n} denetim geçti`);
  } finally { await vite.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
