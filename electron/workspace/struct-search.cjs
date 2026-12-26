'use strict';
// Yapısal arama/değiştirme (G64): sözdizimi ağacı (AST) tabanlı, örnekle desen. Çözümleyici prettier'in YEREL ayrıştırıcıları (babel / typescript; yeni bağımlılık yok, ağ yok).
// Desen = bir kod parçası; `$AD` tek düğümü, `$$$AD` bir listeyi (argümanlar, deyimler…) yakalar. Örn. `console.log($$$ARGS)`, `try { $$$B } catch ($E) {}`, `$A == $B`.
// Değiştirme şablonunda aynı adlar kullanılır: `logger.debug($$$ARGS)`. Uygulamada her dosya yeniden ayrıştırılır; sonuç dosya artık ayrıştırılamıyorsa o dosya YAZILMAZ.
// Not: `prettier.__debug.parse` iç (belgelenmemiş) bir API'dir; prettier sürümü değişirse `struct-search.test.cjs` bunu yakalar.
const path = require('path');
const fs = require('fs');

const MAX_PATTERN = 500;
const MAX_REPLACEMENT = 2000;
const MAX_MATCHES = 500;
const MAX_FILES = 3000;
const MAX_FILE_SIZE = 512 * 1024;
const TS_EXT = /\.(?:ts|tsx|mts|cts)$/i;
const SRC_EXT = /\.(?:[cm]?jsx?|[cm]?tsx?)$/i;
const SKIP = new Set(['start', 'end', 'loc', 'range', 'extra', 'comments', 'leadingComments', 'trailingComments', 'innerComments', 'tokens', 'errors', 'parent']);
const META = /^\$(\$\$)?([A-Z_][A-Z0-9_]*)$/;

let prettier = null;
async function parse(text, parser) {
  prettier = prettier || require('prettier');
  const r = await prettier.__debug.parse(text, { parser }, {});
  return r.ast;
}
const parserFor = (file) => (TS_EXT.test(file) ? 'typescript' : 'babel');
const range = (n) => (Array.isArray(n.range) ? n.range : [n.start, n.end]);
const isNode = (v) => v && typeof v === 'object' && typeof v.type === 'string';

/** { name, rest } ya da null: düğüm bir üst-değişken mi (Identifier ya da onu saran ExpressionStatement). */
function metaOf(n) {
  if (!isNode(n)) return null;
  const id = n.type === 'ExpressionStatement' && isNode(n.expression) ? n.expression : n;
  if (id.type !== 'Identifier') return null;
  const m = META.exec(id.name);
  return m ? { name: m[2], rest: !!m[1] } : null;
}

function same(a, b) { return (a == null && b == null) || a === b; }

function matchNode(p, n, caps, text) {
  const mv = metaOf(p);
  if (mv && !mv.rest) {
    if (!isNode(n)) return false;
    const prev = caps.get(mv.name);
    const [s, e] = range(n);
    if (prev) return prev.text === text.slice(s, e);
    caps.set(mv.name, { nodes: [n], text: text.slice(s, e) });
    return true;
  }
  if (Array.isArray(p) || Array.isArray(n)) {
    const pa = Array.isArray(p) ? p : (p == null ? [] : null);
    const na = Array.isArray(n) ? n : (n == null ? [] : null);
    if (!pa || !na) return false;
    const ri = pa.findIndex((x) => { const m = metaOf(x); return m && m.rest; });
    if (ri < 0) {
      if (pa.length !== na.length) return false;
      return pa.every((x, i) => matchNode(x, na[i], caps, text));
    }
    const pre = pa.slice(0, ri); const post = pa.slice(ri + 1);
    if (na.length < pre.length + post.length) return false;
    if (!pre.every((x, i) => matchNode(x, na[i], caps, text))) return false;
    if (!post.every((x, i) => matchNode(x, na[na.length - post.length + i], caps, text))) return false;
    const mid = na.slice(pre.length, na.length - post.length);
    const name = metaOf(pa[ri]).name;
    const midText = mid.length ? text.slice(range(mid[0])[0], range(mid[mid.length - 1])[1]) : '';
    const prev = caps.get(name);
    if (prev) return prev.text === midText;
    caps.set(name, { nodes: mid, text: midText });
    return true;
  }
  if (isNode(p) || isNode(n)) {
    if (!isNode(p) || !isNode(n) || p.type !== n.type) return false;
    const keys = new Set([...Object.keys(p), ...Object.keys(n)].filter((k) => !SKIP.has(k)));
    for (const k of keys) {
      if (k === 'raw') continue;
      if (!matchNode(p[k], n[k], caps, text)) return false;
    }
    return true;
  }
  if (p && typeof p === 'object' && n && typeof n === 'object') return JSON.stringify(p) === JSON.stringify(n); // RegExp/bigint gibi düz nesneler
  return same(p, n);
}

