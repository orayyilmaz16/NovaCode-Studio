// Kasa bütçesi: her test bir aksiyonun enforcedBy listesinde (sahipsiz test yok), hiçbir aksiyon/ayrıntı notu 20 KB'ı aşmaz.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const actDir = path.join(root, 'docs', 'brain', 'actions');
const detDir = path.join(root, 'docs', 'brain', 'details');
let enf = '';
for (const f of fs.readdirSync(actDir)) { const m = fs.readFileSync(path.join(actDir, f), 'utf8').match(/^enforcedBy:\s*\[([\s\S]*?)\]/m); if (m) enf += m[1] + ','; }
const tests = fs.readdirSync(path.join(root, 'scripts', 'tests')).filter((f) => f.endsWith('.test.cjs'));
const orphan = tests.filter((t) => !enf.includes(t));
ok(orphan.length === 0, `sahipsiz test yok (${tests.length} test) ${orphan.join(', ')}`);
const big = [];
for (const [d, ds] of [[actDir, 'actions'], [detDir, 'details']]) for (const f of fs.readdirSync(d)) { const kb = fs.statSync(path.join(d, f)).size / 1024; if (kb >= 20) big.push(`${ds}/${f} ${kb.toFixed(1)} KB`); }
ok(big.length === 0, 'hiçbir aksiyon/ayrıntı notu 20 KB ve üstü değil (bölme zamanı) ' + big.join(', '));
process.exit(fails ? 1 : 0);
