// G50 Python: salt okunur denetim (stdlib sarmalayıcı, gerçek python süreci). Python yoksa gerçek kısım atlanır. Çalıştırma: node scripts/tests/py-inspect.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const PI = require(path.join(root, 'electron/dev/py-inspect.cjs'));
const tools = fs.readFileSync(path.join(root, 'electron/ai/ai-tools.cjs'), 'utf8');
const ai = fs.readFileSync(path.join(root, 'electron/ai/ai.cjs'), 'utf8');
(async () => {
  ok(/\.py\$\/i\.test\(String\(o && o\.file\)\) \? require\('\.\.\/dev\/py-inspect\.cjs'\)\.inspect\(o\)/.test(ai) && /Node\/JS ve Python \.py/.test(tools), '.py dosyaları Python denetçisine yönlenir; araç açıklaması günceldir');
  ok(!/debugpy|pip install/.test(fs.readFileSync(path.join(root, 'electron/dev/py-inspect.cjs'), 'utf8').replace(/\/\/.*$/gm, '')), 'yeni bağımlılık yok (yalnız standart kütüphane)');
  const has = ['python', 'python3'].some((p) => { const r = spawnSync(p, ['--version'], { windowsHide: true }); return r.status === 0; });
  const tmp = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-pyt-')));
  fs.writeFileSync(path.join(tmp, 'a.py'), ['import sys', 'class K:', '    def __init__(self):', '        self.v = 7', '        self.api_key = "k"', '    @property', '    def boom(self):', '        open("zarar.txt", "w").write("x"); return 1', '    def __repr__(self):', '        open("repr.txt", "w").write("x"); return "K"', 'def f(x):', '    password = "s3"', '    cfg = {"a": [1, 2, 3], "n": None}', '    k = K()', '    y = x * 2', '    return y', 'print("basla")', 'r = f(21)', 'print("bitti")', ''].join('\n'));
  fs.writeFileSync(path.join(tmp, 'b.py'), 'print("selam")\n');
  if (!has) { console.log('atlandı  python yok'); }
  else {
    const r = await PI.inspect({ root: tmp, file: path.join(tmp, 'a.py'), lines: [16], watch: ['x', "cfg['a'][1]", 'k.v', 'k.boom', 'k.api_key', 'open("x")', '__import__("os")', 'cfg.keys()'], timeoutMs: 15000 });
    ok(r.success && r.hit && r.stack[0].name === 'f' && r.stack[0].line === 16 && r.stack.every((s) => !/runpy|harness/.test(s.file)), 'kesme noktasında durur; yığında yalnız kök içi çerçeveler', JSON.stringify(r.stack));
    const v = (n) => r.vars.find((x) => x.name === n);
    ok(v('x').value === '21' && v('y').value === '42' && v('password').value === '‹gizli›' && /^\{'a': <list>/.test(v('cfg').value) && v('k').value === '<K>', 'değişkenler özetlenir; gizli ad maskelenir; özel nesne __repr__ ÇALIŞTIRILMAZ (<K>)', JSON.stringify(r.vars));
    const w = (e) => r.watch.find((x) => x.expr === e);
    ok(w('x').value === '21' && w("cfg['a'][1]").value === '2' && w('k.v').value === '7' && w('k.api_key').value === '‹gizli›', 'izleme: ad, öznitelik (__dict__), indeks, anahtar');
    ok(w('k.boom').error === 'attribute-not-in-dict' && w('open("x")').error === 'unsupported-expression' && w('__import__("os")').error === 'unsupported-expression' && w('cfg.keys()').error === 'unsupported-expression', 'property/çağrı/işlem ifadeleri reddedilir');
    ok(!fs.existsSync(path.join(tmp, 'zarar.txt')) && !fs.existsSync(path.join(tmp, 'repr.txt')), 'property ve __repr__ yan etkisi oluşmadı');
    ok(!/bitti/.test(r.output) && /basla/.test(r.output), 'durakta süreç sonlanır (devamı çalışmaz)');
    const n = await PI.inspect({ root: tmp, file: path.join(tmp, 'b.py'), lines: [50], timeoutMs: 15000 });
    ok(n.success && n.hit === false && n.exited && /selam/.test(n.output), 'kesme noktasına ulaşılmazsa program biter, çıktı döner');
    const t0 = Date.now(); fs.writeFileSync(path.join(tmp, 'c.py'), 'import time\ntime.sleep(60)\nprint(1)\n');
    const to = await PI.inspect({ root: tmp, file: path.join(tmp, 'c.py'), lines: [3], timeoutMs: 3000 });
    ok(to.success && !to.hit && to.timedOut && Date.now() - t0 < 12000, 'zaman aşımında süreç ağacı öldürülür');
  }
  ok((await PI.inspect({ root: tmp, file: path.join(os.tmpdir(), 'dis.py'), lines: [1] })).error === 'invalid-file' && (await PI.inspect({ root: tmp, file: path.join(tmp, 'a.txt'), lines: [1] })).error === 'invalid-file' && (await PI.inspect({ root: tmp, file: path.join(tmp, 'a.py'), lines: [] })).error === 'no-lines', 'kök dışı/yanlış uzantı/satırsız reddedilir');
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test başarısız` : '\npy-inspect testleri geçti');
})();
