// BACKLOG durum sözlüğü ve PANO özeti: her kayıt giderildi/kabul/kısmen/yapılmadı/açık ile başlar; açık iş sayısı PANO'da görünür.
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const root = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
(async () => {
  const V = await import(pathToFileURL(path.join(root, 'scripts', 'vault.mjs')).href);
  const s = V.backlogStats('| S-01 | y | k | s | c | giderildi (17.11.2026) |\n| F-08 | o | k | s | c | yapılmadı: x |\n| P-02 | o | k | s | c | Açık |\n| not | x |\n| S-02 | o | k | s | c | ??? |');
  ok(s.total === 4 && s.by.giderildi === 1 && s.by['yapılmadı'] === 1 && s.by['açık'] === 1 && s.by.belirsiz === 1, 'backlogStats: sözlük ve belirsiz sayımı');
  const real = V.backlogStats(fs.readFileSync(path.join(root, 'docs', 'brain', 'BACKLOG.md'), 'utf8'));
  ok(real.total >= 90 && !real.by.belirsiz, 'BACKLOG.md: her kayıt durum sözlüğünde (belirsiz yok) ' + JSON.stringify(real.by));
  const pano = fs.readFileSync(path.join(root, 'docs', 'brain', 'PANO.md'), 'utf8');
  ok(/\*\*Bulgular\*\* \(\[\[BACKLOG\]\]\): \d+ kayıt/.test(pano), 'PANO.md: BACKLOG özeti var');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
