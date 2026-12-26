// Proje içi dosya listesi (hızlı aç, Ctrl+P) ve metin arama (Ctrl+Shift+F). Yalnız açık çalışma klasörü içinde çalışır.
const { ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { createGuards } = require('../security/paths.cjs');
const { IGNORED, BINARY_EXT, SECRET } = require('./search-rules.cjs');
const { makeScopeFilter } = require('./search-glob.cjs');

const MAX_FILES = 20000;
const MAX_FILE_SIZE = 1024 * 1024;
const PARALLEL = 12; // aynı anda okunan dosya sayısı
const LIST_TTL_MS = 10000; // dosya listesi önbelleği (izleyici olmadığı için kısa ömürlü)

// Katman katman (BFS) gezinir; her katmanda WALK_PARALLEL klasör eşzamanlı okunur (disk gecikmesi üst üste biner, büyük ağaçta ~2-4x hızlı).
// Dosya sınırına (MAX_FILES) ulaşılınca üst katmanlar önce sayıldığı için en alakalı (yüzeydeki) dosyalar kesilmez.
const WALK_PARALLEL = 8;
async function walk(root, onFile, signal) {
  let level = [root];
  let count = 0;
  while (level.length && count < MAX_FILES) {
    const next = [];
    for (let i = 0; i < level.length; i += WALK_PARALLEL) {
      if (signal && signal.aborted) return;
      const batch = await Promise.all(level.slice(i, i + WALK_PARALLEL).map((dir) =>
        fs.promises.readdir(dir, { withFileTypes: true }).then((ents) => ({ dir, ents }), () => null)));
      for (const r of batch) {
        if (!r) continue;
        for (const e of r.ents) {
          if (IGNORED.has(e.name)) continue;
          const full = path.join(r.dir, e.name);
          if (e.isDirectory()) next.push(full);
          else if (e.isFile()) {
            count++;
            if ((await onFile(full)) === false) return;
            if (count >= MAX_FILES) return;
          }
        }
      }
    }
    level = next;
  }
}

const listCache = new Map(); // kök -> { at, files }
function invalidateFileList(root) {
  if (root) listCache.delete(root); else listCache.clear();
}
async function listFiles(root, signal, fresh = false) {
  const hit = listCache.get(root);
  if (!fresh && hit && Date.now() - hit.at < LIST_TTL_MS) return hit.files;
  const out = [];
  await walk(root, (f) => { out.push(f); }, signal);
  const files = out.sort((a, b) => a.localeCompare(b));
  if (!(signal && signal.aborted)) listCache.set(root, { at: Date.now(), files });
  return files;
}

// Dosya kapsamı (dahil/hariç glob): yalnız zaten çalışma klasörü içinden gelen listeyi süzer, yeni yol üretmez.
function scopeFiles(root, files, include, exclude) {
  const keep = makeScopeFilter(typeof include === 'string' ? include : '', typeof exclude === 'string' ? exclude : '');
  if (!keep) return files;
  return files.filter((f) => keep(path.relative(root, f).split(path.sep).join('/')));
}

// ReDoS koruması (ana süreç tek iş parçacığı): iç içe nicelik taşıyan desenler reddedilir, çok uzun satırlar regex'e verilmez
// ve toplam çalışma süresi sınırlıdır. Tek bir `re.test` çağrısı yarıda kesilemez; bu yüzden sezgi + satır sınırı + zaman bütçesi birlikte kullanılır.
const SEARCH_BUDGET_MS = 8000;
const MAX_REGEX_LINE = 4000;
// (\x5c = ters eğik çizgi: kaçışlı karakterler grup/nicelik sayılmaz)
const NESTED_QUANT = /\((?:\?:)?(?:[^()\x5c]|\x5c.)*(?:[+*]|\{\d+,\d*\})(?:[^()\x5c]|\x5c.)*\)(?:[+*]|\{\d+,\d*\})/;
function isRiskyRegex(src) {
  // (…+…)+ , (…*…)* , (…{2,}…)+ gibi: nicelikli bir grubun içinde yine nicelik
  if (NESTED_QUANT.test(src)) return true;
  // (a|a)* tipi: aynı dalı tekrar eden alternatif
  const m = /\(((?:[^()|\x5c]|\x5c.)+)\|(?:[^()|\x5c]|\x5c.)*\)(?:[+*]|\{\d+,\d*\})/.exec(src);
  return !!(m && src.includes('|' + m[1] + ')'));
}
const newBudget = () => ({ until: Date.now() + SEARCH_BUDGET_MS, hit: false });
const overBudget = (b) => { if (b.hit) return true; if (Date.now() > b.until) b.hit = true; return b.hit; };

// Arama deseni: düz metin kaçışlanır; tam kelime seçeneği \b ile sarar. Geçersizse null.
function buildRe(query, regex, caseSensitive, wholeWord, flags = '') {
  if (typeof query !== 'string' || !query || query.length > 300) return null;
  let src = regex ? query : query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (regex && isRiskyRegex(query)) return null;
  if (wholeWord) src = `\\b(?:${src})\\b`;
  try { return new RegExp(src, (caseSensitive ? '' : 'i') + flags); } catch { return null; }
}

async function searchText(root, { query, regex = false, caseSensitive = false, wholeWord = false, maxResults = 300, include = '', exclude = '', signal }) {
  if (typeof query !== 'string' || !query || query.length > 300) return { results: [], truncated: false };
  const re = buildRe(query, regex, caseSensitive, wholeWord);
  if (!re) return { results: [], truncated: false, error: 'regex' };
  const results = [];
  let truncated = false;
  const budget = newBudget();
  // Bir dosyayı oku ve eşleşmelerini döndür (paralel çalışır; sonuç sırası dosya sırasına göre birleştirilir)
  const scan = async (file) => {
    if ((signal && signal.aborted) || overBudget(budget)) return [];
    if (BINARY_EXT.test(file) || SECRET.test(file)) return [];
    let st;
    try { st = await fs.promises.stat(file); } catch { return []; }
    if (st.size > MAX_FILE_SIZE) return [];
    let text;
    try { text = await fs.promises.readFile(file, 'utf8'); } catch { return []; }
    if (text.includes('\0')) return [];
    const lines = text.split('\n');
    const hits = [];
    for (let i = 0; i < lines.length; i++) {
      if (regex && lines[i].length > MAX_REGEX_LINE) continue;
      if (overBudget(budget)) break;
      if (re.test(lines[i])) {
        hits.push({ path: file, rel: path.relative(root, file).split(path.sep).join('/'), line: i + 1, text: lines[i].trim().slice(0, 200) });
        if (hits.length >= maxResults) break;
      }
    }
    return hits;
  };
  const files = scopeFiles(root, await listFiles(root, signal, true), include, exclude);
  for (let i = 0; i < files.length && !truncated; i += PARALLEL) {
    if (signal && signal.aborted) return { results, truncated, cancelled: true };
    if (overBudget(budget)) break;
    const batch = await Promise.all(files.slice(i, i + PARALLEL).map(scan));
    for (const hits of batch) {
      for (const h of hits) {
        results.push(h);
        if (results.length >= maxResults) { truncated = true; break; }
      }
      if (truncated) break;
    }
  }
  if (signal && signal.aborted) return { results, truncated, cancelled: true };
  if (budget.hit) return { results, truncated: true, timedOut: true };
  return { results, truncated };
}

// Dosya adı/yol araması (yalnız göreli yol eşleşir, dosya içeriği okunmaz). Regex desteklenir: buildRe'nin ReDoS sezgisi + yol uzunluğu sınırı + zaman bütçesi.
const MAX_REL_PATH = 500;
async function searchFiles(root, { query, regex = false, caseSensitive = false, wholeWord = false, maxResults = 300, include = '', exclude = '', signal }) {
  const re = buildRe(query, regex, caseSensitive, wholeWord);
  if (!re) return { results: [], truncated: false, error: 'regex' };
  const budget = newBudget();
  const files = scopeFiles(root, await listFiles(root, signal, true), include, exclude);
  const results = [];
  for (const f of files) {
    if ((signal && signal.aborted) || overBudget(budget)) break;
    if (SECRET.test(f)) continue;
    const rel = path.relative(root, f).split(path.sep).join('/');
    if (rel.length > MAX_REL_PATH) continue;
    if (re.test(rel)) { results.push({ path: f, rel, line: 1, text: '' }); if (results.length >= maxResults) return { results, truncated: true }; }
  }
  if (signal && signal.aborted) return { results, truncated: true, cancelled: true };
  return { results, truncated: budget.hit, ...(budget.hit ? { timedOut: true } : {}) };
}

// Çok terimli akıllı arama: tek geçişte bir satırda birden çok terim aranır; her isabet hangi terimleri içerdiğini (t: indeksler) taşır.
// Dosya adı/yol eşleşmeleri ayrıca döner (names). Terimler düz metindir (regex yok): ReDoS riski yoktur. Sıralama istemcidedir (searchSmart.ts).
const MAX_TERMS = 8;
const MAX_MULTI_RESULTS = 800;
function cleanTerms(terms) {
  if (!Array.isArray(terms)) return [];
  const seen = new Set();
  const out = [];
  for (const x of terms) {
    if (typeof x !== 'string') continue;
    const v = x.trim();
    if (v.length < 2 || v.length > 60) continue;
    const k = v.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(v);
    if (out.length >= MAX_TERMS) break;
  }
  return out;
}
async function searchMulti(root, { terms, caseSensitive = false, maxResults = MAX_MULTI_RESULTS, include = '', exclude = '', signal }) {
  const list = cleanTerms(terms);
  if (!list.length) return { results: [], names: [], truncated: false, terms: [] };
  const res = list.map((t) => buildRe(t, false, caseSensitive, false));
  if (res.some((r) => !r)) return { results: [], names: [], truncated: false, terms: list, error: 'regex' };
  const lower = caseSensitive ? list : list.map((t) => t.toLowerCase());
  const results = [];
  let truncated = false;
  const budget = newBudget();
  const scan = async (file) => {
    if ((signal && signal.aborted) || overBudget(budget)) return [];
    if (BINARY_EXT.test(file) || SECRET.test(file)) return [];
    let st;
    try { st = await fs.promises.stat(file); } catch { return []; }
    if (st.size > MAX_FILE_SIZE) return [];
    let text;
    try { text = await fs.promises.readFile(file, 'utf8'); } catch { return []; }
    if (text.includes('\0')) return [];
    const lines = text.split('\n');
    const hits = [];
    const rel = path.relative(root, file).split(path.sep).join('/');
    for (let i = 0; i < lines.length; i++) {
      if (overBudget(budget)) break;
      const ln = lines[i];
      let t = null;
      for (let k = 0; k < res.length; k++) {
        if (res[k].test(ln)) (t = t || []).push(k);
      }
      if (t) {
        hits.push({ path: file, rel, line: i + 1, text: ln.trim().slice(0, 200), t });
        if (hits.length >= 120) break; // tek dosya sonuç listesini doldurmasın
      }
    }
    return hits;
  };
  const files = scopeFiles(root, await listFiles(root, signal, true), include, exclude); // kapsam: yalnız mevcut listeyi süzer
  const names = [];
  for (const f of files) {
    if (SECRET.test(f)) continue;
    const rel = path.relative(root, f).split(path.sep).join('/');
    const rl = caseSensitive ? rel : rel.toLowerCase();
    const t = [];
    for (let k = 0; k < lower.length; k++) if (rl.includes(lower[k])) t.push(k);
    if (t.length) names.push({ path: f, rel, t });
  }
  names.sort((a, b) => b.t.length - a.t.length || a.rel.length - b.rel.length);
  names.length = Math.min(names.length, 40);
  for (let i = 0; i < files.length && !truncated; i += PARALLEL) {
    if (signal && signal.aborted) return { results, names, truncated, terms: list, cancelled: true };
    if (overBudget(budget)) break;
    const batch = await Promise.all(files.slice(i, i + PARALLEL).map(scan));
    for (const hits of batch) {
      for (const h of hits) {
        results.push(h);
        if (results.length >= maxResults) { truncated = true; break; }
      }
      if (truncated) break;
    }
  }
  if (signal && signal.aborted) return { results, names, truncated, terms: list, cancelled: true };
  return { results, names, truncated: truncated || budget.hit, terms: list, timedOut: budget.hit || undefined };
}

// ---- Çalışma alanında bul-değiştir (önizleme + onaylı uygulama) ----
const MAX_REPLACEMENT = 2000;
const MAX_PREVIEW = 500; // önizlemede en çok satır
const SHOW_LEN = 300;

// Tek satırda değiştirme; satır sonundaki \r korunur. Eşleşme yoksa null.
function replaceLine(line, reTest, reGlobal, replacement, regex) {
  const cr = line.endsWith('\r');
  const body = cr ? line.slice(0, -1) : line;
  if (regex && body.length > MAX_REGEX_LINE) return null; // ReDoS: çok uzun satırlar regex'e verilmez
  reTest.lastIndex = 0;
  if (!reTest.test(body)) return null;
  reGlobal.lastIndex = 0;
  const out = regex ? body.replace(reGlobal, replacement) : body.replace(reGlobal, () => replacement);
  return (cr ? out + '\r' : out);
}

function replaceOpts(o) {
  if (!o || typeof o !== 'object') return null;
  const { query, replacement } = o;
  if (typeof query !== 'string' || !query || typeof replacement !== 'string' || replacement.length > MAX_REPLACEMENT) return null;
  const regex = !!o.regex;
  const reTest = buildRe(query, regex, !!o.caseSensitive, !!o.wholeWord);
  const reGlobal = buildRe(query, regex, !!o.caseSensitive, !!o.wholeWord, 'g');
  if (!reTest || !reGlobal) return { error: 'regex' };
  if (reTest.test('')) return { error: 'empty-match' }; // boş eşleşen desen her yere ekleme yapar
  return { reTest, reGlobal, replacement, regex };
}

async function previewReplace(root, o, signal) {
  const p = replaceOpts(o);
  if (!p) return { results: [], truncated: false, error: 'invalid' };
  if (p.error) return { results: [], truncated: false, error: p.error };
  const files = scopeFiles(root, await listFiles(root, signal, true), o.include, o.exclude);
  const results = [];
  let truncated = false;
  const budget = newBudget();
  const scan = async (file) => {
    if ((signal && signal.aborted) || overBudget(budget)) return [];
    if (BINARY_EXT.test(file) || SECRET.test(file)) return [];
    let st;
    try { st = await fs.promises.stat(file); } catch { return []; }
    if (st.size > MAX_FILE_SIZE) return [];
    let text;
    try { text = await fs.promises.readFile(file, 'utf8'); } catch { return []; }
    if (text.includes('\0')) return [];
    const rel = path.relative(root, file).split(path.sep).join('/');
    const hits = [];
    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      if (overBudget(budget)) break;
      const after = replaceLine(lines[i], p.reTest, p.reGlobal, p.replacement, p.regex);
      if (after !== null && after !== lines[i]) hits.push({ path: file, rel, line: i + 1, before: lines[i].trim().slice(0, SHOW_LEN), after: after.trim().slice(0, SHOW_LEN) });
      if (hits.length >= MAX_PREVIEW) break;
    }
    return hits;
  };
  for (let i = 0; i < files.length && !truncated; i += PARALLEL) {
    if (signal && signal.aborted) return { results, truncated, cancelled: true };
    if (overBudget(budget)) break;
    const batch = await Promise.all(files.slice(i, i + PARALLEL).map(scan));
    for (const hits of batch) {
      for (const h of hits) {
        results.push(h);
        if (results.length >= MAX_PREVIEW) { truncated = true; break; }
      }
      if (truncated) break;
    }
  }
  if (budget.hit) return { results, truncated: true, timedOut: true };
  return { results, truncated };
}

