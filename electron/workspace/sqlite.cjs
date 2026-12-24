'use strict';
// SQLite görüntüleyici (.db/.sqlite/.sqlite3/.db3): tabloları listeler, SALT OKUNUR sorgu çalıştırır. Yeni bağımlılık yok (Node'un yerleşik node:sqlite'ı).
// Güvenlik: yalnız çalışma klasörü/onaylı dosya (isAllowed), SQLite başlığı doğrulanır, bağlantı readOnly + query_only; yalnız SELECT/WITH/EXPLAIN,
// ATTACH/VACUUM/PRAGMA/load_extension reddedilir; sorgu AYRI SÜREÇTE (Electron'un kendi Node'u) koşar ve 5 sn'de sonlandırılır (yerel SQLite çağrısı iş parçacığıyla durdurulamaz; ana süreç donmaz);
// en çok 500 satır, hücre 2000 karakter, ikili (BLOB) içerik gösterilmez. Veri yalnız bu bilgisayarda okunur, hiçbir yere gönderilmez/saklanmaz.
// Ayrıntı: docs/brain/actions/sqlite-viewer.md
const { spawn } = require('child_process');
const fs = require('fs');
const { safeEnv, isValidPath } = require('../security/paths.cjs');

const MAX_ROWS = 500;
const MAX_CELL = 2000;
const TIMEOUT_MS = 5000;
const MAX_SQL = 20000;
// CSV dışa aktarma: sorgu yeniden çalıştırılır (renderer rastgele içerik yazdıramaz), daha geniş ama yine sınırlı
const EXPORT_ROWS = 50000;
const EXPORT_CELL = 100000;
const EXPORT_OUT = 64 * 1024 * 1024;
const EXPORT_TIMEOUT_MS = 20000;
const CLIPBOARD_MAX = 20 * 1024 * 1024;
const MAX_OUT = 8 * 1024 * 1024; // alt süreç çıktısı üst sınırı (500 satır × 2000 karakter × sütun)
const HEADER = Buffer.from('SQLite format 3\0', 'latin1');
const DB_EXT = /\.(db|sqlite|sqlite3|db3)$/i;

// Alt süreçte çalışan kod (satır içi: asar yoluna bağımlı değil). İş NOVA_JOB ortam değişkeniyle gelir, sonuç tek satır JSON olarak stdout'a yazılır.
const WORKER_CODE = String.raw`
const w = JSON.parse(process.env.NOVA_JOB);
const send = (o) => process.stdout.write(JSON.stringify(o) + '\n');
const { DatabaseSync } = require('node:sqlite');
const cell = (v) => {
  if (v === null || v === undefined) return null;
  if (typeof v === 'bigint') return v >= -9007199254740991n && v <= 9007199254740991n ? Number(v) : v.toString(); // güvenli aralık dışı tamsayı metin kalır
  if (v instanceof Uint8Array) return '<BLOB ' + v.length + ' B>';
  if (typeof v === 'string') return v.length > w.maxCell ? v.slice(0, w.maxCell) + '…' : v;
  return v;
};
try {
  const db = new DatabaseSync(w.file, { readOnly: true });
  db.exec('PRAGMA query_only = ON');
  if (w.op === 'tables') {
    const list = db.prepare("select name, type, sql from sqlite_master where type in ('table','view') and name not like 'sqlite_%' order by type, name").all();
    // sql: CREATE ifadesi (şema görünümü); salt metin, çalıştırılmaz
    const out = list.map((t) => ({ name: t.name, type: t.type, sql: typeof t.sql === 'string' ? t.sql.slice(0, 20000) : '', columns: db.prepare('pragma table_info("' + String(t.name).replace(/"/g, '""') + '")').all().map((c) => ({ name: c.name, type: c.type, pk: !!c.pk })) }));
    send({ ok: true, tables: out });
  } else {
    const st = db.prepare(w.sql);
    const columns = st.columns().map((c) => c.name);
    st.setReadBigInts(true); // 2^53 üstü tamsayı hata vermesin
    st.setReturnArrays(true); // aynı adlı sütunlar (a.id, b.id) çökmesin
    const rows = [];
    let truncated = false;
    for (const r of st.iterate(...(Array.isArray(w.params) ? w.params : []))) { // parametreler yalnız bağlanır (SQL metnine gömülmez)
      if (rows.length >= w.limit) { truncated = true; break; }
      rows.push(r.map(cell));
    }
    send({ ok: true, columns, rows, truncated });
  }
} catch (e) {
  send({ ok: false, error: 'sql', message: String(e && e.message || e).slice(0, 300) });
}
`;

