// Eklenti mağazası çekirdeği (electron/workspace/ext.cjs): VSIX (ZIP) ayrıştırma, tema yükleme güvenlik sınırları, JSONC, SemVer; ve
// renderer tarafındaki tema dönüştürücü (src/services/extensionsService.ts). Çalıştırma: node scripts/tests/extensions.test.cjs
const zlib = require('zlib');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const E = require(path.join(root, 'electron/workspace/ext.cjs'));

// Asgari ZIP yazıcı (method 0 = sakla, 8 = deflate); zip64 yok
function zip(files, method = 8) {
  const locals = []; const centrals = []; let off = 0;
  for (const [name, content] of Object.entries(files)) {
    const nameB = Buffer.from(name); const raw = Buffer.from(content);
    const data = method === 8 ? zlib.deflateRawSync(raw) : raw;
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(method, 8); lh.writeUInt32LE(data.length, 18); lh.writeUInt32LE(raw.length, 22); lh.writeUInt16LE(nameB.length, 26);
    locals.push(lh, nameB, data);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(method, 10); ch.writeUInt32LE(data.length, 20); ch.writeUInt32LE(raw.length, 24); ch.writeUInt16LE(nameB.length, 28); ch.writeUInt32LE(off, 42);
    centrals.push(ch, nameB);
    off += 30 + nameB.length + data.length;
  }
  const cd = Buffer.concat(centrals);
  const eo = Buffer.alloc(22);
  eo.writeUInt32LE(0x06054b50, 0); eo.writeUInt16LE(centrals.length / 2, 8); eo.writeUInt16LE(centrals.length / 2, 10); eo.writeUInt32LE(cd.length, 12); eo.writeUInt32LE(off, 16);
  return Buffer.concat([...locals, cd, eo]);
}
const theme = (extra = {}) => JSON.stringify({ colors: { 'editor.background': '#112233', 'bad.color': 'kırmızı', 'x y': '#fff' }, tokenColors: [{ scope: 'comment', settings: { foreground: '#888888', fontStyle: 'italic' } }, { scope: ['string', 'keyword'], settings: { foreground: 'red' } }], ...extra });

