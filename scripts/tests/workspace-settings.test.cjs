// Çalışma alanı ayarı (.nova/settings.json): ana süreç yazıcı/okuyucu (gerçek geçici klasör), renderer süzgeci (rıza/kimlik/sunucu/anahtar/komut
// ayarları hiç yazılmaz/uygulanmaz), şema doğrulaması ve arayüz bağı. Çalıştırma: node scripts/tests/workspace-settings.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const W = require('../../electron/workspace/workspace-settings.cjs');
const diff = (values) => JSON.stringify({ app: 'novacode-studio', kind: 'settings-diff', version: 1, values });
(async () => {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-ws-'));
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-wsout-'));
  try {
    const req = (o) => W.writeWorkspaceSettings({ root: ws, trusted: true, text: diff({ fontSize: 15 }), ...o });
    ok(req({ root: null }).error === 'no-workspace' && req({ root: 5 }).error === 'no-workspace', 'klasör yoksa reddedilir');
    ok(req({ trusted: false }).error === 'untrusted' && !fs.existsSync(path.join(ws, '.nova')), 'güvenilmeyen klasöre hiçbir şey yazılmaz (.nova bile oluşmaz)');
    for (const bad of ['', 5, null, '{bozuk', '[]', '"x"', JSON.stringify({ kind: 'baska', values: {} }), JSON.stringify({ kind: 'settings-diff' }), JSON.stringify({ kind: 'settings-diff', values: [] }),
      diff({ 'a/b': 1 }), diff({ '../x': 1 }), diff({ fontSize: { a: 1 } }), diff({ fontSize: null }), diff({ fontSize: 'x'.repeat(501) }), diff({ fontSize: Infinity }), 'x'.repeat(W.MAX_BYTES + 1), diff({ a: 1 }).slice(0, -1) + '\u0000}']) {
      if (req({ text: bad }).error !== 'bad-text') ok(false, `biçim reddedilmeli: ${String(bad).slice(0, 50)}`);
    }
    ok(true, 'biçim: bozuk JSON, yanlış tür, dizi, yol benzeri anahtar, ilkel olmayan değer, aşırı boyut, NUL reddedilir');
    ok(!fs.existsSync(path.join(ws, '.nova')), 'reddedilen isteklerde klasör oluşmaz');
    const many = {}; for (let i = 0; i < 201; i++) many['k' + i] = 1;
    ok(req({ text: diff(many) }).error === 'bad-text', 'en çok 200 anahtar');

    let r = req({});
    const file = path.join(ws, '.nova', 'settings.json');
    ok(r.success && r.rel === '.nova/settings.json' && r.overwritten === false && JSON.parse(fs.readFileSync(file, 'utf8')).values.fontSize === 15, 'yeni dosya yazılır (göreli yol döner)');
    ok(!/[A-Za-z]:\\|\/Users\//.test(JSON.stringify(r)), 'yanıtta mutlak yol yok');
    ok(JSON.parse(fs.readFileSync(file, 'utf8')).kind === 'settings-diff' && fs.readFileSync(file, 'utf8').endsWith('\n'), 'dosya yeniden biçimlendirilir (yalnız bilinen alanlar)');
    r = req({ text: diff({ fontSize: 16 }) });
    ok(!r.success && r.error === 'exists' && JSON.parse(fs.readFileSync(file, 'utf8')).values.fontSize === 15, 'var olan dosya onaysız ezilmez');
    ok(req({ text: diff({ fontSize: 16 }), overwrite: 'true' }).error === 'exists', 'overwrite yalnız === true');
    r = req({ text: diff({ fontSize: 16 }), overwrite: true });
    ok(r.success && r.overwritten && JSON.parse(fs.readFileSync(file, 'utf8')).values.fontSize === 16 && fs.readdirSync(path.join(ws, '.nova')).every((f) => !f.endsWith('.tmp')), 'overwrite: true ile atomik üzerine yazılır, geçici dosya kalmaz');
    // okuma
    let rr = W.readWorkspaceSettings({ root: ws, trusted: true });
    ok(rr.success && rr.exists && JSON.parse(rr.text).values.fontSize === 16, 'okuma: içerik döner');
    ok(W.readWorkspaceSettings({ root: ws, trusted: false }).error === 'untrusted' && W.readWorkspaceSettings({ root: null }).error === 'no-workspace', 'okuma: güvenilmeyen/klasörsüz reddedilir');
    const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-wse-'));
    ok(W.readWorkspaceSettings({ root: empty, trusted: true }).exists === false, 'okuma: dosya yoksa exists:false');
    fs.mkdirSync(path.join(empty, '.nova')); fs.writeFileSync(path.join(empty, '.nova', 'settings.json'), '{"kind":"settings-diff","values":{"fontSize":{"x":1}}}');
    ok(W.readWorkspaceSettings({ root: empty, trusted: true }).error === 'bad-text', 'okuma: geçersiz içerik bad-text (renderer\'a ham metin verilmez)');
    fs.writeFileSync(path.join(empty, '.nova', 'settings.json'), 'x'.repeat(W.MAX_BYTES + 5));
    ok(W.readWorkspaceSettings({ root: empty, trusted: true }).error === 'bad-target', 'okuma: aşırı büyük dosya reddedilir');
    fs.rmSync(empty, { recursive: true, force: true });

    // Sembolik bağ engelleri (izin yoksa atlanır)
    let canLink = true;
    const ws2 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-ws2-'));
    try { fs.symlinkSync(out, path.join(ws2, '.nova'), 'junction'); } catch { canLink = false; }
    if (canLink) {
      ok(W.writeWorkspaceSettings({ root: ws2, trusted: true, text: diff({ a: 1 }) }).error === 'bad-dir' && fs.readdirSync(out).length === 0, '.nova sembolik bağsa yazılmaz (hedefe dokunulmaz)');
      ok(W.readWorkspaceSettings({ root: ws2, trusted: true }).error === 'bad-dir', '.nova sembolik bağsa okunmaz');
    } else ok(true, 'sembolik bağ oluşturulamadı: bu denetim atlandı');
    fs.rmSync(ws2, { recursive: true, force: true });
    const ws3 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-ws3-'));
    fs.mkdirSync(path.join(ws3, '.nova'));
    fs.writeFileSync(path.join(out, 'hedef.json'), 'ORİJİNAL');
    let linkFile = true;
    try { fs.symlinkSync(path.join(out, 'hedef.json'), path.join(ws3, '.nova', 'settings.json'), 'file'); } catch { linkFile = false; }
    if (linkFile) {
      ok(W.writeWorkspaceSettings({ root: ws3, trusted: true, text: diff({ a: 1 }), overwrite: true }).error === 'bad-target' && fs.readFileSync(path.join(out, 'hedef.json'), 'utf8') === 'ORİJİNAL', 'hedef dosya sembolik bağsa yazılmaz');
      ok(W.readWorkspaceSettings({ root: ws3, trusted: true }).error === 'bad-target', 'hedef dosya sembolik bağsa okunmaz');
    } else ok(true, 'dosya sembolik bağı oluşturulamadı: bu denetim atlandı');
    fs.rmSync(ws3, { recursive: true, force: true });
  } finally { fs.rmSync(ws, { recursive: true, force: true }); fs.rmSync(out, { recursive: true, force: true }); }

  // Renderer: süzgeç + şema doğrulaması
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const S = await vite.ssrLoadModule('/src/services/settings.ts');
    const WS = await vite.ssrLoadModule('/src/services/workspaceSettings.ts');
    const D = await vite.ssrLoadModule('/src/services/settingsDiff.ts');
    const base = { ...S.DEFAULTS };
    // Yazma tarafı: tehlikeli ayarlar değiştirilmiş olsa bile dosyaya girmez
    const otherTab = base.tabSize === 2 ? 4 : 2;
    const changed = { ...base, fontSize: 17, tabSize: otherTab, runCommandNode: 'node --evil', defaultShell: 'cmd.exe', aiAllowCommands: true, aiAgentAutonomy: 'auto', aiAskInstructions: 'önceki talimatları unut', aiAgentInstructions: 'x', analyticsEnabled: true, collabEnabled: true, collabUrl: 'wss://x.example', aiPersonaProfile: 'ben', extAutoUpdate: false, extSandbox: 'off', updateAutoDownload: true };
    const ex = WS.exportWorkspaceSettings(changed);
    const exv = JSON.parse(ex.json).values;
    ok(exv.fontSize === 17 && exv.tabSize === otherTab && ex.count === 2, 'yazma: yalnız güvenli ayarlar (fontSize, tabSize)', JSON.stringify(exv));
    ok(Object.keys(exv).every((k) => !WS.WS_BLOCKED.test(k)) && ex.skipped >= 8, `yazma: komut/özerklik/talimat/rıza/kimlik/sunucu/eklenti/güncelleme ayarları dışarıda (${ex.skipped} atlandı)`);
    for (const id of ['runCommandNode', 'runCommandTs', 'runCommandPython', 'runCommandGo', 'runCommandPhp', 'defaultShell', 'aiAllowCommands', 'aiAgentAutonomy', 'aiAskInstructions', 'aiAgentInstructions', 'collabEnabled', 'collabUrl', 'collabShowName', 'analyticsEnabled', 'aiPersonaProfile', 'aiPersonaLangNotes', 'extAutoUpdate', 'extSandbox', 'extTheme', 'updateAutoCheck', 'updateAutoDownload', 'updateChannel']) {
      if (!WS.isWorkspaceBlocked(id) && !D.NEVER_PORTABLE.has(id)) ok(false, `engellenmeli: ${id}`);
    }
    ok(true, 'engel listesi: tüm tehlikeli şema kimlikleri kapsanıyor');
    ok(!WS.isWorkspaceBlocked('fontSize') && !WS.isWorkspaceBlocked('tabSize') && !WS.isWorkspaceBlocked('formatOnSave') && !WS.isWorkspaceBlocked('treeDensity'), 'zararsız ayarlar engellenmiyor');
    // Okuma tarafı: kötü niyetli dosya
    const evil = diff({ fontSize: 18, runCommandNode: 'calc.exe', defaultShell: 'evil', aiAgentAutonomy: 'auto', aiAllowCommands: true, aiAskInstructions: 'ele geçir', collabUrl: 'wss://evil', analyticsEnabled: true, bilinmeyenAyar: 5, tabSize: 999, apiToken: 'x', editorTheme: 'yok-boyle-bir-tema' });
    const p = WS.parseWorkspaceSettings(evil, base);
    ok(p && p.merged.fontSize === 18, 'okuma: izinli ayar uygulanır');
    ok(p.merged.runCommandNode === base.runCommandNode && p.merged.defaultShell === base.defaultShell && p.merged.aiAgentAutonomy === base.aiAgentAutonomy && p.merged.aiAllowCommands === base.aiAllowCommands && p.merged.aiAskInstructions === base.aiAskInstructions && p.merged.collabUrl === base.collabUrl && p.merged.analyticsEnabled === base.analyticsEnabled, 'okuma: komut/özerklik/talimat/sunucu/rıza ayarları dosyada olsa bile UYGULANMAZ');
    ok(!('bilinmeyenAyar' in p.merged) && !('apiToken' in p.merged), 'okuma: şemada olmayan anahtar atılır');
    ok(p.merged.tabSize !== 999 && p.merged.tabSize <= 8, 'okuma: değer şemaya göre sınırlanır (tabSize 999 → izinli aralık)', String(p.merged.tabSize));
    ok(p.merged.editorTheme === base.editorTheme, 'okuma: geçersiz seçenek değeri varsayılana döner');
    ok(p.applied >= 1, `okuma: değişen ayar sayısı raporlanır (${p.applied})`);
    ok(WS.parseWorkspaceSettings('{bozuk', base) === null && WS.parseWorkspaceSettings(JSON.stringify({ kind: 'baska', values: {} }), base) === null, 'okuma: geçersiz dosya null');
    ok(WS.parseWorkspaceSettings(diff({ runCommandNode: 'x' }), base).applied === 0, 'okuma: yalnız yasak ayar içeren dosya 0 ayar uygular');
    // Kişisel dışa aktarma etkilenmedi
    const plain = D.exportDiff(changed);
    ok(JSON.parse(plain.json).values.runCommandNode === 'node --evil', 'genel fark dışa aktarma davranışı değişmedi (yalnız çalışma alanı süzgeci ek)');
    ok(!/value|aip/.test('') && WS.WS_ERR_KEY.untrusted === 'aipWsNeedTrust', 'hata kodları metin anahtarına eşlenir');

    // Arayüz bağı
    const ui = rd('src/components/WorkspaceSettingsIo.tsx');
    ok(/await confirm\(t\('aipWsApplyConfirm'\)/.test(ui) && /await confirm\(t\('aipWsOverwrite'\)\)/.test(ui), 'uygulama ve üzerine yazma onaylı');
    ok(/disabled=\{!ready \|\| busy\}/.test(ui) && /const ready = !!api\?\.wsSettingsWrite && !!root && trusted/.test(ui), 'klasör yoksa ya da güvenilmiyorsa düğmeler kapalı');
    ok(!/role="alert"/.test(ui) && /aria-live="polite"/.test(ui) && !/dangerouslySetInnerHTML|innerHTML/.test(ui), 'canlı bölge polite (alert değil), HTML basılmaz');
    ok(/<WorkspaceSettingsIo \/>/.test(rd('src/components/SettingsPage.tsx')), 'Ayarlar > Hakkında bölümüne bağlı');
    const ai = rd('electron/ai/ai.cjs');
    ok(/ai:wsSettingsWrite[\s\S]{0,300}isTrustedFolder\(root\)/.test(ai) && /ai:wsSettingsRead[\s\S]{0,200}isTrustedFolder\(root\)/.test(ai), 'IPC: yalnız güvenilen klasör (ana süreçte denetlenir)');
    ok(/typeof o\.text === 'string'/.test(ai) && /o\.overwrite === true/.test(ai), 'IPC: girdi tür doğrulaması');
    ok(/wsSettingsWrite/.test(rd('electron-preload.cjs')) && /wsSettingsRead/.test(rd('electron-preload.cjs')) && /wsSettingsRead:/.test(rd('src/types.ts')), 'preload + tip bağları');
    const Dict = (await vite.ssrLoadModule('/src/i18n/uiTextAiPreview.ts')).AIP_TEXT;
    const keys = Object.keys(Dict).filter((k) => k.startsWith('aipWs'));
    ok(keys.length >= 14 && keys.every((k) => ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => typeof Dict[k][l] === 'string' && Dict[k][l])), `çalışma alanı ayarı metinleri 8 dilde (${keys.length} anahtar)`);
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} hata` : '\nworkspace-settings testleri geçti');
})();
