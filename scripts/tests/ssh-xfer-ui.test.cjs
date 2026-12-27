// SFTP klasör aktarımı / sürdürme / ağ dönüşü / uzak görsel arayüz testleri (src/services/sftpTransfer.ts yardımcıları + bileşen kaynak denetimi).
// Çalıştırma: node scripts/tests/ssh-xfer-ui.test.cjs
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
    const X = await vite.ssrLoadModule('/src/services/sftpTransfer.ts');
    const T = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    await vite.ssrLoadModule('/src/i18n/uiTextRemoteXfer.ts');
    T.setUiLang('tr');

    ok(X.canResume({ state: 'interrupted', resumable: true }) && !X.canResume({ state: 'interrupted' }) && !X.canResume({ state: 'running', resumable: true }) && !X.canResume({ state: 'interrupted', resumable: true, folder: true }), 'sürdür düğmesi yalnız kesik + sürdürülebilir dosya aktarımında');
    ok(X.canCancel({ state: 'running' }) && X.canCancel({ state: 'interrupted', resumable: true }) && !X.canCancel({ state: 'done' }) && !X.canCancel({ state: 'error' }) && !X.canCancel({ state: 'interrupted' }), 'iptal düğmesi: çalışan ya da sürdürülebilir kesik kayıt');
    ok(JSON.stringify(X.folderCounts({ folder: true, files: 2, filesTotal: 9 })) === '{"a":2,"b":9}' && X.folderCounts({ folder: false }) === null && X.folderCounts({ folder: true }).b === 0, 'klasör sayaçları');
    for (const [code, key] of [['too-many-files', 'rxfErrQuota'], ['too-deep', 'rxfErrDeep'], ['read-failed', 'rxfErrRead'], ['folder-partial', 'rxfErrPartial'], ['resume-mismatch', 'rxfErrMismatch'], ['fingerprint-changed', 'rxfErrFingerprint'], ['not-resumable', 'rxfErrNotResumable'], ['link', 'rxfErrLink'], ['exists', 'rioErrExists']]) ok(X.transferErrKey(code) === key, `hata kodu ${code} -> ${key}`);
    ok(X.transferErrKey('constructor') === 'rioErrFail' && X.transferErrKey('__proto__') === 'rioErrFail' && X.transferErrKey('toString') === 'rioErrFail', 'prototip adları hata anahtarına dönüşmez');
    let l = X.applyTransferEvent([], { id: 'a', dir: 'up', name: 'x', done: 5, total: 10, state: 'running' });
    l = X.applyTransferEvent(l, { id: 'a', dir: 'up', name: 'x', done: 5, total: 10, state: 'interrupted', resumable: true });
    ok(l[0].state === 'interrupted' && l[0].resumable === true && X.percent(l[0]) === 50, 'olay: running -> interrupted, yüzde korunur');
    ok(T.t('rxfFolderCount').replace('{a}', '1').replace('{b}', '2') === '1 / 2 dosya' && T.t('rxfResume') === 'Sürdür', 'metinler (tr)');

    const sf = read('src/components/SftpTransfers.tsx');
    ok(/role="group"/.test(sf) && /aria-label=\{t\('rxfDropLabel'\)\}/.test(sf) && /onDrop=/.test(sf) && !/role="alert"/.test(sf), 'bırakma alanı: group rolü + etiket, canlı bölge role=alert yok');
    ok(/transferDrop\(/.test(sf) && !/getPathForFile|\bfiles?\[\d\]\.path|\bf\.path/.test(sf), 'bileşen yol çıkarmaz: yalnız File listesini preload\'a verir');
    ok(/transferUploadFolder/.test(sf) && /transferDownloadFolder/.test(sf) && /transferResume/.test(sf) && /canResume\(x\)/.test(sf) && /canCancel\(x\)/.test(sf), 'bileşen: klasör yükle/indir, sürdür, iptal düğmeleri');
    ok(/aria-label=\{t\('rxfDropLabel'\)\}/.test(sf) && /<button type="button"/.test(sf) && /rioUpload/.test(sf), 'klavye karşılığı: bırakma yerine düğmeler (Dosya yükle / Klasör yükle)');
    ok(!/shadow-|animate-pulse|bg-gradient/.test(sf.replace('float-card', '')), 'yeni gölge/degrade/animasyon yok');
    const tree = read('src/components/FileTree.tsx');
    ok(/downloadFolder/.test(tree) && /rxfDownloadFolder/.test(tree), 'gezgin bağlam menüsü: uzak klasör indir');
    const rr = read('src/components/RemoteReconnect.tsx');
    ok(/addEventListener\('online'/.test(rr) && /removeEventListener\('online'/.test(rr) && /silentRef\.current/.test(rr), 'ağ dönüşü: online olayı dinlenir, yalnız sessiz (parolasız) yöntemde hemen dener');
    ok(/phase === 'term'/.test(rr) && /rxfTermReopen/.test(rr) && /MAX_REOPEN/.test(rr) && /sendTerminalWhenReady/.test(rr), 'terminal yeniden açma TEKLİFİ (kendiliğinden açılmaz, üst sınır var)');
    ok(!/localStorage|sessionStorage|console\./.test(rr), 'yeniden bağlanma bileşeni gizli bilgi/oturum depolamaz');
    ok(/hostKeyAnswer\(ev\.reqId, false\)/.test(rr) && /hostkey-changed/.test(rr), 'parmak izi kuralları aynen: yeni/değişen parmak izinde otomatik bağlanma durur');
    const app = appSource();
    ok(/shells: ev\.shells/.test(app), 'App: kopma olayı açık terminal sayısını taşır');
    ok(require('./_app-src.cjs').appLines() <= 2030, 'App.tsx satır bütçesi');
    const iv = read('src/components/ImageView.tsx');
    ok(!/startsWith\('ssh:\/\/'\)/.test(iv) && /readDataUrl\(file, \{ viewer: true \}\)/.test(iv) && /<img/.test(iv) && !/dangerouslySetInnerHTML/.test(iv), 'görsel görüntüleyici: uzak yol da readDataUrl ile, yalnız <img> (SVG satır içi basılmaz)');
    const fsIpc = read('electron/workspace/fs-ipc.cjs');
    ok(/isRemote\(filePath\)\) return await ctx\.getSsh\(\)\.fs\.readDataUrl\(filePath\)/.test(fsIpc), 'fs:readDataUrl uzak yolu ssh modülüne devreder');
  } finally { await vite.close(); }
  console.log(fails ? `${fails} başarısız` : 'ssh-xfer-ui tamam');
})().catch((e) => { console.error(e); process.exit(1); });
