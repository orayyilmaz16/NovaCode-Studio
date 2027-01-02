// GT12: sürüm notu taslağı — saf biçimleyici (src/services/releaseDraft.ts) ve git:releaseDraft (gerçek git).
const Module = require('module');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFile, execFileSync } = require('node:child_process');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const R = await vite.ssrLoadModule('/src/services/releaseDraft.ts');
    const subs = ['feat(git): tek dosya stash', 'fix: çökme', 'perf(ui): hızlı', 'docs: rehber', 'chore(auto): release v1', 'feat!: eski API kalktı', 'Merge branch x', 'serbest konu', '', 'fix(a)!: kırıcı düzeltme'];
    const d = R.draftReleaseNotes(subs, 'tr');
    ok(d.includes('### Yeni özellikler\n- **git:** tek dosya stash') && d.includes('### Düzeltmeler\n- çökme') && d.includes('### İyileştirmeler\n- **ui:** hızlı') && d.includes('### Belgeler'), 'türlere göre gruplanır, kapsam kalın yazılır');
    ok(d.includes('### Uyumsuz değişiklikler\n- eski API kalktı\n- **a:** kırıcı düzeltme'), '! işaretli commitler uyumsuz değişikliklerde');
    ok(!d.includes('Merge branch') && d.includes('### Diğer\n- release v1\n- serbest konu'.replace('release v1', '**auto:** release v1')), 'birleştirme commit atılır; tanınmayan konu ve chore Diğer bölümünde');
    ok(R.draftReleaseNotes(subs, 'en', 'v1.2.3').startsWith('## v1.2.3') && R.draftReleaseNotes(subs, 'en').includes('### New features'), 'İngilizce başlıklar ve sürüm başlığı');
    ok(R.draftReleaseNotes([], 'tr') === '' && R.draftReleaseNotes(null, 'en') === '' && R.draftReleaseNotes(['Merge x'], 'en') === '', 'boş/geçersiz girdide boş');
    ok(!R.draftReleaseNotes(['fix: a\nb\u0000c ' + 'x'.repeat(500)], 'en').includes('\u0000') && R.draftReleaseNotes(['fix: ' + 'y'.repeat(500)], 'en').split('\n').find((l) => l.startsWith('- ')).length <= 210, 'satır sonu/NUL temizlenir, uzun konu kırpılır');
  } finally { await vite.close(); }
  const handlers = {}; const orig = Module._load;
  Module._load = function (req, ...rest) { return req === 'electron' ? { ipcMain: { handle: (nm, fn) => (handlers[nm] = fn) } } : orig.call(this, req, ...rest); };
  const runGit = (args, cwd) => new Promise((resolve) => execFile('git', args, { cwd, windowsHide: true, maxBuffer: 1e8 }, (e, so, se) => resolve({ success: !e, stdout: so ? so.trim() : '', stderr: se ? se.trim() : '' })));
  require(path.join(root, 'electron/git/git.cjs')).register({ runGit, github: { isConnected: () => false }, isValidPath: (p) => typeof p === 'string' && p.length > 0 && !p.includes('\0') });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-rd-'));
  const g = (...a) => execFileSync('git', a, { cwd: dir, windowsHide: true }).toString().trim();
  g('init', '-q', '-b', 'main'); g('config', 'user.email', 'a@b.c'); g('config', 'user.name', 'T');
  fs.writeFileSync(path.join(dir, 'a'), '1'); g('add', '.'); g('commit', '-q', '-m', 'feat: ilk');
  let r = await handlers['git:releaseDraft']({}, dir);
  ok(r.success && r.tag === '' && r.subjects.join() === 'feat: ilk', 'etiket yoksa tüm geçmiş');
  g('tag', 'v1.0.0'); fs.writeFileSync(path.join(dir, 'a'), '2'); g('commit', '-q', '-am', 'fix: sonra'); fs.writeFileSync(path.join(dir, 'a'), '3'); g('commit', '-q', '-am', 'docs: daha sonra');
  r = await handlers['git:releaseDraft']({}, dir);
  ok(r.tag === 'v1.0.0' && r.subjects.join() === 'docs: daha sonra,fix: sonra', 'son etiketten beri commitler');
  ok((await handlers['git:releaseDraft']({}, path.join(dir, 'yok'))).subjects?.length === 0 || (await handlers['git:releaseDraft']({}, path.join(dir, 'yok'))).success === true, 'depo olmayan yolda çökmez');
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`release-draft: ${n} denetim geçti`);
})().catch((e) => { console.error(e); process.exit(1); });
