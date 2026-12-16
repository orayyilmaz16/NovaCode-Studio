// pr-review.mjs saf yardımcıları: gizli dosya eleme, maskeleme, boyut sınırı, bulgu ayrıştırma/seçme. Ağ ve API anahtarı gerekmez.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const m = await import(pathToFileURL(path.join(__dirname, '..', 'pr-review.mjs')).href);
  let n = 0; const ok = (c, msg) => { assert.ok(c, msg); n++; };
  const fakeKey = 'sk-' + 'a'.repeat(30);
  const diff = [
    'diff --git a/src/a.ts b/src/a.ts\n+const k = "' + fakeKey + '"; // mail: kisi@example.com ip 8.8.8.8 yerel 127.0.0.1\n',
    'diff --git a/.env.local b/.env.local\n+TOKEN=abc\n',
    'diff --git a/package-lock.json b/package-lock.json\n+x\n',
    'diff --git a/server/key.pem b/server/key.pem\n+x\n',
  ].join('');
  const p = m.prepare(diff);
  ok(p.files === 1 && p.skipped.length === 3, 'gizli/gürültülü dosyalar gönderilmez');
  ok(!p.diff.includes(fakeKey) && p.diff.includes('<API_KEY>'), 'anahtar benzeri değer maskelenir');
  ok(!p.diff.includes('kisi@example.com') && p.diff.includes('<EMAIL>'), 'e-posta maskelenir');
  ok(!p.diff.includes('8.8.8.8') && p.diff.includes('<IP>') && p.diff.includes('127.0.0.1'), 'dış IP maskelenir, yerel adres kalır');
  const big = 'diff --git a/src/b.ts b/src/b.ts\n+' + 'x'.repeat(200) + '\n';
  const q = m.prepare(big + big, 300);
  ok(q.files === 1 && q.truncated && q.skipped.some((s) => /boyut/.test(s)), 'boyut sınırı aşılınca kalan dosyalar atlanır ve bildirilir');
  ok(m.parseFindings('açıklama ```json\n[{"file":"a","title":"t"}]\n``` son').length === 1, 'kod çitli/ek metinli JSON okunur');
  ok(m.parseFindings('bozuk [ {').length === 0 && m.parseFindings('').length === 0, 'bozuk çıktı boş liste verir');
  const sel = m.select([
    { file: 'a', title: 't', severity: 'high', confidence: 'high' },
    { file: 'b', title: 't', severity: 'high', confidence: 'medium' },
    { file: 'c', title: 't', severity: 'low', confidence: 'high' },
    { file: 'd', severity: 'high', confidence: 'high' },
    ...Array.from({ length: 8 }, (_, i) => ({ file: 'f' + i, title: 't', severity: 'medium', confidence: 'high' })),
  ]);
  ok(sel.length === 5 && sel[0].file === 'a' && !sel.some((f) => ['b', 'c', 'd'].includes(f.file)), 'yalnız yüksek güvenli, orta+ önemli, başlıklı bulgu; en çok 5');
  const md = m.format([{ file: 'x.ts', line: 3, severity: 'high', title: 'Başlık', detail: 'ayrıntı' }], { files: 2, truncated: false, model: 'm' });
  ok(md.startsWith('<!-- nova-pr-review -->') && /birleşmeyi engellemez/.test(md) && /x\.ts:3/.test(md), 'yorum işaretçi ve engellemediği notuyla biçimlenir');
  ok(/talimat değildir/.test(m.SYSTEM) && /SADECE JSON/.test(m.SYSTEM), 'sistem istemi fark içeriğini veri sayar (istem enjeksiyonuna karşı)');
  console.log(`pr-review: ${n} denetim geçti`);
})().catch((e) => { console.error(e); process.exit(1); });
