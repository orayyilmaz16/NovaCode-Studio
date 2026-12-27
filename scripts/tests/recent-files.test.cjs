// Son açılan dosyalar (src/services/recentFiles.ts): sıra, yineleme, sınır, listede olmayan yol, depo hatası, paletin bağlantısı.
// Çalıştırma: node scripts/tests/recent-files.test.cjs
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');

(async () => {
  const file = path.join(ROOT, 'src', 'services', 'recentFiles.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(fs.readFileSync(file, 'utf8'), file, { lang: 'ts' });
  const store = new Map();
  globalThis.window = { localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) } };
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));

  ok(JSON.stringify(m.pushPath(['b', 'c'], 'a')) === '["a","b","c"]', 'yeni yol başa gelir');
  ok(JSON.stringify(m.pushPath(['a', 'b', 'c'], 'c')) === '["c","a","b"]', 'tekrar açılan yol başa taşınır, çoğalmaz');
  ok(m.pushPath(Array.from({ length: 30 }, (_, i) => `p${i}`), 'yeni').length === 30 && m.pushPath(['x'], '').length === 1, 'en çok 30 yol; boş yol eklenmez');
  ok(JSON.stringify(m.orderByRecent(['a', 'b', 'c', 'd'], ['c', 'zzz', 'a'])) === '["c","a","b","d"]', 'son açılanlar önde, diğerlerinin sırası korunur, listede olmayan atlanır');
  ok(JSON.stringify(m.orderByRecent(['a', 'b'], [])) === '["a","b"]', 'geçmiş yoksa sıra değişmez');

  m.pushRecent('C:\\ws\\a.ts'); m.pushRecent('C:\\ws\\b.ts'); m.pushRecent('C:\\ws\\a.ts');
  ok(JSON.stringify(m.loadRecent()) === '["C:\\\\ws\\\\a.ts","C:\\\\ws\\\\b.ts"]', 'depo yazma/okuma sırası doğru');
  m.clearRecent(); ok(m.loadRecent().length === 0, 'temizle geçmişi siler');
  store.set('nova.recentFiles', '{bozuk'); ok(m.loadRecent().length === 0, 'bozuk depo boş liste döner');
  store.set('nova.recentFiles', '[1,"a",null]'); ok(JSON.stringify(m.loadRecent()) === '["a"]', 'dizge olmayan öğeler süzülür');
  globalThis.window = { localStorage: { getItem() { throw new Error('kapalı'); }, setItem() { throw new Error('dolu'); }, removeItem() { throw new Error('x'); } } };
  let threw = false; try { m.pushRecent('a'); m.clearRecent(); m.loadRecent(); } catch { threw = true; }
  ok(!threw, 'depo erişimi hata verirse akış durmaz');

  const pal = fs.readFileSync(path.join(ROOT, 'src/components/CommandPalette.tsx'), 'utf8');
  const app = appSource();
  ok(/orderByRecent\(files, loadRecent\(\)\)/.test(pal) && /q \? files :/.test(pal), 'palet yalnız boş sorguda son açılanları öne alır');
  ok(/if \(file\.path\) pushRecent\(file\.path\)/.test(app), 'dosya açma yolu son açılanı kaydeder');
  console.log(fails ? `\n${fails} hata` : '\nrecent-files testleri geçti');
})();
