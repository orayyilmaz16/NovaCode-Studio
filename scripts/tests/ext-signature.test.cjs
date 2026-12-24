// Eklenti imzası: doğrulama çekirdeği (electron/workspace/ext-signature.cjs), yerel TOFU + yerel değişiklik tespiti (ext-sandbox.cjs),
// çevrimdışı araç (scripts/nova-ext.mjs) ve arayüz/belge sabitleri. Anahtarlar ÇALIŞMA ANINDA üretilir (koda gerçek/sahte anahtar yazılmaz).
// Çalıştırma: node scripts/tests/ext-signature.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const S = require(path.join(ROOT, 'electron', 'workspace', 'ext-signature.cjs'));
const X = require(path.join(ROOT, 'electron', 'workspace', 'ext-sandbox.cjs'));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-extsig-'));
let n = 0;
const fresh = () => { const d = path.join(tmp, `p${++n}`); fs.mkdirSync(d, { recursive: true }); return d; };
const put = (dir, rel, text) => { const f = path.join(dir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); return f; };
const manifest = (o = {}) => JSON.stringify({ apiVersion: 1, name: 'demo', version: '1.0.0', main: 'main.js', permissions: ['workspace.read'], contributes: { commands: [{ id: 'demo.hi', title: 'Selam' }] }, ...o });
const mkPkg = (dir, mo = {}, extra = {}) => { put(dir, 'extension.json', manifest(mo)); put(dir, 'main.js', 'nova.commands.register("demo.hi", function(){});'); for (const [k, v] of Object.entries(extra)) put(dir, k, v); return dir; };
const K1 = S.generateKeyPair();
const K2 = S.generateKeyPair();
const sign = (dir, key = K1, o = {}) => S.signPackage(dir, key.privateKeyPem, { publisher: 'Ornek Yazar', ...o });
const readSig = (dir) => JSON.parse(fs.readFileSync(path.join(dir, 'SIGNATURE.json'), 'utf8'));
const writeSig = (dir, doc) => fs.writeFileSync(path.join(dir, 'SIGNATURE.json'), JSON.stringify(doc));
const code = (dir, o) => { const r = S.verifyPackage(dir, o); return r.ok ? 'OK' : r.code; };

