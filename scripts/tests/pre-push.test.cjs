'use strict';
// Push öncesi Obsidian kancası: yalnız tuvalleri etkileyen değişiklikte tetiklenir, varsayılan KAPALI, kırpılma dışındaki hata push'u engellemez.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m) => { if (c) console.log('ok  ' + m); else { fails++; console.log('FAIL ' + m); } };
(async () => {
  const { touchesCanvas } = await import('file://' + path.join(ROOT, 'scripts', 'pre-push.mjs').replace(/\\/g, '/'));
  ok(touchesCanvas(['docs/brain/MAP.canvas']) && touchesCanvas(['scripts/vault.mjs']) && touchesCanvas(['scripts\\vault-lib.mjs']), 'tuval/üretici değişince tetiklenir');
  ok(!touchesCanvas(['src/App.tsx', 'README.md', 'docs/brain/actions/x.md']), 'ilgisiz değişiklikte tetiklenmez');
  const src = fs.readFileSync(path.join(ROOT, 'scripts', 'pre-push.mjs'), 'utf8');
  ok(/NOVA_PREPUSH_LIVE !== "1"[\s\S]{0,200}process\.exit\(0\)/.test(src), 'varsayılan kapalı: ortam değişkeni yoksa çıkış 0');
  ok(/r\.status === 1[\s\S]{0,160}process\.exit\(1\)/.test(src) && /r\.status !== 0\) console\.warn/.test(src), 'yalnız kırpılma (1) engeller; diğer hatalar uyarıdır');
  const hook = fs.readFileSync(path.join(ROOT, '.githooks', 'pre-push'), 'utf8');
  ok(hook.startsWith('#!/bin/sh') && /scripts\/pre-push\.mjs/.test(hook) && !/\r/.test(hook), 'kanca sh betiği, LF satır sonlu');
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  ok(pkg.scripts['hooks:install'] === 'git config core.hooksPath .githooks', 'hooks:install yalnız yerel git ayarını değiştirir');
  // Sahte repoda uçtan uca: ilgisiz push sessizce geçer
  const out = execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'pre-push.mjs')], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, NOVA_PREPUSH_LIVE: '' } });
  ok(typeof out === 'string', 'betik çalışır ve çıkış 0 döner');
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm pre-push testleri geçti');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
