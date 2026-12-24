// workspace.search seçenekleri: regex, büyük/küçük harf, tam kelime ve dosya adı kipi.
// Politika (extSandboxPolicy.ts) + ana süreç (ext-sandbox.cjs) + gerçek arama motoru (search.cjs, gerçek dosya sistemi) + ana makine köprüsü (extSandboxHost.ts).
// Çalıştırma: node scripts/tests/ext-search-modes.test.cjs   Gerçek Electron: E2E_ONLY=extapi
const fs = require('fs');
const Module = require('module');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const origLoad = Module._load;
Module._load = function (request, ...rest) { return request === 'electron' ? { ipcMain: { handle() {} } } : origLoad.call(this, request, ...rest); };
const X = require(path.join(ROOT, 'electron', 'workspace', 'ext-sandbox.cjs'));
const S = require(path.join(ROOT, 'electron', 'workspace', 'search.cjs'));
const { SECRET_FILE } = require(path.join(ROOT, 'electron', 'security', 'secret-files.cjs'));

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-extsearch-'));
  try {
    const P = await vite.ssrLoadModule('/src/services/extSandboxPolicy.ts');
    // ---- Politika ----
    ok(P.parseSearchArgs(['abc']).ok && P.parseSearchOpts(['abc']).value === undefined, 'tek argüman geçerli; seçenek yok');
    const o1 = P.parseSearchOpts(['abc', { regex: true, files: true }]);
    ok(P.parseSearchArgs(['abc', { regex: true }]).ok && o1.ok && o1.value.regex === true && o1.value.files === true, 'iki argüman: seçenek nesnesi kabul edilir');
    const badOpts = [['abc', 'x'], ['abc', null], ['abc', []], ['abc', { regex: 1 }], ['abc', { regex: 'true' }], ['abc', { include: '*.ts' }], ['abc', { regex: true, root: '/' }], ['abc', {}, 'üç'], ['abc', { __proto__: { regex: true }, files: 'x' }]];
    ok(badOpts.every((a) => !P.parseSearchArgs(a).ok), 'bozuk seçenek (tür, bilinmeyen anahtar, dizi, null, üçüncü argüman) reddedilir');
    ok(P.parseSearchOpts(['abc', {}]).ok && Object.keys(P.parseSearchOpts(['abc', {}]).value).length === 0, 'boş seçenek nesnesi geçerli');

    // ---- Gerçek arama motoru ----
    const ws = path.join(tmp, 'ws');
    const wr = (rel, text) => { const f = path.join(ws, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
    const manifest = JSON.stringify({ apiVersion: 1, name: 'seeker', version: '1.0.0', main: 'main.js', permissions: ['workspace.search'], contributes: { commands: [{ id: 'seeker.go', title: 'Go' }] } });
    wr('.nova/extensions/seeker/extension.json', manifest);
    wr('.nova/extensions/seeker/main.js', 'nova.commands.register("seeker.go", function(){});');
    wr('src/Alpha.ts', 'const Foo = 1;\nconst foobar = 2;\nlet x = 3;\n');
    wr('src/beta.test.ts', 'foo()\n');
    wr('docs/notes.md', 'sade foo notu\n');
    wr('.env', 'foo=1\n');
    wr('certs/foo.pem', 'foo\n');
    wr('node_modules/foo/index.js', 'foo\n');
    const real = fs.realpathSync(ws);
    const hs = {}; const filesCalls = []; const textCalls = [];
    const api = X.create({
      ipcMain: { handle: (c, f) => { hs[c] = f; } }, protocol: null, getRoot: () => ws, isTrusted: () => true, isRemote: () => false, userDir: () => path.join(tmp, 'user'), folderKey: (r) => r,
      insideWorkspace: (p) => path.resolve(p).toLowerCase().startsWith(real.toLowerCase()), isValidPath: (p) => typeof p === 'string' && p.length > 0, secretFile: SECRET_FILE,
      searchText: (root, opts) => { textCalls.push(opts); return S.searchText(root, opts); },
      searchFiles: (root, opts) => { filesCalls.push(opts); return S.searchFiles(root, opts); }
    });
    fs.mkdirSync(path.join(tmp, 'user'), { recursive: true });
    api.register(); api.setEnabled(true);
    const call = (ch, ...a) => hs[ch]({}, ...a);
    const sc = await call('extsb:scan'); for (const it of sc.items) if (it.digest) await call('extsb:approve', it.dir, it.digest);
    // hız sınırı pencerede 5 çağrı: geçerli çağrılar toplam 5'i aşmaz (bozuk seçenek çağrıları hız sayacına girmeden reddedilir)
    const rels = (r) => (r.results || []).map((x) => `${x.rel}:${x.line}`).join(',');
    let r = await call('extsb:search', 'seeker', 'foo');
    ok(r.ok && /src\/Alpha\.ts:1/.test(rels(r)) && /src\/Alpha\.ts:2/.test(rels(r)) && !/\.env|\.pem|node_modules/.test(rels(r)), 'varsayılan: düz metin, harf duyarsız; gizli dosya/node_modules yok', rels(r));
    r = await call('extsb:search', 'seeker', 'foo', { caseSensitive: true, wholeWord: true });
    ok(r.ok && rels(r) === 'docs/notes.md:1,src/beta.test.ts:1', 'caseSensitive+wholeWord: yalnız tam "foo" (Foo ve foobar elenir)', rels(r));
    r = await call('extsb:search', 'seeker', '^const \\w+ = \\d', { regex: true });
    ok(r.ok && rels(r) === 'src/Alpha.ts:1,src/Alpha.ts:2', 'regex: satır başı desen eşleşir', rels(r));
    r = await call('extsb:search', 'seeker', '\\.test\\.ts$', { files: true, regex: true });
    ok(r.ok && rels(r) === 'src/beta.test.ts:1' && r.results[0].text === '', 'dosya adı kipi + regex: yalnız yol eşler, satır 1, metin boş (içerik okunmaz)', JSON.stringify(r));
    ok(filesCalls.length === 1 && textCalls.length === 3 && filesCalls[0].regex === true && filesCalls[0].files === undefined && textCalls[1].wholeWord === true, 'kip doğru motora gider; seçenekler ayrı ayrı geçer');
    const before = textCalls.length + filesCalls.length;
    r = await call('extsb:search', 'seeker', '(a+)+b', { regex: true });
    ok(!r.ok && r.reason === 'regex', 'ReDoS riskli desen (iç içe nicelik) reddedilir', JSON.stringify(r));
    ok((await call('extsb:search', 'seeker', 'foo', { regex: 'evet' })).reason === 'args' && (await call('extsb:search', 'seeker', 'foo', { include: '*' })).reason === 'args' && (await call('extsb:search', 'seeker', 'foo', 'x')).reason === 'args', 'ana süreç de bozuk seçeneği reddeder (ikinci savunma)');
    ok(textCalls.length + filesCalls.length === before + 1, 'bozuk seçenek arama motoruna ulaşmaz (yalnız ReDoS denemesi ulaştı)');
    ok(!JSON.stringify(r).includes(real), 'hata yanıtında mutlak yol yok');

    // ---- Motor doğrudan: yol uzunluğu/dosya adı, gizli dosya ----
    const direct = await S.searchFiles(ws, { query: 'foo', regex: false });
    ok(direct.results.length === 0, 'searchFiles: yolu "foo" içeren dosya yok (içerikteki foo sayılmaz)', direct.results.map((x) => x.rel).join());
    ok(!direct.results.some((x) => /\.env|\.pem|node_modules/.test(x.rel)), 'searchFiles: gizli dosya ve ignore klasörleri elenir', direct.results.map((x) => x.rel).join());
    const none = await S.searchFiles(ws, { query: '(', regex: true });
    ok(none.error === 'regex' && none.results.length === 0, 'searchFiles: geçersiz regex hata döner, patlamaz');
    const lim = await S.searchFiles(ws, { query: 'a', maxResults: 1 });
    ok(lim.results.length === 1 && lim.truncated === true, 'searchFiles: sonuç sınırı uygulanır ve kesildi bildirilir');

    // ---- Ana makine köprüsü: seçenekler ana sürece gider ----
    const H = await vite.ssrLoadModule('/src/services/extSandboxHost.ts');
    ok(typeof H.ExtSandboxHost === 'function' || typeof H.ExtHost === 'function' || Object.keys(H).length > 0, 'ana makine modülü yüklenir');
    const hostSrc = fs.readFileSync(path.join(ROOT, 'src/services/extSandboxHost.ts'), 'utf8');
    ok(/this\.env\.search\(inst\.name, a\.value, so\.value\)/.test(hostSrc) && /parseSearchOpts\(args\)/.test(hostSrc), 'host: doğrulanmış seçenekler env.search\'e geçer');
    const run = fs.readFileSync(path.join(ROOT, 'src/services/extSandboxRuntime.ts'), 'utf8');
    ok(/search: async \(name, query, opts\)/.test(run) && /extSandbox\?\.search\(name, query, opts\)/.test(run), 'çalışma zamanı köprüsü seçenekleri ana sürece iletir');
    const pre = fs.readFileSync(path.join(ROOT, 'electron-preload.cjs'), 'utf8');
    ok(/search: \(dir, query, opts\) => ipcRenderer\.invoke\('extsb:search', dir, query, opts\)/.test(pre), 'preload seçenekleri iletir');
    const sb = fs.readFileSync(path.join(ROOT, 'electron/workspace/ext-sandbox.cjs'), 'utf8');
    ok(/search: function \(query, opts\)/.test(sb) && /hasOwnProperty\.call\(opts, k\)/.test(sb), 'worker API: nova.workspace.search(query, opts) yalnız kendi alanlarını kopyalar');
  } finally { await vite.close(); try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {} }
  console.log(fails ? `\n${fails} test başarısız` : '\next-search-modes testleri geçti');
})();