(async () => {
  // ---- kanonik JSON ----
  ok(S.canonicalJson({ b: 1, a: [true, null, 'x'], c: { z: 1, y: 2 } }) === '{"a":[true,null,"x"],"b":1,"c":{"y":2,"z":1}}', 'kanonik JSON: anahtarlar sıralı, boşluksuz');
  ok(S.canonicalJson({ a: 1, b: 2 }) === S.canonicalJson({ b: 2, a: 1 }), 'kanonik JSON: ekleme sırasından bağımsız');
  let threw = 0;
  for (const bad of [1.5, undefined, () => 1, new Date(), NaN, 2 ** 60, { a: undefined }]) { try { S.canonicalJson(bad); } catch { threw++; } }
  ok(threw === 7, 'kanonik JSON: kesirli sayı/undefined/işlev/Date/NaN/güvensiz tamsayı reddedilir');

  // ---- yol saldırıları ----
  const badPaths = ['../x', 'a/../b', '/etc/passwd', 'C:/x', 'c:\\x', 'a\\b', './a', 'a//b', 'a/./b', '', 'a/', '.hidden', 'a/..', 'x\0y', 'con', 'a/NUL.txt', 'a.', 'x:y', 'a b', 'a/b/c/d/e/f/g', 'a'.repeat(130), '..\\..\\x', '%2e%2e/x', 'ａ/b'];
  ok(badPaths.every((p) => !S.isSafeRelPath(p)), 'yol: .. / mutlak / sürücü / ters bölü / boş bölüm / ADS / Windows ayrık adı / uzun yol reddedilir', badPaths.filter(S.isSafeRelPath).join());
  ok(['main.js', 'extension.json', 'assets/icon.png', 'lib/a-b_c.v2.js', '@scope/x.js'].every(S.isSafeRelPath), 'yol: normal göreli yollar kabul edilir');
  ok(S.isSafeRelPath(5) === false && S.isSafeRelPath(null) === false, 'yol: dize olmayan reddedilir');

  // ---- sürüm karşılaştırma ----
  ok(S.compareVersions('1.0.0', '1.0.1') === -1 && S.compareVersions('1.10.0', '1.9.0') === 1 && S.compareVersions('2.0.0', '2.0.0') === 0 && S.compareVersions('1.0', '1.0.0') === null && S.compareVersions('1.0.0-beta', '1.0.0') === null, 'sürüm karşılaştırma (sayısal, geçersiz = null)');

  // ---- imzala + doğrula (mutlu yol) ----
  const good = mkPkg(fresh(), {}, { 'assets/data.txt': 'merhaba' });
  const sg = sign(good);
  ok(/^[0-9a-f]{64}$/.test(sg.keyId) && sg.keyId === K1.keyId, 'imza: keyId = genel anahtarın SHA-256 parmak izi (hex64)');
  const v = S.verifyPackage(good, { appVersion: '1.36.0' });
  ok(v.ok && v.info.name === 'demo' && v.info.version === '1.0.0' && v.info.publisher === 'Ornek Yazar' && v.info.keyId === K1.keyId && v.info.fileCount === 3 && /^[0-9a-f]{64}$/.test(v.info.pkgDigest), 'geçerli paket doğrulanır (ad, sürüm, yayımcı, keyId, dosya sayısı, paket özeti)');
  const raw = Buffer.from(readSig(good).publicKey, 'base64');
  ok(raw.length === 32 && crypto.createHash('sha256').update(raw).digest('hex') === K1.keyId, 'keyId gerçekten genel anahtarın (32 bayt) SHA-256 özeti');
  ok(Object.keys(readSig(good).files).join() === 'assets/data.txt,extension.json,main.js' && S.hasSignature(good) && !S.hasSignature(fresh()), 'dosya listesi sıralı; hasSignature doğru');
  const d1 = S.verifyPackage(good).info.pkgDigest;
  ok(S.verifyPackage(good).info.pkgDigest === d1, 'paket özeti kararlı (aynı paket → aynı özet)');
  ok(code(good, { trustedKeyIds: [K1.keyId] }) === 'OK' && code(good, { trustedKeyIds: [K2.keyId] }) === 'untrusted-key', 'güvenilen anahtar kümesi verilirse dışındaki anahtar reddedilir');

  // ---- değişmiş / eksik / fazla dosya ----
  const t1 = mkPkg(fresh(), {}, { 'a.txt': 'x' }); sign(t1);
  fs.appendFileSync(path.join(t1, 'main.js'), '\n// kötü');
  ok(code(t1) === 'file-mismatch', 'değişmiş içerik (main.js) reddedilir');
  const t1b = mkPkg(fresh(), {}, { 'a.txt': 'x' }); sign(t1b); put(t1b, 'a.txt', 'y');
  ok(code(t1b) === 'file-mismatch', 'değişmiş yan dosya reddedilir (özet main dışını da kapsar)');
  const t2 = mkPkg(fresh(), {}, { 'a.txt': 'x' }); sign(t2); fs.rmSync(path.join(t2, 'a.txt'));
  ok(code(t2) === 'file-missing', 'eksik dosya reddedilir');
  const t3 = mkPkg(fresh()); sign(t3); put(t3, 'ek.js', 'x');
  ok(code(t3) === 'file-extra', 'listede olmayan dosya reddedilir');
  const t3b = mkPkg(fresh()); sign(t3b); put(t3b, 'alt/gizli.js', 'x');
  ok(code(t3b) === 'file-extra', 'listede olmayan alt klasör dosyası reddedilir');
  const t4 = mkPkg(fresh()); sign(t4); fs.rmSync(path.join(t4, 'SIGNATURE.json'));
  ok(code(t4) === 'no-signature', 'imza dosyası yoksa no-signature');

  // ---- imza belgesi kurcalama ----
  const t5 = mkPkg(fresh()); sign(t5); { const d = readSig(t5); d.publisher = 'Baska Yazar'; writeSig(t5, d); }
  ok(code(t5) === 'sig-invalid', 'yayımcı adı değiştirilirse imza geçersiz');
  const t6 = mkPkg(fresh()); sign(t6); { const d = readSig(t6); d.version = '9.9.9'; writeSig(t6, d); }
  ok(['manifest-mismatch', 'sig-invalid'].includes(code(t6)), 'imzadaki sürüm değiştirilirse reddedilir');
  const t7 = mkPkg(fresh()); sign(t7); { const d = readSig(t7); d.minAppVersion = '0.0.1'; writeSig(t7, d); }
  ok(code(t7) === 'sig-invalid', 'minAppVersion değiştirilirse imza geçersiz');
  const t8 = mkPkg(fresh()); sign(t8, K1); { const other = mkPkg(fresh()); sign(other, K2); const d = readSig(t8); const o = readSig(other); d.publicKey = o.publicKey; writeSig(t8, d); }
  ok(code(t8) === 'bad-key', 'genel anahtar değiştirilirse keyId uyuşmaz (bad-key)');
  const t9 = mkPkg(fresh()); sign(t9, K1); { const other = mkPkg(fresh()); sign(other, K2); const d = readSig(t9); const o = readSig(other); d.publicKey = o.publicKey; d.keyId = o.keyId; writeSig(t9, d); }
  ok(code(t9) === 'sig-invalid', 'yanlış anahtar: imza başka anahtarla atılmış (keyId tutarlı olsa bile) reddedilir');
  const t10 = mkPkg(fresh()); sign(t10); { const d = readSig(t10); const b = Buffer.from(d.signature, 'base64'); b[0] ^= 1; d.signature = b.toString('base64'); writeSig(t10, d); }
  ok(code(t10) === 'sig-invalid', 'imzadan tek bit değişirse reddedilir');
  const t11 = mkPkg(fresh()); sign(t11); { const d = readSig(t11); d.files['main.js'] = 'f'.repeat(64); writeSig(t11, d); }
  ok(['file-mismatch', 'sig-invalid'].includes(code(t11)), 'imza dosyasındaki özet değiştirilirse reddedilir');
  const t12 = mkPkg(fresh()); sign(t12); { const d = readSig(t12); d.extra = 1; writeSig(t12, d); }
  ok(code(t12) === 'sig-schema', 'şemada olmayan fazladan alan reddedilir (katı şema)');
  const t13 = mkPkg(fresh()); sign(t13); { const d = readSig(t13); delete d.publisher; writeSig(t13, d); }
  ok(code(t13) === 'sig-schema', 'eksik alan reddedilir');
  const t14 = mkPkg(fresh()); sign(t14); fs.writeFileSync(path.join(t14, 'SIGNATURE.json'), '{bozuk');
  ok(code(t14) === 'sig-json', 'bozuk JSON reddedilir');
  const t15 = mkPkg(fresh()); sign(t15); fs.writeFileSync(path.join(t15, 'SIGNATURE.json'), ' '.repeat(S.LIMITS.sigBytes + 10));
  ok(code(t15) === 'sig-too-large', 'çok büyük SIGNATURE.json reddedilir');
  const t16 = mkPkg(fresh()); sign(t16); { const d = readSig(t16); d.signature = d.signature.slice(0, -4); writeSig(t16, d); }
  ok(code(t16) === 'sig-schema', 'kısa/bozuk base64 imza reddedilir');
  const t17 = mkPkg(fresh()); sign(t17); { const d = readSig(t17); d.signedAt = '2026-13-45T99:99:99Z'; writeSig(t17, d); }
  ok(code(t17) === 'sig-schema', 'geçersiz imza tarihi reddedilir');
  const t18 = mkPkg(fresh()); sign(t18); { const d = readSig(t18); d.publisher = 'Evil\u202eYazar'; writeSig(t18, d); }
  ok(code(t18) === 'sig-schema', 'yayımcı adında bidi/denetim karakteri reddedilir');
  const t19 = mkPkg(fresh()); sign(t19); { const d = readSig(t19); d.files['SIGNATURE.json'] = 'a'.repeat(64); writeSig(t19, d); }
  ok(code(t19) === 'path-unsafe', "dosya listesinde SIGNATURE.json'un kendisi reddedilir");
  const t20 = mkPkg(fresh()); sign(t20); { const d = readSig(t20); d.files['MAIN.JS'] = d.files['main.js']; writeSig(t20, d); }
  ok(code(t20) === 'path-unsafe', 'büyük/küçük harf çakışması reddedilir');

  // ---- imzadaki yol saldırıları (parseSignature, imza atılmadan önce reddedilir) ----
  const base = readSig(good);
  const withFile = (name) => { const d = { ...base, files: { ...base.files, [name]: 'a'.repeat(64) } }; return S.parseSignature(JSON.stringify(d)); };
  ok(['../evil.js', '/abs.js', 'C:/x.js', 'a\\b.js', 'a/../../b.js', 'a//b.js', '.env', 'x\0.js'].every((p) => { const r = withFile(p); return !r.ok && r.code === 'path-unsafe'; }), 'SIGNATURE.json içindeki .. / mutlak / sürücü / ters bölü yolları path-unsafe ile reddedilir (zip-slip)');
  ok(Object.keys(JSON.parse('{"__proto__":{"x":1},"v":1}')).length === 2 && !S.parseSignature('{"__proto__":{"files":{}},"v":1}').ok, "__proto__ anahtarı şemayı geçemez");
  ok(S.parseSignature(JSON.stringify(base)).ok, 'geçerli belge ayrıştırılır');

  // ---- sembolik bağ / junction / sınırlar ----
  let linkTested = false;
  { const d = mkPkg(fresh()); sign(d); const outside = fresh(); put(outside, 'x.js', 'x');
    try { fs.symlinkSync(outside, path.join(d, 'alt'), 'junction'); linkTested = true; } catch { /* ayrıcalık yok */ }
    if (linkTested) ok(code(d) === 'link', 'sembolik bağ/junction klasörü reddedilir'); }
  { const d = mkPkg(fresh()); sign(d); const f = path.join(fresh(), 'real.js'); fs.writeFileSync(f, 'x'); let made = false;
    try { fs.symlinkSync(f, path.join(d, 'sym.js'), 'file'); made = true; } catch { /* Windows'ta ayrıcalık gerekir */ }
    if (made) ok(code(d) === 'link', 'sembolik bağ dosyası reddedilir');
    else console.log('skip  dosya sembolik bağı bu ortamda oluşturulamadı (ayrıcalık)'); }
  { const d = mkPkg(fresh()); sign(d); for (let i = 0; i < S.LIMITS.maxFiles + 2; i++) put(d, `f${i}.txt`, 'x'); ok(code(d) === 'too-many-files', 'dosya sayısı sınırı aşılınca reddedilir'); }
  { const d = mkPkg(fresh()); put(d, 'big.bin', 'x'.repeat(S.LIMITS.maxFileBytes + 1)); let r; try { sign(d); r = 'signed'; } catch (e) { r = e.code; } ok(r === 'too-large', 'dosya boyut sınırı aşılınca imzalanmaz/doğrulanmaz (too-large)'); }
  { const d = fresh(); ok(code(path.join(d, 'yok')) === 'missing', 'olmayan klasör: missing'); }

  // ---- sürüm düşürme ve uygulama sürümü ----
  ok(code(good, { installedVersion: '1.0.0' }) === 'OK' && code(good, { installedVersion: '0.9.0' }) === 'OK' && code(good, { installedVersion: '1.0.1' }) === 'downgrade' && code(good, { installedVersion: '2.0.0' }) === 'downgrade', 'sürüm düşürme: kurulu sürümden eski imzalı paket reddedilir');
  { const d = mkPkg(fresh()); sign(d, K1, { minAppVersion: '9.0.0' }); ok(code(d, { appVersion: '1.36.0' }) === 'app-too-old' && code(d, { appVersion: '9.0.0' }) === 'OK' && code(d) === 'OK', 'minAppVersion: uygulama sürümü eskiyse reddedilir'); }
  { let r; try { sign(fresh()); r = 'x'; } catch (e) { r = e.code; } ok(r === 'manifest-mismatch' || r === 'no-files', 'boş klasör imzalanmaz'); }
  { const d = mkPkg(fresh(), { main: 'yok.js' }); let r; try { sign(d); r = 'x'; } catch (e) { r = e.code; } ok(r === 'manifest-mismatch', 'manifest.main paket dosyası değilse imzalanmaz'); }
  { const d = mkPkg(fresh()); let r; try { S.signPackage(d, 'bu bir anahtar degil', { publisher: 'A' }); r = 'x'; } catch (e) { r = e.code; } ok(r === 'bad-private-key', 'geçersiz özel anahtar reddedilir'); }
  { const d = mkPkg(fresh()); const rsa = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' }); let r; try { S.signPackage(d, rsa, { publisher: 'A' }); r = 'x'; } catch (e) { r = e.code; } ok(r === 'bad-private-key', 'Ed25519 olmayan anahtar reddedilir'); }

  // ---- ana süreç: yerel TOFU, yerel değişiklik tespiti, imzasız = geliştirici modu ----
  const userDir = fresh();
  const ws = fresh();
  const extDir = (name = 'demo') => path.join(ws, '.nova', 'extensions', name);
  const hs = {};
  const mkApi = (extra = {}) => X.create({ ipcMain: { handle: (ch, fn) => { hs[ch] = fn; } }, protocol: null, appVersion: '1.36.0', getRoot: () => ws, isTrusted: () => true, isRemote: () => false, userDir: () => userDir, folderKey: (r) => r, insideWorkspace: () => true, isValidPath: () => true, secretFile: /x^/, ...extra });
  const api = mkApi();
  api.register(); api.setEnabled(true);
  const item = () => api.scan().items.find((i) => i.dir === 'demo');
  const ipc = (ch, ...a) => hs[ch]({}, ...a);

  // imzasız = geliştirici modu (bugünkü gibi çalışır)
  mkPkg(extDir());
  ok(item().sig.state === 'dev' && item().approved === false, 'imzasız yerel eklenti: geliştirici modu (sig.state=dev)');
  ok(api.approve('demo', item().digest).ok && item().approved === true && api.load('demo').ok === true, 'geliştirici modu: bugünkü gibi onaylanır ve yüklenir');
  ok((await ipc('extsb:approve', 'demo', item().digest, 5)).reason === 'key' && (await ipc('extsb:approve', 'demo', item().digest, 'zz')).reason === 'key', 'IPC: keyId türü/biçimi doğrulanır (hex64 ya da boş)');
  ok(api.approve('demo', item().digest, K1.keyId).reason === 'changed', 'imzasız pakette keyId gönderilirse onay yazılmaz (görülen paketle uyuşmuyor)');
  api.revoke('demo');

  // imzalı: ilk kurulum (TOFU), parmak izi onayı
  fs.rmSync(extDir(), { recursive: true, force: true });
  mkPkg(extDir(), { version: '1.0.0' }, { 'assets/data.txt': 'merhaba' }); sign(extDir(), K1);
  let it = item();
  ok(it.sig.state === 'signed' && it.sig.publisher === 'Ornek Yazar' && it.sig.keyId === K1.keyId && it.sig.firstSeen === true && it.sig.keyChanged === false && it.approved === false, 'imzalı eklenti: ilk görülen anahtar (firstSeen), onaysız');
  ok(!('pkgDigest' in it.sig) && !JSON.stringify(it).includes('privateKey'), 'tarama sonucu iç ayrıntı (paket özeti) ya da anahtar sızdırmaz');
  ok(api.load('demo').reason === 'not-approved', 'imza geçerli olsa bile onay olmadan kod verilmez (imzalı = otomatik güvenilir DEĞİL)');
  ok(api.approve('demo', it.digest).reason === 'key' && api.approve('demo', it.digest, K2.keyId).reason === 'changed', 'imzalı pakette görülen parmak izi olmadan/yanlışsa onay yazılmaz');
  ok(api.approve('demo', it.digest, K1.keyId).ok === true, 'doğru parmak izi ile onay yazılır (TOFU)');
  it = item();
  ok(it.approved === true && it.sig.firstSeen === false && api.load('demo').ok === true, 'onaydan sonra tarama approved=true, anahtar tanınıyor, yükleme çalışır');
  const store = JSON.parse(fs.readFileSync(path.join(userDir, 'ext-consent.json'), 'utf8'));
  const rec = Object.values(store.items)[0];
  ok(rec.keyId === K1.keyId && rec.publisher === 'Ornek Yazar' && /^[0-9a-f]{64}$/.test(rec.pkgDigest) && !JSON.stringify(store).includes('PRIVATE KEY'), 'onay deposu: keyId + yayımcı + paket özeti (özel anahtar yok)');

  // yerel değişiklik: çalışmaz ve nedeni gösterilir
  const mainJs = path.join(extDir(), 'main.js'); const orig = fs.readFileSync(mainJs);
  fs.appendFileSync(mainJs, '\n// yerel değişiklik');
  ok(item().sig.state === 'invalid' && item().sig.code === 'file-mismatch' && item().approved === false && api.load('demo').reason === 'sig-file-mismatch', 'main.js yerelde değişti: imzalı eklenti ÇALIŞMAZ (sig-file-mismatch)');
  fs.writeFileSync(mainJs, orig);
  ok(item().sig.state === 'signed' && api.load('demo').ok === true, 'değişiklik geri alınınca yeniden çalışır');
  put(extDir(), 'assets/data.txt', 'degisti');
  ok(api.load('demo').reason === 'sig-file-mismatch' && item().sig.code === 'file-mismatch', 'yan dosya (özette olmayan) değişse de çalışmaz: her yüklemede tüm dosyalar yeniden özetlenir');
  put(extDir(), 'assets/data.txt', 'merhaba');
  put(extDir(), 'fazla.js', 'x');
  ok(api.load('demo').reason === 'sig-file-extra', 'klasöre eklenen dosya: çalışmaz (sig-file-extra)');
  fs.rmSync(path.join(extDir(), 'fazla.js'));
  ok(api.approve('demo', item().digest, K1.keyId).ok && api.load('demo').ok, 'temizlenince tekrar geçerli');

  // aynı anahtarla güncelleme: yeniden onay ister ama uyarı yok; sürüm düşürme engeli
  fs.rmSync(extDir(), { recursive: true, force: true });
  mkPkg(extDir(), { version: '1.1.0' }, { 'assets/data.txt': 'merhaba' }); sign(extDir(), K1);
  it = item();
  ok(it.sig.state === 'signed' && it.sig.keyChanged === false && it.sig.firstSeen === false && it.approved === false && api.load('demo').reason === 'not-approved', 'aynı anahtarla yeni sürüm: uyarı yok ama kod değiştiği için yeniden onay şart');
  ok(api.approve('demo', it.digest, K1.keyId).ok === true, 'aynı anahtarla güncelleme onaylanır');
  fs.rmSync(extDir(), { recursive: true, force: true });
  mkPkg(extDir(), { version: '1.0.5' }, { 'assets/data.txt': 'merhaba' }); sign(extDir(), K1);
  ok(item().sig.state === 'invalid' && item().sig.code === 'downgrade' && api.load('demo').reason === 'sig-downgrade' && api.approve('demo', item().digest, K1.keyId).reason === 'sig-downgrade', 'aynı anahtarla DAHA ESKİ imzalı sürüm: sürüm düşürme engellenir');

  // anahtar değişti: uyarı + yeniden onay (sessiz geçiş yok)
  fs.rmSync(extDir(), { recursive: true, force: true });
  mkPkg(extDir(), { version: '1.2.0' }, { 'assets/data.txt': 'merhaba' }); sign(extDir(), K2);
  it = item();
  ok(it.sig.state === 'signed' && it.sig.keyChanged === true && it.sig.keyId === K2.keyId && it.approved === false && api.load('demo').reason === 'not-approved', 'anahtar değişti: keyChanged uyarısı, onaysız, çalışmaz');
  ok(api.approve('demo', it.digest, K1.keyId).reason === 'changed' && api.load('demo').reason === 'not-approved', 'eski parmak izi ile onay yazılmaz');
  ok(api.approve('demo', it.digest, K2.keyId).ok === true && item().approved === true && item().sig.keyChanged === false, 'kullanıcı yeni anahtarı açıkça onaylayınca kabul edilir');
  const rec2 = Object.values(JSON.parse(fs.readFileSync(path.join(userDir, 'ext-consent.json'), 'utf8')).items)[0];
  ok(rec2.keyId === K2.keyId, 'onay deposu yeni parmak izini tutar');

  // imza kaldırma (sessizce imzasıza dönme) engellenir; onay kaldırılınca geliştirici moduna dönülebilir
  fs.rmSync(path.join(extDir(), 'SIGNATURE.json'));
  ok(item().sig.state === 'invalid' && item().sig.code === 'signature-removed' && api.load('demo').reason === 'sig-signature-removed', 'imza dosyası silindi: sessizce imzasıza düşmez (signature-removed)');
  api.revoke(null);
  ok(item().sig.state === 'dev' && item().approved === false, 'eklenti onayları kaldırılınca imzasız klasör yine geliştirici modudur');

  // minAppVersion + uzak/güvensiz kapılar imza kodundan bağımsız
  fs.rmSync(extDir(), { recursive: true, force: true });
  mkPkg(extDir()); sign(extDir(), K1, { minAppVersion: '9.0.0' });
  ok(item().sig.state === 'invalid' && item().sig.code === 'app-too-old', 'uygulama sürümü minAppVersion altında: engellenir');
  const apiOld = mkApi({ appVersion: undefined });
  apiOld.setEnabled(true);
  ok(apiOld.scan().items.find((i) => i.dir === 'demo').sig.state === 'signed', 'appVersion verilmediyse yalnız minAppVersion denetimi atlanır');
  const untrusted = mkApi({ isTrusted: () => false }); untrusted.setEnabled(true);
  ok(untrusted.scan().ok === false && untrusted.approve('demo', 'a'.repeat(64), K1.keyId).ok === false, 'güvenilmeyen klasörde imza olsa bile hiçbir şey yürümez (kapı korunur)');
  api.revoke(null);

  // ---- ana süreç kodu özel anahtar işlemez ----
  const sbSrc = fs.readFileSync(path.join(ROOT, 'electron', 'workspace', 'ext-sandbox.cjs'), 'utf8');
  ok(!/signPackage|generateKeyPair|loadPrivateKey|privateKey/i.test(sbSrc.replace(/\/\/.*$/gm, '')), 'ana süreç yükleyicisi özel anahtar/imzalama işlevlerine hiç başvurmaz (yalnız doğrular)');
  ok(!/console\.log|logger/.test(fs.readFileSync(path.join(ROOT, 'electron', 'workspace', 'ext-signature.cjs'), 'utf8')), 'imza çekirdeği hiçbir şey loglamaz');

  // ---- nova-ext aracı ----
  const tool = await import(pathToFileURL(path.join(ROOT, 'scripts', 'nova-ext.mjs')).href);
  const kf = path.join(fresh(), 'anahtarim.pem');
  const kg = tool.run(['keygen', kf]);
  const pem = fs.readFileSync(kf, 'utf8');
  ok(kg.code === 0 && /BEGIN PRIVATE KEY/.test(pem) && /keyId\): [0-9a-f]{64}/.test(kg.lines.join('\n')), 'nova-ext keygen: özel anahtar yalnız seçilen dosyaya yazılır, ekrana parmak izi basılır');
  ok(!kg.lines.join('\n').includes('PRIVATE KEY') && !kg.lines.join('\n').includes(pem.split('\n')[1]), 'keygen çıktısında özel anahtar yok');
  if (process.platform !== 'win32') ok((fs.statSync(kf).mode & 0o777) === 0o600, 'özel anahtar dosyası 0600');
  ok(tool.run(['keygen', kf]).code === 1 && fs.readFileSync(kf, 'utf8') === pem, 'keygen var olan anahtar dosyasının üzerine yazmaz');
  const td = mkPkg(fresh(), {}, { 'a.txt': 'x' });
  const sr = tool.run(['sign', td, '--key', kf, '--publisher', 'Ornek Yazar', '--min-app', '1.0.0']);
  ok(sr.code === 0 && fs.existsSync(path.join(td, 'SIGNATURE.json')) && !sr.lines.join('\n').includes(pem.split('\n')[1]), 'nova-ext sign: SIGNATURE.json yazılır, özel anahtar çıktıda yok');
  const vr = tool.run(['verify', td]);
  ok(vr.code === 0 && /GEÇERLİ/.test(vr.lines[0]) && vr.lines.join('\n').includes(kg.lines[1].split(': ')[1]), 'nova-ext verify: geçerli paket, aynı parmak izi');
  ok(!JSON.stringify(fs.readFileSync(path.join(td, 'SIGNATURE.json'), 'utf8')).includes('PRIVATE'), 'SIGNATURE.json özel anahtar içermez');
  fs.appendFileSync(path.join(td, 'main.js'), '//x');
  const vb = tool.run(['verify', td]);
  ok(vb.code === 1 && /GEÇERSİZ/.test(vb.lines[0]), 'nova-ext verify: değişmiş paket çıkış kodu 1');
  ok(tool.run(['sign', td, '--publisher', 'A']).code === 2 && tool.run(['sign', td, '--key', path.join(tmp, 'yok.pem'), '--publisher', 'A']).code === 1 && tool.run(['sign', td, '--key', kf, '--publisher', 'x\u202e']).code === 1, 'sign: anahtar/yayımcı eksik ya da geçersizse hata (kod 2/1)');
  ok(tool.run([]).code === 2 && tool.run(['keygen']).code === 2 && tool.run(['verify']).code === 2, 'bilinmeyen/eksik komut kullanım iletisi verir');
  ok(JSON.stringify(tool.parseArgs(['a', '--k', 'v', '--f', '--g', 'x'])) === '{"_":["a"],"k":"v","f":true,"g":"x"}', 'bayrak ayrıştırma');
  const toolSrc = fs.readFileSync(path.join(ROOT, 'scripts', 'nova-ext.mjs'), 'utf8');
  ok(!/\bfetch\(|https?\.request|net\.|XMLHttpRequest|child_process|require\('https?'\)|from 'node:https?'/.test(toolSrc), 'nova-ext ağ/süreç kullanmaz (çevrimdışı)');
  ok(JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).scripts['nova-ext'] === 'node scripts/nova-ext.mjs', "package.json: 'npm run nova-ext' kayıtlı");

  // ---- arayüz/politika sabitleri (TS) ----
  const { createServer } = await import('vite');
  const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const E = await vite.ssrLoadModule('/src/services/extSignature.ts');
    ok(E.SIGNATURE_FILE === S.SIGNATURE_FILE, 'SIGNATURE_FILE ts ve cjs tarafında aynı');
    ok(E.formatFingerprint(K1.keyId).split(' ').length === 8 && E.formatFingerprint(K1.keyId).replace(/ /g, '') === K1.keyId && E.formatFingerprint('xyz') === '' && E.formatFingerprint(undefined) === '', 'parmak izi 8 gruba bölünür; geçersiz girdi boş');
    const codes = ['missing', 'link', 'bad-file-type', 'too-many-files', 'too-large', 'too-deep', 'sig-too-large', 'sig-json', 'sig-schema', 'path-unsafe', 'file-missing', 'file-extra', 'file-mismatch', 'manifest-mismatch', 'bad-key', 'untrusted-key', 'sig-invalid', 'downgrade', 'app-too-old', 'signature-removed', 'read'];
    const keys = new Set(codes.map((c) => E.blockedReasonKey(c)));
    ok(keys.size === 6 && E.blockedReasonKey(undefined) === 'esbSigWhyPkg' && E.blockedReasonKey('uydurma') === 'esbSigWhyPkg', 'her engel kodu bir neden metnine eşlenir (bilinmeyen = genel paket hatası)');
    ok(E.approveFailKey('sig-downgrade') === 'esbSigWhyDowngrade' && E.approveFailKey('changed') === 'esbApproveFailed' && E.approveFailKey(undefined) === 'esbApproveFailed', 'onay hatası: imza nedeni gösterilir, diğerleri genel');
    // gerçek kodları kaynaktan topla: ext-signature.cjs içindeki fail('...') kodlarının hepsi eşlenmiş olmalı
    const src = fs.readFileSync(path.join(ROOT, 'electron', 'workspace', 'ext-signature.cjs'), 'utf8');
    const used = [...new Set([...src.matchAll(/(?:fail|SigError)\('([a-z-]+)'\)/g)].map((m) => m[1]))].filter((c) => !['bad-private-key', 'bad-publisher', 'bad-min-app', 'no-files', 'no-signature'].includes(c));
    ok(used.length > 15 && used.every((c) => codes.includes(c)), 'ext-signature.cjs içindeki tüm engel kodları arayüz eşlemesinde var', used.filter((c) => !codes.includes(c)).join());
  } finally { await vite.close(); }

  const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
  const dict = rd('src/i18n/uiTextExtSig.ts');
  const dkeys = [...dict.matchAll(/^  ([A-Za-z_]+): \{$/gm)].map((m) => m[1]);
  const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
  const bad = dkeys.filter((k) => { const body = dict.slice(dict.indexOf(`  ${k}: {`), dict.indexOf('\n  },', dict.indexOf(`  ${k}: {`))); return !LANGS.every((l) => new RegExp(`\\b${l}: "[^"]+"`).test(body)); });
  ok(dkeys.length >= 17 && bad.length === 0, `imza sözlüğü: ${dkeys.length} anahtar, 8 dil dolu`, bad.join());
  const ui = rd('src/components/ExtSandboxUi.tsx') + rd('src/services/extSandboxRuntime.ts');
  const used = new Set([...ui.matchAll(/tx\('(esbSig\w+|esbCmdBlocked)'\)/g)].map((m) => m[1]));
  ['esbSigDev', 'esbSigDevNote', 'esbSigDevTag', 'esbSigSigned', 'esbSigSignedTag', 'esbSigFingerprint', 'esbSigFirst', 'esbSigKnown', 'esbSigKeyChanged', 'esbSigNote', 'esbSigBlocked', 'esbCmdBlocked'].forEach((k) => used.add(k));
  ok([...used].every((k) => dkeys.includes(k)), 'arayüzde kullanılan tüm imza metin anahtarları sözlükte var', [...used].filter((k) => !dkeys.includes(k)).join());
  const note = rd('src/i18n/uiTextExtSig.ts');
  ok(/zararsız olduğunu göstermez/.test(note) && /doesn't|does not show that it is harmless/.test(note), '"imzalı = güvenli" izlenimi verilmez: imza yayımcıyı ve değişmediğini gösterir, zararsızlığı değil');
  ok(/data-ext-sig="signed"/.test(ui) && /data-ext-sig="dev"/.test(ui) && /data-ext-key-changed/.test(ui) && /data-ext-fingerprint/.test(ui), 'onay penceresi: imza/geliştirici modu rozeti, parmak izi, anahtar değişti uyarısı');
  ok(/consent\.sig\?\.state === 'signed' \? consent\.sig\.keyId : undefined/.test(ui), "onay düğmesi görülen parmak izini ana sürece gönderir");
  ok(/approve: \(dir, digest, keyId\) => ipcRenderer\.invoke\('extsb:approve', dir, digest, keyId\)/.test(rd('electron-preload.cjs')), 'preload: approve üçüncü argüman olarak keyId taşır');
  ok(!/dangerouslySetInnerHTML|innerHTML/.test(ui), 'imza metni HTML olarak basılmaz (yayımcı adı düz metin)');
  const design = rd('docs/brain/details/eklenti-imza-magaza-tasarimi.md');
  ok(/ertelendi/.test(design) && /geliştirici modu/i.test(design) && /TOFU/.test(design), 'tasarım notu: kurucu kararları (mağaza ertelendi, geliştirici modu kalır, TOFU) işlendi');

  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* sonra silinir */ }
  console.log(fails ? `\n${fails} başarısız` : '\nTümü geçti');
})().catch((e) => { console.error('HATA', e); process.exit(1); });
