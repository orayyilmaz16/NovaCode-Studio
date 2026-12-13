// GitHub Wiki kaynağı (docs/wiki/): TR+EN çift bütünlüğü, bağlantılar, gizli bilgi sızıntısı ve yayın iş akışı.
// Çalıştırma: node scripts/tests/wiki.test.cjs
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const dir = path.join(root, 'docs/wiki');
const read = (n) => fs.readFileSync(path.join(dir, n + '.md'), 'utf8');

(async () => {
  const { WIKI_PAIRS } = await import(pathToFileURL(path.join(root, 'scripts/vault.mjs')).href);
  const pages = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3));
  const content = pages.filter((p) => !p.startsWith('_'));
  const paired = new Set(WIKI_PAIRS.flat());

  const missing = WIKI_PAIRS.flat().filter((p) => !pages.includes(p));
  ok(missing.length === 0, 'her TR ve EN çift sayfası dosya olarak var', missing.join(', '));
  const lone = content.filter((p) => !paired.has(p));
  ok(lone.length === 0, 'çiftsiz (yalnız tek dilli) wiki sayfası yok', lone.join(', '));
  ok(new Set(pages).size === pages.length && pages.every((p) => /^[A-Za-z0-9_-]+$/.test(p)), 'sayfa adları GitHub Wiki için güvenli (harf, rakam, tire)');

  // bağlantılar: ](Sayfa) ve ](Sayfa#bölüm) yerel sayfaya çözülmeli
  const bad = [];
  for (const p of pages) {
    for (const m of read(p).matchAll(/\]\(([A-Za-z0-9_-]+)(?:#[^)]*)?\)/g)) if (!pages.includes(m[1])) bad.push(`${p} → ${m[1]}`);
  }
  ok(bad.length === 0, 'sayfa içi/kenar çubuğu bağlantılarının hedefi var', bad.join('; '));

  // kenar çubuğu her TR içerik sayfasına, Home-EN'e bağlanır
  const side = read('_Sidebar');
  const notInSide = WIKI_PAIRS.map(([tr]) => tr).filter((tr) => tr !== 'Home' && !new RegExp(`\\]\\(${tr}\\)`).test(side));
  ok(notInSide.length === 0 && /\]\(Home\)/.test(side) && /\]\(Home-EN\)/.test(side), 'kenar çubuğu tüm TR sayfalarına ve İngilizce girişe bağlı', notInSide.join(', '));

  // her EN sayfası kendi TR eşine, her TR EN eşine bağlanabilir (dil geçişi)
  const noSwitch = [];
  for (const [tr, en] of WIKI_PAIRS) {
    if (tr === 'Home') continue;
    if (!new RegExp(`\\]\\(${en}\\)`).test(read(tr))) noSwitch.push(`${tr}↛${en}`);
    if (!new RegExp(`\\]\\(${tr}\\)`).test(read(en))) noSwitch.push(`${en}↛${tr}`);
  }
  ok(noSwitch.length === 0, 'her TR/EN sayfası karşılığına bağlanır (dil geçişi)', noSwitch.join(', '));

  // her sayfa başlıkla başlar ve boş değil; TR/EN çift boyutları aşırı farklı değil (içerik eksik çevrilmemiş)
  const noTitle = content.filter((p) => !/^#\s+\S/m.test(read(p)) || read(p).length < 200);
  ok(noTitle.length === 0, 'her wiki sayfasında başlık ve içerik var', noTitle.join(', '));
  const lopsided = WIKI_PAIRS.filter(([tr, en]) => { const a = read(tr).length, b = read(en).length; return Math.min(a, b) / Math.max(a, b) < 0.35; }).map((x) => x.join('↔'));
  ok(lopsided.length === 0, 'TR ve EN karşılıkları boyut olarak yakın (biri çok kısa kalmamış)', lopsided.join(', '));

  // gizlilik: gerçek anahtar/IP/e-posta yok, yer tutucu kullanılmış
  const all = pages.map((p) => `${p}\n${read(p)}`).join('\n');
  ok(!/\b(?:sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,})/.test(all), 'wiki sayfalarında anahtar benzeri değer yok');
  ok(!/\b(?!127\.|0\.|192\.168\.|10\.|255\.)\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/.test(all.replace(/\b\d+\.\d+\.\d+\.\d+\s*(?:\/|sürüm)/g, '')), 'wiki sayfalarında gerçek sunucu IP adresi yok');

  // yayın iş akışı: yalnız docs/wiki değişince, kaynakta olmayanı siler, gizli veri yerine GITHUB_TOKEN kullanır
  const wf = fs.readFileSync(path.join(root, '.github/workflows/wiki-sync.yml'), 'utf8');
  ok(/docs\/wiki\/\*\*/.test(wf) && /branches:\s*\[?\s*main/.test(wf.replace(/\n\s*-\s*main/, ' main')), 'wiki-sync: yalnız main ve docs/wiki/** değişince çalışır');
  ok(/cp docs\/wiki\/\*\.md wiki-out\//.test(wf) && /-exec rm -rf/.test(wf), 'wiki-sync: kaynak tek gerçek, wikide elle yapılan değişiklik ezilir');
  ok(/secrets\.GITHUB_TOKEN/.test(wf) && !/ghp_|PAT_/.test(wf) && /persist-credentials:\s*false/.test(wf), 'wiki-sync: yalnız GITHUB_TOKEN, kalıcı kimlik bilgisi yok');
  ok(/concurrency|group:\s*wiki-sync/.test(wf), 'wiki-sync: eşzamanlı çalışma grubu var (yarış yok)');

  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm wiki testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
