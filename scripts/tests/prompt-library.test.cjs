// Kayıtlı istem şablonları (src/services/promptLibrary.ts): ad üretme, doğrulama, içe/dışa aktarma, değişken doldurma, arayüz bağı.
// Çalıştırma: node scripts/tests/prompt-library.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const P = await vite.ssrLoadModule('/src/services/promptLibrary.ts');
    ok(P.slugName('Kod İncele!') === 'kod-incele' && P.slugName('  Şifre Çöz  ') === 'sifre-coz' && P.slugName('a_b  c') === 'a-b-c', 'slugName: Türkçe harf, boşluk, noktalama');
    ok(P.slugName('') === '' && P.slugName('!!!') === '' && P.slugName('x'.repeat(100)).length <= P.MAX_NAME, 'slugName: boş/geçersiz boş döner, uzunluk sınırlı');
    ok(/^[\w-]*$/.test(P.slugName('ÇŞĞÜÖİ ../x\\y')), 'slugName: yalnız [\\w-] (sohbet girişindeki /komut söz dizimi)');
    let n = 0;
    const id = () => `id${++n}`;
    let r = P.upsertPrompt([], { name: 'Kod İncele', text: ' Şunu incele: {{selection}} ' }, 1, id);
    ok(r.ok && r.item.name === 'kod-incele' && r.item.text === 'Şunu incele: {{selection}}' && r.list.length === 1, 'upsert: ekler, adı slug yapar, metni kırpar');
    const first = r.list;
    ok(P.upsertPrompt(first, { name: 'kod incele', text: 'x' }, 2, id).error === 'dup', 'upsert: aynı ad reddedilir');
    r = P.upsertPrompt(first, { id: r.item.id, name: 'kod-incele', text: 'yeni' }, 3, id);
    ok(r.ok && r.list.length === 1 && r.list[0].text === 'yeni' && r.list[0].updatedAt === 3, 'upsert: kendi adıyla güncelleme dup sayılmaz');
    ok(P.upsertPrompt([], { name: '', text: 'x' }, 1, id).error === 'name' && P.upsertPrompt([], { name: 'a', text: '  ' }, 1, id).error === 'text', 'upsert: boş ad/metin reddedilir');
    ok(['new', 'ask', 'agent', 'test'].every((x) => P.upsertPrompt([], { name: x, text: 'x' }, 1, id).error === 'reserved'), 'upsert: yerleşik komut adları ayrılmış');
    const full = Array.from({ length: P.MAX_PROMPTS }, (_, i) => ({ id: `f${i}`, name: `p${i}`, text: 't', updatedAt: 0 }));
    ok(P.upsertPrompt(full, { name: 'yeni', text: 'x' }, 1, id).error === 'limit' && P.upsertPrompt(full, { id: 'f0', name: 'p0', text: 'y' }, 1, id).ok, 'upsert: üst sınır yeni eklemeyi durdurur, güncellemeyi değil');
    ok(P.upsertPrompt([], { name: 'a', text: 'x'.repeat(P.MAX_TEXT + 500) }, 1, id).item.text.length === P.MAX_TEXT, 'upsert: metin uzunluğu sınırlı');
    ok(P.removePrompt(full, 'f0').length === full.length - 1, 'removePrompt');

    // Depodan/dosyadan gelen bozuk veri
    const bad = P.normalizePrompts([null, 5, { name: 1, text: 'x' }, { name: 'ok', text: 'a' }, { name: 'OK', text: 'dup' }, { name: 'new', text: 'rez' }, { name: '', text: 'x' }, { name: 'b', text: '' }, { name: 'c', text: 'z', id: '../../x' }]);
    ok(bad.length === 2 && bad[0].name === 'ok' && bad[1].name === 'c' && /^[\w-]+$/.test(bad[1].id), 'normalizePrompts: bozuk/yinelenen/ayrılmış atılır, kimlik güvenli', JSON.stringify(bad));
    ok(P.normalizePrompts('x').length === 0 && P.normalizePrompts({}).length === 0, 'normalizePrompts: dizi değilse boş');

    // Dışa/içe aktarma
    const json = P.exportPrompts(first);
    const parsed = JSON.parse(json);
    ok(parsed.kind === 'prompts' && parsed.prompts.length === 1 && Object.keys(parsed.prompts[0]).sort().join() === 'name,text', 'export: yalnız ad ve metin yazılır');
    const imp = P.importPrompts(json, [{ id: 'z', name: 'baska', text: 'b', updatedAt: 0 }], 9, id);
    ok(imp && imp.added === 1 && imp.skipped === 0 && imp.list.length === 2, 'import: yeni ad eklenir');
    const imp2 = P.importPrompts(json, first, 9, id);
    ok(imp2 && imp2.added === 0 && imp2.skipped === 1 && imp2.list.length === 1, 'import: aynı ad atlanır');
    ok(P.importPrompts('bozuk{', [], 1, id) === null && P.importPrompts('{"a":1}', [], 1, id) === null && P.importPrompts('"x"', [], 1, id) === null, 'import: geçersiz dosya null');
    ok(P.importPrompts(JSON.stringify([{ name: 'a', text: 'b' }]), [], 1, id).added === 1, 'import: çıplak dizi de kabul edilir');
    const many = JSON.stringify({ prompts: Array.from({ length: 80 }, (_, i) => ({ name: `n${i}`, text: 't' })) });
    ok(P.importPrompts(many, [], 1, id).list.length === P.MAX_PROMPTS, 'import: üst sınır aşılmaz');

    // Değişkenler
    const ctx = { args: 'ARG', selection: 'SEL', file: 'a.ts' };
    ok(P.expandTemplate('x {{args}} y {{selection}} z {{file}}', ctx) === 'x ARG y SEL z a.ts', 'expand: üç değişken');
    ok(P.expandTemplate('sadece metin', ctx) === 'sadece metin\n\nARG' && P.expandTemplate('sadece metin', { ...ctx, args: ' ' }) === 'sadece metin', 'expand: {{args}} yoksa argüman sona eklenir, boşsa eklenmez');
    ok(P.expandTemplate('{{args}}', { ...ctx, args: '{{selection}}' }) === '{{selection}}', 'expand: doldurulan metindeki {{...}} yeniden yorumlanmaz (tek geçiş)');
    ok(P.expandTemplate('{{file}}', { ...ctx, args: '', file: "$& $1 $'" }) === "$& $1 $'", 'expand: $ desenleri yorumlanmaz');
    ok(P.expandTemplate('{{selection}} {{selection}}', { ...ctx, args: '' }) === 'SEL SEL', 'expand: tekrar eden değişken');

    // Arayüz bağı
    const ai = rd('src/components/AIAssistant.tsx');
    ok(/expandTemplate\(c\.template/.test(ai) && /isSecretFileName\(activeFile\)/.test(ai), 'AIAssistant: şablon doldurulur; gizli dosyada seçim/dosya adı modele gitmez');
    ok(/allCustom\.find\(/.test(ai) && /useComposerItems\(\{ custom: allCustom/.test(ai) && /<PromptLibrary /.test(ai), 'AIAssistant: kayıtlı şablonlar komutlarla birleşir, düğme panelde');
    ok(/taken\.has\(p\.name\)/.test(ai), 'çalışma klasöründeki komut aynı adlı kayıtlı şablondan önceliklidir');
    const lib = rd('src/components/PromptLibrary.tsx');
    ok(!/fetch\(|XMLHttpRequest|electronAPI/.test(lib) && !/fetch\(|XMLHttpRequest/.test(rd('src/services/promptLibrary.ts')), 'KVKK: şablon kitaplığı ağa/ana sürece hiçbir şey göndermez');
    ok(/localStorage/.test(rd('src/services/promptLibrary.ts')) && /nova\.ai\.prompts\.v1/.test(rd('src/services/promptLibrary.ts')), 'şablonlar yalnız localStorage');
    ok(/uiTextAiTools/.test(rd('src/i18n/uiText.ts')) && /uiTextAiTools/.test(rd('scripts/tests/i18n.test.cjs')), 'sözlük TextKey birleşiminde ve i18n testinde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} hata` : '\nprompt-library testleri geçti');
})();
