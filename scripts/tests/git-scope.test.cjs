// Git IPC sınıflandırması: yerel kanallar GitHub oturumu istemez, uzak (kimlik doğrulamalı) kanallar ister.
// Yöntem: geçersiz yolla çağrı. Yerel kanal 'invalid-path' (yol doğrulaması), uzak kanal oturum yokken 'github-required' döner;
// böylece hiçbir git süreci başlamadan sınıf ölçülür. Çalıştırma: node scripts/tests/git-scope.test.cjs
const Module = require('module');
const fs = require('fs');
const path = require('path');

const handlers = {};
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return { ipcMain: { handle: (n, fn) => (handlers[n] = fn) } };
  return origLoad.call(this, req, ...rest);
};
const root = path.join(__dirname, '..', '..');
const mod = require(path.join(root, 'electron/git/git.cjs'));
let connected = false;
let spawned = 0;
mod.register({
  runGit: async () => { spawned++; return { success: false, stdout: '', stderr: 'x' }; },
  github: { isConnected: () => connected },
  isValidPath: (p) => p === '/ok'
});
let fails = 0;
const ok = (c, m, extra) => { console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); if (!c) { fails++; process.exitCode = 1; } };

(async () => {
  // git.cjs + yerel geçmiş/bisect modülü (git-history.cjs): ikisi de aynı register() içinde kanal ekler
  const src = ['git.cjs', 'git-history.cjs'].map((f) => fs.readFileSync(path.join(root, 'electron/git', f), 'utf8')).join('\n');
  const channels = [...src.matchAll(/ipcMain\.handle\('(git:[A-Za-z]+)'/g)].map((m) => m[1]);
  ok(channels.length >= 40 && new Set(channels).size === channels.length, `git kanalları bulundu (${channels.length}), yineleme yok`);
  ok(channels.every((c) => typeof handlers[c] === 'function'), 'bulunan her kanal kayıtlı');
  const REMOTE = new Set(mod.REMOTE_CHANNELS);
  ok(['git:push', 'git:pull', 'git:fetch', 'git:sync', 'git:publishBranch', 'git:pushTag'].every((c) => REMOTE.has(c)) && REMOTE.size === 6, 'uzak kanallar: push, pull, fetch, sync, publishBranch, pushTag');
  ok([...REMOTE].every((c) => channels.includes(c)), 'uzak liste yalnız var olan kanalları içerir');

  // Davranış: oturumsuz
  connected = false;
  for (const c of channels) {
    const r = await handlers[c]({}, '/bad', 'a', 'b');
    const isRemote = r && r.stderr === 'github-required';
    if (REMOTE.has(c)) ok(isRemote && spawned === 0, `${c}: uzak, oturumsuz kilitli ve git süreci başlamadı`, JSON.stringify(r));
    else ok(!isRemote && r && r.locked !== true, `${c}: yerel, oturumsuz kilitli DEĞİL (yol doğrulaması çalışır)`, JSON.stringify(r));
  }
  // Oturumlu: uzak kanallar da yol doğrulamasına düşer (kilit yalnız oturum yoksa)
  connected = true;
  for (const c of REMOTE) {
    const r = await handlers[c]({}, '/bad', 'a');
    ok(r.stderr === 'invalid-path', `${c}: oturumluyken yol doğrulaması yapılır`, JSON.stringify(r));
  }
  // Yerel kanallar geçersiz yolu her iki durumda da reddeder (yol doğrulaması gevşemedi)
  connected = false;
  const probes = channels.filter((c) => !REMOTE.has(c) && c !== 'git:status');
  const bad = [];
  for (const c of probes) { const r = await handlers[c]({}, '/bad', 'a', 'b'); if (!(r && (r.stderr === 'invalid-path' || r.success === false))) bad.push(c); }
  ok(bad.length === 0, 'yerel kanallar geçersiz yolu reddeder (workspace sınırı gevşemedi)', bad.join(','));
  ok((await handlers['git:status']({}, '/bad')).isRepo === false, 'git:status geçersiz yolda depo değil döner');

  // Kaynak taraması: kimlik doğrulama kullanan işleyici uzak listede olmalı
  const segs = src.split(/(?=ipcMain\.handle\(')/).slice(1);
  const leaks = [];
  for (const s of segs) {
    const name = /^ipcMain\.handle\('([^']+)'/.exec(s)[1];
    const cut = s.search(/\n  (?:ipcMain\.handle\(|const |let |function |\/\/ ----)/);
    const body = cut > 0 ? s.slice(0, cut) : s;
    if (/auth:\s*true|\bpush\(repoPath\)/.test(body) && !REMOTE.has(name)) leaks.push(name);
  }
  ok(leaks.length === 0, 'auth:true kullanan her kanal uzak listede', leaks.join(','));
  ok(!/guard\(async \(repoPath\)[^\n]*\{ auth: true/.test(src), 'yerel guard ile auth birlikte kullanılmıyor');
  console.log(fails ? `\n${fails} başarısız` : '\nTümü geçti');
})();