/** Bağlanabilir parametreler: en çok 16, her biri metin (≤1000 karakter) ya da sonlu sayı. Geçersizse null; verilmezse []. */
function normParams(p) {
  if (p === undefined || p === null) return [];
  if (!Array.isArray(p) || p.length > 16) return null;
  for (const v of p) if (!((typeof v === 'string' && v.length <= 1000) || (typeof v === 'number' && Number.isFinite(v)))) return null;
  return p.slice();
}

const DENY = /\b(attach|detach|vacuum|pragma|load_extension|insert|update|delete|drop|create|alter|replace|reindex|analyze)\b/i;
const FIRST = /^\s*(select|with|explain)\b/i;

/** Sorgu salt okunur ve tek ifade mi? (Ek koruma; asıl güvence readOnly bağlantıdır.) */
function checkSql(sql) {
  if (typeof sql !== 'string' || !sql.trim() || sql.length > MAX_SQL) return 'bad-sql';
  const noStr = sql.replace(/'(?:[^']|'')*'/g, "''").replace(/"(?:[^"]|"")*"/g, '""').replace(/--[^\n]*/g, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ');
  if (!FIRST.test(noStr)) return 'not-select';
  if (/;\s*\S/.test(noStr)) return 'multi';
  if (DENY.test(noStr)) return 'not-select';
  return null;
}

function validDb(file) {
  try {
    const st = fs.statSync(file);
    if (!st.isFile() || !DB_EXT.test(file)) return false;
    const fd = fs.openSync(file, 'r');
    try {
      const b = Buffer.alloc(16);
      fs.readSync(fd, b, 0, 16, 0);
      return b.equals(HEADER);
    } finally { fs.closeSync(fd); }
  } catch { return false; }
}

function runJob(data, timeoutMs = TIMEOUT_MS, lim = {}) {
  const maxOut = lim.maxOut || MAX_OUT;
  return new Promise((resolve) => {
    let done = false;
    let out = '';
    let child;
    const finish = (r) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try { if (child) child.kill('SIGKILL'); } catch { /* zaten kapanmış */ }
      resolve(r);
    };
    const timer = setTimeout(() => finish({ ok: false, error: 'timeout' }), timeoutMs);
    try {
      child = spawn(process.execPath, ['-e', WORKER_CODE], {
        env: safeEnv({ ELECTRON_RUN_AS_NODE: '1', NOVA_JOB: JSON.stringify({ ...data, maxCell: lim.maxCell || MAX_CELL, limit: lim.limit || MAX_ROWS }) }),
        stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true,
      });
    } catch { return finish({ ok: false, error: 'sql', message: '' }); }
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (d) => {
      out += d;
      if (out.length > maxOut) return finish({ ok: false, error: 'sql', message: 'too-large' });
      const nl = out.indexOf('\n');
      if (nl >= 0) { try { finish(JSON.parse(out.slice(0, nl))); } catch { finish({ ok: false, error: 'sql', message: '' }); } }
    });
    child.on('error', () => finish({ ok: false, error: 'sql', message: '' }));
    child.on('exit', () => setTimeout(() => finish({ ok: false, error: 'sql', message: '' }), 50)); // çıktı akışı bitince veri yoksa hata
  });
}

