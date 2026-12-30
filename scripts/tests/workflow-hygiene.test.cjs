// İş akışı hijyeni (.github/workflows): timeout, kuyruk bekçisi, hata bildirimi, ortak Node eylemi ve güvenlik değişmezleri.
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const root = path.join(__dirname, '..', '..');
const dir = path.join(root, '.github', 'workflows');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const rd = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
const docs = fs.readdirSync(dir).filter((f) => f.endsWith('.yml')).map((f) => [f, yaml.load(rd(f))]);
const steps = docs.flatMap(([f, d]) => Object.entries(d.jobs || {}).flatMap(([j, v]) => (v.steps || []).map((s, i) => ({ f, j, i, s, all: v.steps }))));

const missing = [];
for (const [f, d] of docs) for (const [j, v] of Object.entries(d.jobs || {})) if (!v.uses && !(Number(v['timeout-minutes']) > 0 && Number(v['timeout-minutes']) <= 120)) missing.push(`${f}:${j}`);
ok(missing.length === 0, 'her işte 1–120 dk timeout-minutes var ' + missing.join(', '));

const kb = yaml.load(rd('kuyruk-bekci.yml'));
ok(kb.permissions.actions === 'write' && kb.permissions.contents === 'read' && Object.keys(kb.permissions).length === 2, 'kuyruk bekçisi: yalnız actions:write + contents:read');
ok(/cancelWorkflowRun/.test(rd('kuyruk-bekci.yml')) && !/createComment|issues\.|git push|deleteBranch/.test(rd('kuyruk-bekci.yml')), 'kuyruk bekçisi yalnız iptal eder (issue/dal/push yok)');
const cf = rd('ci-failure-issue.yml');
ok(/conclusion != 'cancelled'/.test(cf) && /conclusion != 'skipped'/.test(cf), 'hata bildirimi: iptal/atlanan koşuda iş başlamaz');
ok(/cron:\s*"7 \* \* \* \*"/.test(rd('release-finalize.yml')) && /workflow_run:/.test(rd('release-finalize.yml')) && /push:/.test(rd('release-finalize.yml')), 'release-finalize: saatlik yedek yoklama + push + workflow_run tetikleyicileri');

// Ortak Node kurulumu: sürüm tek yerde
const act = yaml.load(fs.readFileSync(path.join(root, '.github', 'actions', 'kur-node', 'action.yml'), 'utf8'));
ok(act.runs.using === 'composite' && act.runs.steps[0].with['node-version'] === 24 && Object.keys(act.inputs).sort().join() === 'cache,install', 'kur-node: composite, Node 24, girdiler cache+install');
const bad = steps.filter(({ s, i, all }) => s.uses === './.github/actions/kur-node' && !all.slice(0, i).some((x) => String(x.uses || '').startsWith('actions/checkout') && !(x.with && (x.with.path || x.with['sparse-checkout']))));
ok(bad.length === 0, "kur-node her yerde yol/sparse olmayan checkout'tan sonra " + bad.map((b) => b.f + ':' + b.j).join(', '));
const raw = steps.filter(({ s }) => String(s.uses || '').startsWith('actions/setup-node')).map((b) => b.f + ':' + b.j);
ok(raw.length <= 6, 'doğrudan setup-node azaldı (kalanlar özel durum) ' + raw.length);

// Güvenlik: run içinde güvenilmeyen girdi doğrudan ${{ }} ile gömülmez (env üzerinden verilir)
const inj = steps.filter(({ s }) => /\$\{\{\s*(github\.event\.(issue|pull_request|comment|head_commit|workflow_run|review|inputs)|github\.head_ref|inputs\.)/.test(s.run || '')).map((b) => b.f + ':' + b.j);
ok(inj.length === 0, 'run adımlarında güvenilmeyen girdi gömülmez ' + inj.join(', '));
const wide = docs.filter(([, d]) => Object.keys(d.jobs || {}).length > 1 && d.permissions && typeof d.permissions === 'object' && Object.values(d.permissions).includes('write')).map((x) => x[0]);
ok(wide.length === 0, 'çok işli iş akışlarında üst düzey write izni yok ' + wide.join(', '));
// pull_request_target hiç kullanılmaz (yorum dışında): PR kodu ayrıcalıklı bağlamda çalışmasın; yeni kullanım bilinçli karar ve bu testin güncellenmesi ister
const prt = docs.map((x) => x[0]).filter((f) => /^\s*pull_request_target:/m.test(rd(f)));
ok(prt.length === 0, 'hiçbir iş akışı pull_request_target ile tetiklenmez ' + prt.join(', '));
// Artifact'lar sonsuza kadar kalmaz (depolama + sızıntı yüzeyi): her yüklemede retention-days
const noRet = steps.filter(({ s }) => String(s.uses || '').startsWith('actions/upload-artifact') && !(s.with && Number(s.with['retention-days']) > 0)).map((b) => b.f + ':' + b.j);
ok(noRet.length === 0, 'her artifact yüklemesinde retention-days var ' + noRet.join(', '));
// Bot PR hatları: PR açan her iş akışı ci-cd + security koşusunu da elle tetikler (GITHUB_TOKEN PR'ı zorunlu kontrolleri kendiliğinden başlatmaz; Semgrep atlanırsa PR sonsuza dek bekler)
const botPr = docs.map((x) => x[0]).filter((f) => /gh pr create/.test(rd(f)));
const botBad = botPr.filter((f) => !(/gh workflow run ci-cd\.yml/.test(rd(f)) && /gh workflow run security\.yml/.test(rd(f))));
ok(botPr.length >= 6 && botBad.length === 0, 'bot PR açan iş akışları ci-cd + security koşusunu tetikler (' + botPr.length + ' iş akışı) ' + botBad.join(', '));
// Dal koruması zorunlu kontrol adları iş adlarıyla birebir (yeniden adlandırma main'i kilitler)
const jobNames = new Set(docs.flatMap(([, d]) => Object.values(d.jobs || {}).map((v) => v.name)));
ok(jobNames.has('Kalite, Güvenlik ve Performans') && jobNames.has('Statik kod taraması (Semgrep)'), 'zorunlu kontrol adları (Kalite, Güvenlik ve Performans / Statik kod taraması (Semgrep)) iş adı olarak duruyor');
// harden-runner: sabitlenmiş sürüm; engelleme yalnız hızlı kapıda, diğerlerinde yalnız izleme
const hr = steps.filter(({ s }) => String(s.uses || '').startsWith('step-security/harden-runner'));
ok(hr.length >= 5 && hr.every(({ s }) => /@[0-9a-f]{40}$/.test(s.uses)) && hr.filter(({ f }) => f === 'security.yml').every(({ s }) => s.with['egress-policy'] === 'audit'), 'harden-runner: SHA sabitli, security.yml işlerinde yalnız izleme (audit) kipi');
process.exit(fails ? 1 : 0);
