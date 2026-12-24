'use strict';
// Notebook (.ipynb) çekirdeği: Jupyter KURULMADAN, uygulamanın kendi küçük Python çalıştırıcısı. Hücreler tek bir kalıcı Python
// sürecinde (paylaşılan küresel durum) sırayla çalışır. Çalışma yalnız kullanıcı "Çalıştır"a tıklayınca ve GÜVENİLEN klasörde olur
// (terminal/testrun ile aynı kural, electron/security/trust.cjs). Süreç çalışma klasöründe açılır; ağ/dosya erişimini sınırlamaz
// (terminal gibi kullanıcı kodudur). Veri hiçbir yere gönderilmez; çıktı yalnız .ipynb içine kullanıcı kaydedince yazılır.
// Protokol: stdin'e satır başına JSON {id, code}; stdout'a satır başına JSON {id, outputs, count}. Kullanıcının print çıktısı
// protokolden ayrı yakalanır. Ayrıntı: docs/brain/actions/notebook.md
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const MAX_OUT = 1024 * 1024; // hücre başına metin çıktısı üst sınırı
const MAX_CODE = 512 * 1024;
const PY_SCRIPT = String.raw`
import sys, json, ast, io, traceback, os, base64
_out = sys.stdout
_in = sys.stdin
sys.path.insert(0, os.getcwd())
G = {'__name__': '__main__', '__builtins__': __builtins__}
LIMIT = 1048576
count = 0
class Cap(io.TextIOBase):
    def __init__(self, name, sink): self.name = name; self.sink = sink; self.size = 0
    def writable(self): return True
    def write(self, s):
        if self.size < LIMIT:
            self.sink.append((self.name, s[: LIMIT - self.size])); self.size += len(s)
        return len(s)
def figs():
    m = sys.modules.get('matplotlib.pyplot')
    res = []
    if m is None: return res
    try:
        for n in m.get_fignums():
            b = io.BytesIO(); m.figure(n).savefig(b, format='png', bbox_inches='tight'); res.append(base64.b64encode(b.getvalue()).decode())
        m.close('all')
    except Exception: pass
    return res
def run(code):
    global count
    sink = []; outs = []; err = None; result = None
    old = (sys.stdout, sys.stderr)
    sys.stdout = Cap('stdout', sink); sys.stderr = Cap('stderr', sink)
    try:
        tree = ast.parse(code, '<cell>')
        last = None
        if tree.body and isinstance(tree.body[-1], ast.Expr):
            last = ast.Expression(tree.body.pop().value)
        exec(compile(tree, '<cell>', 'exec'), G)
        if last is not None:
            v = eval(compile(last, '<cell>', 'eval'), G)
            if v is not None: result = repr(v)[:LIMIT]
    except BaseException as e:
        t = e.__traceback__
        while t is not None and t.tb_frame.f_code.co_filename != '<cell>': t = t.tb_next
        tb = traceback.format_exception(type(e), e, t)
        err = {'ename': type(e).__name__, 'evalue': str(e)[:2000], 'traceback': [x.rstrip('\n') for x in ''.join(tb).split('\n') if x][:60]}
    finally:
        sys.stdout, sys.stderr = old
    for name, text in sink:
        if outs and outs[-1].get('name') == name: outs[-1]['text'] += text
        else: outs.append({'output_type': 'stream', 'name': name, 'text': text})
    for b in figs(): outs.append({'output_type': 'display_data', 'data': {'image/png': b}})
    if result is not None: outs.append({'output_type': 'execute_result', 'data': {'text/plain': result}})
    if err: outs.append(dict(err, output_type='error'))
    count += 1
    return outs
_out.write(json.dumps({'ready': True}) + '\n'); _out.flush()
for line in _in:
    try:
        req = json.loads(line)
        outs = run(req['code'])
        _out.write(json.dumps({'id': req['id'], 'outputs': outs, 'count': count}) + '\n')
    except BaseException as e:
        _out.write(json.dumps({'id': None, 'fatal': str(e)[:200]}) + '\n')
    _out.flush()
`;

function candidates(root) {
  const list = [];
  for (const rel of ['.venv/Scripts/python.exe', '.venv/bin/python', 'venv/Scripts/python.exe', 'venv/bin/python']) {
    const p = path.join(root, rel);
    try { if (fs.statSync(p).isFile()) list.push({ cmd: p, args: [] }); } catch { /* yok */ }
  }
  if (process.platform === 'win32') list.push({ cmd: 'python', args: [] }, { cmd: 'py', args: ['-3'] });
  else list.push({ cmd: 'python3', args: [] }, { cmd: 'python', args: [] });
  return list;
}

