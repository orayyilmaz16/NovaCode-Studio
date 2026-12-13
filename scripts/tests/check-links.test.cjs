// Dış bağlantı denetimi (scripts/check-links.mjs): adres çıkarma, sınıflandırma, HEAD→GET yedeği, yeniden deneme, giriş gerektiren sayfalar,
// ve haftalık iş akışı. Ağa ÇIKMAZ (sahte fetch). Çalıştırma: node scripts/tests/check-links.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');

(async () => {
  const L = await import(pathToFileURL(path.join(root, 'scripts/check-links.mjs')).href);

  // ---- adres çıkarma
  const txt = [
    'Bkz https://obsidian.md/download, (https://ollama.com/library) ve [x](https://open-vsx.org/?q=a).',
    'Sonda noktalama: https://github.com/a/b/releases.',
    'Parça: https://docs.example.com/x#bolum ve tekrar https://obsidian.md/download',
    'Yer tutucu: https://stats.<alan-adi>/v1 https://{host}/x https://$HOST/y https://api.example.com/z',
    'Yerel: http://localhost:3000/x http://127.0.0.1:8788/v1/ingest https://192.168.1.5/a https://app.local/x',
    'Kısaltılmış: https://github.com/orayy…/x',
  ].join('\n');
  const u = L.extractUrls(txt);
  const set = new Set(u);
  const hostOf = (x) => new URL(x).hostname;
  ok(set.has('https://obsidian.md/download') && set.has('https://ollama.com/library') && u.some((x) => hostOf(x) === 'open-vsx.org' && new URL(x).search === '?q=a'), 'adres: düz, parantezli ve Markdown bağlantıdaki adresler çıkar');
  ok(set.has('https://github.com/a/b/releases') && !u.some((x) => /releases\.$/.test(x)), 'adres: sondaki noktalama kırpılır');
  ok(u.filter((x) => x === 'https://obsidian.md/download').length === 1 && set.size === u.length, 'adres: tekrar eden adres tek sayılır');
  ok(!u.some((x) => /[<{$]/.test(x) || /example\.|localhost|127\.|192\.168|\.local|…/.test(x)), 'adres: yer tutucu, örnek alan adı, yerel/özel adres ve kısaltılmış adres atlanır', u.join(' '));
  ok(L.extractUrls('https://a.com/x#frag')[0] === undefined || L.extractUrls('https://docs.real.dev/x#frag')[0] === 'https://docs.real.dev/x', 'adres: parça (#bölüm) atılır');

  // ---- sınıflandırma
  ok(L.classify(200) === 'ok' && L.classify(301) === 'ok', 'sınıf: 2xx/3xx ok');
  ok(L.classify(404) === 'kırık' && L.classify(410) === 'kırık', 'sınıf: 404/410 kırık');
  ok(L.classify(403) === 'uyarı' && L.classify(429) === 'uyarı' && L.classify(503) === 'uyarı' && L.classify(999) === 'uyarı', 'sınıf: bot engeli ve 5xx yalnız uyarı (işi kırmaz)');
  ok(L.classify(0, 'getaddrinfo ENOTFOUND x.dev') === 'kırık' && L.classify(0, 'ETIMEDOUT') === 'uyarı' && L.classify(0, 'The operation was aborted due to timeout') === 'uyarı', 'sınıf: DNS yok kırık, zaman aşımı uyarı');

  // ---- HEAD → GET yedeği ve yeniden deneme (sahte fetch)
  const calls = [];
  const mk = (fn) => async (url, o) => { calls.push(`${o.method} ${url}`); return fn(url, o); };
  const resp = (status) => ({ status, body: { cancel: async () => {} } });
  let r = await L.checkUrl('https://a.dev/x', { fetchFn: mk((url, o) => resp(o.method === 'HEAD' ? 405 : 200)) });
  ok(r.cls === 'ok' && calls.join() === 'HEAD https://a.dev/x,GET https://a.dev/x', 'HEAD 405 → GET ile doğrulanır', calls.join());
  calls.length = 0;
  r = await L.checkUrl('https://a.dev/y', { fetchFn: mk(() => resp(404)) });
  ok(r.cls === 'kırık' && r.status === 404 && calls.length === 1, '404 kesin sonuç: yeniden denenmez (tek istek)', calls.join());
  calls.length = 0;
  let n = 0;
  r = await L.checkUrl('https://a.dev/z', { fetchFn: mk(() => resp(++n === 1 ? 503 : 200)) });
  ok(r.cls === 'ok' && calls.length === 2, 'geçici 503 bir kez yeniden denenir ve düzelirse ok', calls.join());
  r = await L.checkUrl('https://a.dev/t', { fetchFn: mk(() => { const e = new Error('fetch failed'); e.cause = { code: 'ETIMEDOUT' }; throw e; }), retries: 0 });
  ok(r.cls === 'uyarı' && /ETIMEDOUT/.test(r.error), 'ağ hatası uyarıdır (kırık değil), neden raporlanır', JSON.stringify(r));
  r = await L.checkUrl('https://yok.dev/', { fetchFn: mk(() => { const e = new Error('fetch failed'); e.cause = { code: 'ENOTFOUND' }; throw e; }), retries: 0 });
  ok(r.cls === 'kırık', 'DNS çözülemeyen adres kırık');
  r = await L.checkUrl('https://github.com/users/biri/projects/2', { fetchFn: mk(() => resp(404)) });
  ok(r.cls === 'uyarı', 'giriş gerektiren GitHub proje sayfasının anonim 404\'ü kırık sayılmaz (yanlış alarm yok)');
  r = await L.checkUrl('https://github.com/biri/depo/issues/99999', { fetchFn: mk(() => resp(404)) });
  ok(r.cls === 'kırık', 'normal GitHub sayfası 404 → kırık');
  // istek başlıkları: genel User-Agent, çerez/kimlik yok
  let hdr = null;
  await L.checkUrl('https://a.dev/h', { fetchFn: async (url, o) => { hdr = o.headers; return resp(200); } });
  ok(hdr['user-agent'] === 'nova-linkcheck/1.0' && !Object.keys(hdr).some((k) => /cookie|authorization|token/i.test(k)), 'istek: genel User-Agent, çerez/yetki başlığı yok (gizlilik)', JSON.stringify(hdr));

  // ---- eşzamanlılık sınırı ve sıra
  let live = 0, peak = 0;
  const slow = async () => { live++; peak = Math.max(peak, live); await new Promise((s) => setTimeout(s, 10)); live--; return resp(200); };
  const all = await L.checkAll(Array.from({ length: 12 }, (_, i) => `https://h${i}.dev/`), { fetchFn: slow }, 3);
  ok(all.length === 12 && all.every((x, i) => x.url === `https://h${i}.dev/`) && peak <= 3, 'checkAll: sıra korunur, eşzamanlılık sınırına uyar', `peak=${peak}`);

  // ---- toplama ve rapor
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-links-'));
  const W = (f, t) => { fs.mkdirSync(path.join(tmp, path.dirname(f)), { recursive: true }); fs.writeFileSync(path.join(tmp, f), t); };
  W('README.md', 'https://real.dev/a'); W('docs/wiki/Home.md', 'https://real.dev/a https://other.dev/b');
  W('docs/brain/actions/x.md', 'https://third.dev/c'); W('docs/brain/LOG.md', 'https://skip.dev/log'); W('docs/brain/decisions/karar-2026-11.md', 'https://old.dev/gone');
  W('node_modules/p/README.md', 'https://nm.dev/x'); W('src/a.ts', '// https://code.dev/x');
  const where = L.collect(tmp);
  ok([...where.keys()].sort().join() === 'https://other.dev/b,https://real.dev/a,https://third.dev/c', 'toplama: README/wiki/brain taranır; LOG, karar arşivi, node_modules ve kod atlanır', [...where.keys()].join());
  ok([...where.get('https://real.dev/a')].sort().join() === 'README.md,docs/wiki/Home.md', 'toplama: adres → bulunduğu dosyalar');
  const md = L.toMarkdown([{ url: 'https://real.dev/a', status: 404, cls: 'kırık' }, { url: 'https://other.dev/b', status: 403, cls: 'uyarı' }, { url: 'https://third.dev/c', status: 200, cls: 'ok' }], where);
  ok(/3 adres: 1 ok, 1 kırık, 1 uyarı/.test(md) && /## Kırık[\s\S]*real\.dev\/a[\s\S]*`README\.md`/.test(md) && /## Uyarı/.test(md), 'rapor: sayılar, kırık ve uyarı tabloları, bulunduğu dosya');
  fs.rmSync(tmp, { recursive: true, force: true });

  // ---- süreç: --list ağa çıkmaz, çıkış 0
  const r2 = spawnSync(process.execPath, [path.join(root, 'scripts/check-links.mjs'), '--list'], { cwd: root, encoding: 'utf8', timeout: 30000 });
  ok(r2.status === 0 && /^https:\/\//m.test(r2.stdout), 'süreç: --list adresleri yazar (ağsız), çıkış 0', r2.stderr);
  ok(!/<|\{|localhost/.test(r2.stdout), 'gerçek depoda toplanan adreslerde yer tutucu/yerel adres yok');

  // ---- iş akışı ve bağlantılar
  const wf = fs.readFileSync(path.join(root, '.github/workflows/link-check.yml'), 'utf8');
  ok(/cron:\s*"\d+ \d+ \* \* 1"/.test(wf) && /workflow_dispatch/.test(wf), 'iş akışı: haftalık (Pazartesi) ve elle tetiklenir');
  ok(/permissions:\s*\n\s*contents:\s*read/.test(wf) && !/secrets\.|write/.test(wf) && /persist-credentials:\s*false/.test(wf), 'iş akışı: yalnız okuma izni, gizli anahtar yok, kimlik bilgisi kalıcı değil');
  ok(/uses: actions\/checkout@[0-9a-f]{40}/.test(wf) && /uses: actions\/setup-node@[0-9a-f]{40}/.test(wf), 'iş akışı: eylemler tam SHA ile sabitli (tedarik zinciri)');
  ok(/check-links\.mjs --summary "\$GITHUB_STEP_SUMMARY"/.test(wf), 'iş akışı: sonuç iş özetine yazılır');
  ok(/"Dış bağlantı denetimi"/.test(fs.readFileSync(path.join(root, '.github/workflows/ci-failure-issue.yml'), 'utf8')), 'kırık bağlantı koşusu otomatik issue akışına bağlı');
  ok(JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).scripts['links:check'] === 'node scripts/check-links.mjs', 'npm run links:check tanımlı');

  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm dış bağlantı testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