// Atomik yazım: aynı dizinde geçici dosya + rename (yarım yazılmış dosya kalmaz).
async function writeAtomic(target, content, mode) {
  const tmp = path.join(path.dirname(target), `.${path.basename(target)}.nova-${process.pid}-${Date.now().toString(36)}.tmp`);
  try {
    await fs.promises.writeFile(tmp, content, { encoding: 'utf8', mode, flag: 'wx' });
    await fs.promises.rename(tmp, target);
  } catch (e) {
    try { await fs.promises.unlink(tmp); } catch { /* yok */ }
    throw e;
  }
}

// selection: [{ path, lines: [n, ...] }] — yalnız işaretlenen satırlar değişir; satır artık eşleşmiyorsa atlanır.
async function applyReplace(root, o, guards) {
  const p = replaceOpts(o);
  if (!p) return { success: false, error: 'invalid' };
  if (p.error) return { success: false, error: p.error };
  const sel = Array.isArray(o.selection) ? o.selection.slice(0, 5000) : [];
  let files = 0; let lines = 0; let skipped = 0;
  const failed = [];
  const budget = newBudget();
  for (const item of sel) {
    if (overBudget(budget)) { failed.push('(timeout)'); break; }
    const file = item && item.path;
    const wanted = new Set(Array.isArray(item && item.lines) ? item.lines.filter((n) => Number.isInteger(n) && n > 0) : []);
    if (typeof file !== 'string' || !wanted.size) continue;
    const rel = guards.isValidPath(file) ? path.relative(root, path.resolve(file)) : '';
    const segs = rel.split(path.sep);
    if (!rel || BINARY_EXT.test(file) || SECRET.test(file) || segs.some((s) => IGNORED.has(s)) || !guards.insideWorkspace(file)) { failed.push(rel || '?'); continue; }
    try {
      const target = guards.resolveReal(file);
      if (!target || !guards.insideWorkspace(target)) { failed.push(rel); continue; }
      const st = await fs.promises.stat(target);
      if (!st.isFile() || st.size > MAX_FILE_SIZE) { failed.push(rel); continue; }
      const text = await fs.promises.readFile(target, 'utf8');
      if (text.includes('\0')) { failed.push(rel); continue; }
      const arr = text.split('\n');
      let n = 0;
      for (const ln of wanted) {
        if (ln > arr.length) { skipped++; continue; }
        const after = replaceLine(arr[ln - 1], p.reTest, p.reGlobal, p.replacement, p.regex);
        if (after === null) { skipped++; continue; }
        if (after !== arr[ln - 1]) { arr[ln - 1] = after; n++; }
      }
      if (n) { await writeAtomic(target, arr.join('\n'), st.mode & 0o777); files++; lines += n; }
    } catch { failed.push(rel); }
  }
  return { success: true, files, lines, skipped, failed };
}