// CSV ayırıcıları: virgül, noktalı virgül (Türkçe/Avrupa Excel), sekme (TSV), dikey çizgi. Başka değer kabul edilmez.
const DELIMS = new Set([',', ';', '\t', '|']);

/** Sonuç tablosunu RFC 4180 CSV'ye çevirir (CRLF). Boş (null) hücre boş alan olur. Excel/Sheets formül enjeksiyonuna karşı sayı olmayan, = + - @ TAB CR ile başlayan metin hücrelerinin başına ' konur. delim: ayırıcı (varsayılan virgül); ayırıcı içeren hücre tırnaklanır. */
function toCsv(columns, rows, delim = ',') {
  const d = DELIMS.has(delim) ? delim : ',';
  const cell = (v) => {
    if (v === null || v === undefined) return '';
    let s = String(v);
    if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s) && !/^[-+]?\d+(\.\d+)?$/.test(s)) s = "'" + s;
    return /["\r\n]/.test(s) || s.includes(d) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return [columns, ...rows].map((r) => r.map(cell).join(d)).join('\r\n') + '\r\n';
}

/** Sonuç tablosunu JSON dizisine (nesne listesi) çevirir. Aynı adlı sütunlar a, a_2, a_3 olur; BLOB yer tutucu metin kalır. */
function toJson(columns, rows) {
  const seen = new Map();
  const keys = columns.map((c) => { const n = (seen.get(c) || 0) + 1; seen.set(c, n); return n === 1 ? c : `${c}_${n}`; });
  return JSON.stringify(rows.map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i] === undefined ? null : r[i]]))), null, 2);
}

function create({ isAllowed, timeoutMs }) {
  const guard = (file) => (typeof file === 'string' && isAllowed(file) ? (validDb(file) ? null : 'not-db') : 'outside');
  return {
    async tables(file) {
      const g = guard(file);
      if (g) return { ok: false, error: g };
      return runJob({ op: 'tables', file }, timeoutMs);
    },
    async query(file, sql, params) {
      const g = guard(file);
      if (g) return { ok: false, error: g };
      const bad = checkSql(sql);
      if (bad) return { ok: false, error: bad };
      const ps = normParams(params);
      if (!ps) return { ok: false, error: 'bad-sql' };
      return runJob({ op: 'query', file, sql, params: ps }, timeoutMs);
    },
    /** Dışa aktarma için aynı güvenli hat, geniş sınırlarla. Dönen: { ok, csv, rows, truncated }. */
    async exportCsv(file, sql, delim, fmt, params) {
      const g = guard(file);
      if (g) return { ok: false, error: g };
      const bad = checkSql(sql);
      if (bad) return { ok: false, error: bad };
      const ps = normParams(params);
      if (!ps) return { ok: false, error: 'bad-sql' };
      const r = await runJob({ op: 'query', file, sql, params: ps }, timeoutMs || EXPORT_TIMEOUT_MS, { limit: EXPORT_ROWS, maxCell: EXPORT_CELL, maxOut: EXPORT_OUT });
      if (!r.ok) return r;
      return { ok: true, csv: fmt === 'json' ? toJson(r.columns, r.rows) : toCsv(r.columns, r.rows, delim), rows: r.rows.length, truncated: !!r.truncated };
    },
  };
}

