'use strict';
// Ajan adım çizelgesi (21.12.2026): YALNIZ araç adı + kayma + süre + başarı saklanır; girdi/çıktı/yol/içerik asla.
// Kapsam: run-board.tool (güvenli ad, MCP gizleme, sınır, canlı snapshot'ta yok), run-history (beyaz liste, rıza, silme, eski kayıt),
// arayüz hesabı (buildSteps), ai.cjs bağı (yalnız ad/süre/başarı geçirilir), 8 dil, gizlilik belgesi.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const { createBoard, MAX_TOOLS, toolName } = require('../../electron/ai/run-board.cjs');
const { createHistory, MAX_STEPS, cleanSteps } = require('../../electron/ai/run-history.cjs');

(async () => {
  // ---- run-board ----
  let t = 1000;
  const b = createBoard({ now: () => t });
  b.start('r1', { label: 'görev' });
  b.tool('r1', 'read_file', 1000, 40, true);
  b.tool('r1', 'mcp__gizli-sunucu__arac', 1050, 10, false);
  b.tool('r1', 'Kötü Ad /etc/passwd', 1100, 5, true);
  b.tool('r1', 'run_command', 1200, 300, 'evet'); // ok yalnız === true
  b.tool('yok', 'read_file', 1, 1, true); // bilinmeyen çalıştırma: sessizce yok sayılır
  b.setStatus('r1', 'done');
  const g = b.get('r1');
  ok(g.steps.length === 4 && g.steps.map((s) => s.name).join() === 'read_file,mcp,other,run_command', 'adlar: güvenli ad korunur, MCP "mcp", bozuk "other": ' + g.steps.map((s) => s.name));
  ok(g.steps[3].ok === false && g.steps[0].ok === true && g.steps[1].at === 50 && g.steps[0].ms === 40, 'başarı yalnız true ile, kayma çalıştırma başından');
  ok(!JSON.stringify(b.snapshot()).includes('steps') && !JSON.stringify(b.snapshot()).includes('read_file'), 'canlı anlık görüntüde (renderer\'a giden pano) adım yok');
  ok(!JSON.stringify(g).includes('gizli-sunucu') && !JSON.stringify(g).includes('passwd'), 'MCP sunucu adı ve bozuk ad sızmaz');
  b.tool('r1', 'late', 3000, 1, true);
  ok(b.get('r1').steps.length === 4, 'biten çalıştırmaya adım eklenmez');
  b.start('r2'); for (let i = 0; i < MAX_TOOLS + 20; i++) b.tool('r2', 'x', 1000 + i, 1, true);
  ok(b.get('r2').steps.length === MAX_TOOLS, `adım sayısı en çok ${MAX_TOOLS}`);
  ok(toolName('a'.repeat(33)) === 'other' && toolName('') === 'other' && toolName(null) === 'other' && toolName('mcpx') === 'mcp', 'toolName sınırları');

  // ---- run-history ----
  const store = {}; const fsImpl = { readFileSync: (f) => { if (!(f in store)) throw new Error('yok'); return store[f]; }, writeFileSync: (f, d) => { store[f] = d; } };
  let now = 5e12; const h = createHistory({ file: 'h.json', now: () => now, fsImpl });
  const run = { runId: 'r1', label: 'görev', status: 'done', step: 2, startedAt: now - 5000, endedAt: now, files: ['a.txt'], steps: [
    { name: 'read_file', at: 0, ms: 40, ok: true, input: { path: '/etc/shadow' }, output: 'SIR', secret: 'sk-x' },
    { name: '../../etc', at: -5, ms: 'abc', ok: 1 }] };
  ok(h.record(run) === false && !('h.json' in store), 'rıza yokken (varsayılan kapalı) hiçbir şey yazılmaz');
  h.setEnabled(true);
  ok(h.record(run) === true, 'rıza varken kaydeder');
  const raw = store['h.json'];
  ok(!/shadow|SIR|sk-x|input|output|secret/.test(raw), 'girdi, çıktı ve fazladan alan diske yazılmaz');
  const e = h.list().entries[0];
  ok(e.steps.length === 2 && e.steps[0].name === 'read_file' && Object.keys(e.steps[0]).sort().join() === 'at,name,ok,ms'.split(',').sort().join(), 'adım yalnız {name, at, ms, ok} alanlarını taşır');
  ok(e.steps[1].name === 'other' && e.steps[1].at === 0 && e.steps[1].ms === 0 && e.steps[1].ok === false, 'bozuk ad/sayı/ok temizlenir');
  ok(cleanSteps(Array.from({ length: MAX_STEPS + 30 }, () => ({ name: 'x', at: 1, ms: 1, ok: true }))).length === MAX_STEPS, `geçmişte de en çok ${MAX_STEPS} adım`);
  ok(cleanSteps(undefined).length === 0 && cleanSteps('x').length === 0 && cleanSteps([null, 5]).length === 2, 'adım yoksa/bozuksa hata vermez');
  ok(cleanSteps([{ name: 'x', at: 9e15, ms: 9e15, ok: true }])[0].ms === 86400000, 'süre ve kayma 24 saatle sınırlı');
  // eski kayıt (steps alanı yok) okunur
  store['old.json'] = JSON.stringify({ enabled: true, entries: [{ runId: 'o', label: 'eski', status: 'done', step: 1, startedAt: now - 10, endedAt: now, files: [], error: '' }] });
  const ho = createHistory({ file: 'old.json', now: () => now, fsImpl });
  ok(ho.list().entries[0].steps.length === 0, 'adımsız eski kayıt boş adımla okunur');
  h.setEnabled(false);
  ok(h.list().entries.length === 0 && JSON.parse(store['h.json']).entries.length === 0, 'rıza geri alınınca adımlar da silinir');
  h.setEnabled(true); h.record(run); h.clear();
  ok(h.list().entries.length === 0, '"Geçmişi sil" adımları da siler');
  h.record({ ...run, runId: 'r9' }); now += 31 * 86400000;
  ok(h.list().entries.length === 0, '30 gün saklama adımlar için de geçerli');

  // ---- arayüz hesabı ----
  const svc = path.join(ROOT, 'src/services/agentTimeline.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(fs.readFileSync(svc, 'utf8'), svc, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));
  const bars = m.buildSteps([{ name: 'a', at: 0, ms: 500, ok: true }, { name: 'b', at: 500, ms: 500, ok: false }], 1000);
  ok(bars.length === 2 && bars[0].left === 0 && Math.round(bars[1].left) === 50 && bars[1].ok === false && bars.every((x) => x.left + x.width <= 100.0001), 'buildSteps: yüzdeler süre üzerinde, taşma yok');
  ok(m.buildSteps(undefined).length === 0 && m.buildSteps([]).length === 0 && m.buildSteps([{ at: NaN, ms: -5 }], 0)[0].width >= 2, 'buildSteps: boş/bozuk girdi hata vermez, çok kısa adım görünür');
  ok(m.buildSteps(Array.from({ length: 200 }, () => ({ name: 'x', at: 1, ms: 1, ok: true }))).length === m.STEP_MAX, 'buildSteps: en çok 60 çubuk');

  // ---- bağlar ----
  const ai = fs.readFileSync(path.join(ROOT, 'electron/ai/ai.cjs'), 'utf8');
  ok(/board\.tool\(runId, u\.name, toolT0, Date\.now\(\) - toolT0, !isError && !cmdFailed\)/.test(ai), 'ai.cjs araç çağrısında yalnız ad, süre ve başarıyı bildirir (girdi/çıktı geçmez)');
  const pane = fs.readFileSync(path.join(ROOT, 'src/components/AgentBoardPane.tsx'), 'utf8');
  ok(/buildSteps\(h\.steps, h\.endedAt - h\.startedAt\)/.test(pane) && /abStepsNote/.test(pane), 'panel adımları geçmiş girdisinden çizer ve veri notunu gösterir');
  const txt = fs.readFileSync(path.join(ROOT, 'src/i18n/uiTextAgentBoard.ts'), 'utf8');
  for (const k of ['abSteps', 'abStepsNote', 'abHistoryInfo']) {
    const bl = new RegExp(`'${k}': \\{([\\s\\S]*?)\\n  \\},`).exec(txt);
    ok(bl && ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}: "`).test(bl[1])), `${k}: 8 dilde`);
  }
  ok(/\{n\}/.test(/'abSteps': \{[\s\S]*?\n  \},/.exec(txt)[0]) && /adım çizelgesi[^|]*araç adı/.test(fs.readFileSync(path.join(ROOT, 'PRIVACY.md'), 'utf8')) && /step timeline: tool name/.test(fs.readFileSync(path.join(ROOT, 'PRIVACY.md'), 'utf8')), 'PRIVACY.md (TR+EN) adım çizelgesini ve sınırını açıklar');
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm adım çizelgesi testleri geçti');
})();
