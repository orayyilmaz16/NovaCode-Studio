// Grafik görünümleri (scripts/vault.mjs): süzgeç kitaplığı, göreve göre odak seti, karar arşivi süzgeçleri, renk grubu kontrastı/ayrışması.
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rgb = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const redmean = (a, b) => { const rm = (a[0] + b[0]) / 2; const d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; return Math.sqrt((2 + rm / 256) * d[0] ** 2 + 4 * d[1] ** 2 + (2 + (255 - rm) / 256) * d[2] ** 2); };
(async () => {
  const V = await import(pathToFileURL(path.join(root, 'scripts/vault.mjs')).href);
  const labels = V.GRAPH_VIEWS.map(([l]) => l);
  ok(new Set(labels).size === labels.length, 'süzgeç adları tekil');
  ok(['CI ve iş akışı', 'Test ve kapsam', 'Açık işler ve bulgular', 'Sürüm ve yayın', 'Güvenlik ve gizlilik', 'Karar günlüğü'].every((l) => labels.includes(l)), 'G1: istenen süzgeçler kitaplıkta');
  ok(V.GRAPH_VIEWS.every(([, q]) => q && !/[\[\]]{2}/.test(q) && q.length < 200), 'süzgeç sorguları kısa ve bağlantı biçiminde değil');
  const canv = fs.readdirSync(path.join(root, 'docs/brain')).filter((f) => f.endsWith('.canvas'));
  const bases = fs.readdirSync(path.join(root, 'docs/brain/bases'));
  for (const [task, view, c, b] of V.FOCUS_SETS) {
    ok(labels.includes(view) || labels.some((l) => l.startsWith(view)), `odak seti "${task}": süzgeç mevcut (${view})`);
    ok(canv.includes(c), `odak seti "${task}": tuval var (${c})`);
    ok(bases.includes(b), `odak seti "${task}": tablo var (${b})`);
  }
  const map = fs.readFileSync(path.join(root, 'docs/brain/MAP.md'), 'utf8');
  ok(/## Göreve göre odak/.test(map) && V.FOCUS_SETS.every(([t]) => map.includes(`| ${t} |`)), 'MAP: göreve göre odak tablosu üretilmiş');
  const arch = fs.readdirSync(path.join(root, 'docs/brain/decisions')).filter((f) => /^karar-\d{4}-\d{2}\.md$/.test(f));
  ok(arch.length > 0 && arch.every((f) => map.includes('file:' + f.replace(/\.md$/, ''))), 'G9: her karar arşivi ayına süzgeç satırı var');
  const g = JSON.parse(fs.readFileSync(path.join(root, '.obsidian/graph.json'), 'utf8')).colorGroups;
  const cs = g.map((x) => ({ q: x.query, c: rgb(x.color.rgb) }));
  const dark = Math.min(...cs.map((x) => contrast(x.c, [30, 30, 30])));
  const light = Math.min(...cs.map((x) => contrast(x.c, [255, 255, 255])));
  ok(dark >= 3, `G5: koyu temada her renk ≥ 3:1 (en düşük ${dark.toFixed(2)})`);
  ok(light >= 1.3, `G5: açık temada hiçbir renk görünmez değil (en düşük ${light.toFixed(2)})`);
  let min = 1e9; for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) min = Math.min(min, redmean(cs[i].c, cs[j].c));
  ok(min >= 40, `G5: renk grupları birbirinden ayrışıyor (en yakın çift ${min.toFixed(0)} ≥ 40)`);
  ok(labels.some((l) => l.startsWith("Hub'sız")), "G3: hub'sız sade grafik süzgeci var");
  const gb = V.graphBudget(root);
  ok(gb.notes > 100 && gb.edges > gb.notes && gb.hubShare >= 0 && gb.hubShare <= 100 && gb.hubs.length === 4, 'G6: grafik bütçesi ölçümü biçimi', JSON.stringify(gb));
  ok(gb.notes < V.GRAPH_BUDGET.notes * 1.5, 'G6: not sayısı bütçenin 1,5 katını aşmadı (aşarsa arşiv süzme kararı gerekir)', String(gb.notes));
  const lt = V.linkTriangle(root);
  ok(lt.total >= 40 && Array.isArray(lt.noDecision) && Array.isArray(lt.noDetail) && lt.noTest.length === 0, 'G7: bağlantı üçgeni raporu; her aksiyonun testi var', JSON.stringify({ n: lt.total, t: lt.noTest }));
  const onb = fs.readFileSync(path.join(root, 'docs/brain/ONBOARDING.md'), 'utf8');
  ok(/### Grafikte yönelmek/.test(onb) && /yerel grafik/.test(onb), 'G4: ONBOARDING yerel grafik rehberi');
  process.exit(fails ? 1 : 0);
})();
