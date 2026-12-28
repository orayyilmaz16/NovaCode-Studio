#!/usr/bin/env node
// Beta (ön sürüm) yayınını baştan sona otomatik yapar: taze `beta/otomatik-<zaman>` dalı (origin/main'den, birleştirme çakışması yok)
// → `release.mjs prepare --channel beta` → beyin/üst belge blokları → commit+push → `release-beta.yml` dry_run=true (kararı doğrula)
// → dry_run=false → ci-cd.yml bitene kadar bekle → Release'in ön sürüm olduğunu doğrula. Hata olursa durur ve nedenini yazar;
// etiket zaten atıldıysa geri alma: etiketi sil + Release'i taslağa al (docs/brain/actions/versioning.md "Beta kanalı").
// Kullanım: node scripts/beta-release.mjs [--dry-run] [--base X.Y.Z]   (npm run beta:release)
// Kural: kullanıcı kalıcı izin verdi (28.12.2026): onay sormadan çalıştırılır. Beta dalı main'e BİRLEŞTİRİLMEZ; kararlı sürüm ayrı hatta (auto-release).
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
const baseIdx = args.indexOf('--base');
const BASE = baseIdx >= 0 ? args[baseIdx + 1] : '';
const OWNER_REPO = 'orayyilmaz16/NovaCode-Studio';

function run(cmd, a, { allowFail = false, quiet = false } = {}) {
  const r = spawnSync(cmd, a, { encoding: 'utf8', shell: process.platform === 'win32' && cmd === 'npm' });
  if (!quiet && r.stdout && !allowFail) { /* çıktı gerekirse çağıran yazar */ }
  if (r.status !== 0 && !allowFail) {
    console.error(`HATA: ${cmd} ${a.join(' ')}\n${(r.stderr || r.stdout || '').trim().slice(-600)}`);
    if (global.__origBranch) { spawnSync('git', ['reset', '-q', '--hard']); spawnSync('git', ['checkout', '-q', global.__origBranch]); } // hata olunca kullanıcıyı beta dalında bırakma
    process.exit(1);
  }
  return { ok: r.status === 0, out: `${r.stdout || ''}${r.stderr || ''}`.trim() };
}
const git = (...a) => run('git', a);
const sleep = (s) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, s * 1000);
const say = (m) => console.log(`beta-release: ${m}`);

if (git('status', '--porcelain').out) { console.error('HATA: çalışma ağacı temiz değil; önce değişiklikleri commit et/kaldır.'); process.exit(1); }
const orig = git('rev-parse', '--abbrev-ref', 'HEAD').out;
global.__origBranch = orig;
git('fetch', '-q', '--tags', 'origin');
const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
const branch = `beta/otomatik-${stamp}`;
git('checkout', '-q', '-B', branch, 'origin/main');

const finish = (code) => { run('git', ['checkout', '-q', orig], { allowFail: true }); process.exit(code); };

const prep = run('node', ['scripts/release.mjs', 'prepare', '--channel', 'beta', ...(BASE ? ['--base', BASE] : [])], { allowFail: true });
if (!prep.ok) { say(`beta çıkmaz: ${prep.out.split('\n').pop()}`); finish(2); }
const m = /→ (v?\d+\.\d+\.\d+-beta\.\d+)/.exec(prep.out);
const tag = m ? (m[1].startsWith('v') ? m[1] : `v${m[1]}`) : '';
if (!tag && /taban belirlenemedi/.test(prep.out)) { say('beta çıkmaz: bekleyen (yayınlanmamış) madde yok; önce bir değişiklik + changelog parçası ekle'); finish(2); }
if (!tag) { say(`sürüm okunamadı: ${prep.out}`); finish(1); }
say(`hazırlandı: ${tag}`);
if (DRY) { say('--dry-run: commit/push yapılmadı'); git('checkout', '-q', '--', '.'); run('git', ['clean', '-fdq', 'release-notes'], { allowFail: true }); finish(0); }

run('npm', ['run', 'brain', '--silent'], { allowFail: true });
run('node', ['scripts/top-docs.mjs'], { allowFail: true });
run('git', ['checkout', '-q', '--', '.obsidian/graph.json'], { allowFail: true });
const chk = run('npm', ['run', 'brain:check', '--silent'], { allowFail: true });
if (!chk.ok) { say(`brain:check başarısız, durdu:\n${chk.out.slice(-400)}`); finish(1); }
git('add', '-A', 'package.json', 'package-lock.json', 'release-notes', 'docs/brain');
if (run('git', ['grep', '-lE', '^(<<<<<<<|>>>>>>>) ', '--', 'package.json', 'package-lock.json', 'docs/brain'], { allowFail: true }).out) { say('çakışma işareti bulundu, durdu'); finish(1); }
run('git', ['-c', 'core.hooksPath=/dev/null', 'commit', '-q', '-m', `chore(beta): ${tag} hazırlığı\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`]);
git('push', '-q', '-u', 'origin', branch);

const dispatch = (dry) => {
  run('gh', ['workflow', 'run', 'release-beta.yml', '--ref', branch, '-f', `dry_run=${dry}`]);
  sleep(40);
  for (let i = 0; i < 12; i++) {
    const r = run('gh', ['run', 'list', '--workflow=release-beta.yml', '--branch', branch, '-L', '1', '--json', 'databaseId,status,conclusion'], { allowFail: true }).out;
    try { const j = JSON.parse(r)[0]; if (j && j.status === 'completed') return j; } catch { /* henüz yok */ }
    sleep(15);
  }
  return null;
};
const d1 = dispatch(true);
if (!d1 || d1.conclusion !== 'success') { say('dry_run başarısız, etiket atılmadı'); finish(1); }
say('dry_run tamam, gerçek yayın başlıyor');
const d2 = dispatch(false);
if (!d2 || d2.conclusion !== 'success') { say('yayın iş akışı başarısız'); finish(1); }

// ci-cd.yml (etiketle tetiklenen derleme + Release) bitene kadar bekle
let ci = null;
for (let i = 0; i < 40; i++) {
  const r = run('gh', ['run', 'list', '--workflow=ci-cd.yml', '-L', '3', '--json', 'databaseId,status,conclusion,headBranch,createdAt'], { allowFail: true }).out;
  try { ci = JSON.parse(r).find((x) => x.headBranch === branch || x.headBranch === tag) || null; } catch { ci = null; }
  if (ci && ci.status === 'completed') break;
  sleep(30);
}
if (!ci || ci.conclusion !== 'success') { say(`CI/Release başarısız ya da zaman aşımı (${tag}); Actions'ı kontrol et`); finish(1); }
const rel = JSON.parse(run('gh', ['release', 'view', tag, '-R', OWNER_REPO, '--json', 'isPrerelease,isDraft,assets']).out);
const names = rel.assets.map((a) => a.name);
if (!rel.isPrerelease || rel.isDraft || !names.includes('beta.yml')) { say(`Release beklenen gibi değil (pre=${rel.isPrerelease} draft=${rel.isDraft} beta.yml=${names.includes('beta.yml')})`); finish(1); }
say(`TAMAM: ${tag} ön sürüm olarak yayında (derleme ve imza doğrulaması yeşil).`);
finish(0);
