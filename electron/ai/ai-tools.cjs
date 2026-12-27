// Ajan araçları (ai.cjs'den ayrıldı): araç tanımları (TOOLS), araç çalıştırıcı (runTool), yol ve komut güvenliği, gizli bilgi temizleme.
// Güvenlik:
// - Her yol resolveInRoot'tan geçer: çalışma klasörü içi, sembolik bağ kaçışı yok, gizli dosya yok, .git altına yazma yok.
// - Yazma araçları onay ister ("otomatik onay" açıksa sormaz); komut her zaman onay ister, otonom modda yalnız isSafeCommand kalıpları
//   ve bu çalıştırmada derlemeyi etkileyen dosya (isRiskyPath) değişmediyse onaysız çalışır.
// Testler: scripts/tests/ai-tools.test.cjs, ai-security.test.cjs (ai.cjs `_test` üzerinden).
const path = require('path');
const fs = require('fs');
const { exec, execFile, spawn } = require('child_process');
const search = require('../workspace/search.cjs');
const { TextBuffer } = require('../workspace/textbuffer.cjs');
const { SECRET_FILE } = require('../security/secret-files.cjs');
const guard = require('./agent-guard.cjs');

const MAX_READ = 200 * 1024;
const MAX_OUT = 20 * 1024;

// Komut ağacını öldür (kabuk + torunlar): Windows'ta taskkill /T, diğerlerinde süreç grubu.
function killTree(child) {
  if (!child || !child.pid) return;
  try {
    if (process.platform === 'win32') spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }).on('error', () => {});
    else { try { process.kill(-child.pid, 'SIGKILL'); } catch { child.kill('SIGKILL'); } }
  } catch { /* çoktan bitti */ }
}

