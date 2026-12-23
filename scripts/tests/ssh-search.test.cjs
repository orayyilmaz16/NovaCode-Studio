'use strict';
// Uzak (SFTP) metin arama (21.12.2026): sahte SFTP ile; sınırlar, atlananlar, regex kapalı, bağlantı kopması, arayüz bağı.
const fs = require('fs');
const path = require('path');
const { searchRemote } = require('../../electron/remote/ssh-search.cjs');
const ROOT = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m) => { if (c) console.log('ok  ' + m); else { fails++; console.log('FAIL ' + m); } };

const D = 0o040000, F = 0o100000, L = 0o120000;
// ağaç: { '/w': { a.txt: 'metin', sub: {…}, ln: Symbol('lnk') } }
function fake(tree, log = []) {
  const get = (p) => p.split('/').filter(Boolean).reduce((n, k) => (n && typeof n === 'object' && !Buffer.isBuffer(n) ? n[k] : undefined), tree);
  return async (method, p) => {
    log.push(method + ' ' + p);
    const n = get(p);
    if (method === 'readdir') {
      if (!n || typeof n !== 'object') throw new Error('no-dir');
      return Object.entries(n).map(([filename, v]) => ({ filename, attrs: { mode: v === 'LINK' ? L : (typeof v === 'object' && !Buffer.isBuffer(v)) ? D : F, size: typeof v === 'string' ? Buffer.byteLength(v) : Buffer.isBuffer(v) ? v.length : 0 } }));
    }
    if (method === 'readFile') { if (typeof n !== 'string' && !Buffer.isBuffer(n)) throw new Error('no-file'); return Buffer.from(n); }
    throw new Error('unexpected ' + method);
  };
}
const vp = (p) => 'ssh://h1' + p;
const run = (tree, o = {}, log) => searchRemote({ call: fake(tree, log), root: '/w', virtualPath: vp, query: 'needle', ...o });

