// Büyük JSON akışlı dizin testleri (electron/workspace/json-index.cjs + viewer-io.cjs): doğruluk (JSON.parse ile karşılaştırma), parça sınırı,
// bozuk JSON, derin yapı, unicode, büyük sentetik dosya + bellek tavanı, IPC kapıları, CSV dışa aktarma girdi doğrulaması.
// Çalıştırma: node scripts/tests/json-index.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const J = require(path.join(ROOT, 'electron', 'workspace', 'json-index.cjs'));
const IO = require(path.join(ROOT, 'electron', 'workspace', 'viewer-io.cjs'));

// Tekrarlanabilir rastgele sayı üreteci (mulberry32)
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const WORDS = ['ayşe', 'İstanbul', 'ışık', 'çay', '😀 emoji', 'a"b', 'yol\\ters', 'satır\nsonu', 'tab\tbo', '\u2028ls', '', 'uzun'.repeat(30), '日本語', 'مرحبا'];
function gen(r, depth) {
  const k = r();
  if (depth > 3 || k < 0.35) {
    const p = r();
    if (p < 0.3) return WORDS[Math.floor(r() * WORDS.length)];
    if (p < 0.55) return Math.floor((r() - 0.5) * 1e6) / (r() < 0.5 ? 1 : 100);
    if (p < 0.65) return r() * 1e-7 * (r() < 0.5 ? -1 : 1);
    if (p < 0.8) return r() < 0.5;
    return null;
  }
  const n = Math.floor(r() * 6);
  if (k < 0.65) return Array.from({ length: n }, () => gen(r, depth + 1));
  const o = {};
  for (let i = 0; i < n; i++) o[(WORDS[Math.floor(r() * WORDS.length)] || 'k') + i] = gen(r, depth + 1);
  return o;
}
const kindOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v === 'object' ? 'object' : typeof v);
const entries = (v) => (Array.isArray(v) ? v.map((x, i) => [i, x]) : Object.entries(v));

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-json-'));
  const put = (name, text) => { const f = path.join(dir, name); fs.writeFileSync(f, text); return f; };
  try {
    // 1) Doğruluk: rastgele geçerli belgeler JSON.parse ile aynı yapıyı verir; küçük parça boyutuyla (7 bayt) sınır durumları da denenir
    let docs = 0;
    let bad = '';
    for (let seed = 1; seed <= 120 && !bad; seed++) {
      const r = rng(seed);
      const doc = gen(r, 0);
      const text = JSON.stringify(doc, null, seed % 3 === 0 ? 2 : seed % 3 === 1 ? 0 : '\t');
      const f = put(`d${seed}.json`, text);
      for (const chunk of seed <= 25 ? [undefined, 7, 1] : [undefined, 7]) {
        const o = await J.openIndex(f, { chunk, limit: 500 });
        if (!o.ok) { bad = `seed ${seed} chunk ${chunk}: ${JSON.stringify(o)}`; break; }
        const buf = Buffer.from(text, 'utf8');
        if (o.root.kind !== kindOf(doc) || o.root.start < 0 || o.root.end > buf.length) { bad = `seed ${seed}: kök türü ${o.root.kind} != ${kindOf(doc)}`; break; }
        if (kindOf(doc) === 'object' || kindOf(doc) === 'array') {
          const want = entries(doc);
          if (o.total !== want.length || o.children.length !== want.length) { bad = `seed ${seed}: çocuk sayısı ${o.total}/${o.children.length} != ${want.length}`; break; }
          for (let i = 0; i < want.length; i++) {
            const c = o.children[i];
            const [k, v] = want[i];
            const slice = buf.toString('utf8', c.start, c.end);
            let same = false;
            try { same = JSON.stringify(JSON.parse(slice)) === JSON.stringify(v); } catch { same = false; }
            if (c.i !== i || c.kind !== kindOf(v) || !same || (Array.isArray(doc) ? c.key !== undefined : c.key !== String(k) && !(c.key.endsWith('…') && String(k).startsWith(c.key.slice(0, -1))))) { bad = `seed ${seed} çocuk ${i}: ${JSON.stringify(c).slice(0, 200)} != ${JSON.stringify(v).slice(0, 80)}`; break; }
            if ((c.kind === 'object' || c.kind === 'array') && c.count !== entries(v).length) { bad = `seed ${seed} çocuk ${i}: sayı ${c.count} != ${entries(v).length}`; break; }
            if (c.kind === 'string' && !c.more && c.preview !== v) { bad = `seed ${seed} çocuk ${i}: dize önizleme`; break; }
            if (c.kind === 'string' && c.more && !v.startsWith(c.preview)) { bad = `seed ${seed} çocuk ${i}: kırpılmış önizleme ön ek değil`; break; }
            if ((c.kind === 'number' || c.kind === 'boolean' || c.kind === 'null') && JSON.parse(c.preview) !== v) { bad = `seed ${seed} çocuk ${i}: skaler önizleme ${c.preview}`; break; }
            // iç içe: bir kapsayıcının çocukları da aynı (tembel sayfa)
            if ((c.kind === 'object' || c.kind === 'array') && c.count > 0) {
              const ch = await J.children(f, { start: c.start, end: c.end, sig: o.sig, skip: 0, limit: 500 }, { chunk });
              if (!ch.ok || ch.children.length !== c.count || ch.children.some((x, j) => x.kind !== kindOf(entries(v)[j][1]))) { bad = `seed ${seed} iç çocuklar: ${JSON.stringify(ch).slice(0, 200)}`; break; }
            }
          }
        }
      }
      docs++;
    }
    ok(!bad && docs === 120, '120 rastgele belge (parça 1/7/256K bayt): tür, sayı, aralık, önizleme JSON.parse ile aynı', bad);

    // 2) Sayfalama: skip/limit, hasMore, aralığın tamamı birleşir
    const arr = Array.from({ length: 2500 }, (_, i) => ({ id: i, ad: `n${i}` }));
    const fa = put('arr.json', JSON.stringify(arr));
    const oa = await J.openIndex(fa, { limit: 100 });
    ok(oa.ok && oa.total === 2500 && oa.children.length === 100 && oa.hasMore === true, 'kök sayfası: 100 çocuk, toplam 2500, hasMore', JSON.stringify({ t: oa.total, n: oa.children.length }));
    const seen = [...oa.children];
    while (seen.length < 2500) {
      const pg = await J.children(fa, { start: oa.root.start, end: oa.root.end, sig: oa.sig, skip: seen.length, limit: 700 });
      if (!pg.ok) break;
      seen.push(...pg.children);
      if (!pg.hasMore) break;
    }
    ok(seen.length === 2500 && seen.every((c, i) => c.i === i && c.count === 2), 'sayfa sayfa istenince 2500 çocuğun hepsi sırayla gelir');
    const last = await J.children(fa, { start: oa.root.start, end: oa.root.end, sig: oa.sig, skip: 2400, limit: 500 });
    ok(last.ok && last.children.length === 100 && last.hasMore === false, 'son sayfa hasMore=false');
    const empty = await J.children(fa, { start: oa.root.start, end: oa.root.end, sig: oa.sig, skip: 5000, limit: 10 });
    ok(empty.ok && empty.children.length === 0 && empty.hasMore === false, 'aralık dışı skip boş sayfa döner');

    // 3) Skaler kök, boş kapsayıcılar, BOM
    const rs = await J.openIndex(put('s.json', ' 42 \n'));
    ok(rs.ok && rs.root.kind === 'number' && rs.children.length === 0, 'skaler kök (sayı)');
    const fs2 = put('s2.json', '"merhaba"');
    const rstr = await J.openIndex(fs2);
    ok(rstr.ok && rstr.root.kind === 'string' && (await J.valueText(fs2, { start: rstr.root.start, end: rstr.root.end, sig: rstr.sig })).text === 'merhaba', 'skaler kök (dize) ve değer metni');
    const re = await J.openIndex(put('e.json', '{}'));
    ok(re.ok && re.root.kind === 'object' && re.total === 0 && re.children.length === 0, 'boş nesne');
    const bom = await J.openIndex(put('b.json', '\uFEFF{"a":[1,2]}'));
    ok(bom.ok && bom.children[0].key === 'a' && bom.children[0].count === 2 && bom.children[0].start === 8, 'UTF-8 BOM atlanır, bayt konumları mutlak kalır', JSON.stringify(bom));

    // 4) Bozuk JSON: hepsi güvenli hata ({ok:false}), fırlatma yok
    const invalid = ['', '   ', '{', '[1,2', '{"a":}', '{"a" 1}', '{"a":1,}', '[1,]', '[,1]', '{,}', '{"a":1 "b":2}', '[1 2]', '{"a":tru}', '[01]', '[1.]', '[.5]', '[-]', '[+1]', '"abc', '"a\nb"', '"\\x"', '"\\u12G4"', '{"a":1}}', '[1]]', '{"a":1}x', 'nul', "{'a':1}", '[1,2,3', '{"a":{"b":[}}', '[}', '{]', '{"a"', '{"a":', '[NaN]', '[Infinity]', '{1:2}', '["a" "b"]', '\u0000', '{"a":1}\u0000', 'undefined', '[1e]', '[1e+]', '-', '[0x10]', '[1,2]]'];
    let allBad = true;
    for (const [i, t] of invalid.entries()) {
      let parseFails = false; try { JSON.parse(t); } catch { parseFails = true; }
      const r = await J.openIndex(put(`bad${i}.json`, t), { chunk: i % 2 ? 3 : undefined });
      if (parseFails && (r.ok || r.error !== 'invalid')) { allBad = false; console.log('  beklenen invalid:', JSON.stringify(t), JSON.stringify(r)); }
      if (!parseFails && !r.ok) { allBad = false; console.log('  geçerli ama reddedildi:', JSON.stringify(t), JSON.stringify(r)); }
    }
    ok(allBad, `${invalid.length} bozuk/sınırda girdi: JSON.parse ile aynı karar, güvenli hata kodu`);
    // Rastgele bozma: bir bayt değiştir/sil → JSON.parse ile aynı geçerlilik kararı
    let mism = 0; let tested = 0;
    for (let seed = 200; seed < 260; seed++) {
      const r = rng(seed);
      const text = JSON.stringify(gen(r, 0));
      for (let m = 0; m < 6; m++) {
        const pos = Math.floor(r() * (text.length + 1));
        const variants = [text.slice(0, pos) + text.slice(pos + 1), text.slice(0, pos) + '{}[],:"\\ 0aé-'[Math.floor(r() * 13)] + text.slice(pos), text.slice(0, pos)];
        for (const v of variants) {
          let pf = false; try { JSON.parse(v); } catch { pf = true; }
          const res = await J.openIndex(put('m.json', v));
          tested++;
          if (pf === res.ok) { mism++; if (mism < 4) console.log('  uyuşmazlık:', JSON.stringify(v).slice(0, 120), JSON.stringify(res).slice(0, 120)); }
        }
      }
    }
    ok(mism === 0 && tested > 900, `bozulmuş ${tested} varyantta geçerlilik kararı JSON.parse ile birebir`, `uyuşmayan: ${mism}`);

    // 5) Unicode: anahtar/değer, çok baytlı karakterler parça sınırına denk gelse de bozulmaz
    const uni = { 'İstanbul çay ☕': 'ışık 😀 日本語', '\\u00e7': 'sürpriz', 'emoji😀anahtar': ['مرحبا', 'ğ'.repeat(700)] };
    const fu = put('u.json', JSON.stringify(uni).replace('ç', '\\u00e7'));
    for (const chunk of [undefined, 1, 2, 3, 5]) {
      const u = await J.openIndex(fu, { chunk });
      const keys = u.ok ? u.children.map((c) => c.key) : [];
      const longKid = u.ok ? u.children[2] : null;
      const lng = u.ok ? await J.children(fu, { start: longKid.start, end: longKid.end, sig: u.sig, limit: 10 }, { chunk }) : null;
      ok(u.ok && keys[0] === 'İstanbul çay ☕' && u.children[0].preview === 'ışık 😀 日本語' && keys[1] === uni['\\u00e7'] === false && keys[2] === 'emoji😀anahtar' && lng.ok && lng.children[0].preview === 'مرحبا' && lng.children[1].more === true && lng.children[1].preview.length > 100 && !/\uFFFD/.test(lng.children[1].preview), `unicode (parça ${chunk || 'varsayılan'}): anahtar/değer sağlam, uzun dize kırpılır`, JSON.stringify(u).slice(0, 300));
    }

    // 6) Derin yapı: iç içe 50.000 dizi (yığın taşmaz), 100.001 reddedilir
    const deep = '['.repeat(50000) + '1' + ']'.repeat(50000);
    const fdeep = put('deep.json', deep);
    const dd = await J.openIndex(fdeep);
    ok(dd.ok && dd.root.kind === 'array' && dd.children.length === 1 && dd.children[0].count === 1, 'derin yapı (50.000 düzey): akışla taranır, taşma yok');
    const dd2 = await J.openIndex(put('deep2.json', '['.repeat(100001)));
    ok(!dd2.ok && dd2.error === 'invalid' && dd2.reason === 'too-deep', 'derinlik üst sınırı aşılınca güvenli hata (too-deep)');
    let node = { start: dd.children[0].start, end: dd.children[0].end };
    let levels = 0;
    for (; levels < 25; levels++) {
      const ch = await J.children(fdeep, { ...node, sig: dd.sig, limit: 5 });
      if (!ch.ok || !ch.children[0] || ch.children[0].kind !== 'array') break;
      node = ch.children[0];
    }
    ok(levels === 25, 'derin yapıda düğüm düğüm inilebilir');

    // 7) Aralık/imza doğrulaması: bozuk istek güvenle reddedilir
    const sig = oa.sig;
    const R = (n) => J.children(fa, n);
    const size = fs.statSync(fa).size;
    const cases = [
      [{ start: -1, end: 10, sig }, 'bad-range'], [{ start: 0, end: size + 1, sig }, 'bad-range'], [{ start: 5, end: 5, sig }, 'bad-range'], [{ start: 9, end: 3, sig }, 'bad-range'],
      [{ start: 1.5, end: 10, sig }, 'bad-range'], [{ start: '0', end: 10, sig }, 'bad-range'], [{ start: 0, end: 10, sig, skip: -1 }, 'bad-range'], [{ start: 0, end: 10, sig: 'x' }, 'changed'], [{ start: 0, end: 10 }, 'changed'], [null, 'bad-range'], ['x', 'bad-range'],
      [{ start: 1, end: 6, sig }, 'bad-range'], // kapsayıcı olmayan başlangıç ('{' değil)
    ];
    const outs = await Promise.all(cases.map(async ([n]) => (await R(n)).error));
    ok(cases.every(([, want], i) => (want === 'bad-range' ? outs[i] === 'bad-range' || outs[i] === 'invalid' : outs[i] === want)), 'children: geçersiz/aralık dışı/imzasız/skaler aralık güvenle reddedilir', JSON.stringify(outs));
    const fch = put('chg.json', '[1,2,3]');
    const ochg = await J.openIndex(fch);
    fs.writeFileSync(fch, '[1,2,3,4,5,6]');
    const later = new Date(Date.now() + 5000); fs.utimesSync(fch, later, later);
    ok((await J.children(fch, { start: ochg.root.start, end: ochg.root.end, sig: ochg.sig })).error === 'changed', 'dosya sonradan değişince "changed"');
    const vt = await J.valueText(fa, { start: oa.children[0].start, end: oa.children[0].end, sig });
    ok(vt.ok && JSON.parse(vt.text).id === 0 && vt.text.includes('\n'), 'değer metni: nesne girintili JSON');
    ok((await J.valueText(fa, { start: 0, end: size, sig })).ok, '2 MB altı değer metni alınır');
    ok(J.VALUE_MAX === 2 * 1024 * 1024 && J.MAX_FILE === 64 * 1024 * 1024 && J.PAGE_MAX === 2000, 'sınırlar: değer 2 MB, dosya 64 MB, sayfa 2000');
    ok((await J.openIndex(path.join(dir, 'yok.json'))).error === 'read' && (await J.openIndex(dir)).error === 'not-file', 'olmayan dosya/klasör güvenli hata');

    // 8) Büyük sentetik dosya: ≈ 56 MB, bellek tavanı (tüm dosya belleğe alınmaz), sayılar doğru
    const big = path.join(dir, 'buyuk.json');
    const fd = fs.openSync(big, 'w');
    let rows = 0; let bytes = 0;
    let pend = [];
    const flush = () => { if (pend.length) { fs.writeSync(fd, Buffer.from(pend.join(''))); pend = []; } };
    const w = (s) => { pend.push(s); bytes += Buffer.byteLength(s); if (pend.length > 2000) flush(); };
    w('{"kayitlar":[');
    const target = 56 * 1024 * 1024;
    const filler = 'x'.repeat(180);
    for (; bytes < target - 200; rows++) w((rows ? ',' : '') + `{"id":${rows},"ad":"kayıt ${rows} \\"ç\\" ${filler}","aktif":${rows % 2 === 0},"alt":{"a":[1,2,3],"b":null}}`);
    w('],"son":"bitti"}');
    flush();
    fs.closeSync(fd);
    const bigSize = fs.statSync(big).size;
    const mem = () => { const m = process.memoryUsage(); return m.heapUsed + m.arrayBuffers; };
    if (global.gc) global.gc();
    const base = mem();
    let peak = 0;
    const t0 = Date.now();
    const ob = await J.openIndex(big, { limit: 500, onChunk: () => { peak = Math.max(peak, mem() - base); } });
    const ms = Date.now() - t0;
    ok(bigSize > 50 * 1024 * 1024 && bigSize <= J.MAX_FILE, `sentetik dosya ${(bigSize / 1048576).toFixed(0)} MB, ${rows} kayıt`);
    ok(ob.ok && ob.root.kind === 'object' && ob.total === 2 && ob.children[0].key === 'kayitlar' && ob.children[0].count === rows && ob.children[1].preview === 'bitti', 'büyük dosya doğrulandı: kök 2 anahtar, "kayitlar" dizisi tam kayıt sayısını bildirir', JSON.stringify(ob).slice(0, 300));
    ok(peak < 40 * 1024 * 1024, `bellek tavanı: tarama sırasında artış ${(peak / 1048576).toFixed(1)} MB < 40 MB (dosya ${(bigSize / 1048576).toFixed(0)} MB belleğe alınmıyor)`, String(peak));
    console.log(`  bilgi: ${rows} kayıt, ${ms} ms`);
    const kay = ob.children[0];
    const pg = await J.children(big, { start: kay.start, end: kay.end, sig: ob.sig, skip: rows - 3, limit: 10 });
    ok(pg.ok && pg.children.length === 3 && pg.children[2].i === rows - 1 && pg.children[2].count === 4 && pg.hasMore === false, 'büyük dizinin son sayfasına atlanır (tembel)', JSON.stringify(pg).slice(0, 200));
    const first = await J.children(big, { start: kay.start, end: kay.end, sig: ob.sig, skip: 0, limit: 5 });
    ok(first.ok && first.children.length === 5 && first.hasMore === true && first.children[4].i === 4, 'ilk sayfa erken durur (hasMore)');
    const sub = await J.children(big, { start: first.children[0].start, end: first.children[0].end, sig: ob.sig });
    ok(sub.ok && sub.children.map((c) => c.key).join() === 'id,ad,aktif,alt' && sub.children[1].preview.startsWith('kayıt 0 "ç"') && sub.children[3].count === 2, 'kayıt içi çocuklar: anahtar, kaçışlı dize, iç içe sayı');
    const tooBig = path.join(dir, 'asiri.json');
    fs.closeSync(fs.openSync(tooBig, 'w')); fs.truncateSync(tooBig, J.MAX_FILE + 1); // seyrek dosya: 64 MB + 1
    const rb = await J.openIndex(tooBig);
    ok(!rb.ok && rb.error === 'too-large', '64 MB üstü dosya reddedilir (too-large)');
    fs.unlinkSync(big); fs.unlinkSync(tooBig);

    // 9) IPC kapıları (sahte ipcMain): gönderen, yol, uzantı, izin
    const handlers = {};
    const fakeIpc = { handle: (ch, fn) => { handlers[ch] = fn; } };
    let sender = true;
    IO.register({ ipcMain: fakeIpc, isAllowed: (p) => p.startsWith(dir), dialog: { showSaveDialog: async () => ({ canceled: true }) }, getWindow: () => null, fromMain: () => sender });
    ok(['json:open', 'json:children', 'json:value', 'viewer:exportCsv'].every((c) => typeof handlers[c] === 'function'), 'dört kanal kaydedildi');
    const call = (ch, ...a) => handlers[ch]({}, ...a);
    ok((await call('json:open', fa)).ok, 'izinli .json açılır');
    ok((await call('json:open', path.join(os.tmpdir(), 'baska.json'))).error === 'outside', 'izin dışı yol reddedilir');
    ok((await call('json:open', put('x.txt', '{}'))).error === 'outside', '.json olmayan uzantı reddedilir');
    ok((await call('json:open', fa + '\0.json')).error === 'outside' && (await call('json:open', 42)).error === 'outside' && (await call('json:open', 'a'.repeat(5000) + '.json')).error === 'outside', 'NUL / sayı / aşırı uzun yol reddedilir');
    ok((await call('json:children', fa, 'x')).error === 'bad-range' && (await call('json:value', fa, null)).error === 'bad-range', 'düğüm nesne değilse güvenle reddedilir');
    sender = false;
    ok((await call('json:open', fa)).error === 'forbidden' && (await call('json:children', fa, {})).error === 'forbidden' && (await call('viewer:exportCsv', 'a', ['a'], [['1']])).error === 'forbidden', 'ana pencere dışı gönderen reddedilir');
    sender = true;

    // 10) CSV dışa aktarma girdi doğrulaması ve formül enjeksiyonu önlemi
    const x = IO.csvExportText(['ad', '=HYPERLINK("x")', 'not'], [['=1+1', '+cmd', '-cmd|x'], ['@SUM(A1)', '\tTAB', '-5'], ['a,b', 'say"ı', 'satır\nsonu'], ['normal', '+3.5', '']], ',');
    ok(x.ok && x.rows === 4 && x.ext === 'csv', 'CSV metni üretilir');
    const lines = x.text.split('\r\n');
    ok(lines[0] === "ad,\"'=HYPERLINK(\"\"x\"\")\",not", 'başlık hücresinde de = önüne \' konur', lines[0]);
    ok(lines[1] === "'=1+1,'+cmd,'-cmd|x", '=, +, - ile başlayan hücre başına \' eklenir', lines[1]);
    ok(lines[2] === "'@SUM(A1),'\tTAB,-5", '@ ve TAB ile başlayanlara \' eklenir; saf sayı (-5) bozulmaz', lines[2]);
    ok(lines[3] === '"a,b","say""ı","satır\nsonu"' + '' && x.text.endsWith('normal,+3.5,\r\n'), 'virgül/tırnak/satır sonu RFC 4180 ile alıntılanır; +3.5 sayıdır', JSON.stringify(lines.slice(3)));
    const tsv = IO.csvExportText(['a', 'b'], [['1', '2']], '\t');
    ok(tsv.ok && tsv.ext === 'tsv' && tsv.text === 'a\tb\r\n1\t2\r\n', 'sekme ayırıcı .tsv uzantısı verir');
    const badIn = [[[], [['1']], ','], [['a'], 'x', ','], [['a'], [['1']], ';;'], [['a'], [[1]], ','], [['a'], [['x'.repeat(IO.MAX_CELL + 1)]], ','], [new Array(IO.MAX_COLS + 1).fill('c'), [], ','], [['a'], [new Array(IO.MAX_COLS + 1).fill('c')], ','], [['a'], [['1']], '\u0000'], [['a'], [null], ','], [['a'], [{}], ',']];
    ok(badIn.every(([c, r, d]) => IO.csvExportText(c, r, d).error === 'bad'), 'geçersiz sütun/satır/ayırıcı/hücre türü ve boyut sınırları reddedilir');
    // Kayıt diyaloğu: iptal, hedef yolu yalnız diyalogdan
    const outBase = path.join(dir, 'cikti');
    let asked = null;
    const h2 = {};
    IO.register({ ipcMain: { handle: (ch, fn) => { h2[ch] = fn; } }, isAllowed: () => true, dialog: { showSaveDialog: async (_w, o) => { asked = o; return { canceled: false, filePath: outBase }; } }, getWindow: () => null, fromMain: () => true });
    const ex = await h2['viewer:exportCsv']({}, 'rapor.csv', ['a', 'b'], [['1', 'ç']], ';');
    const written = fs.existsSync(outBase + '.csv') ? fs.readFileSync(outBase + '.csv', 'utf8') : '';
    ok(ex.ok && ex.rows === 1 && asked.defaultPath === 'rapor.csv' && written === '\uFEFFa;b\r\n1;ç\r\n', 'dosya yalnız diyalogda seçilen yola yazılır (.csv eklenir, BOM, ayırıcı ;)', JSON.stringify([ex, asked && asked.defaultPath, written]));
    ok(IO.safeBase('../../etc/pass wd.csv') === 'etc_pass_wd' && IO.safeBase('') === 'veri', 'varsayılan dosya adı yol ayracı içermez');

    // 11) Kaynak: tüm dosyayı belleğe alan çağrı yok
    const src = fs.readFileSync(path.join(ROOT, 'electron', 'workspace', 'json-index.cjs'), 'utf8');
    ok(!/readFile(Sync)?\(/.test(src) && !/createReadStream/.test(src.replace(/\/\/.*$/gm, '')) && /fh\.read\(/.test(src), 'json-index.cjs dosyayı hiç tümden okumaz (yalnız fh.read parçaları)');
    const prl = fs.readFileSync(path.join(ROOT, 'electron-preload.cjs'), 'utf8');
    ok(/jsonOpen/.test(prl) && /jsonChildren/.test(prl) && /viewer:exportCsv/.test(prl) && /ipcRenderer\.invoke\('json:open'/.test(prl), 'preload köprüsü kanalları bağlar');
    const main = fs.readFileSync(path.join(ROOT, 'electron-main.cjs'), 'utf8');
    ok(/viewer-io\.cjs'\)\.register\(\{[^}]*fromMain/.test(main), 'ana süreç kaydı gönderen doğrulayıcıyı (fromMain) geçirir');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  console.log(fails ? `\n${fails} hata` : '\njson-index testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
