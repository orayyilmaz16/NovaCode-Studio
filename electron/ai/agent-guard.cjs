'use strict';
// Ajan güvenlik katmanı (saf, testli): komut risk sınıflandırıcı, kısıtlama profilleri (salt okunur / klasör / testler), gizli bilgi bekçisi,
// tekrar eden hata sınırı ve eylem günlüğü. Hiçbiri dosya sistemine yazmaz, ağ kullanmaz; karar verir ya da kayıt tutar.
// KVKK: eylem günlüğü yalnız bellekte (en çok 20 çalıştırma), komut metni sır maskesinden geçer, kalıcı yazılmaz; kullanıcı dışa aktarırsa kendi seçtiği dosyaya gider.
// Kural: docs/brain/actions/ai-assistant.md (Ajan güvenliği) ve docs/brain/details/ai-ajan-guvenligi.md
const path = require('path');

// ---------- Gizli bilgi bekçisi (G13) ----------
const PRIVATE_KEY_BLOCK = /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/;
const TOKEN_LIKE = /\b(?:sk-ant-[\w-]{16,}|sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{30,}|AKIA[0-9A-Z]{16}|xox[baprs]-[\w-]{10,}|AIza[0-9A-Za-z_-]{35})\b/;
const SECRET_ASSIGN = /\b(?:password|passwd|secret|api[_-]?key|access[_-]?key|auth[_-]?token|token)\w*\s*[:=]\s*["']?(?=[A-Za-z0-9+\/_=.-]*\d)[A-Za-z0-9+\/_=.-]{12,}/i;
const BEARER = /\bBearer\s+[A-Za-z0-9._~+\/-]{24,}=*/;
/** Metinde hangi tür gizli bilgi izi var: ['private-key','token','assignment','bearer'] (boşsa temiz). Değer asla döndürülmez. */
function secretKinds(text) {
  const s = String(text == null ? '' : text);
  const out = [];
  if (PRIVATE_KEY_BLOCK.test(s)) out.push('private-key');
  if (TOKEN_LIKE.test(s)) out.push('token');
  if (SECRET_ASSIGN.test(s)) out.push('assignment');
  if (BEARER.test(s)) out.push('bearer');
  return out;
}

// ---------- Komut risk sınıflandırıcı (G11) ----------
const LEVELS = ['read', 'write', 'network', 'destructive', 'privileged'];
const rank = (l) => LEVELS.indexOf(l);
const READ_CMDS = new Set(['ls', 'dir', 'cat', 'type', 'head', 'tail', 'grep', 'rg', 'pwd', 'echo', 'whoami', 'wc', 'sort', 'uniq', 'which', 'where', 'tree', 'stat', 'file', 'date', 'env', 'printenv', 'get-childitem', 'get-content', 'select-string', 'cd', 'true', 'false', 'test']);
const PRIV_CMDS = new Set(['sudo', 'su', 'doas', 'runas', 'chown', 'chgrp', 'visudo', 'set-executionpolicy', 'icacls', 'takeown', 'setx']);
const DESTRUCT_CMDS = new Set(['rm', 'rmdir', 'del', 'erase', 'rd', 'remove-item', 'format', 'mkfs', 'dd', 'shred', 'truncate', 'diskpart', 'fdisk', 'killall', 'pkill', 'taskkill', 'kill', 'stop-process', 'shutdown', 'reboot']);
const NET_CMDS = new Set(['curl', 'wget', 'ssh', 'scp', 'sftp', 'rsync', 'nc', 'ncat', 'netcat', 'telnet', 'ftp', 'invoke-webrequest', 'iwr', 'irm', 'invoke-restmethod', 'ping', 'nslookup', 'dig', 'start-bitstransfer']);
const NET_SUB = { git: new Set(['push', 'pull', 'fetch', 'clone', 'remote', 'submodule']), npm: new Set(['install', 'i', 'add', 'ci', 'publish', 'update', 'up', 'exec', 'x']), yarn: new Set(['add', 'install', 'publish', 'up', 'upgrade', 'dlx']), pnpm: new Set(['add', 'install', 'i', 'publish', 'up', 'update', 'dlx']), pip: new Set(['install', 'download']), pip3: new Set(['install', 'download']), cargo: new Set(['install', 'publish', 'update', 'fetch']), go: new Set(['get', 'install', 'mod']), docker: new Set(['pull', 'push', 'login']), gem: new Set(['install']), brew: new Set(['install', 'upgrade']), apt: new Set(['install', 'update', 'upgrade']), 'apt-get': new Set(['install', 'update', 'upgrade']), winget: new Set(['install', 'upgrade']), choco: new Set(['install', 'upgrade']), npx: new Set(['*']), bunx: new Set(['*']), pipx: new Set(['*']) };
const LOCAL_NPX = new Set(['tsc', 'eslint', 'prettier', 'vitest', 'jest', 'vite', 'mocha', 'playwright']);
const GIT_DESTRUCT = /^(?:reset\b.*--hard|clean\b|push\b.*(?:--force|--force-with-lease|\s-f\b)|branch\b.*\s-D\b|checkout\b.*\s--\s|restore\b|stash\s+(?:drop|clear)|filter-branch|reflog\s+expire|gc\b.*--prune)/;
const ENV_ASSIGN = /^[A-Za-z_][A-Za-z0-9_]*=\S*$/;

/** Komutu bölümlere ayırır (; && || | ve satır sonu). Tırnak içi ayrımı bilerek basit: belirsizlik daha yüksek risk sayılır. */
// Bölümleme: ; && || | satır sonu ve TEK & (arka plan: `ls & rm x` iki komuttur; `2>&1`, `>&2`, `&>` bölünmez). Grup işaretleri ( { baştan atılır: `(rm -rf x` ve `{ rm x; }` gerçek komutu gizlemesin.
function segments(cmd) {
  return String(cmd).split(/\r?\n|;|&&|\|\||\||(?<![<>&])&(?![>&])/).map((s) => s.trim().replace(/^[({!\s]+/, '').replace(/[)}\s]+$/, '')).filter(Boolean);
}

function classifySegment(seg) {
  const reasons = [];
  let level = 'read';
  const up = (l, why) => { if (rank(l) > rank(level)) level = l; if (why && !reasons.includes(why)) reasons.push(why); };
  const toks = seg.split(/\s+/).filter(Boolean);
  while (toks.length && ENV_ASSIGN.test(toks[0])) toks.shift();
  let name = (toks[0] || '').replace(/^["']|["']$/g, '').toLowerCase();
  name = path.basename(name.replace(/\\/g, '/')).replace(/\.(exe|cmd|bat|ps1)$/, '');
  const args = toks.slice(1);
  const sub = (args.find((a) => !a.startsWith('-')) || '').toLowerCase();
  if (!name) return { level, reasons };
  if (PRIV_CMDS.has(name)) up('privileged', name);
  else if (name === 'chmod') up(args.some((a) => /^-\w*R/.test(a)) ? 'privileged' : 'write', 'chmod');
  else if (DESTRUCT_CMDS.has(name)) up('destructive', name);
  else if (NET_CMDS.has(name)) up('network', name);
  else if (name === 'git') {
    const rest = args.join(' ').toLowerCase();
    if (GIT_DESTRUCT.test(rest.replace(/^(?:-c\s+\S+\s+)*/, ''))) up('destructive', 'git ' + sub);
    else if (NET_SUB.git.has(sub)) up('network', 'git ' + sub);
    else if (['status', 'log', 'diff', 'show', 'branch', 'blame', 'ls-files', 'rev-parse', 'describe', 'config', 'shortlog', 'grep'].includes(sub)) up('read');
    else up('write', 'git ' + sub);
  } else if (name === 'npx' && LOCAL_NPX.has(sub) && !args.some((x) => /^(?:-y|--yes|-p|--package|--call|-c)$/.test(x))) up('write', 'npx ' + sub); // yerelde kurulu bilinen araç: ağ gerekmez
  else if (NET_SUB[name] && (NET_SUB[name].has('*') || NET_SUB[name].has(sub))) up('network', name + ' ' + sub);
  else if (name === 'find') up(args.some((a) => ['-delete', '-exec', '-execdir', '-ok'].includes(a)) ? 'destructive' : 'read', args.includes('-delete') ? 'find -delete' : args.some((a) => a.startsWith('-exec')) ? 'find -exec' : '');
  else if (name === 'sed') up(args.some((a) => /^-\w*i/.test(a)) ? 'write' : 'read', args.some((a) => /^-\w*i/.test(a)) ? 'sed -i' : '');
  else if (['mv', 'move', 'ren', 'rename', 'cp', 'copy', 'xcopy', 'robocopy', 'mkdir', 'md', 'touch', 'tee', 'ln', 'set-content', 'add-content', 'out-file', 'new-item', 'copy-item', 'move-item', 'rename-item', 'patch', 'tar', 'zip', 'unzip', '7z'].includes(name)) up('write', name);
  else if (['node', 'python', 'python3', 'deno', 'bun', 'ruby', 'perl', 'php', 'bash', 'sh', 'zsh', 'powershell', 'pwsh', 'cmd', 'dotnet', 'cargo', 'go', 'npm', 'pnpm', 'yarn', 'make', 'cmake', 'mvn', 'gradle', 'pytest', 'tsc', 'npx', 'eslint', 'prettier'].includes(name)) up('write', name); // kod çalıştırır: dosya yazabilir
  else if (READ_CMDS.has(name)) up('read');
  else up('write', name || 'unknown'); // bilinmeyen program: değiştirebilir sayılır
  return { level, reasons };
}

/** -> { level: 'read'|'write'|'network'|'destructive'|'privileged', reasons: string[] }. Birden çok bölümde en yüksek düzey. */
function classifyCommand(cmd) {
  const text = String(cmd == null ? '' : cmd);
  let level = 'read';
  const reasons = [];
  const up = (l, why) => { if (rank(l) > rank(level)) level = l; if (why && !reasons.includes(why)) reasons.push(why); };
  if (/\|\s*(?:sudo\s+)?(?:ba|z|da|k)?sh\b|\|\s*(?:iex|invoke-expression)\b|\b(?:iex|invoke-expression)\b.*(?:iwr|irm|invoke-webrequest|downloadstring)/i.test(text)) up('destructive', 'pipe-to-shell');
  if (/\b(?:drop\s+(?:table|database)|truncate\s+table|delete\s+from)\b/i.test(text)) up('destructive', 'sql-destructive');
  if (/(^|[^>&0-9])>{1,2}\s*(?!\/dev\/null|nul\b|&)\S/.test(text)) up('write', 'redirect');
  if (/`|\$\(|\$\{/.test(text)) up('write', 'substitution');
  for (const s of segments(text)) { const r = classifySegment(s); up(r.level); for (const w of r.reasons) if (!reasons.includes(w)) reasons.push(w); }
  return { level, reasons: reasons.slice(0, 6) };
}
/**
 * "Ağ yok" kipi (G14): ajan komutlarının ortamına konan KISMİ kısıtlar. UYARI: tam yalıtım DEĞİLDİR; bu değişkenleri saymayan bir program (doğrudan soket, curl --noproxy vb.)
 * ağa çıkabilir. Gerçek yalıtım için kapsayıcıyı `--network none` ile başlat (G75). Ağ komutları (classifyCommand 'network') bu kipte de her seferinde onaya düşer.
 */
const NO_NET_ENV = Object.freeze({
  HTTP_PROXY: 'http://127.0.0.1:9', HTTPS_PROXY: 'http://127.0.0.1:9', ALL_PROXY: 'http://127.0.0.1:9',
  http_proxy: 'http://127.0.0.1:9', https_proxy: 'http://127.0.0.1:9', all_proxy: 'http://127.0.0.1:9', NO_PROXY: '', no_proxy: '',
  npm_config_offline: 'true', npm_config_audit: 'false', npm_config_fund: 'false', YARN_ENABLE_NETWORK: '0', PIP_NO_INDEX: '1', PIP_DISABLE_PIP_VERSION_CHECK: '1',
  CARGO_NET_OFFLINE: 'true', GOPROXY: 'off', GOFLAGS: '-mod=mod', HF_HUB_OFFLINE: '1', GIT_ALLOW_PROTOCOL: 'file', NOVA_AI_NO_NET: '1',
});
/** Otonom/tam modda bile onay isteyen düzeyler. */
const alwaysAsk = (level) => rank(level) >= rank('network');

// ---------- Kısıtlama profilleri (G7, G16 danış kipi) ----------
const PROFILE_MODES = ['full', 'readonly', 'folder', 'tests'];
const WRITE_TOOLS = new Set(['write_file', 'replace_in_file', 'edit_lines']);
const TEST_FILE = /(^|\/)(tests?|__tests__|spec|e2e)\/|\.(test|spec)\.[a-z0-9]+$|(^|\/)test_[^/]+\.py$|_test\.(go|py|rs)$/i;
/** İstemciden gelen profili doğrular: { mode, dir } (dir: köke göreli, '..' yok, en çok 200). Bilinmeyen = 'full'. */
function normalizeProfile(p) {
  const mode = p && PROFILE_MODES.includes(p.mode) ? p.mode : 'full';
  let dir = '';
  if (mode === 'folder') {
    const d = String((p && p.dir) || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '');
    dir = d && d.length <= 200 && !d.startsWith('/') && !/(^|\/)\.\.(\/|$)/.test(d) && !/^[A-Za-z]:/.test(d) && !d.includes('\0') ? d : '';
  }
  return { mode, dir };
}
/**
 * Araç çağrısı profile uygun mu? null = uygun, aksi halde modele dönecek Türkçe ret metni.
 * rel: yazma araçlarında hedef dosyanın köke göreli yolu ('/' ayraçlı).
 */
function checkProfile(profile, tool, rel, isSafeCommandFn, command) {
  const p = profile || { mode: 'full' };
  if (p.mode === 'full') return null;
  const isMcp = String(tool).startsWith('mcp__') || String(tool).startsWith('ext__'); // eklenti araçları (G61) MCP ile aynı profil kurallarına tabidir
  const isWrite = WRITE_TOOLS.has(tool);
  if (p.mode === 'readonly') {
    if (isWrite || tool === 'run_command' || isMcp) return 'Salt okunur profil (danış kipi): bu araç kapalı. Yalnız list_dir, read_file ve search_text kullan; değişiklik gerekiyorsa kullanıcıya öner.';
    return null;
  }
  if (p.mode === 'folder') {
    if (isWrite) {
      const r = String(rel || '').replace(/\\/g, '/');
      if (!p.dir || !(r === p.dir || r.startsWith(p.dir + '/'))) return `Klasör profili: yalnız "${p.dir || '(klasör seçilmedi)'}" altına yazılabilir.`;
    }
    if (isMcp) return 'Klasör profili: MCP araçları kapalı.';
    return null;
  }
  if (p.mode === 'tests') {
    if (isWrite && !TEST_FILE.test(String(rel || '').replace(/\\/g, '/'))) return 'Testler profili: yalnız test dosyalarına yazılabilir (tests/, __tests__/, *.test.*, *.spec.*).';
    if (tool === 'run_command' && !(isSafeCommandFn && isSafeCommandFn(String(command || '')))) return 'Testler profili: yalnız bilinen derleme/test/lint komutları çalıştırılabilir.';
    if (isMcp) return 'Testler profili: MCP araçları kapalı.';
  }
  return null;
}

// ---------- Tekrar eden hata sınırı (G3) ----------
function createFailureTracker(limit) {
  const max = Math.min(10, Math.max(2, Math.floor(Number(limit)) || 3));
  const counts = new Map();
  const keyOf = (tool, input) => { let j = ''; try { j = JSON.stringify(input); } catch { j = '?'; } return tool + ':' + j.slice(0, 600); };
  return {
    max,
    /** failed=false başarıda sayacı sıfırlar. -> 'ok' | 'warn' (bir önceki deneme) | 'stop' (sınır doldu). */
    record(tool, input, failed) {
      const k = keyOf(tool, input);
      if (!failed) { counts.delete(k); return 'ok'; }
      const n = (counts.get(k) || 0) + 1;
      counts.set(k, n);
      if (counts.size > 200) counts.delete(counts.keys().next().value);
      return n >= max ? 'stop' : n === max - 1 ? 'warn' : 'ok';
    }
  };
}

// ---------- Eylem günlüğü (G10) ----------
const MAX_RUNS = 20, MAX_ENTRIES = 500;
const clip = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, n);
/** scrub: sır temizleyici (ai-tools.scrubSecrets) dışarıdan verilir. */
function createActionLog(scrub) {
  const runs = new Map();
  return {
    add(runId, e) {
      let l = runs.get(runId);
      if (!l) { l = []; runs.set(runId, l); if (runs.size > MAX_RUNS) runs.delete(runs.keys().next().value); }
      if (l.length >= MAX_ENTRIES) return;
      l.push({ n: l.length + 1, at: Math.max(0, Number(e.at) || 0), tool: clip(e.tool, 40), target: clip(scrub ? scrub(e.target) : e.target, 240), risk: LEVELS.includes(e.risk) ? e.risk : undefined, ok: !!e.ok, ms: Math.max(0, Math.min(86400000, Number(e.ms) || 0)), note: e.note ? clip(e.note, 120) : undefined });
    },
    list(runId) { return (runs.get(runId) || []).map((x) => ({ ...x })); },
    clear(runId) { return runId ? runs.delete(runId) : (runs.clear(), true); }
  };
}
/** Günlüğü Markdown olarak biçimler (dışa aktarma). */
function logToMarkdown(entries, title) {
  const rows = entries.map((e) => `| ${e.n} | ${e.tool} | ${String(e.target).replace(/\\/g, '\\\\').replace(/\|/g, '\\|')} | ${e.risk || ''} | ${e.ok ? 'ok' : 'hata'} | ${e.ms} ms |`);
  return `# ${clip(title || 'Ajan eylem günlüğü', 80)}\n\n| # | Araç | Hedef | Risk | Sonuç | Süre |\n|---|---|---|---|---|---|\n${rows.join('\n')}\n`;
}

module.exports = { NO_NET_ENV, secretKinds, classifyCommand, alwaysAsk, normalizeProfile, checkProfile, createFailureTracker, createActionLog, logToMarkdown, LEVELS, PROFILE_MODES, TEST_FILE };
