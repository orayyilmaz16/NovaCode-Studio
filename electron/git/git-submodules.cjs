'use strict';
// Alt modül (submodule) ve Git LFS görünürlüğü (GT9): saf ayrıştırıcılar (komut çalıştırmaz). Salt okunur; yol/ad yalnız gösterilir.
const CAP = 100;
const STATES = { '': 'ok', ' ': 'ok', '-': 'uninitialized', '+': 'modified', U: 'conflict' };

/** `git submodule status` çıktısı: `<durum><sha> <yol> (<describe>)`. Çağıran çıktıyı trim ettiyse ilk satırın durum boşluğu düşmüş olur: durum yoksa "güncel" sayılır. Bozuk satır atlanır; en çok 100 kayıt. */
function parseSubmoduleStatus(out) {
  const res = [];
  for (const line of String(out || '').split('\n')) {
    const m = /^([ +\-U]?)([0-9a-f]{7,64}) (.+?)(?: \((.*)\))?$/.exec(line.replace(/\r$/, ''));
    if (!m) continue;
    res.push({ path: m[3].slice(0, 300), sha: m[2].slice(0, 8), state: STATES[m[1]], describe: (m[4] || '').slice(0, 80) });
    if (res.length >= CAP) break;
  }
  return res;
}

/** .gitattributes içinden `filter=lfs` kalıpları (yorum/boş satır atlanır, en çok 30, kalıp 120 karakter). */
function parseLfsPatterns(text) {
  const out = [];
  for (const raw of String(text || '').split('\n')) {
    const line = raw.trim();
    if (!line || line[0] === '#') continue;
    const parts = line.split(/\s+/);
    if (parts.slice(1).some((a) => a === 'filter=lfs')) out.push(parts[0].slice(0, 120));
    if (out.length >= 30) break;
  }
  return out;
}

module.exports = { parseSubmoduleStatus, parseLfsPatterns, CAP };
