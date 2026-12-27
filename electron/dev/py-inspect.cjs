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
import sys, os, json, re, runpy, threading, ast, operator
target, spec, out, root = os.path.realpath(sys.argv[1]), json.loads(sys.argv[2]), sys.argv[3], os.path.realpath(sys.argv[4])
lines = set(spec['lines']); cond = {int(k): v for k, v in spec.get('cond', {}).items()}; need = int(spec.get('hit', 1)); max_steps = int(spec.get('steps', 0)); mode0 = spec.get('mode', 'into'); watch = spec.get('watch', [])
sys.argv = [sys.argv[1]] + sys.argv[5:]
SECRET = re.compile(r"pass(word)?|secret|token|api[-_]?key|auth|credential|private|cookie|session", re.I)
SIMPLE = (int, float, bool, str, bytes, type(None), complex)
NUM = (int, float, bool)
CONTAINERS = (str, bytes, list, tuple, dict, set, frozenset)
def short(v, depth=0):
    t = type(v)
    if t in SIMPLE: return repr(v)[:120]
    if depth < 1 and t in (list, tuple, set, frozenset): return t.__name__ + '[' + ', '.join(short(x, depth + 1) for x in list(v)[:5]) + (', …' if len(v) > 5 else '') + '] (len ' + str(len(v)) + ')'
    if depth < 1 and t is dict: return '{' + ', '.join(short(k, 1) + ': ' + short(x, depth + 1) for k, x in list(v.items())[:5]) + (', …' if len(v) > 5 else '') + '} (len ' + str(len(v)) + ')'
    return '<' + t.__name__ + '>'
