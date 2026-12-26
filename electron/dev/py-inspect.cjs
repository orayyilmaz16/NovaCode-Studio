'use strict';
// Ajan için SALT OKUNUR Python hata ayıklama (G50): yalnız standart kütüphane (debugpy/yeni bağımlılık YOK). Bir sarmalayıcı betik hedef dosyayı `sys.settrace` ile çalıştırır;
// ilk kesme satırında yığın + yerel/genel değişken özetlerini JSON dosyasına yazıp süreci sonlandırır. Değer özeti kullanıcı `__repr__`/`__str__` YÜRÜTMEZ (yalnız yerleşik türler;
// diğerleri `<TürAdı>`), izleme ifadeleri yalnız `ad`, `.öznitelik` (yalnız `__dict__` içinden, property çalışmaz), `[sayı]`, `['anahtar']` yollarıdır (çağrı/işlem yok), gizli görünen ad maskelenir.
// Süreç: kabuksuz spawn, güvenli env, zaman aşımında ağaç öldürülür. Çağıran onay almış olmalı. Test: scripts/tests/py-inspect.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { safeEnv, killTree, relInside, realpathNearest } = require('../security/paths.cjs');

const HARNESS = String.raw`
import sys, os, json, re, runpy, threading
target, lines, watch, out, root = os.path.realpath(sys.argv[1]), set(json.loads(sys.argv[2])), json.loads(sys.argv[3]), sys.argv[4], os.path.realpath(sys.argv[5])
sys.argv = [sys.argv[1]] + sys.argv[6:]
SECRET = re.compile(r"pass(word)?|secret|token|api[-_]?key|auth|credential|private|cookie|session", re.I)
PATH = re.compile(r"^[A-Za-z_]\w*(\.[A-Za-z_]\w*|\[\d{1,6}\]|\['[^'\]\\]{1,40}'\])*$")
SIMPLE = (int, float, bool, str, bytes, type(None), complex)
def short(v, depth=0):
    t = type(v)
    if t in SIMPLE: return repr(v)[:120]
    if depth < 1 and t in (list, tuple, set, frozenset): return t.__name__ + '[' + ', '.join(short(x, depth + 1) for x in list(v)[:5]) + (', …' if len(v) > 5 else '') + '] (len ' + str(len(v)) + ')'
    if depth < 1 and t is dict: return '{' + ', '.join(short(k, 1) + ': ' + short(x, depth + 1) for k, x in list(v.items())[:5]) + (', …' if len(v) > 5 else '') + '} (len ' + str(len(v)) + ')'
    return '<' + t.__name__ + '>'
def look(frame, expr):
    if not PATH.match(expr): return None, 'unsupported-expression'
    parts = re.findall(r"^[A-Za-z_]\w*|\.[A-Za-z_]\w*|\[\d+\]|\['[^']*'\]", expr)
    name = parts[0]
    if name in frame.f_locals: cur = frame.f_locals[name]
    elif name in frame.f_globals: cur = frame.f_globals[name]
    else: return None, 'name-not-found'
    for p in parts[1:]:
        try:
            if p[0] == '.':
                d = getattr(cur, '__dict__', None)
                if not isinstance(d, dict) or p[1:] not in d: return None, 'attribute-not-in-dict'
                cur = d[p[1:]]
            elif p[1] == "'":
                if type(cur) is not dict: return None, 'not-a-dict'
                cur = cur[p[2:-2]]
            else:
                if type(cur) not in (list, tuple): return None, 'not-a-sequence'
                cur = cur[int(p[1:-1])]
        except Exception as e:
            return None, type(e).__name__
    return short(cur), None
def rel(f):
    try:
        r = os.path.relpath(os.path.realpath(f), root)
        return r.replace(os.sep, '/') if not r.startswith('..') and not os.path.isabs(r) else os.path.basename(f)
    except Exception: return os.path.basename(f)
def inroot(f):
    if not os.path.isabs(f): return False
    try:
        r = os.path.relpath(os.path.realpath(f), root)
        return not r.startswith('..') and not os.path.isabs(r)
    except Exception: return False
def hit(frame):
    stack, f = [], frame
    while f and len(stack) < 8:
        if inroot(f.f_code.co_filename): stack.append({'name': f.f_code.co_name, 'file': rel(f.f_code.co_filename), 'line': f.f_lineno})
        f = f.f_back
    vs = []
    for scope, d in (('local', frame.f_locals), ('global', frame.f_globals if frame.f_globals is not frame.f_locals else {})):
        for k, v in list(d.items())[:60]:
            if k.startswith('__') or type(v).__name__ in ('module', 'function', 'type', 'builtin_function_or_method'): continue
            vs.append({'scope': scope, 'name': k, 'value': '‹gizli›' if SECRET.search(k) else short(v), 'type': type(v).__name__})
    ws = []
    for e in watch[:8]:
        val, err = look(frame, e)
        ws.append({'expr': e, 'error': err} if err else {'expr': e, 'value': '‹gizli›' if SECRET.search(e) else val})
    with open(out, 'w', encoding='utf-8') as fh: json.dump({'hit': True, 'line': frame.f_lineno, 'stack': stack, 'vars': vs[:80], 'watch': ws}, fh)
    sys.stdout.flush(); os._exit(0)
def local_trace(frame, event, arg):
    if event == 'line' and frame.f_lineno in lines: hit(frame)
    return local_trace
def global_trace(frame, event, arg):
    return local_trace if os.path.realpath(frame.f_code.co_filename) == target else None
sys.settrace(global_trace); threading.settrace(global_trace)
runpy.run_path(target, run_name='__main__')
`;

