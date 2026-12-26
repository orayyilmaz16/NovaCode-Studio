// Çakışma çözümü önerisi (G55): bağlam (gizli dosya/sır koruması), model yanıtı ayrıştırma, istem, bileşen bağlantısı, 8 dil.
// Çalıştırma: node scripts/tests/conflict-ai.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const C = await vite.ssrLoadModule('/src/services/conflictAi.ts');
    const tok = 'gh' + 'p_' + 'a'.repeat(36);
    const blk = (o = {}) => ({ line: 5, labelOurs: 'HEAD', labelTheirs: 'feature', ours: ['const a = 1;'], theirs: ['const a = 2;'], base: null, before: ['// önce'], after: [], ...o });
    const ctx = C.buildConflictContext('src/x.ts', blk());
    ok(/### OURS \(HEAD\)\nconst a = 1;/.test(ctx) && /### THEIRS \(feature\)\nconst a = 2;/.test(ctx) && ctx.includes('File: x.ts') && !ctx.includes('src/'), 'bağlam: iki taraf, etiketler, yalnız dosya adı');
    ok(C.buildConflictContext('.env', blk()) === null && C.buildConflictContext('cfg/id_rsa', blk()) === null && C.buildConflictContext('', blk()) === null, 'gizli dosya ve boş yol: bağlam yok');
    ok(C.buildConflictContext('a.ts', blk({ ours: [], theirs: [] })) === null, 'iki taraf da boşsa sorulmaz');
    const leak = C.buildConflictContext('a.ts', blk({ ours: [`const t = "${tok}";`] }));
    ok(!leak.includes(tok), 'bağlamdaki sır maskelenir');
    ok(C.buildConflictContext('a.ts', blk({ ours: ['x'.repeat(9000)], theirs: ['y'.repeat(9000)] })).length <= C.CONFLICT_CTX_MAX, 'bağlam boyutu sınırlı');
    const good = C.parseSuggestion('OURS: Değeri 1 yapar.\nTHEIRS: Değeri 2 yapar.\nCHOICE: theirs\nWHY: Daha yeni.');
    ok(good && good.pick === 'theirs' && good.ours === 'Değeri 1 yapar.' && good.why === 'Daha yeni.', 'tam yanıt ayrıştırılır');
    ok(C.parseSuggestion('- OURS: a\n- THEIRS: b\n- CHOICE: `BOTH`.\n- WHY: c').pick === 'both', 'madde işareti, backtick ve büyük harf toleransı');
    ok(C.parseSuggestion('OURS: a\nTHEIRS: b\nCHOICE: merge them\nWHY: c').pick === null && C.parseSuggestion('OURS: a\nTHEIRS: b\nCHOICE: base\nWHY: c').pick === null, 'geçersiz seçim (kendi birleştirme, base) önerilmez → pick null');
    ok(C.parseSuggestion('alakasız metin') === null && C.parseSuggestion('') === null, 'biçimsiz yanıt reddedilir');
    ok(C.parseSuggestion('OURS: ' + 'k'.repeat(500) + '\nTHEIRS: b\nCHOICE: ours').ours.length === 300, 'özet uzunluğu sınırlı');
  } finally { await vite.close(); }
  const prompts = require(path.join(root, 'electron/ai/ai-prompts.cjs'));
  ok(Object.prototype.hasOwnProperty.call(prompts.CODE_ASK, 'conflict'), "ai:explain 'conflict' türünü kabul eder");
  const sp = prompts.buildExplainPrompt('conflict', 'en');
  ok(/CHOICE: <ours or theirs or both>/.test(sp) && /Do not invent code/.test(sp) && /English/.test(sp), 'istem: sabit biçim, kod uydurma yasağı, dil');
  const cmp = rd('src/components/ConflictAiHint.tsx');
  ok(/onPick\(/.test(cmp) && !/writeFile|resolve\(/.test(cmp) && /gcfAiNote/.test(cmp), 'bileşen yalnız seçim doldurur, dosyaya yazmaz; uyarı notu var');
  const rs = rd('src/components/ConflictResolver.tsx');
  ok(/<ConflictAiHint file=\{read\.path \?\? ''\} block=\{b\}/.test(rs) && /setOne\(cur, i, p\)/.test(rs) && /electronAPI\?\.ai\?\.explain/.test(rs), 'çözücüde blok başına, yalnız yapay zekâ varken; seçim durumunu doldurur');
  const txt = rd('src/i18n/uiTextGitConflict.ts');
  const keys = ['gcfAiAsk', 'gcfAiBusy', 'gcfAiOurs', 'gcfAiTheirs', 'gcfAiPick', 'gcfAiApply', 'gcfAiNoPick', 'gcfAiSecret', 'gcfAiNote', 'gcfAiFailed'];
  ok(keys.every((k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nconflict-ai testleri geçti');
})();
