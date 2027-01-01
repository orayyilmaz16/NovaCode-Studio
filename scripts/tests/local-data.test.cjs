// src/services/localData.ts: yerel veri listele/dışa aktar/temizle (GV2).
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
(async () => {
  const L = await import(pathToFileURL(path.join(__dirname, '..', '..', 'src', 'services', 'localData.ts')).href);
  const mk = (o) => { const m = new Map(Object.entries(o)); return { get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, getItem: (k) => (m.has(k) ? m.get(k) : null), removeItem: (k) => { m.delete(k); }, m }; };
  const classes = { _not: { tr: 'x' }, 'nova.theme': { tur: 'tercih' }, 'nova.recent': { tur: 'icerik' } };
  const mkStore = () => mk({ 'nova.theme': 'dark', 'nova.recent': '["C:/gizli/proje"]', 'nova.yeni': 'abc', 'baska.uygulama': 'dokunma' });
  let s = mkStore();
  const sum = L.summarize(s, classes);
  ok(sum.total === 3 && sum.tercih === 1 && sum.icerik === 2, 'yalnız nova.* sayılır; bilinmeyen anahtar içerik sayılır');
  ok(sum.entries.every((e) => !('value' in e)) && sum.bytes === (4 + 18 + 3) * 2, 'değer gösterilmez, boyut hesaplanır');
  ok(L.classOf('_not', classes) === 'icerik', '_not açıklaması tercih sayılmaz');
  const ex = L.buildExport(s, classes, false, new Date('2027-01-01T00:00:00Z'));
  ok(Object.keys(ex.items).join() === 'nova.theme' && ex.includesContent === false && ex.exportedAt === '2027-01-01T00:00:00.000Z', 'varsayılan dışa aktarma yalnız tercihler');
  const ex2 = L.buildExport(s, classes, true);
  ok(Object.keys(ex2.items).length === 3 && ex2.includesContent === true && !('baska.uygulama' in ex2.items), 'içerik istenince eklenir, başka uygulama anahtarı asla');
  ok(L.clearLocal(s, classes, 'icerik') === 2 && s.m.has('nova.theme') && !s.m.has('nova.recent') && s.m.has('baska.uygulama'), 'içerik temizliği tercihleri ve yabancı anahtarı korur');
  s = mkStore();
  ok(L.clearLocal(s, classes, 'hepsi') === 3 && [...s.m.keys()].join() === 'baska.uygulama', 'hepsi: tüm nova.* silinir, yabancı kalır');
  const bad = { length: 1, key: () => 'nova.x', getItem: () => 'v', removeItem() { throw new Error('kilitli'); } };
  ok(L.clearLocal(bad, classes, 'hepsi') === 0, 'silinemeyen kayıt fırlatmaz');
  ok(L.summarize(mk({}), classes).total === 0, 'boş depo');
  console.log(`local-data: ${n} denetim geçti`);
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
