'use strict';
// Uzak (SFTP) çalışma alanında düz metin arama. Yerel aramanın (workspace/search.cjs) güvenlik kurallarını paylaşır:
//  • Yalnız düz metin (regex yok: uzak içerikte ReDoS ve uzun CPU riski); yalnız etkin uzak klasörün altı, sembolik bağ izlenmez.
//  • Sert bütçe: dosya, klasör, tek dosya boyutu, toplam okunan bayt ve süre; aşılırsa `partial: true` ile kısmi sonuç döner.
//  • Dosya kapsamı (dahil/hariç glob, yerel aramayla aynı süzgeç): yalnız zaten gezilen dosya adlarını eler, yeni yol üretmez, okuma/bayt bütçesinden önce uygulanır.
//  • Gizli dosya adları ve ikili uzantılar atlanır (search-rules.cjs). Okunan içerik makineden çıkmaz, yalnız eşleşen satır (≤200 karakter) arayüze gider.
const path = require('path');
const { IGNORED, BINARY_EXT, SECRET } = require('../workspace/search-rules.cjs');
const { makeScopeFilter } = require('../workspace/search-glob.cjs');

const S_IFMT = 0o170000;
const S_IFDIR = 0o040000;
const S_IFREG = 0o100000;
const LIMITS = { files: 1500, dirs: 800, fileBytes: 256 * 1024, totalBytes: 12 * 1024 * 1024, ms: 20000, parallel: 4 };

/**
 * @param {object} o
 * @param {(method:string, ...args:any[]) => Promise<any>} o.call  SFTP çağrısı (readdir/readFile)
 * @param {string} o.root     etkin uzak klasör (POSIX)
 * @param {(p:string)=>string} o.virtualPath  POSIX yol -> ssh://… sanal yol
 */
async function searchRemote({ call, root, virtualPath, query, caseSensitive = false, wholeWord = false, include = '', exclude = '', signal, maxResults = 300, limits = {}, now = Date.now }) {
  const L = { ...LIMITS, ...limits };
  if (typeof query !== 'string' || !query || query.length > 300) return { results: [], truncated: false };
  const needle = caseSensitive ? query : query.toLowerCase();
  const word = wholeWord ? new RegExp(`(^|[^\\w])${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\w])`, caseSensitive ? '' : 'i') : null;
  const keep = makeScopeFilter(typeof include === 'string' ? include : '', typeof exclude === 'string' ? exclude : '');
  const until = now() + L.ms;
  const results = [];
  let truncated = false, partial = false, files = 0, dirs = 0, bytes = 0;
  const stop = () => (signal && signal.aborted) || truncated;
  const over = () => { if (now() > until || files >= L.files || dirs >= L.dirs || bytes >= L.totalBytes) { partial = true; return true; } return false; };

  const scanFile = async (full, size) => {
    if (size > L.fileBytes || over()) return;
    let buf;
    try { buf = await call('readFile', full); } catch { return; }
    bytes += buf.length;
    for (let i = 0, n = Math.min(buf.length, 8000); i < n; i++) if (buf[i] === 0) return;
    const lines = buf.toString('utf8').split('\n');
    for (let i = 0; i < lines.length && !truncated; i++) {
      const hay = caseSensitive ? lines[i] : lines[i].toLowerCase();
      if (word ? word.test(lines[i]) : hay.includes(needle)) {
        results.push({ path: virtualPath(full), rel: path.posix.relative(root, full), line: i + 1, text: lines[i].trim().slice(0, 200) });
        if (results.length >= maxResults) truncated = true;
      }
    }
  };

  let level = [root];
  while (level.length && !stop() && !over()) {
    const next = [];
    for (const dir of level) {
      if (stop() || over()) break;
      dirs++;
      let list;
      try { list = await call('readdir', dir); } catch { continue; }
      const todo = [];
      for (const e of list) {
        const name = e.filename;
        if (!name || name === '.' || name === '..' || name.includes('/') || IGNORED.has(name)) continue;
        const kind = e.attrs.mode & S_IFMT;
        const full = dir === '/' ? '/' + name : dir + '/' + name;
        if (kind === S_IFDIR) next.push(full); // sembolik bağlar (S_IFLNK) ve özel dosyalar atlanır
        else if (kind === S_IFREG && !BINARY_EXT.test(name) && !SECRET.test(full) && (!keep || keep(path.posix.relative(root, full)))) { files++; if (files > L.files) { partial = true; break; } todo.push([full, e.attrs.size]); }
      }
      for (let i = 0; i < todo.length && !stop(); i += L.parallel) await Promise.all(todo.slice(i, i + L.parallel).map(([f, s]) => scanFile(f, s)));
    }
    level = next;
  }
  results.sort((a, b) => a.rel.localeCompare(b.rel) || a.line - b.line);
  return { results, truncated, ...(partial ? { partial: true } : {}), ...(signal && signal.aborted ? { cancelled: true } : {}) };
}

module.exports = { searchRemote, LIMITS };
