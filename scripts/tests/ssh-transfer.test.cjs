// SFTP aktarım çekirdeği testi (electron/remote/ssh-transfer.cjs): sahte sftp (yerel dosya sistemi üstünde) ile ilerleme, iptal, geçici dosya temizliği, sınırlar.
// Çalıştırma: node scripts/tests/ssh-transfer.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createTransfers, safeRemoteName, MAX_BYTES } = require('../../electron/remote/ssh-transfer.cjs');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const fx = (p) => p.replace(/\\/g, '/');
const wait = (fn, ms = 5000) => new Promise((res, rej) => { const t0 = Date.now(); const i = setInterval(() => { if (fn()) { clearInterval(i); res(); } else if (Date.now() - t0 > ms) { clearInterval(i); rej(new Error('zaman aşımı')); } }, 5); });

const dir = fx(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-xfer-')));
const remoteDir = dir + '/remote'; const localDir = dir + '/local';
fs.mkdirSync(remoteDir); fs.mkdirSync(localDir);
// Sahte sftp: "uzak" yollar da yerel dizinde (davranış aynı: akış + yeniden adlandırma + silme)
const sftp = {
  createReadStream: (p) => fs.createReadStream(p),
  createWriteStream: (p, o) => fs.createWriteStream(p, { flags: o.flags }),
  rename: (a, b, cb) => fs.rename(a, b, cb),
  unlink: (p, cb) => fs.unlink(p, () => cb && cb()),
};
const events = [];
const mk = (extra = {}) => createTransfers({ send: (p) => events.push(p), tmpPrefix: '.nova-tmp-', ...extra });

(async () => {
  ok(safeRemoteName('a.txt', '.nova-tmp-') && !safeRemoteName('a/b') && !safeRemoteName('..') && !safeRemoteName('.') && !safeRemoteName('a\0b') && !safeRemoteName('x\\y') && !safeRemoteName('.nova-tmp-1', '.nova-tmp-') && !safeRemoteName('x'.repeat(256)) && !safeRemoteName(''), 'uzak dosya adı doğrulaması');

  const big = Buffer.alloc(6 * 1024 * 1024, 7);
  fs.writeFileSync(localDir + '/b.bin', big);
  fs.writeFileSync(localDir + '/k.txt', 'merhaba');

  // 1) yükleme: ilerleme + bitiş, geçici dosya kalmaz, içerik aynı
  let tr = mk();
  let r = tr.start({ hostId: 'h1', sftp, dir: 'up', local: localDir + '/b.bin', remote: remoteDir + '/b.bin', name: 'b.bin', total: big.length });
  ok(r.ok && typeof r.id === 'string', 'yükleme başlar');
  await wait(() => tr.list().every((x) => x.state !== 'running'));
  ok(tr.list()[0].state === 'done' && tr.list()[0].done === big.length, 'yükleme biter, bayt sayısı toplamla aynı', JSON.stringify(tr.list()));
  ok(fs.readFileSync(remoteDir + '/b.bin').equals(big), 'uzak içerik özgünle birebir');
  ok(!fs.readdirSync(remoteDir).some((f) => f.startsWith('.nova-tmp-')), 'geçici dosya kalmaz');
  const prog = events.filter((e) => e.type === 'transfer' && e.id === r.id);
  ok(prog.length >= 2 && prog[prog.length - 1].state === 'done' && prog.every((e, i) => i === 0 || e.done >= prog[i - 1].done), 'ilerleme olayları artan, son olay done');
  ok(prog.every((e) => !JSON.stringify(e).includes(dir)), 'olaylarda yerel yol yok (yalnız ad)');

  // 2) yükleme iptali: hedef oluşmaz, geçici dosya silinir
  events.length = 0;
  fs.writeFileSync(localDir + '/c.bin', big);
  r = tr.start({ hostId: 'h1', sftp, dir: 'up', local: localDir + '/c.bin', remote: remoteDir + '/c.bin', name: 'c.bin', total: big.length });
  ok(tr.cancel(r.id) === true, 'çalışan aktarım iptal edilir');
  await new Promise((res) => setTimeout(res, 200));
  ok(tr.list().find((x) => x.id === r.id).state === 'cancelled' && !fs.existsSync(remoteDir + '/c.bin'), 'iptal: hedef dosya oluşmaz');
  ok(!fs.readdirSync(remoteDir).some((f) => f.startsWith('.nova-tmp-')), 'iptal: geçici dosya silinir');
  ok(tr.cancel(r.id) === false && tr.cancel('yok') === false && tr.cancel(5) === false, 'biten/bilinmeyen/geçersiz kimlik iptal edilemez');
  ok(events.filter((e) => e.id === r.id).pop().state === 'cancelled', 'iptal olayı gönderilir');

  // 3) indirme: .nova-part ile yazılır, bitince yeniden adlandırılır
  r = tr.start({ hostId: 'h1', sftp, dir: 'down', local: localDir + '/indirilen.bin', remote: remoteDir + '/b.bin', name: 'b.bin', total: big.length });
  await wait(() => tr.list().find((x) => x.id === r.id).state !== 'running');
  ok(tr.list().find((x) => x.id === r.id).state === 'done' && fs.readFileSync(localDir + '/indirilen.bin').equals(big), 'indirme biter, içerik aynı');
  ok(!fs.existsSync(localDir + '/indirilen.bin.nova-part'), 'indirme: .nova-part kalmaz');

  // 4) indirme iptali: yarım dosya silinir, var olan hedefe dokunulmaz
  fs.writeFileSync(localDir + '/var.bin', 'eski');
  r = tr.start({ hostId: 'h1', sftp, dir: 'down', local: localDir + '/var.bin', remote: remoteDir + '/b.bin', name: 'b.bin', total: big.length });
  tr.cancel(r.id);
  await new Promise((res) => setTimeout(res, 200));
  ok(fs.readFileSync(localDir + '/var.bin', 'utf8') === 'eski' && !fs.existsSync(localDir + '/var.bin.nova-part'), 'indirme iptali: yarım dosya silinir, mevcut hedef bozulmaz');

  // 5) kaynak yok -> hata KODU (ham mesaj sızmaz)
  r = tr.start({ hostId: 'h1', sftp, dir: 'up', local: localDir + '/yok.txt', remote: remoteDir + '/yok.txt', name: 'yok.txt', total: 1 });
  await wait(() => tr.list().find((x) => x.id === r.id).state !== 'running');
  const bad = tr.list().find((x) => x.id === r.id);
  ok(bad.state === 'error' && bad.error === 'transfer-failed' && !fs.existsSync(remoteDir + '/yok.txt'), 'kaynak okunamazsa transfer-failed, hedef yok');

  // 6) sınırlar ve doğrulama
  ok(tr.start({ hostId: 'h', sftp, dir: 'up', local: 'a', remote: 'b', total: MAX_BYTES + 1 }).error === 'too-big', '4 GB üstü reddedilir');
  ok(tr.start({ hostId: 'h', sftp, dir: 'sideways', local: 'a', remote: 'b', total: 1 }).error === 'invalid' && tr.start(null).error === 'invalid' && tr.start({ hostId: 'h', sftp, dir: 'up', local: 1, remote: 'b', total: 1 }).error === 'invalid' && tr.start({ hostId: 'h', sftp, dir: 'up', local: 'a', remote: 'b', total: -1 }).error === 'invalid', 'geçersiz istek reddedilir');
  const t1 = mk({ maxActive: 1 });
  const a = t1.start({ hostId: 'h1', sftp, dir: 'up', local: localDir + '/b.bin', remote: remoteDir + '/z1.bin', name: 'z1', total: big.length });
  const b = t1.start({ hostId: 'h1', sftp, dir: 'up', local: localDir + '/b.bin', remote: remoteDir + '/z2.bin', name: 'z2', total: big.length });
  ok(a.ok && !b.ok && b.error === 'too-many', 'eşzamanlı aktarım sınırı');
  t1.cancelForHost('baska');
  ok(t1.list()[0].state === 'running', 'başka sunucunun iptali bu aktarıma dokunmaz');
  t1.cancelForHost('h1');
  await new Promise((res) => setTimeout(res, 200));
  ok(t1.list()[0].state === 'cancelled', 'bağlantı kopunca (cancelForHost) aktarım iptal olur');

  // 7) kayıt listesi sınırlı
  const t2 = mk();
  for (let i = 0; i < 30; i++) { const x = t2.start({ hostId: 'h', sftp, dir: 'up', local: localDir + '/k.txt', remote: remoteDir + `/k${i}.txt`, name: 'k', total: 7 }); await wait(() => t2.list().every((y) => y.state !== 'running')); if (!x.ok) fails++; }
  ok(t2.list().length <= 20, 'liste son 20 kayıtla sınırlı');

  fs.rmSync(dir, { recursive: true, force: true });
  console.log(fails ? `${fails} başarısız` : 'ssh-transfer tamam');
})().catch((e) => { console.error(e); process.exit(1); });