function register({ ipcMain, isAllowed, dialog, clipboard, getWindow, fromMain }) {
  const s = create({ isAllowed });
  // Yol türü/uzunluk/NUL denetimi burada da yapılır (izin denetimi create içindeki guard'da)
  ipcMain.handle('sql:tables', (_e, file) => (isValidPath(file) ? s.tables(file) : { ok: false, error: 'outside' }));
  ipcMain.handle('sql:query', (_e, file, sql, params) => (isValidPath(file) && typeof sql === 'string' ? s.query(file, sql, params) : { ok: false, error: 'outside' })); // params: sütun süzme (WHERE "c" LIKE ?) için bağlanan değerler
  // CSV: 'file' = kayıt diyaloğu (yalnız kullanıcının seçtiği yola yazılır), 'clipboard' = ana süreçten panoya (renderer panosu izinle kapalı)
  // delim: CSV ayırıcısı (izinli 4 değer); fmt 'json' yalnız panoya (kayıt diyaloğu CSV içindir)
  ipcMain.handle('sql:exportCsv', async (e, file, sql, mode, delim, fmt, params) => {
    if (typeof fromMain === 'function' && !fromMain(e)) return { ok: false, error: 'forbidden' };
    if (!isValidPath(file) || typeof sql !== 'string' || (mode !== 'file' && mode !== 'clipboard')) return { ok: false, error: 'outside' };
    if (delim !== undefined && !DELIMS.has(delim)) return { ok: false, error: 'outside' };
    if (fmt === 'json' && mode !== 'clipboard') return { ok: false, error: 'outside' };
    const r = await s.exportCsv(file, sql, delim, fmt === 'json' ? 'json' : 'csv', params);
    if (!r.ok) return r;
    try {
      if (mode === 'clipboard') {
        if (r.csv.length > CLIPBOARD_MAX) return { ok: false, error: 'export' };
        clipboard.writeText(r.csv);
        return { ok: true, rows: r.rows, truncated: r.truncated };
      }
      const w = typeof getWindow === 'function' ? getWindow() : null;
      const ext = delim === '\t' ? 'tsv' : 'csv';
      const pick = await dialog.showSaveDialog(w || undefined, { defaultPath: `sorgu.${ext}`, filters: [{ name: ext.toUpperCase(), extensions: [ext] }] });
      if (pick.canceled || !pick.filePath) return { ok: false, error: 'cancelled' };
      const target = pick.filePath.toLowerCase().endsWith('.' + ext) ? pick.filePath : `${pick.filePath}.${ext}`;
      await fs.promises.writeFile(target, '\uFEFF' + r.csv, 'utf8'); // BOM: Excel Türkçe karakterleri doğru açar
      return { ok: true, rows: r.rows, truncated: r.truncated };
    } catch { return { ok: false, error: 'export' }; }
  });
  // JSON yol ifadesi ($.a.b[0]) kopyalama (JSON ağaç görüntüleyici): renderer panosu izinle kapalı; yalnız sıkı biçimli yol kabul edilir, rastgele metin yazılamaz
  ipcMain.handle('viewer:copyPath', (e, p) => {
    if (typeof fromMain === 'function' && !fromMain(e)) return { success: false };
    if (!isJsonPath(p)) return { success: false };
    try { clipboard.writeText(p); return { success: true }; } catch { return { success: false }; }
  });
  // Görüntüleyici (CSV hücre/sütun/satır, JSON değeri, renk HEX) panoya kopya: kullanıcı eylemiyle, yalnız metin, en çok 2 MB; yola/dosyaya dokunmaz
  ipcMain.handle('viewer:copyText', (e, text) => {
    if (typeof fromMain === 'function' && !fromMain(e)) return { success: false };
    if (typeof text !== 'string' || !text || text.length > COPY_TEXT_MAX) return { success: false };
    try { clipboard.writeText(text); return { success: true }; } catch { return { success: false }; }
  });
  return s;
}

const JSON_PATH = /^\$(?:\.[A-Za-z_$][A-Za-z0-9_$]*|\[\d{1,9}\]|\["(?:[^"\\\u0000-\u001f]|\\["\\/bfnrt]|\\u[0-9a-fA-F]{4})*"\])*$/;
/** $.a.b[0] / $["a b"] biçimli JSON yolu mu? (en çok 2000 karakter) */
const isJsonPath = (p) => typeof p === 'string' && p.length <= 2000 && JSON_PATH.test(p);

const COPY_TEXT_MAX = 2 * 1024 * 1024;
module.exports = { normParams, COPY_TEXT_MAX, register, create, toCsv, toJson, isJsonPath, DELIMS, checkSql, validDb, DB_EXT, MAX_ROWS, MAX_CELL };
