// Tohumlu fuzz testi (güvenlik sınırları): dış adres doğrulayıcı (safeHttpsUrl) ve çalışma klasörü yol korumaları (createGuards) rastgele/bozuk girdide
// ÇÖKMEZ ve değişmezleri HİÇ bozmaz: (1) onaylanan adres her zaman https, kimlik bilgisiz, kontrol karakterisiz, normalleşmiş ve (hosts verilirse) izinli ana makinede;
// (2) kökün DIŞINA çıkan yol (.., mutlak yol, symlink/junction, NUL, yarı sürücü adı) asla "içeride" sayılmaz. Tekrarlanabilir (sabit tohum); yalnız geçici klasör.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const ok = (c, m) => { assert.ok(c, m); console.log('ok   ' + m); };
const ROOT = path.join(__dirname, '..', '..');
const { safeHttpsUrl } = require(path.join(ROOT, 'electron', 'security', 'external-url.cjs'));
const { createGuards } = require(path.join(ROOT, 'electron', 'security', 'paths.cjs'));
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (r, a) => a[Math.floor(r() * a.length)];

// ---- 1) safeHttpsUrl ----
{
  const r = rng(20261230);
  const HOSTS = ['github.com', 'docs.example.org'];
  const parts = ['https://', 'http://', 'HTTPS://', 'javascript:', 'file:///', '//', '@', ':', ':443', ':0', '/', '\\', '..', '%2e%2e', '%00', '#', '?', 'a', 'github.com', 'docs.example.org', 'evil.com', 'xn--80ak6aa92e.com', 'ğüş', '[::1]', '127.0.0.1', 'user:pw@', '\n', '\t', '\u0000', '\u202e', ' ', 'x'.repeat(300)];
  let accepted = 0, tried = 0;
  for (let i = 0; i < 6000; i++) {
    let s = ''; const n = 1 + Math.floor(r() * 7);
    for (let k = 0; k < n; k++) s += pick(r, parts);
    if (r() < 0.3) s = 'https://' + s;
    const hosts = r() < 0.5 ? HOSTS : undefined;
    tried++;
    const out = safeHttpsUrl(s, hosts); // fırlatmamalı
    if (out === null) continue;
    accepted++;
    const u = new URL(out);
    assert.ok(typeof out === 'string' && out.startsWith('https://') && u.protocol === 'https:', 'yalnız https: ' + JSON.stringify(s));
    assert.ok(!u.username && !u.password, 'kimlik bilgisi yok: ' + JSON.stringify(s));
    assert.ok(!/[\u0000-\u001f\u007f\\ ]/.test(out), 'kontrol karakteri/boşluk/ters bölü yok: ' + JSON.stringify(s));
    assert.ok(safeHttpsUrl(out, hosts) === out, 'normalleşmiş adres kararlı (idempotent): ' + JSON.stringify(s));
    if (hosts) assert.ok(hosts.includes(u.hostname.toLowerCase()), 'ana makine izinli listede: ' + JSON.stringify(s));
  }
  ok(accepted > 50 && accepted < tried, `safeHttpsUrl: ${tried} girdi, ${accepted} kabul, değişmezler korundu`);
  for (const bad of [null, undefined, 5, {}, [], '', 'x'.repeat(2049), 'https://a.com/\u0000', 'https://u:p@a.com/', 'http://a.com', 'https://evil.com/'])
    assert.strictEqual(safeHttpsUrl(bad, bad === 'https://evil.com/' ? ['github.com'] : undefined), null);
  ok(true, 'safeHttpsUrl: bilinen kötü girdiler null');
}

