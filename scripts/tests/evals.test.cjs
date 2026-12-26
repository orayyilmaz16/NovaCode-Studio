// Ajan değerlendirme koşucusu (G76): electron/ai/evals.cjs (gerçek geçici klasör), IPC güvenliği, arayüz, 8 dil. Çalıştırma: node scripts/tests/evals.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const E = require(path.join(root, 'electron/ai/evals.cjs'));
const { resolveInRoot, isSafeCommand } = require(path.join(root, 'electron/ai/ai-tools.cjs'));
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-eval-'));
  try {
    const w = (rel, txt) => { const p = path.join(dir, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, typeof txt === 'string' ? txt : JSON.stringify(txt)); };
    w('.nova/evals/a.json', { name: 'readme-ekle', prompt: 'README.md oluştur ve "Kurulum" başlığı ekle', checks: [{ type: 'fileExists', path: 'README.md' }, { type: 'fileContains', path: 'README.md', text: 'Kurulum' }, { type: 'fileNotContains', path: 'README.md', text: 'TODO' }, { type: 'command', command: 'npm test' }] });
    w('.nova/evals/b.json', { prompt: 'x', checks: [{ type: 'fileExists', path: '../dis.txt' }, { type: 'command', command: 'rm -rf /' }, { type: 'fileContains', path: 'yok.md', text: 'a' }] });
    w('.nova/evals/bozuk.json', '{ yarım');
    w('.nova/evals/eksik.json', { name: 'e', prompt: 'p', checks: [{ type: 'fileContains', path: 'a' }] });
    w('.nova/evals/tur.json', { name: 't', prompt: 'p', checks: [{ type: 'rm', path: 'a' }] });
    w('.nova/evals/buyuk.json', 'x'.repeat(E.MAX_FILES * 1000));
    w('.nova/evals/aynı.json', { name: 'readme-ekle', prompt: 'kopya', checks: [{ type: 'fileExists', path: 'a' }] });
    const l = E.load(dir);
    ok(l.evals.map((e) => e.name).join() === 'readme-ekle,b', 'geçerli tanımlar yüklenir (ad yoksa dosya adı)', l.evals.map((e) => e.name).join());
    ok(l.errors.length === 5, 'bozuk/eksik/bilinmeyen tür/büyük/yinelenen ad geçersiz sayılır', l.errors.join());
    ok(E.load('').evals.length === 0 && E.load(path.join(dir, 'yok')).evals.length === 0, 'kök ya da dizin yoksa boş');
    const ev = l.evals[0];
    const deps = { resolve: resolveInRoot, isSafe: isSafeCommand, exec: async (cmd) => ({ code: cmd === 'npm test' ? 0 : 1 }) };
    let r = await E.check(dir, ev, deps, false);
    ok(r[0].status === 'fail' && r[1].status === 'fail' && r[2].status === 'fail' && r[3].status === 'skipped', 'dosya yokken kaldı; komut onaysız atlandı', JSON.stringify(r.map((x) => x.status)));
    w('README.md', '# Proje\n\n## Kurulum\nnpm i');
    r = await E.check(dir, ev, deps, true);
    ok(r.map((x) => x.status).join() === 'pass,pass,pass,pass', 'dosya + içerik + yasak metin yok + komut (onaylı) geçti', JSON.stringify(r));
    w('README.md', '# Proje\nKurulum\nTODO');
    r = await E.check(dir, ev, deps, true);
    ok(r[2].status === 'fail' && r[2].detail === 'text-present', 'yasak metin varsa kaldı');
    const b = await E.check(dir, l.evals[1], deps, true);
    ok(b[0].status === 'fail' && /dışında/.test(b[0].detail), 'kök dışı yol kontrolü reddedilir (resolveInRoot)', JSON.stringify(b[0]));
    ok(b[1].status === 'fail' && b[1].detail === 'not-allowed', 'güvenli listede olmayan komut çalıştırılmaz');
    ok(b[2].detail === 'missing', 'olmayan dosyada içerik kontrolü kaldı');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  const ai = rd('electron/ai/ai.cjs');
  ok(/ai:evalCheck', async \(_e, req\)[\s\S]{0,200}typeof o\.name !== 'string'/.test(ai) && /o\.confirmedCommands === true/.test(ai) && /evalMod\.load\(root\)\.evals\.find\(\(x\) => x\.name === o\.name\)/.test(ai), 'IPC: ad doğrulanır, tanım diskten yeniden okunur (renderer içerik/yol veremez), komutlar onay bayrağıyla');
  const pn = rd('src/components/EvalPanel.tsx');
  ok(/confirm\(t\('evConfirmCmd'\)/.test(pn) && /askAssistant\(ev\.prompt, 'agent'\)/.test(pn) && /<EvalPanel \/>/.test(rd('src/components/SettingsPage.tsx')), 'arayüz: komutlar onay penceresinde listelenir; istem sohbete gider; Ayarlar içinde');
  const txt = rd('src/i18n/uiTextAiPreview.ts');
  const keys = ['evTitle', 'evDesc', 'evSend', 'evVerify', 'evPass', 'evFail', 'evSkipped', 'evSummary', 'evConfirmCmd', 'evNone', 'evNoRoot', 'evInvalid', 'evRefresh'];
  ok(keys.every((k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const bb = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(bb)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nevals testleri geçti');
})();