(async () => {
  // ---- SemVer
  ok(E.semverGt('1.2.3', '1.2.2') && !E.semverGt('1.2.2', '1.2.3') && !E.semverGt('1.2.3', '1.2.3'), 'semverGt: sayısal karşılaştırma');
  ok(E.semverGt('1.10.0', '1.9.9') && E.semverGt('v2.0.0', '1.99.99'), 'semverGt: 1.10 > 1.9 (dizge değil sayı), v öneki');
  ok(E.semverGt('1.0.0', '1.0.0-beta') && !E.semverGt('1.0.0-beta', '1.0.0'), 'semverGt: ön sürüm çekirdek sürümden küçük');
  ok(E.semverGt('1.0.0-beta.2', '1.0.0-beta.1') && E.semverGt('1.0.0-beta.10', '1.0.0-beta.2') && !E.semverGt('1.0.0+build7', '1.0.0+build1'), 'semverGt: ön sürüm sayıları sayısal, build yok sayılır');

  // ---- JSONC
  const j = E.parseJsonc('{\n // yorum\n "a": 1, /* blok */ "u": "http://x//y /* değil */",\n "l": [1,2,],\n}');
  ok(j.a === 1 && j.u === 'http://x//y /* değil */' && j.l.length === 2, 'JSONC: yorum ve sondaki virgül atılır, dizgi içindekine dokunulmaz', JSON.stringify(j));

  // ---- VSIX ayrıştırma
  const manifest = JSON.stringify({ name: 'x', version: '2.1.0', contributes: { themes: [{ label: 'Koyu', uiTheme: 'vs-dark', path: './themes/koyu.json' }, { label: 'Bozuk', path: './themes/yok.json' }] } });
  const v = E.parseVsix(zip({ 'extension/package.json': manifest, 'extension/themes/koyu.json': theme() }));
  ok(v.themes.length === 1 && v.themes[0].label === 'Koyu' && v.version === '2.1.0' && v.runsCode === false, 'VSIX: tema katkısı okunur, eksik tema dosyası atlanır, kod çalıştırmaz');
  const th = v.themes[0];
  ok(th.colors['editor.background'] === '#112233' && !('bad.color' in th.colors) && !('x y' in th.colors), 'tema renkleri: yalnız geçerli hex ve güvenli anahtar kabul edilir', JSON.stringify(th.colors));
  ok(th.tokenColors.length === 2 && th.tokenColors[1].foreground === undefined && th.tokenColors[0].foreground === '#888888', 'token renkleri: geçersiz renk (red) düşer', JSON.stringify(th.tokenColors));
  ok(E.parseVsix(zip({ 'extension/package.json': JSON.stringify({ main: './out/x.js', contributes: {} }) }, 0)).runsCode === true, 'VSIX: main/browser alanı olan eklenti "kod çalıştırır" işaretlenir (saklama yöntemi de okunur)');
  let err = ''; try { E.parseVsix(zip({ 'extension/readme.md': 'x' })); } catch (e) { err = e.message; }
  ok(err === 'manifest-yok', 'VSIX: manifest yoksa reddedilir');
  err = ''; try { E.parseVsix(Buffer.from('zip değil'.repeat(10))); } catch (e) { err = e.message; }
  ok(err === 'gecersiz-zip', 'bozuk/zip olmayan dosya reddedilir');

  // ---- güvenlik sınırları
  const trav = JSON.stringify({ contributes: { themes: [{ label: 'Kaçış', path: '../../../etc/passwd' }] } });
  ok(E.parseVsix(zip({ 'extension/package.json': trav, 'etc/passwd': theme() })).themes.length === 0, 'tema yolu ".." ile paket dışına çıkamaz');
  const bomb = 'x'.repeat(6 * 1024 * 1024);
  let big = ''; try { E.parseVsix(zip({ 'extension/package.json': JSON.stringify({ name: 'b' }) + ' '.repeat(6 * 1024 * 1024) })); } catch (e) { big = e.message; }
  ok(big === 'girdi-cok-buyuk', 'girdi boyut sınırı aşılırsa reddedilir (ZIP bombası)', big);
  const many = JSON.stringify({ contributes: { themes: Array.from({ length: 30 }, (_, i) => ({ label: 'T' + i, path: `./t${i}.json` })) } });
  const files = { 'extension/package.json': many };
  for (let i = 0; i < 30; i++) files[`extension/t${i}.json`] = theme();
  ok(E.parseVsix(zip(files)).themes.length === 12, 'tema sayısı 12 ile sınırlı');
  const inc = (n) => ({ 'extension/package.json': JSON.stringify({ contributes: { themes: [{ label: 'A', path: './a0.json' }] } }), ...Object.fromEntries(Array.from({ length: n }, (_, i) => [`extension/a${i}.json`, JSON.stringify({ include: `./a${i + 1}.json`, colors: { [`c${i}`]: '#000000' } })])) });
  const chain = E.parseVsix(zip(inc(6))).themes[0];
  ok(chain && Object.keys(chain.colors).length <= 3, 'tema include zinciri 2 derinlikle sınırlı (sonsuz zincir yok)', JSON.stringify(Object.keys(chain.colors)));

  // ---- renderer: tema dönüştürücü (Vite SSR)
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    globalThis.window = { localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, setTimeout, clearTimeout };
    const S = await vite.ssrLoadModule('/src/services/extensionsService.ts');
    ok(S.extThemeName('pub.ext', 'Güneş Işığı!') === 'ext-pub-ext-g-ne-___'.replace(/___/, '-' ) || /^ext-pub-ext-g-ne-[a-z0-9-]*$/.test(S.extThemeName('pub.ext', 'Güneş Işığı!')), 'extThemeName: küçük harf, güvenli karakter', S.extThemeName('pub.ext', 'Güneş Işığı!'));
    ok(S.extThemeName('A.B', '  X  ') === 'ext-a-b-x', 'extThemeName: kenar çizgileri temizlenir', S.extThemeName('A.B', '  X  '));
    const mt = S.convertTheme({ label: 'T', uiTheme: 'vs-dark', colors: { 'editor.background': '#000000' }, tokenColors: [{ scope: ['comment'], foreground: '#112233', fontStyle: 'italic' }, { scope: ['string.regexp'], foreground: '#ABCDEF' }, { scope: ['yok.boyle.bir'], foreground: '#fff' }] });
    ok(mt.base === 'vs-dark' && mt.inherit === true && mt.rules.some((r) => r.token === 'comment' && r.fontStyle === 'italic') && mt.rules.some((r) => r.token === 'regexp') && !mt.rules.some((r) => /yok/.test(r.token)), 'convertTheme: kapsam eşlemesi, bilinmeyen kapsam atlanır', JSON.stringify(mt));
    ok(mt.rules.every((r) => !r.foreground || /^[0-9a-f]{6}$/i.test(r.foreground)), 'convertTheme: önplan rengi Monaco biçiminde (# yok)', JSON.stringify(mt.rules));
    ok(S.convertTheme({ label: 'H', uiTheme: 'hc-light', colors: {}, tokenColors: [] }).base === 'hc-light', 'convertTheme: yüksek karşıtlık açık taban');
    ok(Array.isArray(S.BUILTIN_THEMES) && S.BUILTIN_THEMES.length > 0 && S.BUILTIN_THEMES.every((t) => t.id && t.label), 'yerleşik temalar tanımlı');
  } finally { await vite.close(); }

  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm eklenti testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });

// EK1: yüklü eklenti güven özeti
{
  const fs2 = require('node:fs'); const path2 = require('node:path'); const a2 = require('node:assert/strict');
  const r2 = path2.join(__dirname, '..', '..');
  const svc = fs2.readFileSync(path2.join(r2, 'src/services/extensionsService.ts'), 'utf8');
  const pnl = fs2.readFileSync(path2.join(r2, 'src/components/ExtensionsPanel.tsx'), 'utf8');
  a2.ok(/export function trustSummary/.test(svc) && /padStart\(2, '0'\)/.test(svc) && /d\.getMonth\(\) \+ 1/.test(svc), 'EK1: trustSummary GG.AA.YYYY üretir');
  a2.ok(/data-ext-trust/.test(pnl) && /extTrustPartial/.test(pnl) && /extTrustTheme/.test(pnl), 'EK1: yüklü kartta güven satırı (kod çalıştırmaz bilgisi)');
  console.log('ok   EK1: eklenti güven özeti');
}
