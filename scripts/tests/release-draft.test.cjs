// Sürüm notu taslağı (G57): scripts/release-draft.mjs. Çalıştırma: node scripts/tests/release-draft.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const { draft, fragmentsBetween } = await import('file://' + path.join(root, 'scripts/release-draft.mjs').replace(/\\/g, '/'));
  const { parseFragment } = await import('file://' + path.join(root, 'scripts/changelog-lib.mjs').replace(/\\/g, '/'));
  const P = (tag, tr, en) => parseFragment(`### tr\n\n- [${tag}] ${tr}\n\n### en\n\n- [${tag}] ${en}\n`);
  const d = draft([P('fix', '**Hata:** a', '**Bug:** a'), P('feat', '**Yeni:** b', '**New:** b'), P('fix', '**Hata:** a', '**Bug:** a'), parseFragment('### tr\n\n- **Etiketsiz:** c\n\n### en\n\n- **Untagged:** c\n')], 'v9', '25.12.2026');
  ok(d.count === 3, 'aynı metin tekrar etmez (3 madde)', String(d.count));
  const t = d.text;
  ok(t.indexOf('#### Yeni özellikler') < t.indexOf('#### Düzeltmeler') && t.indexOf('#### Düzeltmeler') < t.indexOf('#### İyileştirmeler'), 'TR bölümleri sıralı: yeni → düzeltme → iyileştirme (etiketsiz = improve)');
  ok(t.includes('## English') && t.includes('#### New features') && t.includes('- **Untagged:** c') && !t.includes('[feat]'), 'EN bölümü var, etiket köşeli parantezi çıkarılır');
  ok(/TASLAK — insan onayı gerekir/.test(t) && /v9 · 25\.12\.2026/.test(t), 'başlık: taslak uyarısı, sürüm ve tarih');
  ok(draft([]).text.includes('madde yok'), 'boş girdi güvenli');
  // geçici git deposu: aralık içinde eklenip sonra silinen parça da bulunur
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-rd-'));
  const g = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    g('init', '-q'); g('config', 'user.email', 'a@b.c'); g('config', 'user.name', 't'); g('config', 'commit.gpgsign', 'false');
    fs.mkdirSync(path.join(dir, 'changelog.d')); fs.writeFileSync(path.join(dir, 'x'), '1'); g('add', '-A'); g('commit', '-qm', 'one'); g('tag', 'v1');
    fs.writeFileSync(path.join(dir, 'changelog.d', '20260101-a-1111.md'), '### tr\n\n- [feat] **A:** x\n\n### en\n\n- [feat] **A:** y\n'); g('add', '-A'); g('commit', '-qm', 'two');
    fs.unlinkSync(path.join(dir, 'changelog.d', '20260101-a-1111.md')); g('add', '-A'); g('commit', '-qm', 'three'); g('tag', 'v2');
    const cwd = process.cwd(); process.chdir(dir);
    let r, bad; try { r = fragmentsBetween('v1', 'v2'); try { fragmentsBetween('--output=x', 'v2'); bad = false; } catch { bad = true; } } finally { process.chdir(cwd); }
    ok(r.length === 1 && r[0].en[0].includes('**A:** y'), 'git aralığı: eklenip sonra silinen parça bulunur');
    ok(bad, 'seçenek gibi görünen ref reddedilir');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  const src = fs.readFileSync(path.join(root, 'scripts/release-draft.mjs'), 'utf8');
  ok(!/writeFileSync|appendFile|fetch\(|https?:\/\//.test(src), 'yalnız stdout: dosya yazma/ağ yok');
  console.log(fails ? `\n${fails} test başarısız` : '\nrelease-draft testleri geçti');
})();
