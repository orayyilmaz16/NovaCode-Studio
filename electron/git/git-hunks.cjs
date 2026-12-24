// Blok (hunk) bazlı sahneleme: saf mantık (git çağırmaz, test edilebilir).
// Girdi `git diff -U0` çıktısıdır; renderer'dan yama gelmez, yalnız blok numaraları gelir.
// Güvenli tarafta kalınır: emin olunamayan her durumda `supported: false` döner ve arayüz bloğu sunmaz.

const MAX_HUNKS = 500;
const MAX_DIFF_BYTES = 2 * 1024 * 1024;
const HEADER_RE = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/;

const no = (reason) => ({ supported: false, reason, hunks: [], kind: 'modify' });

/**
 * `git diff -U0 [--cached] -- <tek dosya>` çıktısını bloklara ayırır.
 * Desteklenmeyenler: ikili, yeni/silinen dosya, yeniden adlandırma, satır sonu işareti ("\ No newline"), bozuk sayım.
 */
function parseHunks(diffText, opts) {
  const allowWhole = !!(opts && opts.whole); // yeni/silinen dosya (tek blok); satır seçimi için git-lines.cjs destekler
  let kind = 'modify';
  if (typeof diffText !== 'string') return no('invalid');
  if (diffText.length > MAX_DIFF_BYTES) return no('tooLarge');
  if (!diffText.trim()) return { supported: true, reason: '', hunks: [], kind };
  if (diffText.includes('�')) return no('encoding'); // UTF-8 dışı içerik: yeniden yazmak veriyi bozar
  const lines = diffText.split('\n');
  let i = 0;
  // Başlık: yalnız tek dosya ve olağan değişiklik
  for (; i < lines.length && !lines[i].startsWith('@@'); i++) {
    const l = lines[i];
    if (allowWhole && /^new file mode/.test(l)) { kind = 'new'; continue; }
    if (allowWhole && /^deleted file mode/.test(l)) { kind = 'deleted'; continue; }
    if (/^(new file mode|deleted file mode|rename from|rename to|copy from|copy to|similarity index|Binary files|GIT binary patch)/.test(l)) {
      return no(/^(new file|deleted file)/.test(l) ? 'newOrDeleted' : /^(Binary|GIT binary)/.test(l) ? 'binary' : 'renamed');
    }
  }
  const hunks = [];
  while (i < lines.length) {
    const m = HEADER_RE.exec(lines[i]);
    if (!m) {
      if (lines[i] === '' && i === lines.length - 1) break; // sondaki boş parça
      return no('invalid');
    }
    const h = {
      oldStart: Number(m[1]),
      oldLines: m[2] === undefined ? 1 : Number(m[2]),
      newStart: Number(m[3]),
      newLines: m[4] === undefined ? 1 : Number(m[4]),
      removed: [],
      added: []
    };
    i++;
    for (; i < lines.length && !lines[i].startsWith('@@'); i++) {
      const l = lines[i];
      if (l === '' && i === lines.length - 1) continue;
      if (l.startsWith('\\')) return no('noEol'); // "\ No newline at end of file"
      if (l.startsWith('-')) h.removed.push(l.slice(1));
      else if (l.startsWith('+')) h.added.push(l.slice(1));
      else return no('invalid');
    }
    if (h.removed.length !== h.oldLines || h.added.length !== h.newLines) return no('invalid');
    hunks.push(h);
    if (hunks.length > MAX_HUNKS) return no('tooMany');
  }
  if (kind === 'new' && hunks.length > 0 && !(hunks.length === 1 && hunks[0].oldLines === 0)) return no('invalid');
  if (kind === 'deleted' && hunks.length > 0 && !(hunks.length === 1 && hunks[0].newLines === 0)) return no('invalid');
  return { supported: true, reason: '', hunks, kind };
}

/** Metni satırlara böler. Sonda satır sonu yoksa (ve metin boş değilse) null: bu dosya blok modunda desteklenmez. */
function splitLines(text) {
  if (typeof text !== 'string') return null;
  if (text === '') return [];
  if (!text.endsWith('\n')) return null;
  const a = text.split('\n');
  a.pop();
  return a;
}
const joinLines = (lines) => (lines.length ? lines.join('\n') + '\n' : '');

const sameLines = (a, b) => a.length === b.length && a.every((x, k) => x === b[k]);

/**
 * Seçili blokları indeks içeriğine uygular.
 * mode 'stage'  : `git diff` (indeks → çalışma ağacı); indeks satırları, seçili blokların "+" satırlarıyla değişir.
 * mode 'unstage': `git diff --cached` (HEAD → indeks); indeks satırları, seçili blokların "-" satırlarına döner.
 * Dönüş: { ok: true, text } ya da { ok: false, error }. Beklenen satırlar uyuşmazsa 'stale' (dosya arada değişmiş).
 */
function applyHunks(indexText, hunks, indices, mode) {
  if (mode !== 'stage' && mode !== 'unstage') return { ok: false, error: 'invalid-mode' };
  if (!Array.isArray(indices) || indices.length === 0 || indices.length > MAX_HUNKS) return { ok: false, error: 'invalid-indices' };
  const seen = new Set();
  for (const n of indices) {
    if (!Number.isInteger(n) || n < 0 || n >= hunks.length || seen.has(n)) return { ok: false, error: 'invalid-indices' };
    seen.add(n);
  }
  const base = splitLines(indexText);
  if (!base) return { ok: false, error: 'noEol' };
  const lines = base.slice();
  const stage = mode === 'stage';
  // Sondan başa: önceki blokların satır numaraları kaymasın
  const picked = indices.map((n) => hunks[n]).sort((a, b) => (stage ? b.oldStart - a.oldStart : b.newStart - a.newStart));
  for (const h of picked) {
    const count = stage ? h.oldLines : h.newLines;
    const first = stage ? h.oldStart : h.newStart;
    const start = count === 0 ? first : first - 1; // 0 satırlık aralıkta numara "bu satırdan sonra" demektir
    const expect = stage ? h.removed : h.added;
    const put = stage ? h.added : h.removed;
    if (start < 0 || start + count > lines.length || !sameLines(lines.slice(start, start + count), expect)) {
      return { ok: false, error: 'stale' };
    }
    lines.splice(start, count, ...put);
  }
  return { ok: true, text: joinLines(lines) };
}

/** Arayüz için hafif özet (içerik yalnız ilk değişen satırın kısa önizlemesi). */
function summarize(h) {
  const first = h.added[0] ?? h.removed[0] ?? '';
  return {
    oldStart: h.oldStart,
    oldLines: h.oldLines,
    newStart: h.newStart,
    newLines: h.newLines,
    added: h.added.length,
    removed: h.removed.length,
    preview: String(first).replace(/\s+/g, ' ').trim().slice(0, 80)
  };
}

module.exports = { parseHunks, applyHunks, summarize, splitLines, MAX_HUNKS };
