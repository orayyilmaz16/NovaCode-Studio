// Dal karşılaştırma ve commit şablonu için saf yardımcılar (git çıktısı ayrıştırma). Elektron/IPC bilmez; birim testlenir.
const MAX_FILES = 200;
const MAX_COMMITS = 50;
const MAX_TEMPLATE = 16 * 1024;

/** `git diff --name-status -z -M` çıktısı: "M\0yol\0", yeniden adlandırmada "R100\0eski\0yeni\0". */
function parseNameStatus(out, max = MAX_FILES) {
  const t = String(out || '').split('\0');
  const files = [];
  let truncated = false;
  for (let i = 0; i < t.length;) {
    const st = t[i++];
    if (!st) continue;
    const letter = st[0];
    const renamed = letter === 'R' || letter === 'C';
    const first = t[i++];
    const second = renamed ? t[i++] : undefined;
    const p = renamed ? second : first;
    if (!p) continue;
    if (files.length >= max) { truncated = true; break; }
    const f = { status: letter, path: p };
    if (renamed && first) f.orig = first;
    files.push(f);
  }
  return { files, truncated };
}

/** `git rev-list --left-right --count base...head` → { behind, ahead } (soldaki yalnız base'de, sağdaki yalnız head'de). */
function parseLeftRight(out) {
  const [behind, ahead] = String(out || '').trim().split(/\s+/).map((n) => Number(n) || 0);
  return { behind: behind || 0, ahead: ahead || 0 };
}

/** `--pretty=format:%h%x1f%an%x1f%ar%x1f%s` satırları. */
function parseCommits(out, max = MAX_COMMITS) {
  return String(out || '').split('\n').filter(Boolean).slice(0, max).map((l) => {
    const [hash, author, when, ...s] = l.split('\x1f');
    return { hash, author, when, subject: s.join('\x1f') };
  }).filter((c) => c.hash);
}

/** Git'in commit şablonunu işlerken yaptığı gibi: '#' ile başlayan satırlar atılır, uçtaki boşluk kırpılır. */
function cleanTemplate(text) {
  if (typeof text !== 'string' || text.includes('\0') || text.length > MAX_TEMPLATE) return '';
  return text.replace(/\r\n?/g, '\n').split('\n').filter((l) => !l.startsWith('#')).join('\n').replace(/\s+$/, '');
}

module.exports = { parseNameStatus, parseLeftRight, parseCommits, cleanTemplate, MAX_FILES, MAX_COMMITS, MAX_TEMPLATE };
