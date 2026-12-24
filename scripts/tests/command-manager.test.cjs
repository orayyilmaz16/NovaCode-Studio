// Komut yöneticisi (.nova/commands listele / düzenle / sil): ana süreç (electron/ai/command-file.cjs, gerçek geçici klasör), IPC/preload/tip bağları,
// renderer servisi (deleteCommand) ve arayüz (FolderCommands.tsx + PromptLibrary.tsx). Çalıştırma: node scripts/tests/command-manager.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const W = require('../../electron/ai/command-file.cjs');
(async () => {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-cm-'));
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-cmout-'));
  try {
    ok(W.listCommandFiles({ root: ws }).length === 0 && W.listCommandFiles({ root: null }).length === 0 && W.listCommandFiles(null).length === 0, 'liste: klasör/komut yoksa boş');
    const w = (name, text) => W.writeCommandFile({ root: ws, trusted: true, name, text });
    w('incele', 'Şunu incele: {{selection}}'); w('ozet', 'Özetle\r\nkısa');
    const dir = path.join(ws, '.nova', 'commands');
    fs.writeFileSync(path.join(dir, 'Buyuk-Harf.md'), 'eski biçim ad'); // yazıcının kabul etmediği ama okuyucunun gördüğü ad
    fs.writeFileSync(path.join(dir, 'ask.md'), 'yerleşik ad');
    fs.writeFileSync(path.join(dir, 'not.txt'), 'md değil');
    fs.writeFileSync(path.join(dir, 'x y.md'), 'boşluklu');
    fs.mkdirSync(path.join(dir, 'altklasor.md'));
    let l = W.listCommandFiles({ root: ws });
    ok(l.map((x) => x.name).join() === 'Buyuk-Harf,ask,incele,ozet', 'liste: yalnız geçerli adlı düz .md dosyaları, sıralı', l.map((x) => x.name).join());
    ok(l.find((x) => x.name === 'ozet').text === 'Özetle\nkısa' && l.find((x) => x.name === 'incele').editable === true, 'liste: CRLF → LF, düzenlenebilir bayrağı');
    ok(l.find((x) => x.name === 'Buyuk-Harf').editable === false && l.find((x) => x.name === 'ask').editable === false, 'liste: büyük harfli ve yerleşik adlar düzenlenemez (yalnız silinebilir)');
    ok(!/[A-Za-z]:\\|\/Users\//.test(JSON.stringify(l)), 'liste: mutlak yol sızmaz');
    for (let i = 0; i < 60; i++) fs.writeFileSync(path.join(dir, `k${String(i).padStart(2, '0')}.md`), 'x');
    ok(W.listCommandFiles({ root: ws }).length === 50, 'liste: en çok 50 öğe');
    fs.writeFileSync(path.join(dir, 'devasa.md'), 'x'.repeat(W.MAX_TEXT * 4 + 10));
    ok(!W.listCommandFiles({ root: ws }).some((x) => x.name === 'devasa'), 'liste: aşırı büyük dosya atlanır');
    for (let i = 0; i < 60; i++) fs.rmSync(path.join(dir, `k${String(i).padStart(2, '0')}.md`));

    // düzenleme = yazıcı + overwrite (var olan davranış), silme
    const del = (o) => W.deleteCommandFile({ root: ws, trusted: true, name: 'incele', ...o });
    ok(del({ root: null }).error === 'no-workspace' && del({ trusted: false }).error === 'untrusted' && fs.existsSync(path.join(dir, 'incele.md')), 'sil: klasör yoksa/güvenilmiyorsa reddedilir, dosya yerinde');
    for (const bad of ['', '../x', 'a/b', 'a\\b', '.gizli', 'x'.repeat(40), 'a b', 5, null, undefined, { a: 1 }, 'incele.md']) {
      if (del({ name: bad }).error !== 'bad-name') ok(false, `ad reddedilmeli: ${JSON.stringify(bad)}`);
    }
    ok(true, 'sil: yol kaçışı, ayraç, uzantılı/boşluklu/tür dışı adlar reddedilir');
    ok(del({ name: 'yok' }).error === 'not-found', 'sil: olmayan dosya not-found');
    ok(del({ name: 'altklasor' }).error === 'bad-target' && fs.existsSync(path.join(dir, 'altklasor.md')), 'sil: dizin silinmez (bad-target)');
    const r = del({});
    ok(r.success && r.rel === '.nova/commands/incele.md' && !fs.existsSync(path.join(dir, 'incele.md')), 'sil: yalnız hedef dosya silinir, göreli yol döner');
    ok(fs.existsSync(path.join(dir, 'ozet.md')) && fs.existsSync(path.join(dir, 'Buyuk-Harf.md')), 'sil: diğer dosyalara dokunulmaz');
    ok(del({ name: 'Buyuk-Harf' }).success && !fs.existsSync(path.join(dir, 'Buyuk-Harf.md')), 'sil: düzenlenemeyen (büyük harfli) komut yine de silinebilir');
    // düzenle: aynı yazıcı overwrite ile
    const up = W.writeCommandFile({ root: ws, trusted: true, name: 'ozet', text: 'yeni metin', overwrite: true });
    ok(up.success && up.overwritten && W.listCommandFiles({ root: ws }).find((x) => x.name === 'ozet').text === 'yeni metin', 'düzenle: overwrite ile güncellenir, listede görünür');

    // sembolik bağlar
    let canLink = true;
    try { fs.writeFileSync(path.join(out, 'gizli.md'), 'DIŞ DOSYA'); fs.symlinkSync(path.join(out, 'gizli.md'), path.join(dir, 'baglanti.md'), 'file'); } catch { canLink = false; }
    if (canLink) {
      ok(!W.listCommandFiles({ root: ws }).some((x) => x.name === 'baglanti'), 'liste: sembolik bağlı dosya listelenmez (dış içerik sızmaz)');
      ok(del({ name: 'baglanti' }).error === 'bad-target' && fs.existsSync(path.join(out, 'gizli.md')), 'sil: sembolik bağ silinmez, hedefe dokunulmaz');
    } else ok(true, 'dosya sembolik bağı oluşturulamadı: bu denetim atlandı');
    const ws2 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-cm2-'));
    let canJ = true;
    try { fs.symlinkSync(out, path.join(ws2, '.nova'), 'junction'); } catch { canJ = false; }
    if (canJ) {
      fs.mkdirSync(path.join(out, 'commands'), { recursive: true }); fs.writeFileSync(path.join(out, 'commands', 'x.md'), 'dış');
      ok(W.listCommandFiles({ root: ws2 }).length === 0 && W.deleteCommandFile({ root: ws2, trusted: true, name: 'x' }).error === 'bad-dir' && fs.existsSync(path.join(out, 'commands', 'x.md')), '.nova sembolik bağsa liste boş, silme bad-dir');
    } else ok(true, 'klasör bağlantısı oluşturulamadı: bu denetim atlandı');
    fs.rmSync(ws2, { recursive: true, force: true });
  } finally { fs.rmSync(ws, { recursive: true, force: true }); fs.rmSync(out, { recursive: true, force: true }); }

  // IPC / preload / tip
  const ai = rd('electron/ai/ai.cjs');
  ok(/ai:commandDelete[\s\S]{0,260}isTrustedFolder\(root\)[\s\S]{0,120}typeof o\.name === 'string'/.test(ai), 'ai:commandDelete: güvenilen klasör + ad tür doğrulaması ana süreçte');
  ok(/ai:commandList[\s\S]{0,200}listCommandFiles\(\{ root \}\)/.test(ai), 'ai:commandList: yalnız açık klasör');
  ok(/commandList:/.test(rd('electron-preload.cjs')) && /commandDelete:/.test(rd('electron-preload.cjs')) && /commandDelete:/.test(rd('src/types.ts')), 'preload + tip bağları');

  // renderer servisi + arayüz
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    globalThis.window = { dispatchEvent: () => true };
    globalThis.Event = globalThis.Event || class {};
    const C = await vite.ssrLoadModule('/src/services/commandFile.ts');
    const calls = [];
    const api = { commandDelete: async (r) => { calls.push(r); return { success: true, rel: `.nova/commands/${r.name}.md` }; } };
    let res = await C.deleteCommand(api, 'incele', () => false);
    ok(!res.ok && res.error === 'cancelled' && calls.length === 0, 'deleteCommand: onay verilmezse IPC çağrılmaz');
    res = await C.deleteCommand(api, 'incele', async () => true);
    ok(res.ok && res.rel === '.nova/commands/incele.md' && calls.length === 1 && calls[0].name === 'incele', 'deleteCommand: onayla silinir');
    res = await C.deleteCommand(api, '../x');
    ok(!res.ok && res.error === 'bad-name' && calls.length === 1, 'deleteCommand: geçersiz ad IPC\'ye gitmez');
    ok((await C.deleteCommand(undefined, 'a')).error === 'unavailable' && (await C.deleteCommand({}, 'a')).error === 'unavailable', 'deleteCommand: köprü yoksa unavailable');
    res = await C.deleteCommand({ commandDelete: async () => ({ success: false, error: 'untrusted' }) }, 'a');
    ok(!res.ok && res.error === 'untrusted', 'deleteCommand: ana süreç hatası aynen iletilir');
    delete globalThis.window;

    const fc = rd('src/components/FolderCommands.tsx');
    ok(/await deleteCommand\(api, it\.name, \(\) => confirm\(t\('aipCmdDeleteConfirm'\)[\s\S]{0,60}danger: true/.test(fc), 'FolderCommands: silme uygulama içi onayla (danger)');
    ok(/disabled=\{!it\.editable \|\| !trusted\}/.test(fc) && /disabled=\{!trusted\}/.test(fc), 'FolderCommands: güvenilmeyen klasörde düzenle/sil kapalı, düzenlenemeyen ad için düzenle kapalı');
    ok(/aria-label=\{`\$\{t\('axEdit'\)\}: \$\{it\.name\}`\}/.test(fc) && /aria-label=\{`\$\{t\('axDelete'\)\}: \$\{it\.name\}`\}/.test(fc) && /nova:commands-changed/.test(fc), 'FolderCommands: adlı düğmeler, değişiklik olayına abone');
    ok(!/dangerouslySetInnerHTML|innerHTML|role="alert"/.test(fc) && !/duration-\d|transition-\[|animate-/.test(fc), 'FolderCommands: HTML basmaz, alert yok, sabit süre yok');
    const pl = rd('src/components/PromptLibrary.tsx');
    ok(/<FolderCommands hasWorkspace=\{!!hasWorkspace\}/.test(pl) && /saveFolderEdit/.test(pl) && /readOnly=\{!!folderEdit\}/.test(pl), 'PromptLibrary: yönetici bağlı, düzenlemede ad sabit');
    ok(/writeCommand\(window\.electronAPI\?\.ai, folderEdit, text, \(\) => confirm\(/.test(pl), 'düzenleme kaydı aynı doğrulamalı yazıcıdan geçer (gizli değer denetimi, güven, onay)');
    const U = await vite.ssrLoadModule('/src/i18n/uiTextAiPreview.ts');
    const keys = Object.keys(U.AIP_TEXT).filter((k) => k.startsWith('aipCmd'));
    ok(keys.length >= 10 && keys.every((k) => ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => typeof U.AIP_TEXT[k][l] === 'string' && U.AIP_TEXT[k][l])), `komut yöneticisi metinleri 8 dilde (${keys.length} anahtar)`);
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} hata` : '\ncommand-manager testleri geçti');
})();
