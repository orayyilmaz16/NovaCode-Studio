// Bulgu önceliklendirme testi (scripts/triage.mjs): puanlama, eğilim (yeni/kalıcı/kötüleşti/giderildi), kaynak eşleme, gizlilik.
// Çalıştırma: node scripts/tests/triage.test.cjs
const path = require('path');
const { pathToFileURL } = require('url');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const T = await import(pathToFileURL(path.join(__dirname, '..', 'triage.mjs')).href);
  const health = (findings) => ({ findings });

  // önem ve alan çarpanı
  let r = T.build({ health: health([{ id: 'a', area: 'güvenlik', sev: 'warn', title: 'x' }, { id: 'b', area: 'bakım', sev: 'warn', title: 'y' }, { id: 'c', area: 'performans', sev: 'alert', title: 'z' }]) });
  const by = Object.fromEntries(r.items.map((i) => [i.id, i]));
  ok(by.c.score > by.a.score && by.a.score > by.b.score, 'alarm > güvenlik uyarısı > bakım uyarısı', JSON.stringify(r.items.map((i) => [i.id, i.score])));
  ok(r.items[0].id === 'c', 'liste skora göre azalan sıralı');

  // bütçeye yakınlık
  r = T.build({ health: health([{ id: 'p1', area: 'performans', sev: 'warn', title: 'JS bütçeye yaklaştı: 690 / 700 KB' }, { id: 'p2', area: 'performans', sev: 'warn', title: 'JS bütçeye yaklaştı: 600 / 700 KB' }]) });
  const p = Object.fromEntries(r.items.map((i) => [i.id, i.score]));
  ok(p.p1 > p.p2, 'bütçe sınırına dayanan bulgu daha yüksek puan alır', JSON.stringify(p));

  // eğilim
  const prevDoc = { items: [{ id: 'k', age: 1, score: 40, severity: 'medium' }, { id: 'g', age: 2, score: 30, severity: 'medium' }, { id: 'w', age: 1, score: 40, severity: 'medium' }] };
  r = T.build({ health: health([{ id: 'k', area: 'servis', sev: 'warn', title: 'kalıcı' }, { id: 'n', area: 'servis', sev: 'warn', title: 'yeni' }, { id: 'w', area: 'servis', sev: 'alert', title: 'kötüleşen' }]) }, prevDoc);
  const t = Object.fromEntries(r.items.map((i) => [i.id, i]));
  ok(t.k.trend === 'kalıcı' && t.k.age === 2, 'önceki koşuda da açık → kalıcı, yaş artar');
  ok(t.n.trend === 'yeni', 'önceki koşuda yok → yeni (regresyon adayı)');
  ok(t.w.trend === 'kötüleşti', 'önem arttı → kötüleşti');
  ok(r.resolved.includes('g') && !r.resolved.includes('k'), 'kaybolan bulgu giderilen listesine girer');
  const first = T.build({ health: health([{ id: 'n', area: 'servis', sev: 'warn', title: 'yeni' }]) });
  ok(first.items[0].score < t.n.score, 'ilk koşuda (geçmiş yok) yeni bulgu regresyon primi almaz');
  const older = T.score([{ id: 'k', category: 'reliability', severity: 'medium' }], { k: { age: 4, severity: 'medium' } })[0];
  const newer = T.score([{ id: 'k', category: 'reliability', severity: 'medium' }], { k: { age: 1, severity: 'medium' } })[0];
  ok(older.score > newer.score, 'uzun süredir açık bulgu yükselir (ihmal edilmesin)');

  // kaynaklar
  r = T.build({
    smoke: { findings: [{ severity: 'error', rule: 'cokme', detail: 'render süreci düştü' }, { severity: 'warn', rule: 'matris-yatay-tasma', detail: 'ar 640x480: 12px' }] },
    qa: { results: [{ gate: 'tsc', status: 'fail' }, { gate: 'tests', status: 'pass' }] },
  });
  const s = Object.fromEntries(r.items.map((i) => [i.id, i]));
  ok(s.cokme && s.cokme.category === 'crash' && T.bandOf(s.cokme.score) === 'critical', 'çökme kritik ve crash alanında');
  ok(s['matris-yatay-tasma'] && s['matris-yatay-tasma'].category === 'ux', 'matris taşma bulgusu ux alanında');
  ok(s['gate:tsc'] && !s['gate:tests'], 'yalnız başarısız QA kapısı bulgu olur');

  // statik denetim: kural başına tek satır, dosya yolu sızmaz
  r = T.build({ baseline: { items: [{ k: 'SEC-HTML|src/gizli/Yer.tsx', n: 1, sev: 'orta' }, { k: 'SEC-HTML|src/baska.tsx', n: 2, sev: 'yüksek' }, { k: 'PERF-SYNC-FS|electron-main.cjs', n: 30, sev: 'düşük' }] } });
  const a = Object.fromEntries(r.items.map((i) => [i.id, i]));
  ok(r.items.length === 2 && a['audit:SEC-HTML'].count === 3 && a['audit:SEC-HTML'].severity === 'high', 'kural başına toplanır, en yüksek önem alınır');
  ok(a['audit:SEC-HTML'].category === 'security' && a['audit:PERF-SYNC-FS'].category === 'performance', 'kural önekinden alan çıkar');
  const md = T.toMarkdown(r);
  ok(!/gizli|Yer\.tsx|baska|electron-main|src\//.test(md) && !/gizli|Yer\.tsx|baska/.test(JSON.stringify(r)), 'çıktıya dosya yolu sızmaz (public repo)');

  // sınırlar
  const empty = T.build({});
  ok(empty.total === 0 && T.toMarkdown(empty).includes('Açık bulgu yok'), 'girdi yoksa boş ve temiz rapor');
  ok(T.score([{ id: 'x', category: 'security', severity: 'critical', ratio: 1, count: 999 }])[0].score <= 100, 'skor 100 ile sınırlı');
  ok(T.bandOf(80) === 'critical' && T.bandOf(60) === 'high' && T.bandOf(30) === 'medium' && T.bandOf(29) === 'low', 'bant sınırları');

  console.log(fails ? `${fails} test başarısız` : 'tüm testler geçti');
})();
