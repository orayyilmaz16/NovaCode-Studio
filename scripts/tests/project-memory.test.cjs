// Çok katmanlı proje hafızası (G22): electron/ai/project-memory.cjs + ai.cjs kancaları. Çalıştırma: node scripts/tests/project-memory.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const M = require(path.join(root, 'electron/ai/project-memory.cjs'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-pm-'));
const w = (rel, txt) => { const f = path.join(tmp, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, txt); return f; };
try {
  // kullanıcı genel hafızası
  const home = path.join(tmp, 'home'); w('home/.nova/NOVA.md', 'Her zaman Türkçe yaz.\n');
  ok(/Kullanıcı genel hafızası/.test(M.loadUserMemory(home)) && /Her zaman Türkçe/.test(M.loadUserMemory(home)), 'genel hafıza ~/.nova/NOVA.md okunur');
  ok(M.loadUserMemory(path.join(tmp, 'yok')) === '' && M.describeUserMemory(path.join(tmp, 'yok')) === null, 'dosya yoksa boş/null');
  w('home2/.nova/NOVA.md', 'x'.repeat(9000));
  ok(M.loadUserMemory(path.join(tmp, 'home2')).length < M.USER_MAX + 120 && M.describeUserMemory(path.join(tmp, 'home2')).truncated === true, 'genel hafıza ≤3000 karakter, kısaltma bildirilir');
  // klasör hafızası
  const proj = path.join(tmp, 'proj');
  w('proj/NOVA.md', 'kök kural'); w('proj/src/NOVA.md', 'src kuralı'); w('proj/src/api/AGENTS.md', 'api kuralı'); w('proj/src/api/v1/x.ts', '1'); w('proj/docs/a.md', '2'); w('proj/node_modules/p/NOVA.md', 'bağımlılık');
  const seen = new Set();
  const a = M.folderMemory(proj, 'src/api/v1/x.ts', seen);
  ok(/\[Klasör yönergesi: src\/NOVA\.md\]\nsrc kuralı/.test(a) && /\[Klasör yönergesi: src\/api\/AGENTS\.md\]\napi kuralı/.test(a) && !/kök kural/.test(a), 'alt klasör hafızaları dıştan içe eklenir; kökünki (zaten sistem isteminde) eklenmez', a);
  ok(a.indexOf('src kuralı') < a.indexOf('api kuralı'), 'sıra: üst klasör önce');
  ok(M.folderMemory(proj, 'src/api/v1/x.ts', seen) === '', 'aynı klasörler çalıştırma başına bir kez');
  ok(M.folderMemory(proj, 'docs/a.md', new Set()) === '', 'hafızası olmayan klasörde boş');
  ok(M.folderMemory(proj, 'node_modules/p/i.js', new Set()) === '', 'node_modules atlanır');
  ok(M.folderMemory(proj, path.join(proj, 'src/api/v1/x.ts'), new Set()).includes('api kuralı'), 'mutlak yol da kabul edilir');
  ok(M.folderMemory(proj, '../baska/x.ts', new Set()) === '' && M.folderMemory(proj, path.join(tmp, 'home/.nova/NOVA.md'), new Set()) === '' && M.folderMemory(proj, '', new Set()) === '' && M.folderMemory(proj, 5, new Set()) === '' && M.folderMemory(null, 'a', new Set()) === '', 'kök dışı/geçersiz hedef sessizce boş');
  // sembolik bağ (izin yoksa atla)
  let linked = false;
  try { fs.symlinkSync(path.join(proj, 'src'), path.join(proj, 'ln'), 'junction'); linked = true; } catch { /* izin yok */ }
  if (linked) ok(M.folderMemory(proj, 'ln/api/v1/x.ts', new Set()) === '', 'sembolik klasör bağı izlenmez');
  // tek tur toplam sınırı
  w('proj/big/NOVA.md', 'b'.repeat(5000)); w('proj/big/inner/NOVA.md', 'c'.repeat(5000)); w('proj/big/inner/f.ts', '3');
  const big = M.folderMemory(proj, 'big/inner/f.ts', new Set());
  ok(big.length <= M.TURN_MAX && big.length > 0, 'tek turda eklenen hafıza ≤6000 karakter', String(big.length));
  ok(M.countFolderMemories(proj) === 4, 'önizleme sayacı: src, src/api, big, big/inner (node_modules hariç; derinlik≤4)', String(M.countFolderMemories(proj)));
} catch (e) { fails++; process.exitCode = 1; console.log('FAIL beklenmeyen hata', e && e.stack); }
finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* */ } }
const ai = fs.readFileSync(path.join(root, 'electron/ai/ai.cjs'), 'utf8');
ok(/projMem\.loadUserMemory\(\)/.test(ai) && /memSeen: new Set\(\)/.test(ai) && /projMem\.folderMemory\(root, u\.input\.path, run\.memSeen\)/.test(ai), 'ai.cjs: genel hafıza sistem istemine, klasör hafızası araç sonucuna bağlı');
ok(ai.indexOf('projMem.folderMemory(') < ai.indexOf('injection.scanInjection(out)'), 'klasör hafızası enjeksiyon taramasından önce eklenir (taranır)');
const tx = (fs.readFileSync(path.join(root, 'src/i18n/uiTextAi.ts'), 'utf8') + fs.readFileSync(path.join(root, 'src/i18n/uiTextAiRest.ts'), 'utf8'));
const i = tx.indexOf('  aiMemLayers: {'); const b = i < 0 ? '' : tx.slice(i, tx.indexOf('\n  },', i));
ok(['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)), 'metin 8 dilde');
console.log(fails ? `\n${fails} test başarısız` : '\nproject-memory testleri geçti');
