// Ayarlar: yalnız FARKI dışa aktar / uygula (src/services/settingsDiff.ts + SettingsContext + SettingsPage bağları). Gizli/kimlik/rıza ayarı yazılmaz.
// Çalıştırma: node scripts/tests/settings-diff.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const D = await vite.ssrLoadModule('/src/services/settingsDiff.ts');
    const S = await vite.ssrLoadModule('/src/services/settings.ts');
    const base = { ...S.DEFAULTS };
    let r = D.exportDiff(base);
    ok(r.count === 0 && r.skipped === 0 && JSON.parse(r.json).values && Object.keys(JSON.parse(r.json).values).length === 0, 'değişiklik yoksa boş fark');
    const mine = { ...base, fontSize: base.fontSize === 20 ? 21 : 20, accent: base.accent === 'green' ? 'teal' : 'green' };
    r = D.exportDiff(mine);
    const out = JSON.parse(r.json);
    ok(out.app === 'novacode-studio' && out.kind === 'settings-diff' && out.version === 1 && r.count === 2 && Object.keys(out.values).sort().join() === 'accent,fontSize', 'yalnız varsayılandan farklı ayarlar yazılır');
    // Gizlilik
    const secret = 'sk' + '-' + 'A1b2C3d4E5f6G7h8I9j0K1l2';
    const risky = { ...base, analyticsEnabled: true, collabEnabled: true, collabShowName: !base.collabShowName, collabUrl: 'wss://ozel.sunucu.example', aiPersonaProfile: 'Ben Ayşe, İstanbul', aiAskInstructions: 'api_' + 'key = ' + secret, aiAgentInstructions: 'Kısa yaz.' };
    r = D.exportDiff(risky);
    const rv = JSON.parse(r.json).values;
    ok(!('analyticsEnabled' in rv) && !('collabEnabled' in rv) && !('collabShowName' in rv) && !('collabUrl' in rv) && !('aiPersonaProfile' in rv), 'rıza, ortak düzenleme (adres/durum/ad) ve kişisel profil ayarları yazılmaz');
    ok(!('aiAskInstructions' in rv) && rv.aiAgentInstructions === 'Kısa yaz.' && !r.json.includes(secret), 'gizli değere benzeyen metin ayarı yazılmaz, sıradan metin yazılır');
    ok(r.skipped === 6 && r.count === 1, 'atlananlar sayılır', JSON.stringify({ c: r.count, s: r.skipped }));
    ok(!/(token|secret|passw|apikey|api_key|credential)/i.test(Object.keys(rv).join(',')), 'anahtar/token adlı ayar kimliği yazılmaz');
    ok(D.portable({ id: 'collabToken', type: 'text' }, 'x') === false && D.portable({ id: 'githubAuth', type: 'toggle' }, true) === false && D.portable({ id: 'fontSize', type: 'slider' }, 14) === true, 'portable: anahtar/auth adı yazılmaz');
    ok([...D.NEVER_PORTABLE].every((id) => S.SCHEMA.some((d) => d.id === id)), 'yasak listedeki her kimlik şemada var (yazım hatası yok)');
    // Uygulama
    ok(D.isDiffFile(r.json) && !D.isDiffFile(JSON.stringify({ v: 1, values: base })) && !D.isDiffFile('bozuk') && !D.isDiffFile(''), 'isDiffFile: yalnız fark dosyası');
    const cur = { ...base, fontSize: 17, accent: 'teal', analyticsEnabled: true };
    const file = JSON.stringify({ kind: 'settings-diff', values: { fontSize: 11, accent: 'green', analyticsEnabled: false, collabUrl: 'wss://x.example', bilinmeyen: 1, tabSize: 'sekiz' } });
    const merged = D.applyDiff(file, cur);
    ok(merged.fontSize === 11 && merged.accent === 'green', 'fark mevcut ayarların üzerine uygulanır');
    ok(merged.analyticsEnabled === true && merged.collabUrl === base.collabUrl, 'rıza ve kimlik ayarları dosyadan değişmez (KVKK)');
    ok(!('bilinmeyen' in merged) && merged.tabSize === cur.tabSize, 'bilinmeyen kimlik atılır, geçersiz değer atlanır');
    ok(merged.cursorBlinking === cur.cursorBlinking && Object.keys(merged).length === Object.keys(cur).length, 'dosyada olmayan ayarlara dokunulmaz');
    ok(D.applyDiff(JSON.stringify({ kind: 'settings-diff', values: { fontSize: 9999 } }), cur).fontSize === Math.max(...[S.getDef('fontSize').max]), 'değerler şemaya göre sınırlanır');
    const evil = D.applyDiff(JSON.stringify({ kind: 'settings-diff', values: { aiAskInstructions: 'pass' + 'word=' + 'hunter2hunter2' } }), cur);
    ok(evil.aiAskInstructions === cur.aiAskInstructions, 'gizli değer taşıyan metin ayarı içe aktarılmaz');
    ok(D.applyDiff('bozuk', cur) === null && D.applyDiff(JSON.stringify({ kind: 'settings-diff' }), cur) === null && D.applyDiff(JSON.stringify({ kind: 'settings-diff', values: [1] }), cur) === null && D.applyDiff(JSON.stringify({ kind: 'x', values: {} }), cur) === null, 'bozuk/eksik/yanlış tür dosya null');
    ok(D.applyDiff(JSON.stringify({ kind: 'settings-diff', values: JSON.parse('{"__proto__":{"fontSize":1},"constructor":2}') }), cur).fontSize === cur.fontSize && ({}).fontSize === undefined, 'prototip kirletme denemesi etkisiz');
    // Gidiş dönüş
    const round = D.applyDiff(D.exportDiff({ ...base, fontSize: 19, accent: 'teal' }).json, { ...base });
    ok(round.fontSize === 19 && round.accent === 'teal', 'dışa aktar → uygula gidiş dönüşü');

    const ctx = rd('src/services/SettingsContext.tsx');
    ok(/isDiffFile\(text\)/.test(ctx) && /applyDiff\(text, valuesRef\.current\)/.test(ctx), 'içe aktarma: fark dosyası mevcut ayarlarla birleştirilir');
    const page = rd('src/components/SettingsPage.tsx');
    ok(/exportDiff\(settingsRef\(\)\)/.test(page) && /setDiffExport/.test(page) && /setDiffNone/.test(page), 'Hakkında sayfasında "yalnız değişenleri dışa aktar" düğmesi');
    ok(!/fetch\(|XMLHttpRequest|electronAPI/.test(rd('src/services/settingsDiff.ts')), 'KVKK: fark dosyası ağa gitmez');
    const dict = rd('src/i18n/uiTextAiChat.ts');
    ok(['setDiffExport', 'setDiffTip', 'setDiffNone', 'setDiffDone', 'setDiffSkipped'].every((k) => new RegExp(`\\b${k}: \\{`).test(dict)), 'metinler 8 dilli sözlükte');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} hata` : '\nsettings-diff testleri geçti');
})();
