// Commit bölme önerisi (G58): bağlam (yalnız yollar, gizli dosya dışı, sınır), yanıt ayrıştırma (uydurma yol, tekrar, dağıtılmayan), istem, panel/Git paneli bağlantısı.
// Çalıştırma: node scripts/tests/commit-split.test.cjs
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
    const C = await vite.ssrLoadModule('/src/services/commitSplit.ts');
    const files = [{ path: 'src/a.ts', st: 'M' }, { path: 'src/a.test.ts', st: 'A' }, { path: 'docs/x.md', st: 'M' }, { path: '.env', st: 'M' }, { path: 'keys/id_rsa', st: 'A' }, { path: 'bad\nname.ts', st: 'M' }];
    const c = C.buildSplitContext(files);
    ok(c.sent.join() === 'src/a.ts,src/a.test.ts,docs/x.md' && c.skipped === 3, 'gizli dosya ve satır sonu içeren yol listeye girmez, sayılır', c.sent.join());
    ok(c.text === 'M src/a.ts\nA src/a.test.ts\nM docs/x.md' && !/\.env|id_rsa/.test(c.text), 'bağlam yalnız durum harfi + yol (içerik yok)');
    const many = Array.from({ length: 80 }, (_, i) => ({ path: `f${i}.ts`, st: 'M' }));
    const cm = C.buildSplitContext(many);
    ok(cm.sent.length === C.SPLIT_MAX_FILES && cm.skipped === 20, 'en çok 60 dosya', String(cm.sent.length));
    ok(C.buildSplitContext([{ path: 'x'.repeat(300), st: 'M' }]).text.length <= 2 + 160, 'uzun yol kırpılır');
    const sent = ['src/a.ts', 'src/a.test.ts', 'docs/x.md', 'pkg.json'];
    const out = ['GROUP: feat: add a', '- src/a.ts', '- `src/a.test.ts`', '- uydurma.ts', 'GROUP: docs: update', '- docs/x.md', '- src/a.ts', '- M pkg.json'].join('\n');
    const p = C.parseSplit(out, sent, 'chore: other');
    ok(p.groups.length === 2 && p.groups[0].title === 'feat: add a' && p.groups[0].files.join() === 'src/a.ts,src/a.test.ts', 'gruplar ve backtick temizliği', JSON.stringify(p.groups));
    ok(p.groups[1].files.join() === 'docs/x.md,pkg.json', 'durum harfi önekli yol tanınır; tekrar eden yol ikinci gruba girmez', JSON.stringify(p.groups[1]));
    ok(p.dropped === 2, 'uydurma ve yinelenen yol sayılır', String(p.dropped));
    const q = C.parseSplit('GROUP: feat: x\n- src/a.ts', sent, 'chore: other');
    ok(q.groups.length === 2 && q.groups[1].title === 'chore: other' && q.groups[1].files.join() === 'src/a.test.ts,docs/x.md,pkg.json', 'dağıtılmayan dosyalar "Diğer" grubuna düşer');
    ok(C.parseSplit('alakasız', sent).groups.length === 0 && C.parseSplit('GROUP: boş', sent).groups.length === 0, 'biçimsiz ya da dosyasız grup yok');
    const six = Array.from({ length: 9 }, (_, i) => `GROUP: g${i}\n- f${i}.ts`).join('\n');
    ok(C.parseSplit(six, Array.from({ length: 9 }, (_, i) => `f${i}.ts`)).groups.length <= C.SPLIT_MAX_GROUPS + 1, 'en çok 6 grup (+ diğer)');
  } finally { await vite.close(); }
  const prompts = require(path.join(root, 'electron/ai/ai-prompts.cjs'));
  ok(Object.prototype.hasOwnProperty.call(prompts.CODE_ASK, 'commit-split'), "ai:explain 'commit-split' türünü kabul eder");
  const sp = prompts.buildExplainPrompt('commit-split', 'tr');
  ok(/GROUP: </.test(sp) && /Do not invent paths/.test(sp) && /at most once/.test(sp), 'istem: sabit biçim, yol uydurma yasağı');
  const gp = rd('src/components/GitPanel.tsx');
  ok(/stageSplitGroup/.test(gp) && /api\.gitUnstage\(repo, outside\)/.test(gp) && /confirm\(t\('csConfirm'\)/.test(gp) && /setMessage\(g\.title\)/.test(gp), 'sahneleme: dışarıdakiler onayla çıkarılır, grup sahnelenir, başlık taslağa yazılır');
  ok(!/gitDiscard|gitCommit\(|writeFile/.test(rd('src/components/CommitSplitPanel.tsx')) && !/gitDiscard|gitCommit\(/.test(gp.slice(gp.indexOf('stageSplitGroup'), gp.indexOf('const doAiMessage'))), 'öneri akışı commit etmez, değişiklik atmaz, dosya yazmaz');
  const txt = rd('src/i18n/uiTextDev.ts');
  const keys = ['csRun', 'csBusy', 'csFew', 'csFailed', 'csStage', 'csConfirm', 'csStaged', 'csDropped', 'csSkipped', 'csRest', 'csNote'];
  ok(keys.every((k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\ncommit-split testleri geçti');
})();
