// Dil başına i18n parçalama eşdeğerlik testi (scripts/vite-i18n-split.mjs, src/i18n/uiText.ts çalışma zamanı).
// Kanıt: (1) her sözlük dosyası güvenle bölünebiliyor (yedeğe düşen dosya yok), (2) dönüştürülmüş sözlükte yalnız tr kalıyor ve özgün tr ile aynı,
// (3) çalışma zamanında t() her anahtar x 8 dilde özgün değerle BİREBİR aynı değeri döndürüyor (eklentili ve eklentisiz iki Vite sunucusu karşılaştırılır),
// (4) eksik dil/anahtar tr'ye düşüyor, (5) dil paketi inene kadar eski dil görünür, inince abonelere haber gider, (6) sonradan yüklenen sözlük etkin dilde gelir.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const ok = (c, m) => { assert.ok(c, m); console.log('ok   ' + m); };
const root = path.join(__dirname, '..', '..');
const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
const dir = path.join(root, 'src', 'i18n');
const files = fs.readdirSync(dir).filter((f) => /^uiText\w*\.ts$/.test(f)).map((f) => f.replace(/\.ts$/, '')).sort();

(async () => {
  const split = await import(pathToFileURL(path.join(root, 'scripts', 'vite-i18n-split.mjs')).href);
  const { createServer } = await import('vite');
  const mk = (plugins) => createServer({ root, configFile: false, plugins, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  const dictExport = (mod) => Object.keys(mod).find((k) => /_TEXT$/.test(k));

  ok(files.length >= 20 && files.includes('uiText'), `${files.length} sözlük dosyası bulundu`);

  // 1) Bölünebilirlik + 2) yapı
  const orig = {};
  const plain = await mk([]);
  try {
    for (const f of files) {
      const mod = await plain.ssrLoadModule(`/src/i18n/${f}.ts`);
      const name = dictExport(mod);
      ok(!!name, `${f}: özgün sözlük dışa aktarılıyor (${name})`);
      orig[f] = mod[name];
    }
  } finally { await plain.close(); }

  const all = new Map();
  for (const f of files) {
    const src = fs.readFileSync(path.join(dir, f + '.ts'), 'utf8');
    const r = split.splitDict(src, path.join(dir, f + '.ts'));
    ok(!('error' in r), `${f}: güvenle bölünebiliyor${'error' in r ? ' (' + r.error + ')' : ''}`);
    const keys = Object.keys(orig[f]);
    ok(r.keys === keys.length, `${f}: ${keys.length} anahtarın tamamı ayrıştırıldı`);
    for (const k of keys) {
      assert.ok(!all.has(k), `${f}: "${k}" anahtarı ${all.get(k)} içinde de tanımlı (çakışma)`);
      all.set(k, f);
      for (const l of LANGS) assert.ok(typeof orig[f][k][l] === 'string' && orig[f][k][l].length > 0, `${f}.${k}.${l} özgün değer dolu`);
    }
    const t = split.transformDict(src, path.join(dir, f + '.ts'));
    ok(t.code && t.code.length < src.length * (src.length < 8000 ? 0.5 : 0.4), // küçük sözlükte sabit sarmalayıcı yükü oranı yükseltir
       `${f}: dönüştürülmüş kaynak küçüldü (${t.code.length} / ${src.length})`);
    ok(/await (registerDictPacks|__nvRegisterPacks)\(\{ en: /.test(t.code), `${f}: dil yükleyicileri kayıtlı`);
  }
  console.log(`ok   ${all.size} anahtar, ${files.length} dosya: çakışma yok`);

  // 3) Çalışma zamanı eşdeğerliği (tüm anahtar x 8 dil)
  const srv = await mk([split.default()]);
  try {
    const core = await srv.ssrLoadModule('/src/i18n/uiText.ts');
    ok(typeof core.initUiLang === 'function' && typeof core.registerDictPacks === 'function', 'çalışma zamanı işlevleri dışa aktarılıyor');
    // Dönüştürülmüş çekirdek sözlükte yalnız tr kalmış olmalı
    const stripped = core[dictExport(core)];
    const k0 = Object.keys(stripped)[0];
    ok(Object.keys(stripped[k0]).join() === 'tr', 'dönüştürülmüş UI_TEXT girdisinde yalnız tr var');
    ok(Object.keys(stripped).every((k) => stripped[k].tr === orig.uiText[k].tr), 'dönüştürülmüş UI_TEXT tr değerleri özgünle aynı');

    // (6) Etkin dil ru iken sonradan yüklenen sözlük (tembel ekran) ilk kullanımda ru gelsin
    await core.initUiLang('ru');
    ok(core.t('scmDiffSide') === 'scmDiffSide', 'sözlük yüklenmeden t() anahtarı döndürür');
    await srv.ssrLoadModule('/src/i18n/uiTextScm.ts');
    ok(core.t('scmDiffSide') === orig.uiTextScm.scmDiffSide.ru, 'init sonrası yüklenen sözlük etkin dilde (ru) geldi');

    // Kalan tüm sözlükler
    for (const f of files) if (f !== 'uiText') await srv.ssrLoadModule(`/src/i18n/${f}.ts`);

    // (5) Dil paketi inene kadar eski dil; inince abonelik tetiklenir (ru yüklü, ar henüz inmedi)
    let bumps = 0;
    const un = core.subscribeUiPacks(() => { bumps++; });
    const probe = 'scmDiffInline';
    const before = core.t(probe);
    core.setUiLang('ar');
    ok(core.getUiLang() === 'ar', 'getUiLang hemen yeni dili döndürür');
    ok(core.t(probe) === before && before === orig.uiTextScm[probe].ru, 'paket inene kadar t() eski dilde (ru) kalır');
    // Sabit 400 ms uyku yük altında paket inmeden bitiyordu: abonelik olayı gelene dek beklenir (süre yalnız son çare)
    await new Promise((res) => { const t0 = Date.now(); const tick = () => (bumps >= 1 || Date.now() - t0 > 30000 ? res() : setTimeout(tick, 20)); tick(); });
    ok(bumps >= 1, 'paket inince abonelere haber verildi');
    ok(core.t(probe) === orig.uiTextScm[probe].ar, 'paket inince t() yeni dilde (ar)');
    // Önceden inmiş dile dönüş aynı anda geçer (async bekleme yok)
    core.setUiLang('ru');
    ok(core.t(probe) === orig.uiTextScm[probe].ru, 'önceden inmiş dile (ru) dönüş eşzamanlı');
    un();

    // Tüm anahtar x 8 dil
    let checked = 0;
    for (const lang of LANGS) {
      await core.initUiLang(lang);
      assert.strictEqual(core.getUiLang(), lang);
      for (const f of files) {
        for (const k of Object.keys(orig[f])) {
          const got = core.t(k);
          if (got !== orig[f][k][lang]) assert.fail(`${f}.${k}.${lang}: beklenen ${JSON.stringify(orig[f][k][lang])}, gelen ${JSON.stringify(got)}`);
          checked++;
        }
      }
      console.log(`ok   ${lang}: tüm anahtarlar özgünle birebir aynı`);
    }
    ok(checked === all.size * 8, `${checked} değer (anahtar x dil) özgünle birebir aynı`);

    // (4) Yedek dil: yalnız tr'si olan (eksik dilli) girdi her dilde tr'ye düşer; bilinmeyen anahtar anahtarın kendisi
    core.registerTexts({ zzOnlyTr: { tr: 'Yalnız tr' } });
    await core.initUiLang('de');
    ok(core.t('zzOnlyTr') === 'Yalnız tr', 'eksik dilde tr yedeği');
    ok(core.t('zzNoSuchKey') === 'zzNoSuchKey', 'bilinmeyen anahtar anahtarın kendisini döndürür');
    core.setUiLang('xx');
    ok(LANGS.includes(core.getUiLang()), 'desteklenmeyen dil sistem diline ya da en\'e düşer');
  } finally { await srv.close(); }

  // Yapı: açılış ilk çizimden önce dil paketini bekler; eklenti yapılandırmada
  const main = fs.readFileSync(path.join(root, 'src', 'main.tsx'), 'utf8');
  ok(/initUiLang\([^)]*\)[\s\S]*\.then\(mount\)/.test(main) && !/^ReactDOM\.createRoot/m.test(main), 'main.tsx: ilk çizim initUiLang bitince yapılıyor');
  const cfg = fs.readFileSync(path.join(root, 'vite.config.mts'), 'utf8');
  ok(/i18nSplit\(\)/.test(cfg) && /nova-i18n-pack/.test(cfg), 'vite.config.mts: eklenti ve dil paketi parça kuralı var');
  console.log('tüm testler geçti');
})().catch((e) => { console.error(e); process.exit(1); });
