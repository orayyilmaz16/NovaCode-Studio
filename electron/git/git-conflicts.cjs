// Çakışma çözücü (ana süreç): merge / cherry-pick / revert / rebase / stash-apply sonrası çözülmemiş dosyaları listeler, okur, çözer.
// Kurallar: yol doğrulama (safeRelPaths + gerçek yol deponun içinde), çalışma ağacına yazmadan önce yedek (.git içinde geçici),
// çözülmemiş çakışma işareti kalan dosya sahnelenmez, ikili/silinmiş/özel dosyada yalnız "bizimki / onlarınki", gizli dosya içeriği
// arayüze hiç gitmez. Renderer yol/komut göndermez: yalnız (yol, eylem, blok seçimleri, damga). Veri cihazdan çıkmaz.
// Saf ayrıştırıcılar git-parse.cjs içindedir (parseConflictText, renderConflicts, detectOperation).
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const gparse = require('./git-parse.cjs');
const { SECRET_FILE } = require('../security/secret-files.cjs');

const MAX_TEXT = 2 * 1024 * 1024;
const MAX_FILES = 500;
const DISPLAY_LINE = 400; // arayüze giden satır en çok bu kadar (yalnız gösterim; yazılan metin kısaltılmaz)
const DISPLAY_BLOCK = 800; // bir çakışma tarafında gösterilecek en çok satır
const CONTEXT = 3;
const CHOICES = new Set(['ours', 'theirs', 'both', 'base']);
const BACKUP_DIR = 'nova-conflict-backup';

/** `git ls-files -u -z` çıktısı → Map<yol, { 1?, 2?, 3?: { mode, sha } }>. Bozuk girdiler atlanır. */
function parseUnmerged(raw) {
  const out = new Map();
  for (const rec of String(raw || '').split('\0')) {
    const m = /^(\d{6}) ([0-9a-f]{40,64}) ([123])\t([\s\S]+)$/.exec(rec);
    if (!m) continue;
    const e = out.get(m[4]) || {};
    e[m[3]] = { mode: m[1], sha: m[2] };
    out.set(m[4], e);
  }
  return out;
}

/** Aşama kayıtlarından dosya türü: text | deleted-by-us | deleted-by-them | special. (İkili/gizli çalışma ağacı içeriğine bakılarak sonra belirlenir.) */
function kindOfStages(e) {
  const all = [e[1], e[2], e[3]].filter(Boolean);
  if (all.some((x) => x.mode === '120000' || x.mode === '160000')) return 'special';
  if (e[2] && !e[3]) return 'deleted-by-them';
  if (e[3] && !e[2]) return 'deleted-by-us';
  return 'text';
}

const trimLine = (l) => (l.length > DISPLAY_LINE ? l.slice(0, DISPLAY_LINE) + '…' : l);
const shown = (lines) => lines.slice(0, DISPLAY_BLOCK).map((l) => trimLine(l.replace(/\r$/, '')));

/** Ayrıştırılmış parçalardan arayüz yükü: yalnız çakışma blokları ve çevresindeki birkaç bağlam satırı. */
function describeConflicts(segments) {
  const out = [];
  let line = 1;
  segments.forEach((s, i) => {
    if (s.t === 'text') { line += s.lines.length; return; }
    const prev = segments[i - 1];
    const next = segments[i + 1];
    out.push({
      line,
      labelOurs: s.labelOurs,
      labelTheirs: s.labelTheirs,
      ours: shown(s.ours),
      theirs: shown(s.theirs),
      base: s.base ? shown(s.base) : null,
      before: prev && prev.t === 'text' ? shown(prev.lines.slice(-CONTEXT)) : [],
      after: next && next.t === 'text' ? shown(next.lines.slice(0, CONTEXT)) : [],
      truncated: s.ours.length > DISPLAY_BLOCK || s.theirs.length > DISPLAY_BLOCK || (!!s.base && s.base.length > DISPLAY_BLOCK)
    });
    line += 1 + s.ours.length + (s.base ? 1 + s.base.length : 0) + 1 + s.theirs.length + 1;
  });
  return out;
}

