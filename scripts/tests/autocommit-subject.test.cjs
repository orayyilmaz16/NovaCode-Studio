// scripts/auto-commit-lib.mjs: otomatik commit konusu (değişen alanlar) testleri.
const assert = require('assert');
const path = require('path');
const { pathToFileURL } = require('url');

const ok = (c, m) => { assert.ok(c, m); console.log('ok   ' + m); };

(async () => {
  const L = await import(pathToFileURL(path.join(__dirname, '..', 'auto-commit-lib.mjs')).href);

  ok(L.areaOf('electron/ai/ai-tools.cjs') === 'ai' && L.areaOf('src/components/AIAssistant.tsx') === 'ai', 'AI dosyaları ai alanı');
  ok(L.areaOf('electron/git/git.cjs') === 'git' && L.areaOf('src/components/GitPanel.tsx') === 'git', 'git alanı');
  ok(L.areaOf('electron-main.cjs') === 'electron' && L.areaOf('electron/workspace/fs-ipc.cjs') === 'electron', 'ana süreç electron alanı');
  ok(L.areaOf('electron/security/trust.cjs') === 'security' && L.areaOf('src/services/trustService.ts') === 'security', 'güvenlik alanı');
  ok(L.areaOf('scripts/tests/x.test.cjs') === 'tests' && L.areaOf('scripts/run-tests.mjs') === 'scripts', 'testler betiklerden önce ayrılır');
  ok(L.areaOf('.github/workflows/ci-cd.yml') === 'ci' && L.areaOf('src/i18n/uiText.ts') === 'i18n' && L.areaOf('src/App.tsx') === 'ui', 'ci, i18n, ui');
  ok(L.areaOf('docs/brain/DECISIONS.md') === 'docs' && L.areaOf('AGENT.md') === 'docs' && L.areaOf('durum.d/a.md') === 'docs', 'belgeler docs');
  ok(L.areaOf('package.json') === 'deps' && L.areaOf('tuhaf.bin') === 'misc', 'package.json deps, bilinmeyen misc');
  ok(L.areaOf('electron\\ai\\ai.cjs') === 'ai', 'Windows ters bölü yolu da tanınır');

  const s = L.commitSubject(['electron-main.cjs', 'electron/app/agent-window.cjs', 'scripts/tests/a.test.cjs', 'scripts/tests/b.test.cjs', 'scripts/tests/c.test.cjs', 'docs/x.md']);
  ok(s === 'chore(auto): 6 files · tests, electron, docs', 'alanlar çoktan aza sıralanır: ' + s);
  ok(L.commitSubject(['README.md']) === 'chore(auto): 1 file · docs', 'tekil "file"');
  ok(L.commitSubject([]) === 'chore(auto): 0 files', 'boş liste');
  const many = L.commitSubject(['a.bin', 'electron/ai/a.cjs', 'electron/git/a.cjs', 'electron/mcp/a.cjs', 'src/App.tsx', 'docs/a.md']);
  ok(/· [a-z]+, [a-z]+, [a-z]+, [a-z]+, …$/.test(many), 'en çok 4 alan, fazlası "…": ' + many);

  // Obsidian yakınlaştırması tek başına commit sebebi olmaz; renk grupları değişirse olur
  const g = (o) => JSON.stringify({ search: '', showOrphans: true, colorGroups: [{ query: 'a' }], scale: 0.3, ...o });
  ok(L.graphViewOnly(g({}), g({ scale: 0.5, repelStrength: 9 })) === true, 'graph.json: yalnız scale/kuvvet değişimi gürültü');
  ok(L.graphViewOnly(g({}), g({ scale: 0.5 }), ['.obsidian/nova-graph-seed.json']) === false && L.graphViewOnly(g({}), g({ scale: 0.5 }), ['x.md']) === true, 'graph.json: tohum damgası değiştiyse görünüm değerleri gürültü sayılmaz, damgasızken sayılır');
  ok(L.graphViewOnly(g({}), g({ colorGroups: [{ query: 'b' }] })) === false, 'graph.json: renk grubu değişimi commit edilir');
  ok(L.graphViewOnly('', g({})) === false && L.graphViewOnly(g({}), '{bozuk') === false, 'graph.json: okunamazsa commit edilir');

  // auto-release.yml "chore(auto): release" önekli commit'i atlar: konu asla bu önekle başlamamalı
  const rel = L.commitSubject(['scripts/release.mjs', 'release-notes/v1.md', 'CHANGELOG.md']);
  ok(!rel.startsWith('chore(auto): release') && /^chore\(auto\): \d+ /.test(rel), 'konu sayıyla başlar, release önekiyle karışmaz: ' + rel);
  ok(L.commitSubject(['scripts/tests/x.test.cjs', 'scripts/tests/y.test.cjs']).length < 72, 'konu kısa kalır');
})().catch((e) => { console.error(e); process.exit(1); });
