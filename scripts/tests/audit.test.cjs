// Sürekli denetim (scripts/audit-scan.mjs): geçici bir proje kopyasında kurallar, temel çizgi ve CI kapısı (--check) gerçekten çalışır.
// Gerçek depoya yazmaz (cwd geçici klasör). Çalıştırma: node scripts/tests/audit.test.cjs
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const script = path.join(__dirname, '..', 'audit-scan.mjs');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-audit-'));
const W = (f, t) => { fs.mkdirSync(path.join(tmp, path.dirname(f)), { recursive: true }); fs.writeFileSync(path.join(tmp, f), t); };
const run = (...a) => spawnSync(process.execPath, [script, ...a], { cwd: tmp, encoding: 'utf8', timeout: 60000 });

W('electron-main.cjs', "const w = new BrowserWindow({ webPreferences: { contextIsolation: true } });\n");
W('electron/app/agent-window.cjs', "module.exports = {};\n"); // betik bu dosyayı sabit adla okur
W('docs/brain/.keep', ''); // rapor klasörü betikten önce var olmalı
W('electron-preload.cjs', "module.exports = {};\n");
W('src/a.ts', 'export const a = 1;\n');
let r = run();
ok(r.status === 0 && fs.existsSync(path.join(tmp, 'docs/brain/AUDIT.md')) && fs.existsSync(path.join(tmp, 'docs/brain/audit-baseline.json')), 'temiz projede rapor ve temel çizgi yazılır', r.stderr);
r = run('--check');
ok(r.status === 0 && /Denetim ✓/.test(r.stdout), 'temel çizgiyle aynı durumda --check geçer', r.stdout + r.stderr);

// yeni kritik bulgu: tehlikeli webPreferences
W('electron-main.cjs', "const w = new BrowserWindow({ webPreferences: { nodeIntegration: true } });\n");
r = run('--check');
ok(r.status === 1 && /SEC-WEBPREFS/.test(r.stdout) && /kritik/.test(r.stdout), 'yeni nodeIntegration:true → CI kapısı kırmızı (çıkış 1)', r.stdout);

// yorum satırı bulgu sayılmaz
W('electron-main.cjs', "// nodeIntegration: true (örnek)\nconst w = 1;\n");
r = run('--check');
ok(r.status === 0, 'yorum satırındaki örnek bulgu sayılmaz', r.stdout);

// eval ve TLS kapatma
W('src/a.ts', 'export const a = eval("1");\n');
r = run('--check');
ok(r.status === 1 && /SEC-EVAL/.test(r.stdout), 'yeni eval kullanımı yakalanır');
W('src/a.ts', 'export const a = 1;\n');
W('server/s.mjs', 'const o = { rejectUnauthorized: false };\n');
r = run('--check');
ok(r.status === 1 && /SEC-TLS/.test(r.stdout), 'TLS doğrulaması kapatma yakalanır');
W('server/s.mjs', 'export {};\n');

// gizli anahtar: değer çıktıya yazılmaz
const fake = 'ghp_' + 'A'.repeat(36);
W('src/b.ts', `export const t = "${fake}";\n`);
r = run('--check');
ok(r.status === 1 && /SEC-SECRET/.test(r.stdout) && !r.stdout.includes(fake), 'anahtar benzeri değer yakalanır ama çıktıda gösterilmez', r.stdout);
r = run();
ok(!fs.readFileSync(path.join(tmp, 'docs/brain/AUDIT.md'), 'utf8').includes(fake), 'rapor dosyasına da gizli değer yazılmaz');

// temel çizgi güncellenince kapı geçer (bilinen bulgu); düşük önemli yeni bulgu kapıyı kırmaz
r = run('--check');
ok(r.status === 0, 'rapor yenilenince (temel çizgi güncel) bilinen bulgu kapıyı kırmaz', r.stdout);
W('electron-main.cjs', "const fs = require('fs'); fs.readFileSync('x');\n");
r = run('--check');
ok(r.status === 0, 'düşük/orta önemli yeni bulgu CI kapısını kırmaz', r.stdout);

// yerel sunucu: istek yolu dosya yoluna eklenirse yüksek bulgu (CodeQL js/path-injection sınıfı); tablo araması güvenli
W('scripts/bad-srv.mjs', "import { createServer } from 'node:http'; import { join } from 'node:path'; import { readFileSync } from 'node:fs';\ncreateServer((req, res) => { const p = decodeURIComponent(req.url); res.end(readFileSync(join('/dist', p))); });\n");
r = run('--check');
ok(r.status === 1 && /SEC-SRV-PATH/.test(r.stdout), 'istek yolundan join ile dosya yolu kurmak yakalanır', r.stdout);
W('scripts/bad-srv.mjs', "import { createServer } from 'node:http'; import { join } from 'node:path'; import { readFileSync } from 'node:fs';\nconst files = new Map([['/a', join('/dist', 'a')]]);\ncreateServer((req, res) => { const p = req.url; res.end(readFileSync(files.get(p) || join('/dist', 'u'))); });\n");
r = run('--check');
ok(r.status === 0 && !/SEC-SRV-PATH/.test(r.stdout), 'tablo araması ve dize sabitleri bulgu üretmez', r.stdout);
fs.rmSync(path.join(tmp, 'scripts/bad-srv.mjs'));

fs.rmSync(tmp, { recursive: true, force: true });
console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm denetim testleri geçti');