function create({ getRoot, isTrusted, spawnFn = spawn, pyCandidates = candidates }) {
  let proc = null;
  let starting = null;
  let buf = '';
  let seq = 0;
  const pending = new Map();

  const failAll = (error) => { for (const [, p] of pending) p.resolve({ ok: false, error }); pending.clear(); };
  const kill = () => {
    const p = proc;
    proc = null; starting = null; buf = '';
    if (p) {
      try {
        if (process.platform === 'win32' && p.pid) spawnFn('taskkill', ['/pid', String(p.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
        else p.kill('SIGKILL');
      } catch { /* zaten kapanmış */ }
    }
    failAll('stopped');
  };

  function onData(chunk) {
    buf += chunk;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i); buf = buf.slice(i + 1);
      let msg;
      try { msg = JSON.parse(line); } catch { continue; }
      if (msg.id && pending.has(msg.id)) { const p = pending.get(msg.id); pending.delete(msg.id); p.resolve({ ok: true, outputs: msg.outputs, count: msg.count }); }
    }
  }

  function tryStart(root, list, idx) {
    return new Promise((resolve) => {
      if (idx >= list.length) return resolve({ ok: false, error: 'no-python' });
      const c = list[idx];
      let child;
      let settled = false;
      const next = () => { if (!settled) { settled = true; resolve(tryStart(root, list, idx + 1)); } };
      try {
        child = spawnFn(c.cmd, [...c.args, '-u', '-c', PY_SCRIPT], { cwd: root, env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUNBUFFERED: '1', MPLBACKEND: 'Agg' }, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
      } catch { return next(); }
      child.on('error', next);
      child.stderr.on('data', () => { /* çekirdek iç hatası: kullanıcı çıktısı değil, atılır */ });
      child.stdout.setEncoding('utf8');
      child.stdout.once('data', (d) => {
        if (!/"ready"/.test(String(d))) return next();
        settled = true;
        proc = child;
        child.stdout.on('data', onData);
        child.on('exit', () => { if (proc === child) { proc = null; starting = null; failAll('exited'); } });
        resolve({ ok: true });
      });
      child.on('exit', () => next());
    });
  }

  async function ensure() {
    if (proc) return { ok: true };
    const root = getRoot();
    if (!root) return { ok: false, error: 'no-folder' };
    if (!isTrusted()) return { ok: false, error: 'untrusted' };
    starting ??= tryStart(root, pyCandidates(root), 0).finally(() => { starting = null; });
    return starting;
  }

  async function run(code) {
    if (typeof code !== 'string' || code.length > MAX_CODE) return { ok: false, error: 'bad-code' };
    const s = await ensure();
    if (!s.ok) return s;
    const id = `c${++seq}`;
    return new Promise((resolve) => {
      pending.set(id, { resolve });
      try { proc.stdin.write(JSON.stringify({ id, code }) + '\n'); } catch { pending.delete(id); resolve({ ok: false, error: 'exited' }); }
    });
  }

  return { run, restart: () => { kill(); return { ok: true }; }, stop: () => { kill(); return { ok: true }; }, status: () => ({ running: !!proc }), _pending: pending };
}

// Python betiği olarak dışa aktarma: metin renderer'da üretilir, KAYIT YOLU yalnız ana sürecin kayıt diyaloğundan gelir (renderer yol veremez).
const MAX_EXPORT = 8 * 1024 * 1024;
const safeBase = (n) => (typeof n === 'string' ? n.replace(/\.ipynb$/i, '').replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^[._]+/, '').slice(0, 80) : '') || 'defter';

const DOC_EXT = { md: 'Markdown', html: 'HTML', txt: 'Text' };
function register({ ipcMain, getRoot, isTrusted, dialog, getWindow, fromMain }) {
  const k = create({ getRoot, isTrusted });
  if (dialog) {
    ipcMain.handle('nb:exportPy', async (e, name, text) => {
      if (typeof fromMain === 'function' && !fromMain(e)) return { ok: false, error: 'forbidden' };
      if (typeof text !== 'string' || !text || text.length > MAX_EXPORT) return { ok: false, error: 'bad' };
      try {
        const w = typeof getWindow === 'function' ? getWindow() : null;
        const pick = await dialog.showSaveDialog(w || undefined, { defaultPath: `${safeBase(name)}.py`, filters: [{ name: 'Python', extensions: ['py'] }] });
        if (pick.canceled || !pick.filePath) return { ok: false, error: 'cancelled' };
        const target = /\.py$/i.test(pick.filePath) ? pick.filePath : `${pick.filePath}.py`;
        await fs.promises.writeFile(target, text, 'utf8');
        return { ok: true };
      } catch { return { ok: false, error: 'export' }; }
    });
  }
  if (dialog) {
    // Markdown/HTML/metin olarak kaydet: uzantı beyaz listeden, yol yalnız kayıt diyaloğundan
    ipcMain.handle('nb:exportDoc', async (e, name, text, ext) => {
      if (typeof fromMain === 'function' && !fromMain(e)) return { ok: false, error: 'forbidden' };
      if (typeof ext !== 'string' || !Object.prototype.hasOwnProperty.call(DOC_EXT, ext) || typeof text !== 'string' || !text || text.length > MAX_EXPORT) return { ok: false, error: 'bad' };
      try {
        const w = typeof getWindow === 'function' ? getWindow() : null;
        const pick = await dialog.showSaveDialog(w || undefined, { defaultPath: `${safeBase(name)}.${ext}`, filters: [{ name: DOC_EXT[ext], extensions: [ext] }] });
        if (pick.canceled || !pick.filePath) return { ok: false, error: 'cancelled' };
        const target = pick.filePath.toLowerCase().endsWith('.' + ext) ? pick.filePath : `${pick.filePath}.${ext}`;
        await fs.promises.writeFile(target, text, 'utf8');
        return { ok: true };
      } catch { return { ok: false, error: 'export' }; }
    });
  }
  ipcMain.handle('nb:run', (_e, code) => k.run(code));
  ipcMain.handle('nb:restart', () => k.restart());
  ipcMain.handle('nb:stop', () => k.stop());
  ipcMain.handle('nb:status', () => k.status());
  return k;
}

module.exports = { register, create, candidates, MAX_OUT, safeBase };
