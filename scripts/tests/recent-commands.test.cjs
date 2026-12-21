// Son kullanılan paleti komutları (src/services/recentCommands.ts): sıra, yineleme, sınır, bozuk depo, paletin bağlantısı.
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
(async () => {
  const file = path.join(ROOT, 'src', 'services', 'recentCommands.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(fs.readFileSync(file, 'utf8'), file, { lang: 'ts' });
  const store = new Map();
  globalThis.window = { localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) } };
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));
  ok(JSON.stringify(m.pushCommand(['b', 'c'], 'a')) === '["a","b","c"]', 'yeni komut başa gelir');
  ok(JSON.stringify(m.pushCommand(['a', 'b', 'c'], 'c')) === '["c","a","b"]', 'tekrar kullanılan başa taşınır, çoğalmaz');
  ok(m.pushCommand(Array.from({ length: 8 }, (_, i) => `c${i}`), 'yeni').length === 8 && m.pushCommand(['x'], '').length === 1, 'en çok 8 komut; boş kimlik eklenmez');
  const cmds = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
  ok(m.orderCommands(cmds, ['c', 'zzz', 'a']).map((x) => x.id).join() === 'c,a,b,d', 'son kullanılanlar önde, diğerlerinin sırası korunur, olmayan kimlik atlanır');
  ok(m.orderCommands(cmds, []).map((x) => x.id).join() === 'a,b,c,d', 'geçmiş yoksa sıra değişmez');
  m.pushRecentCommand('x'); m.pushRecentCommand('y'); m.pushRecentCommand('x');
  ok(JSON.stringify(m.loadRecentCommands()) === '["x","y"]', 'depo yazma/okuma sırası doğru');
  m.clearRecentCommands(); ok(m.loadRecentCommands().length === 0, 'temizle geçmişi siler');
  store.set('nova.recentCommands', '{bozuk'); ok(m.loadRecentCommands().length === 0, 'bozuk depo boş liste döner');
  store.set('nova.recentCommands', '[1,"a",null]'); ok(JSON.stringify(m.loadRecentCommands()) === '["a"]', 'dizge olmayan öğeler süzülür');
  globalThis.window = { localStorage: { getItem() { throw new Error('k'); }, setItem() { throw new Error('d'); }, removeItem() { throw new Error('x'); } } };
  let threw = false; try { m.pushRecentCommand('a'); m.clearRecentCommands(); m.loadRecentCommands(); } catch { threw = true; }
  ok(!threw, 'depo erişimi hata verirse akış durmaz');
  const pal = fs.readFileSync(path.join(ROOT, 'src/components/CommandPalette.tsx'), 'utf8');
  ok(/q \? commands : orderCommands\(commands, loadRecentCommands\(\)\)/.test(pal) && /pushRecentCommand\(c\.id\); c\.run\(\)/.test(pal), 'palet yalnız boş sorguda öne alır ve çalıştırılan komutu kaydeder');
  console.log(fails ? `\n${fails} hata` : '\nrecent-commands testleri geçti');
})();
