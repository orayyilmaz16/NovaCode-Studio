// Hızlı aç "dosya:satır[:sütun]" ayrıştırıcısı (src/services/quickOpenQuery.ts), palet bağlantısı ve uiTextExplorerNav sözlüğü (8 dil).
// Çalıştırma: node scripts/tests/quick-open-query.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');

(async () => {
  const { transformWithOxc, createServer } = await import('vite');
  const file = path.join(ROOT, 'src', 'services', 'quickOpenQuery.ts');
  const out = await transformWithOxc(fs.readFileSync(file, 'utf8'), file, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));
  const p = (q) => JSON.stringify(m.parseFileLine(q));

  ok(p('app.tsx:42') === '{"name":"app.tsx","line":42,"col":null}', 'dosya:satır');
  ok(p('src/app.tsx:42:7') === '{"name":"src/app.tsx","line":42,"col":7}', 'dosya:satır:sütun');
  ok(p('  app:12  ') === '{"name":"app","line":12,"col":null}', 'boşluklar kırpılır');
  ok(p('app.tsx') === '{"name":"app.tsx","line":null,"col":null}', 'iki nokta yoksa değişmez');
  ok(p('app.tsx:') === '{"name":"app.tsx","line":null,"col":null}', 'yarım yazım "dosya:" satırsız');
  ok(p('app.tsx:12:') === '{"name":"app.tsx","line":null,"col":null}', 'yarım yazım "dosya:12:" satırsız');
  ok(p('app.tsx:0') === '{"name":"app.tsx:0","line":null,"col":null}', 'satır 0 geçersiz, düz sorgu kalır');
  ok(p('app.tsx:abc') === '{"name":"app.tsx:abc","line":null,"col":null}', 'sayı olmayan sonek düz sorgu');
  ok(p('c:12') === '{"name":"c:12","line":null,"col":null}', 'tek harf (sürücü) dosya adı sayılmaz');
  ok(p('a:b:7').includes('"name":"a:b"') && p('a:b:7').includes('"line":7'), 'adın içindeki iki nokta korunur');
  ok(m.parseFileLine('x.ts:99999999').line === null, 'aşırı büyük satır reddedilir');
  ok(p('') === '{"name":"","line":null,"col":null}', 'boş sorgu');

  const pal = fs.readFileSync(path.join(ROOT, 'src', 'components', 'CommandPalette.tsx'), 'utf8');
  ok(/parseFileLine\(q\)/.test(pal) && /onOpenAt\(f, goLine\)/.test(pal), 'palet dosya modunda parseFileLine kullanır ve onOpenAt ile satıra gider');
  ok(/mode === ':'/.test(pal), 'satıra git (:) modu bozulmadı');

  // Sözlük: 8 dil dolu, yer tutucular tutarlı, düz sabit dizge
  const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const mod = await vite.ssrLoadModule('/src/i18n/uiTextExplorerNav.ts');
    const D = mod.EXPNAV_TEXT;
    const langs = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
    const keys = Object.keys(D);
    ok(keys.length >= 10, 'sözlükte anahtarlar var: ' + keys.length);
    ok(keys.every((k) => langs.every((l) => typeof D[k][l] === 'string' && D[k][l].trim().length > 0)), '8 dilde de dolu');
    ok(keys.every((k) => langs.every((l) => (D[k][l].match(/\{n\}/g) || []).length === (D[k].tr.match(/\{n\}/g) || []).length)), '{n} yer tutucusu her dilde aynı sayıda');
    const core = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    const { UI_TEXT } = core;
    ok(keys.every((k) => !(k in UI_TEXT)), 'çekirdek sözlükle anahtar çakışması yok');
    ok(core.t('srScopeToggle') !== 'srScopeToggle' && core.t('cpFileLineGo').includes('{n}'), 'registerTexts ile t() çözümlüyor');
  } finally {
    await vite.close();
  }
  console.log(fails ? `${fails} test BAŞARISIZ` : 'tüm testler geçti');
})();
