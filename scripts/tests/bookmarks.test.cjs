// Yer imleri: saf mantık (bookmarks.ts) + editör bağlantısı ve durum çubuğu satır sonu (kaynak denetimi).
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let failed = 0;
const ok = (c, m) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${m}`); if (!c) failed++; };

(async () => {
  const file = path.join(root, 'src', 'services', 'bookmarks.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(rd('src/services/bookmarks.ts'), file, { lang: 'ts' });
  const store = new Map();
  global.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));

  ok(JSON.stringify(m.normalizeLines([5, 2, 2, 0, -1, 3.7, NaN])) === '[2,3,5]', 'normalizeLines: tekrarsız, ≥1, tamsayı, artan');
  ok(m.normalizeLines(Array.from({ length: 80 }, (_, i) => i + 1)).length === m.MAX_PER_FILE, 'normalizeLines: dosya başına üst sınır');
  ok(JSON.stringify(m.toggleLine([2, 5], 5)) === '[2]' && JSON.stringify(m.toggleLine([2], 5)) === '[2,5]', 'toggleLine: ekler ve kaldırır');
  ok(m.stepLine([], 3, 1) === null, 'stepLine: yer imi yoksa null');
  ok(m.stepLine([2, 8, 20], 8, 1) === 20 && m.stepLine([2, 8, 20], 20, 1) === 2, 'stepLine: sonraki, sonda başa sarar');
  ok(m.stepLine([2, 8, 20], 8, -1) === 2 && m.stepLine([2, 8, 20], 2, -1) === 20, 'stepLine: önceki, başta sona sarar');
  m.saveBookmarks({ 'file:///a.ts': [3, 1], 'file:///b.ts': [] });
  const back = m.loadBookmarks();
  ok(JSON.stringify(back['file:///a.ts']) === '[1,3]' && !('file:///b.ts' in back), 'kaydet/yükle: sıralı, boş dosya yazılmaz');
  store.set('nova.bookmarks', '{bozuk');
  ok(Object.keys(m.loadBookmarks()).length === 0, 'bozuk kayıt sessizce boş döner');
  m.saveBookmarks({ x: [1] }); m.clearBookmarks();
  ok(Object.keys(m.loadBookmarks()).length === 0, 'clearBookmarks: kayıt silinir');

  const be = rd('src/services/bookmarkEditor.ts');
  ok(/KeyK/.test(be) && /KeyL/.test(be) && /KeyJ/.test(be) && /marginClassName: 'nova-bookmark'/.test(be), 'editör: Ctrl+Alt+K/L/J ve kenar işareti');
  ok(/attachBookmarks\(ed, mon\)/.test(rd('src/components/EditorArea.tsx')), 'EditorArea yer imlerini bağlar');
  ok(/nova-bookmark/.test(rd('src/style.css')) && !/var\(--accent/.test(rd('src/style.css')), 'stil: tek vurgu jetonu, yeni renk yok');
  const sc = rd('src/components/StatusCursor.tsx');
  ok(/export const StatusEol/.test(sc) && /setEol\(other\)/.test(sc), 'durum çubuğu: satır sonu göstergesi tıklayınca çevirir');
  ok(/pushEOL\(kind === 'CRLF' \? 1 : 0\)/.test(rd('src/services/editorBridge.ts')), 'editorBridge: pushEOL ile geri alınabilir çevirme');
  ok(/<StatusEol \/>/.test(rd('src/App.tsx')), 'App durum çubuğuna satır sonunu ekler');

  if (failed) { console.error(`${failed} denetim BAŞARISIZ`); process.exit(1); }
  console.log('Yer imi ve satır sonu testleri geçti');
})();
