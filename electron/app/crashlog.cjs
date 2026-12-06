// Yerel çökme günlüğü (QA): ana süreç istisnaları, render/alt süreç çökmeleri ve arayüz hataları BU CİHAZDA kısa bir dosyaya yazılır.
// Ağa gitmez, otomatik gönderilmez; kullanıcı Ayarlar → Hakkında'dan görür, kopyalar ya da siler. Kural: docs/brain/actions/qa-automation.md
// KVKK: kişisel veri taşımaz. Yollar yalnız dosya adına indirilir, e-posta/URL sorgusu/uzun gizli benzeri değer ve kullanıcı adı silinir,
// hata iletisi kırpılır, içerik (kod, sohbet, dosya adı dışında yol) yazılmaz. Saklama: en çok 30 kayıt, 30 gün, 100 KB.
const fs = require('fs');
const os = require('os');
const path = require('path');

const FILE = 'crash-log.json';
const MAX_ENTRIES = 30;
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_BYTES = 100 * 1024;
const MAX_MSG = 300;
const MAX_STACK_LINES = 12;
const RENDERER_REPORTS_PER_SESSION = 20; // arayüz hata seli günlüğü doldurmasın
const KINDS = new Set(['main-exception', 'render-gone', 'child-gone', 'renderer-error', 'renderer-rejection', 'render-boundary']);

// ---- Saf yardımcılar (test edilir) ----
// Çökme sayılmayanlar: normal çıkış, dışarıdan sonlandırma (görev yöneticisi, oturum kapatma, SIGTERM/SIGKILL/SIGINT = 143/137/130).
// Bunlar günlüğe yazılırsa kullanıcı uygulamayı her kapattığında yanlış "çökme" görür.
const EXTERNAL_EXIT_CODES = new Set([130, 137, 143]);
function isExpectedExit(kind, info) {
  if (kind !== 'render-gone' && kind !== 'child-gone') return false;
  const d = info && typeof info === 'object' ? info : {};
  return d.reason === 'clean-exit' || d.reason === 'killed' || EXTERNAL_EXIT_CODES.has(Number(d.exitCode));
}
/** Mutlak yol → yalnız dosya adı; e-posta, URL sorgusu, uzun belirteç benzeri değerler ve kullanıcı adı silinir; uzunluk sınırlanır. */
function sanitize(text, max = MAX_MSG) {
  let s = String(text == null ? '' : text);
  let user = '';
  try { user = os.userInfo().username || ''; } catch { /* kullanıcı bilgisi yok */ }
  if (user.length >= 3) s = s.split(user).join('<user>');
  s = s
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '<email>')
    .replace(/(https?:\/\/[^\s?#)'"]+)[?#][^\s)'"]*/gi, '$1')
    // Windows yolu (C:\a\b.txt, \\sunucu\paylasim), sürücülü C:/a/b.txt ve POSIX /a/b.txt → yalnız dosya adı; URL'lere dokunmaz
    .replace(/(?:[A-Za-z]:)?\\(?:[^\\\s:()'"]+\\)+([^\\\s:()'"]+)/g, '$1')
    .replace(/\b[A-Za-z]:\/(?:[^/\s:()'"]+\/)+([^/\s:()'"]+)/g, '$1')
    .replace(/(?<![\w:/.-])\/(?:[^/\s:()'"]+\/)+([^/\s:()'"]+)/g, '$1')
    .replace(/\b[A-Za-z0-9_-]{32,}\b/g, '<redacted>');
  return s.length > max ? s.slice(0, max) + '…' : s;
}

function sanitizeStack(stack) {
  return String(stack || '').split('\n').slice(0, MAX_STACK_LINES).map((l) => sanitize(l, 160)).join('\n');
}

function makeEntry(kind, info, ctx) {
  const k = KINDS.has(kind) ? kind : 'main-exception';
  const err = info && typeof info === 'object' ? info : { message: info };
  return {
    t: new Date((ctx && ctx.now) || Date.now()).toISOString(),
    kind: k,
    v: String((ctx && ctx.version) || ''),
    os: String((ctx && ctx.platform) || process.platform),
    name: sanitize(err.name || (k === 'render-gone' || k === 'child-gone' ? 'ProcessGone' : 'Error'), 60),
    msg: sanitize(err.message != null ? err.message : err.reason || '', MAX_MSG),
    ...(err.stack ? { stack: sanitizeStack(err.stack) } : {}),
    ...(err.exitCode != null ? { exitCode: Number(err.exitCode) || 0 } : {}),
    ...(err.type ? { type: sanitize(err.type, 40) } : {}),
  };
}

/** Eski ve fazla kayıtları ayıklar; boyut sınırını aşarsa en eskiler düşer. Yeniden eskiye sıralı döner. */
function prune(entries, now = Date.now()) {
  let out = entries.filter((e) => e && e.t && now - Date.parse(e.t) <= MAX_AGE_MS).sort((a, b) => (a.t < b.t ? 1 : -1)).slice(0, MAX_ENTRIES);
  while (out.length > 1 && Buffer.byteLength(JSON.stringify(out)) > MAX_BYTES) out = out.slice(0, -1);
  return out;
}

function formatText(entries, header) {
  if (!entries.length) return '';
  const lines = [header || 'NovaCode Studio çökme günlüğü (yerel)', ''];
  for (const e of entries) {
    lines.push(`[${e.t}] ${e.kind} · v${e.v} · ${e.os}`, `${e.name}: ${e.msg}${e.exitCode != null ? ` (exit ${e.exitCode})` : ''}`);
    if (e.stack) lines.push(e.stack);
    lines.push('');
  }
  return lines.join('\n');
}

// ---- Dosya destekli günlük ----
function create({ dir, version, platform }) {
  const file = path.join(dir, FILE);
  let reports = 0;
  const read = () => {
    try { const j = JSON.parse(fs.readFileSync(file, 'utf8')); return Array.isArray(j) ? j : []; } catch { return []; }
  };
  const write = (entries) => {
    try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(file, JSON.stringify(entries)); } catch { /* disk yazılamadıysa günlük atlanır, uygulama etkilenmez */ }
  };
  return {
    file,
    list: () => prune(read()),
    record(kind, info) {
      if (isExpectedExit(kind, info)) return;
      try { write(prune([makeEntry(kind, info, { version, platform }), ...read()])); } catch { /* günlük hiçbir zaman ikinci bir hata üretmez */ }
    },
    /** Arayüzden gelen rapor: oturum başına sınırlı. */
    report(kind, info) {
      if (reports >= RENDERER_REPORTS_PER_SESSION) return false;
      reports++;
      this.record(kind, info);
      return true;
    },
    clear() { try { fs.rmSync(file, { force: true }); } catch { /* yok */ } },
    text() { return formatText(prune(read())); },
  };
}

module.exports = { create, isExpectedExit, sanitize, sanitizeStack, makeEntry, prune, formatText, KINDS, MAX_ENTRIES, MAX_AGE_MS, MAX_BYTES, RENDERER_REPORTS_PER_SESSION };
