// Tedarik zinciri (PROJE-YOL-HARITASI C5): kurulum betiği taşıyan paketler scripts/install-scripts-baseline.json'da NEDENİYLE kayıtlı olmalı.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
const base = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'install-scripts-baseline.json'), 'utf8'));
const known = Object.keys(base).filter((k) => !k.startsWith('_'));
const names = [...new Set(Object.entries(lock.packages).filter(([k, v]) => k && v.hasInstallScript).map(([k]) => k.replace(/^.*node_modules\//, '')))];
const fresh = names.filter((n) => !known.includes(n));
ok(fresh.length === 0, 'kurulum betiği taşıyan her paket kayıtlı; yeni olan: ' + fresh.join(', '));
const stale = known.filter((n) => !names.includes(n));
ok(stale.length === 0, 'kayıtta bayat paket yok: ' + stale.join(', '));
ok(known.every((k) => typeof base[k] === 'string' && base[k].length >= 12), 'her kayıtta açıklayıcı neden var');
const ci = fs.readFileSync(path.join(root, '.github', 'workflows', 'ci-cd.yml'), 'utf8');
const installs = ci.split('\n').filter((l) => /\bnpm ci\b/.test(l) && !/^\s*#/.test(l));
ok(installs.length > 0 && installs.some((l) => l.includes('--ignore-scripts')), 'ci-cd.yml sürüm/paket işinde npm ci --ignore-scripts kullanılır');
process.exit(fails ? 1 : 0);
