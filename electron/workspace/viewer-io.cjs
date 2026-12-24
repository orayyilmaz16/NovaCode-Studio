'use strict';
// Görüntüleyici G/Ç kanalları: (1) JSON akışlı dizin (json:open/children/value, json-index.cjs), (2) CSV görüntüleyicisinden dosyaya dışa aktarma (viewer:exportCsv).
// Dışa aktarma: renderer yalnız tablo verisini (sütun adları + satırlar, yalnız metin) yollar; CSV'yi ana süreç üretir (RFC 4180 + formül enjeksiyonu önlemi:
// =, +, -, @, TAB, CR ile başlayan ve sayı olmayan hücrenin başına ' konur) ve yalnız kayıt diyaloğunda kullanıcının seçtiği yola yazar. Yol rendererdan gelmez.
// KVKK: veri = kullanıcının kendi CSV'si; amaç = dosyaya aktarma; hukuki sebep = açık kullanıcı eylemi; saklama = yok (uygulama kopya tutmaz); yurt dışı aktarım = yok.
const fs = require('fs');
const jsonIndex = require('./json-index.cjs');
const { toCsv, DELIMS } = require('./sqlite.cjs');

const MAX_ROWS = 200000;
const MAX_COLS = 500;
const MAX_CELL = 100000;
const MAX_TOTAL = 64 * 1024 * 1024; // toplam metin üst sınırı

const safeBase = (name) => {
  const base = String(name || 'veri').replace(/\.[A-Za-z0-9]{1,8}$/, '').replace(/[^\p{L}\p{N}._-]+/gu, '_').replace(/^[._]+/, '').slice(0, 80);
  return base || 'veri';
};

/** Girdiyi doğrular ve CSV metnini üretir: { ok, text, rows, ext } | { ok:false, error:'bad' }. Saf; testlerde doğrudan çağrılır. */
function csvExportText(columns, rows, delim) {
  if (!Array.isArray(columns) || !Array.isArray(rows) || columns.length < 1 || columns.length > MAX_COLS || rows.length > MAX_ROWS) return { ok: false, error: 'bad' };
  const d = delim === undefined ? ',' : delim;
  if (typeof d !== 'string' || !DELIMS.has(d)) return { ok: false, error: 'bad' };
  let total = 0;
  const okRow = (r) => {
    if (!Array.isArray(r) || r.length > MAX_COLS) return false;
    for (const c of r) {
      if (typeof c !== 'string' || c.length > MAX_CELL) return false;
      total += c.length + 1;
    }
    return total <= MAX_TOTAL;
  };
  if (!okRow(columns)) return { ok: false, error: 'bad' };
  for (const r of rows) if (!okRow(r)) return { ok: false, error: 'bad' };
  return { ok: true, text: toCsv(columns, rows, d), rows: rows.length, ext: d === '\t' ? 'tsv' : 'csv' };
}

function register({ ipcMain, isAllowed, dialog, getWindow, fromMain }) {
  jsonIndex.register({ ipcMain, isAllowed, fromMain });
  ipcMain.handle('viewer:exportCsv', async (e, name, columns, rows, delim) => {
    if (typeof fromMain === 'function' && !fromMain(e)) return { ok: false, error: 'forbidden' };
    if (typeof name !== 'string') return { ok: false, error: 'bad' };
    const r = csvExportText(columns, rows, delim);
    if (!r.ok) return r;
    try {
      const w = typeof getWindow === 'function' ? getWindow() : null;
      const pick = await dialog.showSaveDialog(w || undefined, { defaultPath: `${safeBase(name)}.${r.ext}`, filters: [{ name: r.ext.toUpperCase(), extensions: [r.ext] }] });
      if (pick.canceled || !pick.filePath) return { ok: false, error: 'cancelled' };
      const target = pick.filePath.toLowerCase().endsWith('.' + r.ext) ? pick.filePath : `${pick.filePath}.${r.ext}`;
      await fs.promises.writeFile(target, '\uFEFF' + r.text, 'utf8'); // BOM: Excel Türkçe karakterleri doğru açar
      return { ok: true, rows: r.rows };
    } catch { return { ok: false, error: 'export' }; }
  });
}

module.exports = { register, csvExportText, safeBase, MAX_ROWS, MAX_COLS, MAX_CELL, MAX_TOTAL };
