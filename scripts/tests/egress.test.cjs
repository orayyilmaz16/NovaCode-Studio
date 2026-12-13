// Dış istek (KVKK) envanteri bekçisi (scripts/egress-scan.mjs): koddaki https konakları docs/brain/details/security-dis-istekler.md ile eşleşmeli.
// Çalıştırma: node scripts/tests/egress.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');

(async () => {
  const E = await import(pathToFileURL(path.join(root, 'scripts/egress-scan.mjs')).href);
  const h = (t) => [...E.hostsIn(t)].sort().join();
  ok(h("fetch('https://API.Example-Host.io/v1/x?q=1')") === 'api.example-host.io', 'konak küçük harfe çevrilir, yol/sorgu atılır');
  ok(h('http://localhost:3000 https://127.0.0.1/x http://192.168.1.2 https://app.local/') === '', 'yerel ve özel adresler sayılmaz');
  ok(h('xmlns="http://www.w3.org/2000/svg" https://json-schema.org/draft') === '', 'ad alanı/şema kimlikleri ağ isteği sayılmaz');
  ok(h("const HOSTS = ['open-vsx.org', \"cdn.firma.dev\"]") === 'cdn.firma.dev,open-vsx.org', 'şemasız tırnaklı konak listeleri de yakalanır');
  ok(h("import x from './config.json'; const f = 'index.ts'; 'a.b'") === '', 'dosya adı gibi görünenler konak sayılmaz');
  ok(h('https://a.dev. ve https://b.dev, ve https://c.dev)') === 'a.dev,b.dev,c.dev', 'sondaki noktalama konağa karışmaz');

  const inv = E.parseInventory('x\n<!-- egress:start -->\napi.a.com | istek | A\n*.cdn.b.com | istek | B\nörnek.example | örnek | y\n<!-- egress:end -->\ny');
  ok(inv.length === 3 && inv[0].kind === 'istek' && inv[1].host === '*.cdn.b.com', 'envanter ayrıştırılır (konak | tür | not)');
  ok(E.parseInventory('blok yok').length === 0, 'blok yoksa boş liste');
  ok(E.allowed('api.a.com', inv) && E.allowed('x.cdn.b.com', inv) && !E.allowed('cdn.b.com', inv) && !E.allowed('evil-api.a.com.tr', inv) && !E.allowed('b.com', inv), 'izin: tam eşleşme ve *. joker; benzer/üst konak geçmez');
  const cmp = E.compare(new Map([['api.a.com', new Set(['f1'])], ['yeni.io', new Set(['z.cjs', 'a.cjs'])]]), inv);
  ok(cmp.unknown.length === 1 && cmp.unknown[0].host === 'yeni.io' && cmp.unknown[0].files.join() === 'a.cjs,z.cjs', 'envanterde olmayan konak "bilinmeyen" olarak dosyalarıyla raporlanır');
  ok(cmp.stale.join() === '*.cdn.b.com', 'listede olup kodda geçmeyen bayat satır olarak raporlanır (örnek türü hariç)');

  // geçici depo: kod taranır, test dosyası ve node_modules taranmaz
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-egress-'));
  const W = (f, t) => { fs.mkdirSync(path.join(tmp, path.dirname(f)), { recursive: true }); fs.writeFileSync(path.join(tmp, f), t); };
  W('electron/a.cjs', "fetch('https://yeni-servis.io/x')"); W('src/b.ts', "const u = 'https://api.a.com/'"); W('src/b.test.ts', "'https://test-only.dev/'"); W('electron/node_modules/p/i.js', "'https://nm.dev/'"); W('electron-main.cjs', "open('https://ana.dev/')");
  W(E.INVENTORY, '<!-- egress:start -->\napi.a.com | istek | A\n<!-- egress:end -->');
  const r = E.scan(tmp);
  ok(r.unknown.map((x) => x.host).join() === 'ana.dev,yeni-servis.io' && r.inventory === 1, 'yeni dış konak (electron/, kök dosya) yakalanır; test dosyası ve node_modules atlanır', JSON.stringify(r.unknown));
  fs.rmSync(tmp, { recursive: true, force: true });

  // GERÇEK DEPO: kodda envanterde olmayan dış konak yok (yeni bir dış istek eklenirse burada kırılır)
  const real = E.scan(root);
  ok(real.unknown.length === 0, 'gerçek depo: koddaki her dış konak envanterde (KVKK)', real.unknown.map((u) => `${u.host} (${u.files[0]})`).join('; '));
  ok(real.inventory >= 30, 'gerçek depo: envanter yüklendi', String(real.inventory));
  const kv = fs.readFileSync(path.join(root, 'docs/brain/actions/security-kvkk.md'), 'utf8');
  ok(/security-dis-istekler/.test(kv), 'security-kvkk aksiyonu envanter notuna bağlı');
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm dış istek envanteri testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
