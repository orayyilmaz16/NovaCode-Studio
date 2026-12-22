// Obsidian tuvalleri, Bases ve .obsidian ayarı: biçim + okunurluk denetimi (Obsidian'ı açmadan yakalanabilen her şey).
// - JSON Canvas 1.0 şeması (kimlik tekil, tür, sayısal konum, ok uçları var, taraf/renk geçerli)
// - kutular çakışmaz, metin kutuya sığar (nodeHeight tahmini; Obsidian taşan metni kırpar)
// - tuval metnindeki [[bağlantılar]] kasadaki bir nota çözülür; dosya düğümlerinin dosyası var
// - .base dosyaları: filtre klasörleri var, görünüm tanımlı; .obsidian/*.json ayrıştırılır
// Çalıştırma: node scripts/tests/canvas.test.cjs
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
const SIDES = ['top', 'right', 'bottom', 'left'];
const TYPES = ['text', 'file', 'link', 'group'];

(async () => {
  const lib = await import(pathToFileURL(path.join(ROOT, 'scripts/vault-lib.mjs')).href);

  // --- yardımcı: görünen metin ve yükseklik tahmini
  ok(lib.renderedText('**a** [[x/y|Etiket]] `kod` [[z]]') === 'a Etiket kod z', 'renderedText bağlantı ve işaretleri atar');
  ok(lib.nodeHeight('## Başlık\n\nkısa', 460) >= 100, 'nodeHeight alt sınırı');
  ok(lib.nodeHeight('x '.repeat(400), 460) > lib.nodeHeight('x '.repeat(40), 460), 'uzun metin daha yüksek kutu ister');
  ok(lib.nodeHeight('a', 460) === lib.nodeHeight('a', 460), 'nodeHeight belirlenimli');

  // --- not adları (bağlantı çözümü için)
  const md = git('-c', 'core.quotepath=off', 'ls-files', '-co', '--exclude-standard', '--', '*.md').split(/\r?\n/).filter(Boolean).filter((f) => fs.existsSync(path.join(ROOT, f)));
  const names = new Set(md.map((f) => path.basename(f, '.md').toLowerCase()));
  const paths = new Set(md.map((f) => f.replace(/\.md$/i, '').toLowerCase()));

  const canvases = git('ls-files', '-co', '--exclude-standard', '--', '*.canvas').split(/\r?\n/).filter(Boolean).filter((f) => fs.existsSync(path.join(ROOT, f)));
  ok(canvases.length >= 5, `tuvaller bulundu (${canvases.join(', ')})`);
  for (const f of canvases) {
    let c; try { c = JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')); } catch (e) { ok(false, `${f} geçerli JSON`, e.message); continue; }
    const tag = path.basename(f);
    ok(Array.isArray(c.nodes) && Array.isArray(c.edges), `${tag}: nodes ve edges dizi`);
    const ids = c.nodes.map((n) => n.id);
    ok(new Set(ids).size === ids.length, `${tag}: düğüm kimlikleri tekil`);
    const edgeIds = c.edges.map((e) => e.id);
    ok(new Set(edgeIds).size === edgeIds.length, `${tag}: ok kimlikleri tekil`);
    const badNode = c.nodes.filter((n) => !TYPES.includes(n.type) || ![n.x, n.y, n.width, n.height].every(Number.isFinite) || n.width <= 0 || n.height <= 0);
    ok(badNode.length === 0, `${tag}: düğüm tür/konum/boyut geçerli`, badNode.map((n) => n.id).join(', '));
    const badColor = c.nodes.concat(c.edges).filter((x) => x.color != null && !/^([1-6]|#[0-9a-fA-F]{6})$/.test(String(x.color)));
    ok(badColor.length === 0, `${tag}: renkler 1–6 ya da #rrggbb`, badColor.map((n) => n.id).join(', '));
    const badEdge = c.edges.filter((e) => !ids.includes(e.fromNode) || !ids.includes(e.toNode) || (e.fromSide && !SIDES.includes(e.fromSide)) || (e.toSide && !SIDES.includes(e.toSide)));
    ok(badEdge.length === 0, `${tag}: oklar var olan düğümleri bağlar`, badEdge.map((e) => e.id).join(', '));
    const loops = c.edges.filter((e) => e.fromNode === e.toNode);
    ok(loops.length === 0, `${tag}: kendine dönen ok yok`);
    // çakışma
    const over = [];
    for (let i = 0; i < c.nodes.length; i++) for (let j = i + 1; j < c.nodes.length; j++) {
      const a = c.nodes[i], b = c.nodes[j];
      if (a.type === 'group' || b.type === 'group') continue;
      if (a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height) over.push(`${a.id}×${b.id}`);
    }
    ok(over.length === 0, `${tag}: kutular çakışmaz`, over.join(', '));
    // her düğüm bir oka bağlı (kopuk kutu okunurluğu bozar); başlık/giriş kutuları dahil
    const linked = new Set(c.edges.flatMap((e) => [e.fromNode, e.toNode]));
    // grup içindeki kutu, grubu bir okla bağlıysa bağlı sayılır
    const inLinkedGroup = (n) => c.nodes.some((g) => g.type === 'group' && linked.has(g.id) && n.x >= g.x && n.y >= g.y && n.x + n.width <= g.x + g.width && n.y + n.height <= g.y + g.height);
    const lonely = c.nodes.filter((n) => !linked.has(n.id) && !inLinkedGroup(n) && !String(n.id).startsWith('alan-') && n.id !== 'nav-tuvaller'); // nav-tuvaller: tuvaller arası gezinti kutusu, okla bağlanmaz
    ok(lonely.length === 0, `${tag}: kopuk üst düzey kutu yok`, lonely.map((n) => n.id).join(', '));
    // metin sığar
    const tight = c.nodes.filter((n) => n.type === 'text' && n.height < lib.nodeHeight(n.text, n.width, { min: 0 }));
    ok(tight.length === 0, `${tag}: metin kutuya sığar`, tight.map((n) => `${n.id}(${n.height}<${lib.nodeHeight(n.text, n.width, { min: 0 })})`).join(', '));
    // bağlantılar ve dosya düğümleri
    const dead = [];
    for (const n of c.nodes) {
      if (n.type === 'file' && !fs.existsSync(path.join(ROOT, n.file))) dead.push(`${n.id}:${n.file}`);
      if (n.type !== 'text') continue;
      for (const m of n.text.matchAll(/\[\[([^\]|#^]+)/g)) {
        const t = m[1].trim().toLowerCase().replace(/\.md$/, '');
        if (/\.canvas$/.test(t)) { if (!fs.existsSync(path.join(ROOT, 'docs/brain', m[1].trim()))) dead.push(`${n.id}→${m[1]} (tuval dosyası yok)`); continue; } // tuvaller arası gezinti: dosya var mı
        if (!(names.has(t) || paths.has(t) || names.has(path.basename(t)) && paths.has(t))) dead.push(`${n.id}→${m[1]}`);
      }
    }
    ok(dead.length === 0, `${tag}: bağlantılar ve dosya düğümleri çözülür`, dead.slice(0, 6).join(', '));
  }

  // --- Bases
  const bases = git('ls-files', '-co', '--exclude-standard', '--', '*.base').split(/\r?\n/).filter(Boolean).filter((f) => fs.existsSync(path.join(ROOT, f)));
  ok(bases.length >= 5, `base dosyaları bulundu (${bases.length})`);
  for (const f of bases) {
    const t = fs.readFileSync(path.join(ROOT, f), 'utf8');
    const tag = path.basename(f);
    ok(/^views:\s*$/m.test(t) && /^\s+- type: (table|cards|list)/m.test(t), `${tag}: görünüm tanımlı`);
    ok(!/\t/.test(t), `${tag}: sekme karakteri yok (YAML)`);
    const dirs = [...t.matchAll(/file\.inFolder\("([^"]+)"\)/g)].map((m) => m[1]);
    const missing = dirs.filter((d) => !fs.existsSync(path.join(ROOT, d)));
    ok(missing.length === 0, `${tag}: filtredeki klasörler var`, missing.join(', '));
  }

  // --- .obsidian
  for (const f of fs.readdirSync(path.join(ROOT, '.obsidian')).filter((x) => x.endsWith('.json'))) {
    try { JSON.parse(fs.readFileSync(path.join(ROOT, '.obsidian', f), 'utf8')); ok(true, `.obsidian/${f} geçerli JSON`); } catch (e) { ok(false, `.obsidian/${f} geçerli JSON`, e.message); }
  }
  const g = JSON.parse(fs.readFileSync(path.join(ROOT, '.obsidian/graph.json'), 'utf8'));
  const types = new Set(md.flatMap((f) => { const m = /^type:\s*(\S+)/m.exec(fs.readFileSync(path.join(ROOT, f), 'utf8').slice(0, 800)); return m ? [m[1]] : []; }));
  const unknown = (g.colorGroups || []).map((x) => /\[type:([^\]]+)\]/.exec(x.query)).filter(Boolean).map((m) => m[1]).filter((t) => !types.has(t));
  ok(unknown.length === 0, 'grafik renk grupları var olan not türlerine bakar', unknown.join(', '));

  console.log(fails ? `\n${fails} hata` : '\ncanvas testleri geçti');
})();
