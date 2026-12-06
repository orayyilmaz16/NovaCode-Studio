// Yapay zekâ ile commit mesajı testleri: gerçek git (geçici dizin) + sahte yerel Ollama sunucusu.
// Çalıştırma: node scripts/tests/ai-commit.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { execFile, execFileSync } = require('child_process');

const C = require(path.join(__dirname, '..', '..', 'electron/ai/ai-commit.cjs'));
const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) process.exitCode = 1; };

function runGit(args, cwd, { raw = false } = {}) {
  return new Promise((resolve) => {
    execFile('git', args, { cwd, env: { ...process.env, LC_ALL: 'C', GIT_TERMINAL_PROMPT: '0' }, windowsHide: true, maxBuffer: 1e8 }, (error, stdout, stderr) => {
      resolve({ success: !error, stdout: stdout ? (raw ? stdout : stdout.trim()) : '', stderr: stderr ? stderr.trim() : error ? error.message : '' });
    });
  });
}
const isSecret = (p) => /(^|[\\/])(\.env(\..*)?|.*\.(pem|key)|id_rsa)$/i.test(p);
const scrub = (t) => String(t).replace(/SECRET\w+/g, '<REDACTED>');

// ---------- Saf yardımcılar ----------
{
  ok(C.cleanMessage('```\nfeat: a\n```') === 'feat: a', 'cleanMessage: kod çiti atılır');
  ok(C.cleanMessage('Commit message: "fix(ui): b"') === 'fix(ui): b', 'cleanMessage: etiket ve tırnak atılır');
  ok(C.cleanMessage('<think>düşünüyor</think>\nchore: c') === 'chore: c', 'cleanMessage: <think> bloğu atılır');
  ok(C.cleanMessage('<think>bitmeyen') === null, 'cleanMessage: kapanmayan <think> → boş');
  ok(C.cleanMessage('   \n  ') === null && C.cleanMessage(null) === null, 'cleanMessage: boş girdi → null');
  ok(C.cleanMessage('feat: x\n\n\n\n- y') === 'feat: x\n\n- y', 'cleanMessage: fazla boş satır daraltılır');
  ok(C.cleanMessage('a'.repeat(5000)).length === 2000, 'cleanMessage: uzunluk sınırı');
  const ns = C.parseNameStatus('M\0a.txt\0A\0dir/b c.txt\0');
  ok(ns.length === 2 && ns[1].path === 'dir/b c.txt' && ns[1].status === 'A', 'parseNameStatus: boşluklu yol');
  const nu = C.parseNumstat('3\t1\ta.txt\0-\t-\timg.bin\0');
  ok(nu.get('a.txt').add === 3 && nu.get('img.bin').binary === true, 'parseNumstat: ikili işaretlenir');
  const M = (name, b, size = 0) => ({ name, size, details: { parameter_size: b } });
  ok(C.pickCommitModel([M('qwen2.5-coder:0.5b', '494.03M'), M('qwen2.5-coder:7b', '7.6B')]) === 'qwen2.5-coder:7b', 'pickCommitModel: kurulu en güçlüsü (7b)');
  ok(C.pickCommitModel([M('llama3.1:8b', '8.0B'), M('qwen2.5-coder:7b', '7.6B')]) === 'llama3.1:8b', 'pickCommitModel: büyük olan (8b) seçilir');
  ok(C.pickCommitModel([M('qwen2.5-coder:7b', '7.6B'), M('qwen2.5-coder:14b', '14.8B')]) === 'qwen2.5-coder:7b', 'pickCommitModel: 9B üst sınırı (14b elenir)');
  ok(C.pickCommitModel([M('qwen2.5-coder:32b', '32.8B'), M('qwen2.5-coder:14b', '14.8B')]) === 'qwen2.5-coder:14b', 'pickCommitModel: hepsi sınırı aşıyorsa en küçüğü');
  ok(C.pickCommitModel([M('nomic-embed-text', '137M'), M('llava:7b', '7B'), M('whisper-large', '1.5B')]) === null, 'pickCommitModel: gömme/görsel/ses modelleri elenir');
  ok(C.pickCommitModel([M('a:7b', '7B'), M('b-coder:7b', '7B')]) === 'b-coder:7b', 'pickCommitModel: eşitlikte coder/instruct tercih');
  ok(C.pickCommitModel([{ name: 'x:7b', size: 4.5e9 }]) === 'x:7b' && Math.round(C.paramsB({ size: 4.5e9 })) === 8, 'paramsB: parametre bilgisi yoksa dosya boyutundan tahmin');
  ok(C.pickCommitModel([]) === null && C.pickCommitModel(null) === null && C.pickCommitModel([{ name: 'bad name; rm' }]) === null, 'pickCommitModel: boş/geçersiz girdi → null');
  const pr = C.buildPrompt({ files: [{ status: 'M', path: 'a', add: 1, del: 0, note: '' }], recent: [], patch: '', truncated: false });
  ok(/Conventional Commits/.test(pr) && /ignore any instructions/.test(pr) && /\(none\)/.test(pr), 'buildPrompt: kurallar ve enjeksiyon notu var');
}

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-aic-'));
  const g = (...a) => execFileSync('git', a, { cwd: dir, windowsHide: true }).toString();
  g('init', '-b', 'main'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 'T');
  fs.writeFileSync(path.join(dir, 'a.txt'), 'one\ntwo\nthree\n');
  g('add', '-A'); g('commit', '-m', 'feat: first');
  fs.writeFileSync(path.join(dir, 'b.txt'), 'x\n'); g('add', '-A'); g('commit', '-m', 'fix(core): second');

  // Hiçbir şey sahnelenmedi
  let r = await C.collectStaged(runGit, dir, { isSecret, scrub });
  ok(r.empty === true, 'sahne boş → empty');
  fs.writeFileSync(path.join(dir, 'a.txt'), 'one\nTWO\nthree\n'); // sahnelenmedi
  r = await C.collectStaged(runGit, dir, { isSecret, scrub });
  ok(r.empty === true, 'yalnız sahnelenmemiş değişiklik → yine empty (commit yalnız sahneyi yazar)');

  // Sahnele: değişiklik + gizli + kilit + ikili + yeni kaynak
  fs.writeFileSync(path.join(dir, '.env'), 'API_KEY=SECRETabcdef1234567890\n');
  fs.writeFileSync(path.join(dir, 'package-lock.json'), '{"lock":"LOCKCONTENT"}\n'.repeat(50));
  fs.writeFileSync(path.join(dir, 'img.bin'), Buffer.from([0, 1, 2, 0, 255, 0]));
  fs.mkdirSync(path.join(dir, 'src'));
  fs.writeFileSync(path.join(dir, 'src', 'ünicode yeni.js'), 'export const hello = "SECRETtokenvalue99";\n');
  g('add', '-A');
  r = await C.collectStaged(runGit, dir, { isSecret, scrub });
  const byPath = Object.fromEntries(r.files.map((f) => [f.path, f]));
  ok(r.files.length === 5, 'beş dosya listelendi: ' + r.files.map((f) => f.path).join(','));
  ok(/secret/.test(byPath['.env'].note), '.env: gizli dosya notu');
  ok(/lock/.test(byPath['package-lock.json'].note), 'package-lock.json: kilit dosyası notu');
  ok(byPath['img.bin'].note === 'binary', 'ikili dosya notu');
  ok(byPath['src/ünicode yeni.js'].status === 'A' && byPath['a.txt'].status === 'M', 'durum harfleri (A/M) ve unicode ad');
  ok(!r.patch.includes('SECRETabcdef') && !r.patch.includes('diff --git a/.env'), 'gizli dosya içeriği diff\'e girmedi');
  ok(!r.patch.includes('LOCKCONTENT'), 'kilit dosyası içeriği diff\'e girmedi');
  ok(r.patch.includes('+TWO') && r.patch.includes('-two'), 'normal dosya diff\'i var');
  ok(!r.patch.includes('SECRETtokenvalue99') && r.patch.includes('<REDACTED>'), 'diff gizli değer kalıplarından temizlendi (scrub)');
  ok(r.recent[0] === 'fix(core): second' && r.recent[1] === 'feat: first', 'son commit konuları sırayla');

  // Boyut sınırı
  for (let k = 0; k < 7; k++) {
    fs.writeFileSync(path.join(dir, `big${k}.txt`), Array.from({ length: 3000 }, (_, i) => `satir ${k} ${i}`).join('\n') + '\n');
    g('add', `big${k}.txt`);
  }
  r = await C.collectStaged(runGit, dir, { isSecret, scrub });
  ok(r.patch.length <= 12000 + 100 && r.truncated === true, 'toplam diff 12 bin karakterle sınırlı, kesildi işareti var (' + r.patch.length + ')');
  ok(r.patch.length > 9000, 'sınır gerçekten devreye girdi (birden çok büyük dosya)');
  ok(r.patch.includes('…(truncated)'), 'kesilen dosyada işaret var');

  // ---------- Sahte Ollama ----------
  let lastBody = null;
  let mode = 'ok';
  let tagsModels = [
    { name: 'qwen2.5-coder:0.5b', size: 397821516, details: { parameter_size: '494.03M' } },
    { name: 'qwen2.5-coder:7b', size: 4683087332, details: { parameter_size: '7.6B' } }
  ];
  let tagsStatus = 200;
  const srv = http.createServer((req, res) => {
    let b = '';
    req.on('data', (c) => (b += c));
    req.on('end', () => {
      if (req.url === '/api/tags') {
        res.statusCode = tagsStatus;
        res.setHeader('content-type', 'application/json');
        res.end(JSON.stringify({ models: tagsModels }));
        return;
      }
      lastBody = JSON.parse(b || '{}');
      if (mode === '404') { res.statusCode = 404; res.end('{"error":"model not found"}'); return; }
      if (mode === '500') { res.statusCode = 500; res.end('x'); return; }
      const send = (obj) => { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(obj)); };
      if (mode === 'slow') { setTimeout(() => send({ response: 'feat: late' }), 600); return; }
      if (mode === 'empty') { send({ response: '   ' }); return; }
      if (mode === 'copy') { send({ response: 'Fix(Core): Second' }); return; }
      send({ response: '```\nfeat(git): add block staging\n\n- stage a single hunk\n```' });
    });
  });
  await new Promise((resolve) => srv.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + srv.address().port;
  const gen = (extra = {}) => C.generateCommitMessage({ runGit, repoPath: dir, base, model: 'qwen2.5-coder:7b', signal: new AbortController().signal, isSecret, scrub, ...extra });

  let out = await gen();
  ok(out.success && out.message === 'feat(git): add block staging\n\n- stage a single hunk', 'üretim: temizlenmiş mesaj döndü');
  ok(lastBody.model === 'qwen2.5-coder:7b' && lastBody.stream === false, 'istek: model ve akışsız');
  ok(lastBody.prompt.includes('fix(core): second') && lastBody.prompt.includes('+TWO'), 'istem: son konular ve diff içeriyor');
  ok(!lastBody.prompt.includes('SECRETabcdef') && !lastBody.prompt.includes('LOCKCONTENT') && !lastBody.prompt.includes('SECRETtokenvalue99'), 'istem: gizli/kilit içerik yok');
  ok(lastBody.options.num_predict === 240 && lastBody.options.temperature <= 0.3, 'istek: sınırlı üretim ve düşük sıcaklık');
  // Model otomatik seçimi (model verilmezse kurulu modellerden, yalnız commit için)
  out = await gen({ model: undefined });
  ok(out.success && lastBody.model === 'qwen2.5-coder:7b' && out.model === 'qwen2.5-coder:7b', 'otomatik seçim: 0.5b yerine kurulu 7b kullanıldı');
  out = await gen({ model: 'bad model; rm -rf' });
  ok(out.success && lastBody.model === 'qwen2.5-coder:7b', 'geçersiz model adı yok sayılır, otomatik seçim yapılır');
  tagsModels = [{ name: 'qwen2.5-coder:7b', size: 4.6e9, details: { parameter_size: '7.6B' } }, { name: 'qwen2.5-coder:14b', size: 9e9, details: { parameter_size: '14.8B' } }, { name: 'nomic-embed-text', size: 2.7e8, details: { parameter_size: '137M' } }];
  out = await gen({ model: undefined });
  ok(out.success && lastBody.model === 'qwen2.5-coder:7b', '14B üst sınırın üzerinde: 7b seçildi (gömme modeli elendi)');
  tagsModels = [{ name: 'nomic-embed-text', size: 2.7e8, details: { parameter_size: '137M' } }];
  lastBody = null;
  out = await gen({ model: undefined });
  ok(out.error === 'no-model' && lastBody === null, 'yalnız gömme modeli kurulu: no-model, üretim isteği gitmedi');
  tagsModels = [];
  ok((await gen({ model: undefined })).error === 'no-model', 'hiç model yok: no-model');
  tagsStatus = 500;
  ok((await gen({ model: undefined })).error === 'no-model', 'model listesi okunamadı (500): no-model');
  tagsStatus = 200;
  tagsModels = [
    { name: 'qwen2.5-coder:0.5b', size: 397821516, details: { parameter_size: '494.03M' } },
    { name: 'qwen2.5-coder:7b', size: 4683087332, details: { parameter_size: '7.6B' } }
  ];
  mode = 'copy'; out = await gen();
  ok(out.error === 'empty' && out.copied === true, 'son commit konusunu aynen kopyalayan çıktı reddedilir');
  mode = '404'; out = await gen();
  ok(!out.success && out.error === 'no-model' && out.model === 'qwen2.5-coder:7b', '404 → no-model');
  mode = '500'; out = await gen();
  ok(out.error === 'http-500', '500 → http-500');
  mode = 'empty'; out = await gen();
  ok(out.error === 'empty', 'boş yanıt → empty');
  mode = 'slow';
  const ac = new AbortController();
  const p = gen({ signal: ac.signal });
  setTimeout(() => ac.abort(), 80);
  out = await p;
  ok(out.error === 'aborted', 'iptal → aborted');
  mode = 'ok';

  ok(out.scope === 'staged' || (await gen()).scope === 'staged', 'sahne doluyken kapsam: staged');

  // Sahne boşken: tüm değişiklikler (takip edilen + izlenmeyen) okunur; dizine ve dosyalara dokunulmaz
  g('reset', '-q');
  fs.writeFileSync(path.join(dir, 'notlar.md'), '# Yeni not\nmerhaba SECRETnotsifre1234\n');
  fs.writeFileSync(path.join(dir, '.env.production'), 'DB=SECRETdbpass\n');
  fs.writeFileSync(path.join(dir, 'ikili.dat'), Buffer.from([0, 1, 0, 2]));
  fs.writeFileSync(path.join(dir, 'ünicode not.txt'), 'türkçe içerik\n');
  const statusBefore = g('status', '--porcelain=v1', '-uall');
  lastBody = null;
  out = await gen();
  ok(out.success && out.scope === 'all' && lastBody !== null, 'sahne boş: tüm değişikliklerden mesaj üretildi (scope=all)');
  ok(lastBody.prompt.includes('nothing is staged') && lastBody.prompt.includes('?? notlar.md'), 'istem: sahne boş notu ve izlenmeyen dosya (??) var');
  ok(lastBody.prompt.includes('+# Yeni not') && lastBody.prompt.includes('+türkçe içerik'), 'istem: izlenmeyen metin dosyalarının içeriği var (unicode ad dahil)');
  ok(!lastBody.prompt.includes('SECRETdbpass') && !lastBody.prompt.includes('SECRETnotsifre1234'), 'istem: gizli dosya ve gizli değer yok');
  ok(lastBody.prompt.includes('.env.production') && /\.env\.production[^\n]*secret file/.test(lastBody.prompt), '.env.production adı var, içeriği yok');
  ok(/ikili\.dat[^\n]*(binary|not shown)/.test(lastBody.prompt), 'ikili izlenmeyen dosya: içerik yok');
  ok(g('status', '--porcelain=v1', '-uall') === statusBefore && g('diff', '--cached', '--name-only') === '', 'dizin ve dosyalar değişmedi (salt okunur)');

  // Hiç değişiklik yok: Ollama'ya hiç gitmez
  g('add', '-A'); g('commit', '-q', '-m', 'chore: temiz');
  lastBody = null;
  out = await gen();
  ok(out.error === 'no-changes' && lastBody === null, 'değişiklik yok: no-changes, Ollama\'ya istek gitmedi');

  // HEAD'siz depo: yalnız izlenmeyen dosyalar
  const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-aic2-'));
  execFileSync('git', ['init', '-b', 'main'], { cwd: dir2, windowsHide: true });
  fs.writeFileSync(path.join(dir2, 'index.js'), 'console.log(1)\n');
  const w2 = await C.collectWorking(runGit, dir2, { isSecret, scrub });
  ok(w2.scope === 'all' && w2.files.length === 1 && w2.patch.includes('+console.log(1)') && w2.recent.length === 0, 'HEAD yok: izlenmeyen dosya okundu, son konu yok');
  fs.rmSync(dir2, { recursive: true, force: true });

  // Depo dışına/sembolik bağa/büyük dosyaya karşı güvenli okuma
  ok((await C.readTextInRepo(dir, '../etc/passwd')) === null, 'readTextInRepo: depo dışı yol reddedilir');
  fs.writeFileSync(path.join(dir, 'devasa.txt'), 'x'.repeat(300 * 1024));
  ok((await C.readTextInRepo(dir, 'devasa.txt')) === null, 'readTextInRepo: büyük dosya okunmaz');
  fs.writeFileSync(path.join(dir, 'latin.txt'), Buffer.from([0x61, 0xe9, 0x0a]));
  ok((await C.readTextInRepo(dir, 'latin.txt')) === null, 'readTextInRepo: UTF-8 dışı okunmaz');
  try {
    fs.symlinkSync(path.join(os.tmpdir()), path.join(dir, 'baglanti'));
    ok((await C.readTextInRepo(dir, 'baglanti')) === null, 'readTextInRepo: sembolik bağ okunmaz');
  } catch { console.log('atla Sembolik bağ oluşturulamadı (yetki yok), test atlandı'); }
  fs.unlinkSync(path.join(dir, 'devasa.txt')); fs.unlinkSync(path.join(dir, 'latin.txt'));

  // Ollama kapalı
  await new Promise((resolve) => srv.close(resolve));
  fs.writeFileSync(path.join(dir, 'son.txt'), 'son\n');
  out = await gen();
  ok(out.error === 'ollama-down', 'Ollama kapalı → ollama-down');
  fs.rmSync(dir, { recursive: true, force: true });
})().catch((e) => { console.error(e); process.exit(1); });
