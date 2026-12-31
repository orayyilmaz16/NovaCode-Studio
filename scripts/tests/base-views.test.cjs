// Kasa.base görünümleri ve PANO açıklamaları (T2, T4, T5, T7, T8): formülsüz, adlar tekil, dosya = tohum, her tabloya amaç satırı.
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const V = await import(pathToFileURL(path.join(root, 'scripts/vault.mjs')).href);
  const file = fs.readFileSync(path.join(root, 'docs/brain/bases/Kasa.base'), 'utf8').replace(/\r\n/g, '\n');
  ok(file === V.KASA_BASE, 'Kasa.base dosyası tohumla aynı (tohum değişince dosya yeniden yazılmalı)');
  const names = [...file.matchAll(/^ {4}name: (.+)$/gm)].map((m) => m[1]);
  ok(names.length >= 14 && new Set(names).size === names.length, `görünüm adları tekil (${names.length})`, names.join(' | '));
  ok(!/formula/i.test(file), 'T7: Base görünümlerinde formül yok (bozuk formül ölçülemez)');
  ok(names.some((n) => /^Kararlar \(güncel/.test(n)) && /DECISIONS/.test(file), 'T2: güncel + arşiv karar görünümü');
  ok(names.some((n) => /^Boyut bütçesi/.test(n)) && /file\.size > 14000/.test(file), 'T5: boyut bütçesi görünümü');
  ok(names.includes('Test kapsamı') && /enforcedBy/.test(file) && /watches/.test(file), 'T4: test kapsam görünümü enforcedBy ve watches sütunlarıyla');
  const pano = fs.readFileSync(path.join(root, 'docs/brain/PANO.md'), 'utf8');
  const bases = fs.readdirSync(path.join(root, 'docs/brain/bases')).filter((f) => f.endsWith('.base'));
  ok(bases.every((b) => V.BASE_PURPOSE[b] && V.BASE_PURPOSE[b].includes('Ne zaman:')), 'T8: her Base için amaç ve "Ne zaman" cümlesi tanımlı', bases.filter((b) => !V.BASE_PURPOSE[b]).join(', '));
  ok(bases.every((b) => pano.includes(V.BASE_PURPOSE[b])), 'T8: PANO her tablonun altında amaç satırını gösterir');
  process.exit(fails ? 1 : 0);
})();
