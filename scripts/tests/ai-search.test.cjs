// AI arama + çok terimli arama testleri: searchMulti (etiketleme, dosya adı, gizli dosya, sınırlar, iptal), expandQuery (yalnız sorgu gider,
// yalnız-yerel kuralı çağıranda, sahte Ollama ile hata kodları, güvenli terim ayıklama). Çalıştırma: node scripts/tests/ai-search.test.cjs
const Module = require('module');
const fs = require('fs');
const os = require('os');
const path = require('path');

const origLoad = Module._load;
const lenient = new Proxy(function () {}, { get: () => lenient, apply: () => lenient });
Module._load = function (req, ...rest) {
  if (req === 'electron') return new Proxy({ ipcMain: { handle: () => {}, on: () => {} } }, { get: (t, k) => (k in t ? t[k] : lenient) });
  return origLoad.call(this, req, ...rest);
};
const root0 = path.join(__dirname, '..', '..');
const search = require(path.join(root0, 'electron/workspace/search.cjs'));
const ai = require(path.join(root0, 'electron/ai/ai-search.cjs'));
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

const resp = (body, status = 200) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
// Sahte Ollama: çağrıları kaydeder
function fakeOllama({ models = [{ name: 'qwen2.5-coder:7b', details: { parameter_size: '7.6B' } }], gen, tagsFail = false, genStatus = 200, genThrow = null } = {}) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    if (url.endsWith('/api/tags')) { if (tagsFail) throw new Error('ECONNREFUSED'); return resp({ models }); }
    if (genThrow) throw genThrow;
    return resp({ response: gen }, genStatus);
  };
  return { fetchImpl, calls };
}

