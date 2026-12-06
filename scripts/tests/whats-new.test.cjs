// "Yenilikler" karşılaması testi (src/services/whatsNew.ts): ilk kurulum/güncelleme/aynı sürüm kararı, sürüm karşılaştırma,
// iki dilli not dosyasından dil seçimi, gömülü gerçek not dosyaları, atlanan sürümler, bozuk girdi, gizlilik (ağ yok).
// Çalıştırma: node scripts/tests/whats-new.test.cjs
const path = require('path');
const fs = require('fs');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const W = await vite.ssrLoadModule('/src/services/whatsNew.ts');
    // karar
    ok(W.decide(null, '1.19.8') === 'first', 'ilk kurulum: gösterme, yalnız kaydet');
    ok(W.decide('bozuk', '1.19.8') === 'first', 'bozuk kayıt ilk kurulum sayılır');
    ok(W.decide('1.19.7', '1.19.8') === 'show', 'patch güncellemesi gösterilir');
    ok(W.decide('1.19.9', '1.20.0') === 'show' && W.decide('1.9.9', '2.0.0') === 'show', 'minor/major gösterilir');
    ok(W.decide('1.19.8', '1.19.8') === 'same', 'aynı sürüm: gösterme');
    ok(W.decide('1.19.8', '1.19.7') === 'same', 'sürüm geri gitti: gösterme');
    ok(W.decide('1.19.7', '') === 'same' && W.decide('1.19.7', 'dev') === 'same', 'geçersiz güncel sürüm: gösterme');
    ok(W.compareVersions('1.10.0', '1.9.0') === 1 && W.compareVersions('1.2.3', '1.2.3') === 0, 'sürüm karşılaştırma sayısal (1.10 > 1.9)');
    // depo
    const mem = new Map(); const store = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { mem.set(k, String(v)); } };
    W.markSeen(store, '1.19.8'); ok(W.readSeen(store) === '1.19.8' && mem.size === 1 && mem.has(W.SEEN_KEY), 'tek anahtar: son görülen sürüm');
    ok(W.readSeen({ getItem() { throw new Error('x'); } }) === null, 'okuma hatası null döner');
    W.markSeen({ setItem() { throw new Error('dolu'); } }, '1.0.0'); ok(true, 'yazma hatası yutulur');
    // dil seçimi
    const md = '# NovaCode Studio v1.2.3\n\n**Patch** · 06.12.2026\n\n## Türkçe\n#### Düzeltmeler\n- **A:** türkçe madde\n\n## English\n#### Fixes\n- **A:** english item\n';
    const tr = W.pickLanguage(md, 'tr'), en = W.pickLanguage(md, 'en'), de = W.pickLanguage(md, 'de'), az = W.pickLanguage(md, 'az'), ar = W.pickLanguage(md, 'ar');
    ok(tr.body.includes('türkçe') && !tr.body.includes('english'), 'tr: Türkçe bölüm');
    ok(az.body.includes('türkçe'), 'az: Türkçe bölüm (en yakın)');
    ok(en.body.includes('english') && !en.body.includes('türkçe') && de.body.includes('english') && ar.body.includes('english'), 'diğer diller: English bölüm');
    ok(tr.date === '06.12.2026' && tr.title === 'NovaCode Studio v1.2.3', 'tarih ve başlık okunur');
    ok(W.pickLanguage('# t\n## Türkçe\n- yalnız tr\n', 'en').body.includes('yalnız tr'), 'tek dilli dosyada olan bölüme düşer');
    ok(W.pickLanguage('düz metin', 'tr').body === 'düz metin', 'bölümsüz dosya olduğu gibi gösterilir');
    ok(W.pickLanguage('', 'tr').body === '', 'boş dosya boş döner');
    // aralık
    const mk = (v) => [`../../release-notes/v${v}.md`, async () => `# v${v}\n\n06.12.2026\n\n## Türkçe\n- not ${v}\n\n## English\n- note ${v}\n`];
    const files = Object.fromEntries(['1.0.0', '1.0.1', '1.0.2', '1.0.3', '1.0.4', '1.0.5', '1.0.6', '1.0.7'].map(mk));
    const r = await W.loadNotes('1.0.1', '1.0.4', 'tr', files);
    ok(r.map((x) => x.version).join() === '1.0.4,1.0.3,1.0.2', '(from, to] aralığı, yeniden eskiye', r.map((x) => x.version).join());
    ok((await W.loadNotes('1.0.0', '1.0.7', 'en', files)).length === 5, 'en çok 5 sürüm');
    ok((await W.loadNotes('1.0.7', '1.0.7', 'en', files)).length === 0, 'aynı sürüm: boş');
    ok((await W.loadNotes('1.0.0', '1.0.2', 'en', { ...files, '../../release-notes/v1.0.2.md': async () => { throw new Error('okunamadı'); } })).map((x) => x.version).join() === '1.0.1', 'bozuk dosya atlanır, diğerleri gösterilir');
    ok((await W.loadNotes('1.0.0', '1.0.2', 'en', { 'x/readme.md': async () => 'a' })).length === 0, 'sürüm adı olmayan dosya yok sayılır');
    // gerçek gömülü dosyalar
    const real = await W.loadNotes('1.19.6', '1.19.7', 'tr');
    ok(real.length === 1 && real[0].version === '1.19.7' && real[0].body.includes('Sessiz güncelleme'), 'gerçek release-notes/v1.19.7.md yüklenir (tr)', JSON.stringify(real).slice(0, 120));
    const realEn = await W.loadNotes('1.19.6', '1.19.7', 'en');
    ok(realEn[0] && realEn[0].body.includes('Silent update') && !realEn[0].body.includes('Sessiz güncelleme'), 'gerçek dosya English bölümü');
    // gizlilik ve kablolama
    const src = fs.readFileSync(path.join(root, 'src', 'services', 'whatsNew.ts'), 'utf8');
    ok(!/fetch\(|XMLHttpRequest|WebSocket|sendBeacon|electronAPI/.test(src), 'gizlilik: modül ağ/IPC çağrısı içermez');
    const schema = JSON.parse(fs.readFileSync(path.join(root, 'src', 'services', 'settingsSchema.json'), 'utf8'));
    const def = (schema.settings || schema.items || Object.values(schema).find(Array.isArray) || []).find((x) => x.id === 'whatsNewOnUpdate');
    ok(def && def.default === true && def.type === 'toggle', 'ayar: whatsNewOnUpdate varsayılan açık');
    const app = fs.readFileSync(path.join(root, 'src', 'App.tsx'), 'utf8');
    ok(/markSeen\(localStorage, cur\)[\s\S]{0,200}loadNotes/.test(app), 'App: önce işaretle, sonra notları yükle (tekrar göstermez)');
    ok(/!restoreOffer && !analytics\.ask/.test(app.slice(app.indexOf('<WhatsNew'), app.indexOf('<WhatsNew') + 0) + app.slice(app.indexOf('{whatsNew &&'), app.indexOf('{whatsNew &&') + 120)), 'App: oturum geri yükleme/analitik onayı açıkken karşılama bekler');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm yenilikler testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
