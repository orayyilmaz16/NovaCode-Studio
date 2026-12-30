// Önizleme varlık önbelleği ve sınırlı paralellik (src/services/previewAssets.ts) + Preview.tsx bağlantıları. Vite SSR ile gerçek .ts çalışır.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const ok = (c, m) => { assert.ok(c, m); console.log('ok   ' + m); };
(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const { createAssetCache, mapLimit } = await vite.ssrLoadModule('/src/services/previewAssets.ts');
    // aynı anahtar bir kez yüklenir (uçuştaki istek de paylaşılır)
    const c = createAssetCache(3); let loads = 0;
    const load = (v) => async () => { loads++; await new Promise((r) => setTimeout(r, 5)); return v; };
    const [a, b] = await Promise.all([c.get('x', load('A')), c.get('x', load('B'))]);
    ok(a === 'A' && b === 'A' && loads === 1, 'önbellek: aynı yol için tek okuma (eşzamanlı istekler paylaşılır)');
    await c.get('x', load('C')); ok(loads === 1, 'önbellek: ikinci istek diske gitmez');
    // bulunamayan sonuç saklanmaz (dosya sonradan eklenebilir)
    let n = 0; const miss = async () => (++n < 2 ? null : 'VAR');
    ok((await c.get('m', miss)) === null && (await c.get('m', miss)) === 'VAR', 'önbellek: null sonuç saklanmaz');
    // hata saklanmaz
    let h = 0; const boom = async () => { if (++h === 1) throw new Error('x'); return 'ok'; };
    let threw = false; try { await c.get('e', boom); } catch { threw = true; }
    ok(threw && (await c.get('e', boom)) === 'ok', 'önbellek: okuma hatası saklanmaz');
    // sınır: en eski çıkar
    const d = createAssetCache(3); for (const k of ['1', '2', '3', '4']) await d.get(k, async () => k);
    ok(d.size === 3, 'önbellek: en çok max kayıt'); let again = 0; await d.get('1', async () => { again++; return '1'; }); ok(again === 1, 'önbellek: en eski kayıt çıkarıldı');
    c.clear(); ok(c.size === 0, 'önbellek: clear hepsini boşaltır');
    // mapLimit: sıra korunur, eşzamanlılık sınırı aşılmaz
    let live = 0, peak = 0;
    const out = await mapLimit([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 3, async (x) => { live++; peak = Math.max(peak, live); await new Promise((r) => setTimeout(r, 4)); live--; return x * 2; });
    ok(JSON.stringify(out) === JSON.stringify([2, 4, 6, 8, 10, 12, 14, 16, 18, 20]) && peak <= 3 && peak >= 2, 'mapLimit: sıra korunur, en çok 3 eşzamanlı');
    ok((await mapLimit([], 4, async (x) => x)).length === 0, 'mapLimit: boş liste');
  } finally { await vite.close(); }
  // Preview.tsx: kaydedilmemiş içerik önbelleksiz, dosya değişince önbellek boşalır, okumalar paralel
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'components', 'Preview.tsx'), 'utf8');
  ok(/liveRef\.current\.get\([^)]*\)[\s\S]{0,120}return l;[\s\S]{0,200}textCache\.get\(/.test(src), 'Preview: editördeki kaydedilmemiş içerik önbelleğe girmez, diskten okunan metin önbellekten gelir');
  ok(/onFileChanged\?\.\(\(\) => \{ textCache\.clear\(\); urlCache\.clear\(\)/.test(src), 'Preview: dosya değişince önbellek tamamen boşalır (bayat varlık yok)');
  ok(/mapLimit\(sheets, 6[\s\S]{0,200}mapLimit\(scripts, 6[\s\S]{0,200}mapLimit\(imgs, 6/.test(src), 'Preview: stil/betik/görsel okumaları paralel');
  console.log('\nTüm önizleme varlık testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
