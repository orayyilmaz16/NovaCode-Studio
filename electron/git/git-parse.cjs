// Git yardımcıları: saf ayrıştırıcılar (git çağırmaz, IPC bilmez; birim testlenir). Kullanan: git-ops.cjs, git.cjs.
// Kapsam: devam eden işlem tespiti, çakışma işaretleri, bisect çıktısı, stash adı, geçmiş arama birleştirme, satır sonu bilgisi.

// ---------- Devam eden işlem (merge / cherry-pick / revert / rebase / bisect) ----------
// `names`: .git dizinindeki var olan girdi adları (MERGE_HEAD, CHERRY_PICK_HEAD, ...). Öncelik: rebase > cherry-pick > revert > merge.
function detectOperation(names) {
  const has = (n) => (names instanceof Set ? names.has(n) : Array.isArray(names) && names.includes(n));
  if (has('rebase-merge') || has('rebase-apply')) return 'rebase';
  if (has('CHERRY_PICK_HEAD')) return 'cherry-pick';
  if (has('REVERT_HEAD')) return 'revert';
  if (has('MERGE_HEAD')) return 'merge';
  return null;
}

// ---------- Çakışma işaretleri ----------
const OURS_RE = /^<{7}(?: .*)?\r?$/;
const BASE_RE = /^\|{7}(?: .*)?\r?$/;
const SEP_RE = /^={7}\r?$/;
const THEIRS_RE = /^>{7}(?: .*)?\r?$/;
const MAX_CONFLICTS = 500;

/** Metinde çakışma işareti satırı var mı (çözülmemiş çakışmayı sahnelememek için). */
function hasConflictMarkers(text) {
  return typeof text === 'string' && text.split('\n').some((l) => OURS_RE.test(l) || THEIRS_RE.test(l));
}

/**
 * Çakışma işaretli metni parçalara ayırır. Dönüş: { ok, segments } ya da { ok: false, error }.
 * Parça: { t: 'text', lines } | { t: 'conflict', ours, base | null, theirs, labelOurs, labelTheirs }. Satırlar sonundaki "\r" ile korunur.
 * Bozuk/iç içe/kapanmayan işaret → { ok: false, error: 'malformed' } (dosya olduğu gibi bırakılır).
 */
function parseConflictText(text) {
  if (typeof text !== 'string') return { ok: false, error: 'invalid' };
  const lines = text.split('\n');
  const segments = [];
  let cur = [];
  let conflict = null;
  let part = 'ours';
  let count = 0;
  for (const line of lines) {
    if (!conflict) {
      if (OURS_RE.test(line)) {
        if (cur.length) segments.push({ t: 'text', lines: cur });
        cur = [];
        if (++count > MAX_CONFLICTS) return { ok: false, error: 'tooMany' };
        conflict = { t: 'conflict', ours: [], base: null, theirs: [], labelOurs: line.replace(/\r$/, '').slice(8), labelTheirs: '' };
        part = 'ours';
      } else if (BASE_RE.test(line) || SEP_RE.test(line) || THEIRS_RE.test(line)) {
        return { ok: false, error: 'malformed' };
      } else {
        cur.push(line);
      }
      continue;
    }
    if (OURS_RE.test(line)) return { ok: false, error: 'malformed' };
    if (BASE_RE.test(line) && part === 'ours') { conflict.base = []; part = 'base'; continue; }
    if (SEP_RE.test(line) && (part === 'ours' || part === 'base')) { part = 'theirs'; continue; }
    if (THEIRS_RE.test(line) && part === 'theirs') {
      conflict.labelTheirs = line.replace(/\r$/, '').slice(8);
      segments.push(conflict);
      conflict = null;
      continue;
    }
    if (BASE_RE.test(line) || SEP_RE.test(line) || THEIRS_RE.test(line)) return { ok: false, error: 'malformed' };
    (part === 'ours' ? conflict.ours : part === 'base' ? conflict.base : conflict.theirs).push(line);
  }
  if (conflict) return { ok: false, error: 'malformed' };
  if (cur.length || segments.length === 0) segments.push({ t: 'text', lines: cur });
  return { ok: true, segments };
}