function register({ getRoot, getSsh, getExtraRoots }) {
  ipcMain.handle('search:files', async () => {
    const root = getRoot();
    return root ? { root, files: await listFiles(root) } : { root: '', files: [] };
  });
  // İstek kimliği (id): yeni arama eskisini iptal eder; search:cancel ile de iptal edilebilir.
  const active = new Map(); // id -> AbortController
  ipcMain.handle('search:text', async (_e, opts) => {
    const root = getRoot();
    const ssh = !root && typeof getSsh === 'function' ? getSsh() : null;
    const remote = !!(ssh && ssh.fs && ssh.fs.searchText && ssh.activeHostId && ssh.activeHostId());
    if ((!root && !remote) || !opts || typeof opts !== 'object') return { results: [], truncated: false };
    const id = typeof opts.id === 'string' && opts.id.length <= 40 ? opts.id : '';
    for (const a of active.values()) a.abort();
    active.clear();
    const ac = new AbortController();
    if (id) active.set(id, ac);
    try {
      // Uzak çalışma alanı: yalnız düz metin (regex uzak içerikte kapalı), bütçeli SFTP gezintisi (ssh-search.cjs)
      if (remote) {
        if (opts.regex) return { results: [], truncated: false, error: 'remote-regex' };
        return await ssh.fs.searchText({ query: opts.query, caseSensitive: !!opts.caseSensitive, wholeWord: !!opts.wholeWord, include: opts.include, exclude: opts.exclude, signal: ac.signal });
      }
      const base = { query: opts.query, regex: !!opts.regex, caseSensitive: !!opts.caseSensitive, wholeWord: !!opts.wholeWord, include: opts.include, exclude: opts.exclude, signal: ac.signal };
      const first = await searchText(root, { ...base, maxResults: 300 });
      // Çoklu klasör (G69): ek köklerde de aranır; sonuç yolu `<kök adı>/<göreli yol>` (toplam 300 sınırı korunur)
      const extras = typeof getExtraRoots === 'function' && !first.cancelled ? getExtraRoots() : [];
      for (const ex of Array.isArray(extras) ? extras : []) {
        if (ac.signal.aborted || first.results.length >= 300) { first.truncated = first.truncated || first.results.length >= 300; break; }
        const r2 = await searchText(ex, { ...base, maxResults: 300 - first.results.length });
        const tag = path.basename(ex);
        for (const h of r2.results) first.results.push({ ...h, rel: tag + '/' + h.rel });
        if (r2.truncated) first.truncated = true;
      }
      return first;
    } finally {
      if (active.get(id) === ac) active.delete(id);
    }
  });
  // Akıllı (çok terimli) arama: terimler en çok 8 düz metin; yeni istek eskisini keser (search:text ile aynı kural).
  ipcMain.handle('search:smart', async (_e, opts) => {
    const root = getRoot();
    if (!root || !opts || typeof opts !== 'object') return { results: [], names: [], truncated: false, terms: [] };
    const id = typeof opts.id === 'string' && opts.id.length <= 40 ? opts.id : '';
    for (const a of active.values()) a.abort();
    active.clear();
    const ac = new AbortController();
    if (id) active.set(id, ac);
    try {
      return await searchMulti(root, { terms: opts.terms, caseSensitive: !!opts.caseSensitive, include: opts.include, exclude: opts.exclude, signal: ac.signal });
    } finally {
      if (active.get(id) === ac) active.delete(id);
    }
  });
  // Bul-değiştir: mode 'preview' (diske dokunmaz) | 'apply' (yalnız seçilen satırlar, atomik yazım, çalışma klasörü içinde)
  const guards = createGuards(getRoot);
  ipcMain.handle('search:replace', async (_e, opts) => {
    const root = getRoot();
    if (!root || !opts || typeof opts !== 'object') return { results: [], truncated: false, error: 'invalid' };
    if (opts.mode === 'apply') return applyReplace(root, opts, guards);
    const id = typeof opts.id === 'string' && opts.id.length <= 40 ? opts.id : '';
    for (const a of active.values()) a.abort();
    active.clear();
    const ac = new AbortController();
    if (id) active.set(id, ac);
    try {
      return await previewReplace(root, opts, ac.signal);
    } finally {
      if (active.get(id) === ac) active.delete(id);
    }
  });
  // Tarifler (G35): salt okunur liste (yerleşik + .nova/recipes); hiçbir şey uygulamaz
  require('./struct-search.cjs').register({ getRoot, guards, writeAtomic }); // yapısal arama/değiştirme (G64)
  ipcMain.handle('search:recipes', () => { const r = require('./recipes.cjs'); const l = r.load(getRoot()); return { recipes: [...r.builtins(), ...l.recipes], errors: l.errors }; });
  ipcMain.handle('search:cancel', (_e, id) => {
    const a = active.get(String(id));
    if (a) a.abort();
    return { success: true };
  });
}

module.exports = { register, writeAtomic, scopeFiles, searchText, searchFiles, searchMulti, cleanTerms, previewReplace, applyReplace, listFiles, invalidateFileList, IGNORED };
