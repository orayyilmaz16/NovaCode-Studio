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
  { // md koruma: blok içine elle yazılan "## " bölümü silinmez, bloğun önüne taşınır; üretilen satırlar yeniden yazılır; idempotent
    const body = '## Bağlantılar (otomatik)\n\n- **Harita:** [[MAP]]';
    const doc = 'Önsöz\n\n<!-- y:start -->\n## Bağlantılar (otomatik)\n\n- eski satır\n\n## Elle bölüm\nÖnemli metin\n\n## İkinci\nSon\n<!-- y:end -->\nSon not\n';
    let n = 0;
    const r1 = L.upsertBlock(doc, 'y', body, undefined, { keepForeign: true, onKept: (k) => { n = k; } });
    ok(n === 2 && /## Elle bölüm\nÖnemli metin/.test(r1) && /## İkinci\nSon/.test(r1) && !/eski satır/.test(r1), 'upsertBlock keepForeign: elle bölümler kurtarılır, eski üretilen satır gider');
    const blockPart = r1.slice(r1.indexOf('<!-- y:start -->'), r1.indexOf('<!-- y:end -->'));
    ok(!/Elle bölüm|Önemli metin/.test(blockPart) && r1.indexOf('Önemli metin') < r1.indexOf('<!-- y:start -->'), 'kurtarılan bölüm bloğun DIŞINDA ve önünde');
    ok(L.upsertBlock(r1, 'y', body, undefined, { keepForeign: true }) === r1, 'ikinci üretim aynı sonucu verir (idempotent, bölüm çoğalmaz)');
    ok(!/Elle bölüm/.test(L.upsertBlock(doc, 'y', body)), 'keepForeign kapalıyken eski davranış (blok içi silinir): yalnız açık kullanımda koruma');
    ok(/Son not/.test(r1) && /Önsöz/.test(r1), 'bloğun dışındaki metne dokunulmaz');
  }
  const once = L.upsertBlock('Metin\n', 'x', 'gövde 1');
  ok(/<!-- x:start -->\ngövde 1\n<!-- x:end -->/.test(once) && L.upsertBlock(once, 'x', 'gövde 1') === once, 'blok ekleme idempotent');
  // yetim bitiş/başlangıç işareti: temizlenir, tekrar üretimde blok birikmez
  const orphan = 'Metin\n<!-- x:end -->\n';
  const fixed = L.upsertBlock(orphan, 'x', 'gövde');
  ok((fixed.match(/x:start/g) || []).length === 1 && (fixed.match(/x:end/g) || []).length === 1 && L.upsertBlock(fixed, 'x', 'gövde') === fixed, 'yetim bitiş işareti temizlenir, blok tek kalır ve idempotent');
  const orphan2 = L.upsertBlock('A\n<!-- x:start -->\nyarım\n', 'x', 'gövde');
  ok((orphan2.match(/x:start/g) || []).length === 1 && !orphan2.includes('yarım\n<!--') , 'yetim başlangıç işareti de temizlenir');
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
  W('docs/brain/details/mcp-ayrinti.md', '---\nparent: mcp\npurpose: ayrıntı\n---\n# MCP ayrıntı\n');
  W('durum.d/20261212-090500-acik-1111.md', '- 12.12.2026: x yapıldı. Açık: Obsidian\'da denenmedi. <!-- alan: mcp -->\n');
  W('durum.d/20261212-090600-kapali-2222.md', '- 12.12.2026: y yapıldı. Açık: yok.\n');
  W('durum.d/20261212-090000-alanli-beef.md', '- 12.12.2026: MCP sunucusu düzeldi. <!-- alan: i18n -->\n');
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
  ok(/## Açık işler[\s\S]*\[\[20261212-090500-acik-1111\|12\.12\.2026 · acik\]\]: Obsidian'da denenmedi\./.test(map) && !/kapali/.test(map.slice(map.indexOf('## Açık işler'), map.indexOf('## Çalışma alanı'))), 'harita: devir notundaki "Açık:" iş listelenir, "Açık: yok" listelenmez');
  const durum = rd('durum.d/README.md');
  ok(/Açıklama\./.test(durum) && /\[\[20261212-084313-mcp-kenar-75bf\|12\.12\.2026 · mcp-kenar\]\] → \[\[mcp\]\]/.test(durum), 'durum dizini: elle metin korunur, not tarih·ad ile ve ilgili aksiyona bağlı', durum);
  ok(/fix · Çeviri düzeltmesi\]\] → \[\[i18n\]\]/.test(rd('changelog.d/README.md')), 'changelog dizini: etiket · başlık, tetikleyiciyle ilgili aksiyon');
  const mcp = rd('docs/brain/actions/mcp.md');
  ok(/\*\*Okur:\*\* \[\[BRAIN\]\] · \[\[i18n\]\]/.test(mcp) && /\*\*Yazar:\*\* \[\[DECISIONS\]\]/.test(mcp), 'aksiyon: reads/writes gerçek bağlantı olur');
  ok(/vault:links:start/.test(rd('docs/brain/actions/i18n.md')) && /\r\n/.test(rd('docs/brain/actions/i18n.md')) && !/[^\r]\n<!-- vault/.test(rd('docs/brain/actions/i18n.md')), 'CRLF dosyada satır sonu korunur');
  ok(/🌐 \[English\]\(Installation\)/.test(rd('docs/wiki/Kurulum.md')) && /🌐 \[Türkçe\]\(Kurulum\)/.test(rd('docs/wiki/Installation.md')), 'wiki TR ↔ EN dil geçişi (GitHub wiki biçimi)');
  ok(/\*\*Kullanıcı belgesi:\*\* \[\[Home\]\] · \[\[Home-EN\]\]/.test(rd('docs/brain/actions/wiki.md')), 'aksiyon → ilgili wiki sayfaları (çiftiyle)');
  // Ayrıntı notu ↔ üst aksiyon, not türü
  ok(/\*\*Ayrıntı notları:\*\* \[\[mcp-ayrinti\]\]/.test(mcp) && /\*\*Üst aksiyon:\*\* \[\[mcp\]\]/.test(rd('docs/brain/details/mcp-ayrinti.md')), 'ayrıntı notu üst aksiyona, aksiyon ayrıntı notuna bağlanır');
  ok(/^---\naction: mcp[\s\S]*\ntype: aksiyon\n---\n# MCP/.test(mcp) && /\ntype: ayrinti\n---\n/.test(rd('docs/brain/details/mcp-ayrinti.md')), 'ön yazıya tür eklenir (kapanış satırı bozulmaz)', mcp.slice(0, 160));
  ok(/\r\ntype: aksiyon\r\n---\r\n/.test(rd('docs/brain/actions/i18n.md')) || /\ntype: aksiyon\n---\r\n/.test(rd('docs/brain/actions/i18n.md')), 'CRLF aksiyonda tür satırı eklenir');
  ok(/alanli\]\] → \[\[i18n\]\]$/m.test(rd('durum.d/README.md')), 'açık alan (<!-- alan: … -->) tahmini geçersiz kılar (MCP geçse de i18n)', rd('durum.d/README.md'));
  // Tuval, ilk kurulum dosyaları, harita bölümleri
  const cv = JSON.parse(rd(V.CANVAS_FILE));
  const ids = new Set(cv.nodes.map((n) => n.id));
  ok(cv.nodes.length >= 5 && cv.edges.every((e) => ids.has(e.fromNode) && ids.has(e.toNode)) && cv.nodes.every((n) => n.type === 'text'), 'tuval: geçerli JSON Canvas, oklar var olan düğümlere, hafif metin düğümleri');
  ok(cv.nodes.some((n) => /\[\[mcp\]\]/.test(n.text)) && cv.nodes.some((n) => /\[\[mcp-ayrinti\]\]/.test(n.text)), 'tuval aksiyon ve ayrıntı notlarını bağlar');
  // Kod tuvali: watches ön yazısından üretilir; geçerli JSON Canvas, oklar var olan düğümlere
  const kc = JSON.parse(rd(V.CODE_CANVAS_FILE));
  const kids = new Set(kc.nodes.map((n) => n.id));
  ok(kc.nodes.length >= 3 && kc.nodes.every((n) => n.type === 'text' || n.type === 'group') && kc.edges.every((e) => kids.has(e.fromNode) && kids.has(e.toNode)), 'kod tuvali: geçerli JSON Canvas, oklar var olan düğümlere');
  ok(V.codeArea('electron/mcp/mcp.cjs') === 'electron/mcp' && V.codeArea('electron-main.cjs') === 'electron-köprü' && V.codeArea('src/services/a.ts') === 'src/services' && V.codeArea('.github/workflows/x.yml') === '.github' && V.codeArea('README.md') === 'diğer', 'codeArea: yol → alan eşlemesi');
  const linked = [...new Set(kc.nodes.filter((n) => n.type === 'text' && n.id !== 'nav-tuvaller').flatMap((n) => [...n.text.matchAll(/\[\[([^\]|]+)/g)].map((m) => m[1])))]; // nav-tuvaller: tuvaller arası gezinti, aksiyon bağı değil
  ok(kc.nodes.some((n) => n.id === 'nav-tuvaller' && /\[\[MAP\.canvas\|MAP\]\]/.test(n.text) && !/\[\[KOD\.canvas/.test(n.text)), 'kod tuvali: gezinti kutusu diğer tuvallere bağlar, kendine bağlamaz');
  ok(linked.every((l) => fs.existsSync(path.join(tmp, 'docs/brain/actions', `${l.split('/').pop()}.md`))), 'kod tuvali: bağladığı her aksiyon notu var', linked.join());
  for (const f of Object.keys(V.SEED_FILES)) ok(fs.existsSync(path.join(tmp, f)), `ilk kurulum dosyası: ${f}`);
  ok(/filters:[\s\S]*file\.inFolder\("docs\/brain\/actions"\)[\s\S]*views:\n  - type: table/.test(rd('docs/brain/bases/Aksiyonlar.base')), 'Bases tablosu: klasör süzgeci ve tablo görünümü');
  ok(/## Çalışma alanı[\s\S]*\[\[sablon-aksiyon\]\][\s\S]*\[\[Gelen-kutusu\]\][\s\S]*## Grafik görünümleri/.test(rd('docs/brain/MAP.md')), 'harita: şablonlar, gelen kutusu ve hazır grafik süzgeçleri');
  ok(!Object.keys(V.SEED_FILES).filter((f) => f.endsWith('.md')).some((f) => /\[\[/.test(V.SEED_FILES[f])), 'şablonlarda bağlantı yok (kopyalanınca çözülemeyen bağlantı üretmez)');
  // Kullanıcı değişikliği korunur: tuvalin biçimi (girinti) ve Bases tablosu ezilmez
  W(V.CANVAS_FILE, JSON.stringify(cv, null, 2));
  W('docs/brain/bases/Aksiyonlar.base', rd('docs/brain/bases/Aksiyonlar.base') + '  - type: cards\n    name: Kartlar\n');
  ok(run().writes.size === 0, 'tuvalin yalnız biçimi değişince ve kullanıcı Bases görünümü ekleyince yeniden yazılmaz');
  ok(!run().writes.has(V.CODE_CANVAS_FILE), 'kod tuvali: anlam değişmedikçe yeniden yazılmaz');
  // Şablonlar: denetimin istediği alanlar hazır, yer tutucu gerçek bir nota bağlanmaz, devir/sürüm parçası biçimi doğru
  {
    const T = (n) => V.SEED_FILES[`docs/brain/sablonlar/${n}.md`] || '';
    const act = T('sablon-aksiyon');
    ok(['action', 'purpose', 'reads', 'writes', 'watches', 'enforcedBy', 'triggers', 'type'].every((k) => new RegExp(`^${k}:`, 'm').test(act)), 'şablon: aksiyon ön yazısında denetimin istediği tüm alanlar var');
    ok(!/^parent: ai-assistant$/m.test(T('sablon-ayrinti')) && /^parent: aksiyon-adi$/m.test(T('sablon-ayrinti')), 'şablon: ayrıntı notu yer tutucusu gerçek bir aksiyona benzemez');
    ok(/^- \{\{date\}\}: .* Açık: yok\. <!-- alan: [\w-]+ -->$/m.test(T('sablon-devir-notu')), 'şablon: devir notu biçimi (tarih, Açık:, alan işareti)');
    ok(/^### tr\n[\s\S]*\n### en\n/m.test(T('sablon-surum-parcasi')) && (T('sablon-surum-parcasi').match(/^- \[improve\]/gm) || []).length === 2, 'şablon: sürüm parçası tr+en aynı etiketle');
    ok(/sablon-devir-notu/.test(T('README-sablonlar')) && /sablon-surum-parcasi/.test(T('README-sablonlar')), 'şablon README yeni şablonları listeler');
  }
  // Özellik şeması: gerçek kasadaki her ön yazı anahtarı PROPERTY_TYPES'ta tanımlı, liste alanları multitext
  {
    const seen = new Map();
    const walk = (d) => { for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) { const p = d + '/' + e.name; if (e.isDirectory()) { if (!/^(node_modules|\.git|dist|release)$/.test(e.name)) walk(p); } else if (e.name.endsWith('.md')) { const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(fs.readFileSync(path.join(root, p), 'utf8')); if (m) for (const l of m[1].split(/\r?\n/)) { const k = /^([A-Za-z][\w-]*):(.*)$/.exec(l); if (k) seen.set(k[1], (seen.get(k[1]) || false) || k[2].trim().startsWith('[')); } } } };
    for (const d of ['docs', 'durum.d', 'changelog.d']) walk(d);
    const missing = [...seen.keys()].filter((k) => !(k in V.PROPERTY_TYPES));
    ok(missing.length === 0, 'ön yazı anahtarı PROPERTY_TYPES\'ta yok: ' + missing.join(','));
    ok([...seen].filter(([, list]) => list).every(([k]) => ['multitext', 'tags'].includes(V.PROPERTY_TYPES[k])), 'liste alanları multitext/tags türünde');
  }
  // Kasa sağlık skoru: tavanlı cezalar, 0-100
  const hs0 = V.healthScore({ split: [], near: [], drift: [], stale: [], wiki: [], enforce: { uncovered: [], orphanTests: [] }, links: { weakTotal: 0 } });
  const hs1 = V.healthScore({ split: [1, 2], near: [1], drift: new Array(40).fill(0), stale: [], wiki: [], enforce: { uncovered: ['x'], orphanTests: [] }, links: { weakTotal: 3 } });
  ok(hs0.score === 100 && hs0.parts.length === 0, 'sağlık skoru: ceza yoksa 100');
  ok(hs1.score === 100 - 10 - 2 - 10 - 4 - 3 && hs1.parts.some(([k, p]) => k === 'kod notun önüne geçti' && p === 10), 'sağlık skoru: cezalar kalem başına tavanlı');
  // Rapor merkezi tuvali kayıtlı ve üretici bağlantılı
  ok('docs/brain/RAPOR.canvas' in V.THEME_CANVASES && V.THEME_CANVASES['docs/brain/RAPOR.canvas'][0] === 'buildReportCanvas', 'RAPOR tuvali kayıtlı');
  // Pano ve çok görünümlü Kasa.base
  const pano = rd(V.PANO_FILE);
  ok(/^!\[\[Kasa\.base\]\]$/m.test(pano) && /^!\[\[Aksiyonlar\.base\]\]$/m.test(pano) && /\[\[BRAIN\]\]/.test(pano) && /\[\[MAP\]\]/.test(pano), 'PANO: Bases tabloları gömülü, ajan okuma sırası BRAIN/MAP bağlı');
  ok(/\[\[MAP\.canvas\|MAP\]\]/.test(pano) && /## Ajan için okuma sırası/.test(pano), 'PANO: tuvaller bağlı');
  ok(/\[\[PANO\]\]/.test(rd(V.MAP_FILE)), 'PANO haritadan bağlanır');
  const kasa = V.KASA_BASE;
  ok((kasa.match(/^  - type:/gm) || []).length >= 8 && /type: cards/.test(kasa) && /groupBy:/.test(kasa) && !/formula/i.test(kasa), 'Kasa.base: çok görünümlü, kart ve gruplama var, formül yok');
  ok(kasa.split('\n').every((l) => !/\t/.test(l)), 'Kasa.base: sekme karakteri yok (YAML)');
  // Yeni not eklenince sistem kendini günceller
  W('durum.d/20261213-000000-ceviri-notu-abcd.md', '- 13.12.2026: çeviri anahtarları eklendi.\n');
  const p3 = run();
  ok(p3.writes.size === 1 && p3.writes.has('durum.d/README.md') && /13\.12\.2026 · ceviri-notu\]\] → \[\[i18n\]\]/.test(p3.writes.get('durum.d/README.md')), 'yeni durum notu: yalnız dizin güncellenir ve aksiyona bağlanır', [...p3.writes.keys()].join());
  // Eski blok denetimde hata
  W('docs/brain/actions/mcp.md', mcp.replace('[[i18n]]', 'eski'));
  ok(V.problems(run()).some((e) => /eski: docs\/brain\/actions\/mcp\.md/.test(e)), 'elle bozulan blok denetimde hata verir');
  // açık iş yaşlanınca kaybolmaz: eski nottaki "Açık:" araya çok yeni not girse de haritada kalır (ilk sürüm yalnız en yeni 10 notu tarıyordu)
  W('durum.d/20261201-000000-eski-acik-2222.md', '- 01.12.2026: eski iş. Açık: eski işin kalanı. <!-- alan: mcp -->\n');
  for (let n = 0; n < 14; n++) W(`durum.d/202612${String(2 + n).padStart(2, '0')}-000000-yeni${n}-3333.md`, `- 0${n % 9 + 1}.12.2026: yeni iş ${n}. Açık: yok.\n`);
  const mapOld = run().writes.get('docs/brain/MAP.md') || rd('docs/brain/MAP.md');
  ok(/\[\[20261201-000000-eski-acik-2222\|01\.12\.2026 · eski-acik\]\]: eski işin kalanı\./.test(mapOld), 'açık iş 14 yeni not sonra da haritada kalır (yaşlanınca kaybolmaz)');
  fs.rmSync(tmp, { recursive: true, force: true });

  // ---- kırık referans hata, kasa sağlığı
  const tmp5 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-vault-h-'));
  const W5 = (f, t) => { fs.mkdirSync(path.join(tmp5, path.dirname(f)), { recursive: true }); fs.writeFileSync(path.join(tmp5, f), t); };
  W5('docs/brain/BRAIN.md', '# B\n');
  W5('docs/brain/actions/a.md', '---\naction: a\npurpose: p\nreads: [BRAIN, YOK_NOT]\nwrites: []\n---\n# A\n');
  W5('docs/brain/actions/buyuk.md', '---\naction: buyuk\npurpose: p\nreads: [BRAIN]\nwrites: []\n---\n# B\n' + 'x'.repeat(21 * 1024));
  W5('docs/brain/actions/yaklasan.md', '---\naction: yaklasan\npurpose: p\nreads: [BRAIN]\nwrites: []\n---\n# Y\n' + 'x'.repeat(17 * 1024));
  const f5 = ['docs/brain/BRAIN.md', 'docs/brain/actions/a.md', 'docs/brain/actions/buyuk.md', 'docs/brain/actions/yaklasan.md'];
  const p5 = V.plan({ root: tmp5, files: f5, read: (f) => fs.readFileSync(path.join(tmp5, f), 'utf8') });
  ok(V.problems(p5).some((e) => /kırık referans: docs\/brain\/actions\/a\.md: reads içindeki 'YOK_NOT'/.test(e)), 'aksiyon reads/writes kırık referansı artık hata (uyarı değil)', V.problems(p5).join(' | '));
  const h5 = V.health(tmp5, f5);
  ok(h5.split.map((r) => r.f).join() === 'docs/brain/actions/buyuk.md' && h5.near.map((r) => r.f).join() === 'docs/brain/actions/yaklasan.md', 'sağlık: 20 KB üstü "bölme zamanı", 16 KB üstü "yaklaşan"', JSON.stringify(h5));
  const hr = V.health(root);
  ok(hr.split.every((r) => !/ai-assistant|ui-design/.test(r.f)), 'sağlık: bölünen ai-assistant/ui-design artık eşik altında');
  const audit = fs.readFileSync(path.join(root, 'docs/brain/AUDIT.md'), 'utf8');
  ok(/## Kasa sağlığı/.test(audit) && !/\[\[ai-assistant\]\]/.test(audit), 'AUDIT raporunda kasa sağlığı bölümü var, aksiyon bağlantıları yol nitelikli');
  W5('docs/brain/actions/izle.md', '---\naction: izle\npurpose: p\nreads: [BRAIN]\nwrites: []\nwatches: [src/yok.ts]\n---\n# İ\n');
  const p5b = V.plan({ root: tmp5, files: [...f5, 'docs/brain/actions/izle.md'], read: (f) => fs.readFileSync(path.join(tmp5, f), 'utf8') });
  ok(V.problems(p5b).some((e) => /izle\.md: watches içindeki 'src\/yok\.ts' yok/.test(e)), 'var olmayan watches yolu hata verir');
  W5('src/var.ts', 'x'); W5('docs/brain/actions/izle.md', '---\naction: izle\npurpose: p\nreads: [BRAIN]\nwrites: []\nwatches: [src/var.ts]\n---\n# İ\n');
  const p5c = V.plan({ root: tmp5, files: [...f5, 'docs/brain/actions/izle.md', 'src/var.ts'], read: (f) => fs.readFileSync(path.join(tmp5, f), 'utf8') });
  ok(/\*\*İzlediği kod:\*\* `src\/var\.ts`/.test(p5c.writes.get('docs/brain/actions/izle.md')) && !V.problems(p5c).some((e) => /watches/.test(e)), 'geçerli watches: bağlantı bloğunda "İzlediği kod" satırı, hata yok');
  W5('scripts/tests/var.test.cjs', ''); 
  W5('docs/brain/actions/izle.md', '---\naction: izle\npurpose: p\nreads: [BRAIN]\nwrites: []\nenforcedBy: [scripts/tests/yok.test.cjs]\n---\n# İ\n');
  const p5d = V.plan({ root: tmp5, files: [...f5, 'docs/brain/actions/izle.md'], read: (f) => fs.readFileSync(path.join(tmp5, f), 'utf8') });
  ok(V.problems(p5d).some((e) => /izle\.md: enforcedBy içindeki 'scripts\/tests\/yok\.test\.cjs' yok/.test(e)), 'var olmayan enforcedBy testi hata verir');
  W5('docs/brain/actions/izle.md', '---\naction: izle\npurpose: p\nreads: [BRAIN]\nwrites: []\nenforcedBy: [scripts/tests/var.test.cjs]\n---\n# İ\n');
  const p5e = V.plan({ root: tmp5, files: [...f5, 'docs/brain/actions/izle.md', 'scripts/tests/var.test.cjs'], read: (f) => fs.readFileSync(path.join(tmp5, f), 'utf8') });
  ok(/\*\*Denetleyen testler:\*\* `var\.test\.cjs`/.test(p5e.writes.get('docs/brain/actions/izle.md')) && !V.problems(p5e).some((e) => /enforcedBy/.test(e)), 'geçerli enforcedBy: bağlantı bloğunda "Denetleyen testler" satırı');
  // kod → aksiyon ters haritası: watches + enforcedBy'dan üretilir, MAP'ten bağlanır, idempotent
  W5('src/var.ts', 'x');
  W5('docs/brain/actions/izle.md', '---\naction: izle\npurpose: p\nreads: [BRAIN]\nwrites: []\nwatches: [src/var.ts]\nenforcedBy: [scripts/tests/var.test.cjs]\n---\n# İ\n');
  const p5g = V.plan({ root: tmp5, files: [...f5, 'docs/brain/actions/izle.md', 'scripts/tests/var.test.cjs', 'src/var.ts'], read: (f) => fs.readFileSync(path.join(tmp5, f), 'utf8') });
  const kodMap = p5g.writes.get('docs/brain/KOD-HARITASI.md') || '';
  ok(/^---\ntags: \[harita\]\ntype: harita\n---\n# Kod → aksiyon haritası/.test(kodMap), 'KOD-HARITASI: harita tipinde üretilir');
  ok(/\| `src\/var\.ts` \| \[\[izle\]\] \| `var\.test\.cjs` \|/.test(kodMap) && /1 izlenen yol, 1 aksiyon/.test(kodMap), 'KOD-HARITASI: izlenen yol → aksiyon → denetleyen test satırı', kodMap);
  ok(/\[\[KOD-HARITASI\]\]/.test(p5g.writes.get('docs/brain/MAP.md') || ''), 'KOD-HARITASI haritadan bağlanır (yetim değil)');
  for (const [f2, t2] of p5g.writes) { fs.mkdirSync(path.join(tmp5, path.dirname(f2)), { recursive: true }); fs.writeFileSync(path.join(tmp5, f2), t2); }
  const f5b = [...f5, 'docs/brain/actions/izle.md', 'scripts/tests/var.test.cjs', 'src/var.ts', ...[...p5g.writes.keys()].filter((k) => k.endsWith('.md') && !f5.includes(k))];
  const p5f = V.plan({ root: tmp5, files: [...new Set(f5b)], read: (f) => fs.readFileSync(path.join(tmp5, f), 'utf8') });
  ok(!p5f.writes.has('docs/brain/KOD-HARITASI.md'), 'KOD-HARITASI: ikinci üretim aynı (idempotent)');
  // Base tohumları: test kapsamı ve bakım tabloları, aksiyon tablosunda watches/enforcedBy sütunu
  const SF = V.SEED_FILES;
  ok(/enforcedBy[\s\S]*watches/.test(SF['docs/brain/bases/Test-kapsami.base'] || '') && /file\.inFolder\("docs\/brain\/actions"\)/.test(SF['docs/brain/bases/Test-kapsami.base'] || ''), 'Base: Test kapsamı tablosu (enforcedBy, watches)');
  ok(/file\.size[\s\S]*property: file\.size\n\s+direction: DESC/.test(SF['docs/brain/bases/Bakim.base'] || ''), 'Base: Bakım tablosu boyuta göre büyükten küçüğe');
  ok(/- watches\n\s+- enforcedBy/.test(SF['docs/brain/bases/Aksiyonlar.base']), 'Base: Aksiyonlar tablosunda watches ve enforcedBy sütunu');
  ok(['Aksiyonlar', 'Test-kapsami', 'Bakim', 'Ayrintilar', 'Kararlar', 'Devir-notlari', 'Surum-parcalari'].every((n) => fs.existsSync(path.join(root, `docs/brain/bases/${n}.base`))), 'gerçek depoda tüm Base dosyaları var');
  fs.rmSync(tmp5, { recursive: true, force: true });

  // ---- koddaki belge yolları
  const tmp7 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-vault-r-'));
  fs.mkdirSync(path.join(tmp7, 'src'));
  fs.writeFileSync(path.join(tmp7, 'src/a.ts'), '// bkz docs/brain/actions/var.md ve docs/brain/details/yok.md; docs/brain/decisions/karar-YYYY-MM.md; docs/wiki/*.md; docs/brain/actions/<ad>.md\n');
  const bad7 = V.docRefs(tmp7, ['src/a.ts'], (f) => f === 'docs/brain/actions/var.md');
  ok(bad7.length === 1 && bad7[0].file === 'src/a.ts' && bad7[0].ref === 'docs/brain/details/yok.md', 'koddaki belge yolu: yalnız var olmayan gerçek yol hata (yer tutucu ve joker değil)', JSON.stringify(bad7));
  const fake = { writes: new Map(), graph: { components: [], orphans: [], unresolved: [], ambiguous: [] }, broken: [], refErrors: bad7 };
  ok(V.problems(fake).some((e) => /koddaki belge yolu yok: src\/a\.ts → docs\/brain\/details\/yok\.md/.test(e)), 'koddaki kırık belge yolu denetimde hata verir');
  fs.rmSync(tmp7, { recursive: true, force: true });
  ok(V.docRefs(root, V.codeFiles(root)).length === 0, 'gerçek depo: koddaki tüm belge yolları var', JSON.stringify(V.docRefs(root, V.codeFiles(root))));
  // testsiz aksiyon: hata (yalnız gerçek kasada); gerçek depoda her aksiyon bir testle bağlı
  const un = V.problems({ ...fake, refErrors: [], unenforced: ['yeni-aksiyon'] });
  ok(un.length === 1 && /aksiyonda denetleyen test yok: docs\/brain\/actions\/yeni-aksiyon\.md/.test(un[0]), 'testsiz aksiyon brain:check hatası üretir', JSON.stringify(un));
  const realPlan = V.plan();
  ok(realPlan.unenforced.length === 0, 'gerçek depo: her aksiyonun denetleyen testi var', realPlan.unenforced.join(', '));

  // ---- wiki TR↔EN kayması ve kural→test bağı (git geçmişi, sahte tarihlerle)
  const tmp8 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-vault-k-'));
  const W8 = (f, t) => { fs.mkdirSync(path.join(tmp8, path.dirname(f)), { recursive: true }); fs.writeFileSync(path.join(tmp8, f), t); };
  const git8 = (date, ...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...a], { cwd: tmp8, stdio: 'ignore', env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } });
  git8('2026-01-01T00:00:00Z', 'init', '-q');
  W8('docs/wiki/Home.md', '# a'); W8('docs/wiki/Home-EN.md', '# a'); W8('docs/wiki/Kurulum.md', '# k'); W8('docs/wiki/Installation.md', '# k');
  git8('2026-01-01T00:00:00Z', 'add', '-A'); git8('2026-01-01T00:00:00Z', 'commit', '-q', '-m', 'ilk');
  W8('docs/wiki/Home.md', '# b'); git8('2026-03-01T00:00:00Z', 'add', '-A'); git8('2026-03-01T00:00:00Z', 'commit', '-q', '-m', 'tr');
  W8('docs/wiki/Kurulum.md', '# k2'); W8('docs/wiki/Installation.md', '# k2'); git8('2026-03-02T00:00:00Z', 'add', '-A'); git8('2026-03-02T00:00:00Z', 'commit', '-q', '-m', 'ikisi');
  W8('scripts/tests/a.test.cjs', ''); W8('scripts/tests/b.test.cjs', '');
  W8('docs/brain/actions/x.md', '---\naction: x\npurpose: p\nreads: []\nwrites: []\nenforcedBy: [scripts/tests/a.test.cjs]\n---\n# X\n');
  W8('docs/brain/actions/y.md', '---\naction: y\npurpose: p\nreads: []\nwrites: []\n---\n# Y\n');
  const wf = ['docs/wiki/Home.md', 'docs/wiki/Home-EN.md', 'docs/wiki/Kurulum.md', 'docs/wiki/Installation.md', 'docs/brain/actions/x.md', 'docs/brain/actions/y.md'];
  const h8 = V.health(tmp8, wf, new Date('2026-03-03T00:00:00Z'));
  ok(h8.wiki.length === 1 && h8.wiki[0].tr === 'Home' && h8.wiki[0].behind === 'Home-EN' && h8.wiki[0].days === 59, 'wiki kayması: TR güncellenmiş, EN 59 gün geride; birlikte güncellenen çift temiz', JSON.stringify(h8.wiki));
  ok(h8.enforce.actions === 2 && h8.enforce.covered === 1 && h8.enforce.uncovered.join() === 'y' && h8.enforce.orphanTests.join() === 'scripts/tests/b.test.cjs', 'kural→test bağı: testsiz aksiyon ve hiçbir aksiyonda anılmayan test bulunur', JSON.stringify(h8.enforce));
  fs.rmSync(tmp8, { recursive: true, force: true });

  // ---- kod notun önüne geçti (git geçmişi, sahte tarihlerle)
  const tmp6 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-vault-w-'));
  const W6 = (f, t) => { fs.mkdirSync(path.join(tmp6, path.dirname(f)), { recursive: true }); fs.writeFileSync(path.join(tmp6, f), t); };
  const git6 = (date, ...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...a], { cwd: tmp6, stdio: 'ignore', env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } });
  git6('2026-01-01T00:00:00Z', 'init', '-q');
  W6('docs/brain/actions/eski.md', '---\naction: eski\npurpose: p\nreads: []\nwrites: []\nwatches: [src/a/]\n---\n# E\n');
  W6('docs/brain/actions/taze.md', '---\naction: taze\npurpose: p\nreads: []\nwrites: []\nwatches: [src/b.ts]\n---\n# T\n');
  W6('src/a/x.ts', '1'); W6('src/b.ts', '1');
  git6('2026-01-01T00:00:00Z', 'add', '-A'); git6('2026-01-01T00:00:00Z', 'commit', '-q', '-m', 'ilk');
  W6('src/a/x.ts', '2'); git6('2026-03-01T00:00:00Z', 'add', '-A'); git6('2026-03-01T00:00:00Z', 'commit', '-q', '-m', 'kod');
  W6('src/b.ts', '2'); W6('docs/brain/actions/taze.md', fs.readFileSync(path.join(tmp6, 'docs/brain/actions/taze.md'), 'utf8') + 'not\n');
  git6('2026-03-02T00:00:00Z', 'add', '-A'); git6('2026-03-02T00:00:00Z', 'commit', '-q', '-m', 'ikisi');
  const dr = V.watchDrift(tmp6, ['docs/brain/actions/eski.md', 'docs/brain/actions/taze.md']);
  ok(dr.length === 1 && dr[0].action === 'eski' && dr[0].days === 59 && dr[0].file === 'src/a/x.ts', 'kod 59 gün sonra değişen aksiyon "eskimiş olabilir"; kodla birlikte güncellenen taze sayılır', JSON.stringify(dr));
  fs.rmSync(tmp6, { recursive: true, force: true });

  ok(V.setField('---\na: 1\n---\n# x\n', 'tags', '[b]') === '---\na: 1\ntags: [b]\n---\n# x\n' && V.setField('---\ntags: [z]\n---\n# x\n', 'tags', '[b]') === '---\ntags: [b]\n---\n# x\n' && V.setField('# ön yazısız\n', 'tags', '[b]') === '# ön yazısız\n', 'setField: ekler, değiştirir, ön yazısız metne dokunmaz');

  // ---- grafik ayarı (yönetilen anahtarlar, kullanıcı ayarı korunur)
  const tmp2 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-vault-g-'));
  fs.mkdirSync(path.join(tmp2, '.obsidian'));
  fs.writeFileSync(path.join(tmp2, '.obsidian/graph.json'), JSON.stringify({ scale: 0.5, repelStrength: 3, search: '-path:x', colorGroups: [] }));
  fs.writeFileSync(path.join(tmp2, V.GRAPH_SEED_FILE), JSON.stringify({ version: V.GRAPH_SEED.version })); // damgalı kasa: tohum uygulanmaz, kullanıcı ayarı korunur
  fs.writeFileSync(path.join(tmp2, 'a.md'), '# a\n');
  const pg = V.plan({ root: tmp2, files: ['a.md'], read: (f) => fs.readFileSync(path.join(tmp2, f), 'utf8') });
  const gj = JSON.parse(pg.writes.get('.obsidian/graph.json'));
  ok(gj.scale === 0.5 && gj.repelStrength === 3 && gj.search === '' && gj.colorGroups.length === V.GRAPH_MANAGED.colorGroups.length, 'graph.json: renk grupları/filtre yönetilir, yakınlaştırma ve kuvvetler korunur');
  ok(gj.colorGroups[0].query === '[status:bayat]' && gj.colorGroups[1].query === '[type:harita]' && gj.colorGroups.findIndex((c) => c.query === '[type:aksiyon]') < gj.colorGroups.findIndex((c) => c.query === 'path:docs/brain'), 'renk grubu sırası: özel önce (ilk eşleşen kazanır), türe göre');
  ok(!V.problems(pg).some((e) => /graph\.json/.test(e)), 'grafik ayarı farkı hata değil uyarı (Obsidian açıkken geri yazabilir)');
  ok(!pg.writes.has(V.GRAPH_SEED_FILE), 'damga güncelse tohum yeniden yazılmaz');
  { // okunabilirlik tohumu: damga yokken BİR kez uygulanır, kullanıcı değerlerini ezer; sonra korunur; sürüm artınca yeniden
    const tmp5 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-vault-s-'));
    fs.mkdirSync(path.join(tmp5, '.obsidian'));
    fs.writeFileSync(path.join(tmp5, '.obsidian/graph.json'), JSON.stringify({ scale: 0.3, repelStrength: 3, lineSizeMultiplier: 1, colorGroups: [] }));
    fs.writeFileSync(path.join(tmp5, 'a.md'), '# a\n');
    const rd5 = (f) => fs.readFileSync(path.join(tmp5, f), 'utf8');
    const p1 = V.plan({ root: tmp5, files: ['a.md'], read: rd5 });
    const g1 = JSON.parse(p1.writes.get('.obsidian/graph.json'));
    ok(g1.lineSizeMultiplier === V.GRAPH_SEED.values.lineSizeMultiplier && g1.repelStrength === V.GRAPH_SEED.values.repelStrength && g1.scale === 0.3, 'tohum: ilk seferde okunabilirlik değerleri yazılır, yakınlaştırma (scale) korunur');
    ok(JSON.parse(p1.writes.get(V.GRAPH_SEED_FILE)).version === V.GRAPH_SEED.version, 'tohum: damga dosyası yazılır');
    fs.writeFileSync(path.join(tmp5, '.obsidian/graph.json'), JSON.stringify({ ...g1, lineSizeMultiplier: 2, repelStrength: 5 }));
    fs.writeFileSync(path.join(tmp5, V.GRAPH_SEED_FILE), p1.writes.get(V.GRAPH_SEED_FILE));
    const p2 = V.plan({ root: tmp5, files: ['a.md'], read: rd5 });
    ok(!p2.writes.has(V.GRAPH_SEED_FILE) && (!p2.writes.has('.obsidian/graph.json') || JSON.parse(p2.writes.get('.obsidian/graph.json')).lineSizeMultiplier === 2), 'tohum: ikinci seferde kullanıcı değişikliği (çizgi kalınlığı 2) ezilmez');
    fs.writeFileSync(path.join(tmp5, V.GRAPH_SEED_FILE), JSON.stringify({ version: 0 }));
    ok(V.plan({ root: tmp5, files: ['a.md'], read: rd5 }).writes.has(V.GRAPH_SEED_FILE), 'tohum: damga sürümü eskiyse yeniden uygulanır');
    ok(V.GRAPH_SEED.values.textFadeMultiplier < 0 && V.GRAPH_SEED.values.lineSizeMultiplier < 1 && V.GRAPH_SEED.values.nodeSizeMultiplier > 1, 'tohum değerleri okunabilirlik yönünde (etiket erken, ince çizgi, büyük düğüm)');
    fs.rmSync(tmp5, { recursive: true, force: true });
  }
  fs.rmSync(tmp2, { recursive: true, force: true });

  // ---- karar günlüğü arşivi
  const tmp4 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-vault-d-'));
  const W4 = (f, t) => { fs.mkdirSync(path.join(tmp4, path.dirname(f)), { recursive: true }); fs.writeFileSync(path.join(tmp4, f), t); };
  const K = V.DECISIONS_KEEP;
  const ent = [];
  for (let i = 0; i < K + 6; i++) { const d = i < K ? `${String(1 + (i % 10)).padStart(2, '0')}.12.2026` : `${String(10 + i - K).padStart(2, '0')}.11.2026`; ent.push(`## ${d} — Karar ${i}\nNeden ${i}.`); }
  ent.push('## 15.12.2026 — En yeni (sona eklenmiş)\nNeden yeni.');
  W4('docs/brain/actions/karar.md', '---\naction: karar\npurpose: p\nreads: []\nwrites: []\n---\n# K\n');
  W4('docs/brain/DECISIONS.md', `# Karar günlüğü\n\nYeni karar en üste.\n\n${ent.join('\n\n')}\n`);
  const list4 = () => { const out = []; (function walk(d) { for (const e of fs.readdirSync(path.join(tmp4, d), { withFileTypes: true })) { const q = d ? `${d}/${e.name}` : e.name; if (e.isDirectory()) walk(q); else if (q.endsWith('.md')) out.push(q); } })(''); return out.sort(); };
  const run4 = () => V.plan({ root: tmp4, files: list4(), read: (f) => fs.readFileSync(path.join(tmp4, f), 'utf8') });
  const d1 = run4();
  ok(V.problems(d1).every((e) => !/DECISIONS|decisions\//.test(e)), 'karar arşivi bekleyişi hata değil (uyarı)', V.problems(d1).join(' | '));
  ok(V.softPending(d1).includes('docs/brain/DECISIONS.md'), 'karar arşivi bekleyişi uyarı olarak raporlanır');
  V.apply(d1, tmp4);
  const dec = fs.readFileSync(path.join(tmp4, 'docs/brain/DECISIONS.md'), 'utf8');
  const arc = fs.readFileSync(path.join(tmp4, 'docs/brain/decisions/karar-2026-11.md'), 'utf8');
  const heads = (t) => (t.match(/^## \d{2}\./gm) || []).length;
  const arc12 = fs.readFileSync(path.join(tmp4, 'docs/brain/decisions/karar-2026-12.md'), 'utf8');
  ok(heads(dec) === K && heads(arc) === 6 && heads(dec) + heads(arc) + heads(arc12) === ent.length, `karar günlüğü: en yeni ${K} kalır, eskiler aylık arşive; kayıt kaybı yok`, `${heads(dec)}+${heads(arc)}+${heads(arc12)}`);
  ok(/^# Karar günlüğü\n\nYeni karar en üste\.\n\n(<!-- vault:topics:start -->[\s\S]*?<!-- vault:topics:end -->\n\n)?## 15\.12\.2026 — En yeni/.test(dec), 'baş metin korunur (konu bloğu araya girebilir), sona eklenen yeni kayıt en üste sıralanır');
  ok(/\ntype: karar\nmonth: 2026-11\n/.test(arc) && /\[\[DECISIONS\|/.test(arc) && /\[\[karar-2026-11\|Kasım 2026\]\] \(6\)/.test(dec), 'arşiv türlü ve günlüğe bağlı; günlük arşivi sayısıyla listeler');
  ok(/\ntags: \[karar\]\n/.test(arc) && /<!-- vault:topics:start -->\n\*\*Konular[\s\S]*- \*\*karar\*\* \(6\):/.test(arc) && arc.indexOf('vault:topics:end') < arc.indexOf('## 1'), 'arşiv: konu etiketi (tags) ve konu dizini, kayıtlardan önce', arc.slice(0, 420));
  ok(run4().writes.size === 0, 'karar arşivi idempotent', [...run4().writes.keys()].join());
  W4('docs/brain/DECISIONS.md', dec.replace('# Karar günlüğü\n\nYeni karar en üste.\n\n', '# Karar günlüğü\n\nYeni karar en üste.\n\n## 16.12.2026 — Daha yeni\nNeden.\n\n'));
  const d2 = run4(); V.apply(d2, tmp4);
  const arc2 = fs.readFileSync(path.join(tmp4, 'docs/brain/decisions/karar-2026-12.md'), 'utf8');
  ok(heads(fs.readFileSync(path.join(tmp4, 'docs/brain/DECISIONS.md'), 'utf8')) === K && heads(arc2) === heads(arc12) + 1 && heads(fs.readFileSync(path.join(tmp4, 'docs/brain/decisions/karar-2026-11.md'), 'utf8')) === 6, 'yeni kayıt eklenince en eski aralık kaydı arşive geçer, kasım arşivi aynen kalır');
  fs.rmSync(tmp4, { recursive: true, force: true });

  // ---- eşleyici: kısa tetikleyici tam sözcük, kümede çok yaygın tetikleyici ayırt edici değil
  const A2 = [{ name: 'ai-assistant', triggers: ['ai assistant', 'ses', 'claude'] }, { name: 'mcp', triggers: ['mcp', 'sunucu'] }];
  ok(L.matchActions('sessiz mod', A2).length === 0 && L.matchActions('ses kaydı', A2).join() === 'ai-assistant', '3 harfli tetikleyici yalnız tam sözcük ("ses" ≠ "sessiz")');
  const corpus = Array.from({ length: 10 }, (_, i) => (i < 6 ? `Claude turu ${i}` : `mcp sunucusu ${i}`));
  const mm = L.actionMatcher(A2, corpus);
  ok(mm.skipped.has('claude') && mm('Claude turu bitti').length === 0 && mm('mcp sunucusu').join() === 'mcp', 'kümenin çoğunda geçen tetikleyici yok sayılır (her nota aynı aksiyon bağlanmaz)', [...mm.skipped].join());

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
  const acts3 = path.join(tmp3, 'acts'); fs.mkdirSync(acts3); fs.writeFileSync(path.join(acts3, 'mcp.md'), '# m\n');
  const env3 = { ...process.env, NOVA_ACTIONS_DIR: acts3 };
  execFileSync(process.execPath, [path.join(root, 'scripts/durum-add.mjs'), '--slug', 'y', '--text', 'alanlı not', '--area', 'mcp'], { cwd: tmp3, stdio: 'ignore', env: env3 });
  const notes3 = fs.readdirSync(path.join(tmp3, 'durum.d')).map((n) => fs.readFileSync(path.join(tmp3, 'durum.d', n), 'utf8'));
  ok(notes3.some((t) => /alanlı not <!-- alan: mcp -->\n$/.test(t)), 'durum-add --area: görünmez alan işareti yazılır');
  let bad = 0; try { execFileSync(process.execPath, [path.join(root, 'scripts/durum-add.mjs'), '--slug', 'z', '--text', 'x', '--area', 'yok'], { cwd: tmp3, stdio: 'ignore', env: env3 }); } catch (e) { bad = e.status; }
  ok(bad === 1, 'durum-add --area: bilinmeyen aksiyon hata verir (yazım yanlışı sessiz kaybolmaz)');
  fs.rmSync(tmp3, { recursive: true, force: true });
  ok(fs.readFileSync(path.join(root, 'scripts/doc-sync.mjs'), 'utf8').includes('/^durum\\.d\\//.test(f) && !/\\/README\\.md$/i.test(f)'), 'doc-sync: üretilen durum.d/README durum notu sayılmaz');

  // ---- gerçek depo
  const t0 = Date.now();
  let real = '';
  let code = 0;
  try { real = execFileSync(process.execPath, [path.join(root, 'scripts/vault.mjs'), '--check'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { code = e.status; real = String(e.stdout) + String(e.stderr); }
  ok(code === 0 && /1 parça, 0 yetim/.test(real), 'gerçek depo: kasa grafiği tek parça, yetim yok, bloklar güncel', real.slice(-600));
  // Tek başına ~2 sn sürer; tam test paketi paralel koşarken 20 sn.ye (22.12.2026), 31.12.2026 de 33 sn.ye çıktı (kasa büyüdü, paralel koşu); bütçe 90 sn. Eşik yük dalgalanmasına dayanır, O(n²) gerilemesini yine yakalar.
  ok(Date.now() - t0 < 90000, `gerçek depo denetimi hızlı (${Date.now() - t0} ms; tek başına ~2 sn, bütçe 90 sn)`);
  ok(/vault\.mjs/.test(fs.readFileSync(path.join(root, 'scripts/brain.mjs'), 'utf8')), 'brain.mjs üretimde ve --check\'te kasayı çalıştırır (Stop hook + CI)');

    // iç içe HTML yorumu tek geçişte kalmaz (CodeQL js/incomplete-multi-character-sanitization)
  const sn = L.stripNonLinks('a <!-<!---->-> [[x]] b');
  ok(!sn.includes('<!--'), 'stripNonLinks: iç içe yorum işareti geride yorum başlangıcı bırakmaz', sn);
  ok(L.stripHtmlComments('a<!-- x --!>b<!-- y -->c<!-- açık') === 'abc', 'stripHtmlComments: --> ve --!> kapanır, kapanmamış yorum sona kadar yorum sayılır', L.stripHtmlComments('a<!-- x --!>b<!-- y -->c<!-- açık'));
  ok(!L.stripHtmlComments('<!-<!---->-->z').includes('<!--') && L.stripHtmlComments('önce <!-- yorum --> sonra') === 'önce  sonra', 'stripHtmlComments: iç içe işaret yeni yorum başlangıcı üretmez, düz yorum kalkar');
  // ---- bağlam bağlantıları: açık iş / karar / sürüm → aksiyon, karar konu dizini, sürüm haritası
  {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-vault-c-'));
    const W6 = (f, t6) => { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), t6); };
    W6('docs/brain/BRAIN.md', '# B\n');
    W6('docs/brain/actions/mcp.md', '---\naction: mcp\npurpose: MCP\nreads: [BRAIN]\nwrites: [DECISIONS]\ntriggers: ["mcp", "bağlayıcı"]\n---\n# MCP\n');
    W6('docs/brain/actions/obsidian.md', '---\naction: obsidian\npurpose: kasa\nreads: [BRAIN]\nwrites: [DECISIONS]\ntriggers: ["obsidian", "kasa"]\n---\n# Kasa\n');
    W6('docs/brain/DECISIONS.md', '# Karar günlüğü\n\nGiriş.\n\n## 13.12.2026 — mcp sunucu durdurma düzeltildi\nKarar: x. Neden: y.\n\n## 12.12.2026 — Obsidian kasası bölündü\nKarar: z.\n');
    W6('durum.d/20261213-100000-mcp-isi-aaaa.md', '- 13.12.2026: iş. Açık: sunucu zaman aşımı izlenecek. <!-- alan: mcp -->\n');
    W6('durum.d/20261212-100000-kasa-isi-bbbb.md', '- 12.12.2026: obsidian kasası işi. Açık: gözle denenmedi.\n');
    W6('durum.d/20261211-100000-kapali-cccc.md', '- 11.12.2026: bitti. Açık: yok.\n');
    W6('durum.d/README.md', '# Devir\n');
    W6('release-notes/v1.0.0.md', '## Sürüm\n**Patch sürümü / patch release**\n- **MCP bağlayıcı düzeltmesi:** metin\n');
    const f6 = ['docs/brain/BRAIN.md', 'docs/brain/actions/mcp.md', 'docs/brain/actions/obsidian.md', 'docs/brain/DECISIONS.md', 'durum.d/20261213-100000-mcp-isi-aaaa.md', 'durum.d/20261212-100000-kasa-isi-bbbb.md', 'durum.d/20261211-100000-kapali-cccc.md', 'durum.d/README.md', 'release-notes/v1.0.0.md'];
    const run6 = (extra = []) => V.plan({ root: d, files: [...new Set([...f6, ...extra])], read: (f) => fs.readFileSync(path.join(d, f), 'utf8') });
    const p6 = run6();
    const mcp6 = p6.writes.get('docs/brain/actions/mcp.md') || '';
    ok(/\*\*Açık işler:\*\* \[\[20261213-100000-mcp-isi-aaaa\|13\.12\.2026 · mcp-isi\]\]: sunucu zaman aşımı izlenecek\./.test(mcp6) && !/kapali/.test(mcp6), 'aksiyon: alan işaretli açık iş bağlanır, "Açık: yok" notu bağlanmaz', mcp6);
    ok(/\*\*İlgili kararlar \(tahmini\):\*\* \[\[DECISIONS#13\.12\.2026 — mcp sunucu durdurma düzeltildi\|13\.12\.2026 — mcp sunucu durdurma düzeltildi\]\]/.test(mcp6), 'aksiyon: başlığı eşleşen karar, başlık bağlantısıyla listelenir', mcp6);
    ok(/\*\*Son sürümler \(tahmini\):\*\* \[\[v1\.0\.0\]\]/.test(mcp6), 'aksiyon: kalın başlığı eşleşen sürüm notu listelenir', mcp6);
    const obs6 = p6.writes.get('docs/brain/actions/obsidian.md') || '';
    ok(/\*\*Açık işler:\*\* \[\[20261212-100000-kasa-isi-bbbb\|12\.12\.2026 · kasa-isi\]\]/.test(obs6) && !/mcp-isi/.test(obs6), 'aksiyon: alan işaretsiz açık iş ad+açık cümleden eşleşir, başka aksiyona sızmaz', obs6);
    const map6 = p6.writes.get('docs/brain/MAP.md') || '';
    ok(/mcp-isi\]\]: sunucu zaman aşımı izlenecek\. → \[\[mcp\]\]/.test(map6), 'harita: açık iş satırı ilgili aksiyona bağlanır', map6);
    const dec6 = p6.writes.get('docs/brain/DECISIONS.md') || '';
    ok(/<!-- vault:topics:start -->[\s\S]*\[\[mcp\]\] \(1\): \[\[DECISIONS#13\.12\.2026/.test(dec6) && dec6.indexOf('vault:topics:end') < dec6.indexOf('## 13.12.2026'), 'karar günlüğü: konu dizini ilk kayıttan önce, aksiyona bağlı', dec6);
    const sm6 = p6.writes.get('docs/brain/SURUM-HARITASI.md') || '';
    ok(/\| \[\[v1\.0\.0\]\] \| \[\[mcp\]\] \|/.test(sm6) && /^---\ntags: \[harita\]\ntype: harita/.test(sm6) && !/Patch sürümü/.test(sm6), 'SURUM-HARITASI: sürüm → aksiyon satırı, "Patch sürümü" kalıbı eşleşmeye girmez', sm6);
    ok(/\[\[SURUM-HARITASI\]\]/.test(map6), 'SURUM-HARITASI haritadan bağlanır');
    for (const [f7, t7] of p6.writes) W6(f7, t7);
    const p6b = run6([...p6.writes.keys()].filter((k) => k.endsWith('.md')));
    ok(p6b.writes.size === 0 && V.problems(p6b).length === 0, 'bağlam blokları idempotent, kasa hatasız', [...p6b.writes.keys()].join() + V.problems(p6b).join(' | '));
    // kayıt içermeyen karar günlüğü: konu bloğu arşiv bloğunun İÇİNE girmez
    W6('docs/brain/DECISIONS.md', '# Kararlar\n');
    const e6 = run6(['docs/brain/DECISIONS.md']).writes.get('docs/brain/DECISIONS.md') || '';
    ok(e6.indexOf('vault:topics:end') < e6.indexOf('vault:archive:start'), 'boş karar günlüğünde konu bloğu arşiv bloğunun dışında kalır', e6);
    // KOD-HARITASI: test → aksiyon tablosu (gerçek depo)
    const km = fs.readFileSync(path.join(root, 'docs/brain/KOD-HARITASI.md'), 'utf8');
    ok(/## Test → aksiyon/.test(km) && /\| `vault\.test\.cjs` \| \[\[obsidian\]\]/.test(km), 'KOD-HARITASI: test → aksiyon tablosu');
    // Devir notları eskiyi arşive döndürür: belirli bir aksiyonun notu her zaman olmayabilir; bloğun üretildiği HERHANGİ bir aksiyon yeterli
    const pf = fs.readdirSync(path.join(root, 'docs/brain/actions')).filter((n) => n.endsWith('.md')).map((n) => fs.readFileSync(path.join(root, 'docs/brain/actions', n), 'utf8')).join('\n');
    ok(/\*\*Komşu aksiyonlar:\*\*/.test(fs.readFileSync(path.join(root, 'docs/brain/actions/obsidian.md'), 'utf8')) && /\*\*(Son devir notları|Açık işler):\*\*/.test(pf), 'gerçek depo: aksiyonlarda komşu aksiyonlar ve son devir notları bloğu');
    fs.rmSync(d, { recursive: true, force: true });
  }

  // ---- komşu aksiyonlar: ortak kod/test bağı, çok paylaşılan (kapsam kapısı gibi) ortaklar sayılmaz
  {
    const A = (name, watches, enforcedBy) => ({ name, watches, enforcedBy });
    const acts = [
      A('a', ['src/x.ts', 'electron/z/'], ['t1.test.cjs', 'gate.test.cjs']),
      A('b', ['src/x.ts'], ['gate.test.cjs']),
      A('c', ['electron/z/k.cjs'], ['t1.test.cjs', 'gate.test.cjs']),
      A('d', ['src/y.ts'], ['gate.test.cjs']),
    ];
    const n = V.neighbourActions(acts, { common: 3 });
    const names = (k) => (n.get(k) || []).map((x) => x.name);
    ok(names('a').join() === 'c,b', 'komşu: ortak test + klasör altı kod en yüksek ağırlık', names('a').join());
    ok(names('b').join() === 'a', 'komşu: aynı dosyayı izleyen bağlanır, ortak kapı testi sayılmaz', names('b').join());
    ok(!n.has('d') && !names('a').includes('d'), 'komşu: yalnız çok paylaşılan kapı testini paylaşan aksiyon bağlanmaz');
    ok(V.neighbourActions(acts, { common: 3, limit: 1 }).get('a').length === 1, 'komşu: sınır uygulanır');
  }

  // ---- bağıntı sağlığı (AUDIT): az bağlı notlar ve komşusuz aksiyonlar, gerçek depoda biçim ve eşik
  {
    const lh = V.linkHealth(root, V.listNotes(root));
    ok(Array.isArray(lh.weak) && lh.weak.length <= 8 && lh.weak.every((x) => x.n <= 4 && typeof x.f === 'string'), 'bağıntı sağlığı: az bağlı notlar eşiğin altında ve en çok 8', JSON.stringify(lh.weak));
    ok(!lh.weak.some((x) => /^(release-notes|durum\.d|changelog\.d)\//.test(x.f)), 'bağıntı sağlığı: üretilen/toplu dizinler hariç');
    ok(Array.isArray(lh.lonely) && lh.lonely.every((n) => !V.neighbourActions([{ name: n, watches: [], enforcedBy: [] }]).has(n)), 'bağıntı sağlığı: komşusuz aksiyon listesi biçimi');
    ok(Array.isArray(lh.reasoned) && lh.reasoned.length >= 6 && lh.reasoned.every((n) => !lh.lonely.includes(n)), 'bağıntı sağlığı: gerekçeli ayrık aksiyonlar (komsu-gerekce) bilgi listesinden ayrı sayılır', JSON.stringify(lh.reasoned));
  }

  // ---- IPC tuvali (21.12.2026): kanal sayısı koddan sayılır, her alan bir aksiyonla eşleşir, sahte kasada üretilmez
  {
    const ic = V.ipcCounts(root);
    ok(ic.total > 100 && ic.byArea.size >= 5 && [...ic.byArea.keys()].every((a) => /^electron\/|^electron-köprü$/.test(a)), 'ipcCounts: gerçek depoda yüzlerce kanal, electron/ alanlarına bölünür', String(ic.total));
    const ipcCv = JSON.parse(fs.readFileSync(path.join(root, 'docs/brain/IPC.canvas'), 'utf8'));
    ok(ipcCv.nodes.some((n) => n.type === 'text' && n.text.includes(`**${ic.total}** kanal kaydı`)), 'IPC.canvas: toplam kanal sayısı koddan gelen sayıyla aynı (güncel)');
    ok(/IPC\.canvas/.test(fs.readFileSync(path.join(root, 'docs/brain/MAP.md'), 'utf8')), 'IPC.canvas haritada listeli');
    const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'ipc-'));
    ok(V.ipcCounts(sandbox).total === 0, 'ipcCounts: electron/ olmayan kasada 0 (tuval üretilmez)');
    fs.rmSync(sandbox, { recursive: true, force: true });
  }

console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm kasa testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