// ---- 2) createGuards (gerçek geçici dosya sistemi) ----
{
  const tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-fuzz-sec-')));
  try {
    const ws = path.join(tmp, 'ws'), outside = path.join(tmp, 'outside');
    for (const d of [ws, path.join(ws, 'sub', 'deep'), outside]) fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(outside, 'gizli.txt'), 'x'); fs.writeFileSync(path.join(ws, 'sub', 'a.txt'), 'x');
    let linked = false;
    try { fs.symlinkSync(outside, path.join(ws, 'link'), process.platform === 'win32' ? 'junction' : 'dir'); linked = true; } catch { /* yetki yok: symlink durumu atlanır */ }
    const g = createGuards(() => ws);
    const norm = (p) => (process.platform === 'win32' ? p.toLowerCase() : p);
    const insideReal = (p) => { const rel = path.relative(norm(ws), norm(path.resolve(p))); return rel !== '' && rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel); };
    const r = rng(77);
    const comps = ['..', '.', 'ws', 'outside', 'sub', 'deep', 'a.txt', 'gizli.txt', 'yok', '', ' ', '...', 'x\0y', 'ğ', 'link', 'LINK', 'ws.', 'ws '];
    const seps = process.platform === 'win32' ? ['/', '\\'] : ['/'];
    let inside = 0, rejected = 0;
    const N = process.platform === 'win32' ? 300 : 3000; // Windows'ta lstat antivirüs yüzünden yavaş; asıl risk (bağ/..) POSIX'te, orada daha çok yol denenir
    for (let i = 0; i < N; i++) {
      const n = 1 + Math.floor(r() * 7); let p = r() < 0.5 ? tmp : r() < 0.7 ? ws : (r() < 0.5 ? '' : path.sep);
      for (let k = 0; k < n; k++) p += pick(r, seps) + pick(r, comps);
      let allowed;
      try { allowed = g.insideWorkspace(p); } catch (e) { assert.fail('insideWorkspace fırlattı: ' + JSON.stringify(p) + ' ' + e.message); }
      if (allowed) {
        inside++;
        // bağımsız hesap: (1) sözcüksel çözüm kökün içinde; (2) yol varsa dosya sisteminin GERÇEKTEN açacağı fiziksel yol da kökün içinde
        // (POSIX'te `bağ/..` fiziksel çözülür: korumanın doğruladığı yol ile açılan yol ayrışırsa burada yakalanır)
        assert.ok(insideReal(p), 'kök dışı yol içeride sayıldı: ' + JSON.stringify(p));
        let real = null; try { real = fs.realpathSync(p); } catch { /* yol yok: yalnız sözcüksel denetim */ }
        if (real) { const rel = path.relative(norm(fs.realpathSync(ws)), norm(real)); assert.ok(rel === '' || (!rel.startsWith('..' + path.sep) && rel !== '..' && !path.isAbsolute(rel)), 'fiziksel yol kök dışına çıktı: ' + JSON.stringify(p) + ' -> ' + real); }
      } else rejected++;
    }
    ok(inside > 10 && rejected > 50, `createGuards: ${N} yol, ${inside} içeride, ${rejected} reddedildi; kök dışı hiç içeride sayılmadı`);
    ok(g.insideWorkspace(path.join(ws, 'sub', 'a.txt')) && !g.insideWorkspace(path.join(outside, 'gizli.txt')) && !g.insideWorkspace(ws) && g.withinWorkspace(ws), 'createGuards: temel durumlar (içeri/dışarı/kökün kendisi)');
    // POSIX: `ws/link/..` fiziksel olarak outside'ın ÜSTÜNE (tmp) gider, path.resolve ise ws'ye daraltır; koruma bu ayrışmayı reddetmeli (Windows'ta `..` sözcüksel, ayrışma yok)
    if (linked && process.platform !== 'win32') ok(!g.insideWorkspace(path.join(ws, 'link') + '/../gizli-ust.txt') && !g.withinWorkspace(path.join(ws, 'link') + '/..'), 'createGuards: `bağ/..` sözcüksel/fiziksel ayrışması reddedilir (POSIX)');
    if (linked) ok(!g.insideWorkspace(path.join(ws, 'link', 'gizli.txt')) && !g.withinWorkspace(path.join(ws, 'link')), 'createGuards: çalışma klasörü içindeki bağ (symlink/junction) dışarıya çıkaramaz');
  } finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* geçici klasör */ } }
}
console.log('\nTüm güvenlik fuzz testleri geçti');
