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
process.exit(fails ? 1 : 0);
