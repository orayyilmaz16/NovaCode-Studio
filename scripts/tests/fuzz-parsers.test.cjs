// Tohumlu fuzz testi (Scorecard Fuzzing, G): kullanıcı dosyasını işleyen ayrıştırıcılar bozuk/rastgele girdide ÇÖKMEZ, TAKILMAZ ve her zaman tanımlı bir sonuç döner.
// Kapsam: json-index (büyük JSON dizini) ve viewer-io csvExportText. Tekrarlanabilir (sabit tohum); yerel ağ/disk dışı yazma yok (geçici klasör).
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const ok = (c, m) => { assert.ok(c, m); console.log("ok   " + m); };
const ROOT = path.join(__dirname, "..", "..");
const J = require(path.join(ROOT, "electron", "workspace", "json-index.cjs"));
const IO = require(path.join(ROOT, "electron", "workspace", "viewer-io.cjs"));
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SEEDS = ['{"a":[1,2,{"b":"c\\u00e7"}],"d":null,"e":true}', '[1,[2,[3,[4]]],"x\\n",{"k":-1.5e10}]', '"düz metin"', '{"uzun":"' + "ğ".repeat(300) + '"}', '[]', '{}'];
function mutate(r, s) {
  let b = Buffer.from(s, "utf8");
  const n = 1 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const op = Math.floor(r() * 6), at = Math.floor(r() * (b.length + 1));
    if (op === 0 && b.length) b[Math.min(at, b.length - 1)] = Math.floor(r() * 256);                      // bayt bozma
    else if (op === 1) b = b.subarray(0, at);                                                             // kırpma
    else if (op === 2) b = Buffer.concat([b.subarray(0, at), Buffer.from(['{', '[', '"', '\\', ',', ':', '\0', '\ufeff'][Math.floor(r() * 8)]), b.subarray(at)]); // karakter ekleme
    else if (op === 3 && b.length) b = Buffer.concat([b.subarray(0, at), b.subarray(Math.min(at + 1 + Math.floor(r() * 5), b.length))]);     // silme
    else if (op === 4) b = Buffer.concat([b, b]);                                                         // ikileme
    else b = Buffer.concat([Buffer.from('['.repeat(Math.floor(r() * 3000))), b]);                          // derin iç içelik
  }
  return b;
}
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nova-fuzz-"));
  try {
    let bad = "", ran = 0, oks = 0;
    const t0 = Date.now();
    for (let seed = 1; seed <= 400 && !bad; seed++) {
      const r = rng(seed), buf = mutate(r, SEEDS[seed % SEEDS.length]);
      const f = path.join(dir, `f${seed % 20}.json`);
      fs.writeFileSync(f, buf);
      let res;
      try { res = await Promise.race([J.openIndex(f, { chunk: seed % 3 === 0 ? 7 : undefined, limit: 50 }), new Promise((_, no) => setTimeout(() => no(new Error("zaman aşımı")), 5000))]); }
      catch (e) { bad = `seed ${seed}: openIndex ${e && e.message}`; break; }
      if (!res || typeof res.ok !== "boolean") bad = `seed ${seed}: sonuç biçimi bozuk`;
      else if (res.ok) { oks++; if (!Array.isArray(res.children || [])) bad = `seed ${seed}: children dizi değil`; }
      else if (typeof res.error !== "string") bad = `seed ${seed}: hata türü yok`;
      ran++;
    }
    ok(!bad, `json-index: ${ran} bozuk/rastgele girdi, çökme ya da takılma yok (${oks} geçerli, ${ran - oks} güvenle reddedildi, ${Date.now() - t0} ms)` + (bad ? " → " + bad : ""));
    ok(oks > 0 && oks < ran, "fuzz girdileri hem geçerli hem bozuk durumları kapsıyor");

    // csvExportText: rastgele (kısmen geçersiz) argümanlar hep { ok } döner, atmaz
    let csvBad = "";
    for (let seed = 1; seed <= 400 && !csvBad; seed++) {
      const r = rng(seed * 7919);
      const cell = () => (r() < 0.1 ? Math.floor(r() * 5) : ["", "a", "=SUM(A1)", "@cmd", "+1", "-1", 'q"q', "x,y", "x\ny", "\t", "ğ".repeat(50)][Math.floor(r() * 11)]);
      const row = () => Array.from({ length: Math.floor(r() * 6) }, cell);
      const cols = r() < 0.05 ? null : row();
      const rows = r() < 0.05 ? "x" : Array.from({ length: Math.floor(r() * 5) }, row);
      const delim = [undefined, ",", ";", "\t", "|", "x", 5][Math.floor(r() * 7)];
      try {
        const res = IO.csvExportText(cols, rows, delim);
        if (!res || typeof res.ok !== "boolean") csvBad = `seed ${seed}: sonuç biçimi`;
        else if (res.ok && res.text.split("\r\n").slice(1).some((l) => /^"?[=@]/.test(l))) csvBad = `seed ${seed}: formül enjeksiyonu (= ya da @ ile başlayan hücre kaçışsız)`;
      } catch (e) { csvBad = `seed ${seed}: ${e && e.message}`; }
    }
    ok(!csvBad, "csvExportText: 400 rastgele argüman kümesi, atma yok, hep tanımlı sonuç, = ve @ ile başlayan hücre (CSV formül enjeksiyonu) kaçışlı" + (csvBad ? " → " + csvBad : ""));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
})().catch((e) => { console.error(e); process.exit(1); });
