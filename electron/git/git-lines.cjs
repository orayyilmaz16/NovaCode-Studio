// Satır bazlı sahneleme/geri alma: saf yama üretimi (git çağırmaz, test edilebilir).
// Girdi `git-hunks.cjs` `parseHunks` bloklarıdır (-U0). Renderer yama göndermez; yalnız hangi blokta hangi satırların seçildiği gelir.
// Üretilen yama ana süreçte geçici dosyaya yazılır, `git apply --check` ile doğrulanır ve ancak sonra uygulanır.
//
// Modlar (hepsi aynı -U0 farkından çıkar):
//   stage   : fark indeks → çalışma ağacı; yama ileri yönde indekse uygulanır (--cached).
//   unstage : fark HEAD → indeks; yama TERS yönde indekse uygulanır (--cached -R).
//   discard : fark indeks → çalışma ağacı; yama TERS yönde çalışma ağacına uygulanır (-R). Geri alınamaz: arayüz onay ister.
// Seçilmeyen satırlar yamada bağlam (' ') olur ya da yamaya hiç girmez; böylece yalnız seçilenler değişir.

const { MAX_HUNKS } = require('./git-hunks.cjs');

const MAX_SELECTED_LINES = 20000;
// Dosya adı `---`/`+++` başlıklarına yazılır; tırnak/ters bölü/denetim karakteri git'te alıntılanır ve burada desteklenmez.
const SAFE_NAME = /^[^"\\\u0000-\u001f\u007f]+$/;

const toIndexList = (v, max) => {
  if (v === undefined) return [];
  if (!Array.isArray(v) || v.length > MAX_SELECTED_LINES) return null;
  const seen = new Set();
  for (const n of v) {
    if (!Number.isInteger(n) || n < 0 || n >= max || seen.has(n)) return null;
    seen.add(n);
  }
  return [...seen].sort((a, b) => a - b);
};

/**
 * Seçimi doğrular: [{ h, r?: number[], a?: number[] }] (h blok numarası, r kaldırılan, a eklenen satır numaraları).
 * Dönüş: { ok: true, picks: Map<blok, { r: Set, a: Set }> } ya da { ok: false, error }.
 */
function normalizeSelection(hunks, selection) {
  if (!Array.isArray(selection) || selection.length === 0 || selection.length > MAX_HUNKS) return { ok: false, error: 'invalid-selection' };
  const picks = new Map();
  let total = 0;
  for (const s of selection) {
    if (!s || typeof s !== 'object' || !Number.isInteger(s.h) || s.h < 0 || s.h >= hunks.length || picks.has(s.h)) return { ok: false, error: 'invalid-selection' };
    const h = hunks[s.h];
    const r = toIndexList(s.r, h.removed.length);
    const a = toIndexList(s.a, h.added.length);
    if (!r || !a) return { ok: false, error: 'invalid-selection' };
    total += r.length + a.length;
    if (total > MAX_SELECTED_LINES) return { ok: false, error: 'invalid-selection' };
    if (r.length + a.length === 0) continue; // boş seçim: blok atlanır
    picks.set(s.h, { r: new Set(r), a: new Set(a) });
  }
  if (picks.size === 0) return { ok: false, error: 'no-selection' };
  return { ok: true, picks };
}

const hdr = (start, count) => `${start}${count === 1 ? '' : ',' + count}`;

/**
 * Seçilen satırlardan tek dosyalık yama üretir. Dönüş: { ok: true, patch, lines } ya da { ok: false, error }.
 * `lines`: seçilen satır sayısı (arayüz ve test için).
 */
function buildLinePatch(relPath, hunks, selection, mode) {
  if (mode !== 'stage' && mode !== 'unstage' && mode !== 'discard') return { ok: false, error: 'invalid-mode' };
  if (typeof relPath !== 'string' || !relPath || !SAFE_NAME.test(relPath)) return { ok: false, error: 'unsupported-path' };
  const sel = normalizeSelection(hunks, selection);
  if (!sel.ok) return sel;
  const forward = mode === 'stage';
  const out = [`diff --git a/${relPath} b/${relPath}`, `--- a/${relPath}`, `+++ b/${relPath}`];
  let delta = 0; // önceki yama bloklarının (yamanın kendi yönünde) satır farkı
  let selected = 0;
  const order = [...sel.picks.keys()].sort((x, y) => x - y);
  for (const hi of order) {
    const h = hunks[hi];
    const p = sel.picks.get(hi);
    selected += p.r.size + p.a.size;
    const body = [];
    if (forward) {
      // Eski taraf (indeks): tüm kaldırılan satırlar. Seçilen '-', seçilmeyen bağlam. Yeni taraf: bağlam + seçilen eklemeler.
      h.removed.forEach((l, i) => body.push((p.r.has(i) ? '-' : ' ') + l));
      h.added.forEach((l, i) => { if (p.a.has(i)) body.push('+' + l); });
    } else {
      // Ters uygulama: yeni taraf mevcut durumdur (tüm eklenen satırlar). Geri getirilecek (seçilen kaldırılan) satırlar '-',
      // seçilen eklenenler '+', seçilmeyen eklenenler bağlam. Seçilmeyen kaldırılanlar yamaya girmez (geri getirilmez).
      h.removed.forEach((l, i) => { if (p.r.has(i)) body.push('-' + l); });
      h.added.forEach((l, i) => body.push((p.a.has(i) ? '+' : ' ') + l));
    }
    const oldCount = body.filter((l) => l[0] !== '+').length;
    const newCount = body.filter((l) => l[0] !== '-').length;
    let oldStart;
    let newStart;
    if (forward) {
      const pos = (h.oldLines === 0 ? h.oldStart + 1 : h.oldStart) + delta;
      oldStart = h.oldStart; // eski taraf kaynak dosyanın numaralaması (sıfır satırda "önceki satır" kuralı farktan gelir)
      newStart = newCount === 0 ? pos - 1 : pos;
    } else {
      // Mevcut durumun numaralaması (yeni taraf) farktaki newStart'tır; eski taraf, önceki blokların etkisiyle kayar
      const pos = (h.newLines === 0 ? h.newStart + 1 : h.newStart) + delta;
      newStart = h.newStart;
      oldStart = oldCount === 0 ? pos - 1 : pos;
    }
    out.push(`@@ -${hdr(oldStart, oldCount)} +${hdr(newStart, newCount)} @@`);
    out.push(...body);
    delta += forward ? newCount - oldCount : oldCount - newCount;
  }
  return { ok: true, patch: out.join('\n') + '\n', lines: selected };
}

module.exports = { buildLinePatch, normalizeSelection, MAX_SELECTED_LINES };
