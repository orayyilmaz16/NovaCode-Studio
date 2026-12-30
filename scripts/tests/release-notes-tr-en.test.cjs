// Sürüm notları tutarlılığı (B7): her release-notes/vX.Y.Z.md başlıkta kendi sürümünü taşır, TR ve EN bölümü vardır ve madde sayıları eşittir.
// Notlar changelog.d'den üretilir (scripts/release.mjs); bu test elle düzenleme/üretim hatasını yakalar. Yalnız son 30 sürüm denetlenir (eski notlar tarihî).
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const ok = (c, m) => { assert.ok(c, m); console.log("ok   " + m); };
const dir = path.join(__dirname, "..", "..", "release-notes");
const ver = (f) => f.replace(/^v|\.md$/g, "").split(".").map(Number);
const files = fs.readdirSync(dir).filter((f) => /^v\d+\.\d+\.\d+\.md$/.test(f)).sort((a, b) => { const x = ver(a), y = ver(b); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; }).slice(-30);
ok(files.length > 0, "release-notes: sürüm notu dosyaları var");
const bad = [];
for (const f of files) {
  const t = fs.readFileSync(path.join(dir, f), "utf8").replace(/\r\n/g, "\n");
  const v = f.replace(/\.md$/, "");
  const tr = /\n## Türkçe\n([\s\S]*?)(?=\n## English\n)/.exec(t), en = /\n## English\n([\s\S]*)$/.exec(t);
  const n = (s) => (s.match(/^- /gm) || []).length;
  if (!t.startsWith(`# NovaCode Studio ${v}\n`)) bad.push(`${f}: başlık sürümle eşleşmiyor`);
  else if (!tr || !en) bad.push(`${f}: TR veya EN bölümü yok`);
  else if (n(tr[1]) === 0 || n(tr[1]) !== n(en[1])) bad.push(`${f}: madde sayısı TR ${tr ? n(tr[1]) : 0} ≠ EN ${en ? n(en[1]) : 0}`);
}
ok(bad.length === 0, `son ${files.length} sürüm notu: başlık, TR+EN bölümü ve eşit madde sayısı${bad.length ? " → " + bad.join(" | ") : ""}`);
