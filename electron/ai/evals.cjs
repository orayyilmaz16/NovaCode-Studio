// Ajan değerlendirme (eval) koşucusu (G76): `.nova/evals/*.json` içinde görev (istem) + beklenen doğrulama tanımları. Koşucu AJANI başlatmaz: istemi
// kullanıcı sohbete gönderir, ajan bitince "Doğrula" kontrolleri çalışma klasöründe sınar → geçti/kaldı. Model/yönergeyi değiştirip aynı görevi
// yeniden koşup sonuçları karşılaştırmak kullanıcıdadır. Dosya kontrolleri yalnız çalışma klasörü içinde (resolveInRoot). `command` kontrolleri
// depodan gelen dosyada yazılı olduğu için YALNIZ kullanıcı onayıyla ve yalnız güvenli komut listesinden çalışır. Test: scripts/tests/evals.test.cjs
const fs = require('fs');
const path = require('path');

const DIR = path.join('.nova', 'evals');
const MAX_FILES = 30;
const MAX_JSON = 8 * 1024;
const MAX_CHECKS = 10;
const MAX_READ = 1024 * 1024;
const TYPES = new Set(['fileExists', 'fileContains', 'fileNotContains', 'command']);

const str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

/** Tek tanımı doğrular; geçersizse null. */
function normalize(raw, fallbackName) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.checks)) return null;
  const name = str(raw.name, 60) || fallbackName;
  const prompt = str(raw.prompt, 2000);
  if (!prompt) return null;
  const checks = [];
  for (const c of raw.checks.slice(0, MAX_CHECKS)) {
    if (!c || typeof c !== 'object' || !TYPES.has(c.type)) return null;
    const p = str(c.path, 300); const text = typeof c.text === 'string' ? c.text.slice(0, 500) : ''; const command = str(c.command, 200);
    if (c.type === 'command' ? !command : !p || (c.type !== 'fileExists' && !text)) return null;
    checks.push({ type: c.type, path: p, text, command });
  }
  return checks.length ? { name, prompt, checks } : null;
}

/** `.nova/evals` altındaki tanımları okur: {evals, errors}. Sembolik bağ ve büyük dosya atlanır. */
function load(root) {
  const out = { evals: [], errors: [] };
  if (!root) return out;
  const dir = path.join(path.resolve(root), DIR);
  let names; try { names = fs.readdirSync(dir).filter((n) => /\.json$/i.test(n)).sort().slice(0, MAX_FILES); } catch { return out; }
  const seen = new Set();
  for (const n of names) {
    try {
      const f = path.join(dir, n); const st = fs.lstatSync(f);
      if (!st.isFile() || st.isSymbolicLink() || st.size > MAX_JSON) { out.errors.push(n); continue; }
      const ev = normalize(JSON.parse(fs.readFileSync(f, 'utf8')), n.replace(/\.json$/i, ''));
      if (!ev || seen.has(ev.name)) { out.errors.push(n); continue; }
      seen.add(ev.name); out.evals.push(ev);
    } catch { out.errors.push(n); }
  }
  return out;
}

const label = (c) => (c.type === 'command' ? `command: ${c.command}` : `${c.type}: ${c.path}${c.text ? ` ~ ${c.text.slice(0, 40)}` : ''}`);

/**
 * Kontrolleri sırayla çalıştırır. deps: { resolve(root,p), isSafe(cmd), exec(cmd, cwd) → Promise<{code,out}> }.
 * runCommands false ise `command` kontrolleri 'skipped'. Döner: [{label, status:'pass'|'fail'|'skipped', detail}].
 */
async function check(root, ev, deps, runCommands) {
  const res = [];
  for (const c of ev.checks) {
    const r = { label: label(c), status: 'fail', detail: '' };
    try {
      if (c.type === 'command') {
        if (!runCommands) { r.status = 'skipped'; r.detail = 'not-confirmed'; }
        else if (!deps.isSafe(c.command)) r.detail = 'not-allowed';
        else { const x = await deps.exec(c.command, root); r.status = x.code === 0 ? 'pass' : 'fail'; r.detail = x.code === 0 ? '' : `exit ${x.code}`; }
      } else {
        const abs = deps.resolve(root, c.path);
        let st = null; try { st = fs.statSync(abs); } catch { /* yok */ }
        if (c.type === 'fileExists') { r.status = st && st.isFile() ? 'pass' : 'fail'; if (r.status === 'fail') r.detail = 'missing'; }
        else if (!st || !st.isFile()) r.detail = 'missing';
        else if (st.size > MAX_READ) r.detail = 'too-big';
        else {
          const has = fs.readFileSync(abs, 'utf8').includes(c.text);
          r.status = (c.type === 'fileContains') === has ? 'pass' : 'fail';
          if (r.status === 'fail') r.detail = c.type === 'fileContains' ? 'text-missing' : 'text-present';
        }
      }
    } catch (e) { r.detail = String(e && e.message || 'error').slice(0, 120); }
    res.push(r);
  }
  return res;
}

module.exports = { load, check, normalize, DIR, MAX_FILES, MAX_CHECKS };
