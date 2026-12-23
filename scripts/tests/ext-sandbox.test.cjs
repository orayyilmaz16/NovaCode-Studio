// Eklenti API politika katmanı (src/services/extSandboxPolicy.ts) saldırı senaryoları + tasarım notu / kaynak koruması.
// Bu test saf politika katmanını ve "politika dosyası kod çalıştırmaz" kuralını denetler. Gerçek yalıtım (iframe/Worker/CSP/ağ) ext-sandbox-host.test.cjs (birim) ve e2e-live.cjs E2E_ONLY=extsandbox (gerçek Electron) ile denetlenir.
// Çalıştırma: node scripts/tests/ext-sandbox.test.cjs
const path = require('path');
const fs = require('fs');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const P = await vite.ssrLoadModule('/src/services/extSandboxPolicy.ts');
    const good = { apiVersion: 1, name: 'merhaba', version: '1.0.0', main: 'main.js', permissions: ['workspace.read'], contributes: { commands: [{ id: 'merhaba.selam', title: 'Selam ver' }] } };
    const m = P.validateManifest(good);
    ok(m.ok && m.value.commands.length === 1 && m.value.permissions[0] === 'workspace.read', 'geçerli manifest kabul edilir');
    ok(P.validateManifest({ ...good, permissions: undefined }).value.permissions.length === 0, 'izin belirtilmezse varsayılan: hiçbir izin yok');

    // --- şema reddi ---
    const rej = (patch, why) => { const r = P.validateManifest({ ...good, ...patch }); ok(!r.ok, 'manifest reddi: ' + why, JSON.stringify(r)); };
    rej({ name: '../evil' }, 'ad yol gezintisi');
    rej({ name: 'Büyük' }, 'ad büyük harf/ASCII dışı');
    rej({ main: '../../etc/x.js' }, 'main üst dizine kaçar');
    rej({ main: '/abs/x.js' }, 'main mutlak yol');
    rej({ main: 'C:\\x.js' }, 'main sürücü yolu');
    rej({ main: 'a//b.js' }, 'main boş segment');
    rej({ main: 'main.mjs' }, 'main .js değil');
    rej({ version: '1.0' }, 'sürüm biçimi');
    rej({ apiVersion: 2 }, 'bilinmeyen API sürümü');
    rej({ permissions: ['workspace.write'] }, 'bilinmeyen izin (yazma yok)');
    rej({ permissions: ['network'] }, 'ağ izni yok');
    rej({ permissions: ['workspace.read', 'workspace.read'] }, 'yinelenen izin');
    rej({ permissions: 'workspace.read' }, 'izin dizi değil');
    rej({ extra: 1 }, 'bilinmeyen üst düzey alan');
    rej({ contributes: { commands: [{ id: 'a', title: 'x' }], hooks: [] } }, 'bilinmeyen katkı türü');
    rej({ contributes: { commands: [{ id: 'A b', title: 'x' }] } }, 'komut kimliği biçimi');
    rej({ contributes: { commands: [{ id: 'a', title: 'x' }, { id: 'a', title: 'y' }] } }, 'yinelenen komut kimliği');
    rej({ contributes: { commands: [{ id: 'a', title: 'x\ny' }] } }, 'başlıkta satır sonu');
    rej({ contributes: { commands: [{ id: 'a', title: 'x\u202eevil' }] } }, 'başlıkta bidi denetim karakteri');
    rej({ contributes: { commands: Array.from({ length: 21 }, (_, i) => ({ id: 'c' + i, title: 't' })) } }, 'komut sayısı sınırı');
    ok(!P.validateManifest(null).ok && !P.validateManifest([]).ok && !P.validateManifest('x').ok, 'manifest nesne değilse reddedilir');
    ok(!P.validateManifest(good, 17 * 1024).ok, 'manifest boyut sınırı');
    // prototype kirletme: JSON.parse __proto__ anahtarını OWN olarak üretir
    ok(!P.validateManifest(JSON.parse('{"__proto__":{"polluted":1},"apiVersion":1,"name":"a","version":"1.0.0","main":"m.js"}')).ok, 'manifestte __proto__ anahtarı reddedilir');
    ok(!P.validateManifest(JSON.parse('{"apiVersion":1,"name":"a","version":"1.0.0","main":"m.js","contributes":{"constructor":{}}}')).ok, 'katkıda constructor anahtarı reddedilir');
    ok(({}).polluted === undefined, 'Object.prototype kirlenmedi');

    // --- ileti şeması ---
    const pm = (x) => P.parseExtMessage(x);
    ok(pm({ t: 'ready' }).ok && pm({ t: 'done', id: 1 }).ok && pm({ t: 'call', id: 2, method: 'window.showMessage', args: ['merhaba'] }).ok, 'geçerli iletiler kabul edilir');
    ok(!pm({ t: 'call', id: 2, method: 'fs.writeFile', args: ['/x', 'y'] }).ok, 'bilinmeyen yöntem reddedilir (fs.writeFile yok)');
    ok(!pm({ t: 'call', id: 2, method: 'eval', args: [] }).ok && !pm({ t: 'call', id: 2, method: 'constructor', args: [] }).ok, 'eval/constructor yöntemi reddedilir');
    ok(!pm({ t: 'call', id: -1, method: 'window.showMessage', args: ['x'] }).ok && !pm({ t: 'call', id: 1.5, method: 'window.showMessage', args: ['x'] }).ok && !pm({ t: 'call', id: '1', method: 'window.showMessage', args: ['x'] }).ok, 'kimlik pozitif tam sayı olmalı');
    ok(!pm({ t: 'call', id: 1, method: 'window.showMessage', args: ['x'], extra: 1 }).ok, 'fazladan alan reddedilir');
    ok(!pm({ t: 'bilinmeyen' }).ok && !pm(null).ok && !pm('ready').ok && !pm([]).ok && !pm(42).ok, 'tür/şekil reddi');
    ok(!pm(JSON.parse('{"t":"ready","__proto__":{"x":1}}')).ok, 'iletide __proto__ anahtarı reddedilir');
    ok(!pm({ t: 'call', id: 1, method: 'window.showMessage', args: [1, 2, 3] }).ok, 'argüman sayısı sınırı');
    // büyük ileti
    ok(!pm({ t: 'call', id: 1, method: 'window.showMessage', args: ['a'.repeat(70 * 1024)] }).ok, 'büyük ileti (70 KB) reddedilir');
    ok(!pm({ t: 'fail', id: 1, reason: 'x'.repeat(100 * 1024) }).ok, 'büyük fail iletisi reddedilir');
    const multi = 'ö'.repeat(40 * 1024); // 80 KB bayt, 40K karakter: bayt sayılır, karakter değil
    ok(!pm({ t: 'call', id: 1, method: 'window.showMessage', args: [multi] }).ok, 'sınır bayt cinsinden uygulanır (çok baytlı karakter)');
    // derinlik / döngü / sınıf örneği
    let deep = { t: 'call', id: 1, method: 'window.showMessage', args: [] }; let cur = { a: null }; deep.args.push(cur);
    for (let i = 0; i < 20; i++) { cur.a = { a: null }; cur = cur.a; }
    ok(!pm(deep).ok, 'aşırı derin yapı reddedilir');
    const cyc = { t: 'call', id: 1, method: 'window.showMessage', args: [] }; cyc.args.push(cyc);
    ok(!pm(cyc).ok, 'döngüsel yapı reddedilir (çökme yok)');
    class Evil { constructor() { this.t = 'ready'; } }
    ok(!pm(new Evil()).ok, 'sınıf örneği (özel prototip) reddedilir');
    ok(!pm({ t: 'call', id: 1, method: 'window.showMessage', args: [() => 1] }).ok && !pm({ t: 'call', id: 1, method: 'window.showMessage', args: [Symbol('x')] }).ok && !pm({ t: 'call', id: 1, method: 'window.showMessage', args: [NaN] }).ok, 'fonksiyon/Symbol/NaN reddedilir');
    const fail = pm({ t: 'fail', id: 1, reason: 'kötü\u202e\nneden' });
    ok(fail.ok && !/[\u202e\n]/.test(fail.value.reason), 'fail nedeni denetim/bidi karakterlerinden arındırılır');

    // --- izin modeli ---
    ok(!P.authorizeCall('workspace.readActiveFileText', []).ok, 'izin yokken workspace.readActiveFileText reddedilir');
    ok(P.authorizeCall('workspace.readActiveFileText', ['workspace.read']).ok, 'izin varken okuma yetkilidir');
    ok(P.authorizeCall('window.showMessage', []).ok, 'showMessage izinsiz de çalışır (yalnız düz metin)');
    ok(!P.authorizeCall('fs.readFile', ['workspace.read']).ok && !P.authorizeCall('process.exit', ['workspace.read']).ok, 'bilinmeyen yöntem izinle bile reddedilir');

    // --- showMessage argümanı ---
    ok(P.parseShowMessageArgs(['Merhaba']).value === 'Merhaba', 'showMessage düz metni geçer');
    ok(!P.parseShowMessageArgs([]).ok && !P.parseShowMessageArgs([{ html: '<b>' }]).ok && !P.parseShowMessageArgs(['a', 'b']).ok && !P.parseShowMessageArgs(['  ']).ok, 'showMessage argüman şekli');
    ok(!P.parseShowMessageArgs(['x'.repeat(501)]).ok, 'showMessage 500 karakter sınırı');
    ok(P.parseShowMessageArgs(['a\u0000b\u202ec']).value === 'abc', 'showMessage denetim/bidi karakterlerini atar');
    // yük: HTML işaretleri metin kalır (çizim React metni; innerHTML yok), burada yalnız değişmediği sabitlenir
    ok(P.parseShowMessageArgs(['<img src=x onerror=alert(1)>']).value === '<img src=x onerror=alert(1)>', 'HTML kaçışı çizim katmanına bırakılır (metin olduğu gibi)');

    // --- sınırlar ---
    ok(P.capReadResult('a'.repeat(P.EXT_LIMITS.resultTextBytes + 10)).length === P.EXT_LIMITS.resultTextBytes, 'okuma sonucu boyut sınırı');
    ok(P.canQueueCall(0) && P.canQueueCall(7) && !P.canQueueCall(8) && !P.canQueueCall(-1) && !P.canQueueCall(NaN), 'bekleyen çağrı sınırı (ileti seli)');
    ok(P.EXT_LIMITS.callTimeoutMs <= 2000 && P.EXT_LIMITS.activateTimeoutMs <= 3000, 'zaman aşımı sabitleri tanımlı ve sıkı');

    // --- nabız (sağlık ölçümü): saf durum makinesi, sahte saatle ---
    ok(P.parseExtMessage({ t: 'pong', n: 3 }).ok, 'pong iletisi kabul edilir');
    ok(!P.parseExtMessage({ t: 'pong', n: 0 }).ok && !P.parseExtMessage({ t: 'pong', n: 1.5 }).ok && !P.parseExtMessage({ t: 'pong', n: '1' }).ok && !P.parseExtMessage({ t: 'pong', n: 1, heap: 5 }).ok && !P.parseExtMessage({ t: 'pong' }).ok, 'pong: geçersiz numara/fazla alan (eklenti bellek değeri uyduramaz) reddedilir');
    const L = P.EXT_LIMITS;
    ok(P.assessHealth({ lagMs: 5, sinceLastPongMs: 1000, memBytes: 1e6 }) === 'ok', 'sağlık: normal');
    ok(P.assessHealth({ lagMs: L.slowLagMs, sinceLastPongMs: 0, memBytes: null }) === 'slow' && P.assessHealth({ lagMs: L.slowLagMs - 1, sinceLastPongMs: 0, memBytes: null }) === 'ok', 'sağlık: yanıt gecikmesi eşiği (bellek ölçülemese de çalışır)');
    ok(P.assessHealth({ lagMs: 0, sinceLastPongMs: L.hangMs, memBytes: null }) === 'hang', 'sağlık: pong gelmeyince hang');
    ok(P.assessHealth({ lagMs: 0, sinceLastPongMs: 0, memBytes: L.memWarnBytes }) === 'mem-warn' && P.assessHealth({ lagMs: 0, sinceLastPongMs: 0, memBytes: L.memKillBytes }) === 'mem-kill', 'sağlık: bellek uyarı ve sonlandırma eşikleri');
    ok(P.assessHealth({ lagMs: 99999, sinceLastPongMs: 0, memBytes: L.memKillBytes }) === 'mem-kill' && P.assessHealth({ lagMs: 1, sinceLastPongMs: L.hangMs, memBytes: L.memKillBytes }) === 'hang', 'sağlık: öncelik hang > bellek-kill > bellek-uyarı > yavaş');
    ok(L.memWarnBytes < L.memKillBytes && L.heartbeatMs * 2 < L.hangMs && L.slowLagMs < L.hangMs, 'nabız sabitleri tutarlı');
    {
      let t = 1000; const h = P.newHeartbeat(t);
      let r = P.hbTick(h, t); ok(r.ping === 1 && r.health === 'ok', 'ilk tık ping 1 gönderir');
      r = P.hbTick(h, t += 1000); ok(r.ping === 0, 'yanıtsız ping varken yenisi gitmez');
      ok(!P.hbPong(h, 99, t) && h.outstanding, 'yanlış numaralı pong yok sayılır');
      ok(P.hbPong(h, 1, t) && h.lagMs === 1000 && !h.outstanding, 'doğru pong gecikmeyi kaydeder');
      ok(!P.hbPong(h, 1, t), 'aynı pong ikinci kez kabul edilmez');
      // yavaş: ardışık iki ölçümde bildirilir (tek seferlik gecikme yanlış alarm vermez)
      r = P.hbTick(h, t += 1000); ok(r.ping === 2 && r.health === 'slow', 'ardışık ikinci yavaş ölçüm (1000 ms gecikme) "slow" bildirir');
      P.hbPong(h, 2, t += 5); r = P.hbTick(h, t += 1000); ok(r.health === 'ok', 'hızlı pong (5 ms) sonrası normale döner');
      const hs = P.newHeartbeat(0); P.hbTick(hs, 0); P.hbPong(hs, 1, 900);
      ok(P.hbTick(hs, 1000).health === 'ok', 'tek seferlik yavaş ölçüm hemen alarm vermez (yanlış alarm koruması)');
      // hang: pong hiç gelmez
      const h2 = P.newHeartbeat(0); let hh = 'ok';
      for (let k = 0; k <= 7; k++) { hh = P.hbTick(h2, k * 1000).health; if (hh === 'hang') break; }
      ok(hh === 'hang', 'pong 6 sn gelmeyince hang (sonlandırma)');
      // uyku/askı: büyük boşluk sayaçları sıfırlar, sahte hang üretmez
      const h3 = P.newHeartbeat(0); P.hbTick(h3, 1000);
      ok(P.hbTick(h3, 60000).health === 'ok', 'uzun boşluk (uyku/askı) sonrası sahte hang/yavaş yok');
      // bellek: ana süreçten gelen işlem ölçümü
      const h4 = P.newHeartbeat(0); P.hbTick(h4, 0); P.hbPong(h4, 1, 5); P.hbSample(h4, L.memKillBytes + 1, 12.5);
      ok(h4.cpu === 12.5 && P.hbTick(h4, 1000).health === 'mem-kill', 'ana süreç ölçümü aşırı bellek → mem-kill');
      P.hbSample(h4, NaN, -1); ok(h4.mem === null && h4.cpu === null, 'geçersiz/negatif/NaN ölçüm "bilinmiyor" (null) olur, uydurulmaz');
      P.hbSample(h4, 'çok', 1e9); ok(h4.mem === null && h4.cpu === null, 'sayı olmayan ölçüm reddedilir');
      P.hbSample(h4, undefined, undefined); ok(h4.mem === null, 'ölçüm yoksa null');
    }

    // --- kaynak koruması: politika dosyası kod çalıştırmaz, ağa çıkmaz ---
    const src = fs.readFileSync(path.join(root, 'src', 'services', 'extSandboxPolicy.ts'), 'utf8').replace(/\/\/.*$/gm, '');
    for (const tok of ['eval(', 'new Function', 'Worker(', 'importScripts', 'fetch(', 'XMLHttpRequest', 'WebSocket', 'innerHTML', 'dangerouslySetInnerHTML', 'electronAPI', 'document.']) {
      ok(!src.includes(tok), 'politika dosyasında yasak belirteç yok: ' + tok);
    }
    // eklenti dizinini okuyan hiçbir kaynak dosya eval/Function ile kod çalıştırmaz (kod yalnız yalıtılmış çerçevede Worker'a gider)
    const walk = (d, out = []) => { for (const e of fs.readdirSync(path.join(root, d))) { const rel = d + '/' + e; if (fs.statSync(path.join(root, rel)).isDirectory()) walk(rel, out); else if (/\.(ts|tsx|cjs)$/.test(e)) out.push(rel); } return out; };
    const offenders = [...walk('src'), ...walk('electron')].filter((f) => { const t = fs.readFileSync(path.join(root, f), 'utf8'); return t.includes('.nova/extensions') && /\beval\(|new Function\(/.test(t); });
    ok(offenders.length === 0, '.nova/extensions yolunu okuyup eval/Function çağıran kod yok', offenders.join());

    // --- tasarım notu zorunlu bölümleri ---
    const note = fs.readFileSync(path.join(root, 'docs', 'brain', 'details', 'eklenti-api-tasarimi.md'), 'utf8');
    ok(/^parent: extensions$/m.test(note), 'tasarım notu: ön yazıda parent: extensions');
    for (const h of ['Tehdit modeli', 'KVKK', 'Yalıtım ortamı', 'İzin modeli', 'Sınırlar', 'Kapatma anahtarı', 'Uygulanmayanlar']) ok(note.includes(h), 'tasarım notunda bölüm var: ' + h);
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} başarısız` : '\nTümü geçti');
})().catch((e) => { console.error(e); process.exit(1); });
