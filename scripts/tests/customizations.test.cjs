// Özelleştirmeler penceresi testi: saf ayrıştırıcılar (customizations.ts) derlenip çalıştırılır; tarama sahte bir electronAPI ile denenir;
// 8 dil, yerleşik araç adlarının ana süreçle eşleşmesi ve bağlantılar sözleşme olarak denetlenir.
// Çalıştırma: node scripts/tests/customizations.test.cjs
const fs = require('fs');
const path = require('path');
const vm = require('vm');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, `beklenen ${JSON.stringify(b)}, gelen ${JSON.stringify(a)}`);
const root = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];

(async () => {
  const { transformSync } = await import('rolldown/experimental');
  const out = transformSync('customizations.ts', read('src/services/customizations.ts'), { lang: 'ts' });
  const names = ['parseFrontmatter', 'firstLine', 'describeMd', 'parseHooks', 'parseCanvas', 'collectCanvasPaths', 'scanWorkspace', 'touchesCustomizations', 'BUILTIN_TOOLS', 'EMPTY_SCAN'];
  const js = out.code.replace(/^export \{[^}]*\};?$/gm, '').replace(/^export (async function|function|const) /gm, '$1 ') + `\nmodule.exports = { ${names.join(', ')} };`;
  const mod = { exports: {} };
  const sandbox = { module: mod, exports: mod.exports, window: undefined, Promise, Date, JSON, Set, Object, Array, String, Number, RegExp };
  vm.runInNewContext(js, sandbox);
  const m = mod.exports;

  // ---- frontmatter ----
  const fm = m.parseFrontmatter('---\nname: "reviewer"\ndescription: Kod inceler\nmodel: opus\n---\n# Başlık\n\nGövde');
  eq(fm.meta, { name: 'reviewer', description: 'Kod inceler', model: 'opus' }, 'frontmatter anahtarları, tırnak temizlenir');
  ok(fm.body.startsWith('# Başlık'), 'frontmatter gövdeyi ayırır');
  eq(m.parseFrontmatter('düz metin').meta, {}, 'frontmatter yoksa boş meta');
  eq(m.parseFrontmatter('---\r\nname: x\r\n---\r\nb').meta, { name: 'x' }, 'CRLF dosya okunur');
  eq(m.parseFrontmatter(null).meta, {}, 'null girdi çökmez');
  eq(m.firstLine('\n# Başlık\n\n> Asıl açıklama\n'), 'Başlık', 'firstLine başlık işaretini atar');
  eq(m.firstLine('\n\n   \n'), '', 'firstLine boşta boş döner');

  // ---- describeMd ----
  const d = m.describeMd('agents', '/p/.claude/agents/rev.md', '.claude/agents', 'rev.md', '---\ndescription: Hızlı\ntools: Read, Grep\n---\nx');
  ok(d.name === 'rev' && d.desc === 'Hızlı' && d.meta.tools === 'Read, Grep' && d.kind === 'agents', 'ad dosyadan, açıklama frontmatter\'dan');
  eq(m.describeMd('commands', '/p/a.prompt.md', 'x', 'a.prompt.md', 'Merhaba dünya').name, 'a', '.prompt.md uzantısı atılır');
  eq(m.describeMd('commands', '/p/a.md', 'x', 'a.md', '# T\nİlk satır').desc, 'T', 'açıklama yoksa ilk anlamlı satır');
  ok(m.describeMd('skills', '/p/s', 'x', 's', 'a'.repeat(9000)).preview.length === 4000, 'önizleme sınırlı');

  // ---- hooks ----
  const hooks = m.parseHooks(JSON.stringify({ hooks: {
    Stop: [{ hooks: [{ type: 'command', command: 'node a.mjs' }] }],
    PreToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command: 'echo 1' }, { type: 'command' }] }, null, 'x'],
    Bad: 'x',
  } }), '.claude/settings.json');
  eq(hooks.map((h) => [h.event, h.matcher, h.command]), [['Stop', '', 'node a.mjs'], ['PreToolUse', 'Bash', 'echo 1']], 'kancalar düzleşir, komutsuz/bozuk girdi atlanır');
  eq(m.parseHooks('{bozuk', 'f'), [], 'bozuk JSON boş döner');
  eq(m.parseHooks('{"a":1}', 'f'), [], 'hooks alanı yoksa boş');
  eq(m.parseHooks('{"hooks":[]}', 'f'), [], 'hooks dizi ise boş');
  ok(new Set(hooks.map((h) => h.id)).size === hooks.length, 'kanca kimlikleri benzersiz');

  // ---- canvas ----
  eq(m.parseCanvas('{"nodes":[{},{}],"edges":[{}]}'), { nodes: 2, edges: 1 }, 'tuval düğüm/bağlantı sayısı');
  eq(m.parseCanvas('{}'), { nodes: 0, edges: 0 }, 'boş tuval');
  eq(m.parseCanvas('x'), null, 'bozuk tuval null');
  const tree = [
    { id: '1', name: 'a.canvas', path: '/p/a.canvas', type: 'file' },
    { id: '2', name: 'b.txt', path: '/p/b.txt', type: 'file' },
    { id: '3', name: 'd', path: '/p/d', type: 'folder', children: [{ id: '4', name: 'c.CANVAS', path: '/p/d/c.CANVAS', type: 'file' }, { id: '5', name: 'z.canvas', path: '/p/d/z.canvas', type: 'file', ignored: true }] },
    { id: '6', name: 'lazy', path: '/p/lazy', type: 'folder', lazy: true },
  ];
  eq(m.collectCanvasPaths(tree), ['/p/a.canvas', '/p/d/c.CANVAS'], 'ağaçtan .canvas (ignored ve lazy atlanır)');
  eq(m.collectCanvasPaths(tree, 1), ['/p/a.canvas'], 'tuval sınırı');

  // ---- izleyici süzgeci ----
  ok(m.touchesCustomizations(undefined) && m.touchesCustomizations([]), 'değişen yol bilinmiyorsa tara');
  ok(m.touchesCustomizations(['C:\\p\\.claude\\agents\\a.md']) && m.touchesCustomizations(['/p/CLAUDE.md']) && m.touchesCustomizations(['/p/x.canvas']) && m.touchesCustomizations(['/p/.github/prompts/a.md']), 'özelleştirme yolları taramayı tetikler');
  ok(!m.touchesCustomizations(['/p/src/App.tsx', '/p/README.md']), 'ilgisiz değişiklik taramayı tetiklemez');

  // ---- scanWorkspace (sahte API, Windows yolu) ----
  const R = 'C:\\proj';
  const fsx = {
    [`${R}\\.claude\\agents`]: [{ name: 'rev.md', path: `${R}\\.claude\\agents\\rev.md`, type: 'file' }, { name: 'not.txt', path: `${R}\\.claude\\agents\\not.txt`, type: 'file' }],
    [`${R}\\.claude\\skills`]: [{ name: 'rel', path: `${R}\\.claude\\skills\\rel`, type: 'folder' }, { name: 'empty', path: `${R}\\.claude\\skills\\empty`, type: 'folder' }],
    [`${R}\\.claude\\commands`]: [{ name: 'go.md', path: `${R}\\.claude\\commands\\go.md`, type: 'file' }],
  };
  const files = {
    [`${R}\\.claude\\agents\\rev.md`]: '---\ndescription: İncele\n---\n',
    [`${R}\\.claude\\skills\\rel\\SKILL.md`]: '---\nname: release\ndescription: Sürüm\n---\n',
    [`${R}\\.claude\\commands\\go.md`]: 'Git',
    [`${R}\\CLAUDE.md`]: '# Proje\nKurallar',
    [`${R}\\.claude\\settings.json`]: JSON.stringify({ hooks: { Stop: [{ hooks: [{ type: 'command', command: 'x' }] }] } }),
    [`${R}\\a.canvas`]: '{"nodes":[{}],"edges":[]}',
  };
  const reads = [];
  sandbox.window = {
    electronAPI: {
      readDirectory: async (p) => { if (p.includes('boom')) throw new Error('x'); return fsx[p] || []; },
      readFile: async (p, o) => { reads.push([p, o]); if (p === `${R}\\.github\\copilot-instructions.md`) throw new Error('okunamadı'); return Object.prototype.hasOwnProperty.call(files, p) ? files[p] : { success: false, error: 'not-found' }; },
    },
  };
  const r = await m.scanWorkspace(R, [{ id: 'c', name: 'a.canvas', path: `${R}\\a.canvas`, type: 'file' }]);
  eq(r.files.map((f) => `${f.kind}:${f.name}`).sort(), ['agents:rev', 'commands:go', 'instructions:CLAUDE', 'skills:release'], 'tarama: ajan, komut, beceri, yönerge bulundu');
  eq(r.hooks.map((h) => h.event), ['Stop'], 'tarama: kanca bulundu');
  eq(r.canvases.map((c) => [c.name, c.nodes]), [['a', 1]], 'tarama: tuval bulundu');
  ok(r.failed.includes('.github/copilot-instructions.md'), 'okunamayan konum failed listesinde, tarama sürer', JSON.stringify(r.failed));
  ok(reads.every(([, o]) => o && o.optional === true && o.maxBytes <= 131072), 'her okuma isteğe bağlı ve boyut sınırlı (günlük gürültüsü yok)');
  ok(r.files.find((f) => f.name === 'rev').path.startsWith(R + '\\'), 'yollar çalışma klasörünün içinde');
  const none = await m.scanWorkspace('', []);
  ok(none.files.length === 0 && none.hooks.length === 0, 'klasör yoksa boş sonuç');
  sandbox.window = undefined;
  eq((await m.scanWorkspace(R, [])).files, [], 'API yoksa boş sonuç, çökmez');

  // ---- sözleşme: yerleşik araçlar ana süreçle aynı ----
  const ai = read('electron/ai/ai-tools.cjs'); // TOOLS ajan araçları modülünde (ai.cjs'den ayrıldı)
  const mainTools = [...ai.slice(ai.indexOf('const TOOLS = [')).matchAll(/^\s*\{ name: '([a-z_]+)', description/gm)].map((x) => x[1]);
  eq(m.BUILTIN_TOOLS.map((x) => x.name), mainTools, 'BUILTIN_TOOLS adları ai.cjs TOOLS ile aynı');
  const approvalInMain = mainTools.filter((n) => new RegExp(`name: '${n}', description: '[^\\n]*Kullanıcı onayı gerekir`).test(ai));
  eq(m.BUILTIN_TOOLS.filter((x) => x.approval).map((x) => x.name), approvalInMain, 'onay gerektiren araçlar ana süreçle aynı');

  // ---- sözleşme: 8 dil ----
  const txt = read('src/i18n/uiTextCustom.ts');
  const keys = [...txt.matchAll(/^  (cz\w+): \{$/gm)].map((x) => x[1]);
  ok(keys.length >= 40, `metin anahtarları var (${keys.length})`);
  const blocks = txt.split(/^  cz\w+: \{$/m).slice(1);
  ok(blocks.every((b) => LANGS.every((l) => new RegExp(`\\b${l}: "[^"]+"`).test(b.split('\n  },')[0]))), 'her anahtar 8 dilde dolu');
  for (const k of [...read('src/components/CustomizationsWindow.tsx').matchAll(/t\('(cz\w+)'\)/g)].map((x) => x[1]).concat(m.BUILTIN_TOOLS.map((x) => x.key))) {
    if (!keys.includes(k)) ok(false, `kullanılan metin tanımlı: ${k}`);
  }
  ok(/CustomTextKey/.test(read('src/i18n/uiText.ts')), 'CustomTextKey TextKey birliğinde');
  const placeholders = (l) => keys.map((k) => { const b = txt.slice(txt.indexOf(`  ${k}: {`)); const line = b.slice(0, b.indexOf('\n  },')); const mm = new RegExp(`\\b${l}: "([^"]+)"`).exec(line); return mm ? (mm[1].match(/\{[a-z]\}/g) || []).sort().join('') : ''; });
  const base = placeholders('tr');
  ok(LANGS.every((l) => JSON.stringify(placeholders(l)) === JSON.stringify(base)), 'yer tutucular ({n}, {p}, {f}) her dilde aynı');

  // ---- sözleşme: bağlantılar ----
  const cw = read('src/components/CustomizationsWindow.tsx');
  const hk = read('src/services/useCustomizations.ts');
  const aw = read('src/components/AgentWindow.tsx');
  ok(/useFocusTrap\(panel, true, close\)/.test(cw) && /role="dialog"/.test(cw) && /aria-modal="true"/.test(cw), 'pencere: odak tuzağı, Esc ile kapanır, dialog rolü');
  ok(/onFileChanged/.test(hk) && /touchesCustomizations/.test(hk) && /addEventListener\('focus'/.test(hk) && /visibilitychange/.test(hk) && /if \(!enabled\) return;/.test(hk), 'canlılık: dosya izleyici, odak ve görünürlük');
  ok(/seq\.current\+\+/.test(hk) && /n === seq\.current/.test(hk), 'eski tarama yanıtı yenisini ezmez, kapanınca iptal');
  ok(/subscribeMcp/.test(hk) && /subscribeAutomations/.test(hk) && /useExtensions/.test(hk) && /useScan\(rootPath, files, moreOpen \|\| custOpen \|\| warm\)/.test(aw) && /custCounts\[b\.k\] - custCounts\[a\.k\]/.test(aw) && /aria-expanded=\{moreOpen\}/.test(aw) && /czMore/.test(aw) && !/useScan\(/.test(cw), 'canlılık: MCP, otomasyon, uzantı depoları');
  ok(!/dangerouslySetInnerHTML|innerHTML|eval\(/.test(cw), 'ham HTML yok (dosya içeriği düz metin olarak gösterilir)');
  ok(/CustomizationsWindow/.test(read('src/components/AgentWindow.tsx')) && /czOpen/.test(read('src/components/AgentWindow.tsx')), 'AgentWindow: pencere ve açma düğmesi bağlı');
  ok(!/readDir|readFile/.test(cw), 'bileşen dosya sistemine doğrudan dokunmaz (yalnız servis)');

  console.log(fails ? `\n${fails} test başarısız` : '\nTüm testler geçti');
})();
