// Sabitlenmiş sekmeler (src/services/pinnedTabs.ts): sıralama, sınır, saklama, kapatma koruması ve arayüz bağları (kaynak denetimi).
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let failed = 0;
const ok = (c, m) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${m}`); if (!c) failed++; };

(async () => {
  const store = new Map();
  global.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  const file = path.join(root, 'src', 'services', 'pinnedTabs.ts');
  const { transformWithOxc } = await import('vite');
  // react içe aktarımı bu testte gereksiz: kanca yerine boş bir taklit konur (bare specifier data: URL'den çözülemez)
  const src = rd('src/services/pinnedTabs.ts').replace("import { useSyncExternalStore } from 'react';", 'const useSyncExternalStore = () => 0;');
  const out = await transformWithOxc(src, file, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));

  const A = { id: '/w/a.ts', path: '/w/a.ts' }, B = { id: '/w/b.ts', path: '/w/b.ts' }, C = { id: '/w/c.ts', path: '/w/c.ts' };
  ok(m.pinnedFirst([A, B, C]).map((f) => f.id).join() === '/w/a.ts,/w/b.ts,/w/c.ts', 'hiç sabit yoksa sıra aynı');
  ok(m.togglePinned(C) === true && m.isPinned(C), 'sabitle: true döner');
  ok(m.pinnedFirst([A, B, C]).map((f) => f.id).join() === '/w/c.ts,/w/a.ts,/w/b.ts', 'sabitlenen başa gelir, diğerlerinin sırası korunur');
  m.togglePinned(A);
  ok(m.pinnedFirst([A, B, C]).map((f) => f.id).join() === '/w/a.ts,/w/c.ts,/w/b.ts', 'birden çok sabit: kendi içlerinde özgün sıra');
  ok(JSON.parse(store.get('nova.pinnedTabs')).sort().join() === '/w/a.ts,/w/c.ts', 'yalnız dosya yolları cihazda saklanır');
  m._reloadForTest();
  ok(m.isPinned(A) && m.isPinned(C) && !m.isPinned(B), 'yeniden yüklemede kalıcı');
  ok(m.togglePinned(A) === false && !m.isPinned(A), 'sabitlemeyi kaldır: false döner');
  const D = { id: 'diff:compare:x|y' };
  m.togglePinned(D);
  ok(!JSON.parse(store.get('nova.pinnedTabs')).some((k) => k.startsWith('diff:')), 'fark/karşılaştırma sekmeleri kalıcı saklanmaz');
  m.togglePinned(D);
  store.set('nova.pinnedTabs', '{bozuk'); m._reloadForTest();
  ok(!m.isPinned(C), 'bozuk kayıt sessizce boş sayılır');
  store.set('nova.pinnedTabs', JSON.stringify(Array.from({ length: 80 }, (_, i) => `/w/${i}.ts`))); m._reloadForTest();
  ok(m.isPinned({ id: '/w/0.ts', path: '/w/0.ts' }) && !m.isPinned({ id: '/w/79.ts', path: '/w/79.ts' }), `yükleme sınırı ${m.MAX_PINNED}`);
  for (let i = 0; i < 40; i++) m.togglePinned({ id: `/n/${i}`, path: `/n/${i}` });
  ok(m.togglePinned({ id: '/n/zzz', path: '/n/zzz' }) === false && !m.isPinned({ id: '/n/zzz', path: '/n/zzz' }), 'üst sınır dolunca yeni sabitleme reddedilir');

  const tg = rd('src/services/useTabGroups.ts');
  ok(/isPinned\(f\)\) return;/.test(tg), 'closeInGroup: sabitlenmiş sekme Ctrl+W ile kapanmaz');
  const ea = rd('src/components/EditorArea.tsx');
  ok(/e\.button === 1 && !pin/.test(ea) && /\{!pin && <button/.test(ea) && /pinnedFirst\(openFiles\)/.test(ea) && /data-pin/.test(ea), 'arayüz: orta tık ve X korunur, iğne düğmesi, sabitler başta');

  if (failed) { console.error(`${failed} denetim BAŞARISIZ`); process.exit(1); }
  console.log('Sabit sekme testleri geçti');
})();