(async () => {
  // ---------------- searchMulti
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-smart-'));
  fs.mkdirSync(path.join(root, 'src', 'auth'), { recursive: true });
  fs.mkdirSync(path.join(root, 'node_modules', 'x'), { recursive: true });
  fs.writeFileSync(path.join(root, 'src', 'auth', 'login.ts'), 'export function login(user) {\n  // check user password\n  return auth(user);\n}\n');
  fs.writeFileSync(path.join(root, 'src', 'other.ts'), 'const user = 1;\n');
  fs.writeFileSync(path.join(root, 'notes.txt'), 'nothing here\n');
  fs.writeFileSync(path.join(root, '.env'), 'PASSWORD=hunter2\n');
  fs.writeFileSync(path.join(root, 'node_modules', 'x', 'i.js'), 'login user\n');
  fs.writeFileSync(path.join(root, 'blob.png'), 'login\0user');

  const r = await search.searchMulti(root, { terms: ['login', 'user', 'password'] });
  ok(r.terms.join() === 'login,user,password', 'terimler sırayla döner');
  const l1 = r.results.find((h) => h.rel === 'src/auth/login.ts' && h.line === 1);
  ok(l1 && l1.t.join() === '0,1', 'satır hangi terimleri içerdiğini taşır (t)', JSON.stringify(l1));
  const l2 = r.results.find((h) => h.rel === 'src/auth/login.ts' && h.line === 2);
  ok(l2 && l2.t.join() === '1,2', 'ikinci satır: user + password', JSON.stringify(l2));
  ok(r.results.some((h) => h.rel === 'src/other.ts' && h.t.join() === '1'), 'başka dosyada tek terim');
  ok(!r.results.some((h) => /node_modules|\.env|blob\.png/.test(h.rel)), 'node_modules, .env ve ikili dosya taranmaz');
  ok(!r.results.some((h) => h.text.includes('hunter2')), 'gizli değer sonuçta yok');
  const rn = await search.searchMulti(root, { terms: ['auth'] });
  ok(rn.names.some((n) => n.rel === 'src/auth/login.ts' && n.t.join() === '0'), 'dosya adı/yol eşleşmesi names içinde döner', JSON.stringify(rn.names));
  const rc = await search.searchMulti(root, { terms: ['LOGIN'], caseSensitive: true });
  ok(rc.results.length === 0, 'büyük/küçük harf duyarlı modda LOGIN bulunmaz');
  const ri = await search.searchMulti(root, { terms: ['LOGIN'] });
  ok(ri.results.length > 0, 'duyarsız modda bulunur');
  ok((await search.searchMulti(root, { terms: [] })).results.length === 0 && (await search.searchMulti(root, { terms: 'x' })).results.length === 0, 'boş / geçersiz terim listesi boş sonuç');
  ok(search.cleanTerms(['ab', 'AB', 'a', 'x'.repeat(61), 5, ' cd ', 'ab']).join() === 'ab,cd', 'cleanTerms: kısa/uzun/tekrar/sayı elenir');
  ok(search.cleanTerms(Array.from({ length: 20 }, (_, i) => 'term' + i)).length === 8, 'en çok 8 terim');
  const special = await search.searchMulti(root, { terms: ['(user', 'a.b*'] });
  ok(!special.error && Array.isArray(special.results), 'regex özel karakterleri düz metin sayılır, hata vermez');
  const ac = new AbortController();
  ac.abort();
  const cancelled = await search.searchMulti(root, { terms: ['user'], signal: ac.signal });
  ok(cancelled.cancelled === true, 'iptal edilmiş istek cancelled döner');
  // sınır: tek dosya 120 isabetle sınırlı
  fs.writeFileSync(path.join(root, 'many.txt'), 'needle\n'.repeat(500));
  const many = await search.searchMulti(root, { terms: ['needle'] });
  ok(many.results.filter((h) => h.rel === 'many.txt').length === 120, 'tek dosyadan en çok 120 isabet');
  fs.rmSync(root, { recursive: true, force: true });

  // ---------------- parseTerms
  ok(ai.parseTerms('{"terms":["login","userAuth","sign_in"]}').join() === 'login,userAuth,sign_in', 'JSON terimler ayrıştırılır');
  ok(ai.parseTerms('Here you go:\n```json\n{"terms":["a1","validate"]}\n```').join() === 'a1,validate', 'kod çiti/ön yazı olsa da JSON bulunur');
  ok(ai.parseTerms('["login","auth"]').join() === 'login,auth', 'çıplak dizi kabul edilir');
  ok(ai.parseTerms('login, auth\n- session\n1. token').join() === 'login,auth,session,token', 'düz liste ayrıştırılır', ai.parseTerms('login, auth\n- session\n1. token').join());
  ok(ai.parseTerms('{"terms":["ok","Ok","OK"]}').length === 1, 'büyük/küçük harf duyarsız tekrar elenir');
  ok(ai.parseTerms('{"terms":["x","a;rm -rf","$(whoami)","fine_term","<script>","ok/path.ts"]}').join() === 'fine_term,ok/path.ts', 'tehlikeli/şüpheli terimler elenir', ai.parseTerms('{"terms":["x","a;rm -rf","$(whoami)","fine_term","<script>","ok/path.ts"]}').join());
  ok(ai.parseTerms('{"terms":[1,null,{"a":1},"valid"]}').join() === 'valid', 'dize olmayanlar elenir');
  ok(ai.parseTerms('{"terms":' + JSON.stringify(Array.from({ length: 30 }, (_, i) => 'term' + i)) + '}').length === 8, 'en çok 8 terim');
  ok(ai.parseTerms('').length === 0 && ai.parseTerms(null).length === 0 && ai.parseTerms('{bozuk').length >= 0, 'boş/bozuk girdi çökertmez');
  ok(ai.parseTerms('{"terms":["' + 'a'.repeat(80) + '"]}').length === 0, 'çok uzun terim elenir');

  // ---------------- expandQuery
  const BASE = 'http://127.0.0.1:11434';
  let f = fakeOllama({ gen: '{"terms":["login","auth","session"]}' });
  let r1 = await ai.expandQuery({ base: BASE, query: 'kullanıcı girişi nerede yapılıyor', fetchImpl: f.fetchImpl });
  ok(r1.success && r1.terms.join() === 'login,auth,session' && r1.model === 'qwen2.5-coder:7b', 'başarı: terimler + otomatik model', JSON.stringify(r1));
  const genCall = f.calls.find((c) => c.url.endsWith('/api/generate'));
  const body = JSON.parse(genCall.init.body);
  ok(body.prompt.includes('kullanıcı girişi nerede yapılıyor') && body.stream === false && body.format === 'json', 'istem sorguyu içerir, akışsız JSON');
  ok(f.calls.every((c) => c.url.startsWith(BASE)), 'yalnız verilen (yerel) taban adrese istek gider');
  ok(!/[A-Za-z]:[\\/]|node_modules|\.ts\b/.test(body.prompt.replace(/Question:.*$/s, '')), 'istem şablonunda dosya yolu/kod yok');
  const scrubbed = await ai.expandQuery({ base: BASE, query: 'where is sk-ABCDEF123456 used', scrub: (s) => s.replace(/sk-\w+/g, '[gizli]'), fetchImpl: (f = fakeOllama({ gen: '{"terms":["token"]}' })).fetchImpl });
  const sb = JSON.parse(f.calls.find((c) => c.url.endsWith('/api/generate')).init.body).prompt;
  ok(scrubbed.success && !sb.includes('sk-ABCDEF123456') && sb.includes('[gizli]'), 'sorgudaki gizli değer temizlenip öyle gönderilir');
  ok((await ai.expandQuery({ base: BASE, query: 'ab', fetchImpl: fakeOllama({}).fetchImpl })).error === 'invalid', 'çok kısa sorgu: invalid');
  ok((await ai.expandQuery({ base: BASE, query: 'x'.repeat(301), fetchImpl: fakeOllama({}).fetchImpl })).error === 'invalid', 'çok uzun sorgu: invalid');
  ok((await ai.expandQuery({ base: BASE, query: 'find login code', fetchImpl: fakeOllama({ tagsFail: true }).fetchImpl })).error === 'ollama-down', 'Ollama kapalı: ollama-down');
  ok((await ai.expandQuery({ base: BASE, query: 'find login code', fetchImpl: fakeOllama({ models: [] }).fetchImpl })).error === 'no-model', 'model yok: no-model');
  ok((await ai.expandQuery({ base: BASE, query: 'find login code', fetchImpl: fakeOllama({ models: [{ name: 'nomic-embed-text' }] }).fetchImpl })).error === 'no-model', 'yalnız gömme modeli varsa: no-model');
  ok((await ai.expandQuery({ base: BASE, query: 'find login code', fetchImpl: fakeOllama({ gen: 'x', genStatus: 404 }).fetchImpl })).error === 'no-model', 'üretim 404: no-model');
  ok((await ai.expandQuery({ base: BASE, query: 'find login code', fetchImpl: fakeOllama({ gen: 'x', genStatus: 500 }).fetchImpl })).error === 'http-500', 'HTTP hatası: http-500');
  ok((await ai.expandQuery({ base: BASE, query: 'find login code', fetchImpl: fakeOllama({ gen: '   ' }).fetchImpl })).error === 'empty', 'boş yanıt: empty');
  const te = Object.assign(new Error('t'), { name: 'TimeoutError' });
  ok((await ai.expandQuery({ base: BASE, query: 'find login code', fetchImpl: fakeOllama({ genThrow: te }).fetchImpl })).error === 'timeout', 'zaman aşımı: timeout');
  const ctl = new AbortController();
  ctl.abort();
  ok((await ai.expandQuery({ base: BASE, query: 'find login code', signal: ctl.signal, fetchImpl: fakeOllama({ genThrow: new Error('aborted') }).fetchImpl })).error === 'aborted', 'iptal: aborted');
  const named = fakeOllama({ gen: '{"terms":["zed"]}' });
  const nr = await ai.expandQuery({ base: BASE, query: 'find login code', model: 'llama3.2:3b', fetchImpl: named.fetchImpl });
  ok(nr.model === 'llama3.2:3b' && !named.calls.some((c) => c.url.endsWith('/api/tags')), 'açık model verilirse /api/tags çağrılmaz');
  const bad = fakeOllama({ gen: '{"terms":["zed"]}' });
  await ai.expandQuery({ base: BASE, query: 'find login code', model: 'bad model; rm', fetchImpl: bad.fetchImpl });
  ok(bad.calls.some((c) => c.url.endsWith('/api/tags')), 'geçersiz model adı yok sayılır (otomatik seçim)');

  // ---------------- IPC statik denetim: yalnız-yerel kuralı
  const src = fs.readFileSync(path.join(root0, 'electron/ai/ai.cjs'), 'utf8');
  const h = /ipcMain\.handle\('ai:searchExpand'[\s\S]*?\n  \}\);/.exec(src);
  ok(h && /isLoopback\(base\)/.test(h[0]) && /not-local/.test(h[0]) && /scrub:\s*scrubSecrets/.test(h[0]), 'ai:searchExpand: loopback denetimi ve scrub var');
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm AI arama testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
