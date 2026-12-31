// Referans kitaplık (G25): electron/ai/library.cjs (gerçek geçici klasör), IPC güvenliği, @library bağlantısı, 8 dil. Çalıştırma: node scripts/tests/library.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const L = require(path.join(root, 'electron/ai/library.cjs'));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-lib-'));
try {
  const w = (rel, txt) => { const p = path.join(dir, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, txt); };
  w('rehber/kurulum.md', '# Kurulum\n\nPostgreSQL veritabanını kurmak için önce sürücüyü indir ve yapılandırma dosyasını düzenle.\n\nSonra servisi başlat.');
  w('rehber/dagitim.md', '# Dağıtım\n\nDocker kapsayıcısı ile uygulamayı yayına al. Kubernetes isteğe bağlıdır.');
  w('notlar.txt', 'Haftalık toplantı notları: tasarım kararı alındı.');
  w('sayfa.html', '<html><style>p{color:red}</style><script>var gizliKod=1</script><body><p>Önbellek temizleme adımları&nbsp;burada.</p></body></html>');
  w('.env', 'ANAHTAR=değer'); w('gizli-notlar.md', 'password listesi'); w('resim.png', 'png'); w('node_modules/x/readme.md', 'bağımlılık metni');
  w('.gizli/a.md', 'gizli klasör'); w('buyuk.md', 'a'.repeat(L.MAX_FILE_BYTES + 10));
  let linked = false;
  try { fs.symlinkSync(path.join(dir, 'notlar.txt'), path.join(dir, 'bag.md')); linked = true; } catch { /* Windows */ }
  const idx = L.build(dir);
  const files = new Set(idx.chunks.map((c) => c.file));
  ok([...files].sort().join() === 'notlar.txt,rehber/dagitim.md,rehber/kurulum.md,sayfa.html', 'yalnız md/txt/html; gizli/.env/node_modules/büyük/ikili atlanır', [...files].join());
  if (linked) ok(!files.has('bag.md'), 'sembolik bağ izlenmez');
  ok(idx.files === 4 && !idx.truncated, 'dosya sayısı');
  const h = L.search(idx, 'postgresql veritabanı kurulum');
  ok(h.length >= 1 && h[0].file === 'rehber/kurulum.md', 'ilgili belge en üstte', JSON.stringify(h.map((x) => x.file)));
  ok(L.search(idx, 'kubernetes docker')[0].file === 'rehber/dagitim.md', 'ikinci sorgu doğru belgeyi getirir');
  const hh = L.search(idx, 'önbellek temizleme');
  ok(hh[0] && hh[0].file === 'sayfa.html' && !/<|gizliKod|color:red|&nbsp;/.test(hh[0].text), 'html etiket/script/stil temizlenir');
  ok(L.search(idx, 'zzzyokkelime').length === 0 && L.search(idx, 'ab').length === 0 && L.search(idx, '').length === 0, 'eşleşme/çok kısa/boş sorguda sonuç yok');
  ok(L.search(idx, 'toplantı notları tasarım').every((x) => x.text.length <= L.HIT_MAX) && L.search(idx, 'rehber').length <= L.TOP, 'sonuç sayısı ve uzunluğu sınırlı');
  ok(L.build(path.join(dir, 'yok')).files === 0, 'olmayan klasör hata vermez');
  ok(L.stripHtml('a &amp;lt; b &lt;c&gt; &amp;amp;') === 'a &lt; b <c> &amp;', 'html varlıkları çift çözülmez (&amp;lt; → &lt;)', L.stripHtml('a &amp;lt; b &lt;c&gt; &amp;amp;'));
  for (let i = 0; i < L.MAX_FILES + 20; i++) w(`toplu/d${i}.md`, `belge ${i}`);
  ok(L.build(dir).truncated === true && L.build(dir).files <= L.MAX_FILES, 'dosya sınırı aşılınca kalan atlanır (truncated)');
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
const ai = rd('electron/ai/ai.cjs');
ok(/ai:libraryChoose', async \(\) =>/.test(ai) && /dialog\.showOpenDialog/.test(ai) && !/ai:libraryChoose', async \(_e/.test(ai), 'klasörü yalnız kullanıcı diyalogla seçer (renderer yol veremez)');
ok(/ai:librarySearch', \(_e, query\)[\s\S]{0,200}typeof query !== 'string'/.test(ai) && /scrubSecrets\(h\.text\)/.test(ai) && /JSON\.stringify\(\{ folder: libState\.folder \}\)/.test(ai), 'arama typeof doğrular, sonuç sır temizli, diske yalnız klasör yolu yazılır');
ok(!/fetch\(|https?:\/\//.test(rd('electron/ai/library.cjs').replace(/\/\/.*$/gm, '')), 'kitaplık modülünde ağ çağrısı yok');
const cm = rd('src/services/contextMentions.ts');
ok(/'library'/.test(cm) && /selection\|library/.test(cm) && /id === 'library'/.test(rd('src/components/AIAssistant.tsx')) && /x:library/.test(rd('src/components/ComposerPicker.tsx')), '@library anması: tanıma, toplama, seçici');
ok(/<LibraryPanel \/>/.test(rd('src/components/SettingsPage.tsx')), 'Ayarlar > Yapay zekâ içinde panel');
const txtA = rd('src/i18n/uiTextAiPreview.ts'); const txtB = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
const has8 = (txt, k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); };
ok(['libTitle', 'libDesc', 'libChoose', 'libClear', 'libNone', 'libStatus', 'libTruncated', 'libPrivacy'].every((k) => has8(txtA, k)) && has8(txtB, 'aiCtxLibraryHint'), 'metinler 8 dilde');
console.log(fails ? `\n${fails} test başarısız` : '\nlibrary testleri geçti');