const markerLines = (c, eol) => [
  `<<<<<<<${c.labelOurs ? ' ' + c.labelOurs : ''}${eol}`,
  ...c.ours,
  ...(c.base ? [`|||||||${eol}`, ...c.base] : []),
  `=======${eol}`,
  ...c.theirs,
  `>>>>>>>${c.labelTheirs ? ' ' + c.labelTheirs : ''}${eol}`
];

/**
 * Seçimleri uygulayıp metni üretir. choices[i]: 'ours' | 'theirs' | 'both' (bizimki + onlarınki) | 'base' | { custom: string[] }.
 * Seçimi olmayan çakışma işaretleriyle birlikte yeniden yazılır (önizleme). Dönüş: { text, unresolved }.
 */
function renderConflicts(segments, choices) {
  const out = [];
  let idx = 0;
  let unresolved = 0;
  for (const s of segments) {
    if (s.t === 'text') { out.push(...s.lines); continue; }
    const ch = choices ? choices[idx] : undefined;
    idx++;
    if (ch === 'ours') out.push(...s.ours);
    else if (ch === 'theirs') out.push(...s.theirs);
    else if (ch === 'both') out.push(...s.ours, ...s.theirs);
    else if (ch === 'base' && s.base) out.push(...s.base);
    else if (ch && typeof ch === 'object' && Array.isArray(ch.custom)) out.push(...ch.custom);
    else {
      unresolved++;
      const eol = (s.ours[0] || s.theirs[0] || '').endsWith('\r') ? '\r' : '';
      out.push(...markerLines(s, eol));
    }
  }
  return { text: out.join('\n'), unresolved };
}

// ---------- Bisect ----------
const SHA = /^[0-9a-f]{40,64}$/;

/**
 * `git bisect log` çıktısı → { good, bad, skipped, first: {hash,subject}|null, terms }.
 * Yalnız sayar ve "first bad commit" satırını okur; karma ve konu yalnız gösterim içindir.
 */
