// Belge doğruluk denetimi (yalnız okur): (E1) aksiyon/ayrıntı/beyin notlarında anılan kod yolları ve `npm run` adları gerçekten var;
// (B3) tuvallerdeki dosya düğümleri var; (B4) zayıf bağlı not sayısı bütçede. Gizli bilgi taraması ayrı: doc-secrets (kasa bekçisi).
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const root = path.join(__dirname, '..', '..');
process.chdir(root);
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const git = (a) => cp.execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean);
const tracked = new Set(git(['ls-files']));
const dirs = new Set();
for (const f of tracked) { const p = f.split('/'); for (let i = 1; i < p.length; i++) dirs.add(p.slice(0, i).join('/') + '/'); }
const scripts = new Set(Object.keys(JSON.parse(fs.readFileSync('package.json', 'utf8')).scripts));

// Bilinçli örnek/yer tutucu yollar (gerçek dosya değil): yeni örnek eklenirse buraya gerekçeyle yaz
const EXAMPLES = new Set(['src/b.js', 'src/c.ts', 'docs/d.md', 'server/deploy/.env', '.github/actions/kurulum/action.yml', 'docs/brain/decisions/karar-YYYY-MM.md', 'server/.claude/.github']);
const notes = git(['ls-files', 'docs/brain/actions/*.md', 'docs/brain/details/*.md', 'docs/brain/BRAIN.md', 'docs/brain/PROJECT.md', 'docs/brain/MIMARI.md', 'docs/brain/ONBOARDING.md', 'CLAUDE.md', 'AGENT.md']);
const deadPaths = [], deadNpm = [];
for (const f of notes) {
  const t = fs.readFileSync(f, 'utf8');
  for (const m of t.matchAll(/`((?:scripts|src|electron|docs|\.github|server|public)\/[A-Za-z0-9_./-]+\.[A-Za-z0-9]+|(?:scripts|src|electron|server)\/[A-Za-z0-9_./-]+\/)`/g)) {
    const p = m[1];
    if (/[*<>{}]/.test(p) || EXAMPLES.has(p)) continue;
    if (!(tracked.has(p) || dirs.has(p) || fs.existsSync(p))) deadPaths.push(`${f}: ${p}`);
  }
  for (const m of t.matchAll(/npm run ([a-z0-9:_-]+)/g)) if (!scripts.has(m[1])) deadNpm.push(`${f}: npm run ${m[1]}`);
}
ok(deadPaths.length === 0, `notlarda anılan kod yolları var (${notes.length} not) ${[...new Set(deadPaths)].slice(0, 6).join(' | ')}`);
ok(deadNpm.length === 0, 'notlarda anılan `npm run` komutları package.json\'da var ' + [...new Set(deadNpm)].slice(0, 6).join(' | '));

const canvases = git(['ls-files', '*.canvas']);
const deadNodes = [];
for (const c of canvases) for (const n of JSON.parse(fs.readFileSync(c, 'utf8')).nodes || []) if (n.type === 'file' && !fs.existsSync(n.file)) deadNodes.push(`${c}: ${n.file}`);
ok(canvases.length >= 5 && deadNodes.length === 0, `tuvallerde (${canvases.length}) var olmayan dosya düğümü yok ${deadNodes.slice(0, 4).join(' | ')}`);

const md = git(['ls-files', '*.md']).filter((f) => !/^(release-notes|durum\.d|changelog\.d|docs\/brain\/decisions)\//.test(f));
const byName = new Map();
for (const f of md) { const n = path.basename(f, '.md').toLowerCase(); if (!byName.has(n)) byName.set(n, []); byName.get(n).push(f); }
const deg = new Map(md.map((f) => [f, 0]));
for (const f of md) for (const m of fs.readFileSync(f, 'utf8').matchAll(/\[\[([^\]|#]+)/g)) for (const g of byName.get(path.basename(m[1].trim(), '.md').toLowerCase()) || []) if (g !== f) { deg.set(f, deg.get(f) + 1); deg.set(g, deg.get(g) + 1); }
const weak = md.filter((f) => deg.get(f) <= 2 && !/CHANGELOG|LICENSE/.test(f));
ok(weak.length <= 24, `zayıf bağlı (≤2 bağlantı) not sayısı bütçede: ${weak.length}/24`);
process.exit(fails ? 1 : 0);
