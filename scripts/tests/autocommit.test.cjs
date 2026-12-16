// auto-commit.mjs gerileme testi: gizli dosya koruması (şablon izinli, gerçek sır engelli) ve stash'siz "harcanmış dal" geçişi
// (git add -N kalıntısı olan kirli ağaçta). Gerçek git deposunda çalışır, gh/ağ gerekmez. Çalıştırma: node scripts/tests/autocommit.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const src = fs.readFileSync(path.join(__dirname, '..', 'auto-commit.mjs'), 'utf8');

// ---- gizli dosya koruması
const m = /const RISKY = (\/.*\/i);/.exec(src);
ok(!!m, 'RISKY ifadesi bulundu');
const RISKY = m ? eval(m[1]) : /x^/;
for (const [p, risky] of Object.entries({
  'server/analytics-deploy/.env.example': false, 'server/deploy/.env.example': false, '.env.sample': false, '.env.template': false,
  '.env': true, '.env.local': true, 'a/.env.production': true, 'x/.env.example.bak': true, 'k.pem': true, 'id_rsa': true, 'credentials.json': true,
})) ok(RISKY.test(p) === risky, `${p} → ${risky ? 'riskli' : 'izinli'}`);

// ---- kaynak koruması: harcanmış daldan çıkış stash'siz denenir, yedek yolda indeks sıfırlanır
// çakışma kapısı: işaret bulunan ya da birleşmemiş dosya commit edilmez
// main çakışması: temiz ağaçta sync-main denenir, çözemezse birleştirme geri alınır (yarım birleştirme bırakılmaz)
ok(/scripts\/sync-main\.mjs/.test(src) && /tryGit\("merge", "--abort"\);\s*\/\/ kalan çakışma/.test(src), 'main çakışmasında sync-main denenir, çözülmeyen geri alınır');
ok(/CONFLICT_MARK\.test\(readFileSync/.test(src) && /Auto-commit DURDU: çözülmemiş çakışma/.test(src), 'çözülmemiş çakışma commit edilmez');
{
  const cm = /const CONFLICT_MARK = (\/.*\/m);/.exec(src);
  ok(!!cm, 'CONFLICT_MARK bulundu');
  if (cm) {
    const re = eval(cm[1]);
    ok(re.test('a\n<<<<<<< Updated upstream\nb') && re.test('x\n>>>>>>> Stashed changes\n'), 'satır başı çakışma işareti yakalanır');
    ok(!re.test('metin `>>>>>>> Stashed changes` satır ortasında') && !re.test('=======') && !re.test('a <<<<<<< b'), 'satır ortasındaki söz ve ======= tek başına yakalanmaz');
  }
}
ok(/tryGit\("switch", "-q", "main"\)\s*!==\s*null/.test(src), 'harcanmış daldan önce stash\'siz geçiş denenir');
ok(/tryGit\("reset", "-q"\);\s*git\("stash"/.test(src), 'stash yedeğinden önce indeks sıfırlanır (intent-to-add kalıntısı)');
ok(/update-index", "--chmod=\+x"/.test(src), '.sh dosyalarına yürütme biti verilir');

// ---- LICENSE onay kapısı: commit dışı kalır, ama ağacı "kirli" sayıp main'e ileri sarmayı engellemez
ok(/const NEEDS_APPROVAL = \/\^LICENSE/.test(src), 'LICENSE onay kapısı tanımlı');
ok(/!NEEDS_APPROVAL\.test\(p\)/.test(src), 'LICENSE commit listesinden çıkarılır');
ok(/filter\(\(l\) => !NEEDS_APPROVAL\.test\(l\.slice\(3\)/.test(src), 'ileri sarma, onay bekleyen dosyaları kirli saymaz');
{
  const t2 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-ac-lic-'));
  const g2 = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: t2, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    g2('init', '-q', '-b', 'main');
    fs.writeFileSync(path.join(t2, 'LICENSE'), 'MIT\n'); fs.writeFileSync(path.join(t2, 'a.txt'), '1\n'); g2('add', '.'); g2('commit', '-q', '-m', 'ilk');
    g2('switch', '-q', '-c', 'ileri'); fs.writeFileSync(path.join(t2, 'a.txt'), '2\n'); g2('commit', '-qam', 'ikinci'); g2('switch', '-q', 'main');
    fs.writeFileSync(path.join(t2, 'LICENSE'), 'MIT 2027\n'); // onay bekleyen, kirli
    g2('merge', '--ff-only', '-q', 'ileri');
    const rd2 = (f) => fs.readFileSync(path.join(t2, f), 'utf8').replace(/\r\n/g, '\n'); // Windows autocrlf'e dayanıklı
    ok(rd2('a.txt') === '2\n' && rd2('LICENSE') === 'MIT 2027\n', 'kirli LICENSE varken ff-merge ilerler ve LICENSE değişikliği korunur');
  } catch (e) { ok(false, 'LICENSE ff senaryosu', String(e.stderr || e.message)); }
  fs.rmSync(t2, { recursive: true, force: true });
}

// ---- davranış: intent-to-add kalıntılı kirli ağaçta stash çöker, switch taşır
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-ac-'));
const g = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: tmp, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
try {
  g('init', '-q', '-b', 'main');
  fs.writeFileSync(path.join(tmp, 'a.txt'), 'a\n'); g('add', '.'); g('commit', '-q', '-m', 'ilk');
  g('switch', '-q', '-c', 'auto/x');
  fs.writeFileSync(path.join(tmp, 'yeni.sh'), '#!/bin/sh\n'); g('add', '-N', 'yeni.sh'); // intent-to-add
  fs.writeFileSync(path.join(tmp, 'a.txt'), 'a\nb\n');
  let stashFailed = false;
  try { g('stash', 'push', '-u', '-q', '-m', 't'); } catch { stashFailed = true; }
  ok(stashFailed, 'önkoşul: intent-to-add varken git stash gerçekten çöker (sorunun kaynağı)');
  g('switch', '-q', 'main');
  ok(fs.readFileSync(path.join(tmp, 'a.txt'), 'utf8') === 'a\nb\n' && fs.existsSync(path.join(tmp, 'yeni.sh')), 'git switch değişiklikleri stash\'siz taşır');
} catch (e) { ok(false, 'git senaryosu', String(e.stderr || e.message)); }
fs.rmSync(tmp, { recursive: true, force: true });

// ---- birleşmiş dalda sonradan eklenen commit'ler origin/main'den yeni dala taşınır (rehomeAfterMerge), gerçek git ile
ok(/rehomeAfterMerge\(\{ git, branch: startBranch, mergedAt: pr\.mergedAt/.test(src), 'auto-commit.mjs birleşmeden sonraki commit için rehomeAfterMerge çağırır');
(async () => {
  const { pathToFileURL } = require('url');
  const lib = await import(pathToFileURL(path.join(__dirname, '..', 'auto-commit-lib.mjs')).href);
  const mkRepo = () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-ac-rh-'));
    const run = (cwd, env, ...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'core.autocrlf=false', ...a], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, ...env } });
    const origin = path.join(root, 'origin.git'); fs.mkdirSync(origin);
    run(origin, {}, 'init', '-q', '--bare', '-b', 'main');
    const w = path.join(root, 'w'); run(root, {}, 'clone', '-q', origin, 'w');
    const at = (iso) => ({ GIT_AUTHOR_DATE: iso, GIT_COMMITTER_DATE: iso });
    const g = (...a) => run(w, {}, ...a);
    const rd = (f) => fs.readFileSync(path.join(w, f), 'utf8').replace(/\r\n/g, '\n');
    const commit = (iso, msg) => run(w, at(iso), 'commit', '-q', '-am', msg);
    fs.writeFileSync(path.join(w, 'a.txt'), '1\n'); g('add', '.'); run(w, at('2026-12-16T09:00:00Z'), 'commit', '-q', '-m', 'ilk'); g('push', '-q', 'origin', 'HEAD:main'); g('branch', '-q', '-M', 'main'); g('branch', '-q', '--set-upstream-to=origin/main', 'main');
    // PR dalı: 10:00'da commit, push
    g('switch', '-q', '-c', 'auto/x'); fs.writeFileSync(path.join(w, 'a.txt'), '2\n'); commit('2026-12-16T10:00:00Z', 'pr commit'); g('push', '-q', 'origin', 'auto/x');
    return { root, g, rd, w, at, commit, run, cleanup: () => fs.rmSync(root, { recursive: true, force: true }) };
  };
  // squash-merge benzetimi: main'e aynı içerikli TEK commit (farklı kimlik/patch-id), 10:30'da
  const squash = (r, content) => { r.g('switch', '-q', 'main'); fs.writeFileSync(path.join(r.w, 'a.txt'), content); r.run(r.w, r.at('2026-12-16T10:30:00Z'), 'commit', '-q', '-am', 'squash (#1)'); r.g('push', '-q', 'origin', 'main'); r.g('switch', '-q', 'auto/x'); r.g('fetch', '-q', 'origin'); };

  { // başarılı taşıma + kirli ağaç korunur
    const r = mkRepo();
    try {
      squash(r, '2\n');
      fs.writeFileSync(path.join(r.w, 'b.txt'), 'b\n'); r.g('add', 'b.txt'); r.commit('2026-12-16T12:00:00Z', 'birleşmeden sonra'); // b.txt: yeni dosya
      fs.writeFileSync(path.join(r.w, 'kirli.txt'), 'k\n'); // izlenmeyen, kirli ağaç
      const res = lib.rehomeAfterMerge({ git: r.g, branch: 'auto/x', mergedAt: '2026-12-16T10:30:00Z', newBranch: 'auto/yeni' });
      ok(res.ok && res.branch === 'auto/yeni' && res.moved === 1, 'rehome: birleşmeden sonraki 1 commit taşındı', JSON.stringify(res));
      ok(r.g('rev-parse', '--abbrev-ref', 'HEAD').trim() === 'auto/yeni', 'rehome: yeni dala geçildi');
      ok(r.g('rev-list', '--count', 'origin/main..HEAD').trim() === '1', 'rehome: yeni dal origin/main\'in yalnız 1 commit önünde (birleşmiş PR commit\'i tekrar taşınmadı)');
      ok(r.rd('a.txt') === '2\n' && r.rd('b.txt') === 'b\n', 'rehome: main içeriği + yeni commit içeriği var');
      ok(fs.existsSync(path.join(r.w, 'kirli.txt')), 'rehome: kirli ağaç (stash) korunur');
      ok(!r.g('branch', '--list', 'auto/x').trim(), 'rehome: harcanmış yerel dal silindi');
    } catch (e) { ok(false, 'rehome başarılı senaryo', String(e.stderr || e.message)); }
    r.cleanup();
  }
  { // çakışma: her şey geri alınır, eski dalda kalınır
    const r = mkRepo();
    try {
      squash(r, '9\n'); // main'de a.txt farklı
      fs.writeFileSync(path.join(r.w, 'a.txt'), '3\n'); r.commit('2026-12-16T12:00:00Z', 'çakışacak');
      fs.writeFileSync(path.join(r.w, 'kirli.txt'), 'k\n');
      const res = lib.rehomeAfterMerge({ git: r.g, branch: 'auto/x', mergedAt: '2026-12-16T10:30:00Z', newBranch: 'auto/yeni' });
      ok(!res.ok && res.reason === 'conflict', 'rehome: çakışmada ok=false, neden conflict', JSON.stringify(res));
      ok(r.g('rev-parse', '--abbrev-ref', 'HEAD').trim() === 'auto/x' && !r.g('branch', '--list', 'auto/yeni').trim(), 'rehome: çakışmada eski dala dönülür, yeni dal kalmaz');
      ok(r.rd('a.txt') === '3\n' && fs.existsSync(path.join(r.w, 'kirli.txt')), 'rehome: çakışmada commit ve kirli ağaç aynen korunur');
      ok(!r.g('status', '--porcelain').includes('UU'), 'rehome: yarım cherry-pick bırakılmaz');
    } catch (e) { ok(false, 'rehome çakışma senaryosu', String(e.stderr || e.message)); }
    r.cleanup();
  }
  { // birleşmeden sonra commit yoksa: taşınacak bir şey yok (ok, moved 0)
    const r = mkRepo();
    try {
      squash(r, '2\n');
      const res = lib.rehomeAfterMerge({ git: r.g, branch: 'auto/x', mergedAt: '2026-12-16T10:30:00Z', newBranch: 'auto/yeni' });
      ok(res.ok && res.moved === 0, 'rehome: taşınacak commit yoksa moved=0', JSON.stringify(res));
    } catch (e) { ok(false, 'rehome boş senaryo', String(e.stderr || e.message)); }
    r.cleanup();
  }
  console.log(fails ? `\n${fails} başarısız` : '\ntüm testler geçti');
})();
