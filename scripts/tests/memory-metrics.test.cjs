// electron/app/memory-metrics.cjs: bellek göstergesi (PF2).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { summarize, WARN_MB } = require('../../electron/app/memory-metrics.cjs');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
const root = path.join(__dirname, '..', '..');
const r = summarize([{ type: 'Browser', memory: { workingSetSize: 102400 } }, { type: 'Tab', memory: { workingSetSize: 204800 } }, { type: 'Tab', memory: { workingSetSize: 102400 } }, { type: 'Zzz', memory: { workingSetSize: 1024 } }]);
ok(r.totalMb === 401 && r.items[0].type === 'Tab' && r.items[0].count === 2 && r.items[0].mb === 300, 'süreç türüne göre toplanır, büyük olan başta');
ok(r.items.some((x) => x.type === 'Other'), 'bilinmeyen tür "Other" olur (ham ad sızmaz)');
ok(!r.high && summarize([{ type: 'Tab', memory: { workingSetSize: (WARN_MB + 1) * 1024 } }]).high, 'eşik üstünde uyarı işareti');
ok(summarize(null).totalMb === 0 && summarize([null, {}, { memory: { workingSetSize: -5 } }, { type: 'Tab', memory: { workingSetSize: 'x' } }]).items.length === 0, 'bozuk girdi yok sayılır');
ok(!/pid|name|path|cmd/i.test(JSON.stringify(summarize([{ pid: 1, name: 'x', type: 'Tab', memory: { workingSetSize: 1024 } }]))), 'çıktıda süreç kimliği/ad/yol yok');
const ipc = fs.readFileSync(path.join(root, 'electron/app/shell-ipc.cjs'), 'utf8');
ok(/app:memory', \(e\) => \{\s*if \(!fromMain\(e\)\) return null;/.test(ipc), 'IPC yalnız ana pencereden yanıt verir');
console.log(`memory-metrics: ${n} denetim geçti`);