/** Deseni ayrıştırır: tek ifade ya da tek deyim; çok deyimli desen desteklenmez. */
async function compilePattern(src, parser) {
  const text = String(src == null ? '' : src).trim();
  if (!text || text.length > MAX_PATTERN) return { error: 'invalid-pattern' };
  let ast;
  try { ast = await parse(text, parser); } catch { return { error: 'pattern-syntax' }; }
  const body = ast && ast.program ? ast.program.body : ast && ast.body;
  if (!Array.isArray(body) || body.length !== 1) return { error: 'pattern-single' };
  let root = body[0];
  if (root.type === 'ExpressionStatement' && !/;\s*$/.test(text) && !metaOf(root)) root = root.expression;
  if (metaOf(root)) return { error: 'pattern-too-generic' }; // yalnız `$X` her şeyi eşler
  const words = [...text.replace(/\$\$?\$?[A-Z_][A-Z0-9_]*/g, ' ').matchAll(/[A-Za-z_][\w]*/g)].map((m) => m[0]).filter((w) => !['var', 'let', 'const', 'function', 'return', 'if', 'else', 'try', 'catch', 'finally', 'new', 'for', 'while', 'async', 'await', 'class'].includes(w));
  return { root, words: [...new Set(words)] };
}

function* walk(node) {
  if (Array.isArray(node)) { for (const x of node) yield* walk(x); return; }
  if (!isNode(node)) return;
  yield node;
  for (const [k, v] of Object.entries(node)) { if (!SKIP.has(k) && v && typeof v === 'object') yield* walk(v); }
}

const lineOf = (text, pos) => { let n = 1; for (let i = 0; i < pos; i++) if (text.charCodeAt(i) === 10) n++; return n; };

/** Bir metindeki tüm eşleşmeler (dıştakiler önce; başka eşleşmenin içindekiler `nested: true`). */
async function findMatches(text, parser, pat) {
  if (!pat.words.every((w) => text.includes(w))) return [];
  let ast;
  try { ast = await parse(text, parser); } catch { return []; }
  const out = [];
  for (const node of walk(ast)) {
    if (node.type !== pat.root.type) continue;
    const caps = new Map();
    if (!matchNode(pat.root, node, caps, text)) continue;
    const [s, e] = range(node);
    out.push({ start: s, end: e, caps, nested: out.some((o) => !o.nested && s >= o.start && e <= o.end) });
    if (out.length >= MAX_MATCHES) break;
  }
  return out;
}

function build(template, caps) {
  let bad = null;
  const s = template.replace(/\$\$\$([A-Z_][A-Z0-9_]*)|\$([A-Z_][A-Z0-9_]*)/g, (_m, a, b) => { const c = caps.get(a || b); if (!c) { bad = a || b; return ''; } return c.text; });
  return bad ? { error: 'unknown-capture', name: bad } : { text: s };
}

/** Dosya içeriğine seçili eşleşmeleri uygular (dıştakiler; iç içe olanlar atlanır). Sonuç ayrıştırılamıyorsa null. */
async function rewrite(text, parser, pat, replacement, onlyLines) {
  const ms = (await findMatches(text, parser, pat)).filter((m) => !m.nested && (!onlyLines || onlyLines.has(lineOf(text, m.start))));
  if (!ms.length) return { text, count: 0 };
  let out = ''; let last = 0;
  for (const m of ms) {
    const b = build(replacement, m.caps);
    if (b.error) return { error: b.error, name: b.name };
    out += text.slice(last, m.start) + b.text; last = m.end;
  }
  out += text.slice(last);
  try { await parse(out, parser); } catch { return { error: 'result-syntax' }; }
  return { text: out, count: ms.length };
}

const firstLine = (s) => { const l = String(s).split('\n')[0]; return l.length > 160 ? l.slice(0, 160) + '…' : l; };

async function eachFile(root, { include, exclude }, signal, fn) {
  const S = require('./search.cjs');
  const { SECRET, IGNORED } = require('./search-rules.cjs');
  const all = await S.listFiles(root, signal);
  const files = S.scopeFiles(root, all, include || '', exclude || '').filter((f) => SRC_EXT.test(f) && !SECRET.test(f) && !path.relative(root, f).split(path.sep).some((s) => IGNORED.has(s))).slice(0, MAX_FILES);
  for (const f of files) {
    if (signal && signal.aborted) break;
    let st; try { st = await fs.promises.stat(f); } catch { continue; }
    if (!st.isFile() || st.size > MAX_FILE_SIZE) continue;
    let text; try { text = await fs.promises.readFile(f, 'utf8'); } catch { continue; }
    if (text.includes('\0')) continue;
    if (await fn(f, text, st) === false) break;
  }
}

