'use strict';
// Disk kullanımı paneli (PF5): uygulamanın kendi veri klasörü altındaki SABİT bir alt klasör listesinin boyutunu ölçer.
// Yalnız etiket + bayt + dosya sayısı döner; yol, dosya adı ya da içerik yok. Salt okunur (silme yok); sembolik bağ izlenmez.
// Derinlik ve dosya sayısı sınırlıdır (çok büyük klasörde "kesildi" işareti döner). Veri cihazdan çıkmaz.
const fs = require('fs');
const path = require('path');

const TARGETS = [
  { key: 'history', dir: 'local-history' },
  { key: 'extensions', dir: 'extensions' },
  { key: 'v8cache', dir: 'v8-cache' },
  { key: 'cache', dir: 'Cache' },
  { key: 'codeCache', dir: 'Code Cache' },
  { key: 'gpuCache', dir: 'GPUCache' }
];
const MAX_FILES = 20000;
const MAX_DEPTH = 8;

function measureDir(root) {
  let bytes = 0; let files = 0; let truncated = false;
  const walk = (d, depth) => {
    if (truncated) return;
    let ents;
    try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      if (files >= MAX_FILES || depth > MAX_DEPTH) { truncated = true; return; }
      const p = path.join(d, e.name);
      if (e.isSymbolicLink()) continue;
      if (e.isDirectory()) walk(p, depth + 1);
      else if (e.isFile()) { try { bytes += fs.statSync(p).size; files += 1; } catch { /* okunamayan atlanır */ } }
    }
  };
  walk(root, 0);
  return { bytes, files, truncated };
}

/** @param {string} base uygulama veri klasörü (userData) */
function measure(base) {
  if (typeof base !== 'string' || !base) return { items: [], totalBytes: 0 };
  const items = [];
  for (const t of TARGETS) {
    const dir = path.join(base, t.dir);
    let ok = false;
    try { ok = fs.statSync(dir).isDirectory(); } catch { ok = false; }
    if (!ok) continue;
    items.push({ key: t.key, ...measureDir(dir) });
  }
  items.sort((a, b) => b.bytes - a.bytes);
  return { items, totalBytes: items.reduce((s, x) => s + x.bytes, 0) };
}

module.exports = { measure, measureDir, TARGETS, MAX_FILES };
