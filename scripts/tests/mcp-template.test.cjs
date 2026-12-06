// MCP kaynak şablonu (RFC 6570 sade alt küme) ve yerel görsel model seçimi testleri.
// Çalıştırma: node scripts/tests/mcp-template.test.cjs
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const T = await vite.ssrLoadModule('/src/services/mcpTemplate.ts');
    ok(JSON.stringify(T.templateVars('mock://dosya/{ad}/{+yol}{?a,b}{#frag}')) === '["ad","yol","a","b","frag"]', 'şablon değişkenleri sırayla çıkarılır');
    ok(JSON.stringify(T.templateVars('x://{a}/{a}')) === '["a"]', 'tekrarlayan değişken tek sayılır');
    ok(JSON.stringify(T.templateVars('x://sabit')) === '[]', 'değişkensiz şablon');
    ok(JSON.stringify(T.templateVars('x://{list*}/{n:3}')) === '["list","n"]', 'explode (*) ve uzunluk (:n) işleçleri ad dışında bırakılır');
    ok(T.expandTemplate('mock://dosya/{ad}', { ad: 'a b/ç' }) === 'mock://dosya/a%20b%2F%C3%A7', '{var}: ayrılmış karakterler kodlanır');
    ok(T.expandTemplate('file:///{+yol}', { yol: 'a/b c' }) === 'file:///a/b%20c', '{+var}: eğik çizgi korunur');
    ok(T.expandTemplate('x://q{?a,b}', { a: '1', b: 'x y' }) === 'x://q?a=1&b=x%20y', '{?a,b}: sorgu parametreleri');
    ok(T.expandTemplate('x://q{?a,b}', { a: '1' }) === 'x://q?a=1' && T.expandTemplate('x://q{?a,b}', {}) === 'x://q', '{?…}: boş değişken yazılmaz');
    ok(T.expandTemplate('x://q?z=1{&a}', { a: '2' }) === 'x://q?z=1&a=2', '{&a}: ek parametre');
    ok(T.expandTemplate('x:/{/a,b}', { a: '1', b: '2' }) === 'x:/' + '/1/2', '{/a,b}: yol parçaları');
    ok(T.expandTemplate('x://p{#f}', { f: 'k 1' }) === 'x://p#k%201', '{#f}: parça');
    ok(T.expandTemplate('x://{a}', { a: '<script>' }) === 'x://%3Cscript%3E', 'özel karakterler kodlanır (enjeksiyon yok)');
    ok(T.expandTemplate('x://{a}', {}) === 'x://', 'eksik değişken boş kalır');

    // Yerel görsel model seçimi (MCP sampling)
    const AI = require('../../electron/ai/ai.cjs');
    const pv = AI.pickVisionModel;
    ok(pv([{ name: 'llama3.1:8b' }, { name: 'llava:13b' }]) === 'llava:13b' && pv([{ name: 'qwen2.5vl:7b' }]) === 'qwen2.5vl:7b' && pv([{ name: 'llama3.2-vision:11b' }]) === 'llama3.2-vision:11b', 'görsel model ad kalıbından seçilir');
    ok(pv([{ name: 'llama3.1:8b' }, { name: 'qwen2.5-coder:7b' }]) === null && pv([]) === null && pv(null) === null && pv([{ foo: 1 }]) === null, 'görsel model yoksa null');
    const fakeTags = (models) => async (url) => ({ ok: true, json: async () => ({ models }) });
    ok((await AI.sampleVision({ fetchImpl: fakeTags([{ name: 'llava:7b' }]) })) === true && (await AI.sampleVision({ fetchImpl: fakeTags([{ name: 'llama3.1' }]) })) === false, 'sampleVision: kurulu modellere göre');
    ok((await AI.sampleVision({ fetchImpl: async () => { throw new Error('kapalı'); } })) === false, 'sampleVision: Ollama kapalıysa false');

    // sampleOnce: görselli mesaj görsel modele ve OpenAI içerik parçalarına çevrilir
    const seen = [];
    const fetchImpl = async (url, init) => {
      if (String(url).endsWith('/api/tags')) return { ok: true, json: async () => ({ models: [{ name: 'qwen2.5-coder:7b' }, { name: 'llava:7b' }] }) };
      seen.push({ url: String(url), body: JSON.parse(init.body) });
      return { ok: true, json: async () => ({ choices: [{ message: { content: 'tamam' } }] }) };
    };
    const out = await AI.sampleOnce({ system: 's', maxTokens: 99999, fetchImpl, messages: [{ role: 'user', content: 'bak', images: [{ mimeType: 'image/png', data: 'AAAA' }] }, { role: 'user', content: 'düz' }] });
    ok(out.text === 'tamam' && out.model === 'llava:7b' && seen[0].body.model === 'llava:7b', 'sampleOnce: görselli istek görsel modelle çalışır');
    const parts = seen[0].body.messages[1].content;
    ok(Array.isArray(parts) && parts[0].type === 'text' && parts[1].image_url.url === 'data:image/png;base64,AAAA' && seen[0].body.messages[2].content === 'düz', 'sampleOnce: görsel data URI içerik parçası olur, düz mesaj değişmez');
    ok(seen[0].body.max_tokens === 2048 && /^http:\/\/(127\.0\.0\.1|localhost|\[::1\])/.test(seen[0].url), 'sampleOnce: maxTokens kırpılır, yalnız loopback adrese gider', seen[0].url);
    const noVis = await AI.sampleOnce({ fetchImpl: async (u) => (String(u).endsWith('/api/tags') ? { ok: true, json: async () => ({ models: [{ name: 'llama3.1' }] }) } : { ok: true, json: async () => ({}) }), messages: [{ role: 'user', content: '', images: [{ mimeType: 'image/png', data: 'AAAA' }] }] }).then(() => null, (e) => e);
    ok(noVis && /görsel destekli/.test(noVis.message), 'sampleOnce: görsel modeli yoksa açık hata');
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm MCP şablon/görsel testleri geçti');
})().catch((e) => { console.error(e); process.exitCode = 1; });
