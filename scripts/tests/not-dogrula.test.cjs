// "doğrulandı" işareti: yazım biçimi, tekrar çalıştırma, vault bloğunu bozmama, bekçinin bayatlık sayacına etkisi, sahip kontrolü saf işlevleri.
// Çalıştırma: node scripts/tests/not-dogrula.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);

(async () => {
  const { stamp } = await imp('scripts/not-dogrula.mjs');
  const a = stamp('# Not\n\nmetin\n', '01.01.2026');
  ok(/\n<!-- doğrulandı: 01\.01\.2026 -->\n$/.test(a), 'işaret sona yazılır');
  ok(stamp(a, '02.02.2026').match(/doğrulandı/g).length === 1 && stamp(a, '02.02.2026').includes('02.02.2026'), 'tekrar çalışınca güncellenir, çoğalmaz');
  const b = stamp('# Not\n\nmetin\n\n<!-- vault:links:start -->\n- x\n<!-- vault:links:end -->\n', '01.01.2026');
  ok(b.indexOf('doğrulandı') < b.indexOf('vault:links:start') && b.includes('<!-- vault:links:end -->'), 'üretilen bağlantı bloğunun önüne yazılır, blok bozulmaz');
  ok(stamp('a\r\nb\r\n', '01.01.2026').includes('\r\n<!-- doğrulandı') && !/[^\r]\n/.test(stamp('a\r\nb\r\n', '01.01.2026')), 'CRLF korunur');

  // bekçi: eski commit + işaret → bayat sayılmaz; işaretsiz eski not bayat
  const V = await imp('scripts/vault.mjs');
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-nd-'));
  const git = (...x) => execFileSync('git', x, { cwd: d, encoding: 'utf8', env: { ...process.env, GIT_AUTHOR_DATE: '2025-01-01T00:00:00', GIT_COMMITTER_DATE: '2025-01-01T00:00:00' } });
  fs.mkdirSync(path.join(d, 'docs/brain/actions'), { recursive: true });
  const w = (f, s) => fs.writeFileSync(path.join(d, f), s);
  w('docs/brain/actions/eski.md', '---\naction: eski\n---\n# eski\n');
  w('docs/brain/actions/dogru.md', '---\naction: dogru\n---\n# dogru\n');
  git('init', '-q'); git('config', 'user.email', 't@t.t'); git('config', 'user.name', 't'); git('add', '-A'); git('commit', '-qm', 'old');
  const now = new Date('2026-12-21T00:00:00Z');
  const files = ['docs/brain/actions/eski.md', 'docs/brain/actions/dogru.md'];
  let h = V.health(d, files, now);
  ok(h.stale.length === 2, 'işaretsiz eski notlar bayat', JSON.stringify(h.stale));
  w('docs/brain/actions/dogru.md', stamp(fs.readFileSync(path.join(d, 'docs/brain/actions/dogru.md'), 'utf8'), '20.12.2026'));
  h = V.health(d, files, now);
  ok(h.stale.length === 1 && h.stale[0].f.endsWith('eski.md'), 'doğrulandı işaretli not bayat sayılmaz');
  fs.rmSync(d, { recursive: true, force: true });

  // sahip kontrolü saf işlevleri
  const O = await imp('scripts/watch-owner-check.mjs');
  const owners = new Map([['a', ['x']], ['b', ['y']], ['c', ['y']], ['d', ['y']], ['e', ['y']]]);
  const edges = [['a', 'b'], ['a', 'c'], ['a', 'd'], ['e', 'b']];
  const s = O.suggest(owners, edges, 3);
  ok(s.length === 1 && s[0].file === 'a' && s[0].suggested === 'y', 'komşularının çoğu başka aksiyondaysa taşıma önerilir', JSON.stringify(s));
  ok(O.suggest(new Map([['a', ['x']], ['b', ['ui-design']], ['c', ['ui-design']], ['d', ['ui-design']]]), [['a', 'b'], ['a', 'c'], ['a', 'd']], 3).length === 0, 'genel hedefler (ui-design, i18n) önerilmez');
  const got = O.importsOf('src/a/x.ts', "import { y } from './y';\nconst z = import('../b/z');\nimport t from 'react';", (p) => p === 'src/a/y.ts' || p === 'src/b/z.tsx');
  ok(JSON.stringify(got) === JSON.stringify(['src/a/y.ts', 'src/b/z.tsx']), 'göreli import yolları çözülür, paket import\'ları atlanır', JSON.stringify(got));
  console.log(fails ? `\n${fails} hata` : '\nnot-dogrula testleri geçti');
})();