// Uzak sağlayıcıya giden bağlam metninde anahtar/gizli kalıplarını temizle (ana süreç; renderer'a güvenilmez).
const PRIVATE_KEY_BLOCK = /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g;
const TOKEN_LIKE = /\b(?:sk-ant-[\w-]{16,}|sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{30,}|AKIA[0-9A-Z]{16}|xox[baprs]-[\w-]{10,}|AIza[0-9A-Za-z_-]{35})\b/g;
const SECRET_ASSIGN = /\b((?:password|passwd|secret|api[_-]?key|access[_-]?key|auth[_-]?token|token)\w*\s*[:=]\s*["']?)(?=[A-Za-z0-9+\/_=.-]*\d)[A-Za-z0-9+\/_=.-]{12,}/gi;
function scrubSecrets(text) {
  return String(text).replace(PRIVATE_KEY_BLOCK, '<REDACTED>').replace(TOKEN_LIKE, '<REDACTED>').replace(SECRET_ASSIGN, '$1<REDACTED>');
}

// ---------- Çalışma klasörü ve araçlar ----------
function resolveInRoot(root, p, forWrite = false) {
  if (!root) throw new Error('Açık çalışma klasörü yok.');
  if (typeof p !== 'string' || !p || p.includes('\0')) throw new Error('Geçersiz yol.');
  // Küçük modeller yolun başına klasör adını ekleyebilir ("proje/src/a.ts"): kök adı varsa ve gerçek öğe yoksa soy
  let rp = p;
  const base = path.basename(root);
  const norm = p.split('\\').join('/');
  if (norm.startsWith(base + '/') && !fs.existsSync(path.resolve(root, p))) rp = norm.slice(base.length + 1);
  const abs = path.resolve(root, rp);
  const rel = path.relative(root, abs);
  if (rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel)) throw new Error('Yol çalışma klasörü dışında.');
  // Sembolik bağ kaçışı: var olan en yakın üst öğenin gerçek yolu da kök içinde olmalı
  let probe = abs;
  while (!fs.existsSync(probe) && probe !== path.dirname(probe)) probe = path.dirname(probe);
  const real = fs.realpathSync(probe);
  const realRoot = fs.realpathSync(root);
  const r2 = path.relative(realRoot, real);
  if (r2 === '..' || r2.startsWith('..' + path.sep) || path.isAbsolute(r2)) throw new Error('Yol çalışma klasörü dışına işaret ediyor.');
  if (SECRET_FILE.test(abs)) throw new Error('Gizli dosyalara erişim engelli.');
  // .git altına yazma yok: hook/config ile kod çalıştırma yolunu kapatır
  if (forWrite && rel.split(/[\\/]/).some((seg) => seg.toLowerCase() === '.git')) throw new Error('.git klasörüne yazılamaz.');
  return abs;
}

const TOOLS = [
  { name: 'list_dir', description: 'Bir klasörün içeriğini listeler (çalışma klasörüne göre yol; "." kök).', input_schema: { type: 'object', properties: { path: { type: 'string' } }, required: ['path'] } },
  { name: 'read_file', description: 'Dosya içeriğini okur (satır numaralı). İsteğe bağlı start_line/end_line.', input_schema: { type: 'object', properties: { path: { type: 'string' }, start_line: { type: 'integer' }, end_line: { type: 'integer' } }, required: ['path'] } },
  { name: 'search_text', description: 'Projede metin arar (büyük/küçük harf duyarsız). Eşleşen dosya:satır döner.', input_schema: { type: 'object', properties: { query: { type: 'string' }, regex: { type: 'boolean' } }, required: ['query'] } },
  { name: 'write_file', description: 'Dosyayı tamamen yazar/oluşturur. Kullanıcı onayı gerekir.', input_schema: { type: 'object', properties: { path: { type: 'string' }, content: { type: 'string' } }, required: ['path', 'content'] } },
  { name: 'edit_lines', description: 'Dosyada satır aralıklarını değiştirir. Satır numaraları read_file çıktısındaki gibidir (1 tabanlı, uçlar dahil). Birden çok düzenleme ÖZGÜN numaralara göre atomik uygulanır (biri geçersizse hiçbiri uygulanmaz). Araya ekleme için end_line = start_line - 1; silmek için text boş. Çok satırlı değişiklikte replace_in_file yerine bunu tercih et. Kullanıcı onayı gerekir.', input_schema: { type: 'object', properties: { path: { type: 'string' }, edits: { type: 'array', items: { type: 'object', properties: { start_line: { type: 'integer' }, end_line: { type: 'integer' }, text: { type: 'string' } }, required: ['start_line', 'end_line', 'text'] } } }, required: ['path', 'edits'] } },
  { name: 'replace_in_file', description: 'Dosyada tek bir benzersiz metni değiştirir (old, dosyada tam bir kez geçmeli). Kullanıcı onayı gerekir.', input_schema: { type: 'object', properties: { path: { type: 'string' }, old: { type: 'string' }, new: { type: 'string' } }, required: ['path', 'old', 'new'] } },
  { name: 'debug_inspect', description: 'SALT OKUNUR hata ayıklama (Node/JS ve Python .py): dosyayı kesme noktalarıyla çalıştırır, ilk durakta çağrı yığınını, yerel/kapsam değişkenlerini ve izleme ifadelerini (yan etkisiz) okur, oturumu kapatır. "Bu değer neden null/yanlış?" için. Python\'da koşullu kesme noktası, N. isabet ve adım adım ilerleme (steps/step_mode) vardır. Değer yazma yok. Kullanıcı onayı gerekir (her çağrıda).', input_schema: { type: 'object', properties: { file: { type: 'string', description: 'Çalıştırılacak .js/.mjs/.cjs (çalışma klasörüne göre yol)' }, lines: { type: 'array', items: { type: 'integer' }, maxItems: 5, description: 'Kesme noktası satırları (1 tabanlı, en çok 5)' }, watch: { type: 'array', items: { type: 'string' }, maxItems: 8, description: 'Durakta okunacak ifadeler (yan etkisiz)' }, args: { type: 'array', items: { type: 'string' }, maxItems: 10 }, timeout_sec: { type: 'integer', description: '3–60, varsayılan 20' }, conditions: { type: 'object', description: 'YALNIZ Python: koşullu kesme noktası, {"satır": "ifade"} (ör. {"14": "i == 3"}); ifade yalnız ad/öznitelik/indeks/aritmetik/karşılaştırma/mantık/len/abs/min/max/str/int destekler, kullanıcı kodu çalışmaz', additionalProperties: { type: 'string' } }, hit_count: { type: 'integer', description: 'YALNIZ Python: N. isabette dur (1–1000, varsayılan 1)' }, steps: { type: 'integer', description: 'YALNIZ Python: durduktan sonra en çok N satır ilerle (0–20) ve her adımda değişen yerel değişkenleri oku' }, step_mode: { type: 'string', enum: ['into', 'over', 'out'], description: 'YALNIZ Python adımlama: into (işleve gir), over (üstünden geç), out (işlevden çık)' } }, required: ['file', 'lines'] } },
  { name: 'run_command', description: 'Çalışma klasöründe kabuk komutu çalıştırır (60 sn; derleme/test komutlarında 180 sn sınır). Kullanıcı onayı gerekir; otonom modda yalnız güvenli derleme/test/lint komutları (npm run build|test|lint, npx tsc --noEmit, cargo/go/dotnet build|test, pytest) onaysız çalışır. Her komutu ayrı çağır, && | ; kullanma.', input_schema: { type: 'object', properties: { command: { type: 'string' } }, required: ['command'] } }
];

// ---------- Otonom mod: yalnız güvenli derleme/test/lint komutları onaysız çalışır ----------
// Kabuk birleştirme, yönlendirme ve değiştirme karakterleri yasak; yalnız bilinen komut kalıpları ve argümansız (veya yalnız yol alan) biçimleri.
const SHELL_META = /[;&|<>`$(){}\\^%!\r\n"'*?~]/;
const SAFE_CMDS = [
  /^npm (?:run )?(?:test|build|lint|typecheck|type-check|check|compile)(?::[\w-]+)?$/,
  /^npx tsc --noEmit(?: -p [\w.\/-]+)?$/,
  /^node --check [\w.\/-]+$/,
  /^cargo (?:build|check|test|clippy)(?: --release)?$/,
  /^go (?:build|vet|test) [\w.\/-]+$/,
  /^dotnet (?:build|test)(?: [\w.\/-]+)?$/,
  /^(?:python -m )?pytest(?: [\w.\/][\w.\/-]*)?$/
];
function isSafeCommand(cmd) {
  return cmd.length <= 200 && !SHELL_META.test(cmd) && SAFE_CMDS.some((re) => re.test(cmd));
}
// Derleme sırasında kod çalıştırabilen dosyalar: bu çalıştırmada değiştirildiyse güvenli komutlar bile onay ister
// (ajanın package.json'a kötü bir betik yazıp sonra "npm run build" ile tetiklemesini engeller).
const RISKY_NAME = new Set(['package.json', 'package-lock.json', '.npmrc', 'makefile', 'cargo.toml', 'build.rs', 'go.mod', 'pom.xml', 'build.gradle', '.env']);
const RISKY_EXT = new Set(['.sh', '.bat', '.cmd', '.ps1', '.csproj', '.sln', '.targets', '.props']);
function isRiskyPath(root, file) {
  const rel = path.relative(root, file).split(path.sep).join('/').toLowerCase();
  const base = path.basename(rel);
  return RISKY_NAME.has(base) || /(^|\/)\.git(\/|$)/.test(rel) || RISKY_EXT.has(path.extname(base)) || /^(scripts|\.github|\.husky|node_modules)\//.test(rel)
    || /(^|\/)(vite|webpack|rollup|esbuild|tsup|next|nuxt|svelte|babel|jest|vitest|eslint|postcss|tailwind)\.config\./.test(rel) || base.startsWith('.babelrc');
}

const pe = require('./partial-edit.cjs');
const PICK_MAX = 1000; // satır seçimi için en çok değişen satır (aşılırsa yalnız hepsi/hiçbiri)
const FILE_EDIT_TOOLS = new Set(['write_file', 'replace_in_file', 'edit_lines']);
const clip = (s, n = MAX_OUT) => (s.length > n ? s.slice(0, n) + `\n…(${s.length - n} karakter kesildi)` : s);

// Salt okunur araç sonuçları önbelleklenir (ctx.cache verildiyse); yazma/komut/MCP çağrısı önbelleği temizler
async function runTool(name, input, ctx) {
  const cache = ctx.cache;
  if (!cache) return runToolRaw(name, input, ctx);
  if (cache.isCacheable(name)) {
    const hit = cache.get(name, input, ctx.root);
    if (hit !== undefined) return hit;
    const out = await runToolRaw(name, input, ctx);
    cache.set(name, input, ctx.root, out);
    return out;
  }
  try { return await runToolRaw(name, input, ctx); } finally { cache.invalidate(); }
}

async function runToolRaw(name, input, ctx) {
  const { root, approve, autoApproveEdits, allowCommands } = ctx;
  input = input && typeof input === 'object' ? input : {};
  // Kısıtlama profili (salt okunur / klasör / testler): araç çalışmadan önce denetlenir, ret metni modele döner
  if (ctx.profile && ctx.profile.mode !== 'full') {
    const rel = FILE_EDIT_TOOLS.has(name) ? path.relative(root, resolveInRoot(root, input.path, true)).split(path.sep).join('/') : '';
    const refuse = guard.checkProfile(ctx.profile, name, rel, isSafeCommand, input.command);
    if (refuse) return refuse;
  }
  // Gizli bilgi bekçisi: içerikte anahtar/belirteç izi varsa otomatik onay devre dışı kalır ve onay kartı uyarır
  const warnOf = (text) => { const k = guard.secretKinds(text); return k.length ? { warn: `⚠ ${k.join(', ')} · `, auto: false } : { warn: '', auto: !!autoApproveEdits }; };
  switch (name) {
    case 'list_dir': {
      const dir = resolveInRoot(root, input.path || '.');
      const ents = fs.readdirSync(dir, { withFileTypes: true }).filter((e) => !search.IGNORED.has(e.name)).slice(0, 300);
      return ents.map((e) => (e.isDirectory() ? e.name + '/' : e.name)).join('\n') || '(boş)';
    }
    case 'read_file': {
      const file = resolveInRoot(root, input.path);
      const st = fs.statSync(file);
      if (!st.isFile()) throw new Error('Dosya değil.');
      if (st.size > MAX_READ * 5) throw new Error('Dosya çok büyük.');
      const lines = fs.readFileSync(file, 'utf8').split('\n');
      const a = Math.max(1, Number(input.start_line) || 1);
      const b = Math.min(lines.length, Number(input.end_line) || lines.length);
      return clip(lines.slice(a - 1, b).map((l, i) => `${a + i}: ${l}`).join('\n'), MAX_READ);
    }
    case 'search_text': {
      if (!root) throw new Error('Açık çalışma klasörü yok.');
      const res = await search.searchText(root, { query: String(input.query || ''), regex: !!input.regex, caseSensitive: false, maxResults: 80 });
      return res.results.map((r) => `${r.rel}:${r.line}: ${r.text}`).join('\n') || 'Eşleşme yok.';
    }
    case 'write_file': {
      const file = resolveInRoot(root, input.path, true);
      if (typeof input.content !== 'string' || input.content.length > 2 * 1024 * 1024) throw new Error('İçerik geçersiz veya çok büyük.');
      const existed = fs.existsSync(file);
      const sg = warnOf(input.content);
      const ok = sg.auto || (await approve({ tool: name, risk: sg.warn ? 'secret' : undefined, summary: `${sg.warn}${existed ? 'Üzerine yaz' : 'Oluştur'}: ${path.relative(root, file)}`, preview: clip(input.content, 4000) }));
      if (!ok) return 'Kullanıcı reddetti.';
      fs.mkdirSync(path.dirname(file), { recursive: true });
      if (ctx.snap) await ctx.snap(file); // yerel geçmiş: eski içerik, kaynak 'agent' (G68)
      fs.writeFileSync(file, input.content, 'utf8');
      ctx.changed.add(file);
      search.invalidateFileList(root);
      if (isRiskyPath(root, file)) ctx.riskyTouched = true;
      return `Yazıldı: ${path.relative(root, file)}`;
    }
    case 'edit_lines': {
      const file = resolveInRoot(root, input.path, true);
      const rawEdits = Array.isArray(input.edits) ? input.edits.slice(0, 50) : [];
      if (!rawEdits.length) throw new Error('edits boş olamaz.');
      const st = fs.statSync(file);
      if (!st.isFile() || st.size > 2 * 1024 * 1024) throw new Error('Dosya değil veya çok büyük.');
      const src = fs.readFileSync(file, 'utf8');
      const edits = rawEdits.map((e) => ({ startLine: Number(e.start_line), endLine: Number(e.end_line), text: String(e.text ?? '') }));
      const orig = new TextBuffer(src);
      const buf = new TextBuffer(src);
      try { buf.applyLineEdits(edits); } catch (err) { throw new Error(err.message); } // geçersiz/çakışan düzenleme: dosya değişmez
      const rel = path.relative(root, file);
      const sorted = [...edits].sort((a, b) => a.startLine - b.startLine);
      const preview = sorted.map((e) => {
        const old = [];
        for (let n = e.startLine; n <= e.endLine; n++) old.push('- ' + orig.getLine(n));
        const neu = e.text === '' ? [] : e.text.split(/\r\n|\r|\n/).map((l) => '+ ' + l);
        return `@@ satır ${e.startLine}${e.endLine >= e.startLine ? '-' + e.endLine : ' (öncesine ekleme)'} @@\n${[...old, ...neu].join('\n')}`;
      }).join('\n');
      // Satır satır kabul/ret: her düzenleme eski ↔ yeni LCS işlemlerine bölünür; arayüz değişen satırları tek tek seçer (partial-edit.cjs)
      const hunks = [];
      let totalChanges = 0;
      for (const e of sorted) {
        const oldL = [];
        for (let n = e.startLine; n <= e.endLine; n++) oldL.push(orig.getLine(n));
        const ops = pe.diffOps(oldL, e.text === '' ? [] : e.text.split(/\r\n|\r|\n/));
        hunks.push({ e, ops, base: totalChanges, hdr: `@@ satır ${e.startLine}${e.endLine >= e.startLine ? '-' + e.endLine : ' (öncesine ekleme)'} @@` });
        totalChanges += pe.countChanges(ops);
      }
      const lineOps = totalChanges > 0 && totalChanges <= PICK_MAX ? hunks.flatMap((h) => [{ t: 'hunk', text: h.hdr }, ...pe.displayOps(h.ops, h.base)]).slice(0, 1500) : undefined;
      const sg = warnOf(edits.map((e) => e.text).join('\n'));
      const dec = sg.auto ? true : await approve({ tool: name, risk: sg.warn ? 'secret' : undefined, summary: `${sg.warn}Satır düzenle: ${rel} (${edits.length} düzenleme)`, preview: clip(preview, 4000), ...(lineOps ? { ops: lineOps, total: totalChanges } : {}) });
      const verdict = pe.resolveDecision(dec, totalChanges);
      if (!verdict.ok) return 'Kullanıcı reddetti.';
      let finalBuf = buf;
      if (verdict.partial) {
        const part = hunks.map((h) => {
          const lines = pe.applyOps(h.ops, verdict.accepted, h.base);
          const same = lines.length === (h.ops.filter((o) => o.t !== 'add').length) && h.ops.filter((o) => o.t !== 'add').every((o, i) => o.text === lines[i]);
          return same ? null : { startLine: h.e.startLine, endLine: h.e.endLine, text: lines.join('\n') };
        }).filter(Boolean);
        finalBuf = new TextBuffer(src);
        try { finalBuf.applyLineEdits(part); } catch (err) { throw new Error(err.message); }
      }
      if (ctx.snap) await ctx.snap(file); // yerel geçmiş: eski içerik, kaynak 'agent' (G68)
      fs.writeFileSync(file, finalBuf.getText(), 'utf8');
      ctx.changed.add(file);
      search.invalidateFileList(root);
      if (isRiskyPath(root, file)) ctx.riskyTouched = true;
      // Doğrulama için ilk düzenlemenin yeni satır numaralarıyla çevresini göster (model sonucu kontrol edebilsin)
      const first = sorted[0];
      const newCount = first.text === '' ? 0 : first.text.split(/\r\n|\r|\n/).length;
      const from = Math.max(1, first.startLine - 2);
      const to = Math.min(finalBuf.lineCount, first.startLine + Math.max(newCount, 1) + 1);
      const ctxLines = [];
      for (let n = from; n <= to; n++) ctxLines.push(`${n}: ${finalBuf.getLine(n)}`);
      const partialNote = verdict.partial ? ` Kullanıcı değişikliğin yalnız ${verdict.picked}/${totalChanges} satırını kabul etti; sonucu read_file ile kontrol et.` : '';
      return `Düzenlendi: ${rel} — ${edits.length} düzenleme, ${orig.lineCount} → ${finalBuf.lineCount} satır.${partialNote}\n${clip(ctxLines.join('\n'), 1200)}`;
    }
    case 'replace_in_file': {
      const file = resolveInRoot(root, input.path, true);
      const src = fs.readFileSync(file, 'utf8');
      const old = String(input.old ?? '');
      if (!old) throw new Error('old boş olamaz.');
      const count = src.split(old).length - 1;
      if (count !== 1) throw new Error(`old dosyada ${count} kez geçiyor; tam bir kez geçmeli.`);
      const neuText = String(input.new ?? '');
      const eol = old.includes('\r\n') ? '\r\n' : '\n';
      const ops = pe.diffOps(old.split(/\r?\n/), neuText.split(/\r?\n/));
      const total = pe.countChanges(ops);
      const lineOps = total > 0 && total <= PICK_MAX && old.length <= 20000 && neuText.length <= 20000 ? pe.displayOps(ops, 0) : undefined;
      const sg = warnOf(neuText);
      const dec = sg.auto ? true : await approve({ tool: name, risk: sg.warn ? 'secret' : undefined, summary: `${sg.warn}Düzenle: ${path.relative(root, file)}`, preview: `- ${clip(old, 1500)}\n+ ${clip(neuText, 1500)}`, ...(lineOps ? { ops: lineOps, total } : {}) });
      const verdict = pe.resolveDecision(dec, total);
      if (!verdict.ok) return 'Kullanıcı reddetti.';
      const replacement = verdict.partial ? pe.applyOps(ops, verdict.accepted, 0).join(eol) : neuText;
      if (ctx.snap) await ctx.snap(file); // yerel geçmiş: eski içerik, kaynak 'agent' (G68)
      fs.writeFileSync(file, src.replace(old, () => replacement), 'utf8');
      ctx.changed.add(file);
      search.invalidateFileList(root);
      if (isRiskyPath(root, file)) ctx.riskyTouched = true;
      return `Düzenlendi: ${path.relative(root, file)}${verdict.partial ? ` — kullanıcı değişikliğin yalnız ${verdict.picked}/${total} satırını kabul etti; sonucu read_file ile kontrol et.` : ''}`;
    }
    case 'debug_inspect': {
      const ignoreNote = (x) => (x && Array.isArray(x.ignoredConditions) && x.ignoredConditions.length ? ` Uyarı: conditions anahtarı satır numarası olmalı ve lines içinde yer almalı, anahtar bu çağrıda kesme noktası verdiğin satırlardan biri olmalı (${(x.lines || []).join(', ')}), ifade değişken ifadesidir, örn. {"${(x.lines || [1])[0]}": "i == 3"}; yok sayıldı: ${x.ignoredConditions.join(', ')}.` : '');
      if (!ctx.debugInspect) throw new Error('Hata ayıklayıcı kullanılamıyor.');
      if (ctx.profile && ctx.profile.mode && ctx.profile.mode !== 'full') return 'Bu profilde hata ayıklama kapalı.';
      if (!allowCommands) return 'Komut çalıştırma ayarlardan kapalı (hata ayıklama bir süreç çalıştırır).';
      const abs = resolveInRoot(root, input.file);
      const lines = (Array.isArray(input.lines) ? input.lines : []).map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 1000000).slice(0, 5);
      if (!lines.length) throw new Error('lines: en az bir geçerli satır gerekli.');
      const watch = (Array.isArray(input.watch) ? input.watch : []).map((x) => String(x).slice(0, 300)).slice(0, 8);
      const args = (Array.isArray(input.args) ? input.args : []).map((x) => String(x).slice(0, 200)).slice(0, 10);
      if (ctx.trusted === false && !(ctx.requestTrust && await ctx.requestTrust())) return 'Kullanıcı reddetti (klasör güvenilmiyor).';
      const okd = await approve({ tool: name, risk: 'exec', summary: `Hata ayıklama (salt okunur): ${path.relative(root, abs).split(path.sep).join('/')} · satır ${lines.join(', ')}${ctx.container ? ' [ana makinede çalışır, kapsayıcıda değil]' : ''}`, preview: `Dosya çalıştırılır; ilk durakta değişkenler/yığın okunur, oturum kapatılır.${watch.length ? '\nİzleme: ' + watch.join(' ; ') : ''}${args.length ? '\nArgümanlar: ' + args.join(' ') : ''}` });
      if (!okd) return 'Kullanıcı reddetti.';
      // Python'a özgü: koşullu kesme noktası / N. isabet / adımlama (JS hata ayıklayıcı yok sayar). Koşul ifadeleri hedef süreçte AST beyaz listesiyle değerlendirilir.
      const conditions = {};
      if (input.conditions && typeof input.conditions === 'object' && !Array.isArray(input.conditions)) for (const [k, v] of Object.entries(input.conditions).slice(0, 5)) if (typeof v === 'string') conditions[String(k).slice(0, 8)] = v.slice(0, 120);
      const r = await ctx.debugInspect({ root, file: abs, lines, watch, args, conditions, hitCount: Number(input.hit_count) || 1, steps: Number(input.steps) || 0, stepMode: typeof input.step_mode === 'string' ? input.step_mode : 'into', timeoutMs: (Number(input.timeout_sec) || 20) * 1000, env: ctx.noNet ? guard.NO_NET_ENV : {} });
      if (!r.success) return 'Hata: ' + (r.error === 'busy' ? 'kullanıcının hata ayıklama oturumu açık; önce kapatılmalı.' : r.error === 'trust-required' ? 'klasör güvenilir değil.' : r.error === 'invalid-file' ? 'dosya çalışma klasöründe bir .js/.mjs/.cjs ya da .py olmalı.' : r.error === 'no-python' ? 'Python bulunamadı (python/python3 PATH\'te olmalı).' : String(r.error));
      if (!r.hit) return clip(scrubSecrets(`Kesme noktasına ulaşılmadı (${r.exited ? 'program bitti' : 'zaman aşımı'}).${r.condError ? ` Koşul hatası (satır ${r.condError.line}): ${r.condError.error}.` : ''}${ignoreNote(r)}${r.output ? '\n[çıktı]\n' + r.output : ''}`));
      const txt = [`Durdu: ${r.reason}`, ...(ignoreNote(r) ? [ignoreNote(r).trim()] : []), 'Yığın:', ...r.stack.map((f) => `  ${f.name} (${f.file}:${f.line})`), 'Değişkenler:', ...r.vars.map((v) => `  [${v.scope}] ${v.name} = ${v.value}`), ...(r.watch.length ? ['İzleme:', ...r.watch.map((w) => `  ${w.expr} => ${w.error ? 'hata: ' + w.error : w.value}`)] : []), ...(Array.isArray(r.steps) && r.steps.length ? ['Adımlar:', ...r.steps.map((st, i) => `  ${i + 1}. ${st.name} (${st.file}:${st.line})${st.changed && st.changed.length ? ' → ' + st.changed.map((c) => `${c.name} = ${c.value}`).join(', ') : ''}`), ...(r.ended ? ['  (program adımlar bitmeden sona erdi)'] : []), ...(r.final && (r.final.watch || []).length ? ['Son durum izleme:', ...(r.final.watch || []).map((w) => `  ${w.expr} => ${w.error ? 'hata: ' + w.error : w.value}`)] : [])] : []), ...(r.output ? ['[çıktı]', r.output] : [])].join('\n');
      return clip(scrubSecrets(txt));
    }
    case 'run_command': {
      if (!allowCommands) return 'Komut çalıştırma ayarlardan kapalı.';
      const cmd = String(input.command || '').trim();
      if (!cmd || cmd.length > 2000) throw new Error('Komut geçersiz.');
      // Otonom mod: güvenli derleme/test komutu ve bu çalıştırmada derlemeyi etkileyen dosya değişmediyse onaysız
      const risk = guard.classifyCommand(cmd);
      // Katı ağ yok (G14): ağsız kapsayıcı çalışmıyorsa komut hiç çalışmaz (tam yalıtım yalnız kapsayıcıda mümkün)
      if (ctx.noNetStrict && !(ctx.container && ctx.container.network === false)) return 'Katı ağ yok kipi açık: komut çalıştırılmadı. Ayarlar > Yapay zekâ bölümünden ağsız kapsayıcıyı başlat. / Strict no-network mode: command not run; start a network-less container in Settings > AI.';
      const secretInCmd = guard.secretKinds(cmd).length > 0;
      let safe = !!ctx.autoSafeCommands && !ctx.riskyTouched && isSafeCommand(cmd) && !guard.alwaysAsk(risk.level) && !secretInCmd;
      // Güvenilmeyen klasörde onaysız çalıştırma yok: önce klasör güveni istenir (tek sefer; ret = her komut onay ister)
      if (safe && ctx.trusted === false) safe = ctx.requestTrust ? await ctx.requestTrust() : false;
      const ok = safe || (await approve({ tool: name, risk: secretInCmd ? 'secret' : risk.level, riskReasons: risk.reasons, summary: (ctx.container ? '[kapsayıcı] ' : '') + (ctx.noNet && ctx.container && ctx.container.network === false ? '[ağ yok: kapsayıcı --network none, tam yalıtım] ' : ctx.noNet && risk.level === 'network' ? '[ağ yok kipi: tam yalıtım değildir] ' : '') + (secretInCmd ? '⚠ gizli bilgi izi · ' : '') + (ctx.riskyTouched && ctx.autoSafeCommands ? 'Komut çalıştır (derlemeyi etkileyen dosya değişti)' : 'Komut çalıştır'), preview: cmd }));
      if (!ok) return 'Kullanıcı reddetti.';
      // Komutun dosya etkileri (git deposunda): önce durum özeti, sonra değişenler kontrol noktasına (geri alınabilir); git geçmişi yalnız raporlanır
      const fx = ctx.cmdFx ? await ctx.cmdFx.begin(root).catch(() => null) : null;
      const cmdOut = await new Promise((resolve) => {
        const done = (err, stdout, stderr) => {
          if (ctx.procs) ctx.procs.delete(child);
          if (err && err.killed) {
            killTree(child); // zaman aşımı: torunlar da gitsin
            const ka = execId && require('./agent-container.cjs').killArgs(ctx.container.name, execId);
            if (ka) execFile('docker', ka, { timeout: 15000, windowsHide: true }, () => {}); // kapsayıcı içindeki süreç de (G75)
          }
          const body = `${err ? `çıkış hatası: ${err.code ?? err.message}\n` : ''}${stdout}${stderr ? `\n[stderr]\n${stderr}` : ''}`.trim() || '(çıktı yok)';
          resolve(clip(execId ? require('./agent-container.cjs').mapOut(body) : body)); // kapsayıcı yolları köke göreli döner (G75)
        };
        const opts = { timeout: safe || isSafeCommand(cmd) ? 180000 : 60000, maxBuffer: 1024 * 1024, windowsHide: true, detached: process.platform !== 'win32' };
        // Geliştirme kapsayıcısı (G75): komut ana makinede değil, bağlı kapsayıcıda (docker exec, kabuksuz) koşar; dosya araçları ana makinede kalır
        const inCtr = ctx.container && /^[a-zA-Z0-9_.-]{1,64}$/.test(String(ctx.container.name));
        const execId = inCtr ? require('crypto').randomBytes(8).toString('hex') : '';
        const child = inCtr
          ? execFile('docker', require('./agent-container.cjs').execArgs(ctx.container.name, require('./agent-container.cjs').mapCmd(cmd, root), ctx.noNet ? guard.NO_NET_ENV : null, execId), opts, done)
          : exec(cmd, { ...opts, cwd: root, env: { ...process.env, NOVA_AI_AGENT: '1', ...(ctx.noNet ? guard.NO_NET_ENV : {}) } }, done);
        if (ctx.procs) ctx.procs.add(child);
      });
      const fxNote = fx ? await ctx.cmdFx.finish(fx).catch(() => '') : '';
      return fxNote ? clip(cmdOut + '\n' + fxNote) : cmdOut;
    }
    default:
      if (name.startsWith('mcp__') && ctx.mcp) return clip(await ctx.mcp.callFromAgent(name, input, { approve, signal: ctx.signal }));
      if (name.startsWith('ext__') && ctx.extTools) return clip(await ctx.extTools.call(name, input, { approve, signal: ctx.signal }));
      throw new Error('Bilinmeyen araç: ' + name);
  }
}

module.exports = { MAX_READ, MAX_OUT, TOOLS, FILE_EDIT_TOOLS, killTree, scrubSecrets, resolveInRoot, isSafeCommand, isRiskyPath, clip, runTool };