/** Önizleme: dosya/satır/eşleşme + (şablon varsa) değiştirme sonucu. Diske dokunmaz. */
async function preview(root, o, signal) {
  const replacement = typeof o.replacement === 'string' ? o.replacement.slice(0, MAX_REPLACEMENT) : null;
  const pats = {};
  const results = []; let total = 0; let truncated = false; let error = '';
  for (const parser of ['babel', 'typescript']) { const c = await compilePattern(o.pattern, parser); if (c.error) { if (parser === 'babel') { error = c.error; } } else pats[parser] = c; }
  if (!Object.keys(pats).length) return { results: [], total: 0, truncated: false, error: error || 'invalid-pattern' };
  await eachFile(root, o, signal, async (file, text) => {
    const parser = parserFor(file); const pat = pats[parser];
    if (!pat) return true;
    const ms = await findMatches(text, parser, pat);
    for (const m of ms) {
      if (m.nested) continue;
      if (total >= MAX_MATCHES) { truncated = true; return false; }
      const item = { path: file, rel: path.relative(root, file).split(path.sep).join('/'), line: lineOf(text, m.start), text: firstLine(text.slice(m.start, m.end)) };
      if (replacement !== null) { const b = build(replacement, m.caps); if (b.error) { error = b.error; return false; } item.after = firstLine(b.text); }
      results.push(item); total++;
    }
    return true;
  });
  return { results, total, truncated, error };
}

/** Uygula: yalnız seçilen satırlardaki eşleşmeler; her dosya yeniden ayrıştırılır, sonuç geçersizse yazılmaz. */
async function apply(root, o, guards, writeAtomic) {
  const replacement = typeof o.replacement === 'string' ? o.replacement.slice(0, MAX_REPLACEMENT) : null;
  if (replacement === null) return { success: false, error: 'no-replacement' };
  const sel = Array.isArray(o.selection) ? o.selection.slice(0, 2000) : [];
  const out = { success: true, files: 0, matches: 0, failed: [] };
  const comp = {};
  for (const item of sel) {
    const file = item && item.path;
    const lines = new Set(Array.isArray(item && item.lines) ? item.lines.filter((n) => Number.isInteger(n) && n > 0) : []);
    if (typeof file !== 'string' || !lines.size) continue;
    const rel = guards.isValidPath(file) ? path.relative(root, path.resolve(file)) : '';
    const { SECRET, IGNORED } = require('./search-rules.cjs');
    if (!rel || !SRC_EXT.test(file) || SECRET.test(file) || rel.split(path.sep).some((s) => IGNORED.has(s)) || !guards.insideWorkspace(file)) { out.failed.push(rel || '?'); continue; }
    try {
      const target = guards.resolveReal(file);
      if (!target || !guards.insideWorkspace(target)) { out.failed.push(rel); continue; }
      const st = await fs.promises.stat(target);
      if (!st.isFile() || st.size > MAX_FILE_SIZE) { out.failed.push(rel); continue; }
      const text = await fs.promises.readFile(target, 'utf8');
      const parser = parserFor(target);
      comp[parser] = comp[parser] || await compilePattern(o.pattern, parser);
      if (comp[parser].error) { out.failed.push(rel); continue; }
      const r = await rewrite(text, parser, comp[parser], replacement, lines);
      if (r.error) { out.failed.push(rel + ' (' + r.error + ')'); continue; }
      if (r.count && r.text !== text) { await writeAtomic(target, r.text, st.mode & 0o777); out.files++; out.matches += r.count; }
    } catch { out.failed.push(rel); }
  }
  return out;
}

function register({ getRoot, guards, writeAtomic }) {
  const { ipcMain } = require('electron');
  let cur = null;
  ipcMain.handle('search:structural', async (_e, opts) => {
    const root = getRoot();
    if (!root || !opts || typeof opts !== 'object' || typeof opts.pattern !== 'string') return { results: [], total: 0, truncated: false, error: 'invalid' };
    if (opts.mode === 'apply') {
      if (opts.confirmed !== true) return { success: false, error: 'not-confirmed' };
      return apply(root, opts, guards, writeAtomic);
    }
    if (cur) cur.abort();
    const ac = new AbortController(); cur = ac;
    try { return await preview(root, { pattern: opts.pattern, replacement: typeof opts.replacement === 'string' ? opts.replacement : null, include: typeof opts.include === 'string' ? opts.include.slice(0, 300) : '', exclude: typeof opts.exclude === 'string' ? opts.exclude.slice(0, 300) : '' }, ac.signal); } finally { if (cur === ac) cur = null; }
  });
}

module.exports = { register, preview, apply, findMatches, compilePattern, rewrite, parse, MAX_PATTERN, MAX_REPLACEMENT };
