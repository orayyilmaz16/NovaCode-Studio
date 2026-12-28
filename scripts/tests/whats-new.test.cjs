// "Yenilikler" karşılaması testi (src/services/whatsNew.ts): ilk kurulum/güncelleme/aynı sürüm kararı, sürüm karşılaştırma,
// iki dilli not dosyasından dil seçimi, gömülü gerçek not dosyaları, atlanan sürümler, bozuk girdi, gizlilik (ağ yok).
// Çalıştırma: node scripts/tests/whats-new.test.cjs
const { appSource } = require('./_app-src.cjs');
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
    // beta sürümleri (gerçek denemede: beta'da güncelleme sonrası Yenilikler hiç çıkmıyordu)
    ok(W.decide('1.43.2', '1.43.3-beta.1') === 'show' && W.decide('1.43.3-beta.1', '1.43.3-beta.2') === 'show', 'betaya ve betadan betaya geçiş gösterilir');
    ok(W.decide('1.43.3-beta.2', '1.43.3-beta.1') === 'same' && W.decide('1.43.3-beta.2', '1.43.3-beta.2') === 'same', 'beta geri dönüş/aynı sürüm: gösterme');
    ok(W.decide('1.43.3-beta.2', '1.43.3') === 'show' && W.decide('1.43.3', '1.43.3-beta.3') === 'same', 'beta -> kararlı gösterilir, kararlı -> eski beta gösterilmez');
    {
      const L = (v) => async () => `# NovaCode Studio v${v}\nPatch · 28.12.2026\n\n## Türkçe\n\nNot ${v}\n\n## English\n\nNote ${v}\n`;
      const files = { '../../release-notes/v1.43.3-beta.1.md': L('1.43.3-beta.1'), '../../release-notes/v1.43.3-beta.2.md': L('1.43.3-beta.2'), '../../release-notes/v1.43.2.md': L('1.43.2'), '../../release-notes/v1.43.3.md': L('1.43.3') };
      const a = await W.loadNotes('1.43.2', '1.43.3-beta.2', 'tr', files);
      ok(a.map((e) => e.version).join() === '1.43.3-beta.2,1.43.3-beta.1', 'kararlıdan beta.2\'ye: iki beta notu gelir, kararlı 1.43.3 gelmez', JSON.stringify(a.map((e) => e.version)));
      const b = await W.loadNotes('1.43.3-beta.1', '1.43.3-beta.2', 'tr', files);
      ok(b.length === 1 && b[0].version === '1.43.3-beta.2', 'beta.1 -> beta.2: yalnız beta.2 notu');
    }
    ok(W.isNewPending(null, { from: '1.0.0', to: '1.0.1' }) === true && W.isNewPending({ from: '1.0.0', to: '1.0.1' }, { from: '1.0.0', to: '1.0.1' }) === false
      && W.isNewPending({ from: '1.0.0', to: '1.0.1' }, { from: '1.0.1', to: '1.0.2' }) === true && W.isNewPending(null, null) === false, 'pencere yalnız yeni güncellemede kendiliğinden açılır (aynı bekleyen kayıt tekrar açmaz)');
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
    const app = appSource();
    ok(!/<WhatsNew\b/.test(app) && /<ProductHost\b/.test(app), 'App: pencere zorla açılmaz; ProductHost rozetle yönetir (24.12.2026)');
    const host = fs.readFileSync(path.join(root, 'src', 'components', 'ProductHost.tsx'), 'utf8');
    ok(/noteLaunch\(localStorage/.test(host) && !/setWin\([^)]*\)\s*;?\s*\}\s*catch/.test(host), 'ProductHost: açılışta yalnız rozet bekletir');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm yenilikler testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
