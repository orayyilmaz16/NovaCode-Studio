'use strict';
// Ajan `run_command` etkilerinin izlenmesi (kontrol noktası genişlemesi): komuttan ÖNCE git deposundaki izlenen + izlenmeyen (gitignore dışı) dosyaların
// durum özeti (boyut + mtime) ve eski içeriği alınır (izlenenler `git stash create` görüntüsünden, izlenmeyen küçük metinler doğrudan), komuttan SONRA değişen/oluşan/silinen dosyalar
// `checkpoints.recordBefore` ile kontrol noktasına yazılır; böylece "bu adımdan öncesine dön" komutun dosya etkilerini de geri alır. Git geçmişi (commit/dal) GERİ ALINMAZ:
// HEAD ve dal değişimi yalnız raporlanır (geri alma komutu önerilir; otomatik reset yok). Git deposu değilse izleme yoktur. Yalnız git/ls-files/show/stash create çalışır (kabuksuz, güvenli env);
// stash create nesne veritabanına yalnız sarkık (dangling) bir commit yazar, çalışma ağacı/dizin/dal değişmez. Kapsayıcıda çalışan komutlar da bağlı klasörü değiştirdiğinden aynı şekilde izlenir.
// Test: scripts/tests/cmd-effects.test.cjs
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const { safeEnv } = require('../security/paths.cjs');

const MAX_FILES = 20000;
const MAX_PRE_TEXT = 256 * 1024; // izlenmeyen dosyanın önceden okunacak en büyük boyutu
const MAX_PRE_TOTAL = 8 * 1024 * 1024;
const MAX_CHANGED = 200;
const GIT_ENV = { GIT_AUTHOR_NAME: 'nova', GIT_AUTHOR_EMAIL: 'nova@localhost', GIT_COMMITTER_NAME: 'nova', GIT_COMMITTER_EMAIL: 'nova@localhost', GIT_TERMINAL_PROMPT: '0', GIT_OPTIONAL_LOCKS: '0' };

function git(cwd, args, { raw = false, timeout = 15000 } = {}) {
  return new Promise((resolve) => {
    execFile('git', args, { cwd, env: { ...safeEnv(), ...GIT_ENV }, timeout, maxBuffer: 64 * 1024 * 1024, windowsHide: true, encoding: raw ? 'buffer' : 'utf8' }, (err, stdout) => resolve(err ? null : stdout));
  });
}

async function manifest(root) {
  const out = await git(root, ['ls-files', '-z', '--cached', '--others', '--exclude-standard']);
  if (out === null) return null;
  const names = [...new Set(out.split('\0').filter(Boolean))].slice(0, MAX_FILES);
  const m = new Map();
  for (const rel of names) {
    try { const st = fs.statSync(path.join(root, rel)); if (st.isFile()) m.set(rel, { size: st.size, mtime: Math.round(st.mtimeMs) }); } catch { /* silinmiş */ }
  }
  return m;
}

/** Komuttan önce çağrılır; git deposu değilse ya da başarısızsa null döner (izleme yok). */
async function begin(root) {
  const top = await git(root, ['rev-parse', '--show-toplevel']);
  if (top === null) return null;
  const files = await manifest(root);
  if (!files) return null;
  const head = ((await git(root, ['rev-parse', 'HEAD'])) || '').trim();
  const branch = ((await git(root, ['rev-parse', '--abbrev-ref', 'HEAD'])) || '').trim();
  const stash = ((await git(root, ['stash', 'create'])) || '').trim(); // boş: izlenen değişiklik yok → HEAD içeriği
  const tracked = new Set(((await git(root, ['ls-files', '-z'])) || '').split('\0').filter(Boolean));
  const pre = new Map(); let total = 0; // izlenmeyen dosyaların eski içeriği
  for (const [rel, st] of files) {
    if (tracked.has(rel) || st.size > MAX_PRE_TEXT || total + st.size > MAX_PRE_TOTAL) continue;
    try { const b = fs.readFileSync(path.join(root, rel)); if (!b.includes(0)) { pre.set(rel, b.toString('utf8')); total += st.size; } } catch { /* okunamadı */ }
  }
  return { root, files, head, branch, base: stash || head, tracked, pre };
}

async function beforeText(s, rel) {
  if (s.tracked.has(rel)) {
    const b = await git(s.root, ['show', `${s.base}:${rel}`], { raw: true });
    if (b === null || b.includes(0) || b.length > 1024 * 1024) return { skipped: true };
    return { text: b.toString('utf8') };
  }
  return s.pre.has(rel) ? { text: s.pre.get(rel) } : { skipped: true };
}

/** Komuttan sonra çağrılır: değişen dosyaları kontrol noktasına yazar. `rec(abs, before|null, skipped)` → checkpoints.recordBefore. Özet döner. */
async function end(s, rec) {
  if (!s) return null;
  const after = await manifest(s.root);
  if (!after) return null;
  const changed = []; const created = []; const deleted = [];
  for (const [rel, st] of after) {
    const b = s.files.get(rel);
    if (!b) created.push(rel); else if (b.size !== st.size || b.mtime !== st.mtime) changed.push(rel);
  }
  for (const rel of s.files.keys()) if (!after.has(rel)) deleted.push(rel);
  let recorded = 0; let skipped = 0;
  for (const rel of [...changed, ...deleted].slice(0, MAX_CHANGED)) {
    const bt = await beforeText(s, rel);
    if (bt.skipped) { skipped++; rec(path.join(s.root, rel), null, true); } else { recorded++; rec(path.join(s.root, rel), bt.text, false); }
  }
  for (const rel of created.slice(0, MAX_CHANGED)) { recorded++; rec(path.join(s.root, rel), null, false); } // yoktu → geri almada silinir
  const head = ((await git(s.root, ['rev-parse', 'HEAD'])) || '').trim();
  const branch = ((await git(s.root, ['rev-parse', '--abbrev-ref', 'HEAD'])) || '').trim();
  return { changed, created, deleted, recorded, skipped, truncated: changed.length + deleted.length + created.length > MAX_CHANGED, headFrom: s.head, headTo: head, headMoved: !!s.head && !!head && s.head !== head, branchFrom: s.branch, branchTo: branch, branchMoved: !!s.branch && !!branch && s.branch !== branch };
}

/** Modele ve kullanıcıya gösterilen kısa not (dosya etkisi + geri alma ipucu); etki yoksa boş. */
function note(r) {
  if (!r) return '';
  const n = r.changed.length + r.created.length + r.deleted.length;
  const lines = [];
  if (n) lines.push(`[komut etkisi] ${r.changed.length} değişti, ${r.created.length} oluştu, ${r.deleted.length} silindi${r.truncated ? ' (liste kısaltıldı)' : ''}; kontrol noktasına yazıldı (geri alınabilir)${r.skipped ? `, ${r.skipped} dosya atlandı (ikili/büyük)` : ''}.`);
  if (r.headMoved) lines.push(`[git] HEAD ${r.headFrom.slice(0, 8)} → ${r.headTo.slice(0, 8)} (commit/dal değişti). Git geçmişi otomatik geri alınmaz; gerekirse: git reset --soft ${r.headFrom.slice(0, 8)}`);
  if (r.branchMoved) lines.push(`[git] dal ${r.branchFrom} → ${r.branchTo}`);
  return lines.join('\n');
}

module.exports = { begin, end, note, MAX_CHANGED };
