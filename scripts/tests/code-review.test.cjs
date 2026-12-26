// Kod inceleme modu (G37): fark numaralandırma, model çıktısı doğrulama (uydurma yorum atılır), istem, panel bağlantısı, 8 dil.
// Çalıştırma: node scripts/tests/code-review.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const DIFF = [
  'diff --git a/src/a.ts b/src/a.ts', 'index 111..222 100644', '--- a/src/a.ts', '+++ b/src/a.ts',
  '@@ -10,3 +10,4 @@ fn', ' ctx1', '-old', '+const x = eval(input);', '+let y = 2;', ' ctx2',
  'diff --git a/new.py b/new.py', 'new file mode 100644', '--- /dev/null', '+++ b/new.py', '@@ -0,0 +1,2 @@', '+import os', '+print(os.environ)',
  'diff --git a/gone.txt b/gone.txt', 'deleted file mode 100644', '--- a/gone.txt', '+++ /dev/null', '@@ -1,1 +0,0 @@', '-bye',
].join('\n');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const R = await vite.ssrLoadModule('/src/services/codeReview.ts');
    const a = R.annotateDiff(DIFF);
    ok(a.text.includes('### src/a.ts') && a.text.includes('+L11| const x = eval(input);') && a.text.includes('+L12| let y = 2;') && a.text.includes(' L10| ctx1') && a.text.includes(' L13| ctx2'), 'eklenen satırlar yeni dosya numarasıyla işaretlenir', a.text);
    ok([...a.added.get('src/a.ts')].join() === '11,12' && [...a.added.get('new.py')].join() === '1,2' && !a.added.has('gone.txt') && a.files === 2, 'eklenen satır kümeleri; silinen dosya yok', JSON.stringify([...a.added]));
    ok(!a.text.includes('index 111') && !a.text.includes('new file') && a.text.includes('-  | old'), 'başlık gürültüsü atılır, silinen kısa görünür');
    const big = R.annotateDiff('diff --git a/x b/x\n+++ b/x\n@@ -0,0 +1,300 @@\n' + Array.from({ length: 300 }, (_, i) => '+' + 'z'.repeat(100) + i).join('\n'), 2000);
    ok(big.cut && big.text.length <= 2000, 'uzun fark kesilir ve işaretlenir');
    const out = ['src/a.ts:11 | security | eval kullanıcı girdisini çalıştırır', '- `new.py:2` | bug | tüm ortam yazdırılıyor', 'src/a.ts:99 | bug | olmayan satır', 'baska.ts:1 | bug | olmayan dosya', 'src/a.ts:12 | alakasiz | etiket yok', 'src/a.ts:11 | style | yinelenen', 'serbest metin', 'src/a.ts:12 | stil | ' + 'k'.repeat(500)].join('\n');
    const p = R.parseReview(out, a.added);
    ok(p.items.length === 3 && p.items[0].tag === 'security' && p.items[1].file === 'new.py' && p.items[1].tag === 'bug' && p.items[2].tag === 'style', 'doğrulanmış yorumlar: eşanlamlı etiket, madde işareti/backtick temizliği', JSON.stringify(p.items.map((i) => [i.file, i.line, i.tag])));
    ok(p.dropped === 3, 'uydurma satır/dosya ve bilinmeyen etiket atılır ve sayılır', String(p.dropped));
    ok(p.items[2].comment.length === 300 && R.parseReview('none', a.added).items.length === 0 && R.parseReview('Yok', a.added).dropped === 0, 'yorum 300 ile sınırlı; none/yok boş sonuç');
    ok(R.parseReview(Array.from({ length: 12 }, (_, i) => `src/a.ts:${11 + (i % 2)} | bug | c${i}`).join('\n'), a.added).items.length === 2, 'aynı satır tekrarı atılır');
    const fp = R.fixPrompt(p.items[0]);
    ok(/src\/a\.ts:11 \[security\]/.test(fp) && /yalnız bu sorun/.test(fp), 'düzeltme istemi dar kapsamlı');
  } finally { await vite.close(); }
  const prompts = require(path.join(root, 'electron/ai/ai-prompts.cjs'));
  ok(Object.prototype.hasOwnProperty.call(prompts.CODE_ASK, 'code-review'), "ai:explain 'code-review' türünü kabul eder (CODE_ASK)");
  const sp = prompts.buildExplainPrompt('code-review', 'en');
  ok(/path:LINE/.test(sp) && /\+L<number>/.test(sp) && /none/.test(sp) && /English/.test(sp), 'istem biçim, satır işareti ve none yolunu söyler');
  ok(/'code-review'/.test(rd('src/services/debugAi.ts')) && /'code-review'/.test(rd('src/types.ts')), 'istemci türleri');
  const gp = rd('src/components/GitPanel.tsx');
  ok(/<CodeReviewPanel root=\{repo\}/.test(gp) && /aiAvailable && repo/.test(gp), 'Git panelinde yalnız yapay zekâ varken ve değişiklik varken görünür');
  const cp = rd('src/components/CodeReviewPanel.tsx');
  ok(/askAssistant\(fixPrompt\(i\), 'agent'\)/.test(cp) && /goToLine/.test(cp), 'düzeltmeye çevir ajanı başlatır; satıra git');
  const txt = rd('src/i18n/uiTextDev.ts');
  const keys = ['crRun', 'crBusy', 'crNoDiff', 'crClean', 'crNoModel', 'crFailed', 'crDropped', 'crCut', 'crFix', 'crGo', 'crTagBug', 'crTagStyle', 'crTagSecurity', 'crNote'];
  ok(keys.every((k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\ncode-review testleri geçti');
})();
// ---- G28: ajanın dokunduğu dosyalarla sınırlı inceleme ----
(async () => {
  const fs2 = require('fs'); const path2 = require('path');
  const { createServer } = await import('vite');
  const root2 = path2.join(__dirname, '..', '..');
  const vite = await createServer({ root: root2, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    globalThis.window = { setTimeout, clearTimeout };
    const C = await vite.ssrLoadModule('/src/services/codeReview.ts');
    const mk = (f) => `diff --git a/${f} b/${f}\n--- a/${f}\n+++ b/${f}\n@@ -1,1 +1,2 @@\n x\n+y ${f}\n`;
    const raw = mk('src/a.ts') + mk('src/b.ts') + mk('docs/c.md');
    const out = C.filterDiffByFiles(raw, 'C:\\proje', ['C:\\proje\\src\\b.ts', 'C:/proje/docs/c.md', 'D:/baska/src/a.ts']);
    const c2 = (cond, m) => { if (!cond) process.exitCode = 1; console.log(cond ? 'ok  ' : 'FAIL', m); };
    c2(/src\/b\.ts/.test(out) && /docs\/c\.md/.test(out) && !/src\/a\.ts/.test(out), 'G28: yalnız ajanın dokunduğu dosyaların blokları kalır (kök dışı yol eşleşmez)');
    c2(C.filterDiffByFiles(raw, '/p', []) === '' && C.annotateDiff(C.filterDiffByFiles(raw, '/p', [])).files === 0, 'G28: dokunulan dosya yoksa fark boş (no-diff)');
    const panel = fs2.readFileSync(path2.join(root2, 'src/components/CodeReviewPanel.tsx'), 'utf8');
    c2(/useAgentTouched\(\)/.test(panel) && /data-review-agent/.test(panel) && /run\(touched\)/.test(panel) && /crAgentNone/.test(panel), 'G28: panelde "ajanın değişikliklerini incele" düğmesi');
    const txt = fs2.readFileSync(path2.join(root2, 'src/i18n/uiTextDev.ts'), 'utf8');
    c2(['crAgentRun', 'crAgentNone'].every((k) => { const i = txt.indexOf(`  ${k}: {`); const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return i > 0 && ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); }), 'G28: metinler 8 dilde');
  } finally { await vite.close(); }
})();
