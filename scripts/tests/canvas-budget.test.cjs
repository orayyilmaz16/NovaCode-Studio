// Tuval bütçesi ve yeni üretilen tuvaller (iş akışı, bot PR, karar zaman çizelgesi, dış istek): boyut sınırı, gizli bilgi sızıntısı yok, ayrıştırma doğru.
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const V = await import(pathToFileURL(path.join(root, 'scripts/vault.mjs')).href);
  const dir = path.join(root, 'docs/brain');
  const canvases = fs.readdirSync(dir).filter((f) => f.endsWith('.canvas'));
  ok(canvases.length >= 12, `tuval sayısı ${canvases.length} (≥ 12)`);
  for (const f of canvases) {
    const c = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    ok(c.nodes.length <= 60, `${f}: düğüm ${c.nodes.length} ≤ 60`);
    ok(c.edges.length <= 120, `${f}: ok ${c.edges.length} ≤ 120`);
    const text = JSON.stringify(c);
    ok(!/(ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{12,}|-----BEGIN [A-Z ]*PRIVATE|sk-[A-Za-z0-9]{24,}|\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b)/.test(text), `${f}: gizli anahtar/IP kalıbı yok`);
  }
  for (const f of ['ISAKISI', 'BOT', 'KARAR', 'VERI']) ok(canvases.includes(f + '.canvas'), `${f}.canvas üretilmiş`);
  const wf = V.workflowInfo(root);
  const files = fs.readdirSync(path.join(root, '.github/workflows')).filter((x) => /\.ya?ml$/.test(x));
  ok(wf.length === files.length && wf.length >= 30, `iş akışı envanteri dosya sayısıyla aynı (${wf.length}/${files.length})`);
  ok(wf.every((w) => w.triggers.length > 0), 'her iş akışının en az bir tetikleyicisi ayrıştırıldı', wf.filter((w) => !w.triggers.length).map((w) => w.file).join(', '));
  const by = (n) => wf.find((w) => w.file === n);
  ok(by('ci-cd.yml') && by('ci-cd.yml').triggers.includes('push') && by('ci-cd.yml').triggers.includes('pull_request'), 'ci-cd.yml: push ve PR tetikli');
  ok(by('kuyruk-bekci.yml') && by('kuyruk-bekci.yml').triggers.includes('schedule') && by('kuyruk-bekci.yml').crons.length === 1, 'kuyruk-bekci.yml: zamanlı, tek cron');
  ok(wf.every((w) => w.secrets.every((s) => /^[A-Z][A-Z0-9_]*$/.test(s))), 'gizli anahtar alanında yalnız ADLAR var');
  ok(wf.filter((w) => w.botPr).length >= 5 && wf.some((w) => w.token === 'RELEASE_TOKEN'), 'bot PR hattı işaretlendi');
  const dm = V.decisionMonths(root);
  ok(dm.size >= 2 && [...dm.values()].every((m) => m.count > 0 && m.titles.length === m.count), 'karar ayları ayrıştırıldı', String(dm.size));
  const eg = V.egressInventory(root);
  ok(eg.length >= 20 && eg.every((x) => x.host && x.kind), `dış istek envanteri okundu (${eg.length} konak)`);
  const v = fs.readFileSync(path.join(dir, 'VERI.canvas'), 'utf8');
  ok(/hukuki onay değil/.test(v), 'VERI.canvas: taslak, hukuki onay değildir uyarısı');
  // C6: ok kesişimi: ortak düğümü olmayan iki ok düz çizgi olarak kesişmemeli (kutu çakışması canvas.test.cjs'te)
  const side = (n, s2) => ({ top: [n.x + n.width / 2, n.y], bottom: [n.x + n.width / 2, n.y + n.height], left: [n.x, n.y + n.height / 2], right: [n.x + n.width, n.y + n.height / 2] }[s2]);
  const ccw = (a, b, c) => (c[1] - a[1]) * (b[0] - a[0]) > (b[1] - a[1]) * (c[0] - a[0]);
  const cross = (a, b, c, d) => ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
  const crossings = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.canvas'))) {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    const N = new Map(j.nodes.map((n) => [n.id, n]));
    const E = (j.edges || []).filter((e) => N.get(e.fromNode) && N.get(e.toNode)).map((e) => ({ e, a: side(N.get(e.fromNode), e.fromSide), b: side(N.get(e.toNode), e.toSide) }));
    let c = 0;
    for (let i = 0; i < E.length; i++) for (let k = i + 1; k < E.length; k++) {
      if ([E[i].e.fromNode, E[i].e.toNode].some((id) => [E[k].e.fromNode, E[k].e.toNode].includes(id))) continue;
      if (cross(E[i].a, E[i].b, E[k].a, E[k].b)) c++;
    }
    if (c) crossings[f] = c;
  }
  ok(Object.keys(crossings).length === 0, 'C6: hiçbir tuvalde kesişen ok yok', JSON.stringify(crossings));
  process.exit(fails ? 1 : 0);
})();
