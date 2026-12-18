// Çoklu ajan panosu testleri: durum makinesi, çakışma tespiti, gizlilik sınırları, entegrasyon, 8 dil.
// Çalıştırma: node scripts/tests/agent-board.test.cjs
const fs = require('fs');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const { createBoard, MAX_LABEL, MAX_FILES } = require(path.join(ROOT, 'electron', 'ai', 'run-board.cjs'));

let t = 1000;
const b = createBoard({ now: () => ++t, keepFinished: 3 });
const R = process.platform === 'win32' ? 'C:\\proje' : '/proje';
const f = (...p) => path.join(R, ...p);

// 1) Yaşam döngüsü
b.start('a', { label: 'Testleri onar', root: R });
b.start('b', { label: 'Arayüzü düzelt', root: R });
let s = b.snapshot();
ok(s.length === 2 && s[0].runId === 'b' && s[0].status === 'running', 'iki çalıştırma, yeni önce');
ok(b.active() === 2, 'etkin sayısı 2');
b.setStatus('a', 'approval');
ok(b.snapshot().find((x) => x.runId === 'a').status === 'approval', 'onay bekleme durumu');
b.step('a', 3); b.step('a', 2);
ok(b.snapshot().find((x) => x.runId === 'a').step === 3, 'adım geriye gitmez');
ok(b.setStatus('a', 'bilinmeyen') === false, 'bilinmeyen durum reddedilir');

// 2) Çakışma
b.touch('a', f('src', 'App.tsx')); b.touch('b', f('src', 'style.css'));
ok(b.snapshot().every((x) => x.conflicts.length === 0), 'farklı dosyalar: çakışma yok');
b.touch('b', f('src', 'App.tsx'));
s = b.snapshot();
ok(s.find((x) => x.runId === 'a').conflicts.join() === 'src/App.tsx' && s.find((x) => x.runId === 'b').conflicts.join() === 'src/App.tsx', 'aynı dosya iki çalışanda: iki tarafta da çakışma (göreli yol)');
ok(s.find((x) => x.runId === 'a').files.every((p) => !/[\\]/.test(p) && !p.startsWith('C:')), 'yollar göreli ve / ayraçlı (mutlak yol sızmaz)');
b.setStatus('a', 'done');
b.setStatus('b', 'done');
ok(b.snapshot().every((x) => x.conflicts.length === 0), 'ikisi de bitince çakışma uyarısı kalkar');
ok(b.setStatus('a', 'running') === false, 'biten kayıt geri açılmaz');

// 2b) Yazma kilidi
const lk = createBoard({ now: () => ++t });
lk.start('x', { label: 'Ajan X', root: R }); lk.start('y', { label: 'Ajan Y', root: R });
lk.touch('x', f('src', 'a.ts'));
ok(lk.holder('y', f('src', 'a.ts')) === 'Ajan X', 'kilit: dosyayı değiştiren çalışan ajan sahibi sayılır');
ok(lk.holder('x', f('src', 'a.ts')) === null, 'kilit: sahibi kendini engellemez');
ok(lk.holder('y', f('src', 'b.ts')) === null, 'kilit: dokunulmamış dosya serbest');
lk.setStatus('x', 'done');
ok(lk.holder('y', f('src', 'a.ts')) === null, 'kilit: sahip bitince kalkar');
const aiSrc = fs.readFileSync(path.join(ROOT, 'electron', 'ai', 'ai.cjs'), 'utf8');
ok(/board\.holder\(runId/.test(aiSrc) && /fileLocked/.test(aiSrc) && aiSrc.indexOf('board.holder(runId') < aiSrc.indexOf('await runTool(u.name'), 'ai.cjs: kilit denetimi araç çalışmadan ÖNCE');
const lockMsg = aiSrc.match(/^\s*fileLocked: (.*)$/m);
ok(lockMsg && ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp('\\b' + l + ': \'').test(lockMsg[1])), 'kilit mesajı 8 dilde');

// 3) Gizlilik ve sınırlar
b.start('c', { label: 'x'.repeat(500) + '\u0007\n', root: R });
ok(b.snapshot().find((x) => x.runId === 'c').label.length <= MAX_LABEL && !/[\u0000-\u001f]/.test(b.snapshot().find((x) => x.runId === 'c').label), 'etiket kısaltılır, denetim karakterleri temizlenir');
const dump = JSON.stringify(b.snapshot());
ok(!/prompt|content|messages|token|key/i.test(Object.keys(b.snapshot()[0]).join(',')), 'anlık görüntüde istem/içerik alanı yok');
b.touch('c', path.join(path.parse(R).root, 'baska', 'gizli.txt'));
ok(b.snapshot().find((x) => x.runId === 'c').files.join() === 'gizli.txt', 'klasör dışı dosya yalnız adıyla gösterilir (tam yol yok)');
for (let i = 0; i < MAX_FILES + 50; i++) b.touch('c', f('d', 'f' + i));
ok(b.snapshot().find((x) => x.runId === 'c').files.length <= MAX_FILES, 'dosya listesi sınırlı');
b.start('d', { label: 'd', root: R }); b.setStatus('d', 'error', { error: 'e'.repeat(900) });
ok(b.snapshot().find((x) => x.runId === 'd').error.length <= 200, 'hata metni kısaltılır');
for (const id of ['e1', 'e2', 'e3', 'e4', 'e5']) { b.start(id, { root: R }); b.setStatus(id, 'done'); }
ok(b.snapshot().filter((x) => x.endedAt).length <= 3, 'biten kayıtlar en çok keepFinished kadar tutulur');
b.clearFinished();
ok(b.snapshot().every((x) => !x.endedAt), 'clearFinished biteni siler, çalışanı korur');
ok(b.snapshot().some((x) => x.runId === 'c'), 'çalışan kayıt korunur');

// 4) Entegrasyon (statik)
const ai = fs.readFileSync(path.join(ROOT, 'electron', 'ai', 'ai.cjs'), 'utf8');
ok(/require\('\.\/run-board\.cjs'\)/.test(ai) && /board\.start\(/.test(ai) && /board\.setStatus\(runId, 'done'/.test(ai) && /ai:runs/.test(ai), 'ai.cjs panoya başlangıç/bitiş bildirir ve ai:runs yayınlar');
ok(/board\.touch\(runId/.test(ai), 'ai.cjs değişen dosyaları panoya bildirir');
const pre = fs.readFileSync(path.join(ROOT, 'electron-preload.cjs'), 'utf8');
ok(/'ai:runs'/.test(pre), 'preload ai:runs köprüsü var');
const i18n = fs.readFileSync(path.join(ROOT, 'src', 'i18n', 'uiTextAgentBoard.ts'), 'utf8');
const keys = [...i18n.matchAll(/^  '(\w+)': \{\n    (.+),\n  \},/gm)];
const miss = keys.filter((x) => !['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp('\\b' + l + ': "').test(x[2]))).map((x) => x[1]);
ok(keys.length >= 9 && miss.length === 0, 'metinler 8 dilde (' + keys.length + ')', miss.join(','));
console.log(fails ? `\n${fails} test başarısız` : '\nTüm pano testleri geçti');
