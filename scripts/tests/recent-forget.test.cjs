// Son klasörler listesini yönetme (workspace:recent-forget): tek klasörü çıkarma, tümünü temizleme, geçersiz girdi, diske dokunmama.
// `electron` taklit edilir (fs-handlers.test.cjs ile aynı kalıp); geçici klasörde çalışır, ağ yok.
// Çalıştırma: node scripts/tests/recent-forget.test.cjs
const Module = require('module');
const fs = require('fs');
const os = require('os');
const path = require('path');

const handlers = {};
const dialogState = { folder: null };
const lenient = new Proxy(function () {}, { get: () => lenient, apply: () => lenient });
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-recent-'));
const userData = path.join(base, 'userdata');
const wsA = path.join(base, 'a');
const wsB = path.join(base, 'b');
for (const d of [userData, wsA, wsB]) fs.mkdirSync(d);
fs.writeFileSync(path.join(wsA, 'keep.txt'), 'x');

const electron = new Proxy({
  app: { getPath: () => userData, getVersion: () => '0.0.0-test', isPackaged: true, on: () => {}, requestSingleInstanceLock: () => true, whenReady: () => ({ then: () => {} }) },
  ipcMain: { handle: (ch, fn) => { handlers[ch] = fn; }, on: () => {} },
  dialog: { showOpenDialog: async () => ({ canceled: !dialogState.folder, filePaths: dialogState.folder ? [dialogState.folder] : [] }) }
}, { get: (t, k) => (k in t ? t[k] : lenient) });
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return electron;
  if (/security[\/]ipc-guard\.cjs$/.test(req)) return { install() {}, isTrustedSender: () => true };
  return origLoad.call(this, req, ...rest);
};
require(path.join(__dirname, '..', '..', 'electron-main.cjs'));

let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const h = (ch, ...a) => handlers[ch]({}, ...a);
const names = async () => (await h('workspace:recent')).map((r) => r.path);

(async () => {
  try {
    ok(typeof handlers['workspace:recent-forget'] === 'function', 'workspace:recent-forget kayıtlı');
    dialogState.folder = wsA; await h('dialog:openFolder');
    dialogState.folder = wsB; await h('dialog:openFolder');
    ok(JSON.stringify(await names()) === JSON.stringify([wsB, wsA]), 'iki klasör listede (yeni önde)');

    ok((await h('workspace:recent-forget', 42)).success === false && (await h('workspace:recent-forget', {})).success === false && (await h('workspace:recent-forget', 'x'.repeat(5000))).success === false, 'geçersiz girdi reddedilir');
    ok((await names()).length === 2, 'reddedilen çağrı listeyi değiştirmez');

    ok((await h('workspace:recent-forget', wsB)).success === true && JSON.stringify(await names()) === JSON.stringify([wsA]), 'tek klasör çıkarılır');
    ok((await h('workspace:recent-forget', path.join(base, 'yok'))).success === true && (await names()).length === 1, 'listede olmayan yol sorunsuz yok sayılır');
    ok((await h('workspace:open', wsB)).error === 'not-recent', 'çıkarılan klasör artık listeden açılamaz (yeniden diyalogla seçilmeli)');

    const file = path.join(userData, 'recent-folders.json');
    ok(JSON.parse(fs.readFileSync(file, 'utf8')).length === 1, 'kayıt dosyası güncellendi');
    ok((await h('workspace:recent-forget', null)).success === true && (await names()).length === 0 && JSON.parse(fs.readFileSync(file, 'utf8')).length === 0, 'null: liste tümüyle temizlenir');
    ok(fs.existsSync(path.join(wsA, 'keep.txt')) && fs.existsSync(wsB), 'klasörlerin kendisine dokunulmaz');

    const pre = fs.readFileSync(path.join(__dirname, '..', '..', 'electron-preload.cjs'), 'utf8');
    ok(/forgetRecentFolder: \(folderPath\) => ipcRenderer\.invoke\('workspace:recent-forget', folderPath\)/.test(pre), 'preload köprüsü yalnız tek argüman iletir');
  } finally {
    Module._load = origLoad;
    fs.rmSync(base, { recursive: true, force: true });
    console.log(fails ? `${fails} test BAŞARISIZ` : 'tüm testler geçti');
    process.exit(fails ? 1 : 0);
  }
})();
