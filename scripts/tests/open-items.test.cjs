// Açık iş doğrulayıcı testi (scripts/open-items.mjs): koşul ayrıştırma, güvenli yol, doğrulama, tarama durumları, kapatma, durum:add --dogrula.
// Çalıştırma: node scripts/tests/open-items.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');
const { spawnSync } = require('child_process');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, JSON.stringify(a) + ' != ' + JSON.stringify(b));

(async () => {
  const o = await import(pathToFileURL(path.join(__dirname, '..', 'open-items.mjs')).href);

  // openText
  eq(o.openText('- 16.12.2026: Bitti. Açık: yok. <!-- alan: x -->'), '', 'openText: "Açık: yok" açık sayılmaz');
  eq(o.openText('- 16.12.2026: Bitti. Açık: yok (otomatik doğrulandı 16.12.2026). <!-- alan: x -->'), '', 'openText: kapatılmış madde açık sayılmaz');
  eq(o.openText('- d: x. Açık: — <!-- a -->'), '', 'openText: "Açık: —" kapalı');
  eq(o.openText('- d: x. Açık: ölçüm bir kez daha alınabilir. <!-- alan: perf -->'), 'ölçüm bir kez daha alınabilir.', 'openText: açık cümle yorumsuz döner');
  eq(o.openText('- d: sadece not'), '', 'openText: Açık yoksa boş');
  ok(o.openText('- d: Açık: yokluk sorunu var') !== '' && o.openText('- d: Açık: -x ile başlayan') !== '', 'openText: "yok" ile başlayan sözcük ya da tire önekli gerçek cümle açık sayılır');

  // safeRel
  eq([o.safeRel('a/b.txt'), o.safeRel('..\\x'), o.safeRel('a/../b'), o.safeRel('/etc/passwd'), o.safeRel('C:\\x'), o.safeRel('')], ['a/b.txt', null, null, null, null, null], 'safeRel: yalnız depo içi göreli yol');

  // parseChecks
  const pc = o.parseChecks('Açık: x <!-- doğrula: dosya:a.txt; içerir:b.txt=semver@^7; yok:c.txt -->');
  eq(pc.map((c) => c.kind), ['dosya', 'içerir', 'yok'], 'parseChecks: üç koşul türü');
  eq(pc[1], { kind: 'içerir', path: 'b.txt', text: 'semver@^7' }, 'parseChecks: içerir yol ve metni ayırır');
  ok(o.parseChecks('<!-- doğrula: bilinmeyen:x -->')[0].error, 'parseChecks: bilinmeyen koşul hata taşır');
  ok(o.parseChecks('<!-- doğrula: dosya:../x -->')[0].error, 'parseChecks: üst dizine kaçış reddedilir');
  ok(o.parseChecks('<!-- doğrula: içerir:a.txt -->')[0].error, 'parseChecks: içerir metinsiz geçersiz');
  eq(o.parseChecks('Açık: x'), [], 'parseChecks: koşul yoksa boş');

  // checkOne + scan + closeText gerçek klasörde
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-open-'));
  try {
    fs.mkdirSync(path.join(root, 'durum.d'));
    fs.writeFileSync(path.join(root, 'var.txt'), 'merhaba semver@^7 dünya');
    const ck = (c) => o.checkOne(c, root).ok;
    ok(ck({ kind: 'dosya', path: 'var.txt' }) && !ck({ kind: 'dosya', path: 'yok.txt' }), 'checkOne: dosya');
    ok(ck({ kind: 'içerir', path: 'var.txt', text: 'semver@^7' }) && !ck({ kind: 'içerir', path: 'var.txt', text: 'başka' }), 'checkOne: içerir');
    ok(ck({ kind: 'yok', path: 'yok.txt' }) && !ck({ kind: 'yok', path: 'var.txt' }), 'checkOne: yok');
    ok(!o.checkOne({ kind: 'dosya', path: '../x' }, root).ok, 'checkOne: depo dışı yol reddedilir');

    const note = (n, t) => fs.writeFileSync(path.join(root, 'durum.d', n), t);
    note('20261201-100000-kapanabilir-aaaa.md', '- 01.12.2026: Yapıldı. Açık: doğrulanacak. <!-- alan: a --> <!-- doğrula: dosya:var.txt; içerir:var.txt=semver -->\n');
    note('20261201-100001-bekliyor-bbbb.md', '- 01.12.2026: Açık: dosya yok. <!-- doğrula: dosya:yok.txt -->\n');
    note('20261201-100002-bayat-cccc.md', '- 01.12.2026: Açık: koşulsuz eski iş.\n');
    note('20261215-100003-taze-dddd.md', '- 15.12.2026: Açık: koşulsuz yeni iş.\n');
    note('20261201-100004-kapali-eeee.md', '- 01.12.2026: Bitti. Açık: yok.\n');
    const items = o.scan(root, new Date('2026-12-16T12:00:00Z'));
    const by = Object.fromEntries(items.map((i) => [i.name.split('-')[2], i]));
    eq(items.length, 4, 'scan: kapalı madde listelenmez');
    ok(by.kapanabilir.state === 'kapanabilir' && by.bekliyor.state === 'bekliyor' && by.bayat.state === 'kontrolsuz', 'scan: durumlar (kapanabilir / bekliyor / kontrolsüz)');
    ok(by.bayat.stale && !by.taze.stale && !by.bekliyor.stale, 'scan: yalnız koşulsuz ve eski madde bayat');
    ok(by.bayat.age === 15, 'scan: yaş dosya adındaki tarihten hesaplanır', String(by.bayat.age));

    const raw = fs.readFileSync(path.join(root, 'durum.d', '20261201-100000-kapanabilir-aaaa.md'), 'utf8');
    const closed = o.closeText(raw, '16.12.2026');
    ok(/Açık: yok \(otomatik doğrulandı 16\.12\.2026\)\. <!-- alan: a --> <!-- doğrula:/.test(closed), 'closeText: madde kapanır, yorumlar korunur', closed);
    eq(o.openText(closed), '', 'closeText: kapanan madde artık açık sayılmaz');
    eq(o.closeText('- d: yalnız not\n', 'x'), '- d: yalnız not\n', 'closeText: açık cümle yoksa değişmez');
    ok(/\n$/.test(o.closeText('- d: Açık: x\n', 'y')), 'closeText: satır sonu korunur');

    // CLI --kapat yalnız kapanabilir notu yazar
    const cli = spawnSync(process.execPath, [path.join(__dirname, '..', 'open-items.mjs'), '--kapat'], { cwd: root, encoding: 'utf8' });
    ok(cli.status === 0, 'CLI çalışır', cli.stderr);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }

  // durum:add --dogrula
  const d2 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-open-add-'));
  try {
    fs.mkdirSync(path.join(d2, 'acts')); fs.writeFileSync(path.join(d2, 'acts', 'audit.md'), '---\naction: audit\n---\n');
    const add = (...a) => spawnSync(process.execPath, [path.join(__dirname, '..', 'durum-add.mjs'), ...a], { cwd: d2, encoding: 'utf8', env: { ...process.env, NOVA_ACTIONS_DIR: path.join(d2, 'acts') } });
    const good = add('--slug', 'deneme', '--text', 'Yapıldı. Açık: şu bekleniyor.', '--area', 'audit', '--dogrula', 'dosya:a.txt; içerir:b.txt=x');
    ok(good.status === 0, 'durum:add --dogrula: geçerli koşul yazılır', good.stderr);
    const f = fs.readdirSync(path.join(d2, 'durum.d'))[0];
    ok(/<!-- alan: audit --> <!-- doğrula: dosya:a\.txt; içerir:b\.txt=x -->/.test(fs.readFileSync(path.join(d2, 'durum.d', f), 'utf8')), 'durum:add: not alan + doğrula yorumlarını taşır');
    ok(add('--slug', 'k', '--text', 'Açık: x', '--dogrula', 'dosya:../kacis').status !== 0, 'durum:add: üst dizine kaçan koşul reddedilir');
    ok(add('--slug', 'k2', '--text', 'Açık yok burada', '--dogrula', 'dosya:a.txt').status !== 0, 'durum:add: "Açık:" içermeyen notla --dogrula reddedilir');
    ok(add('--slug', 'k3', '--text', 'Açık: x', '--dogrula', 'sihir:x').status !== 0, 'durum:add: bilinmeyen koşul reddedilir');
  } finally { fs.rmSync(d2, { recursive: true, force: true }); }

  console.log(fails ? `\n${fails} başarısız` : '\ntüm testler geçti');
})();
