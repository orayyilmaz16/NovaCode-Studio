// Ajan kontrol noktaları (G2): önce/sonra kaydı, kullanıcı değişikliği tespiti, seçmeli geri yükleme, yeni dosyayı silme, sınırlar, IPC. Çalıştırma: node scripts/tests/checkpoints.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const C = require(path.join(root, 'electron/ai/checkpoints.cjs'));
const { resolveInRoot } = require(path.join(root, 'electron/ai/ai-tools.cjs'));
(async () => {
  const tmp = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-cp-')));
  const f = (n) => path.join(tmp, n);
  fs.writeFileSync(f('a.txt'), 'A0\n'); fs.writeFileSync(f('b.txt'), 'B0\n'); fs.writeFileSync(f('.env'), 'S=1');
  const snaps = [];
  const deps = { resolve: resolveInRoot, snap: async (p) => { snaps.push(path.basename(p)); } };
  // adım 1: a.txt değişir, yeni.txt oluşur; adım 2: a.txt tekrar, b.txt değişir
  C.record('r1', tmp, 1, f('a.txt')); fs.writeFileSync(f('a.txt'), 'A1\n');
  C.record('r1', tmp, 1, f('yeni.txt')); fs.writeFileSync(f('yeni.txt'), 'Y1\n'); C.seal('r1', 1);
  C.record('r1', tmp, 2, f('a.txt')); fs.writeFileSync(f('a.txt'), 'A2\n');
  C.record('r1', tmp, 2, f('b.txt')); fs.writeFileSync(f('b.txt'), 'B2\n'); C.seal('r1', 2);
  const ls = C.list('r1');
  ok(ls.length === 2 && ls[0].files.join() === 'a.txt,yeni.txt' && ls[1].files.join() === 'a.txt,b.txt', 'adımlar ve dosyalar listelenir (göreli yol)');
  ok(C.record('r1', tmp, 2, f('b.txt')) === true && C.plan('r1', 2).find((x) => x.rel === 'b.txt').before === 'B0\n', 'aynı adımda ikinci kayıt ilkini ezmez');
  const p2 = C.plan('r1', 2);
  ok(p2.length === 2 && p2.every((x) => x.action === 'restore' && !x.userChanged), 'adım 2 planı: a.txt ve b.txt geri yüklenir, kullanıcı değişikliği yok');
  const p1 = C.plan('r1', 1);
  ok(p1.find((x) => x.rel === 'yeni.txt').action === 'delete' && p1.find((x) => x.rel === 'a.txt').before === 'A0\n', 'adım 1 planı: yeni dosya silinir, a.txt en eski içeriğe döner');
  // kullanıcı sonradan b.txt'yi değiştirdi
  fs.writeFileSync(f('b.txt'), 'B-kullanici\n');
  const p3 = C.plan('r1', 2);
  ok(p3.find((x) => x.rel === 'b.txt').userChanged === true && p3.find((x) => x.rel === 'a.txt').userChanged === false, 'ajandan sonra kullanıcının değiştirdiği dosya işaretlenir');
  // yalnız a.txt seçilir: b.txt dokunulmaz
  const r = await C.apply('r1', 2, ['a.txt'], deps);
  ok(r.restored.join() === 'a.txt' && fs.readFileSync(f('a.txt'), 'utf8') === 'A1\n' && fs.readFileSync(f('b.txt'), 'utf8') === 'B-kullanici\n', 'yalnız seçilen dosya geri yüklenir; seçilmeyen kullanıcı değişikliği korunur');
  ok(snaps.join() === 'a.txt', 'geri yüklemeden önce şimdiki içerik yerel geçmişe alınır');
  ok(C.plan('r1', 2).length === 1 && C.plan('r1', 2)[0].rel === 'b.txt', 'geri yüklenen dosyanın kaydı düşer, kalan korunur');
  // adım 1'e dön: a.txt A0, yeni.txt silinir
  const r2 = await C.apply('r1', 1, ['a.txt', 'yeni.txt', 'olmayan.txt', 5], deps);
  ok(r2.restored.sort().join() === 'a.txt,yeni.txt' && fs.readFileSync(f('a.txt'), 'utf8') === 'A0\n' && !fs.existsSync(f('yeni.txt')), 'adım 1: eski içerik döner, ajanın oluşturduğu dosya silinir; bilinmeyen ad yok sayılır');
  // gizli dosya ve kök dışı: kayıt olsa bile resolveInRoot reddeder
  C.record('r2', tmp, 1, f('.env')); fs.writeFileSync(f('.env'), 'S=2'); C.seal('r2', 1);
  const r3 = await C.apply('r2', 1, ['.env'], deps);
  ok(r3.restored.length === 0 && r3.failed[0].reason === 'error' && fs.readFileSync(f('.env'), 'utf8') === 'S=2', 'gizli dosya geri yükleme yolundan da geçemez (resolveInRoot)');
  // sınırlar
  fs.writeFileSync(f('buyuk.bin'), Buffer.alloc(C.MAX_FILE + 10, 1));
  C.record('r3', tmp, 1, f('buyuk.bin')); C.seal('r3', 1);
  const pb = C.plan('r3', 1);
  ok(pb[0].skipped === true && (await C.apply('r3', 1, ['buyuk.bin'], deps)).failed[0].reason === 'skipped', '1 MB üstü/ikili dosya geri yüklenemez olarak işaretlenir, dokunulmaz');
  fs.writeFileSync(f('ikili.dat'), Buffer.from([1, 0, 2]));
  C.record('r3', tmp, 2, f('ikili.dat')); ok(C.plan('r3', 2)[0].skipped === true, 'NUL içeren dosya atlanır');
  ok(C.record(5, tmp, 1, f('a.txt')) === false && C.record('x', '', 1, f('a.txt')) === false && C.record('x', tmp, 'z', f('a.txt')) === false && C.plan('yok', 1).length === 0 && C.list('yok').length === 0, 'geçersiz argümanlarda sessizce reddedilir');
  for (let i = 0; i < 25; i++) C.record('run' + i, tmp, 1, f('a.txt'));
  ok(C._store.size <= 20, 'en çok 20 run tutulur');
  const ai = fs.readFileSync(path.join(root, 'electron/ai/ai.cjs'), 'utf8');
  ok(/ai:cpApply[\s\S]{0,200}o\.confirmed !== true[\s\S]{0,400}Number\.isInteger\(o\.turn\)[\s\S]{0,200}o\.files\.length > 200/.test(ai) && /checkpoints\.record\(runId, root, run\.cpN, file\)/.test(ai) && /checkpoints\.seal\(runId, run\.cpN\)/.test(ai), 'IPC: onay + tür doğrulaması; yazmadan önce kayıt, sonra mühür');
  const txt = fs.readFileSync(path.join(root, 'src/i18n/uiTextAiPreview.ts'), 'utf8');
  ok(['cpShow', 'cpStep', 'cpBack', 'cpHelp', 'cpUserChanged', 'cpSame', 'cpSkipped', 'cpDelete', 'cpDiff', 'cpApply', 'cpConfirm', 'cpDone', 'cpFailed', 'cpNone'].every((k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); }), 'metinler 8 dilde');
  const bar = fs.readFileSync(path.join(root, 'src/components/CheckpointBar.tsx'), 'utf8');
  ok(/!i\.userChanged && !i\.skipped && !i\.same/.test(bar) && /confirm\(t\('cpConfirm'\)\)/.test(bar) && /confirmed: true/.test(bar) && /<CheckpointBar runId=\{m\.runId\} \/>/.test(fs.readFileSync(path.join(root, 'src/components/AIAssistant.tsx'), 'utf8')), 'arayüz: kullanıcı değişikliği varsayılan seçilmez; onay şart; sohbete bağlı');
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test başarısız` : '\ncheckpoints testleri geçti');
})();
