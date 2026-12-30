#!/usr/bin/env node
// V8 yığın görüntüsü çözümleyici (sızıntı kök nedeni): iki görüntüde (ısınma, son) belgeden AYRILMIŞ (detached) DOM düğümlerini ada göre sayar,
// farkı ve en çok artan türün bir örneğinin TUTUCU yolunu (kökten düğüme) yazar. Salt okunur; görüntü dosyası cihazda kalır (içerik ağa gitmez).
//   node scripts/heap-detached.cjs <isinma.heapsnapshot> <son.heapsnapshot>      (görüntüler: electron memory-soak-desktop.cjs --snapshot <klasör>)
const fs = require('fs');

function load(file) {
  const j = JSON.parse(fs.readFileSync(file, 'utf8'));
  const m = j.snapshot.meta, nf = m.node_fields.length, ef = m.edge_fields.length;
  const col = (n) => m.node_fields.indexOf(n), ecol = (n) => m.edge_fields.indexOf(n);
  return { nodes: j.nodes, edges: j.edges, strings: j.strings, nf, ef, col, ecol, nodeTypes: m.node_types[0], edgeTypes: m.edge_types[0], count: j.snapshot.node_count };
}
/** Saf: görüntü → { ad: sayı } (detachedness === 2). */
function detachedCounts(g) {
  const out = {}, d = g.col('detachedness'), nm = g.col('name');
  for (let i = 0; i < g.count; i++) {
    if (g.nodes[i * g.nf + d] !== 2) continue;
    const k = g.strings[g.nodes[i * g.nf + nm]];
    out[k] = (out[k] || 0) + 1;
  }
  return out;
}
/** Saf: iki sayım tablosunun farkı, azalan sırada. */
function diffCounts(a, b) {
  return Object.keys(b).map((k) => [k, (b[k] || 0) - (a[k] || 0)]).filter(([, n]) => n > 0).sort((x, y) => y[1] - x[1]);
}
/** Ada göre bir detached düğümün tutucu yolu: kökten düğüme en kısa yol (zayıf kenarlar hariç). */
function retainerPath(g, targetName) {
  const d = g.col('detachedness'), nm = g.col('name'), ty = g.col('type'), ec = g.col('edge_count');
  let target = -1;
  for (let i = g.count - 1; i >= 0; i--) if (g.nodes[i * g.nf + d] === 2 && g.strings[g.nodes[i * g.nf + nm]] === targetName) { target = i; break; }
  if (target < 0) return [];
  const eType = g.ecol('type'), eName = g.ecol('name_or_index'), eTo = g.ecol('to_node');
  const first = new Array(g.count + 1); let acc = 0;
  for (let i = 0; i < g.count; i++) { first[i] = acc; acc += g.nodes[i * g.nf + ec]; } first[g.count] = acc;
  const prev = new Int32Array(g.count).fill(-2), via = new Array(g.count);
  const queue = [0]; prev[0] = -1;
  const weak = g.edgeTypes.indexOf('weak'), shortcut = g.edgeTypes.indexOf('shortcut');
  for (let qi = 0; qi < queue.length && prev[target] === -2; qi++) {
    const n = queue[qi];
    for (let e = first[n]; e < first[n + 1]; e++) {
      const t = g.edges[e * g.ef + eType];
      if (t === weak || t === shortcut) continue;
      const to = g.edges[e * g.ef + eTo] / g.nf;
      if (prev[to] !== -2) continue;
      prev[to] = n; via[to] = [g.edgeTypes[t], t === g.edgeTypes.indexOf('element') || t === g.edgeTypes.indexOf('hidden') ? String(g.edges[e * g.ef + eName]) : g.strings[g.edges[e * g.ef + eName]]];
      queue.push(to);
    }
  }
  const path = [];
  for (let n = target; n >= 0 && prev[n] !== -2; n = prev[n]) {
    path.push(`${g.nodeTypes[g.nodes[n * g.nf + ty]]} ${String(g.strings[g.nodes[n * g.nf + nm]]).slice(0, 60)}${via[n] ? `  ←[${via[n][0]}:${via[n][1]}]` : ''}`);
    if (prev[n] === -1) break;
  }
  return path.reverse();
}

function main(argv) {
  if (argv.length < 2) { console.error('kullanım: heap-detached.cjs <isinma.heapsnapshot> <son.heapsnapshot>'); process.exit(1); }
  const a = load(argv[0]), b = load(argv[1]);
  const ca = detachedCounts(a), cb = detachedCounts(b);
  const diff = diffCounts(ca, cb);
  console.log(`Detached düğüm: ısınma ${Object.values(ca).reduce((x, y) => x + y, 0)} → son ${Object.values(cb).reduce((x, y) => x + y, 0)}`);
  for (const [k, n] of diff.slice(0, 12)) console.log(`  +${String(n).padStart(5)}  ${k}`);
  if (diff[0]) { console.log(`\n"${diff[0][0]}" için tutucu yolu (kök → düğüm):`); for (const l of retainerPath(b, diff[0][0])) console.log('  ' + l); }
}
module.exports = { detachedCounts, diffCounts };
if (require.main === module) main(process.argv.slice(2));