(async () => {
  const tree = { w: {
    'a.txt': 'x\nHas Needle here\ny', 'b.md': 'nothing',
    sub: { 'c.js': 'const needle = 1;\nneedle2', deep: { 'd.txt': 'a needle' } },
    node_modules: { 'm.js': 'needle' }, '.git': { cfg: 'needle' },
    '.env': 'needle=secret', 'id_rsa': 'needle', 'logo.png': 'needle', 'bin.dat': Buffer.from([110, 0, 110, 101, 101, 100, 108, 101]),
    ln: 'LINK',
  } };
  let r = await run(tree);
  const rels = r.results.map((h) => h.rel + ':' + h.line);
  ok(rels.join() === 'a.txt:2,sub/c.js:1,sub/c.js:2,sub/deep/d.txt:1', 'düz metin eşleşir (büyük/küçük harf duyarsız), yol ve satır doğru: ' + rels.join());
  ok(r.results[0].path === 'ssh://h1/w/a.txt', 'sonuç yolu sanal ssh:// yolu (arayüz fs:readFile ile açar)');
  ok(!r.results.some((h) => /node_modules|\.git|\.env|id_rsa|logo|bin\.dat/.test(h.rel)), 'node_modules, .git, gizli dosya, ikili uzantı ve NUL içerenler atlanır');
  const cs = await run(tree, { caseSensitive: true });
  ok(!cs.results.some((h) => h.rel === 'a.txt'), 'büyük/küçük harf duyarlı: "Needle" eşleşmez');
  const ww = await run(tree, { wholeWord: true });
  ok(ww.results.map((h) => h.rel + ':' + h.line).join() === 'a.txt:2,sub/c.js:1,sub/deep/d.txt:1', 'tam kelime: needle2 eşleşmez');
  const log = []; await run(tree, {}, log);
  ok(!log.some((l) => /ln$/.test(l) && l.startsWith('readFile')), 'sembolik bağ okunmaz');
  ok(!log.some((l) => /\.\./.test(l)) && log.every((l) => /^(readdir|readFile) \/w/.test(l)), 'her çağrı etkin klasörün altında');

  // sınırlar
  const big = { w: {} }; for (let i = 0; i < 50; i++) big.w['f' + i + '.txt'] = 'needle';
  const lim = await run(big, { limits: { files: 10 } });
  ok(lim.partial === true && lim.results.length <= 10, 'dosya sınırı aşılınca kısmi sonuç (partial)');
  const mx = await run(big, { maxResults: 5 });
  ok(mx.truncated === true && mx.results.length === 5, 'sonuç sınırı: kısaltıldı');
  const sz = await run({ w: { 'huge.txt': 'needle' + 'x'.repeat(2000) } }, { limits: { fileBytes: 100 } });
  ok(sz.results.length === 0, 'büyük dosya okunmaz');
  let t = 0; const slow = await run(big, { limits: { ms: 5 }, now: () => (t += 10) });
  ok(slow.partial === true, 'süre bütçesi aşılınca kısmi sonuç');
  const ac = new AbortController(); ac.abort();
  const ab = await run(tree, { signal: ac.signal });
  ok(ab.cancelled === true && ab.results.length === 0, 'iptal edilen arama boş ve cancelled döner');
  ok((await run(tree, { query: 'x'.repeat(301) })).results.length === 0 && (await run(tree, { query: '' })).results.length === 0, 'boş ya da 300 karakterden uzun sorgu reddedilir');
  const down = await searchRemote({ call: async () => { throw new Error('disconnected'); }, root: '/w', virtualPath: vp, query: 'needle' });
  ok(down.results.length === 0 && !down.error, 'bağlantı kopsa da özel durum sızmaz');

  // bağlantı: arayüz kancası ve kaynak kuralları
  const sshSrc = fs.readFileSync(path.join(ROOT, 'electron/remote/ssh.cjs'), 'utf8');
  const searchSrc = fs.readFileSync(path.join(ROOT, 'electron/workspace/search.cjs'), 'utf8');
  const mainSrc = fs.readFileSync(path.join(ROOT, 'electron-main.cjs'), 'utf8');
  ok(/async searchText\(opts\)[\s\S]*?searchRemote\(/.test(sshSrc) && /active\.root/.test(sshSrc.split('async searchText')[1].slice(0, 700)), 'ssh.cjs searchText yalnız etkin klasörde searchRemote çağırır');
  ok(/getSsh: \(\) => ssh/.test(mainSrc) && /remote-regex/.test(searchSrc) && /opts\.regex\) return \{ results: \[\], truncated: false, error: 'remote-regex'/.test(searchSrc), 'search:text uzak çalışma alanında yönlenir, regex reddedilir');
  const srSrc = fs.readFileSync(path.join(ROOT, 'electron/remote/ssh-search.cjs'), 'utf8');
  ok((srSrc.match(/new RegExp\(/g) || []).length === 1 && /needle\.replace\(/.test(srSrc), 'ssh-search: tek RegExp var (tam kelime), sorgu kaçışlanarak girer; kullanıcı regexi çalışmaz');
  const ui = fs.readFileSync(path.join(ROOT, 'src/components/SearchPanel.tsx'), 'utf8');
  ok(/setRemoteNote\(!!r\.partial \|\| r\.error === 'remote-regex'\)/.test(ui) && /searchRemoteLimit/.test(ui), 'arayüz kısmi sonuç / regex notunu gösterir');

  // sunucu kurulumu ortak modülde (scripts/ssh-testserver.cjs; ssh-live.cjs ve e2e-live.cjs `E2E_ONLY=ssh` kullanır)
  const live = fs.readFileSync(path.join(ROOT, 'scripts/ssh-live.cjs'), 'utf8') + fs.readFileSync(path.join(ROOT, 'scripts/ssh-testserver.cjs'), 'utf8');
  ok(/127\.0\.0\.1::2222/.test(live) && /crypto\.randomBytes\(12\)/.test(live) && /process\.on\('exit', \(\) => \{ if \(server\) server\.stop\(\)/.test(live) && /rm', '-f', name/.test(live), 'ssh:live yalnız 127.0.0.1 e açar, rastgele parola kullanır, kapsayıcıyı çıkışta siler');
  ok(!/console\.log\([^)]*\bpass\b/.test(live) && /Docker çalışmıyor[\s\S]*process\.exit\(0\)/.test(live), 'ssh:live parolayı yazdırmaz, Docker kapalıysa 0 ile atlar');
  ok(/"ssh:live": "node scripts\/ssh-live\.cjs"/.test(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')), 'ssh:live npm betiği tanımlı');
  const rs = fs.readFileSync(path.join(ROOT, 'docs/brain/details/remote-ssh-ozellikler.md'), 'utf8');
  ok(/## Uzak klasörde arama/.test(rs) && rs.indexOf('## Uzak klasörde arama') < rs.indexOf('vault:links:start'), 'remote-ssh ayrıntı notunda (details/remote-ssh-ozellikler) arama bölümü üretilen bloğun dışında (brain silmez)');
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm uzak arama testleri geçti');
  process.exit(fails ? 1 : 0);
})();
