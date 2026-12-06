// Akıllı karşılama alışkanlık modeli testi (src/services/habits.ts): frecency, Markov, gün saati, öneri, bilgi kartları,
// gizlilik sınırları (yalnız kapalı liste, 300 olay/30 gün, kapatınca silme), bozuk veri. Vite SSR ile gerçek .ts yüklenir.
// Çalıştırma: node scripts/tests/habits.test.cjs
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const H = await vite.ssrLoadModule('/src/services/habits.ts');
    const DAY = 24 * 3600 * 1000;
    const MIN = 60 * 1000;
    // Yerel saat 10:00 (sabah) sabit referans: gün dilimi testleri saat dilimine bağlı kalmasın
    const at = (dayOffset, h, m = 0) => { const d = new Date(2026, 11, 6 + dayOffset, h, m, 0, 0); return d.getTime(); };
    const NOW = at(0, 10);
    const ev = (a, t) => ({ a, t });
    const fakeStorage = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } }; };

    // --- gün dilimi
    ok(H.dayPartOf(at(0, 3)) === 'night' && H.dayPartOf(at(0, 6)) === 'morning' && H.dayPartOf(at(0, 11, 59)) === 'morning', 'gün dilimi: gece/sabah sınırları');
    ok(H.dayPartOf(at(0, 12)) === 'afternoon' && H.dayPartOf(at(0, 17, 59)) === 'afternoon' && H.dayPartOf(at(0, 18)) === 'evening' && H.dayPartOf(at(0, 23, 59)) === 'evening', 'gün dilimi: öğleden sonra/akşam sınırları');

    // --- frecency
    const fr = H.frecency([ev('git', NOW), ev('ai', NOW - 7 * DAY), ev('search', NOW - 14 * DAY)], NOW);
    ok(Math.abs(fr.git - 1) < 1e-9 && Math.abs(fr.ai - 0.5) < 1e-9 && Math.abs(fr.search - 0.25) < 1e-9, 'frecency: yarı ömür 7 gün (1, 0.5, 0.25)', JSON.stringify([fr.git, fr.ai, fr.search]));
    ok(H.frecency([ev('git', NOW + DAY)], NOW).git === 1, 'frecency: gelecek tarihli olay yaş 0 sayılır (negatif ağırlık yok)');
    ok(H.frecency([], NOW).ai === 0, 'frecency: boş geçmiş sıfır');

    // --- Markov
    const seq = [ev('openFolder', 0), ev('ai', 1 * MIN), ev('git', 2 * MIN), // oturum 1
      ev('openFolder', 100 * MIN), ev('ai', 101 * MIN), ev('terminal', 102 * MIN), // oturum 2 (boşluk > 30 dk)
      ev('openFolder', 300 * MIN), ev('ai', 301 * MIN), ev('git', 302 * MIN)];
    const pairs = H.transitionPairs(seq).map((p) => p.join('>')).join(',');
    ok(pairs === 'START>openFolder,openFolder>ai,ai>git,START>openFolder,openFolder>ai,ai>terminal,START>openFolder,openFolder>ai,ai>git', 'geçiş çiftleri: oturum başı START, boşluktan sonra yeniden START', pairs);
    const nc = H.nextCounts('ai', seq);
    ok(nc.counts.git === 2 && nc.counts.terminal === 1 && nc.samples === 3, 'nextCounts: ai sonrası git 2, terminal 1');
    const np = H.nextProbs('ai', seq);
    ok(np.probs.git > np.probs.terminal && np.probs.terminal > np.probs.search, 'nextProbs: sıralama git > terminal > hiç görülmeyen');
    const sum = Object.values(np.probs).reduce((a, b) => a + b, 0);
    ok(Math.abs(sum - 1) < 1e-9, 'nextProbs: olasılıklar toplamı 1 (Laplace)', String(sum));
    ok(Math.abs(Object.values(H.nextProbs('git', []).probs).reduce((a, b) => a + b, 0) - 1) < 1e-9 && H.nextProbs('git', []).probs.ai === H.nextProbs('git', []).probs.git, 'nextProbs: gözlem yokken tekdüze dağılım');
    ok(H.transitionPairs([ev('save', 0), ev('save', 10), ev('save', 20)]).length === 1, 'kendine geçiş sayılmaz (save>save yok)');
    ok(H.currentState([ev('git', NOW - 5 * MIN)], NOW) === 'git' && H.currentState([ev('git', NOW - 31 * MIN)], NOW) === 'START' && H.currentState([], NOW) === 'START', 'currentState: 30 dk içinde son eylem, değilse START');

    // --- zaman eğilimi
    const morning = [];
    for (let d = 1; d <= 6; d++) morning.push(ev('ai', at(-d, 9)));
    for (let d = 1; d <= 6; d++) morning.push(ev('git', at(-d, 20)));
    const lm = H.timeLift(morning, 'morning');
    ok(lm.ai > 0.5 && lm.git === 0, 'timeLift: sabah çalışan ai yüksek, akşam çalışan git sıfır', JSON.stringify([lm.ai, lm.git]));
    ok(H.timeLift(morning, 'evening').git > 0.5, 'timeLift: akşam diliminde git yüksek');
    ok(H.timeLift([], 'morning').ai === 0, 'timeLift: veri yokken 0 (yanlış öne çıkarma yok)');

    // --- öneri: soğuk başlangıç
    const cold = H.suggest([], { now: NOW, hasFolder: false });
    ok(cold.learning && cold.items.map((i) => i.action).join() === 'openFolder,newFile,ai' && cold.items.every((i) => i.why === 'start'), 'öneri: soğuk başlangıç, klasör yok → aç/oluştur/AI');
    const coldF = H.suggest([ev('ai', NOW)], { now: NOW, hasFolder: true });
    ok(coldF.learning && coldF.items.map((i) => i.action).join() === 'quickOpen,ai,git', 'öneri: soğuk başlangıç, klasör var → dosya/AI/Git');
    ok(H.suggest(Array.from({ length: H.MIN_EVENTS - 1 }, (_, i) => ev('ai', NOW - i * 5 * MIN)), { now: NOW, hasFolder: true }).learning, 'öneri: eşiğin altında hâlâ öğreniyor');

    // --- öneri: öğrenilmiş davranış
    const hist = [];
    for (let d = 1; d <= 8; d++) { hist.push(ev('openFolder', at(-d, 9, 0))); hist.push(ev('ai', at(-d, 9, 2))); hist.push(ev('git', at(-d, 9, 10))); }
    hist.push(ev('settings', at(-20, 9)));
    hist.sort((a, b) => a.t - b.t);
    const s1 = H.suggest(hist, { now: NOW, hasFolder: true });
    ok(!s1.learning && s1.state === 'START', 'öneri: yeterli veri → öğrenildi, oturum başı durumu');
    ok(s1.items[0].action === 'openFolder' || s1.items[0].action === 'ai' || s1.items[0].action === 'git', 'öneri: ilk sırada alışkanlık eylemleri', s1.items.map((i) => i.action).join());
    ok(s1.items.length === 3 && s1.items.every((i) => i.score > 0) && s1.items.every((a, i, arr) => i === 0 || arr[i - 1].score >= a.score), 'öneri: 3 öğe, puanlar azalan');
    ok(!s1.items.some((i) => i.action === 'terminal' || i.action === 'search'), 'öneri: hiç kullanılmamış eylem önerilmez (keşif kartlarına ait)');
    const sNoFolder = H.suggest(hist, { now: NOW, hasFolder: false });
    ok(sNoFolder.items.every((i) => !['quickOpen', 'search', 'git', 'terminal', 'debug'].includes(i.action)), 'öneri: klasör yokken klasör gerektiren eylem önerilmez');
    ok(sNoFolder.items.length === 3 && new Set(sNoFolder.items.map((i) => i.action)).size === 3, 'öneri: öğrenilmiş öneri azsa başlangıç akışıyla 3 karta tamamlanır, tekrar yok', sNoFolder.items.map((i) => i.action + ':' + i.why).join());
    ok(sNoFolder.items.filter((i) => i.why === 'start').every((i) => i.score === 0) && sNoFolder.items[0].score > 0, 'öneri: doldurma kartları öğrenilmişlerin ardından gelir (puan 0)');
    // Sıradaki tahmin: ai'dan hemen sonra git geliyor
    const recent = [...hist, ev('ai', NOW - 2 * MIN)];
    const s2 = H.suggest(recent, { now: NOW, hasFolder: true });
    ok(s2.state === 'ai' && s2.items.some((i) => i.action === 'git'), 'öneri: ai sonrası git öne çıkar (Markov)', s2.items.map((i) => i.action).join());
    // Tüm kullanılanlar klasör gerektiriyor ve klasör yok → boş değil, başlangıç akışına düşer
    const onlyGit = Array.from({ length: 10 }, (_, i) => ev('git', NOW - (i + 1) * DAY / 2));
    const fb = H.suggest(onlyGit, { now: NOW, hasFolder: false });
    ok(fb.items.length > 0 && fb.items[0].action === 'openFolder', 'öneri: uygulanabilir kullanılan eylem yoksa başlangıç akışına düşer (boş liste yok)');
    ok(H.suggest(hist, { now: NOW, hasFolder: true, limit: 2 }).items.length === 2, 'öneri: limit uygulanır');

    // --- bilgi kartları
    ok(H.insights([ev('ai', NOW)], NOW).length === 0, 'kartlar: veri azken kart yok');
    const ins = H.insights(hist, NOW);
    const kinds = ins.map((i) => i.kind);
    ok(kinds.includes('start') && ins.find((i) => i.kind === 'start').to === 'openFolder' && ins.find((i) => i.kind === 'start').pct === 89, 'kartlar: oturum başı tahmini (9 oturumun 8’i openFolder = %89)', JSON.stringify(ins));
    ok(kinds.includes('peak') && ins.find((i) => i.kind === 'peak').part === 'morning', 'kartlar: en yoğun dilim sabah');
    ok(kinds.includes('top'), 'kartlar: haftanın en çok kullanılanı');
    ok(ins.find((i) => i.kind === 'unused').action === 'git' ? false : ['search', 'terminal', 'palette', 'extensions'].includes(ins.find((i) => i.kind === 'unused').action), 'kartlar: keşif kartı kullanılmamış bir özelliği gösterir (git/ai kullanılmış)');
    const nextIns = H.insights(recent, NOW).find((i) => i.kind === 'next');
    ok(nextIns && nextIns.from === 'ai' && nextIns.to === 'git' && nextIns.pct === 100, 'kartlar: ai sonrası git tahmini', JSON.stringify(nextIns));
    const flat = [];
    for (let i = 0; i < 12; i++) flat.push(ev(['ai', 'git', 'search', 'terminal'][i % 4], at(-1, 9) + i * 40 * MIN));
    ok(!H.insights(flat, NOW).some((i) => i.kind === 'start' || i.kind === 'next'), 'kartlar: baskın geçiş yoksa tahmin kartı üretilmez (eşik %40)');

    // --- canlı sinyaller
    const l0 = H.liveSignals([ev('ai', NOW)], { now: NOW, hasFolder: true });
    ok(l0.recent === null && l0.next === null && l0.time === null, 'canlı: veri azken hepsi null (öğreniyor)');
    const l1 = H.liveSignals(recent, { now: NOW, hasFolder: true });
    ok(l1.recent !== null && l1.next && l1.next.to === 'git' && l1.next.pct === 100, 'canlı: ai sonrası git %100', JSON.stringify(l1));
    ok(l1.time !== null, 'canlı: sabah dilimi için bir özellik seçilir');
    const l2 = H.liveSignals(hist, { now: NOW, hasFolder: false });
    ok(!['quickOpen', 'search', 'git', 'terminal', 'debug'].includes(l2.recent) && (!l2.next || !['git', 'quickOpen', 'search', 'terminal', 'debug'].includes(l2.next.to)), 'canlı: klasör yokken klasör gerektiren eylem gösterilmez', JSON.stringify(l2));
    const l3 = H.liveSignals(morning, { now: at(0, 21), hasFolder: true });
    ok(l3.time === 'git', 'canlı: akşam saatinde akşam eğilimli git seçilir', JSON.stringify(l3));

    // --- sanitize / bozuk veri
    const dirty = H.sanitize({ v: 9, enabled: true, events: [{ a: 'git', t: NOW }, { a: 'evil-path/C:\\x', t: NOW }, { a: 'ai', t: 'x' }, null, 5, { a: 'ai', t: NOW + 10 * DAY }, { a: 'ai', t: NaN }, { a: 'search', t: NOW - 40 * DAY }, { a: 'ai', t: NOW - DAY }] }, NOW);
    ok(dirty.events.map((e) => e.a).join() === 'ai,git', 'sanitize: yabancı kimlik, bozuk tür, gelecek ve 30 günden eski atılır, sıralanır', dirty.events.map((e) => e.a).join());
    ok(H.sanitize(null, NOW).enabled === true && H.sanitize('metin', NOW).events.length === 0 && H.sanitize([], NOW).events.length === 0, 'sanitize: null/metin/dizi güvenli, varsayılan açık');
    ok(H.sanitize({ enabled: false }, NOW).enabled === false, 'sanitize: kapalı tercih korunur');
    const many = Array.from({ length: 450 }, (_, i) => ev('ai', NOW - (450 - i) * MIN));
    ok(H.pruneEvents(many, NOW).length === H.MAX_EVENTS && H.pruneEvents(many, NOW)[H.MAX_EVENTS - 1].t === many[449].t, 'pruneEvents: en yeni 300 olay kalır');

    // --- depo: kayıt, gizlilik, kalıcılık
    let clock = NOW;
    const st = fakeStorage();
    const s = H.createHabitStore(st, () => clock);
    let notified = 0;
    const unsub = s.subscribe(() => { notified++; });
    const snap0 = s.get();
    s.record('git');
    ok(s.get().events.length === 1 && s.get() !== snap0 && notified === 1, 'depo: kayıt yeni anlık görüntü üretir ve dinleyiciyi çağırır');
    s.record('git');
    ok(s.get().events.length === 1 && notified === 1, 'depo: 1,5 sn içinde aynı eylem tekrarlanmaz (çift tetik)');
    clock += 2000; s.record('git');
    ok(s.get().events.length === 2, 'depo: süre geçince aynı eylem yeniden sayılır');
    for (const bad of ['C:\\Users\\ayse\\gizli.txt', '/home/veli/x', 'ai ', '', null, undefined, 42, {}, ['ai'], 'constructor', '__proto__']) s.record(bad);
    ok(s.get().events.length === 2, 'depo: kapalı liste dışı (yol, boş, nesne, prototip anahtarı) hiç kaydedilmez');
    const saved = st.m.get(H.STORAGE_KEY);
    ok(saved && /"a":"git"/.test(saved) && !/ayse|veli|\\\\|\/home/.test(saved), 'depo: diske yalnız kimlik+zaman yazılır');
    clock -= 10 * DAY; s.record('ai');
    ok(s.get().events.every((e, i, arr) => i === 0 || arr[i - 1].t <= e.t), 'depo: saat geri gitse de sıra bozulmaz');
    clock = NOW + 3000;
    // yeniden yükleme
    const s2b = H.createHabitStore(st, () => clock);
    ok(s2b.get().events.length === s.get().events.length, 'depo: yeniden açılışta kalıcı veri yüklenir');
    // kapatma = unutma
    s.setEnabled(false);
    ok(s.get().enabled === false && s.get().events.length === 0 && /"enabled":false/.test(st.m.get(H.STORAGE_KEY)) && /"events":\[\]/.test(st.m.get(H.STORAGE_KEY)), 'depo: kapatınca kayıtlar silinir ve diske de yansır');
    clock += 5000; s.record('git');
    ok(s.get().events.length === 0, 'depo: kapalıyken hiçbir şey kaydedilmez');
    s.setEnabled(true); clock += 5000; s.record('git');
    ok(s.get().enabled && s.get().events.length === 1, 'depo: yeniden açınca sıfırdan başlar');
    s.clear();
    ok(s.get().events.length === 0 && s.get().enabled === true, 'depo: clear yalnız kayıtları siler, tercihi korur');
    const n = notified; unsub(); s.record('ai'); clock += 5000; s.record('git');
    ok(notified === n, 'depo: abonelik iptalinden sonra dinleyici çağrılmaz');
    // bozuk depolama / erişim hatası
    const brokenRead = { getItem: () => { throw new Error('erişim yok'); }, setItem: () => { throw new Error('kota'); }, removeItem: () => {} };
    const sb = H.createHabitStore(brokenRead, () => clock);
    sb.record('ai');
    ok(sb.get().events.length === 1, 'depo: depolama hata verse de bellekte çalışır, istisna fırlatmaz');
    const junk = fakeStorage(); junk.m.set(H.STORAGE_KEY, '{bozuk json');
    ok(H.createHabitStore(junk, () => clock).get().events.length === 0, 'depo: bozuk JSON sessizce boş başlar');
    ok(H.createHabitStore(null, () => clock).get().enabled === true, 'depo: depolama yokken (null) açılır');
    // 300 sınırı depo üzerinden
    const big = H.createHabitStore(fakeStorage(), () => clock);
    for (let i = 0; i < 400; i++) { clock += 3000; big.record(i % 2 ? 'ai' : 'git'); }
    ok(big.get().events.length === H.MAX_EVENTS, 'depo: en çok 300 olay tutulur');
    // tekil: hiçbir dışa aktarım ağa/pencereye bağlı değil
    const src = require('fs').readFileSync(path.join(root, 'src', 'services', 'habits.ts'), 'utf8');
    ok(!/fetch\(|XMLHttpRequest|WebSocket|sendBeacon|electronAPI/.test(src), 'gizlilik: modül ağ/IPC çağrısı içermez');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm alışkanlık modeli testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
