// scripts/doctor.mjs: saf denetim işlevleri ve gizli değer sızdırmama (GD2).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
(async () => {
  const f = path.join(__dirname, '..', 'doctor.mjs');
  const d = await import(pathToFileURL(f).href);
  ok(d.minMajor('>=24') === 24 && d.minMajor('^1') === 0 && d.minMajor(undefined) === 0, 'engines alt sınırı okunur');
  ok(d.checkNode('v24.1.0', '>=24').ok && !d.checkNode('v20.0.0', '>=24').ok, 'eski Node hata sayılır');
  const bad = d.trackedSecretNames(['src/a.ts', '.env', 'x/.env.local', '.env.example', 'keys/server.pem', 'id_rsa', 'a/credentials.json', 'docs/env.md']);
  ok(bad.join() === '.env,x/.env.local,keys/server.pem,id_rsa,a/credentials.json', 'gizli dosya adları bulunur, örnek/şablon ve belge değil');
  const src = fs.readFileSync(f, 'utf8');
  ok(!/readFileSync\([^)]*\.env/.test(src) && !/fetch\(|https?:\/\//.test(src.replace(/127\.0\.0\.1/g, '')), 'gizli dosya içeriği okunmaz, ağa çıkmaz');
  ok(JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'package.json'), 'utf8')).scripts.doctor === 'node scripts/doctor.mjs', 'npm run doctor tanımlı');
  console.log(`doctor: ${n} denetim geçti`);
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
