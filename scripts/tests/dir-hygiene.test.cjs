// Dizin hijyeni (scripts/vault.mjs dirHygiene): bağlanmayan tuval/Base/ek ve yalnız .gitkeep taşıyan klasör, geçici git deposunda.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const V = await import(pathToFileURL(path.join(root, 'scripts/vault.mjs')).href);
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-hijyen-'));
  const w = (rel, text) => { const p = path.join(d, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); };
  try {
    w('docs/brain/MAP.md', 'Bak [[Bagli-tablo]] ve ![[Bagli-tuval.canvas]].\n');
    w('docs/brain/bases/Bagli-tablo.base', 'views: []\n');
    w('docs/brain/bases/Sahipsiz.base', 'views: []\n');
    w('docs/brain/Bagli-tuval.canvas', '{"nodes":[],"edges":[]}');
    w('docs/brain/Sahipsiz-tuval.canvas', '{"nodes":[{"id":"a","type":"file","file":"docs/brain/MAP.md"}],"edges":[]}');
    w('docs/brain/ekler/.gitkeep', '');
    w('docs/brain/dolu/not.md', 'x\n');
    execFileSync('git', ['init', '-q'], { cwd: d });
    execFileSync('git', ['add', '-A'], { cwd: d });
    const h = V.dirHygiene(d);
    ok(h.orphans.includes('docs/brain/bases/Sahipsiz.base') && h.orphans.includes('docs/brain/Sahipsiz-tuval.canvas'), 'bağlanmayan Base ve tuval sahipsiz sayılır', JSON.stringify(h));
    ok(!h.orphans.some((f) => /Bagli-/.test(f)), 'bağlanan Base ve tuval sahipsiz sayılmaz', JSON.stringify(h));
    ok(h.keepOnly.length === 1 && h.keepOnly[0] === 'docs/brain/ekler', 'yalnız .gitkeep taşıyan klasör bulunur', JSON.stringify(h));
    ok(JSON.stringify(V.dirHygiene(path.join(d, 'yok'))) === JSON.stringify({ orphans: [], keepOnly: [] }), 'git deposu olmayan yolda boş sonuç, hata yok');
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
  const real = V.dirHygiene(root);
  ok(real.orphans.length === 0, 'gerçek kasada sahipsiz tuval/Base/ek yok', JSON.stringify(real.orphans));
  process.exit(fails ? 1 : 0);
})();