function parseBisectLog(text) {
  const r = { good: 0, bad: 0, skipped: 0, first: null, started: false };
  for (const raw of String(text || '').split('\n')) {
    const l = raw.trim();
    let m;
    if (/^git bisect start\b/.test(l)) r.started = true;
    else if ((m = /^# (good|bad|skip): \[([0-9a-f]{7,64})\] ?(.*)$/.exec(l))) r[m[1] === 'skip' ? 'skipped' : m[1]]++;
    else if ((m = /^# first '?bad'? commit: \[([0-9a-f]{7,64})\] ?(.*)$/.exec(l))) r.first = { hash: m[1], subject: m[2].slice(0, 200) };
  }
  return r;
}

/** `git rev-list --bisect-vars` çıktısı → { left, steps } (kalan commit ve yaklaşık adım). */
function parseBisectVars(text) {
  const num = (k) => { const m = new RegExp(`^${k}=(\\d+)$`, 'm').exec(String(text || '')); return m ? Number(m[1]) : null; };
  const nr = num('bisect_nr');
  return { left: nr === null ? null : Math.max(0, nr - 1), steps: num('bisect_steps') };
}

// ---------- Stash adı ----------
const STASH_NAME_MAX = 200;
/** Ad: boş olmayan, ≤200 karakter, denetim karakteri/satır sonu yok. Geçerliyse kırpılmış ad, değilse null. */
function cleanStashName(name) {
  if (typeof name !== 'string') return null;
  const n = name.trim();
  if (!n || n.length > STASH_NAME_MAX || /[\u0000-\u001f\u007f]/.test(n)) return null;
  return n;
}
/** Git'in kendi biçimini korur: "On <dal>: <ad>" (eski mesajdan dal çıkarılır; yoksa yalnız ad). */
function renamedStashMessage(oldMessage, name) {
  const clean = cleanStashName(name);
  if (!clean) return null;
  const m = /^(?:WIP on|On) ([^:\r\n]{1,100}):/.exec(String(oldMessage || ''));
  return m ? `On ${m[1]}: ${clean}` : clean;
}

// ---------- Geçmiş arama ----------
/** Birden çok sonuç listesini (mesaj / yazar / karma) tekrarsız birleştirir, yeniden eskiye sıralar. */
function mergeSearchResults(lists, max = 300) {
  const seen = new Map();
  for (const list of lists) for (const c of list) if (c && c.hash && !seen.has(c.hash)) seen.set(c.hash, c);
  return [...seen.values()].sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, max);
}
/** Arama metni: ≤100 karakter, denetim karakteri yok. Geçerliyse kırpılmış metin, değilse null. */
function cleanQuery(q) {
  if (typeof q !== 'string') return null;
  const n = q.trim();
  return n && n.length <= 100 && !/[\u0000-\u001f\u007f]/.test(n) ? n : null;
}

// ---------- Geçmiş çıktısı (git log) ----------
/** `git log --shortstat --pretty=format:%x1e%h%x1f%an%x1f%ar%x1f%s%x1f%D%x1f%at%x1f%p` çıktısını commit nesnelerine çevirir. */
const LOG_FORMAT = '--pretty=format:%x1e%h%x1f%an%x1f%ar%x1f%s%x1f%D%x1f%at%x1f%p';
function parseLogRecords(stdout) {
  return String(stdout || '').split('\x1e').filter((r) => r.trim()).map((rec) => {
    const [head, ...rest] = rec.split('\n');
    const [hash, author, when, subject, decor, at, par] = head.split('\x1f');
    const refs = (decor || '').split(',').map((x) => x.trim().replace(/^HEAD -> /, '').replace(/^tag: /, '')).filter((x) => x && x !== 'HEAD');
    const stat = rest.join(' ');
    const num = (re) => { const m = re.exec(stat); return m ? Number(m[1]) : 0; };
    return {
      hash, author, when, subject, refs,
      parents: (par || '').split(' ').filter(Boolean),
      ts: Number(at) * 1000 || undefined,
      files: num(/(\d+) files? changed/),
      added: num(/(\d+) insertions?\(\+\)/),
      deleted: num(/(\d+) deletions?\(-\)/)
    };
  });
}

// ---------- Satır sonu (CRLF / autocrlf) ----------
/**
 * `git ls-files --eol -- <yol>` satırı: "i/lf    w/crlf  attr/text=auto eol=crlf\tyol".
 * Dönüş: { index, worktree, attr } (lf | crlf | mixed | none | -text | ?) ya da null.
 */
function parseEol(out) {
  const m = /^i\/(\S+)\s+w\/(\S+)\s+attr\/(.*?)\t/.exec(String(out || '').split('\n')[0] || '');
  return m ? { index: m[1], worktree: m[2], attr: m[3].trim() } : null;
}
/**
 * Satır işlemi için satır sonu uyarısı: 'mixed' (karışık), 'mismatch' (indeks LF, çalışma ağacı CRLF ya da tersi) ya da ''.
 * 'mismatch' yaygın bir autocrlf durumudur; yama çalışma ağacına (geri al) uyuşmayabilir.
 */
function eolWarning(info) {
  if (!info) return '';
  if (info.index === 'mixed' || info.worktree === 'mixed') return 'mixed';
  const known = (v) => v === 'lf' || v === 'crlf';
  if (known(info.index) && known(info.worktree) && info.index !== info.worktree) return 'mismatch';
  return '';
}

module.exports = {
  detectOperation, hasConflictMarkers, parseConflictText, renderConflicts, MAX_CONFLICTS,
  parseBisectLog, parseBisectVars, SHA,
  cleanStashName, renamedStashMessage, STASH_NAME_MAX,
  mergeSearchResults, cleanQuery,
  LOG_FORMAT, parseLogRecords,
  parseEol, eolWarning
};
