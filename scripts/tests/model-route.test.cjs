// Model yönlendirme (G29): açıklama/özet için ayrı model ayarı; yalnız kurulu ve güvenli adlı model kullanılır, aksi halde otomatik seçim.
// Çalıştırma: node scripts/tests/model-route.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const ai = require(path.join(root, 'electron/ai/ai.cjs'));
(async () => {
  const models = [{ name: 'qwen2.5-coder:7b' }, { name: 'qwen2.5-coder:1.5b' }, { name: 'llama3:latest' }];
  const P = ai.preferredModel;
  ok(P('qwen2.5-coder:1.5b', models) === 'qwen2.5-coder:1.5b', 'kurulu model seçilir');
  ok(P('llama3', models) === 'llama3:latest', ':latest eki tamamlanır');
  ok(P('yok:7b', models) === '' && P('', models) === '' && P(undefined, models) === '' && P('x', null) === '', 'kurulu değil / boş / geçersiz → otomatik');
  ok(P('a b;rm -rf', [{ name: 'a b;rm -rf' }]) === '' && P('x'.repeat(61), [{ name: 'x'.repeat(61) }]) === '' && P({}, models) === '', 'güvensiz ad ya da tür reddedilir');
  const seen = [];
  const mkFetch = (installed) => async (url, init) => {
    if (/\/api\/tags$/.test(url)) return { ok: true, json: async () => ({ models: installed }) };
    seen.push(JSON.parse(init.body).model);
    return { ok: true, json: async () => ({ choices: [{ message: { content: 'tamam' } }] }) };
  };
  const base = { system: 's', messages: [{ role: 'user', content: 'x' }], maxTokens: 50 };
  const a = await ai.sampleOnce({ ...base, fetchImpl: mkFetch(models), preferModel: 'qwen2.5-coder:1.5b' });
  ok(a.model === 'qwen2.5-coder:1.5b' && seen[0] === 'qwen2.5-coder:1.5b', 'sampleOnce tercih edilen modeli kullanır', JSON.stringify(a));
  const b = await ai.sampleOnce({ ...base, fetchImpl: mkFetch(models), preferModel: 'silinmis:1b' });
  ok(b.model && b.model !== 'silinmis:1b', 'kurulu olmayan tercih otomatik seçime düşer (hata vermez)', b.model);
  const c = await ai.sampleOnce({ ...base, fetchImpl: mkFetch(models) });
  ok(!!c.model, 'tercih yoksa eskisi gibi otomatik');
  const d = await ai.sampleOnce({ ...base, fetchImpl: mkFetch([]), preferModel: 'qwen2.5-coder:1.5b' }).then(() => 'ok', (e) => String(e.message));
  ok(/yerel model yok/.test(d), 'hiç model yoksa net hata (no-model eşlemesi)', d);
  const dbg = rd('src/services/debugAi.ts');
  ok(/aiExplainModel/.test(dbg) && /\.\.\.\(model \? \{ model \} : \{\}\)/.test(dbg), 'istemci ayarı açıklama isteğine ekler');
  ok(/preferModel: r\.model/.test(rd('electron/ai/ai.cjs')), 'ai:explain tercihi iletir');
  const sch = JSON.parse(rd('src/services/settingsSchema.json')).settings.find((s) => s.id === 'aiExplainModel');
  ok(sch && sch.default === '' && sch.maxLength === 60 && sch.type === 'text', 'ayar şemada: metin, varsayılan boş (otomatik), ≤60');
  console.log(fails ? `\n${fails} test başarısız` : '\nmodel-route testleri geçti');
})();
