// Obsidian kasa bağlantı sistemi testleri: scripts/vault-lib.mjs (bağlantı çözümü, grafik, blok) ve scripts/vault.mjs
// (sahte kasada uçtan uca üretim, idempotentlik, harita, dizinler, wiki dil geçişi, grafik ayarı) + gerçek depo tek parça mı.
// Çalıştırma: node scripts/tests/vault.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');

(async () => {
  const L = await import(pathToFileURL(path.join(root, 'scripts/vault-lib.mjs')).href);
  const V = await import(pathToFileURL(path.join(root, 'scripts/vault.mjs')).href);

  // ---- bağlantı ayıklama
  const links = L.extractLinks([
    'Bak [[BRAIN]], [[actions/audit|denetim]], [[STATE#IPC]] ve ![[gomulu]].',
    '[Kurulum](Kurulum) [notlar](../../release-notes/v1.0.0.md) [boşluk](Yeni%20Not.md) [dış](https://x.example) [e](mailto:a@b.c) [başlık](#bolum)',
    '`[[kodda]]` ve ```\n[[blokta]]\n``` <!-- [[yorumda]] --> ![resim](img/a.png)',
  ].join('\n'));
  const T = links.map((l) => `${l.kind}:${l.target}`);
  ok(['wiki:BRAIN', 'wiki:actions/audit', 'wiki:STATE', 'wiki:gomulu'].every((x) => T.includes(x)), 'wikilink: takma ad, başlık, gömme ayıklanır', T.join());
  ok(T.includes('md:Kurulum') && T.includes('md:../../release-notes/v1.0.0.md') && T.includes('md:Yeni Not.md'), 'markdown bağlantıları (göreli, %20 çözülür)', T.join());
  ok(!T.some((x) => /kodda|blokta|yorumda|https|mailto|#bolum/.test(x)), 'kod, yorum, dış ve sayfa içi bağlantılar sayılmaz', T.join());

  // ---- çözüm
  const files = ['README.md', 'durum.d/README.md', 'docs/brain/BRAIN.md', 'docs/brain/AUDIT.md', 'docs/brain/actions/audit.md', 'docs/wiki/Kurulum.md', 'release-notes/v1.0.0.md', 'Yeni Not.md'];
  const idx = L.makeIndex(files);
  const r = (from, kind, target) => L.resolveLink(idx, from, { kind, target });
  ok(r('docs/wiki/Kurulum.md', 'wiki', 'BRAIN').file === 'docs/brain/BRAIN.md', 'ad tek: doğrudan çözülür');
  ok(r('x.md', 'wiki', 'actions/audit').file === 'docs/brain/actions/audit.md' && r('x.md', 'wiki', 'brain/AUDIT').file === 'docs/brain/AUDIT.md', 'yol soneki belirsizliği giderir (audit ≠ AUDIT)');
  ok(!!r('x.md', 'wiki', 'audit').ambiguous && !!r('x.md', 'wiki', 'README').ambiguous, 'büyük/küçük harf duyarsız aynı ad: belirsiz');
  ok(r('docs/brain/BRAIN.md', 'md', '../../release-notes/v1.0.0.md').file === 'release-notes/v1.0.0.md' && r('docs/brain/MAP.md', 'md', '../../README.md').file === 'README.md', 'göreli markdown bağlantısı (kök README dahil)');
  ok(r('docs/wiki/SSS.md', 'md', 'Kurulum').file === 'docs/wiki/Kurulum.md', 'uzantısız wiki bağlantısı ([metin](Sayfa))');
  ok(r('a.md', 'md', 'img/a.png').asset === true && r('a.md', 'wiki', 'yok').unresolved === true, 'ek dosya ve çözülemeyen');

  // ---- grafik
  const docs = { 'a.md': '[[b]]', 'b.md': '[c](c.md)', 'c.md': '', 'd.md': '[[e]]', 'e.md': '', 'f.md': '' };
  const g = L.buildGraph(Object.keys(docs), (f) => docs[f]);
  ok(g.components.length === 3 && g.components[0].length === 3 && g.orphans.join() === 'f.md', 'bileşenler ve yetim not', JSON.stringify(g.components));
  ok([...L.reachable(g, ['a.md'])].sort().join() === 'a.md,b.md,c.md', 'yönlü erişilebilirlik');

  // ---- blok ve ön yazı
  const once = L.upsertBlock('Metin\n', 'x', 'gövde 1');
  ok(/<!-- x:start -->\ngövde 1\n<!-- x:end -->/.test(once) && L.upsertBlock(once, 'x', 'gövde 1') === once, 'blok ekleme idempotent');
  ok(L.upsertBlock(once, 'x', 'gövde 2').includes('gövde 2') && !L.upsertBlock(once, 'x', 'gövde 2').includes('gövde 1'), 'blok yerinde değişir');
  ok(L.removeBlock(once, 'x').trim() === 'Metin', 'blok kaldırma');
  const fm = L.frontmatter('---\naction: mcp\nreads: [BRAIN, "STATE"]\ntriggers: ["mcp", "bağlayıcı"]\n---\n# x');
  ok(fm.action === 'mcp' && fm.reads.join() === 'BRAIN,STATE' && fm.triggers[1] === 'bağlayıcı', 'ön yazı dizi/metin');
  const acts = [{ name: 'mcp', triggers: ['mcp', 'bağlayıcı'] }, { name: 'i18n', triggers: ['i18n', 'çeviri'] }, { name: 'git-github', triggers: ['git github', 'İŞLEME'] }];
  ok(L.matchActions('MCP kenar çubuğu ve çeviri', acts).join() === 'i18n,mcp', 'tetikleyici eşleşmesi (büyük/küçük harf, puan sırası)');
  ok(L.matchActions('işleme hatası', acts).join() === 'git-github', 'Türkçe İ/i duyarsız');
  ok(L.matchActions('sohbetmcp yok', acts).length === 0, 'sözcük ortasında eşleşmez');

  // ---- sahte kasada uçtan uca
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-vault-'));
  const W = (f, t) => { fs.mkdirSync(path.join(tmp, path.dirname(f)), { recursive: true }); fs.writeFileSync(path.join(tmp, f), t); };
  W('README.md', '# Proje\n');
  W('AGENT.md', '# Ajan\n');
  W('CHANGELOG.md', '# Değişiklikler\n');
  W('docs/brain/BRAIN.md', '# Beyin\n[[mcp]] [[i18n]]\n');
  W('docs/brain/DECISIONS.md', '# Kararlar\n');
  W('docs/brain/VERSIONS.md', '| v | n |\n|---|---|\n| 1.0.0 | [v1.0.0](../../release-notes/v1.0.0.md) |\n');
  W('docs/brain/actions/mcp.md', '---\naction: mcp\npurpose: MCP\nreads: [BRAIN, i18n]\nwrites: [DECISIONS]\ntriggers: ["mcp", "bağlayıcı"]\n---\n# MCP\n');
  W('docs/brain/actions/i18n.md', '---\naction: i18n\npurpose: dil\nreads: [BRAIN]\nwrites: [DECISIONS]\ntriggers: ["çeviri"]\n---\r\n# i18n\r\n'); // CRLF korunmalı
  W('docs/brain/actions/obsidian.md', '---\naction: obsidian\npurpose: kasa\nreads: [BRAIN]\nwrites: [DECISIONS]\n---\n# Kasa\n');
  W('docs/brain/actions/wiki.md', '---\naction: wiki\npurpose: wiki\nreads: [BRAIN]\nwrites: []\n---\n# Wiki\n');
  W('durum.d/README.md', '# Durum\nAçıklama.\n');
  W('durum.d/20261212-084313-mcp-kenar-75bf.md', '- 12.12.2026: MCP kenar çubuğu yenilendi.\n');
  W('changelog.d/README.md', '# Parçalar\n');
  W('changelog.d/20261212-084313-ceviri-1234.md', '### tr\n\n- [fix] **Çeviri düzeltmesi:** metin\n\n### en\n\n- [fix] **Translation fix:** text\n');
  W('docs/wiki/Home.md', '# Ana\n[English](Home-EN) [Kurulum](Kurulum)\n');
  W('docs/wiki/Home-EN.md', '# Home\n[Türkçe](Home) [Installation](Installation)\n');
  W('docs/wiki/Kurulum.md', '# Kurulum\n');
  W('docs/wiki/Installation.md', '# Installation\n');
  W('release-notes/v1.0.0.md', '# v1.0.0\n');
  W('server/deploy/README.md', '# Dağıtım\n');
  W('notlar/yeni-fikir.md', '# Yeni fikir\n');
  const list = () => {
    const out = [];
    (function walk(d) { for (const e of fs.readdirSync(path.join(tmp, d), { withFileTypes: true })) { const p = d ? `${d}/${e.name}` : e.name; if (e.isDirectory()) walk(p); else if (p.endsWith('.md')) out.push(p); } })('');
    return out.sort();
  };
  const run = () => V.plan({ root: tmp, files: list(), read: (f) => fs.readFileSync(path.join(tmp, f), 'utf8') });
  const p1 = run();
  ok(p1.writes.has('docs/brain/MAP.md') && p1.writes.has('durum.d/README.md') && p1.writes.has('docs/wiki/Kurulum.md'), 'ilk çalıştırma: harita, dizin ve wiki blokları üretilir');
  for (const [f, t] of p1.writes) W(f, t);
  const p2 = run();
  ok(p2.writes.size === 0, 'ikinci çalıştırma hiçbir şey yazmaz (idempotent, Obsidian gereksiz yeniden indekslemez)', [...p2.writes.keys()].join());
  ok(V.problems(p2).length === 0 && p2.graph.components.length === 1 && p2.graph.orphans.length === 0, 'üretimden sonra tek parça, yetim yok', V.problems(p2).join(' | '));
  const rd = (f) => fs.readFileSync(path.join(tmp, f), 'utf8');
  const map = rd('docs/brain/MAP.md');
  ok(/\[README\]\(\.\.\/\.\.\/README\.md\)/.test(map), 'haritada kök README göreli bağlantıyla (aynı adlı README\'ler belirsiz kalmaz)');
  ok(/## Diğer notlar[\s\S]*\[\[yeni-fikir\]\]/.test(map), 'haritadan erişilemeyen yeni not "Diğer notlar" altına kendiliğinden düşer');
  ok(/\[\[v1\.0\.0\]\]/.test(map) && /\[\[Home\]\]/.test(map) && /\[\[Home-EN\]\]/.test(map), 'harita sürümleri ve wiki TR/EN girişlerini bağlar');
  const durum = rd('durum.d/README.md');
  ok(/Açıklama\./.test(durum) && /\[\[20261212-084313-mcp-kenar-75bf\|12\.12\.2026 · mcp-kenar\]\] → \[\[mcp\]\]/.test(durum), 'durum dizini: elle metin korunur, not tarih·ad ile ve ilgili aksiyona bağlı', durum);
  ok(/fix · Çeviri düzeltmesi\]\] → \[\[i18n\]\]/.test(rd('changelog.d/README.md')), 'changelog dizini: etiket · başlık, tetikleyiciyle ilgili aksiyon');
  const mcp = rd('docs/brain/actions/mcp.md');
  ok(/\*\*Okur:\*\* \[\[BRAIN\]\] · \[\[i18n\]\]/.test(mcp) && /\*\*Yazar:\*\* \[\[DECISIONS\]\]/.test(mcp), 'aksiyon: reads/writes gerçek bağlantı olur');
  ok(/vault:links:start/.test(rd('docs/brain/actions/i18n.md')) && /\r\n/.test(rd('docs/brain/actions/i18n.md')) && !/[^\r]\n<!-- vault/.test(rd('docs/brain/actions/i18n.md')), 'CRLF dosyada satır sonu korunur');
  ok(/🌐 \[English\]\(Installation\)/.test(rd('docs/wiki/Kurulum.md')) && /🌐 \[Türkçe\]\(Kurulum\)/.test(rd('docs/wiki/Installation.md')), 'wiki TR ↔ EN dil geçişi (GitHub wiki biçimi)');
  ok(/\*\*Kullanıcı belgesi:\*\* \[\[Home\]\] · \[\[Home-EN\]\]/.test(rd('docs/brain/actions/wiki.md')), 'aksiyon → ilgili wiki sayfaları (çiftiyle)');
  // Yeni not eklenince sistem kendini günceller
  W('durum.d/20261213-000000-ceviri-notu-abcd.md', '- 13.12.2026: çeviri anahtarları eklendi.\n');
  const p3 = run();
  ok(p3.writes.size === 1 && p3.writes.has('durum.d/README.md') && /13\.12\.2026 · ceviri-notu\]\] → \[\[i18n\]\]/.test(p3.writes.get('durum.d/README.md')), 'yeni durum notu: yalnız dizin güncellenir ve aksiyona bağlanır', [...p3.writes.keys()].join());
  // Eski blok denetimde hata
  W('docs/brain/actions/mcp.md', mcp.replace('[[i18n]]', 'eski'));
  ok(V.problems(run()).some((e) => /eski: docs\/brain\/actions\/mcp\.md/.test(e)), 'elle bozulan blok denetimde hata verir');
  fs.rmSync(tmp, { recursive: true, force: true });

  // ---- grafik ayarı (yönetilen anahtarlar, kullanıcı ayarı korunur)
  const tmp2 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-vault-g-'));
  fs.mkdirSync(path.join(tmp2, '.obsidian'));
  fs.writeFileSync(path.join(tmp2, '.obsidian/graph.json'), JSON.stringify({ scale: 0.5, repelStrength: 3, search: '-path:x', colorGroups: [] }));
  fs.writeFileSync(path.join(tmp2, 'a.md'), '# a\n');
  const pg = V.plan({ root: tmp2, files: ['a.md'], read: (f) => fs.readFileSync(path.join(tmp2, f), 'utf8') });
  const gj = JSON.parse(pg.writes.get('.obsidian/graph.json'));
  ok(gj.scale === 0.5 && gj.repelStrength === 3 && gj.search === '' && gj.colorGroups.length === V.GRAPH_MANAGED.colorGroups.length, 'graph.json: renk grupları/filtre yönetilir, yakınlaştırma ve kuvvetler korunur');
  ok(gj.colorGroups[0].query === 'file:MAP' && gj.colorGroups.findIndex((c) => c.query === 'path:docs/brain/actions') < gj.colorGroups.findIndex((c) => c.query === 'path:docs/brain'), 'renk grubu sırası: özel önce (ilk eşleşen kazanır)');
  ok(!V.problems(pg).some((e) => /graph\.json/.test(e)), 'grafik ayarı farkı hata değil uyarı (Obsidian açıkken geri yazabilir)');
  fs.rmSync(tmp2, { recursive: true, force: true });

  // ---- wiki eşleşmeleri tutarlı
  const pages = new Set(fs.readdirSync(path.join(root, 'docs/wiki')).filter((n) => n.endsWith('.md')).map((n) => n.slice(0, -3)));
  const paired = new Set(V.WIKI_PAIRS.flat());
  ok([...pages].filter((n) => !n.startsWith('_') && !paired.has(n)).length === 0, 'her wiki sayfası bir TR/EN çiftinde');
  ok(V.WIKI_PAIRS.flat().every((n) => pages.has(n)), 'çiftlerdeki her sayfa var');
  const actions = new Set(fs.readdirSync(path.join(root, 'docs/brain/actions')).map((n) => n.replace(/\.md$/, '')));
  ok(Object.keys(V.ACTION_WIKI).every((a) => actions.has(a)) && Object.keys(V.ACTION_NOTES).every((a) => actions.has(a)), 'eşleme tablolarındaki aksiyonlar var');
  ok(Object.values(V.ACTION_NOTES).flat().every((f) => fs.existsSync(path.join(root, f))), 'ilgili not yolları var');

  // ---- durum-add: tarih iki kez yazılmaz
  const tmp3 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-durum-'));
  execFileSync(process.execPath, [path.join(root, 'scripts/durum-add.mjs'), '--slug', 'x', '--text', '01.02.2026: deneme notu'], { cwd: tmp3, stdio: 'ignore' });
  const note = fs.readFileSync(path.join(tmp3, 'durum.d', fs.readdirSync(path.join(tmp3, 'durum.d'))[0]), 'utf8');
  ok(/^- \d{2}\.\d{2}\.\d{4}: deneme notu\n$/.test(note), 'durum-add: metindeki tarih ikinci kez eklenmez', note);
  fs.rmSync(tmp3, { recursive: true, force: true });
  ok(fs.readFileSync(path.join(root, 'scripts/doc-sync.mjs'), 'utf8').includes('/^durum\\.d\\//.test(f) && !/\\/README\\.md$/i.test(f)'), 'doc-sync: üretilen durum.d/README durum notu sayılmaz');

  // ---- gerçek depo
  const t0 = Date.now();
  let real = '';
  let code = 0;
  try { real = execFileSync(process.execPath, [path.join(root, 'scripts/vault.mjs'), '--check'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { code = e.status; real = String(e.stdout) + String(e.stderr); }
  ok(code === 0 && /1 parça, 0 yetim/.test(real), 'gerçek depo: kasa grafiği tek parça, yetim yok, bloklar güncel', real.slice(-600));
  ok(Date.now() - t0 < 10000, `gerçek depo denetimi hızlı (${Date.now() - t0} ms)`);
  ok(/vault\.mjs/.test(fs.readFileSync(path.join(root, 'scripts/brain.mjs'), 'utf8')), 'brain.mjs üretimde ve --check\'te kasayı çalıştırır (Stop hook + CI)');

  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm kasa testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
