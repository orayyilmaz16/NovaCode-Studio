// Proje beyni iyileştirmeleri (Dalga 7): aksiyon özeti çıtası (P2), bağlam bütçesi (P3), beyin komutu (P4), sayı tutarlılığı (P8), Açık: uyarısı (P10), yazım denetimi (P11), NEREDE dizini (P12).
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const imp = (f) => import(pathToFileURL(path.join(root, f)).href);
(async () => {
  const St = await imp('scripts/kasa-stil.mjs');
  const By = await imp('scripts/beyin.mjs');
  const { frontmatter } = await imp('scripts/vault-lib.mjs');
  // P2: her aksiyon notunun ilk ekranı özettir: amaç (20–220 karakter), başlık 3 satır içinde, koruyan test tanımlı
  const adir = path.join(root, 'docs/brain/actions');
  const bad = [];
  for (const f of fs.readdirSync(adir).filter((x) => x.endsWith('.md'))) {
    const t = fs.readFileSync(path.join(adir, f), 'utf8').replace(/\r\n/g, '\n');
    const fm = frontmatter(t); const body = t.replace(/^---\n[\s\S]*?\n---\n/, '');
    const h = body.split('\n').findIndex((l) => /^# /.test(l));
    const p = String(fm.purpose || '');
    if (p.length < 20 || p.length > 220 || h < 0 || h > 3 || !(fm.enforcedBy || []).length) bad.push(f);
  }
  ok(bad.length === 0, 'P2: her aksiyonda amaç (20–220), erken başlık ve enforcedBy var', bad.join(', '));
  // P3
  const cb = St.contextBudget(root);
  ok(cb.baseKb > 0 && cb.medianKb > 0 && cb.medianTokens > 1000 && cb.biggest.length === 3, 'P3: bağlam bütçesi hesaplanır', JSON.stringify(cb));
  // P4
  const p = By.plan(root, 'ci-cd');
  ok(p.found && /İzlenen kod/.test(p.lines.join('\n')) && /Koruyan testler/.test(p.lines.join('\n')) && /İlgili kararlar/.test(p.lines.join('\n')), 'P4: beyin planı aksiyon, kod, test ve karar bölümlerini basar');
  ok(!By.plan(root, 'yokboyleaksiyon').found && !By.plan(root, '').found, 'P4: bilinmeyen ya da boş alanda öneri döner, çökmez');
  ok(By.plan(root, 'ci-cd').lines.every((l) => !/\(YOK\)/.test(l)), 'P4: izlenen kod yolları gerçekten var (ci-cd)');
  // P8
  const nd = St.numberDrift(root);
  ok(nd.length === 0, 'P8: canlı belgelerde "N aksiyon/tuval/iş akışı" sayıları gerçek sayıyla aynı', JSON.stringify(nd));
  // P11 (çıta: ISO tarih, e-posta, anahtar kalıbı 0; yeni bulgu eklenemez)
  const sf = St.styleFindings(root);
  ok(sf.iso.length === 0, 'P11: el yazısı notlarda ISO tarih yok (GG.AA.YYYY kullan)', JSON.stringify(sf.iso));
  ok(sf.mail.length === 0 && sf.secret.length === 0, 'P11: notlarda e-posta ve anahtar kalıbı yok', JSON.stringify([sf.mail, sf.secret]));
  ok(St.styleFindings.length <= 1 && St.proseOf('`2026-12-30` ve 2026-12-30 yazı').includes('2026-12-30') && !St.proseOf('`2026-12-30`').includes('2026-12-30'), 'P11: kod aralığındaki tarih düz yazı sayılmaz');
  // P10: Açık: var, --dogrula yok → uyarı; yok ya da doğrulamalıysa uyarı yok
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-durum-'));
  try {
    const run = (args) => spawnSync(process.execPath, [path.join(root, 'scripts/durum-add.mjs'), ...args], { cwd: tmp, encoding: 'utf8' });
    const w = run(['--slug', 'a', '--text', 'Bir şey yapıldı. Açık: sonra bakılacak.']);
    ok(/Uyarı: `Açık: …` var ama --dogrula yok/.test(w.stderr), 'P10: Açık: maddesi doğrulama koşulsuzsa uyarı verir', w.stderr + w.stdout);
    const n = run(['--slug', 'b', '--text', 'Bir şey yapıldı. Açık: yok.']);
    ok(!/Uyarı/.test(n.stderr), 'P10: "Açık: yok" uyarı vermez');
    const d = run(['--slug', 'c', '--text', 'Bir şey yapıldı. Açık: dosya olmalı.', '--dogrula', 'dosya:package.json']);
    ok(!/Uyarı/.test(d.stderr), 'P10: --dogrula ile uyarı vermez', d.stderr);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  // P12: NEREDE.md içindeki her komut, yol, aksiyon ve tuval gerçek
  const nr = fs.readFileSync(path.join(root, 'docs/brain/NEREDE.md'), 'utf8').replace(/\r\n/g, '\n');
  const scripts = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).scripts;
  const badRef = [];
  for (const m of nr.matchAll(/npm run ([a-z:-]+)/g)) if (!scripts[m[1]]) badRef.push('npm run ' + m[1]);
  for (const m of nr.matchAll(/\[\[actions\/([\w-]+)(?:\\?\|[^\]]*)?\]\]/g)) if (!fs.existsSync(path.join(root, 'docs/brain/actions', m[1] + '.md'))) badRef.push('aksiyon ' + m[1]);
  for (const m of nr.matchAll(/\[\[([\w-]+\.canvas)\]\]/g)) if (!fs.existsSync(path.join(root, 'docs/brain', m[1]))) badRef.push('tuval ' + m[1]);
  for (const m of nr.matchAll(/`((?:docs|src|scripts|electron)\/[^`<>*\s]+)`/g)) if (!fs.existsSync(path.join(root, m[1]))) badRef.push('yol ' + m[1]);
  ok(badRef.length === 0 && (nr.match(/^\| /gm) || []).length >= 15, 'P12: NEREDE dizinindeki komut, yol, aksiyon ve tuval referansları gerçek', badRef.join(', '));
  const br = fs.readFileSync(path.join(root, 'docs/brain/BRAIN.md'), 'utf8');
  ok(/## İlk 5 dakika/.test(br) && /npm run beyin/.test(br), 'P1: BRAIN.md başında "İlk 5 dakika" bölümü var');
  process.exit(fails ? 1 : 0);
})();
