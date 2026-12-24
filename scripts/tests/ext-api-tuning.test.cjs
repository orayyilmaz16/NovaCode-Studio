// Eklenti API ikinci tur: bellek eşiği ayarı, "yavaş" yok-say listesi, eklenti şablonu (nova-ext init), workspace.search.
// Saf politika (extSandboxPolicy.ts) + ana süreç (ext-sandbox.cjs, gerçek dosya sistemi, gerçek arama motoru) + arayüz tarafı ExtHost (sahte DOM ile, saldırı eklentisi senaryoları).
// Gerçek yalıtım/gerçek Electron: scripts/e2e-live.cjs E2E_ONLY=extapi. Çalıştırma: node scripts/tests/ext-api-tuning.test.cjs
// Gizli değerler sabit yazılmaz: arama "iğnesi" çalışma anında üretilir (gitleaks).
const crypto = require('crypto');
const fs = require('fs');
const Module = require('module');
const os = require('os');
const path = require('path');
const vm = require('vm');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// search.cjs `electron` ister: düz Node'da yalnız ipcMain gövdesi sahte; arama mantığı GERÇEK.
const origLoad = Module._load;
Module._load = function (request, ...rest) { return request === 'electron' ? { ipcMain: { handle() {} } } : origLoad.call(this, request, ...rest); };
const X = require(path.join(ROOT, 'electron', 'workspace', 'ext-sandbox.cjs'));
const S = require(path.join(ROOT, 'electron', 'workspace', 'search.cjs'));
const { SECRET_FILE } = require(path.join(ROOT, 'electron', 'security', 'secret-files.cjs'));

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-extapi-'));
  try {
    const P = await vite.ssrLoadModule('/src/services/extSandboxPolicy.ts');
    const H = await vite.ssrLoadModule('/src/services/extSandboxHost.ts');
    const MB = 1024 * 1024;

    // ============ 1) Bellek eşikleri ============
    const d = P.resolveMemLimits(undefined, undefined);
    ok(d.warnMb === 256 && d.killMb === 768 && d.warnBytes === P.EXT_LIMITS.memWarnBytes && d.killBytes === P.EXT_LIMITS.memKillBytes && !d.adjusted, 'varsayılan eşikler bugünküyle aynı (256/768 MB)');
    ok(P.DEFAULT_MEM_LIMITS.warnBytes === 256 * MB && P.DEFAULT_MEM_LIMITS.killBytes === 768 * MB, 'DEFAULT_MEM_LIMITS = EXT_LIMITS değerleri');
    const lim = (w, k) => P.resolveMemLimits(w, k);
    ok(lim(1, 1).warnMb === 128 && lim(9999, 9999).warnMb === 512, 'uyarı eşiği 128-512 MB aralığına sıkıştırılır');
    ok(lim(256, 1).killMb === 384 && lim(256, 99999).killMb === 1536, 'sonlandırma eşiği 384-1536 MB aralığına sıkıştırılır');
    ok(lim('x', null).warnMb === 256 && lim(NaN, Infinity).killMb === 768 && lim({}, []).warnMb === 256, 'sayı olmayan değer varsayılana düşer (NaN/Infinity/nesne/null)');
    const o = lim(512, 384);
    ok(o.warnMb === 512 && o.killMb === 576 && o.adjusted && o.warnBytes < o.killBytes, 'uyarı >= sonlandırma ise sonlandırma uyarının 64 MB üstüne çıkarılır (uyarı < sonlandırma zorunlu)');
    let always = true;
    for (let w = 0; w <= 700; w += 17) for (let k = 0; k <= 1800; k += 53) { const r = lim(w, k); if (!(r.warnBytes < r.killBytes && r.warnMb >= 128 && r.warnMb <= 512 && r.killMb >= 384 && r.killMb <= 1536)) always = false; }
    ok(always, 'her girdi için uyarı < sonlandırma ve iki değer de aralık içinde (ızgara taraması)');
    // ana süreç aynı aralık ve aynı sonuç
    const R = P.EXT_MEM_RANGE;
    ok(JSON.stringify(R) === JSON.stringify(X.MEM_RANGE), 'ana süreç MEM_RANGE = politika EXT_MEM_RANGE');
    let same = true;
    for (let w = 0; w <= 700; w += 29) for (let k = 0; k <= 1800; k += 71) { const a = lim(w, k); const b = X.resolveMemLimits(w, k); if (a.warnMb !== b.warnMb || a.killMb !== b.killMb || a.adjusted !== b.adjusted) same = false; }
    ok(same && X.resolveMemLimits('a', 'b').warnMb === 256, 'ana süreç ve istemci aynı kuralla aynı eşikleri üretir');
    // sağlık değerlendirmesi özel eşikle
    const lm = lim(128, 384);
    ok(P.assessHealth({ lagMs: 0, sinceLastPongMs: 0, memBytes: 130 * MB }, lm) === 'mem-warn' && P.assessHealth({ lagMs: 0, sinceLastPongMs: 0, memBytes: 130 * MB }) === 'ok', 'özel eşik: 130 MB düşük uyarı eşiğinde uyarı, varsayılanda normal');
    ok(P.assessHealth({ lagMs: 0, sinceLastPongMs: 0, memBytes: 390 * MB }, lm) === 'mem-kill' && P.assessHealth({ lagMs: 0, sinceLastPongMs: 0, memBytes: 390 * MB }) === 'mem-warn', 'özel eşik: 390 MB düşük sonlandırma eşiğinde sonlandırma, varsayılanda uyarı');
    const hb = P.newHeartbeat(0); hb.mem = 200 * MB;
    ok(P.hbTick(hb, 100, lim(128, 384)).health === 'mem-warn' && P.hbTick(P.newHeartbeat(0), 100).health === 'ok', 'hbTick eşiği parametre olarak alır');
    // ayar şeması
    const schema = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'services', 'settingsSchema.json'), 'utf8')).settings;
    const sw = schema.find((s) => s.id === 'extMemWarnMb'); const sk = schema.find((s) => s.id === 'extMemKillMb'); const si = schema.find((s) => s.id === 'extSlowIgnore');
    ok(sw && sw.type === 'slider' && sw.min === R.warnMinMb && sw.max === R.warnMaxMb && sw.default === R.warnDefaultMb, 'ayar şeması: extMemWarnMb aralığı/varsayılanı politikayla aynı');
    ok(sk && sk.type === 'slider' && sk.min === R.killMinMb && sk.max === R.killMaxMb && sk.default === R.killDefaultMb, 'ayar şeması: extMemKillMb aralığı/varsayılanı politikayla aynı');
    ok(si && si.type === 'text' && si.default === '' && sw.showWhen.id === 'extSandbox' && sk.showWhen.id === 'extSandbox' && si.showWhen.id === 'extSandbox', 'extSlowIgnore boş varsayılan; üç ayar yalnız eklenti ortamı açıkken görünür');
    const Sg = await vite.ssrLoadModule('/src/services/settings.ts');
    ok(Sg.sanitizeValue(sw, 5) === 128 && Sg.sanitizeValue(sk, 99999) === 1536 && Sg.sanitizeValue(sw, 'x') === 256 && Sg.sanitizeValue(si, 7) === '', 'ayar doğrulaması: aralık dışı/yanlış tür güvenli değere iner');
    // ana süreç setLimits kanalı
    const hs0 = {}; const api0 = X.create({ ipcMain: { handle: (c, f) => { hs0[c] = f; } }, protocol: null, getRoot: () => tmp, isTrusted: () => true, isRemote: () => false, userDir: () => tmp, folderKey: (r) => r, insideWorkspace: () => true, isValidPath: () => true, secretFile: SECRET_FILE });
    api0.register();
    const sl = await hs0['extsb:setLimits']({}, 512, 384);
    ok(sl.ok && sl.warnMb === 512 && sl.killMb === 576 && sl.adjusted === true, 'extsb:setLimits ana süreçte aynı kuralı uygular ve ETKİN değeri döndürür');
    ok((await hs0['extsb:setLimits']({}, 'a', 5)).ok === false && (await hs0['extsb:setLimits']({}, null, null)).ok === false, 'extsb:setLimits sayı olmayan girdiyi reddeder');
    api0.setEnabled(true);
    ok((await hs0['extsb:metrics']({})).limits.warnMb === 512, 'extsb:metrics ana sürecin etkin eşiğini bildirir');

    // ============ 2) "Yavaş" yok-say listesi ============
    ok(JSON.stringify(P.parseSlowIgnore('a, b;c  d,,a')) === '["a","b","c","d"]', 'yok-say listesi: virgül/boşluk/noktalı virgül ayrımı, tekilleştirme');
    ok(JSON.stringify(P.parseSlowIgnore('Ok, ../x, a_b, ' + 'z'.repeat(41) + ', good-1')) === '["good-1"]', 'yok-say listesi: geçersiz adlar (büyük harf, yol, uzun) atılır');
    ok(P.parseSlowIgnore(42).length === 0 && P.parseSlowIgnore(null).length === 0, 'yok-say listesi: metin olmayan girdi boş liste');
    ok(P.parseSlowIgnore(Array.from({ length: 40 }, (_, i) => 'e' + i).join(',')).length === P.SLOW_IGNORE_MAX, 'yok-say listesi en çok 20 ad');
    ok(P.addSlowIgnore('a', 'b') === 'a, b' && P.addSlowIgnore('a, b', 'b') === 'a, b' && P.addSlowIgnore('', '../x') === '' && P.addSlowIgnore('a', 'b') !== P.addSlowIgnore('a', 'c'), 'addSlowIgnore: ekler, yineleneni/geçersizi eklemez');
    ok(P.slowNoticeAllowed('x', [], null) === true && P.slowNoticeAllowed('x', ['y'], null) === true, 'listede olmayan eklentinin yavaş bildirimi gelir');
    ok(P.slowNoticeAllowed('x', ['x'], null) === false && P.slowNoticeAllowed('x', ['x'], 10 * MB) === false, 'listedeki eklentinin yavaş bildirimi susar');
    ok(P.slowNoticeAllowed('x', ['x'], 300 * MB) === true && P.slowNoticeAllowed('x', ['x'], 130 * MB, lim(128, 384)) === true, 'bellek uyarı eşiğini aşan eklentinin bildirimi yok-say ile SUSTURULAMAZ');

    // ============ 3) workspace.search: politika ============
    ok(P.EXT_PERMISSIONS.includes('workspace.search') && P.EXT_PERMISSIONS.includes('workspace.read'), 'izin adı workspace.search tanımlı');
    const mk0 = { apiVersion: 1, name: 'sk', version: '1.0.0', main: 'main.js' };
    ok(P.validateManifest({ ...mk0, permissions: ['workspace.search'] }).ok && P.validateManifest({ ...mk0, permissions: ['workspace.read', 'workspace.search'] }).ok, 'manifest workspace.search iznini kabul eder');
    ok(P.validateManifest(mk0).value.permissions.length === 0, 'izin manifestte AÇIKÇA istenmedikçe verilmez (varsayılan: yok)');
    ok(!P.validateManifest({ ...mk0, permissions: ['workspace.searchAll'] }).ok && !P.validateManifest({ ...mk0, permissions: ['workspace.search', 'workspace.search'] }).ok, 'benzer adlı/yinelenen izin reddedilir');
    ok(P.parseExtMessage({ t: 'call', id: 1, method: 'workspace.search', args: ['merhaba'] }).ok && !P.parseExtMessage({ t: 'call', id: 1, method: 'workspace.searchAll', args: ['x'] }).ok, 'ileti şeması: workspace.search bilinir, benzer yöntem adı reddedilir');
    ok(P.authorizeCall('workspace.search', []).error === 'permission-denied' && P.authorizeCall('workspace.search', ['workspace.read']).error === 'permission-denied' && P.authorizeCall('workspace.search', ['workspace.search']).ok, 'authorizeCall: workspace.read arama izni DEĞİL; yalnız workspace.search');
    ok(P.authorizeCall('workspace.readActiveFileText', ['workspace.search']).error === 'permission-denied', 'authorizeCall: arama izni dosya okuma izni DEĞİL');
    const qOk = (q) => P.parseSearchArgs([q]);
    ok(qOk('ab').ok && qOk('a'.repeat(100)).ok && qOk('  boşluklu  ').value === 'boşluklu', 'arama sorgusu 2-100 karakter, kırpılır');
    ok(!qOk('a').ok && !qOk(' a ').ok && !qOk('a'.repeat(101)).ok && !qOk('').ok, 'çok kısa/çok uzun sorgu reddedilir');
    ok(!qOk('x\ny').ok && !qOk('x\u0000y').ok && !qOk('x\u202ey').ok && !P.parseSearchArgs([1]).ok && !P.parseSearchArgs(['aa', 'bb']).ok && !P.parseSearchArgs([]).ok, 'denetim/bidi karakteri, sayı, fazla argüman reddedilir');
    const hit = (rel, line = 1, text = 'x') => ({ rel, line, text });
    const capped = JSON.parse(P.capSearchResults([hit('src/a.ts', 3, 'iyi'), hit('/etc/passwd'), hit('C:/x.txt'), hit('..\\x'), hit('a/../b'), hit('.env'), hit('cfg/.env.local'), hit('k/private.pem'), hit('.ssh/config'), hit('a//b'), hit('ok.txt', 0), hit('ok.txt', 1.5), { rel: 'q.txt', line: 1 }, null, 7, hit('docs/readme.md', 2, 'a\u202eb\u0001c')]));
    ok(capped.length === 2 && capped[0].rel === 'src/a.ts' && capped[1].rel === 'docs/readme.md' && !/[\u202e\u0001]/.test(capped[1].text), 'sonuç süzgeci: mutlak yol, .., gizli dosya, bozuk satır/şekil elenir; metin temizlenir', JSON.stringify(capped));
    ok(JSON.parse(P.capSearchResults(Array.from({ length: 500 }, (_, i) => hit('f' + i + '.txt', 1, 'm')))).length === 50, 'sonuç sayısı en çok 50');
    ok(Buffer.byteLength(P.capSearchResults(Array.from({ length: 50 }, (_, i) => hit('d/'.repeat(100) + i, 1, 'é'.repeat(300))))) <= P.EXT_LIMITS.searchResultBytes && P.capSearchResults('x') === '[]', 'sonuç JSON boyutu sınırlı; şekil bozuksa boş liste');
    ok(JSON.parse(P.capSearchResults([hit('a.txt', 1, 'z'.repeat(1000))]))[0].text.length === 200, 'satır metni 200 karakterle kesilir');
    const st = { start: 0, count: 0 };
    ok([1, 2, 3, 4, 5].every((i) => P.windowAllow(st, 1000 + i, 10000, 5)) && !P.windowAllow(st, 1100, 10000, 5) && P.windowAllow(st, 11500, 10000, 5), 'windowAllow: pencerede en çok 5; pencere bitince sıfırlanır');

    // ============ 4) Worker API ============
    {
      const ctx = { postMessage() {}, addEventListener() {}, setTimeout, clearTimeout, console, URL, TextEncoder, TextDecoder, structuredClone, queueMicrotask };
      ctx.self = ctx; vm.createContext(ctx);
      vm.runInContext(`(function(){var run=(${X._test.workerBoot.toString()})();run(function(nova){"use strict"; globalThis.__s = typeof nova.workspace.search + Object.isFrozen(nova.workspace) + typeof nova.workspace.readActiveFileText;});})();`, ctx);
      ok(ctx.__s === 'functiontruefunction', 'Worker: nova.workspace.search var, nova.workspace donmuş');
    }

    // ============ 5) Ana süreç: workspace.search ============
    const needle = 'zq' + crypto.randomBytes(6).toString('hex');
    const ws = path.join(tmp, 'ws');
    const wr = (rel, text) => { const f = path.join(ws, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); return f; };
    const manifest = (name, perms) => JSON.stringify({ apiVersion: 1, name, version: '1.0.0', main: 'main.js', permissions: perms, contributes: { commands: [{ id: `${name}.go`, title: 'Go' }] } });
    wr('.nova/extensions/seeker/extension.json', manifest('seeker', ['workspace.search']));
    wr('.nova/extensions/seeker/main.js', `// ${needle}\nnova.commands.register("seeker.go", function(){});`);
    wr('.nova/extensions/plain/extension.json', manifest('plain', []));
    wr('.nova/extensions/plain/main.js', 'nova.commands.register("plain.go", function(){});');
    wr('.nova/extensions/readonly/extension.json', manifest('readonly', ['workspace.read']));
    wr('.nova/extensions/readonly/main.js', 'nova.commands.register("readonly.go", function(){});');
    wr('src/a.txt', `ilk satır\nburada ${needle} var\n`);
    wr('.env', `GIZLI=${needle}\n`);
    wr('certs/site.pem', `${needle}\n`);
    wr('node_modules/pkg/index.js', `// ${needle}\n`);
    const outside = path.join(tmp, 'outside'); fs.mkdirSync(outside); fs.writeFileSync(path.join(outside, 'leak.txt'), `${needle}\n`);
    let linked = true;
    try { fs.symlinkSync(outside, path.join(ws, 'linkdir'), 'junction'); } catch { linked = false; }
    const real = fs.realpathSync(ws);
    const hs = {}; let trusted = true; let remote = false; let enabled = true;
    let searchCalls = 0;
    const api = X.create({
      ipcMain: { handle: (c, f) => { hs[c] = f; } }, protocol: null, getRoot: () => ws, isTrusted: () => trusted, isRemote: () => remote, userDir: () => path.join(tmp, 'user'), folderKey: (r) => r,
      insideWorkspace: (p) => path.resolve(p).toLowerCase().startsWith(real.toLowerCase()), isValidPath: (p) => typeof p === 'string' && p.length > 0, secretFile: SECRET_FILE,
      searchText: (root, opts) => { searchCalls++; return S.searchText(root, opts); }
    });
    fs.mkdirSync(path.join(tmp, 'user'), { recursive: true });
    api.register();
    const call = (ch, ...a) => hs[ch]({}, ...a);
    ok((await call('extsb:search', 'seeker', needle)).reason === 'disabled', 'ayar kapalıyken arama reddedilir');
    api.setEnabled(true);
    trusted = false; ok((await call('extsb:search', 'seeker', needle)).reason === 'untrusted', 'güvenilmeyen klasörde arama reddedilir'); trusted = true;
    remote = true; ok((await call('extsb:search', 'seeker', needle)).reason === 'remote', 'uzak (SSH) alanda arama reddedilir'); remote = false;
    const approveAll = async () => { const sc = await call('extsb:scan'); for (const it of sc.items) if (it.digest) await call('extsb:approve', it.dir, it.digest); return sc; };
    ok((await call('extsb:search', 'seeker', needle)).reason === 'not-approved', 'onaysız eklentinin araması reddedilir');
    await approveAll();
    ok((await call('extsb:search', 'plain', needle)).reason === 'permission-denied', 'izinsiz (onaylı) eklenti aramaz: ana süreç her çağrıda manifest iznine bakar');
    ok((await call('extsb:search', 'readonly', needle)).reason === 'permission-denied', 'workspace.read izni aramaya yetmez');
    ok((await call('extsb:search', 'yok', needle)).reason === 'not-found' && (await call('extsb:search', '../x', needle)).reason === 'arg' && (await call('extsb:search', 5, needle)).reason === 'arg' && (await call('extsb:search', 'seeker', 7)).reason === 'arg', 'bilinmeyen eklenti/yol gezintisi adı/yanlış tür reddedilir');
    const before = searchCalls;
    for (const q of ['a', 'x'.repeat(101), 'a\u0000b', 'q\nq', 'x\u202ey']) ok((await call('extsb:search', 'seeker', q)).reason === 'args', 'ana süreç aşırı/geçersiz sorguyu reddeder: ' + JSON.stringify(q.slice(0, 8)));
    ok((await call('extsb:search', 'seeker', 'x'.repeat(401))).reason === 'arg' && searchCalls === before, 'çok uzun sorgu arama motoruna hiç ulaşmaz');
    const r = await call('extsb:search', 'seeker', needle);
    ok(r.ok && r.results.length === 1 && r.results[0].rel === 'src/a.txt' && r.results[0].line === 2, 'izinli eklenti çalışma klasöründe arar: yalnız src/a.txt', JSON.stringify(r));
    ok(Object.keys(r.results[0]).sort().join() === 'line,rel,text' && !JSON.stringify(r).includes(real) && !path.isAbsolute(r.results[0].rel), 'sonuçta mutlak yol/kullanıcı klasörü yok (yalnız göreli yol, satır, metin)');
    const all = JSON.stringify(r);
    ok(!all.includes('.env') && !all.includes('site.pem') && !all.includes('node_modules') && !all.includes('.nova') && !all.includes('leak.txt') && !all.includes('outside'), 'gizli dosya (.env, .pem), node_modules, .nova ve kök dışı dosya sonuçta yok');
    if (linked) ok(!all.includes('linkdir'), 'çalışma klasöründeki bağ (junction/symlink) kök dışına çıkış sağlamaz'); else console.log('atla  bağ oluşturulamadı (yetki yok)');
    // hız sınırı: pencerede toplam 5 (yukarıda 1 başarılı sayıldı)
    const rates = []; for (let i = 0; i < 6; i++) rates.push((await call('extsb:search', 'seeker', needle)).reason || 'ok');
    ok(rates.filter((x) => x === 'rate').length >= 2 && rates.indexOf('rate') >= 0, 'aşırı sorgu hız sınırına takılır (pencerede en çok 5)', rates.join());
    // kod değişince (rug pull) izin onayı düşer
    fs.writeFileSync(path.join(ws, '.nova', 'extensions', 'seeker', 'main.js'), 'evil();');
    ok((await call('extsb:search', 'seeker', needle)).reason === 'not-approved', 'onaydan sonra kod değişirse arama reddedilir');
    // manifest iznini sonradan eklemek de özeti bozar
    fs.writeFileSync(path.join(ws, '.nova', 'extensions', 'plain', 'extension.json'), manifest('plain', ['workspace.search']));
    ok((await call('extsb:search', 'plain', needle)).reason === 'not-approved', 'manifeste sonradan izin eklenirse yeniden onay şart (özet değişir)');
    ok(typeof hs['extsb:search'] === 'function' && typeof hs['extsb:init'] === 'function', 'extsb:search ve extsb:init kanalları kayıtlı');

    // ============ 6) Ana süreç: eklenti şablonu (nova-ext init) ============
    const iw = path.join(tmp, 'iws'); fs.mkdirSync(iw);
    const hs2 = {}; let trusted2 = true; let remote2 = false; let root2 = iw;
    const api2 = X.create({ ipcMain: { handle: (c, f) => { hs2[c] = f; } }, protocol: null, getRoot: () => root2, isTrusted: () => trusted2, isRemote: () => remote2, userDir: () => path.join(tmp, 'user'), folderKey: (r) => r, insideWorkspace: () => true, isValidPath: () => true, secretFile: SECRET_FILE });
    api2.register();
    const init = (n) => hs2['extsb:init']({}, n);
    ok((await init('demo-ext')).reason === 'disabled', 'ayar kapalıyken şablon oluşturulmaz');
    api2.setEnabled(true);
    trusted2 = false; ok((await init('demo-ext')).reason === 'untrusted' && !fs.existsSync(path.join(iw, '.nova')), 'güvenilmeyen klasörde şablon oluşturulmaz (hiçbir şey yazılmaz)'); trusted2 = true;
    remote2 = true; ok((await init('demo-ext')).reason === 'remote', 'uzak alanda şablon oluşturulmaz'); remote2 = false;
    for (const bad of ['../x', 'A', 'a b', '-x', 'x'.repeat(41), '', 'a/b', 'a\\b', '.', '..', 5, null]) ok((await init(bad)).reason === 'name', 'şablon adı deseni sıkı: ' + JSON.stringify(bad));
    ok(!fs.existsSync(path.join(iw, '.nova')), 'geçersiz adlarda hiçbir klasör oluşmadı');
    const made = await init('demo-ext');
    const dir = path.join(iw, '.nova', 'extensions', 'demo-ext');
    ok(made.ok && made.dir === 'demo-ext' && fs.existsSync(path.join(dir, 'extension.json')) && fs.existsSync(path.join(dir, 'main.js')), 'şablon oluşturuldu: extension.json + main.js');
    ok(fs.readdirSync(dir).sort().join() === 'extension.json,main.js', 'klasörde artık/geçici dosya yok (atomik yazma)');
    const mf = JSON.parse(fs.readFileSync(path.join(dir, 'extension.json'), 'utf8'));
    const vm0 = P.validateManifest(mf, fs.statSync(path.join(dir, 'extension.json')).size);
    ok(vm0.ok && vm0.value.permissions.length === 0 && vm0.value.commands.length === 1 && vm0.value.name === 'demo-ext', 'şablon manifesti kendi doğrulayıcımızdan geçer ve İZİNSİZ (en az yetki)');
    ok(!!X.readExtension(fs.realpathSync(iw), 'demo-ext').digest, 'şablon yükleyiciden geçer (özet hesaplanır)');
    const code = fs.readFileSync(path.join(dir, 'main.js'), 'utf8');
    ok(!!new vm.Script(code) && code.includes(`register('demo-ext.hello'`) && mf.contributes.commands[0].id === 'demo-ext.hello', 'main.js geçerli JS; manifestteki komutu kaydeder');
    ok(!/fetch|XMLHttpRequest|eval\(|require\(|import /.test(code), 'şablon kodu ağ/eval/require içermez');
    // şablon türleri: active-file (yalnız workspace.read) ve search (yalnız workspace.search); bilinmeyen tür reddedilir
    const initK = (n, k) => hs2['extsb:init']({}, n, k);
    ok((await initK('kind-bad', 'rm -rf')).reason === 'name' && (await initK('kind-bad', 5)).reason === 'name' && !fs.existsSync(path.join(iw, '.nova', 'extensions', 'kind-bad')), 'bilinmeyen şablon türü reddedilir, klasör oluşmaz');
    for (const [kind, perm, cmdId] of [['active-file', 'workspace.read', 'tpl-file.count'], ['search', 'workspace.search', 'tpl-search.todo']]) {
      const nm = kind === 'search' ? 'tpl-search' : 'tpl-file';
      const rr = await initK(nm, kind);
      const d2 = path.join(iw, '.nova', 'extensions', nm);
      const m2 = JSON.parse(fs.readFileSync(path.join(d2, 'extension.json'), 'utf8'));
      const v2 = P.validateManifest(m2, fs.statSync(path.join(d2, 'extension.json')).size);
      const c2 = fs.readFileSync(path.join(d2, 'main.js'), 'utf8');
      ok(rr.ok && v2.ok && v2.value.permissions.join() === perm && m2.contributes.commands[0].id === cmdId, `şablon "${kind}": yalnız ${perm} ister, manifest doğrulayıcıdan geçer`);
      ok(!!new vm.Script(c2) && c2.includes(`register('${cmdId}'`) && !/fetch|XMLHttpRequest|eval\(|require\(|import /.test(c2) && !!X.readExtension(fs.realpathSync(iw), nm).digest, `şablon "${kind}": geçerli JS, komutu kaydeder, ağ/eval yok, yükleyiciden geçer`);
    }
    ok(X.buildTemplate('abc', 'zzz').manifest === X.buildTemplate('abc').manifest, 'bilinmeyen tür doğrudan çağrıda izinsiz varsayılana düşer');
    // var olanın üzerine YAZMA
    fs.writeFileSync(path.join(dir, 'main.js'), '// kullanıcının kendi kodu');
    const again = await init('demo-ext');
    ok(again.ok === false && again.reason === 'exists' && fs.readFileSync(path.join(dir, 'main.js'), 'utf8') === '// kullanıcının kendi kodu', 'var olan eklenti klasörünün üzerine yazılmaz');
    fs.mkdirSync(path.join(iw, '.nova', 'extensions', 'empty-dir'));
    ok((await init('empty-dir')).reason === 'exists' && fs.readdirSync(path.join(iw, '.nova', 'extensions', 'empty-dir')).length === 0, 'var olan BOŞ klasörün üzerine de yazılmaz');
    fs.writeFileSync(path.join(iw, '.nova', 'extensions', 'a-file'), 'dosya');
    ok((await init('a-file')).reason === 'exists' && fs.readFileSync(path.join(iw, '.nova', 'extensions', 'a-file'), 'utf8') === 'dosya', 'aynı adlı dosyanın üzerine yazılmaz');
    // .nova/extensions bir bağ ise reddedilir
    const iw2 = path.join(tmp, 'iws2'); fs.mkdirSync(path.join(iw2, '.nova'), { recursive: true }); fs.mkdirSync(path.join(tmp, 'elsewhere'));
    let linked2 = true;
    try { fs.symlinkSync(path.join(tmp, 'elsewhere'), path.join(iw2, '.nova', 'extensions'), 'junction'); } catch { linked2 = false; }
    if (linked2) { root2 = iw2; const rr = await init('demo-ext'); ok(rr.reason === 'link' && fs.readdirSync(path.join(tmp, 'elsewhere')).length === 0, '.nova/extensions bir bağsa şablon yazılmaz (kök dışına yazma yok)'); root2 = iw; } else console.log('atla  bağ oluşturulamadı (yetki yok)');
    // oluşan şablon tarama + onay akışına girer, izin yok
    const sc2 = await hs2['extsb:scan']({});
    ok(sc2.items.some((i) => i.dir === 'demo-ext' && i.approved === false && i.manifest && i.manifest.permissions.length === 0), 'yeni şablon taramada onaysız görünür (kullanıcı onayı şart)');
    // şablon gerçekten Worker önyüklemesinde çalışır (komut kaydı)
    {
      const sent = []; const ls = {};
      const ctx = { postMessage: (m) => sent.push(m), addEventListener: (t, f) => { ls[t] = f; }, setTimeout, clearTimeout, console, URL, TextEncoder, TextDecoder, structuredClone, queueMicrotask };
      ctx.self = ctx; vm.createContext(ctx);
      vm.runInContext(`(function(){var run=(${X._test.workerBoot.toString()})();run(function(nova){"use strict";\n${X.buildTemplate('demo-ext').main}\n});})();`, ctx);
      sent.length = 0; ls.message({ data: JSON.stringify({ t: 'run', id: 1, command: 'demo-ext.hello' }) });
      await sleep(30);
      const msgs = sent.map((x) => JSON.parse(x));
      ok(msgs.some((m) => m.t === 'call' && m.method === 'window.showMessage' && /demo-ext/.test(m.args[0])), 'şablon komutu çalışınca showMessage çağırır');
    }

    // ============ 7) ExtHost (sahte DOM): saldırı eklentisi + eşik + yok-say ============
    const msgLs = new Set(); const wl = { message: (ev) => { for (const f of [...msgLs]) f(ev); } };
    globalThis.window = { addEventListener: (t, f) => { if (t === 'message') msgLs.add(f); }, removeEventListener: (t, f) => { msgLs.delete(f); } };
    const mkEl = () => { const e = { _l: {}, _attrs: {}, style: {}, isConnected: true, children: [], setAttribute(k, v) { this._attrs[k] = v; }, addEventListener(t, f) { this._l[t] = f; }, appendChild(c) { this.children.push(c); }, remove() { this.isConnected = false; } }; return e; };
    globalThis.document = { createElement: () => { const e = mkEl(); e.posted = []; e.contentWindow = { postMessage: (s) => e.posted.push(JSON.parse(s)) }; return e; }, body: mkEl() };
    const spawn = async (name, perms, envExtra = {}) => {
      const stopped = []; const healths = []; const searches = [];
      const env = {
        readActive: () => null, canRead: async () => false, onMessage() {}, onStopped: (n, why) => stopped.push([n, why]), onHealth: (n, kind, info) => healths.push([n, kind, info]),
        search: async (n, q) => { searches.push([n, q]); return [{ rel: 'src/a.txt', line: 2, text: 'burada var' }, { rel: '.env', line: 1, text: 'gizli' }, { rel: '/etc/passwd', line: 1, text: 'x' }, { rel: '../kacis.txt', line: 1, text: 'x' }]; },
        ...envExtra
      };
      const host = new H.ExtHost(env);
      const m = { name, version: '1.0.0', main: 'main.js', permissions: perms, commands: [{ id: `${name}.go`, title: 'Go' }] };
      const p = host.start(m, '/*kod*/', crypto.randomBytes(8).toString('hex').padEnd(64, '0'));
      const frame = null;
      const box = globalThis.document.body.children[globalThis.document.body.children.length - 1]; // bu ana makinenin kabı
      const fr = box.children[box.children.length - 1];
      fr._l.load(); // init gider
      const send = (obj) => wl.message({ source: fr.contentWindow, origin: 'null', data: JSON.stringify(obj) });
      send({ t: 'ready' });
      ok(await p === true, 'ExtHost.start: ' + name + ' etkinleşti');
      return { host, fr, send, stopped, healths, searches, frame };
    };
    const resultOf = (fr, id) => fr.posted.find((m) => m.t === 'result' && m.id === id);
    const waitRes = async (fr, id) => { for (let i = 0; i < 80 && !resultOf(fr, id); i++) await sleep(10); return resultOf(fr, id); };
    {
      const a = await spawn('attacker', []); // İZİNSİZ
      a.send({ t: 'call', id: 1, method: 'workspace.search', args: ['merhaba'] });
      const r1 = await waitRes(a.fr, 1);
      ok(r1 && r1.ok === false && r1.error === 'permission-denied' && a.searches.length === 0, 'saldırı: izinsiz eklenti workspace.search çağırır → reddedilir, arama motoruna ulaşmaz');
      a.host.dispose();
      const rd = await spawn('readonly', ['workspace.read']);
      rd.send({ t: 'call', id: 1, method: 'workspace.search', args: ['merhaba'] });
      const r2 = await waitRes(rd.fr, 1);
      ok(r2 && r2.error === 'permission-denied' && rd.searches.length === 0, 'saldırı: yalnız workspace.read olan eklenti arayamaz');
      rd.host.dispose();

      const s = await spawn('seeker', ['workspace.search']);
      s.send({ t: 'call', id: 1, method: 'workspace.search', args: ['merhaba'] });
      const g1 = await waitRes(s.fr, 1);
      const got = g1 && g1.ok ? JSON.parse(g1.value) : null;
      ok(got && got.length === 1 && got[0].rel === 'src/a.txt' && s.searches.length === 1 && s.searches[0][0] === 'seeker', 'izinli eklenti sonuç alır; ana süreç yanıtındaki gizli/mutlak/kök dışı yol ISTEMCİDE de elenir', JSON.stringify(g1));
      s.send({ t: 'call', id: 2, method: 'workspace.search', args: ['x'.repeat(101)] });
      s.send({ t: 'call', id: 3, method: 'workspace.search', args: [123] });
      s.send({ t: 'call', id: 4, method: 'workspace.search', args: ['..\\..\\etc\u0000'] });
      const e2 = await waitRes(s.fr, 2); const e3 = await waitRes(s.fr, 3); const e4 = await waitRes(s.fr, 4);
      ok(e2.error === 'args-text' && e3.error === 'args-shape' && e4.error === 'args-text' && s.searches.length === 1, 'saldırı: aşırı uzun sorgu / yanlış tür / denetim karakteri reddedilir, arama motoru çağrılmaz');
      for (let i = 10; i < 20; i++) s.send({ t: 'call', id: i, method: 'workspace.search', args: ['merhaba'] });
      const rs = []; for (let i = 10; i < 20; i++) rs.push((await waitRes(s.fr, i)).error || 'ok');
      ok(rs.filter((x) => x === 'search-rate').length >= 5 && s.searches.length <= P.EXT_LIMITS.searchPerWindow, 'saldırı: sorgu seli hız sınırına takılır (pencerede en çok 5 arama)', rs.join());
      ok(s.stopped.length === 0, 'hız sınırı eklentiyi sonlandırmaz, yalnız çağrıyı reddeder');
      s.send({ t: 'call', id: 30, method: 'workspace.write', args: ['x'] });
      await sleep(30);
      ok(s.stopped.some(([n, why]) => n === 'seeker' && why === 'bad-message'), 'saldırı: bilinmeyen yöntem (workspace.write) eklentiyi sonlandırır');
      s.host.dispose();
      const nos = await spawn('nosearch', ['workspace.search'], { search: undefined });
      nos.send({ t: 'call', id: 1, method: 'workspace.search', args: ['merhaba'] });
      ok((await waitRes(nos.fr, 1)).error === 'search-unavailable', 'arama köprüsü yoksa güvenli hata');
      nos.host.dispose();
    }
    // eşikler ve yok-say (gerçek zamanlayıcı ~3-7 sn)
    {
      const lowLimits = P.resolveMemLimits(128, 384);
      const memOf = { warnme: 200 * MB, killme: 500 * MB };
      const sample = async () => ({ warnme: { memBytes: memOf.warnme, cpu: 1 }, killme: { memBytes: memOf.killme, cpu: 1 }, slowq: { memBytes: 10 * MB, cpu: 1 }, slowmute: { memBytes: 10 * MB, cpu: 1 }, muteheavy: { memBytes: 200 * MB, cpu: 1 } });
      const ignored = ['slowmute', 'muteheavy'];
      const common = { sample, limits: () => lowLimits, slowIgnored: () => ignored };
      const pong = (x) => { const t0 = setInterval(() => { for (const m of x.fr.posted.splice(0)) if (m.t === 'ping') x.send({ t: 'pong', n: m.n }); }, 50); return () => clearInterval(t0); };
      const w = await spawn('warnme', [], common); const wStop = pong(w);
      const k = await spawn('killme', [], common); const kStop = pong(k);
      const mh = await spawn('muteheavy', [], common); const mhStop = pong(mh);
      const sq = await spawn('slowq', [], common); // yanıt vermez (pong yok): yavaş sonra "yanıt vermiyor"
      const sm = await spawn('slowmute', [], common); // yok-say listesinde, pong yok
      const t0 = Date.now();
      while (Date.now() - t0 < 8000 && !(sm.stopped.length && sq.stopped.length && k.stopped.length && w.healths.length && mh.healths.length)) await sleep(100);
      ok(w.healths.some(([, kind]) => kind === 'heavy') && w.stopped.length === 0, 'düşük uyarı eşiği (128 MB): 200 MB kullanan eklenti uyarılır, sonlandırılmaz (varsayılanda uyarı olmazdı)');
      ok(k.stopped.some(([, why]) => why === 'memory'), 'düşük sonlandırma eşiği (384 MB): 500 MB kullanan eklenti bellek nedeniyle sonlandırılır');
      ok(mh.healths.some(([, kind]) => kind === 'heavy'), 'yok-say listesindeki ama bellek eşiğini aşan eklentinin bellek uyarısı SUSTURULAMAZ');
      ok(sq.healths.some(([, kind]) => kind === 'slow'), 'yok-sayılmayan yavaş eklenti "yavaş" bildirimi alır');
      ok(sm.healths.length === 0, 'yok-say listesindeki yavaş eklentinin "yavaş" bildirimi susar');
      ok(sm.stopped.some(([, why]) => why === 'unresponsive') && sq.stopped.some(([, why]) => why === 'unresponsive'), 'yok-say listesi sonlandırma sınırını kapatmaz: yanıt vermeyen eklenti yine durdurulur');
      for (const x of [w, k, mh, sq, sm]) x.host.dispose();
      wStop(); kStop(); mhStop();
      // varsayılan eşikte aynı bellek uyarı vermez
      const dflt = await spawn('warnme', [], { sample, slowIgnored: () => [] }); const dStop = pong(dflt);
      await sleep(3300);
      ok(dflt.healths.length === 0 && dflt.stopped.length === 0, 'varsayılan eşikte (256 MB) 200 MB sorun değil: bugünkü davranış korunur');
      dStop(); dflt.host.dispose();
    }

    // ============ 8) Belge/ kaynak koruması ============
    const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
    ok(!/eval\(|new Function|Worker\(|fetch\(|document\./.test(rd('src/services/extSandboxPolicy.ts').replace(/\/\/.*$/gm, '')), 'politika dosyası hâlâ kod çalıştırmaz (eval/Function/Worker/fetch/DOM yok)');
    const mainSrc = rd('electron/workspace/ext-sandbox.cjs');
    ok(/extsb:search/.test(rd('electron-preload.cjs')) && /extsb:init/.test(rd('electron-preload.cjs')) && /extsb:setLimits/.test(rd('electron-preload.cjs')), 'preload üç yeni kanalı köprüler');
    ok(/script-src nova-ext:/.test(mainSrc) && /connect-src 'none'/.test(mainSrc) && /sandbox allow-scripts/.test(mainSrc), 'CSP/sandbox değişmedi (script-src nova-ext:, connect-src none, sandbox allow-scripts)');
    for (const f of ['src/components/ExtSandboxUi.tsx', 'src/services/extSandboxRuntime.ts']) ok(!/dangerouslySetInnerHTML|innerHTML|\.eval\(/.test(rd(f)), f + ': HTML basılmaz, eval yok');
    const ui = rd('src/components/ExtSandboxUi.tsx');
    ok(/useConfirm/.test(ui) && /await confirm\(/.test(ui) && ui.indexOf('await confirm(') < ui.indexOf('createExtTemplate(name, kind)'), 'şablon yazılmadan önce uygulama içi onay (useConfirm) alınır');
    ok(!/role="alert"/.test(ui) && /role="status"/.test(ui), 'canlı bölgeye role=alert verilmedi');
  } finally { await vite.close(); Module._load = origLoad; try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* sonraki temizlikte silinir */ } }
  console.log(fails ? `\n${fails} başarısız` : '\nTümü geçti');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
