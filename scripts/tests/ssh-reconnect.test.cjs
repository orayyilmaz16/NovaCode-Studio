// SSH yeniden bağlanma ve SFTP aktarım arayüzü testleri (src/services/sshReconnect.ts, sftpTransfer.ts + bileşen kaynak denetimi).
// Çalıştırma: node scripts/tests/ssh-reconnect.test.cjs
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const R = await vite.ssrLoadModule('/src/services/sshReconnect.ts');
    const X = await vite.ssrLoadModule('/src/services/sftpTransfer.ts');

    // ---- yeniden bağlanma kuralları ----
    ok(R.reconnectDelay(0) === 2 && R.reconnectDelay(1) === 4 && R.reconnectDelay(2) === 8 && R.reconnectDelay(3) === 16 && R.reconnectDelay(4) === 30 && R.reconnectDelay(99) === 30 && R.reconnectDelay(-3) === 2 && R.reconnectDelay(NaN) === 2, 'üstel bekleme 2-4-8-16-30, tavan 30 sn');
    ok(R.MAX_RECONNECT_ATTEMPTS === 6, 'en çok 6 deneme');
    ok(R.shouldReconnect('lost') && R.shouldReconnect('error') && !R.shouldReconnect('closed'), 'kullanıcı kapattıysa (closed) yeniden bağlanılmaz');
    ok(R.reconnectMode('agent') === 'silent' && R.reconnectMode('password') === 'ask' && R.reconnectMode('key') === 'ask' && R.reconnectMode(undefined) === 'ask', 'yalnız ajan yönteminde sessiz; parola/anahtar sorulur (saklanmaz)');
    for (const code of ['host-key-changed', 'host-key-rejected', 'auth-failed', 'no-agent', 'bad-key', 'secret-required', 'passphrase']) ok(R.isFatalReconnectError(code) && R.afterAttempt(0, code).kind === 'stop', `ölümcül hata "${code}" döngüyü durdurur`);
    ok(R.afterAttempt(0, 'timeout').kind === 'retry' && R.afterAttempt(0, 'timeout').delay === 4 && R.afterAttempt(1, 'refused').delay === 8 && R.afterAttempt(0, undefined).kind === 'retry', 'geçici hata (zaman aşımı/reddedildi) beklemeyle yeniden denenir');
    ok(R.afterAttempt(5, 'timeout').kind === 'stop' && R.afterAttempt(5, 'timeout').reason === 'exhausted' && R.afterAttempt(4, 'timeout').kind === 'retry', 'deneme hakkı bitince durur');
    ok(R.remotePathOf('ssh://h1a2/home/u/proj') === '/home/u/proj' && R.remotePathOf('ssh://h1a2/') === '/' && R.remotePathOf('/home/u') === null && R.remotePathOf(null) === null && R.remotePathOf('ssh://H!/x') === null, 'uzak kök yolu sanal yoldan çıkarılır');

    // ---- aktarım arayüzü yardımcıları ----
    ok(X.percent({ done: 50, total: 200, state: 'running' }) === 25 && X.percent({ done: 0, total: 0, state: 'running' }) === 0 && X.percent({ done: 0, total: 0, state: 'done' }) === 100 && X.percent({ done: 999, total: 10, state: 'running' }) === 100, 'yüzde: 0-100 arası, boş dosya bitince 100');
    ok(X.sizeText(0, 'en') === '0 B' && X.sizeText(1536, 'en') === '1.5 KB' && X.sizeText(5 * 1024 * 1024, 'en') === '5 MB' && X.sizeText(-1, 'en') === '0 B' && X.sizeText(NaN, 'en') === '0 B', 'boyut metni');
    let l = [];
    l = X.applyTransferEvent(l, { id: 'a', dir: 'up', name: 'x', done: 1, total: 10, state: 'running' });
    l = X.applyTransferEvent(l, { id: 'a', dir: 'up', name: 'x', done: 10, total: 10, state: 'done' });
    ok(l.length === 1 && l[0].state === 'done' && l[0].done === 10, 'olay aynı kimliği günceller');
    for (let i = 0; i < 30; i++) l = X.applyTransferEvent(l, { id: 'n' + i, dir: 'down', name: 'y', done: 0, total: 1, state: 'running' });
    ok(l.length === 20 && l[19].id === 'n29', 'liste son 20 kayıtla sınırlı');
    ok(X.transferErrKey('exists') === 'rioErrExists' && X.transferErrKey('too-big') === 'rioErrTooBig' && X.transferErrKey('beklenmeyen') === 'rioErrFail' && X.transferErrKey(undefined) === 'rioErrFail', 'hata kodu -> metin anahtarı (bilinmeyen genel hata)');

    // ---- bileşen kaynak denetimi (erişilebilirlik + gizlilik) ----
    const sf = read('src/components/SftpTransfers.tsx');
    ok(/role="progressbar"/.test(sf) && /aria-valuenow/.test(sf) && /aria-valuemin=\{0\}/.test(sf) && /aria-valuemax=\{100\}/.test(sf), 'ilerleme çubuğu: progressbar rolü ve değer nitelikleri');
    ok(/role="dialog"/.test(sf) && /aria-modal="true"/.test(sf) && /useFocusTrap/.test(sf) && /rioCancel/.test(sf), 'pencere: dialog, odak tuzağı, iptal düğmesi');
    ok(!/role="alert"/.test(sf) && !/role="alert"/.test(read('src/components/RemoteReconnect.tsx')), 'canlı bölgeye role=alert verilmez (announce() kullanılır)');
    const rr = read('src/components/RemoteReconnect.tsx');
    ok(/type="password"/.test(rr) && /autoComplete="off"/.test(rr) && /setSecret\(''\);[^\n]*\n[^\n]*\n?[^\n]*const g = \+\+gen\.current/.test(rr), 'parola alanı: password türü, otomatik tamamlama kapalı, gönderimde durumdan hemen silinir');
    ok(!/localStorage|sessionStorage|console\.|addLog/.test(rr) && !/localStorage|sessionStorage/.test(sf), 'bileşenler gizli bilgiyi depoya/konsola yazmaz');
    ok(/hostkey-changed/.test(rr) && /hostKeyAnswer\(ev\.reqId, false\)/.test(rr), 'parmak izi değişirse/yeni onay gerekirse otomatik bağlanma durur ve onay REDDEDİLİR');
    const host = read('src/components/TunnelHost.tsx');
    ok(/nova:sftp/.test(host) && /nova:ssh-lost/.test(host) && /initial=\{lostSeen\}/.test(host), 'TunnelHost: SFTP ve yeniden bağlanma olayları, tembel yüklemede ilk olay kaybolmaz');
    const app = appSource();
    ok(/nova:ssh-lost/.test(app) && /ev\.reason !== 'closed'/.test(app), 'App: yalnız kullanıcı kapatmadıysa kopma bildirimi');
    const pre = read('electron-preload.cjs');
    ok(['transferUpload', 'transferDownload', 'transferCancel', 'transferList'].every((k) => pre.includes(k + ':')), 'preload: aktarım köprüsü');
    ok(!/transferUpload: \(destDir, local/.test(pre) && !/localPath|local:/.test(pre.slice(pre.indexOf('transferUpload'), pre.indexOf('transferList') + 80)), 'preload: renderer yerel yol veremez');
    // Ana süreç: aktarım kanalları guarded (yalnız ana/ajan penceresi)
    const ssh = read('electron/remote/ssh.cjs');
    ok(['ssh:transferUpload', 'ssh:transferDownload', 'ssh:transferCancel', 'ssh:transferList'].every((c) => new RegExp(`ipcMain\\.handle\\('${c}', guarded\\(`).test(ssh)), 'aktarım kanalları guarded() ile kayıtlı');
    ok(/transfers\.cancelForHost\(id\)/.test(ssh) && /transfers\.cancelAll\(\)/.test(ssh), 'bağlantı kopunca/kapanınca aktarımlar iptal edilir');
    ok(/core\.insideRoot\(active\.realRoot, real, false\)/.test(ssh), 'indirme realpath ile etkin kök içinde sınanır');
  } finally { await vite.close(); }
  console.log(fails ? `${fails} başarısız` : 'ssh-reconnect tamam');
})().catch((e) => { console.error(e); process.exit(1); });
