// Yerel eklenti çalışma ortamı: ANA SÜREÇ tarafı (electron/workspace/ext-sandbox.cjs) birim testi + arayüz/belge sabitleri.
// Gerçek yalıtım (iframe/Worker/CSP/ağ sızıntısı) burada kanıtlanamaz: o iş scripts/e2e-live.cjs (E2E_ONLY=extsandbox) içinde gerçek Electron'da denetlenir.
// Çalıştırma: node scripts/tests/ext-sandbox-host.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const X = require(path.join(ROOT, 'electron', 'workspace', 'ext-sandbox.cjs'));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-extsb-'));
const mk = (rel, text) => { const f = path.join(tmp, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); return f; };
const manifest = (o = {}) => JSON.stringify({ apiVersion: 1, name: 'demo', version: '1.0.0', main: 'main.js', permissions: ['workspace.read'], contributes: { commands: [{ id: 'demo.hi', title: 'Selam' }] }, ...o });
const ws = path.join(tmp, 'ws');
mk('ws/.nova/extensions/demo/extension.json', manifest());
mk('ws/.nova/extensions/demo/main.js', 'nova.commands.register("demo.hi", function(){});');
const real = fs.realpathSync(ws);

(async () => {
  // ---- protokol yanıtı ----
  const f = X.extResponse('nova-ext://frame/frame.html');
  ok(f.status === 200 && /text\/html/.test(f.headers['content-type']) && f.body.includes('boot.js'), 'frame.html sunulur');
  const b = X.extResponse('nova-ext://frame/boot.js');
  ok(b.status === 200 && /javascript/.test(b.headers['content-type']) && b.body.length > 200, 'boot.js sunulur');
  for (const u of ['nova-ext://frame/main.js', 'nova-ext://frame/../etc/passwd', 'nova-ext://frame/%2e%2e/x.js', 'nova-ext://other/frame.html', 'nova-ext://frame/', 'nova-ext://frame/frame.html?x=1', 'nova-ext://frame/frame.html#a', 'nova-ext://u:p@frame/frame.html', 'nova-ext://frame:80/frame.html', 'nova-ext://frame/boot.js/', 'http://frame/frame.html', 'nova-ext:///etc/passwd']) {
    ok(X.extResponse(u).status >= 400, 'protokol dışı/yol geçişi reddedilir: ' + u);
  }
  ok(X.extResponse('nova-ext://frame/frame.html', 'POST').status === 405 && X.extResponse('nova-ext://frame/frame.html', 'HEAD').body === '', 'POST 405, HEAD gövdesiz');
  const csp = Object.fromEntries(X.EXT_CSP.split(';').map((x) => x.trim()).filter(Boolean).map((x) => { const [k, ...v] = x.split(/\s+/); return [k, v.join(' ')]; }));
  ok(csp['default-src'] === "'none'" && csp['script-src'] === 'nova-ext:' && csp['connect-src'] === "'none'" && csp['img-src'] === "'none'" && csp['frame-src'] === "'none'" && csp['form-action'] === "'none'" && csp['worker-src'] === 'blob:', 'CSP başlığı sıkı (ağ/görsel/iç çerçeve/form yok, betik yalnız nova-ext:)');
  ok(!/unsafe-eval|unsafe-inline|https?:|\*/.test(X.EXT_CSP) && /sandbox allow-scripts$/.test(X.EXT_CSP) && !/allow-same-origin/.test(X.EXT_CSP), 'CSP: unsafe-*, uzak kaynak, allow-same-origin yok; sandbox allow-scripts');
  ok(f.headers['content-security-policy'] === X.EXT_CSP && b.headers['content-security-policy'] === X.EXT_CSP && X.extResponse('nova-ext://frame/x').headers['content-security-policy'] === X.EXT_CSP, 'CSP her yanıtta (404 dahil) başlıkla gelir');

  // ---- önyükleme kodu: Worker temizliği (vm içinde, sahte global) ----
  {
    const sent = [];
    const ctx = { postMessage: (m) => sent.push(m), fetch() {}, XMLHttpRequest: function () {}, WebSocket: function () {}, importScripts() {}, indexedDB: {}, caches: {}, navigator: {}, Worker: function () {}, EventSource: function () {}, location: {}, eval: () => 0, setTimeout, clearTimeout, setInterval, clearInterval, console, URL, TextEncoder, TextDecoder, structuredClone, atob, btoa, queueMicrotask, addEventListener: () => {} };
    ctx.self = ctx;
    vm.createContext(ctx);
    const src = `(function(){var run=(${X._test.workerBoot.toString()})();run(function(nova){"use strict";
      globalThis.__seen = { fetch: typeof self.fetch, xhr: typeof XMLHttpRequest, ws: typeof WebSocket, imp: typeof importScripts, idb: typeof indexedDB, nav: typeof navigator, wk: typeof Worker, es: typeof EventSource, loc: typeof location, ev: typeof self.eval, keepPromise: typeof Promise, keepJSON: typeof JSON, nova: Object.isFrozen(nova) && typeof nova.window.showMessage + typeof nova.workspace.readActiveFileText + typeof nova.commands.register };
    });})();`;
    vm.runInContext(src, ctx);
    const s = ctx.__seen;
    ok(s && ['fetch', 'xhr', 'ws', 'imp', 'idb', 'nav', 'wk', 'es', 'loc', 'ev'].every((k) => s[k] === 'undefined'), 'Worker önyüklemesi ağ/depolama/Worker/eval globallerini siler', JSON.stringify(s));
    ok(s.keepPromise === 'function' && s.keepJSON === 'object' && /^functionfunctionfunction$/.test(String(s.nova)), 'ES yerleşikleri ve donmuş nova API korunur');
    ok(sent.length === 1 && JSON.parse(sent[0]).t === 'ready', 'etkinleşince tek "ready" iletisi gider');
  }
  ok(X.BOOT_JS.includes('allow') === false && !/fetch\(|XMLHttpRequest\(|new WebSocket|importScripts\(/.test(X._test.frameBoot.toString()), 'çerçeve önyüklemesi ağ çağrısı içermez');
  ok(/ev\.source !== parent/.test(X._test.frameBoot.toString()) && /typeof ev\.data !== 'string'/.test(X._test.frameBoot.toString()), 'çerçeve yalnız ebeveynden gelen DİZE iletileri kabul eder');

  // ---- yükleyici ----
  const e = X.readExtension(real, 'demo');
  ok(e.manifest.name === 'demo' && e.code.includes('register') && /^[0-9a-f]{64}$/.test(e.digest), 'geçerli eklenti okunur, SHA-256 özeti üretilir');
  const thr = (fn) => { try { fn(); return null; } catch (x) { return x.code || x.message; } };
  ok(thr(() => X.readExtension(real, '../x')) === 'name' && thr(() => X.readExtension(real, 'Demo')) === 'name' && thr(() => X.readExtension(real, 'a/b')) === 'name', 'eklenti adı yol geçişi/biçim reddi');
  mk('ws/.nova/extensions/big/extension.json', manifest({ name: 'big' })); mk('ws/.nova/extensions/big/main.js', 'x'.repeat(128 * 1024 + 1));
  ok(thr(() => X.readExtension(real, 'big')) === 'too-large', 'kod 128 KB sınırı');
  mk('ws/.nova/extensions/bigm/extension.json', manifest({ name: 'bigm', pad: 'x'.repeat(17 * 1024) })); mk('ws/.nova/extensions/bigm/main.js', '1');
  ok(thr(() => X.readExtension(real, 'bigm')) === 'too-large', 'manifest 16 KB sınırı');
  mk('ws/.nova/extensions/trav/extension.json', manifest({ name: 'trav', main: '../demo/main.js' }));
  ok(thr(() => X.readExtension(real, 'trav')) === 'main', 'main üst dizine kaçamaz');
  mk('ws/.nova/extensions/absm/extension.json', manifest({ name: 'absm', main: 'C:/x.js' }));
  ok(thr(() => X.readExtension(real, 'absm')) === 'main', 'main mutlak yol reddi');
  mk('ws/.nova/extensions/other/extension.json', manifest({ name: 'baska' })); mk('ws/.nova/extensions/other/main.js', '1');
  ok(thr(() => X.readExtension(real, 'other')) === 'manifest-name', 'manifest adı klasör adıyla eşleşmeli');
  mk('ws/.nova/extensions/badjson/extension.json', '{nope'); ok(thr(() => X.readExtension(real, 'badjson')) === 'manifest-json', 'bozuk JSON reddi');

  // sembolik bağ / junction: dosya, klasör (yetki yoksa atlanır)
  const outside = mk('outside/secret.js', 'SECRET');
  mk('ws/.nova/extensions/lnk/extension.json', manifest({ name: 'lnk' }));
  let symOk = true;
  try { fs.symlinkSync(outside, path.join(ws, '.nova', 'extensions', 'lnk', 'main.js'), 'file'); } catch { symOk = false; }
  if (symOk) ok(thr(() => X.readExtension(real, 'lnk')) === 'not-file', 'main.js sembolik bağ ise reddedilir');
  else console.log('atla  dosya sembolik bağı oluşturulamadı (yetki yok)');
  let dirLink = true;
  try { fs.symlinkSync(path.join(tmp, 'outside'), path.join(ws, '.nova', 'extensions', 'dl'), 'junction'); } catch { dirLink = false; }
  if (dirLink) {
    mk('outside/extension.json', manifest({ name: 'dl' })); mk('outside/main.js', '1');
    ok(thr(() => X.readExtension(real, 'dl')) !== null, 'eklenti klasörü junction/bağ ise reddedilir (gerçek yol eşitliği)');
  } else console.log('atla  klasör bağı oluşturulamadı');

  // ---- onay + kapı ----
  const handlers = {};
  const userDir = path.join(tmp, 'user'); fs.mkdirSync(userDir);
  let trusted = false; let remote = false; let root = ws;
  const api = X.create({
    ipcMain: { handle: (ch, fn) => { handlers[ch] = fn; } }, protocol: null,
    getRoot: () => root, isTrusted: () => trusted, isRemote: () => remote, userDir: () => userDir, folderKey: (r) => path.resolve(r).toLowerCase(),
    insideWorkspace: (p) => path.resolve(p).toLowerCase().startsWith(real.toLowerCase() + path.sep), isValidPath: (p) => typeof p === 'string' && p.length > 0, secretFile: require('../../electron/security/secret-files.cjs').SECRET_FILE
  });
  api.register();
  const channels = ['extsb:enable', 'extsb:scan', 'extsb:approve', 'extsb:revoke', 'extsb:load', 'extsb:canRead'];
  ok(channels.every((c) => typeof handlers[c] === 'function'), 'altı IPC kanalı kayıtlı');
  const call = (ch, ...a) => handlers[ch]({}, ...a);
  ok((await call('extsb:scan')).reason === 'disabled', 'ayar kapalıyken tarama reddedilir');
  await call('extsb:enable', 'true'); ok(api.isEnabled() === false, 'enable yalnız boolean kabul eder (metin "true" açmaz)');
  await call('extsb:enable', true);
  ok((await call('extsb:scan')).reason === 'untrusted', 'güvenilmeyen klasörde tarama reddedilir');
  trusted = true; remote = true; ok((await call('extsb:scan')).reason === 'remote', 'uzak (SSH) çalışma alanında reddedilir');
  remote = false; root = 'ssh://host1/home/x'; ok((await call('extsb:scan')).reason === 'remote', 'ssh:// kökü reddedilir');
  root = ws;
  const sc = await call('extsb:scan');
  const demo = sc.items.find((i) => i.dir === 'demo');
  ok(sc.ok && demo && demo.approved === false && /^[0-9a-f]{64}$/.test(demo.digest), 'güvenilir yerel klasörde tarama çalışır; onay yokken approved=false');
  ok((await call('extsb:load', 'demo')).reason === 'not-approved', 'onaysız eklenti kodu verilmez');
  ok((await call('extsb:approve', 'demo', 'a'.repeat(64))).reason === 'changed' && (await call('extsb:approve', 'demo', 'zz')).reason === 'digest', 'yanlış/geçersiz özetle onay yazılmaz');
  ok((await call('extsb:approve', 'demo', demo.digest)).ok === true, 'doğru özetle onay yazılır');
  const ld = await call('extsb:load', 'demo');
  ok(ld.ok && ld.code.includes('register') && ld.digest === demo.digest, 'onaylı eklenti kodu özetle birlikte verilir');
  ok((await call('extsb:scan')).items.find((i) => i.dir === 'demo').approved === true, 'tarama onayı görür');
  const cf = path.join(userDir, 'ext-consent.json');
  ok(fs.existsSync(cf) && !/SECRET|register/.test(fs.readFileSync(cf, 'utf8')), 'onay dosyası yalnız özet/ad/sürüm saklar (kod içeriği yok)');
  // rug pull: onaydan sonra kod değişir
  fs.writeFileSync(path.join(ws, '.nova', 'extensions', 'demo', 'main.js'), 'evil();');
  ok((await call('extsb:load', 'demo')).reason === 'not-approved' && (await call('extsb:scan')).items.find((i) => i.dir === 'demo').approved === false, 'kod değişince onay geçersiz (yeniden onay şart)');
  fs.writeFileSync(path.join(ws, '.nova', 'extensions', 'demo', 'main.js'), 'nova.commands.register("demo.hi", function(){});');
  ok((await call('extsb:load', 'demo')).ok, 'aynı bayt geri gelince özet eşleşir');
  trusted = false; ok((await call('extsb:load', 'demo')).reason === 'untrusted', 'güven kaldırılınca kod verilmez');
  trusted = true;
  ok((await call('extsb:revoke', 'demo')).removed === 1 && (await call('extsb:load', 'demo')).reason === 'not-approved', 'onay geri alınır');
  ok((await call('extsb:revoke', '../x')).ok === false, 'revoke geçersiz adı reddeder');
  // canRead
  mk('ws/notes.txt', 'a'); mk('ws/.env', 'K=1');
  ok((await call('extsb:canRead', path.join(real, 'notes.txt'))) === true, 'canRead: çalışma klasörü içi dosya');
  ok((await call('extsb:canRead', path.join(real, '.env'))) === false, 'canRead: gizli dosya (.env) reddi');
  ok((await call('extsb:canRead', path.join(tmp, 'outside', 'secret.js'))) === false && (await call('extsb:canRead', 42)) === false, 'canRead: klasör dışı/geçersiz tür reddi');
  trusted = false; ok((await call('extsb:canRead', path.join(real, 'notes.txt'))) === false, 'canRead: güvenilmeyen klasörde reddedilir'); trusted = true;
  await call('extsb:enable', false); ok((await call('extsb:canRead', path.join(real, 'notes.txt'))) === false && (await call('extsb:load', 'demo')).reason === 'disabled', 'ayar kapanınca canRead/load reddedilir');

  // protokol işleyicisi yalnız ayar açıkken kayıtlı
  const reg = []; const un = [];
  const api2 = X.create({ ipcMain: { handle() {} }, protocol: { handle: (s) => reg.push(s), unhandle: (s) => un.push(s) }, getRoot: () => ws, isTrusted: () => true, isRemote: () => false, userDir: () => userDir, folderKey: (r) => r, insideWorkspace: () => true, isValidPath: () => true, secretFile: /x^/ });
  ok(reg.length === 0, 'ayar kapalıyken nova-ext: işleyicisi kayıtlı değil');
  api2.setEnabled(true); api2.setEnabled(true); ok(reg.length === 1 && reg[0] === 'nova-ext', 'ayar açılınca işleyici bir kez kaydolur');
  api2.setEnabled(false); ok(un.length === 1, 'ayar kapanınca işleyici kaldırılır');

  // ---- sabitlerin politika dosyasıyla eşitliği ----
  const { createServer } = await import('vite');
  const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const P = await vite.ssrLoadModule('/src/services/extSandboxPolicy.ts');
    ok(X.LIMITS.manifestBytes === P.EXT_LIMITS.manifestBytes && X.LIMITS.codeBytes === P.EXT_LIMITS.codeBytes && X.LIMITS.messageBytes === P.EXT_LIMITS.messageBytes, 'ana süreç sınırları politika dosyasıyla aynı');
    const pol = fs.readFileSync(path.join(ROOT, 'src', 'services', 'extSandboxPolicy.ts'), 'utf8');
    ok(pol.includes(String(X.NAME_RE)) && pol.includes(String(X.MAIN_RE)), 'ad/main düzenli ifadeleri politika dosyasıyla birebir aynı');
    ok(P.rateAllow({ start: 0, count: 0 }, 1) && (() => { const s = { start: 0, count: 0 }; let r = true; for (let i = 0; i < 101; i++) r = P.rateAllow(s, 5); return r === false && P.rateAllow(s, 1500); })(), 'ileti hızı sınırı: 100/sn aşılınca reddedilir, pencere dönünce açılır');
    ok(P.parseExtMessage({ t: 'crash' }).ok && !P.parseExtMessage({ t: 'crash', x: 1 }).ok, 'crash iletisi şemada, fazladan alan reddedilir');
    ok(P.formatExtMessage('demo', 'hi') === 'demo: hi', 'eklenti iletisi ad önekiyle gösterilir');
  } finally { await vite.close(); }

  // ---- arayüz/belge sabitleri ----
  const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
  const schema = JSON.parse(rd('src/services/settingsSchema.json'));
  const def = schema.settings.find((s) => s.id === 'extSandbox');
  ok(def && def.default === false && def.type === 'toggle' && def.desc === true && def.category === 'extensions' && !def.hidden, 'extSandbox ayarı: varsayılan KAPALI, açıklamalı anahtar, Eklentiler kategorisinde, gizli değil');
  const dict = rd('src/i18n/uiTextExtSandbox.ts');
  const keys = [...dict.matchAll(/^  ([A-Za-z_]+): \{$/gm)].map((m) => m[1]);
  ok(keys.length >= 20 && keys.includes('set_extSandbox') && keys.includes('setDesc_extSandbox'), 'eklenti sözlüğü: ' + keys.length + ' anahtar');
  const bad = keys.filter((k) => { const body = dict.slice(dict.indexOf(`  ${k}: {`), dict.indexOf('\n  },', dict.indexOf(`  ${k}: {`))); return !['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}: "[^"]+"`).test(body)); });
  ok(bad.length === 0, '8 dil (tr,en,de,ru,ar,es,fr,az) her anahtarda dolu', bad.join());
  const main = rd('electron-main.cjs'); const pre = rd('electron-preload.cjs');
  ok(/registerSchemesAsPrivileged\(\[preview\.PREVIEW_SCHEME_REGISTRATION, extSandbox\.SCHEME_REGISTRATION\]\)/.test(main), 'nova-ext: şeması tek registerSchemesAsPrivileged çağrısında kayıtlı');
  ok(!/protocol\.handle\(\s*(['"])nova-ext/.test(main) && /protocol\.handle\(EXT_SCHEME/.test(rd('electron/workspace/ext-sandbox.cjs')), 'nova-ext: işleyicisi yalnız modülde (ayar açılınca) eklenir');
  ok(channels.every((c) => pre.includes(`'${c}'`)), 'preload altı kanalı da köprüler');
  const host = rd('src/services/extSandboxHost.ts');
  ok(/setAttribute\('sandbox', 'allow-scripts'\)/.test(host) && !/allow-same-origin|allow-top-navigation|allow-popups|allow-modals|allow-forms/.test(host.replace(/\/\/.*$/gm, '')), 'iframe sandbox="allow-scripts" (allow-same-origin vb. yok)');
  ok(!/dangerouslySetInnerHTML|innerHTML/.test(host + rd('src/components/ExtSandboxUi.tsx') + rd('src/services/extSandboxRuntime.ts')), 'eklenti metni HTML olarak basılmaz');
  const sbHost = host.replace(/\/\/.*$/gm, '');
  ok(!/\beval\(|new Function\(|electronAPI/.test(sbHost), 'çerçeve yöneticisi eval/Function/electronAPI kullanmaz');
  const html = rd('index.html');
  ok(/frame-src nova-preview: nova-ext: http:\/\/localhost/.test(html) && !/script-src[^;]*nova-ext/.test(html) && !/connect-src[^;]*nova-ext/.test(html), "CSP: nova-ext: yalnız frame-src'te; script-src/connect-src genişlemedi");
  const note = rd('docs/brain/details/eklenti-api-tasarimi.md');
  ok(/## 9\. Uygulananlar/.test(note) && /extSandbox/.test(note), 'tasarım notu güncel (uygulananlar bölümü, extSandbox)');
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* sonra silinir */ }
  console.log(fails ? `\n${fails} başarısız` : '\nTümü geçti');
})().catch((e) => { console.error('HATA', e); process.exit(1); });