# ---- Güvenli ifade değerlendirici: AST beyaz listesi. Kullanıcı kodu (__repr__/__eq__/__bool__/property) ASLA çalışmaz: işlemler yalnız yerleşik basit türlerde. ----
class Unsafe(Exception): pass
ARITH = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.FloorDiv: operator.floordiv, ast.Mod: operator.mod, ast.Div: operator.truediv}
CMPS = {ast.Eq: operator.eq, ast.NotEq: operator.ne, ast.Lt: operator.lt, ast.LtE: operator.le, ast.Gt: operator.gt, ast.GtE: operator.ge}
def simple(v): return type(v) in SIMPLE
def ev(node, frame, budget):
    budget[0] -= 1
    if budget[0] < 0: raise Unsafe('too-complex')
    t = type(node)
    if t is ast.Constant:
        if type(node.value) in SIMPLE: return node.value
        raise Unsafe('unsupported-expression')
    if t in (ast.List, ast.Tuple):
        if len(node.elts) > 50: raise Unsafe('too-complex')
        vals = [ev(x, frame, budget) for x in node.elts]
        if not all(simple(x) for x in vals): raise Unsafe('only-simple-values')
        return vals if t is ast.List else tuple(vals)
    if t is ast.Name:
        n = node.id
        if n in frame.f_locals: return frame.f_locals[n]
        if n in frame.f_globals: return frame.f_globals[n]
        have = [k for k in list(frame.f_locals) + [g for g in frame.f_globals if g not in frame.f_locals] if not k.startswith('__') and not SECRET.search(k) and type(frame.f_locals.get(k, frame.f_globals.get(k))).__name__ not in ('module', 'function', 'type', 'builtin_function_or_method')]
        raise Unsafe('name-not-found: ' + n + ' (mevcut: ' + ', '.join(have[:12]) + ')')
    if t is ast.Attribute:
        cur = ev(node.value, frame, budget)
        if node.attr.startswith('_'): raise Unsafe('private-attribute')
        d = getattr(cur, '__dict__', None) if type(cur) not in CONTAINERS and not simple(cur) else None
        if not isinstance(d, dict) or node.attr not in d: raise Unsafe('attribute-not-in-dict')
        return d[node.attr]
    if t is ast.Subscript:
        cur = ev(node.value, frame, budget); sl = node.slice
        if type(sl) is not ast.Constant or type(sl.value) not in (int, str): raise Unsafe('unsupported-expression')
        k = sl.value
        if type(cur) is dict: return cur[k]
        if type(cur) in (list, tuple, str) and type(k) is int: return cur[k]
        raise Unsafe('not-subscriptable')
    if t is ast.UnaryOp:
        v = ev(node.operand, frame, budget)
        if type(node.op) is ast.Not: return not truth(v)
        if type(node.op) in (ast.USub, ast.UAdd) and type(v) in NUM: return -v if type(node.op) is ast.USub else +v
        raise Unsafe('unsupported-expression')
    if t is ast.BoolOp:
        res = None
        for x in node.values:
            res = ev(x, frame, budget)
            if type(node.op) is ast.And and not truth(res): return res
            if type(node.op) is ast.Or and truth(res): return res
        return res
    if t is ast.BinOp:
        l, r = ev(node.left, frame, budget), ev(node.right, frame, budget); op = ARITH.get(type(node.op))
        if op is None: raise Unsafe('unsupported-expression')
        if type(l) in NUM and type(r) in NUM:
            if abs(l) > 1e12 or abs(r) > 1e12: raise Unsafe('number-too-large')
            return op(l, r)
        if type(node.op) is ast.Add and type(l) is str and type(r) is str and len(l) + len(r) < 10000: return l + r
        raise Unsafe('unsupported-operands')
    if t is ast.Compare:
        left = ev(node.left, frame, budget)
        for op, c in zip(node.ops, node.comparators):
            right = ev(c, frame, budget); to = type(op)
            if to in CMPS:
                if not (simple(left) and simple(right)): raise Unsafe('only-simple-values')
                ok = CMPS[to](left, right)
            elif to in (ast.Is, ast.IsNot):
                if not (right is None or right is True or right is False): raise Unsafe('unsupported-expression')
                ok = (left is right) if to is ast.Is else (left is not right)
            elif to in (ast.In, ast.NotIn):
                if not simple(left): raise Unsafe('only-simple-values')
                if type(right) is str and type(left) is str: ok = left in right
                elif type(right) in (list, tuple, set, frozenset) and len(right) <= 1000 and all(simple(x) for x in right): ok = left in right
                elif type(right) is dict and len(right) <= 1000 and all(simple(x) for x in right): ok = left in right
                else: raise Unsafe('unsupported-container')
                if to is ast.NotIn: ok = not ok
            else: raise Unsafe('unsupported-expression')
            if not ok: return False
            left = right
        return True
    if t is ast.Call:
        if type(node.func) is not ast.Name or node.keywords or len(node.args) > 4: raise Unsafe('unsupported-call')
        fn = node.func.id; args = [ev(a, frame, budget) for a in node.args]
        if fn == 'len' and len(args) == 1 and type(args[0]) in CONTAINERS: return len(args[0])
        if fn == 'abs' and len(args) == 1 and type(args[0]) in NUM: return abs(args[0])
        if fn in ('min', 'max') and args:
            vals = args[0] if len(args) == 1 and type(args[0]) in (list, tuple) and len(args[0]) <= 1000 else args
            if vals and all(type(x) in NUM for x in vals): return (min if fn == 'min' else max)(vals)
        if fn in ('str', 'int', 'float', 'bool') and len(args) == 1 and simple(args[0]):
            try: return {'str': str, 'int': int, 'float': float, 'bool': bool}[fn](args[0])
            except Exception: raise Unsafe('conversion-failed')
        raise Unsafe('unsupported-call')
    raise Unsafe('unsupported-expression')
def truth(v):
    if simple(v) or type(v) in CONTAINERS: return bool(v)
    raise Unsafe('unsupported-truth')
def safe_eval(frame, expr):
    if SECRET.search(expr): raise Unsafe('secret-name')
    if len(expr) > 120: raise Unsafe('too-long')
    try: tree = ast.parse(expr.strip(), mode='eval')
    except SyntaxError: raise Unsafe('syntax-error')
    return ev(tree.body, frame, [60])
