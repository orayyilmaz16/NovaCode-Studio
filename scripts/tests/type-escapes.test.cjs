// Tip güvenliği tabanı (PROJE-YOL-HARITASI E1): src/ altında `any`, `as unknown as`, `@ts-ignore/@ts-expect-error/@ts-nocheck` sayısı tabanı aşmaz.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const base = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'type-escapes-baseline.json'), 'utf8'));
const walk = (d, out = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, out); else if (/\.(ts|tsx)$/.test(e.name) && !/\.d\.ts$/.test(e.name)) out.push(p); } return out; };
const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
const cnt = { any: 0, asUnknownAs: 0, tsIgnore: 0 };
for (const f of walk(path.join(root, 'src'))) {
  const raw = fs.readFileSync(f, 'utf8');
  cnt.tsIgnore += (raw.match(/@ts-(ignore|expect-error|nocheck)/g) || []).length;
  const t = strip(raw);
  cnt.any += (t.match(/:\s*any\b|\bas any\b|<any>/g) || []).length;
  cnt.asUnknownAs += (t.match(/\bas unknown as\b/g) || []).length;
}
for (const k of Object.keys(cnt)) {
  ok(cnt[k] <= base[k], `${k}: ${cnt[k]} ≤ taban ${base[k]}`);
  if (cnt[k] < base[k]) console.log(`not  ${k} tabandan az (${cnt[k]} < ${base[k]}): scripts/type-escapes-baseline.json tabanını düşür`);
}
process.exit(fails ? 1 : 0);