const PYTHONS = process.platform === 'win32' ? ['python', 'py'] : ['python3', 'python'];

async function inspect({ root, file, lines, watch, args, timeoutMs, env }) {
  const realRoot = realpathNearest(root);
  const abs = realpathNearest(file);
  if (!realRoot || !abs || !relInside(realRoot, abs, false) || !/\.py$/i.test(abs) || !fs.existsSync(abs)) return { success: false, error: 'invalid-file' };
  const ls = [...new Set((Array.isArray(lines) ? lines : []).map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 1000000))].slice(0, 5);
  if (!ls.length) return { success: false, error: 'no-lines' };
  const exprs = (Array.isArray(watch) ? watch : []).map((e) => String(e || '').slice(0, 120)).filter((e) => e.trim()).slice(0, 8);
  const wait = Math.min(60000, Math.max(3000, Math.round(Number(timeoutMs)) || 20000));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-pyi-'));
  const script = path.join(dir, 'harness.py'); const outFile = path.join(dir, 'out.json');
  fs.writeFileSync(script, HARNESS, 'utf8');
  const cleanup = () => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* */ } };
  try {
    const argv = [script, abs, JSON.stringify(ls), JSON.stringify(exprs), outFile, realRoot, ...(Array.isArray(args) ? args.map((a) => String(a).slice(0, 200)).slice(0, 10) : [])];
    let child = null; let lastErr = 'no-python';
    for (const exe of PYTHONS) {
      const attempt = await new Promise((resolve) => {
        const c = spawn(exe, exe === 'py' ? ['-3', ...argv] : argv, { cwd: realRoot, env: { ...safeEnv(), ...(env || {}), PYTHONIOENCODING: 'utf-8', PYTHONDONTWRITEBYTECODE: '1' }, windowsHide: true, shell: false });
        c.once('error', (e) => resolve({ err: e.code === 'ENOENT' ? 'no-python' : 'spawn-failed' }));
        c.once('spawn', () => resolve({ c }));
      });
      if (attempt.c) { child = attempt.c; break; }
      lastErr = attempt.err;
    }
    if (!child) return { success: false, error: lastErr };
    let output = ''; let exited = false; let timedOut = false;
    const add = (b) => { if (output.length < 4000) output += b.toString('utf8').slice(0, 4000 - output.length); };
    child.stdout.on('data', add); child.stderr.on('data', add);
    const done = new Promise((resolve) => child.once('exit', () => { exited = true; resolve(); }));
    const timer = setTimeout(() => { timedOut = true; try { killTree(child.pid); } catch { /* */ } }, wait);
    await done; clearTimeout(timer);
    let res = null; try { res = JSON.parse(fs.readFileSync(outFile, 'utf8')); } catch { /* durmadı */ }
    if (res && res.hit) return { success: true, hit: true, reason: 'breakpoint', stack: res.stack, vars: res.vars, watch: res.watch, output };
    return { success: true, hit: false, exited: !timedOut, timedOut, output };
  } finally { cleanup(); }
}

module.exports = { inspect, HARNESS };