def look(frame, expr):
    try:
        if SECRET.search(expr): return '‹gizli›', None
        return short(safe_eval(frame, expr)), None
    except Unsafe as e: return None, str(e)
    except Exception as e: return None, type(e).__name__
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
def varsof(frame):
    vs = []
    for scope, d in (('local', frame.f_locals), ('global', frame.f_globals if frame.f_globals is not frame.f_locals else {})):
        for k, v in list(d.items())[:60]:
            if k.startswith('__') or type(v).__name__ in ('module', 'function', 'type', 'builtin_function_or_method'): continue
            vs.append({'scope': scope, 'name': k, 'value': '‹gizli›' if SECRET.search(k) else short(v), 'type': type(v).__name__})
    return vs
def watches(frame):
    ws = []
    for e in watch[:8]:
        val, err = look(frame, e)
        ws.append({'expr': e, 'error': err} if err else {'expr': e, 'value': val})
    return ws
def stackof(frame):
    stack, f = [], frame
    while f and len(stack) < 8:
        if inroot(f.f_code.co_filename): stack.append({'name': f.f_code.co_name, 'file': rel(f.f_code.co_filename), 'line': f.f_lineno})
        f = f.f_back
    return stack
R = {'hit': False}
state = None
cond_err = [None]
def write_and_exit():
    with open(out, 'w', encoding='utf-8') as fh: json.dump(R, fh)
    sys.stdout.flush(); sys.stderr.flush(); os._exit(0)
def snapshot(frame): return {k['name']: k['value'] for k in varsof(frame) if k['scope'] == 'local'}
def hit(frame):
    global state
    R.update({'hit': True, 'line': frame.f_lineno, 'stack': stackof(frame), 'vars': varsof(frame)[:80], 'watch': watches(frame), 'steps': []})
    if max_steps <= 0: write_and_exit()
    tgt = frame.f_back if inroot(frame.f_back.f_code.co_filename if frame.f_back else '') else None
    state = {'mode': mode0, 'frame': frame, 'back': tgt, 'prev': snapshot(frame), 'n': 0}
    f = frame
    while f is not None:
        if inroot(f.f_code.co_filename): f.f_trace = step_trace; f.f_trace_lines = True
        f = f.f_back
def record(frame):
    st = state; cur = snapshot(frame)
    changed = []
    if frame is st['frame']:
        for k, v in cur.items():
            if st['prev'].get(k) != v and len(changed) < 8: changed.append({'name': k, 'value': v})
    R['steps'].append({'file': rel(frame.f_code.co_filename), 'line': frame.f_lineno, 'name': frame.f_code.co_name, 'changed': changed})
    st['frame'] = frame; st['prev'] = cur; st['n'] += 1
    if st['n'] >= max_steps:
        R['final'] = {'line': frame.f_lineno, 'vars': varsof(frame)[:80], 'watch': watches(frame)}
        write_and_exit()
def step_trace(frame, event, arg):
    st = state
    if st is None: return None
    if event == 'return':
        if frame is st['frame'] and frame.f_back is not None and inroot(frame.f_back.f_code.co_filename):
            st['back'] = frame.f_back
            if st['mode'] != 'into': st['mode'] = 'over'; st['frame'] = frame.f_back; st['prev'] = {}
        return step_trace
    if event == 'line':
        m = st['mode']
        if m == 'into': record(frame)
        elif m == 'over':
            if frame is st['frame']: record(frame)
        elif m == 'out':
            if st['back'] is not None and frame is st['back']: st['mode'] = 'over'; record(frame)
    return step_trace
counter = [0]
def local_trace(frame, event, arg):
    if state is not None: return step_trace(frame, event, arg)
    if event == 'line' and frame.f_lineno in lines:
        c = cond.get(frame.f_lineno)
        if c is not None:
            try:
                if not truth(safe_eval(frame, c)): return local_trace
            except Exception as e:
                if cond_err[0] is None: cond_err[0] = {'line': frame.f_lineno, 'error': str(e) if isinstance(e, Unsafe) else type(e).__name__}; R['condError'] = cond_err[0]
                return local_trace
        counter[0] += 1
        if counter[0] >= need: hit(frame)
    return local_trace