/** Blok seçimlerini doğrular: dizi, uzunluk = blok sayısı, her öğe null ya da izinli seçim; 'base' yalnız ortak atası olan blokta. */
function validateChoices(segments, choices) {
  const blocks = segments.filter((s) => s.t === 'conflict');
  if (!Array.isArray(choices) || choices.length !== blocks.length) return false;
  return choices.every((c, i) => c === null || (typeof c === 'string' && CHOICES.has(c) && (c !== 'base' || !!blocks[i].base)));
}

/** Tüm bloklara aynı seçim ('ours' | 'theirs' | 'both') uygulanmış dizi. */
const allChoices = (segments, c) => segments.filter((s) => s.t === 'conflict').map(() => c);

function register({ ipcMain, runGit, guard, bad, safeRelPaths }) {
  const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

  async function gitDir(repoPath) {
    const r = await runGit(['rev-parse', '--absolute-git-dir'], repoPath);
    return r.success && r.stdout ? r.stdout.trim() : null;
  }
  async function operationOf(repoPath) {
    const gd = await gitDir(repoPath);
    if (!gd) return { gd: null, op: null };
    let names = [];
    try { names = fs.readdirSync(gd); } catch { /* okunamadı: işlem yok sayılır */ }
    return { gd, op: gparse.detectOperation(names) };
  }
  async function unmerged(repoPath) {
    const r = await runGit(['ls-files', '-u', '-z'], repoPath, { raw: true });
    return r.success ? parseUnmerged(r.stdout) : null;
  }

  /** Çalışma ağacı dosyası deponun içinde mi ve düz dosya mı (sembolik bağ/dizin değil)? Dönüş: { abs } ya da { error }. */
  function workFile(repoPath, rel) {
    try {
      const root = fs.realpathSync(repoPath);
      const abs = path.resolve(repoPath, rel);
      const dirReal = fs.realpathSync(path.dirname(abs));
      const inside = path.relative(root, dirReal);
      if (inside.startsWith('..') || path.isAbsolute(inside)) return { error: 'invalid-paths' };
      let st;
      try { st = fs.lstatSync(abs); } catch { return { abs, missing: true }; }
      if (st.isSymbolicLink() || !st.isFile()) return { error: 'unsupported' };
      return { abs, size: st.size };
    } catch { return { error: 'invalid-paths' }; }
  }

  // ---- Yedek (.git/nova-conflict-backup): çalışma ağacına yazmadan önce özgün hâl; ilk yedek korunur ----
  const backupKey = (rel) => sha256(rel).slice(0, 24);
  async function backup(repoPath, gd, rel, abs) {
    try {
      const dir = path.join(gd, BACKUP_DIR);
      await fs.promises.mkdir(dir, { recursive: true, mode: 0o700 });
      const key = backupKey(rel);
      const meta = path.join(dir, key + '.json');
      if (fs.existsSync(meta)) return true;
      let had = false;
      try { await fs.promises.copyFile(abs, path.join(dir, key + '.bak')); had = true; } catch { /* dosya yok (silinmiş çakışma) */ }
      await fs.promises.writeFile(meta, JSON.stringify({ rel, ts: Date.now(), had }), { encoding: 'utf8', mode: 0o600 });
      return true;
    } catch { return false; }
  }
  function readBackups(gd) {
    const dir = path.join(gd, BACKUP_DIR);
    const out = [];
    try {
      for (const f of fs.readdirSync(dir)) {
        if (!f.endsWith('.json')) continue;
        try {
          const m = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
          if (m && typeof m.rel === 'string') out.push({ key: f.slice(0, -5), rel: m.rel, had: !!m.had, dir });
        } catch { /* bozuk kayıt atlanır */ }
      }
    } catch { /* yedek yok */ }
    return out;
  }
  const dropBackup = (b) => {
    for (const ext of ['.json', '.bak']) { try { fs.rmSync(path.join(b.dir, b.key + ext), { force: true }); } catch { /* silinemedi */ } }
  };

  // ---- Çalışma ağacı metni ----
  function readText(abs, size) {
    if (size > MAX_TEXT) return { error: 'too-large' };
    let buf;
    try { buf = fs.readFileSync(abs); } catch { return { error: 'unreadable' }; }
    if (buf.includes(0)) return { error: 'binary' };
    const text = buf.toString('utf8');
    if (text.includes('\uFFFD')) return { error: 'encoding' };
    return { text };
  }

  /** Dosya hakkında tek bakışta bilgi: tür, çalışma ağacı metni (gerekirse) ve ayrıştırma. */
  function inspect(repoPath, rel, e) {
    let kind = kindOfStages(e);
    if (kind !== 'text') return { kind };
    if (SECRET_FILE.test(rel)) return { kind: 'secret' };
    const w = workFile(repoPath, rel);
    if (w.error) return { kind: 'special' };
    if (w.missing) return { kind: 'special' };
    const r = readText(w.abs, w.size);
    if (r.error === 'binary' || r.error === 'encoding' || r.error === 'too-large') return { kind: 'binary', reason: r.error };
    if (r.error) return { kind: 'special' };
    const parsed = gparse.parseConflictText(r.text);
    return { kind: 'text', abs: w.abs, text: r.text, parsed };
  }

  // ---- Listele ----
  ipcMain.handle('git:conflictList', guard(async (repoPath) => {
    const um = await unmerged(repoPath);
    if (!um) return bad('git');
    const { gd, op } = await operationOf(repoPath);
    const files = [];
    for (const [rel, e] of um) {
      if (files.length >= MAX_FILES) break;
      const ins = inspect(repoPath, rel, e);
      files.push({
        path: rel,
        kind: ins.kind,
        stages: { base: !!e[1], ours: !!e[2], theirs: !!e[3] },
        blocks: ins.parsed && ins.parsed.ok ? ins.parsed.segments.filter((s) => s.t === 'conflict').length : ins.kind === 'text' ? -1 : 0
      });
    }
    files.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
    // Bu oturumda çözülüp (yedeği olan) henüz commit edilmemiş dosyalar: "geri al" için
    let resolved = [];
    if (gd) {
      if (!op && um.size === 0) {
        try { fs.rmSync(path.join(gd, BACKUP_DIR), { recursive: true, force: true }); } catch { /* temizlenemedi */ }
      } else {
        resolved = readBackups(gd).filter((b) => !um.has(b.rel)).map((b) => b.rel).sort();
      }
    }
    return { success: true, stdout: '', stderr: '', operation: op || (um.size > 0 ? 'other' : null), files, resolved };
  }));

  // ---- Oku (tek dosya): bloklar + üç yönlü içerik ----
  ipcMain.handle('git:conflictRead', guard(async (repoPath, opts) => {
    const o = opts && typeof opts === 'object' ? opts : {};
    const rel = safeRelPaths(repoPath, [o.path]);
    if (!rel) return bad('invalid-paths');
    const um = await unmerged(repoPath);
    if (!um) return bad('git');
    const e = um.get(rel[0]);
    if (!e) return bad('not-conflicted');
    const ins = inspect(repoPath, rel[0], e);
    const base = { success: true, stdout: '', stderr: '', path: rel[0], kind: ins.kind, stages: { base: !!e[1], ours: !!e[2], theirs: !!e[3] } };
    if (ins.kind !== 'text') return { ...base, stamp: sha256(rel[0] + '\0' + [...Object.entries(e)].map(([k, v]) => k + v.sha).join()) };
    const stamp = sha256(ins.text + '\0' + Object.entries(e).map(([k, v]) => k + v.sha).join());
    // Üç yönlü içerik: git show :1/:2/:3 (tam metin, yalnız gösterim)
    const three = {};
    for (const [name, n] of [['base', 1], ['ours', 2], ['theirs', 3]]) {
      if (!e[n]) { three[name] = null; continue; }
      const b = await runGit(['cat-file', 'blob', `:${n}:${rel[0]}`], repoPath, { raw: true });
      three[name] = b.success && !b.stdout.includes('\0') && !b.stdout.includes('\uFFFD') && b.stdout.length <= MAX_TEXT ? b.stdout : null;
    }
    const parsed = ins.parsed;
    if (!parsed.ok) return { ...base, stamp, three, hasMarkers: false, malformed: parsed.error !== 'invalid' && gparse.hasConflictMarkers(ins.text), conflicts: [], tooMany: parsed.error === 'tooMany' };
    const conflicts = describeConflicts(parsed.segments);
    return { ...base, stamp, three, hasMarkers: conflicts.length > 0, malformed: false, conflicts };
  }));

  // ---- Çöz ----
  // Eylemler: 'ours' | 'theirs' (tüm dosya, her tür) | 'both' (yalnız metin, tüm bloklar) | 'blocks' (blok başına seçim).
  async function writeWork(abs, text) {
    await fs.promises.writeFile(abs, text, { encoding: 'utf8' }); // mevcut dosya üzerine: izinler korunur
  }

  ipcMain.handle('git:conflictResolve', guard(async (repoPath, opts) => {
    const o = opts && typeof opts === 'object' ? opts : {};
    const rel = safeRelPaths(repoPath, [o.path]);
    if (!rel) return bad('invalid-paths');
    const action = o.action;
    if (action !== 'ours' && action !== 'theirs' && action !== 'both' && action !== 'blocks') return bad('invalid-action');
    const um = await unmerged(repoPath);
    if (!um) return bad('git');
    const e = um.get(rel[0]);
    if (!e) return bad('not-conflicted');
    const { gd } = await operationOf(repoPath);
    if (!gd) return bad('git');
    const stamp = typeof o.stamp === 'string' ? o.stamp : '';
    const ins = inspect(repoPath, rel[0], e);
    const w = workFile(repoPath, rel[0]);
    if (w.error === 'invalid-paths') return bad('invalid-paths');

    // Tüm dosya: bizimki / onlarınki (ikili, silinmiş, özel, gizli ve metin dosyaları)
    if (action === 'ours' || action === 'theirs') {
      if (stamp) {
        const cur = ins.kind === 'text'
          ? sha256(ins.text + '\0' + Object.entries(e).map(([k, v]) => k + v.sha).join())
          : sha256(rel[0] + '\0' + [...Object.entries(e)].map(([k, v]) => k + v.sha).join());
        if (cur !== stamp) return bad('stale');
      }
      const n = action === 'ours' ? 2 : 3;
      if (!w.error && !(await backup(repoPath, gd, rel[0], w.abs))) return bad('backup-failed'); // sembolik bağ/dizinde içerik yedeklenmez (hedef depo dışında olabilir)
      if (e[n]) {
        const co = await runGit(['checkout', `--${action}`, '--', rel[0]], repoPath);
        if (!co.success) return co;
        const add = await runGit(['add', '--', rel[0]], repoPath);
        return add.success ? { success: true, stdout: '', stderr: '', staged: true, unresolved: 0 } : add;
      }
      // Seçilen tarafta dosya silinmiş: çözüm = dosyayı sil
      const rm = await runGit(['rm', '-f', '--', rel[0]], repoPath);
      return rm.success ? { success: true, stdout: '', stderr: '', staged: true, unresolved: 0, removed: true } : rm;
    }

    // Blok düzeyi: yalnız düz metin
    if (ins.kind !== 'text') return bad('unsupported-action');
    if (!stamp || sha256(ins.text + '\0' + Object.entries(e).map(([k, v]) => k + v.sha).join()) !== stamp) return bad('stale');
    if (!ins.parsed.ok) return bad(ins.parsed.error === 'tooMany' ? 'too-many' : 'malformed');
    const segs = ins.parsed.segments;
    const choices = action === 'both' ? allChoices(segs, 'both') : o.choices;
    if (!validateChoices(segs, choices)) return bad('invalid-choices');
    if (segs.every((s) => s.t === 'text')) return bad('no-markers');
    const rendered = gparse.renderConflicts(segs, choices);
    if (!(await backup(repoPath, gd, rel[0], ins.abs))) return bad('backup-failed');
    try { await writeWork(ins.abs, rendered.text); } catch { return bad('write-failed'); }
    if (o.stage !== true) return { success: true, stdout: '', stderr: '', staged: false, unresolved: rendered.unresolved };
    if (rendered.unresolved > 0) return { success: true, stdout: '', stderr: '', staged: false, unresolved: rendered.unresolved };
    // Seçilen taraf işaret benzeri satır içeriyorsa sahnelenmez (yanlışlıkla işaretli dosya commit edilmesin)
    if (gparse.hasConflictMarkers(rendered.text)) return { success: true, stdout: '', stderr: '', staged: false, unresolved: 0, markersLeft: true };
    const add = await runGit(['add', '--', rel[0]], repoPath);
    return add.success ? { success: true, stdout: '', stderr: '', staged: true, unresolved: 0 } : add;
  }));

  // ---- Geri al: bu oturumda çözülen dosyaları yedekten ve resolve-undo kaydından özgün çakışmaya döndür ----
  ipcMain.handle('git:conflictUndo', guard(async (repoPath, opts) => {
    const o = opts && typeof opts === 'object' ? opts : {};
    let only = null;
    if (o.paths !== undefined) {
      only = safeRelPaths(repoPath, o.paths);
      if (!only) return bad('invalid-paths');
    }
    const um = await unmerged(repoPath);
    if (!um) return bad('git');
    const { gd, op } = await operationOf(repoPath);
    if (!gd) return bad('git');
    if (!op && um.size === 0) return bad('no-session'); // işlem bitmiş: geri alınacak çakışma durumu yok
    const ru = await runGit(['ls-files', '--resolve-undo', '-z'], repoPath, { raw: true });
    const undoable = new Set();
    if (ru.success) for (const rec of ru.stdout.split('\0')) { const m = /^\d{6} [0-9a-f]{40,64} [123]\t([\s\S]+)$/.exec(rec); if (m) undoable.add(m[1]); }
    const restored = [];
    const failed = [];
    for (const b of readBackups(gd)) {
      if (only && !only.includes(b.rel)) continue;
      const stillOpen = um.has(b.rel);
      if (!stillOpen && !undoable.has(b.rel)) { failed.push(b.rel); dropBackup(b); continue; } // geri döndürülemez (kayıt yok): eski yedek atılır
      const w = workFile(repoPath, b.rel);
      if (w.error) { failed.push(b.rel); continue; }
      if (!stillOpen) {
        const un = await runGit(['update-index', '--unresolve', '--', b.rel], repoPath);
        if (!un.success) { failed.push(b.rel); continue; }
      }
      try {
        if (b.had) await fs.promises.copyFile(path.join(b.dir, b.key + '.bak'), w.abs);
        else if (!w.missing) await fs.promises.rm(w.abs, { force: true });
      } catch { failed.push(b.rel); continue; }
      restored.push(b.rel);
      dropBackup(b);
    }
    return { success: failed.length === 0 || restored.length > 0, stdout: '', stderr: failed.length && !restored.length ? 'nothing-restored' : '', restored, failed };
  }));

  // ---- İşlemi sürdür / iptal et (işlem türüne göre) ----
  const EDITOR_OFF = ['-c', 'core.editor=true', '-c', 'sequence.editor=true'];
  ipcMain.handle('git:conflictContinue', guard(async (repoPath) => {
    const um = await unmerged(repoPath);
    if (!um) return bad('git');
    if (um.size > 0) return bad('conflicts');
    const { op } = await operationOf(repoPath);
    if (op === 'merge') return runGit(['commit', '--no-edit'], repoPath);
    if (op === 'cherry-pick' || op === 'revert' || op === 'rebase') return runGit([...EDITOR_OFF, op, '--continue'], repoPath);
    return bad('no-operation');
  }));
  ipcMain.handle('git:conflictAbort', guard(async (repoPath) => {
    const { op } = await operationOf(repoPath);
    if (op === 'merge' || op === 'cherry-pick' || op === 'revert' || op === 'rebase') return runGit([op, '--abort'], repoPath);
    return bad('no-operation');
  }));

  // Sahneleme koruması için dışa açık: verilen yollardan çakışma işareti taşıyanlar (git:stage kullanır)
  return {
    markersIn: async (repoPath, rels) => {
      const um = await unmerged(repoPath);
      if (!um) return [];
      const hit = [];
      for (const rel of rels) {
        if (!um.has(rel)) continue;
        const w = workFile(repoPath, rel);
        if (w.error || w.missing) continue;
        const r = readText(w.abs, w.size);
        if (r.text !== undefined && gparse.hasConflictMarkers(r.text)) hit.push(rel);
      }
      return hit;
    }
  };
}

module.exports = { register, parseUnmerged, kindOfStages, describeConflicts, validateChoices, allChoices, BACKUP_DIR, MAX_TEXT };
