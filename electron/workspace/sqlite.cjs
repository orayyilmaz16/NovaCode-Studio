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
    const list = db.prepare("select name, type from sqlite_master where type in ('table','view') and name not like 'sqlite_%' order by type, name").all();
    const out = list.map((t) => ({ name: t.name, type: t.type, columns: db.prepare('pragma table_info("' + String(t.name).replace(/"/g, '""') + '")').all().map((c) => ({ name: c.name, type: c.type, pk: !!c.pk })) }));
    send({ ok: true, tables: out });
  } else {
    const st = db.prepare(w.sql);
    const columns = st.columns().map((c) => c.name);
    st.setReadBigInts(true); // 2^53 üstü tamsayı hata vermesin
    st.setReturnArrays(true); // aynı adlı sütunlar (a.id, b.id) çökmesin
    const rows = [];
    let truncated = false;
    for (const r of st.iterate()) {
      if (rows.length >= w.limit) { truncated = true; break; }
      rows.push(r.map(cell));
    }
    send({ ok: true, columns, rows, truncated });
  }
} catch (e) {
  send({ ok: false, error: 'sql', message: String(e && e.message || e).slice(0, 300) });
}
`;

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

/** Sonuç tablosunu RFC 4180 CSV'ye çevirir (CRLF). Boş (null) hücre boş alan olur. Excel/Sheets formül enjeksiyonuna karşı sayı olmayan, = + - @ TAB CR ile başlayan metin hücrelerinin başına ' konur. */
function toCsv(columns, rows) {
  const cell = (v) => {
    if (v === null || v === undefined) return '';
    let s = String(v);
    if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s) && !/^[-+]?\d+(\.\d+)?$/.test(s)) s = "'" + s;
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return [columns, ...rows].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

function create({ isAllowed, timeoutMs }) {
  const guard = (file) => (typeof file === 'string' && isAllowed(file) ? (validDb(file) ? null : 'not-db') : 'outside');
  return {
    async tables(file) {
      const g = guard(file);
      if (g) return { ok: false, error: g };
      return runJob({ op: 'tables', file }, timeoutMs);
    },
    async query(file, sql) {
      const g = guard(file);
      if (g) return { ok: false, error: g };
      const bad = checkSql(sql);
      if (bad) return { ok: false, error: bad };
      return runJob({ op: 'query', file, sql }, timeoutMs);
    },
    /** Dışa aktarma için aynı güvenli hat, geniş sınırlarla. Dönen: { ok, csv, rows, truncated }. */
    async exportCsv(file, sql) {
      const g = guard(file);
      if (g) return { ok: false, error: g };
      const bad = checkSql(sql);
      if (bad) return { ok: false, error: bad };
      const r = await runJob({ op: 'query', file, sql }, timeoutMs || EXPORT_TIMEOUT_MS, { limit: EXPORT_ROWS, maxCell: EXPORT_CELL, maxOut: EXPORT_OUT });
      if (!r.ok) return r;
      return { ok: true, csv: toCsv(r.columns, r.rows), rows: r.rows.length, truncated: !!r.truncated };
    },
  };
}

function register({ ipcMain, isAllowed, dialog, clipboard, getWindow, fromMain }) {
  const s = create({ isAllowed });
  // Yol türü/uzunluk/NUL denetimi burada da yapılır (izin denetimi create içindeki guard'da)
  ipcMain.handle('sql:tables', (_e, file) => (isValidPath(file) ? s.tables(file) : { ok: false, error: 'outside' }));
  ipcMain.handle('sql:query', (_e, file, sql) => (isValidPath(file) && typeof sql === 'string' ? s.query(file, sql) : { ok: false, error: 'outside' }));
  // CSV: 'file' = kayıt diyaloğu (yalnız kullanıcının seçtiği yola yazılır), 'clipboard' = ana süreçten panoya (renderer panosu izinle kapalı)
  ipcMain.handle('sql:exportCsv', async (e, file, sql, mode) => {
    if (typeof fromMain === 'function' && !fromMain(e)) return { ok: false, error: 'forbidden' };
    if (!isValidPath(file) || typeof sql !== 'string' || (mode !== 'file' && mode !== 'clipboard')) return { ok: false, error: 'outside' };
    const r = await s.exportCsv(file, sql);
    if (!r.ok) return r;
    try {
      if (mode === 'clipboard') {
        if (r.csv.length > CLIPBOARD_MAX) return { ok: false, error: 'export' };
        clipboard.writeText(r.csv);
        return { ok: true, rows: r.rows, truncated: r.truncated };
      }
      const w = typeof getWindow === 'function' ? getWindow() : null;
      const pick = await dialog.showSaveDialog(w || undefined, { defaultPath: 'sorgu.csv', filters: [{ name: 'CSV', extensions: ['csv'] }] });
      if (pick.canceled || !pick.filePath) return { ok: false, error: 'cancelled' };
      const target = /\.csv$/i.test(pick.filePath) ? pick.filePath : pick.filePath + '.csv';
      await fs.promises.writeFile(target, '\uFEFF' + r.csv, 'utf8'); // BOM: Excel Türkçe karakterleri doğru açar
      return { ok: true, rows: r.rows, truncated: r.truncated };
    } catch { return { ok: false, error: 'export' }; }
  });
  return s;
}

module.exports = { register, create, toCsv, checkSql, validDb, DB_EXT, MAX_ROWS, MAX_CELL };