def global_trace(frame, event, arg):
    if state is not None: return step_trace if inroot(frame.f_code.co_filename) else None
    return local_trace if os.path.realpath(frame.f_code.co_filename) == target else None
sys.settrace(global_trace); threading.settrace(global_trace)
try:
    runpy.run_path(target, run_name='__main__')
finally:
    sys.settrace(None)
    if state is not None and R.get('hit'):
        R['ended'] = True
        with open(out, 'w', encoding='utf-8') as fh: json.dump(R, fh)
    elif R.get('condError'):
        with open(out, 'w', encoding='utf-8') as fh: json.dump(R, fh)
`;

const PYTHONS = process.platform === 'win32' ? ['python', 'py'] : ['python3', 'python'];

async function inspect({ root, file, lines, watch, args, timeoutMs, env, conditions, hitCount, steps, stepMode }) {
  const realRoot = realpathNearest(root);
  const abs = realpathNearest(file);
  if (!realRoot || !abs || !relInside(realRoot, abs, false) || !/\.py$/i.test(abs) || !fs.existsSync(abs)) return { success: false, error: 'invalid-file' };
  const ls = [...new Set((Array.isArray(lines) ? lines : []).map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 1000000))].slice(0, 5);
  if (!ls.length) return { success: false, error: 'no-lines' };
  const exprs = (Array.isArray(watch) ? watch : []).map((e) => String(e || '').slice(0, 120)).filter((e) => e.trim()).slice(0, 8);
  // Koşullu kesme noktası (satır → güvenli ifade), N. isabette dur, durduktan sonra en çok 20 adım (into/over/out). İfadeler harness'ta AST beyaz listesiyle değerlendirilir; gizli ad içeren ifade reddedilir.
  const cond = {}; const ignoredConditions = []; // geçersiz anahtar (satır no değil / lines içinde yok) sessiz yok sayılmaz: modele bildirilir
  if (conditions && typeof conditions === 'object') for (const [k, v] of Object.entries(conditions).slice(0, 5)) { const n = Number(k); if (Number.isInteger(n) && ls.includes(n) && typeof v === 'string' && v.trim() && v.length <= 120) cond[n] = v.trim(); else ignoredConditions.push(String(k).slice(0, 30)); }
  const hit = Math.min(1000, Math.max(1, Math.round(Number(hitCount)) || 1));
  const nSteps = Math.min(20, Math.max(0, Math.round(Number(steps)) || 0));
  const mode = ['into', 'over', 'out'].includes(stepMode) ? stepMode : 'into';
  const wait = Math.min(60000, Math.max(3000, Math.round(Number(timeoutMs)) || 20000));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-pyi-'));
  const script = path.join(dir, 'harness.py'); const outFile = path.join(dir, 'out.json');
  fs.writeFileSync(script, HARNESS, 'utf8');
  const cleanup = () => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* */ } };
  try {
    const argv = [script, abs, JSON.stringify({ lines: ls, cond, hit, steps: nSteps, mode, watch: exprs }), outFile, realRoot, ...(Array.isArray(args) ? args.map((a) => String(a).slice(0, 200)).slice(0, 10) : [])];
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
    if (res && res.hit) return { success: true, hit: true, reason: 'breakpoint', stack: res.stack, vars: res.vars, watch: res.watch, steps: res.steps || [], final: res.final || null, ended: !!res.ended, line: res.line, ignoredConditions, lines: ls, output };
    return { success: true, hit: false, exited: !timedOut, timedOut, condError: res && res.condError ? res.condError : null, ignoredConditions, lines: ls, output };
  } finally { cleanup(); }
}

module.exports = { inspect, HARNESS };
