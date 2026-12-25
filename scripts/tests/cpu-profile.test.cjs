// CPU profil yorumlayıcı (G53): src/services/cpuProfile.ts + görünüm bağlantısı. Çalıştırma: node scripts/tests/cpu-profile.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const node = (id, fn, children = [], url = 'file:///p/app.js', line = 0) => ({ id, callFrame: { functionName: fn, url, lineNumber: line }, children });
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const C = await vite.ssrLoadModule('/src/services/cpuProfile.ts');
    // kök → main → heavy(8 örnek), light(2 örnek); her örnek 1000 µs
    const prof = { nodes: [node(1, '(root)', [2], ''), node(2, 'main', [3, 4]), node(3, 'heavy', [], 'file:///p/app.js', 9), node(4, 'light')], startTime: 0, endTime: 11000,
      samples: [3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 2], timeDeltas: Array(11).fill(1000) };
    const p = C.parseCpuProfile(JSON.stringify(prof));
    ok(p && p.top[0].name === 'heavy' && Math.abs(p.top[0].self - 8) < 0.01 && p.top[0].line === 10, 'en pahalı işlev kendi süresine göre başta (8 ms, satır 1 tabanlı)', JSON.stringify(p && p.top[0]));
    const main = p.top.find((f) => f.name === 'main');
    ok(main && Math.abs(main.self - 1) < 0.01 && Math.abs(main.total - 11) < 0.01, 'toplam süre alt ağacı kapsar (main: kendi 1, toplam 11)');
    ok(!p.top.some((f) => f.name === '(root)') && p.durationMs === 11 && p.samples === 11, '(root) listeden çıkar; süre ve örnek sayısı');
    ok(p.hints.includes('hot') && p.hints.includes('wide') === false, 'ipucu: tek işlev sürenin %25+ (hot); geniş-ama-ucuz değil');
    ok(C.shortWhere(p.top[0]) === 'p/app.js:10', 'konum: kısa yol + satır', C.shortWhere(p.top[0]));
    // özyineleme: toplam süre iki kez sayılmaz
    const rec = { nodes: [node(1, '(root)', [2], ''), node(2, 'f', [3]), node(3, 'f', [])], samples: [2, 3, 3], timeDeltas: [1000, 1000, 1000] };
    const rp = C.parseCpuProfile(JSON.stringify(rec));
    const f = rp.top.find((x) => x.name === 'f');
    ok(f && Math.abs(f.self - 3) < 0.01 && Math.abs(f.total - 3) < 0.01, 'özyinelemede toplam süre iki katına çıkmaz');
    // hitCount tabanlı eski biçim
    const old = { nodes: [{ id: 1, callFrame: { functionName: '(root)' }, hitCount: 0, children: [2] }, { id: 2, callFrame: { functionName: 'g', url: 'x.js', lineNumber: 0 }, hitCount: 5 }], startTime: 0, endTime: 10000 };
    const op = C.parseCpuProfile(JSON.stringify(old));
    ok(op && op.top[0].name === 'g' && Math.abs(op.top[0].self - 10) < 0.01, 'hitCount biçimi: süre başlangıç/bitişten dağıtılır');
    // GC / boşta / bağımlılık ipuçları
    const gcp = { nodes: [node(1, '(root)', [2, 3, 4], ''), node(2, '(garbage collector)', [], ''), node(3, 'dep', [], 'file:///p/node_modules/x/i.js'), node(4, 'a')], samples: [2, 3, 4, 4, 4, 4, 4, 4, 4, 4], timeDeltas: Array(10).fill(1000) };
    const gp = C.parseCpuProfile(JSON.stringify(gcp));
    ok(gp.hints.includes('gc') && gp.hints.includes('dep'), 'ipuçları: çöp toplama ve bağımlılık');
    const idl = { nodes: [node(1, '(root)', [2, 3], ''), node(2, '(idle)', [], ''), node(3, 'a')], samples: [2, 2, 2, 2, 2, 2, 2, 3], timeDeltas: Array(8).fill(1000) };
    ok(C.parseCpuProfile(JSON.stringify(idl)).hints.includes('idle'), 'ipucu: çoğu boşta');
    // geçersiz girdiler
    ok(C.parseCpuProfile('{x') === null && C.parseCpuProfile('[]') === null && C.parseCpuProfile('{"nodes":[]}') === null && C.parseCpuProfile('{"nodes":[{"id":"a"}]}') === null && C.parseCpuProfile('null') === null && C.parseCpuProfile(5) === null, 'geçersiz/boş/yanlış tür → null');
    ok(C.parseCpuProfile('{"nodes":[{"id":1}],"samples":[],"hitCount":0}') === null, 'örneksiz profil → null');
    ok(C.parseCpuProfile(' '.repeat(C.CPU_MAX_CHARS + 1)) === null, 'boyut sınırı aşılırsa null');
    // döngülü (bozuk) çocuk bağı sonsuz döngüye sokmaz
    const cyc = { nodes: [{ id: 1, callFrame: { functionName: 'a' }, children: [2] }, { id: 2, callFrame: { functionName: 'b' }, children: [1] }], samples: [1, 2], timeDeltas: [1, 1] };
    const t0 = Date.now(); C.parseCpuProfile(JSON.stringify(cyc));
    ok(Date.now() - t0 < 3000, 'döngülü düğüm bağı sonsuz döngü yapmaz');
  } finally { await vite.close(); }
  const ea = rd('src/components/EditorArea.tsx');
  ok(/\\\.cpuprofile\$\/i\.test\(activeFile\.name\) && !activeFile\.isModified/.test(ea) && /<CpuProfileView key=/.test(ea), 'editör: .cpuprofile görünümüne bağlı');
  const v = rd('src/components/CpuProfileView.tsx');
  ok(!/dangerouslySetInnerHTML|fetch\(|sendBeacon/.test(v + rd('src/services/cpuProfile.ts')), 'düz metin; ağ çağrısı yok');
  const tx = rd('src/i18n/uiTextViewExtra.ts');
  const keys = ['cpuInfo', 'cpuTop', 'cpuColFn', 'cpuColSelf', 'cpuColPct', 'cpuColTotal', 'cpuColWhere', 'cpuHintHot', 'cpuHintGc', 'cpuHintIdle', 'cpuHintDep', 'cpuHintWide', 'cpuTruncated', 'cpuErrRead', 'cpuErrFormat'];
  ok(keys.every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\ncpu-profile testleri geçti');
})();
