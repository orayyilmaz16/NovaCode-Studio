// Kasa hook'ları (scripts/vault-hook.mjs): üretilen dosya/blok koruması, denetimin ne zaman çalışacağı, bildirimin süzülmesi,
// oturum başı bağlamı ve .claude/settings.json bağlantısı. Çalıştırma: node scripts/tests/vault-hook.test.cjs
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const script = path.join(root, 'scripts', 'vault-hook.mjs');

(async () => {
  const H = await import(pathToFileURL(script).href);
  const R = path.join(os.tmpdir(), 'nova-proje').split('\\').join('/'); // platformdan bağımsız mutlak kök (Windows ve Linux)
  const g = (ti) => H.guardVerdict({ tool_input: ti }, R);

  // ---- guard: üretilen dosyalar ve bloklar
  for (const f of ['docs/brain/LOG.md', 'docs/brain/STATE.md', 'docs/brain/MAP.md', 'docs/brain/AUDIT.md', 'docs/brain/MAP.canvas', 'durum.d/README.md', 'changelog.d/README.md', '.obsidian/graph.json', 'docs/brain/KOD-HARITASI.md', 'docs/brain/SURUM-HARITASI.md', 'docs/brain/PANO.md']) {
    ok(/üretilen bir dosyadır/.test(g({ file_path: `${R}/${f}` }) || ''), `guard: ${f} üretilen dosya uyarısı`);
  }
  ok(g({ file_path: `${R}/docs/brain/actions/mcp.md`, old_string: 'x' , new_string: 'y' }) === null, 'guard: normal not düzenlemesi sessiz');
  ok(/bloğunun içi üretilir/.test(g({ file_path: `${R}/docs/brain/actions/mcp.md`, old_string: '<!-- vault:links:start -->\nx' }) || ''), 'guard: vault bloğu içini düzenlemek uyarılır');
  ok(/bloğunun içi/.test(g({ file_path: `${R}/docs/brain/actions/mcp.md`, edits: [{ old_string: 'a', new_string: 'b' }, { old_string: 'c', new_string: '<!-- vault:index:end -->' }] }) || ''), 'guard: MultiEdit içindeki blok işareti yakalanır');
  ok(g({ file_path: `${R}/src/App.tsx`, old_string: '<!-- vault:x -->' }) === null, 'guard: md olmayan dosyada blok işareti uyarı çıkarmaz');
  ok(g({ file_path: path.join(os.tmpdir(), 'baska', 'docs/brain/LOG.md') }) === null && g({}) === null, 'guard: depo dışı yol ve boş girdi sessiz');

  // ---- post: yalnız kasa belgelerinde ve üretilen olmayanlarda denetim
  const c = (f) => H.shouldCheck({ tool_input: { file_path: `${R}/${f}` } }, R);
  ok(c('docs/brain/actions/mcp.md') && c('durum.d/20261213-000000-x-aaaa.md') && c('AGENT.md') && c('docs/wiki/Home.md') && c('changelog.d/x.md'), 'post: belge yazılınca denetim çalışır');
  ok(!c('src/App.tsx') && !c('docs/brain/LOG.md') && !c('docs/brain/MAP.md') && !c('scripts/vault.mjs') && !c('docs/brain/bases/Aksiyonlar.base'), 'post: kod ve üretilen dosyada denetim çalışmaz');

  // ---- gerçek sorun süzgeci
  const rp = H.realProblems(['üretilen bağlantı bloğu eski: a.md (npm run brain)', 'kırık referans: x', 'yetim not (hiç bağlantı yok): y']);
  ok(rp.count === 2 && rp.lines.length === 2 && !rp.lines.some((l) => /eski/.test(l)), 'bayat üretim bloğu hata sayılmaz (tur sonunda üretilir), gerçek sorunlar kalır');
  const many = H.realProblems(Array.from({ length: 10 }, (_, i) => 'kırık referans: ' + i), 6);
  ok(many.count === 10 && many.lines.length === 6 && many.more === 4, 'bildirim en çok 6 satır, kalan sayı verilir');

  // ---- oturum bağlamı
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-vh-'));
  const W = (f, t) => { fs.mkdirSync(path.join(tmp, path.dirname(f)), { recursive: true }); fs.writeFileSync(path.join(tmp, f), t); };
  ok(H.sessionContext(tmp) === '', 'oturum: harita/rapor yoksa boş (hata yok)');
  W('docs/brain/MAP.md', '# Harita\n\n## Açık işler (devir notlarından)\n- [[20261212-x|12.12.2026 · x]]: bir iş.\n- [[20261201-y|01.12.2026 · y]]: `kod` işi.\n\n## Çalışma alanı\n- baska\n');
  W('docs/brain/AUDIT.md', '## Kasa sağlığı (Obsidian notları)\n- Bölme zamanı: yok\n- Yaklaşan (≥ 16 KB): [[actions/motion|motion]] 16 KB\n- Wiki TR↔EN kayması: yok\n\n## Ölçümler\n- x\n');
  const sc = H.sessionContext(tmp);
  ok(/Açık işler/.test(sc) && /12\.12\.2026 · x: bir iş\./.test(sc) && /kod işi/.test(sc) && !/\[\[|`/.test(sc), 'oturum: açık işler bağlantı/kod işaretsiz düz metin');
  ok(/Kasa sağlığı/.test(sc) && /motion 16 KB/.test(sc) && !/Bölme zamanı/.test(sc) && !/kayması/.test(sc), 'oturum: yalnız sorunlu sağlık satırları (": yok" olanlar atlanır)');
  W('docs/brain/MAP.md', '## Açık işler (devir notlarından)\n' + Array.from({ length: 40 }, (_, i) => `- [[n${i}|d${i}]]: ${'uzun metin '.repeat(40)}`).join('\n') + '\n\n## Sonraki\n');
  const big = H.sessionContext(tmp);
  ok(big.length <= 1500 && big.split('\n').length <= 15, 'oturum: bağlam en çok 15 satır / 1500 karakter', String(big.length));
  fs.rmSync(tmp, { recursive: true, force: true });

  // ---- süreç düzeyi: gerçek çalıştırma, kapatma anahtarı, bozuk girdi
  const run = (mode, stdin, env = {}) => spawnSync(process.execPath, [script, mode], { cwd: root, input: stdin, encoding: 'utf8', env: { ...process.env, ...env }, timeout: 60000 });
  let r = run('guard', JSON.stringify({ tool_input: { file_path: path.join(root, 'docs/brain/LOG.md') } }));
  let j = JSON.parse(r.stdout || '{}');
  ok(r.status === 0 && j.hookSpecificOutput?.hookEventName === 'PreToolUse' && /Kasa uyarısı/.test(j.hookSpecificOutput.additionalContext) && !j.hookSpecificOutput.permissionDecision, 'süreç: guard varsayılan UYARIR, engellemez');
  r = run('guard', JSON.stringify({ tool_input: { file_path: path.join(root, 'docs/brain/LOG.md') } }), { NOVA_VAULTGUARD: 'block' });
  j = JSON.parse(r.stdout || '{}');
  ok(j.hookSpecificOutput?.permissionDecision === 'deny' && /üretilen/.test(j.hookSpecificOutput.permissionDecisionReason), 'süreç: NOVA_VAULTGUARD=block → deny');
  r = run('guard', JSON.stringify({ tool_input: { file_path: path.join(root, 'docs/brain/LOG.md') } }), { NOVA_VAULTHOOK: 'off' });
  ok(r.status === 0 && r.stdout === '', 'süreç: NOVA_VAULTHOOK=off hiçbir şey yapmaz');
  r = run('guard', 'bozuk json {{');
  ok(r.status === 0 && r.stdout === '', 'süreç: bozuk girdi hook akışını düşürmez');
  r = run('post', JSON.stringify({ tool_input: { file_path: path.join(root, 'src/App.tsx') } }));
  ok(r.status === 0 && r.stdout === '', 'süreç: kod dosyasında post sessiz');
  r = run('post', JSON.stringify({ tool_input: { file_path: path.join(root, 'docs/brain/actions/mcp.md') } }));
  ok(r.status === 0 && r.stdout === '', 'süreç: sağlıklı kasada post sessiz (gerçek depo)', r.stdout.slice(0, 300));
  r = run('session', '{}');
  ok(r.status === 0 && (r.stdout === '' || JSON.parse(r.stdout).hookSpecificOutput.hookEventName === 'SessionStart'), 'süreç: session geçerli JSON ya da boş');

  // ---- salt-okunur: post/guard/session dosya yazmaz (Edit "okunduktan sonra değişti" riski yok)
  const src = fs.readFileSync(script, 'utf8');
  ok(!/\bapply\s*\(/.test(src) && !/writeFileSync\([^)]*docs/.test(src), 'hook kasa dosyalarına yazmaz (yalnız önbellek dosyası)');

  // ---- settings.json bağlantısı
  const st = JSON.parse(fs.readFileSync(path.join(root, '.claude/settings.json'), 'utf8')).hooks;
  const cmd = (ev) => (st[ev] || []).flatMap((e) => (e.hooks || []).map((h) => ({ m: e.matcher, c: h.command, t: h.timeout })));
  ok(cmd('PreToolUse').some((x) => /vault-hook\.mjs guard/.test(x.c) && x.m === 'Edit|Write|MultiEdit' && x.t <= 10), 'settings: PreToolUse guard bağlı (kısa zaman aşımı)');
  ok(cmd('PostToolUse').some((x) => /vault-hook\.mjs post/.test(x.c) && x.m === 'Edit|Write|MultiEdit' && x.t <= 30), 'settings: PostToolUse denetim bağlı');
  ok(cmd('SessionStart').some((x) => /vault-hook\.mjs session/.test(x.c)), 'settings: SessionStart özeti bağlı');
  ok(cmd('Stop').some((x) => /doc-sync\.mjs stop/.test(x.c)) && cmd('UserPromptSubmit').some((x) => /doc-sync\.mjs prompt/.test(x.c)), 'settings: mevcut doc-sync hook\'ları korunmuş');

  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm kasa hook testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
