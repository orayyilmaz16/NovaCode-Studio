// İş akışı hijyeni: her işte timeout-minutes (takılı koşu 5,5 saat sürmesin), kuyruk bekçisi yalnız iptal eder, hata bildirimi iptal/atlananı yok sayar.
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const dir = path.join(__dirname, '..', '..', '.github', 'workflows');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const docs = fs.readdirSync(dir).filter((f) => f.endsWith('.yml')).map((f) => [f, yaml.load(fs.readFileSync(path.join(dir, f), 'utf8'))]);
const missing = [];
for (const [f, d] of docs) for (const [j, v] of Object.entries(d.jobs || {})) if (!v.uses && !(Number(v['timeout-minutes']) > 0 && Number(v['timeout-minutes']) <= 120)) missing.push(`${f}:${j}`);
ok(missing.length === 0, 'her işte 1–120 dk timeout-minutes var ' + missing.join(', '));
const kb = yaml.load(fs.readFileSync(path.join(dir, 'kuyruk-bekci.yml'), 'utf8'));
ok(kb.permissions.actions === 'write' && kb.permissions.contents === 'read' && Object.keys(kb.permissions).length === 2, 'kuyruk bekçisi: yalnız actions:write + contents:read');
const src = fs.readFileSync(path.join(dir, 'kuyruk-bekci.yml'), 'utf8');
ok(/cancelWorkflowRun/.test(src) && !/createComment|issues\.|git push|deleteBranch/.test(src), 'kuyruk bekçisi yalnız iptal eder (issue/dal/push yok)');
const cf = fs.readFileSync(path.join(dir, 'ci-failure-issue.yml'), 'utf8');
ok(/conclusion != 'cancelled'/.test(cf) && /conclusion != 'skipped'/.test(cf), 'hata bildirimi: iptal/atlanan koşuda iş başlamaz');
// Ortak Node kurulumu: sürüm tek yerde (.github/actions/kur-node); iş akışları yerel eylemi, bağımlılık kurulumu için ./kur-node install girdisini kullanır
const act = yaml.load(fs.readFileSync(path.join(dir, '..', 'actions', 'kur-node', 'action.yml'), 'utf8'));
ok(act.runs.using === 'composite' && act.runs.steps[0].with['node-version'] === 24 && Object.keys(act.inputs).sort().join() === 'cache,install', 'kur-node: composite, Node 24, girdiler cache+install');
const uses = docs.flatMap(([f, d]) => Object.entries(d.jobs || {}).flatMap(([j, v]) => (v.steps || []).map((s, i) => [f, j, i, s, v.steps])));
const bad = uses.filter(([, , i, s, st]) => s.uses === './.github/actions/kur-node' && !(st.slice(0, i).some((x) => String(x.uses || '').startsWith('actions/checkout') && !(x.with && (x.with.path || x.with['sparse-checkout'])))));
ok(bad.length === 0, 'kur-node her yerde yol/sparse olmayan checkout\'tan sonra ' + bad.map((b) => b[0] + ':' + b[1]).join(', '));
const raw = uses.filter(([, , , s]) => String(s.uses || '').startsWith('actions/setup-node')).map((b) => b[0] + ':' + b[1]);
ok(raw.length <= 6, 'doğrudan setup-node azaldı (kalanlar özel durum: önbelleksiz/adımlı/yol checkout) ' + raw.length);
process.exit(fails ? 1 : 0);
