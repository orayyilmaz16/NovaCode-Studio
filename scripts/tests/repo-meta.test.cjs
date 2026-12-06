// Depo bilgisi otomasyonu testi (scripts/repo-meta-lib.mjs, repo-meta.mjs, doc-sync/brain kablolaması). gh çağrısı yapılmaz.
// Çalıştırma: node scripts/tests/repo-meta.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const root = path.join(__dirname, '..', '..');
  const L = await import(require('url').pathToFileURL(path.join(root, 'scripts', 'repo-meta-lib.mjs')).href);
  const meta = JSON.parse(fs.readFileSync(path.join(root, '.github', 'repo-meta.json'), 'utf8'));
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

  const m = { topics: ['b-pin', 'a-pin'], autoTopics: { react: 'react', yjs: 'yjs', 'yok-paket': 'yok' } };
  const t = L.desiredTopics({ dependencies: { react: '1' }, devDependencies: { yjs: '1' } }, m);
  ok(t.join() === 'a-pin,b-pin,react,yjs', 'konular: sabit + bağımlılıktan türetilen, sıralı', t.join());
  ok(!t.includes('yok'), 'olmayan bağımlılığın konusu eklenmez');
  ok(L.desiredTopics({}, { topics: ['x', 'x'] }).join() === 'x', 'tekrarlar tekilleşir; boş pkg çökmez');
  const t2 = L.desiredTopics({ dependencies: { react: '1', vite: '1' } }, { ...m, autoTopics: { ...m.autoTopics, vite: 'vite' } });
  ok(t2.includes('vite'), 'yeni bağımlılık eklenince konu otomatik gelir');

  ok(L.validate({ description: 'x' }, ['ok-1']).length === 0, 'geçerli meta');
  ok(L.validate({ description: '' }, []).length > 0, 'boş açıklama reddedilir');
  ok(L.validate({ description: 'a'.repeat(351) }, []).length > 0, '350+ karakter açıklama reddedilir');
  ok(L.validate({ description: 'x' }, ['Büyük', 'a b', '-x']).length > 0, 'geçersiz konu adı reddedilir');
  ok(L.validate({ description: 'x' }, Array.from({ length: 21 }, (_, i) => 't' + i)).length > 0, '20 konu sınırı');

  const f1 = L.fingerprint({ description: 'a', labels: {} }, ['x']);
  ok(f1 === L.fingerprint({ description: 'a', labels: {} }, ['x']), 'parmak izi kararlı');
  ok(f1 !== L.fingerprint({ description: 'a', labels: {} }, ['x', 'y']) && f1 !== L.fingerprint({ description: 'b', labels: {} }, ['x']) && f1 !== L.fingerprint({ description: 'a', labels: { k: 'v' } }, ['x']), 'konu, açıklama veya etiket değişince parmak izi değişir');

  // gerçek yapılandırma
  const real = L.desiredTopics(pkg, meta);
  ok(L.validate(meta, real).length === 0, 'gerçek .github/repo-meta.json geçerli', L.validate(meta, real).join('; '));
  ok(real.includes('electron') && real.includes('react') && real.includes('typescript'), 'gerçek bağımlılıklardan electron/react/typescript türer');
  ok(/[çğıöşüÇĞİÖŞÜ]|yapay|editör/i.test(meta.description), 'açıklama Türkçe');

  // kablolama
  const ds = fs.readFileSync(path.join(root, 'scripts', 'doc-sync.mjs'), 'utf8');
  ok(/repo-meta\.mjs[^\n]*--auto/.test(ds), 'Stop hook repo-meta --auto çalıştırır');
  ok(ds.indexOf('repo-meta.mjs') < ds.indexOf('auto-commit.mjs", ]') || ds.lastIndexOf('repo-meta.mjs') < ds.lastIndexOf('auto-commit.mjs'), 'repo-meta auto-commit’ten önce çalışır');
  ok(/try \{ run\(process\.execPath, \["scripts\/repo-meta\.mjs", "--auto"\][^\n]*catch/.test(ds), 'hata akışı durdurmaz (try/catch)');
  const rm = fs.readFileSync(path.join(root, 'scripts', 'repo-meta.mjs'), 'utf8');
  ok(/process\.exit\(auto \? 0 : 1\)/.test(rm) && /if \(!auto\)/.test(rm), '--auto kipinde hata sessiz, çıkış 0');
  ok(!/gh[pousr]_[A-Za-z0-9]{20,}|github_pat_|process\.env/.test(rm), 'betikte gömülü jeton ve ortam değişkeni yok');
  const st = fs.readFileSync(path.join(root, 'docs', 'brain', 'STATE.md'), 'utf8');
  ok(/## Depo bilgileri \(GitHub About\)/.test(st) && st.includes('Konu etiketleri'), 'STATE.md depo bilgilerini içerir (beyne kayıt)');
  // bulut işi
  const wf = fs.readFileSync(path.join(root, '.github', 'workflows', 'repo-meta.yml'), 'utf8');
  ok(/uses: actions\/checkout@[0-9a-f]{40}/.test(wf), "workflow: eylem commit SHA'sına sabit");
  ok(/permissions:\s*\n\s+contents: read/.test(wf), 'workflow: en az yetki (contents: read)');
  ok(/secrets\.REPO_META_TOKEN != ''/.test(wf) && /exit 0/.test(wf), 'workflow: sır yoksa uyarıp atlar (kırmızı olmaz)');
  ok(/workflow_dispatch/.test(wf) && /schedule:/.test(wf) && /repo-meta\.json/.test(wf), 'workflow: elle, haftalık ve değişiklikte çalışır');
  ok(/GH_TOKEN: \$\{\{ secrets\.REPO_META_TOKEN }}/.test(wf) && !/run:[^\n]*secrets\.REPO_META_TOKEN/.test(wf), 'workflow: sır yalnız ortam değişkeniyle verilir, komut satırına yazılmaz');
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm depo bilgisi testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
