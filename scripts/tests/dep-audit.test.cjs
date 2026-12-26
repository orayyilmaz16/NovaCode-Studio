// Bağımlılık taraması yorumu (G52): src/services/depAudit.ts (ayrıştırma, bağlam, ajan istemi), IPC onay koşulu, arayüz, 8 dil. Çalıştırma: node scripts/tests/dep-audit.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    globalThis.window = { setTimeout, clearTimeout };
    const D = await vite.ssrLoadModule('/src/services/depAudit.ts');
    const raw = JSON.stringify({ vulnerabilities: {
      lodash: { name: 'lodash', severity: 'high', isDirect: true, via: [{ title: 'Prototype Pollution\nin lodash', url: 'x' }], fixAvailable: { name: 'lodash', version: '4.17.21', isSemVerMajor: false } },
      minimist: { name: 'minimist', severity: 'critical', isDirect: false, via: [{ title: 'Pollution' }], fixAvailable: { name: 'parent', version: '9.0.0', isSemVerMajor: true } },
      glob: { name: 'glob', severity: 'low', isDirect: false, via: ['minimist'], fixAvailable: false },
      bad: 5, 'evil\nname': { severity: '<script>', via: 'x', fixAvailable: true },
    }, metadata: { vulnerabilities: { critical: 1, high: 1, moderate: 0, low: 1, info: 0, total: 3 } } });
    const pip = D.parseAudit(JSON.stringify({ dependencies: [{ name: 'flask', version: '0.5', vulns: [{ id: 'PYSEC-1', fix_versions: ['2.2.5', '3.0'], description: 'Sunucu\nhatası' }] }, { name: 'temiz', version: '1', vulns: [] }, 5, { name: 'x', version: '1', vulns: [{ id: 'CVE-9', fix_versions: [] }] }] }));
    ok(pip && pip.total === 2 && pip.items[0].name === 'flask' && pip.items[0].fixTo === '2.2.5' && pip.items[0].fix === 'minor' && !/\n/.test(pip.items[0].title) && pip.items[1].fix === 'none' && pip.counts.info === 2, 'pip-audit çıktısı özetlenir (temiz paket atlanır, satır sonu temizlenir)');
    ok(D.parseAudit(JSON.stringify({ dependencies: [] })).total === 0, 'pip-audit boş → 0 bulgu');
    const s = D.parseAudit(raw);
    ok(s && s.items[0].name === 'minimist' && s.items[1].name === 'lodash', 'ağırlığa (critical > high) göre sıralanır', JSON.stringify(s && s.items.map((i) => i.name)));
    ok(s.items.find((i) => i.name === 'lodash').fix === 'minor' && s.items.find((i) => i.name === 'minimist').fix === 'major' && s.items.find((i) => i.name === 'glob').fix === 'none', 'düzeltme türü: minor / major / yok');
    ok(s.items.find((i) => i.name === 'lodash').title === 'Prototype Pollution in lodash' && s.items.find((i) => i.name === 'glob').title === 'minimist', 'başlık temizlenir (satır sonu yok); via dizgisi başlık olur');
    const ev = s.items.find((i) => i.name.startsWith('evil'));
    ok(ev && !/[\n\r]/.test(ev.name) && ev.severity === 'info', 'bilinmeyen önem "info", ad satır sonundan arındırılır');
    ok(s.counts.critical === 1 && s.counts.high === 1 && D.parseAudit('yarım') === null && D.parseAudit('{"a":1}') === null && D.parseAudit('[]') === null, 'sayılar; biçimsiz girdi null');
    const many = JSON.stringify({ vulnerabilities: Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`p${i}`, { severity: 'low', via: [], fixAvailable: false }])) });
    ok(D.parseAudit(many).items.length === 25 && D.parseAudit(many).total === 60, 'en çok 25 paket listelenir');
    const ctx = D.auditContext(s);
    ok(/Vulnerabilities: critical=1, high=1/.test(ctx) && /- minimist \[critical, transitive\]/.test(ctx) && ctx.length <= 5000, 'model bağlamı: yalnız özet');
    const pr = D.upgradePrompt('1. lodash güncelle', s);
    ok(/--force/.test(pr) && /tek tek/.test(pr) && /lodash@4\.17\.21 \(minor\)/.test(pr) && /minimist/.test(pr) && /sor/.test(pr), 'ajan istemi: tek tek, test, --force yok, major için sor');
    globalThis.window.electronAPI = { ai: { explain: async () => ({ success: true, text: '1. adım' }) } };
    ok((await D.adviseAudit(s)).ok === true && (await D.adviseAudit({ total: 0, counts: {}, items: [] })).error === 'clean', 'öneri alınır; temiz taramada model çağrılmaz');
  } finally { await vite.close(); }
  const ai = rd('electron/ai/ai.cjs');
  ok(/ai:auditRun', \(_e, req\)[\s\S]{0,300}o\.confirmed !== true/.test(ai) && /package-lock\.json/.test(ai) && /exec\('npm audit --json'/.test(ai), 'IPC: onay şart, kilit dosyası şart, sabit komut (argüman yok)');
  const pn = rd('src/components/DepAuditPanel.tsx');
  ok(/confirm\(t\('daConfirm'\)\)/.test(pn) && /askAssistant\(upgradePrompt/.test(pn) && /<DepAuditPanel \/>/.test(rd('src/components/SettingsPage.tsx')), 'arayüz: ağ bildirimi onayı; ajana yalnız tıklayınca; Ayarlar içinde');
  const pm = require(path.join(root, 'electron/ai/ai-prompts.cjs'));
  ok(Object.prototype.hasOwnProperty.call(pm.CODE_ASK, 'dep-audit') && /never invent versions/.test(pm.buildExplainPrompt('dep-audit', 'tr')), "'dep-audit' istemi: sürüm uydurma yasağı");
  const txt = rd('src/i18n/uiTextAiPreview.ts');
  ok(['daTitle', 'daDesc', 'daRun', 'daBusy', 'daConfirm', 'daClean', 'daNoLock', 'daFailed', 'daNoRoot', 'daCounts', 'daHandOff', 'daNoAdvice'].every((k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\ndep-audit testleri geçti');
})();
