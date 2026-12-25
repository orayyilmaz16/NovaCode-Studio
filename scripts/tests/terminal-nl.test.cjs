// Terminalde "# istek" → komut önerisi (G71): src/services/terminalNl.ts, electron/ai/ai-shell.cjs, bağlantılar. Çalıştırma: node scripts/tests/terminal-nl.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const S = require(path.join(root, 'electron/ai/ai-shell.cjs'));
(async () => {
  // --- ana süreç modülü ---
  ok(S.parseCommand('{"command":"ls -la"}') === 'ls -la' && S.parseCommand('```bash\ngit status\n```') === 'git status' && S.parseCommand('$ npm test') === 'npm test', 'komut ayrıştırma: JSON, kod çiti, "$ " öneki');
  ok(S.parseCommand('') === '' && S.parseCommand('{"command":""}') === '' && S.parseCommand('# sadece yorum') === '', 'boş / yorum → boş');
  ok(S.parseCommand('{"command":"ls\\u001b[2J"}') === '' && S.parseCommand('{"command":"a\\rb"}') === '' && S.parseCommand('{"command":"a\\u0008b"}') === '', 'denetim karakteri (ESC, CR, backspace) içeren öneri reddedilir');
  ok(S.parseCommand('{"command":"a\\nb"}') === '' && S.parseCommand('x'.repeat(400)) === '', 'çok satır ve 300+ karakter reddedilir');
  ok(S.shellOf('Windows PowerShell') === 'powershell' && S.shellOf('pwsh.exe') === 'powershell' && S.shellOf('Command Prompt') === 'cmd' && S.shellOf('Git Bash') === 'bash' && S.shellOf('zsh') === 'zsh' && S.shellOf('???') === 'bash' && S.shellOf(null) === 'bash', 'kabuk türü eşleme');
  ok(/powershell command line/.test(S.buildPrompt('x', 'powershell')) && /Request: dosyaları say/.test(S.buildPrompt('dosyaları say', 'bash')), 'istem kabuk türünü ve isteği içerir');
  const calls = [];
  const mk = (resp, opts = {}) => async (url, init) => {
    calls.push({ url, body: init && init.body ? JSON.parse(init.body) : null });
    if (/\/api\/tags$/.test(url)) return new Response(JSON.stringify({ models: [{ name: 'qwen2.5-coder:7b' }] }), { status: 200 });
    if (opts.status) return new Response('{}', { status: opts.status });
    return new Response(JSON.stringify({ response: resp }), { status: 200 });
  };
  const ac = new AbortController();
  let r = await S.suggestCommand({ base: 'http://127.0.0.1:11434', request: 'büyük dosyaları bul', shell: 'bash', signal: ac.signal, fetchImpl: mk('{"command":"find . -size +100M"}') });
  ok(r.success && r.command === 'find . -size +100M' && r.risk && r.risk.level === 'read' && r.model, 'başarılı öneri + risk sınıfı (salt okunur)', JSON.stringify(r));
  const gen = calls.find((c) => /generate$/.test(c.url));
  ok(gen && gen.body.stream === false && /Request: büyük dosyaları bul/.test(gen.body.prompt) && !/cwd|C:\\|\/home\//.test(gen.body.prompt), 'modele yalnız istek gider (yol/ortam yok)');
  r = await S.suggestCommand({ base: 'http://127.0.0.1:11434', request: 'sil', shell: 'bash', signal: ac.signal, fetchImpl: mk('{"command":"rm -rf /"}') });
  ok(r.success && (r.risk.level === 'destructive' || r.risk.level === 'privileged'), 'yıkıcı komut önerilir ama risk etiketi yıkıcı', JSON.stringify(r.risk));
  r = await S.suggestCommand({ base: 'x', request: 'ab', shell: 'bash', fetchImpl: mk('{}') });
  ok(!r.success && r.error === 'invalid', 'çok kısa istek reddedilir');
  r = await S.suggestCommand({ base: 'x', request: 'a'.repeat(301), shell: 'bash', fetchImpl: mk('{}') });
  ok(r.error === 'invalid', '300+ karakter istek reddedilir');
  r = await S.suggestCommand({ base: 'x', request: 'liste\u001b[31m yap', shell: 'bash', fetchImpl: mk('{}') });
  ok(r.error === 'invalid', 'denetim karakterli istek reddedilir');
  r = await S.suggestCommand({ base: 'x', request: 'bir şey yap', shell: 'bash', fetchImpl: mk('', { status: 500 }), model: 'm1' });
  ok(r.error === 'http-500', 'HTTP hatası kodlanır');
  r = await S.suggestCommand({ base: 'x', request: 'bir şey yap', shell: 'bash', fetchImpl: mk('anlamsız\u0007'), model: 'm1' });
  ok(r.error === 'empty', 'güvensiz model çıktısı "empty" olur');
  r = await S.suggestCommand({ base: 'x', request: 'bir şey yap', shell: 'bash', fetchImpl: async () => { throw new Error('conn'); }, model: 'm1' });
  ok(r.error === 'ollama-down', 'bağlantı hatası');
  const tk = 'gh' + 'p_' + 'a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8';
  calls.length = 0;
  await S.suggestCommand({ base: 'x', request: 'şunu çalıştır token=' + tk, shell: 'bash', model: 'm1', scrub: (s) => s.replace(tk, '«gizli»'), fetchImpl: mk('{"command":"ls"}') });
  ok(!JSON.stringify(calls).includes(tk), 'gizli değerler scrub ile temizlenir');

  // --- IPC ve bağlantılar ---
  const ai = rd('electron/ai/ai.cjs');
  const h = /ipcMain\.handle\('ai:shellSuggest'[\s\S]*?\n  \}\);/.exec(ai);
  ok(h && /typeof request !== 'string'/.test(h[0]) && /isLoopback\(base\)/.test(h[0]) && /not-local/.test(h[0]) && /scrub:\s*scrubSecrets/.test(h[0]), 'ai:shellSuggest: tür doğrulama, yalnız loopback, sır temizliği');
  ok(!/runTool|exec|spawn|pty/.test(h[0]), 'ana süreç öneriyi ASLA çalıştırmaz');
  ok(/shellSuggest: \(request, shell\) => ipcRenderer\.invoke\('ai:shellSuggest'/.test(rd('electron-preload.cjs')), 'preload köprüsü');
  const tm = rd('src/components/Terminal.tsx');
  ok(/api\?\.pty\?\.write\(pid, cmd\)/.test(tm) && !/write\(pid, cmd \+|write\(pid, cmd,|cmd}\\r|\\r`/.test(tm.slice(tm.indexOf('const nlSuggest'), tm.indexOf('const nlSuggest') + 900)), 'öneri satıra yazılır, Enter (\\r) eklenmez');
  ok(/onNlCommand=\{nlOn \? nlSuggest : undefined\}/.test(tm) && /useSettingValue\('termNlCommand'\) === true/.test(tm), 'ayar kapalıyken PtyView\'e işleyici verilmez');
  ok(/nlRef\.current \? nlRequestOf\(lineText\) : null/.test(rd('src/components/PtyView.tsx')), 'PtyView: işleyici yoksa satır hiç incelenmez');
  const sc = JSON.parse(rd('src/services/settingsSchema.json'));
  const st = JSON.stringify(sc).match(/\{[^{}]*"id": ?"termNlCommand"[^{}]*\}/);
  ok(st && /"default": ?false/.test(st[0]) && /"type": ?"toggle"/.test(st[0]), 'ayar: varsayılan kapalı');

  // --- istemci saf mantığı ---
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const N = await vite.ssrLoadModule('/src/services/terminalNl.ts');
    ok(N.nlRequestOf('PS C:\\proj> # büyük dosyaları bul') === 'büyük dosyaları bul' && N.nlRequestOf('user@host:~/p$ # list files here') === 'list files here' && N.nlRequestOf('# sadece istek') === 'sadece istek' && N.nlRequestOf('❯ # test et') === 'test et', 'istemden sonra "# istek" tanınır (PowerShell, bash, satır başı, ❯)');
    ok(N.nlRequestOf('echo a # b nedir') === null && N.nlRequestOf('git log #12 ile') === null && N.nlRequestOf('$ ls') === null && N.nlRequestOf('#hashtag') === null && N.nlRequestOf('$ #x') === null && N.nlRequestOf('') === null, 'komut içindeki # ya da isteksiz satır tetiklemez');
    ok(N.nlRequestOf('$ # ab') === null && N.nlRequestOf('$ # ' + 'x'.repeat(400)) === null, 'çok kısa/çok uzun istek tetiklemez');
    ok(N.safeSuggestion('ls -la') === 'ls -la' && N.safeSuggestion('ls\n') === 'ls' && N.safeSuggestion('a\nb') === '' && N.safeSuggestion('a\rb') === '' && N.safeSuggestion('\u001b[2J') === '' && N.safeSuggestion('x'.repeat(301)) === '' && N.safeSuggestion(5) === '' && N.safeSuggestion('') === '', 'öneri güvenli süzgeci: tek satır, denetim karakteri yok');
    ok(N.riskKey('destructive') === 'tsNlRisk_destructive' && N.riskKey('zzz') === 'tsNlRisk_write' && N.riskKey(undefined) === 'tsNlRisk_write', 'risk anahtarı; bilinmeyen en az "yazar" sayılır');
  } finally { await vite.close(); }
  const tx = rd('src/i18n/uiTextShellInt.ts');
  const keys = ['tsNlThinking', 'tsNlReady', 'tsNlFailed', 'tsNlRisk_read', 'tsNlRisk_write', 'tsNlRisk_network', 'tsNlRisk_destructive', 'tsNlRisk_privileged', 'set_termNlCommand', 'setDesc_termNlCommand'];
  ok(keys.every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nterminal-nl testleri geçti');
})();
