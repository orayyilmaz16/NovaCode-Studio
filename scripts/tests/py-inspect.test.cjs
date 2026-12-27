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
  ok(/conditions: \{ type: 'object'/.test(tools) && /hit_count/.test(tools) && /step_mode: \{ type: 'string', enum: \['into', 'over', 'out'\]/.test(tools) && /hitCount: Number\(input\.hit_count\)/.test(tools) && /Adımlar:/.test(tools) && /ignoredConditions/.test(tools), 'araç şeması: conditions, hit_count, steps, step_mode ve çıktıda Adımlar bölümü');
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
    ok(w('k.boom').error === 'attribute-not-in-dict' && w('open("x")').error === 'unsupported-call' && w('__import__("os")').error === 'unsupported-call' && w('cfg.keys()').error === 'unsupported-call', 'property/çağrı/işlem ifadeleri reddedilir');
    ok(!fs.existsSync(path.join(tmp, 'zarar.txt')) && !fs.existsSync(path.join(tmp, 'repr.txt')), 'property ve __repr__ yan etkisi oluşmadı');
    ok(!/bitti/.test(r.output) && /basla/.test(r.output), 'durakta süreç sonlanır (devamı çalışmaz)');
    const n = await PI.inspect({ root: tmp, file: path.join(tmp, 'b.py'), lines: [50], timeoutMs: 15000 });
    ok(n.success && n.hit === false && n.exited && /selam/.test(n.output), 'kesme noktasına ulaşılmazsa program biter, çıktı döner');
    const t0 = Date.now(); fs.writeFileSync(path.join(tmp, 'c.py'), 'import time\ntime.sleep(60)\nprint(1)\n');
    const to = await PI.inspect({ root: tmp, file: path.join(tmp, 'c.py'), lines: [3], timeoutMs: 3000 });
    ok(to.success && !to.hit && to.timedOut && Date.now() - t0 < 12000, 'zaman aşımında süreç ağacı öldürülür');
  }
  if (has) {
    // ---- koşullu kesme noktası, N. isabet, adımlama, güvenli ifade (26-27.12.2026) ----
    const prog = ['def sq(n):', '    r = n * n', '    return r', '', 'class K:', '    def __init__(self):', '        self.v = 5', '        self.token = "t0p"', '', 'total = 0', 'k = K()', 'names = ["a", "b", "c"]', 'for i in range(1, 6):', '    s = sq(i)', '    total = total + s', 'print("bitti", total)', ''].join('\n');
    fs.writeFileSync(path.join(tmp, 'd.py'), prog);
    const base = { root: tmp, file: path.join(tmp, 'd.py'), timeoutMs: 20000 };
    const c1 = await PI.inspect({ ...base, lines: [14], conditions: { 14: 'i == 3' }, watch: ['i', 's', 'total', 'len(names)', 'names[1]', 'k.v * 2', 'i > 2 and total >= 5', "'b' in names"] });
    const c1b = await PI.inspect({ ...base, lines: [14], conditions: { 14: 'i == 3' }, watch: ['abs(-i)', 'max(i, 10)', 'min([i, 7])', 'str(i) + "x"'] });
    const wv = (r, e) => (r.watch.find((x) => x.expr === e) || {});
    ok(c1.success && c1.hit && c1.line === 14 && c1.vars.find((v) => v.name === 'i').value === '3', 'koşullu kesme noktası: yalnız koşul doğruyken durur (i == 3)');
    ok(wv(c1, 'i').value === '3' && wv(c1, 'total').value === '5' && wv(c1, 'len(names)').value === '3' && wv(c1, 'names[1]').value === "'b'" && wv(c1, 'k.v * 2').value === '10', 'ifade yürütme: aritmetik, len, indeks, öznitelik');
    ok(wv(c1, 'i > 2 and total >= 5').value === 'True' && wv(c1, "'b' in names").value === 'True' && wv(c1b, 'abs(-i)').value === '3' && wv(c1b, 'max(i, 10)').value === '10' && wv(c1b, 'min([i, 7])').value === '3' && wv(c1b, 'str(i) + "x"').value === "'3x'", 'ifade yürütme: mantık, karşılaştırma, in, abs, max');
    const c2 = await PI.inspect({ ...base, lines: [14], hitCount: 4 });
    ok(c2.hit && c2.vars.find((v) => v.name === 'i').value === '4', 'N. isabette durur (hitCount: 4 → i == 4)');
    const c3 = await PI.inspect({ ...base, lines: [14], conditions: { 14: 'i == 99' } });
    ok(c3.success && !c3.hit && c3.exited && /bitti/.test(c3.output), 'koşul hiç doğru olmazsa program biter');
    const c4 = await PI.inspect({ ...base, lines: [14], conditions: { 14: 'nope > 1' } });
    ok(!c4.hit && c4.condError && /^name-not-found: nope \(mevcut: .*total/.test(c4.condError.error) && c4.condError.line === 14, 'koşul hatası bildirilir (name-not-found), program yine biter');
    const c5 = await PI.inspect({ ...base, lines: [14], conditions: { 14: 'k.token == "t0p"' } });
    ok(!c5.hit && c5.condError && c5.condError.error === 'secret-name', 'gizli ad içeren koşul reddedilir (ikili aramayla sızıntı yok)');
    const ig = await PI.inspect({ ...base, lines: [14], conditions: { total: 'total != 22', 14: 'i == 3', 99: 'i == 1' } });
    ok(ig.hit && ig.vars.find((v) => v.name === 'i').value === '3' && ig.ignoredConditions.slice().sort().join() === '99,total', 'geçersiz koşul anahtarları (değişken adı, lines dışı satır) yok sayılır ve bildirilir; geçerli koşul çalışır');
    const sw = await PI.inspect({ ...base, lines: [14], conditions: { 14: 'i == 2' }, steps: 3, stepMode: 'over', watch: ['total'] });
    ok(sw.hit && sw.steps.length === 3 && sw.steps[0].line === 15 && sw.steps[0].changed.some((c) => c.name === 's' && c.value === '4') && sw.steps[1].line === 13 && sw.steps[1].changed.some((c) => c.name === 'total' && c.value === '5') && sw.final && wv({ watch: sw.final.watch }, 'total').value === '5', 'adım (over): sonraki satırlar ve değişen değişkenler döner; sonda izleme');
    const si = await PI.inspect({ ...base, lines: [14], conditions: { 14: 'i == 1' }, steps: 2, stepMode: 'into' });
    ok(si.hit && si.steps[0].name === 'sq' && si.steps[0].line === 2 && si.steps[1].line === 3 && si.steps[1].changed.some((c) => c.name === 'r' && c.value === '1'), 'adım (into): çağrılan işleve girer, yerel değişken değişimi görünür');
    const so = await PI.inspect({ ...base, lines: [2], conditions: { 2: 'n == 2' }, steps: 1, stepMode: 'out' });
    ok(so.hit && so.steps.length === 1 && so.steps[0].name === '<module>' && so.steps[0].line === 15, 'adım (out): işlevden çıkıp çağıranın sonraki satırında durur');
    const se = await PI.inspect({ ...base, lines: [15], conditions: { 15: 'i == 5' }, steps: 20, stepMode: 'over' });
    ok(se.hit && se.ended === true && se.steps.length < 20, 'program adımlar bitmeden biterse ended işaretlenir');
    fs.writeFileSync(path.join(tmp, 'e.py'), ['import os', 'class B:', '    def __eq__(self, o):', '        open("eq.txt", "w").write("x"); return True', '    def __bool__(self):', '        open("bool.txt", "w").write("x"); return True', 'b = B()', 'xs = [B()]', 'z = 1', 'print(z)', ''].join('\n'));
    const ev = await PI.inspect({ ...base, file: path.join(tmp, 'e.py'), lines: [10], watch: ['b == 1', 'not b', '1 in xs', 'xs == xs', 'b.__class__', 'z + "a"', '2 ** 99', 'z / 0'] });
    const ev2 = await PI.inspect({ ...base, file: path.join(tmp, 'e.py'), lines: [10], watch: ['(lambda: 1)()', '[1 for _ in xs]', 'z if z else 0'] });
    const we = (e) => (ev.watch.concat(ev2.watch).find((x) => x.expr === e) || {});
    ok(ev.hit && ['b == 1', 'not b', '1 in xs', 'xs == xs'].every((e) => we(e).error) && !fs.existsSync(path.join(tmp, 'eq.txt')) && !fs.existsSync(path.join(tmp, 'bool.txt')), 'ifadeler kullanıcı __eq__/__bool__ kodunu ASLA çalıştırmaz (dosya yazılmadı)');
    ok(we('b.__class__').error === 'private-attribute' && we('2 ** 99').error === 'unsupported-expression' && we('(lambda: 1)()').error === 'unsupported-call' && we('[1 for _ in xs]').error === 'unsupported-expression' && we('z if z else 0').error === 'unsupported-expression' && we('z / 0').error === 'ZeroDivisionError', 'tehlikeli/desteklenmeyen ifadeler reddedilir (dunder, **, lambda, comprehension, koşullu)');
  }
  ok((await PI.inspect({ root: tmp, file: path.join(os.tmpdir(), 'dis.py'), lines: [1] })).error === 'invalid-file' && (await PI.inspect({ root: tmp, file: path.join(tmp, 'a.txt'), lines: [1] })).error === 'invalid-file' && (await PI.inspect({ root: tmp, file: path.join(tmp, 'a.py'), lines: [] })).error === 'no-lines', 'kök dışı/yanlış uzantı/satırsız reddedilir');
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test başarısız` : '\npy-inspect testleri geçti');
})();
