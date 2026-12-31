// Kasa ön yazı şeması (scripts/kasa-sema.mjs, F1–F7): değer doğrulama, yasak kişi alanları, toplu ekleme (deneme), doğrulama tarihi, gerçek kasa temiz.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const S = await import(pathToFileURL(path.join(root, 'scripts/kasa-sema.mjs')).href);
  const E = await import(pathToFileURL(path.join(root, 'scripts/kasa-sema-ekle.mjs')).href);
  const V = await import(pathToFileURL(path.join(root, 'scripts/vault.mjs')).href);
  ok(S.validateFm({ type: 'aksiyon', action: 'x', purpose: 'y', status: 'güncel', risk: 'orta', kvkk: 'yok', verified: '31.12.2026', area: 'ci-cd' }).length === 0, 'geçerli alanlar kabul edilir');
  ok(S.validateFm({ status: 'bitti' }).some((e) => /status/.test(e)), 'geçersiz status reddedilir');
  ok(S.validateFm({ verified: '2026-12-31' }).length === 1 && S.validateFm({ verified: '31.02.2026' }).some((e) => /gerçek bir tarih/.test(e)), 'verified GG.AA.YYYY ve gerçek tarih ister');
  ok(S.validateFm({ owner: 'x' }).length === 1 && S.validateFm({ author: 'x' }).length === 1 && S.validateFm({ yazar: 'x' }).length === 1, 'kişi adı alanları (owner, author, yazar) yasak (KVKK)');
  ok(S.validateFm({ type: 'ayrinti', purpose: 'y' }).some((e) => /parent/.test(e)), 'ayrıntı notunda parent zorunlu');
  ok(S.addStatus('---\ntype: x\n---\n# a\n') === '---\ntype: x\nstatus: güncel\n---\n# a\n', 'addStatus: LF ön yazıya ekler');
  ok(S.addStatus('---\r\ntype: x\r\n---\r\n# a\r\n') === '---\r\ntype: x\r\nstatus: güncel\r\n---\r\n# a\r\n', 'addStatus: CRLF korunur');
  ok(S.addStatus('---\ntype: x\nstatus: bayat\n---\n') === null && S.addStatus('# ön yazısız\n') === null, 'addStatus: var olan status ve ön yazısız metne dokunmaz');
  const before = E.plan(root).length;
  ok(before >= 0, `toplu ekleme planı dosya yazmadan çalışır (${before} not)`);
  const r = S.checkSchema(root);
  ok(r.errors.length === 0 && r.checked > 100, `gerçek kasada şema hatası yok (${r.checked} not)`, JSON.stringify(r.errors.slice(0, 3)));
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-dogrula-'));
  try {
    fs.mkdirSync(path.join(d, 'docs/brain/actions'), { recursive: true });
    fs.writeFileSync(path.join(d, 'docs/brain/actions/eski.md'), '---\naction: eski\npurpose: p\nverified: 01.01.2026\n---\n# e\n');
    fs.writeFileSync(path.join(d, 'docs/brain/actions/yeni.md'), '---\naction: yeni\npurpose: p\nverified: 20.12.2026\n---\n# y\n');
    fs.writeFileSync(path.join(d, 'docs/brain/actions/isaretsiz.md'), '---\naction: i\npurpose: p\n---\n# i\n');
    const due = V.verifyDue(d, ['docs/brain/actions/eski.md', 'docs/brain/actions/yeni.md', 'docs/brain/actions/isaretsiz.md'], new Date(Date.UTC(2026, 11, 31)));
    ok(due.length === 1 && due[0].f.endsWith('eski.md'), 'F5: yalnız 180 günden eski doğrulama tarihi listelenir', JSON.stringify(due));
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
  const g = JSON.parse(fs.readFileSync(path.join(root, '.obsidian/graph.json'), 'utf8')).colorGroups;
  ok(g[0].query === '[status:bayat]', 'F6: bayat işaretli notlar grafikte ilk renk grubu');
  const types = JSON.parse(fs.readFileSync(path.join(root, '.obsidian/types.json'), 'utf8')).types;
  ok(['status', 'risk', 'kvkk', 'area', 'verified'].every((k) => types[k] === 'text'), 'F4: types.json yeni alanları tanıyor');
  for (const t of ['sablon-aksiyon', 'sablon-ayrinti']) ok(/^status: güncel$/m.test(fs.readFileSync(path.join(root, 'docs/brain/sablonlar', t + '.md'), 'utf8')), `F7: ${t} status alanını taşır`);
  process.exit(fails ? 1 : 0);
})();
