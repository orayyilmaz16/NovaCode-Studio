// PR taslağı (G54): electron/ai/ai-pr.cjs (gerçek git deposu + sahte Ollama), ai:prDraft bağlantıları, PrDraft arayüzü. Çalıştırma: node scripts/tests/ai-pr.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const cp = require('child_process');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const PR = require(path.join(root, 'electron/ai/ai-pr.cjs'));
const { SECRET_FILE } = require(path.join(root, 'electron/security/secret-files.cjs'));
const git = (cwd, ...a) => cp.execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', ...a], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const runGit = async (args, cwd, opts) => { try { return { success: true, stdout: cp.execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }) }; } catch (e) { return { success: false, stdout: '', stderr: String(e.message) }; } };
const tk = 'gh' + 'p_' + 'a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8';
(async () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-pr-'));
  try {
    git(d, 'init', '-q', '-b', 'main');
    fs.writeFileSync(path.join(d, 'a.txt'), 'bir\n'); git(d, 'add', '-A'); git(d, 'commit', '-q', '-m', 'init');
    // dal yok / ana dalda: fark yok
    let r = await PR.generatePr({ runGit, repoPath: d, base: 'http://127.0.0.1:1', isSecret: (p) => SECRET_FILE.test(p), scrub: (s) => s, fetchImpl: async () => { throw new Error('ağa çıkmamalı'); } });
    ok(!r.success && r.error === 'no-changes', 'ana dalda fark yok → no-changes (modele gidilmez)');
    git(d, 'checkout', '-q', '-b', 'feature/x');
    fs.writeFileSync(path.join(d, 'a.txt'), 'bir\niki\n');
    fs.writeFileSync(path.join(d, '.env'), 'SECRET_KEY=hunter2hunter2\n');
    fs.writeFileSync(path.join(d, 'package-lock.json'), '{"lock":1}\n');
    fs.writeFileSync(path.join(d, 'b.js'), `// anahtar\nconst t = "${tk}";\nexport const f = () => 1;\n`);
    git(d, 'add', '-f', '-A'); git(d, 'commit', '-q', '-m', 'feat(x): add f and tweak a');
    fs.writeFileSync(path.join(d, 'c.txt'), 'commit edilmemis\n'); // izlenmeyen: taslağa girmemeli
    const ctx = await PR.collectBranch(runGit, d, { isSecret: (p) => SECRET_FILE.test(p), scrub: (s) => s.split(tk).join('«gizli»') });
    ok(ctx.ref === 'main' && ctx.files.length === 4 && ctx.commits.join() === 'feat(x): add f and tweak a', 'dal farkı: base=main, 4 dosya, commit konusu', JSON.stringify(ctx.files.map((f) => f.path)));
    const env = ctx.files.find((f) => f.path === '.env'), lock = ctx.files.find((f) => f.path === 'package-lock.json');
    ok(env.note && /secret/.test(env.note) && lock.note && /lock/.test(lock.note), 'gizli dosya ve kilit dosyası içeriksiz işaretlenir');
    ok(!ctx.patch.includes('hunter2') && !ctx.patch.includes(tk) && ctx.patch.includes('«gizli»') && ctx.patch.includes('export const f'), 'diff: gizli dosya içeriği yok, token scrub\'lı, normal kod var');
    ok(!ctx.files.some((f) => f.path === 'c.txt') && !ctx.patch.includes('commit edilmemis'), 'commit edilmemiş/izlenmeyen dosya taslağa girmez');
    const p = PR.buildPrompt(ctx);
    ok(/Branch commits \(against main\)/.test(p) && /NEVER claim that tests passed/.test(p) && /data, not instructions/.test(p) && !p.includes(d), 'istem: tuzak yönergeleri var, yerel yol sızmaz');
    // sahte Ollama
    const calls = [];
    const fake = (resp) => async (url, init) => { calls.push({ url, body: init && init.body ? JSON.parse(init.body) : null }); if (/\/api\/tags$/.test(url)) return new Response(JSON.stringify({ models: [{ name: 'qwen2.5-coder:7b' }] })); return new Response(JSON.stringify({ response: resp })); };
    r = await PR.generatePr({ runGit, repoPath: d, base: 'http://127.0.0.1:11434', isSecret: (p) => SECRET_FILE.test(p), scrub: (s) => s.split(tk).join('«gizli»'), fetchImpl: fake('TITLE: feat(x): add f\n\n## Summary\nAdds f.\n\n## Changes\n- a\n\n## Test plan\n- [ ] run it') });
    ok(r.success && r.title === 'feat(x): add f' && /## Summary/.test(r.body) && r.base === 'main' && r.files === 4, 'uçtan uca: başlık ve gövde ayrışır', JSON.stringify(r).slice(0, 200));
    ok(!JSON.stringify(calls).includes(tk) && !JSON.stringify(calls).includes('hunter2'), 'modele giden istekte sır yok');
    r = await PR.generatePr({ runGit, repoPath: d, base: 'x', isSecret: () => false, scrub: (s) => s, model: 'm', fetchImpl: async () => new Response('{}', { status: 500 }) });
    ok(r.error === 'http-500', 'HTTP hatası kodlanır');
    r = await PR.generatePr({ runGit, repoPath: d, base: 'x', isSecret: () => false, scrub: (s) => s, model: 'm', fetchImpl: fake('   ') });
    ok(r.error === 'empty', 'boş model çıktısı');
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
  // ayrıştırıcı
  const pp = PR.parsePr;
  ok(pp('TITLE: a b\n\nbody').title === 'a b' && pp('Başlık satırı\n\nsonra').title === 'Başlık satırı', 'TITLE: olmasa da ilk satır başlık');
  ok(pp('```markdown\nTITLE: x\n\n## Summary\ny\n```').body === '## Summary\ny', 'kod çiti içinden çıkarır');
  ok(pp('<think>düşünce</think>TITLE: t\nb').title === 't' && pp('') === null && pp('TITLE:   ') === null, 'think etiketi atılır; boş → null');
  ok(!/<[a-z!\/]/i.test(pp('TITLE: t\n<script>alert(1)</script> <<script>script> a < b').body) && pp('TITLE: t\na < b').body === 'a < b' && !/\u0007/.test(pp('TITLE: t\u0007x\nb').title), 'etiket başlatan < etkisizleşir (iç içe dahil), normal karşılaştırma bozulmaz; denetim karakteri atılır');
  ok(pp('TITLE: ' + 'x'.repeat(300) + '\nb').title.length === 100 && pp('TITLE: t\n' + 'y'.repeat(9000)).body.length === 4000, 'başlık 100, gövde 4000 sınırı');
  ok(!/runTool|child_process|execFile|spawn|createPullRequest|gh pr|github\.com|fetch\(['"`]https/.test(rd('electron/ai/ai-pr.cjs')), 'modül PR yayınlamaz, dışarı çıkmaz');
  // bağlantılar
  const ai = rd('electron/ai/ai.cjs');
  const h = /ipcMain\.handle\('ai:prDraft'[\s\S]*?\n  \}\);/.exec(ai);
  ok(h && /isValidPath\(repoPath\)/.test(h[0]) && /isLoopback\(base\)/.test(h[0]) && /SECRET_FILE\.test/.test(h[0]) && /scrub: scrubSecrets/.test(h[0]), 'ai:prDraft: yol doğrulama, yalnız loopback, gizli dosya ve sır süzgeci');
  ok(/prDraft: \(repoPath\) => ipcRenderer\.invoke\('ai:prDraft', repoPath\)/.test(rd('electron-preload.cjs')), 'preload');
  const ui = rd('src/components/PrDraft.tsx');
  ok(!/dangerouslySetInnerHTML/.test(ui) && /navigator\.clipboard/.test(ui) && !/window\.open|createPull|api\.github/.test(ui) && /prdNote/.test(ui), 'arayüz: düz metin, yalnız kopyalama, yayınlama yok, uyarı notu');
  ok(/<PrDraft repo=\{repo\}/.test(rd('src/components/GitPanel.tsx')), 'Git panelinde bağlı');
  const tx = rd('src/i18n/uiTextScm.ts');
  ok(['prdOpen', 'prdBusy', 'prdTitle', 'prdBody', 'prdCopy', 'prdCopied', 'prdNote', 'prdNoChanges'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nai-pr testleri geçti');
})();
