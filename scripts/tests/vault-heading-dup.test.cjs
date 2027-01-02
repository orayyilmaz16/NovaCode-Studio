// Kasa bloğu dışında kalmış eski "Bağlantılar (otomatik)" kopyası olmamalı: silinen notlara bağlantı tutup brain:check'i kırıyordu.
const fs = require('node:fs');
const path = require('node:path');
let bad = 0;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.md') ? [path.join(d, e.name)] : []));
for (const f of walk(path.join(__dirname, '..', '..', 'docs', 'brain'))) {
  const L = fs.readFileSync(f, 'utf8').split(/\r?\n/);
  const m = L.findIndex((x) => x.includes('vault:links:start'));
  if (m < 0) continue;
  const h = L.findIndex((x) => x.startsWith('## Bağlantılar (otomatik)'));
  if (h >= 0 && h < m) { bad++; console.log('FAIL blok dışı eski bağlantı bölümü:', path.relative(process.cwd(), f)); }
}
if (bad) process.exit(1);
console.log('ok   kasa bloğu dışında eski "Bağlantılar (otomatik)" bölümü yok');
