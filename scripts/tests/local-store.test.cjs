// src/services/localStore.ts: istisnasız okuma/yazma (G4). Node'un yerel .ts desteğiyle doğrudan içe aktarılır.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
(async () => {
  const mem = new Map();
  global.window = { localStorage: { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: (k) => { mem.delete(k); } } };
  const s = await import(pathToFileURL(path.join(__dirname, '..', '..', 'src', 'services', 'localStore.ts')).href);
  ok(s.readString('x', 'd') === 'd', 'yok anahtar varsayılanı verir');
  s.writeString('x', 'v'); ok(s.readString('x', 'd') === 'v', 'yazılan okunur');
  ok(s.readFlag('f', true) === true && s.readFlag('f') === false, 'bayrak: kayıt yokken varsayılan');
  s.writeFlag('f', false); ok(s.readFlag('f', true) === false, 'bayrak 0 varsayılanı ezer');
  s.writeFlag('f', true); ok(s.readFlag('f') === true, 'bayrak 1');
  s.writeJson('j', { a: [1, 2] }); ok(JSON.stringify(s.readJson('j', null)) === '{"a":[1,2]}', 'JSON gidiş-dönüş');
  mem.set('bad', '{oops'); ok(s.readJson('bad', 7) === 7, 'bozuk JSON varsayılana düşer');
  mem.set('arr', '{"a":1}'); ok(JSON.stringify(s.readJson('arr', [], Array.isArray)) === '[]', 'doğrulamadan geçmeyen kayıt varsayılana düşer');
  s.removeKey('x'); ok(s.readString('x', 'd') === 'd', 'silinen anahtar yok sayılır');
  // depolama hata fırlatırsa
  global.window = { localStorage: { getItem() { throw new Error('kapalı'); }, setItem() { throw new Error('dolu'); }, removeItem() { throw new Error('x'); } } };
  ok(s.readString('x', 'd') === 'd' && s.readFlag('f', true) === true && s.readJson('j', 3) === 3, 'okuma istisnada varsayılana döner');
  ok(s.writeString('x', 'v') === false && s.writeJson('j', {}) === false, 'yazma istisnada false döner, fırlatmaz');
  s.removeKey('x'); ok(true, 'silme istisnada fırlatmaz');
  delete global.window; ok(s.readString('x', 'd') === 'd' && s.writeString('x', '1') === false, 'window yokken güvenli');
  console.log(`local-store: ${n} denetim geçti`);
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
