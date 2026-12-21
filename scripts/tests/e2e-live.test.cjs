// npm run e2e:live (scripts/e2e-live.cjs): kendisi koşmaz (Electron gerekir); güvenlik ve düzen özellikleri kaynak üzerinden kilitlenir.
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const ROOT = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const src = rd('scripts/e2e-live.cjs');
const pkg = JSON.parse(rd('package.json'));
ok(pkg.scripts['e2e:live'] === 'node scripts/e2e-live.cjs', 'package.json: e2e:live betiği tanımlı');
ok(/listen\(5173, '127\.0\.0\.1'/.test(src) && !/0\.0\.0\.0/.test(src), 'sunucu yalnız 127.0.0.1\'e bağlanır');
ok(/startsWith\(DIST \+ path\.sep\)/.test(src) && /403/.test(src), 'statik sunucu dist dışına çıkışı (path traversal) reddeder');
ok(/mkdtempSync\(path\.join\(os\.tmpdir\(\)/.test(src) && /--user-data-dir=/.test(src), 'yalıtılmış geçici profil kullanılır (gerçek kullanıcı verisine dokunmaz)');
ok(!/https?:\/\/(?!127\.0\.0\.1|localhost)/.test(src.replace(/https:\/\/example\.com\/x/g, '')), 'dış ağ adresi yok (yalnız yerel)');
ok(/Kısıtlı modda aç/.test(src) && !/click\('Güven'\)/.test(src), 'çalışma alanı güveni verilmez (kısıtlı mod seçilir)');
ok(/taskkill/.test(src) && /rmTmp\(app\.profile\)/.test(src) && /srv\.close\(\)/.test(src), 'kendi başlattığı süreçleri kapatır, geçici dosyaları siler');
ok(!/dotenv|\.env['"`]|token|password|secret/i.test(src), 'betikte gizli bilgi anahtar sözcüğü yok');
ok(/--matrix|smoke/.test(rd('docs/brain/details/elle-test-rehberi.md')) && /e2e:live/.test(rd('docs/brain/details/elle-test-rehberi.md')) && /e2e:live/.test(rd('docs/brain/actions/qa-automation.md')), 'elle test rehberi ve aksiyon notu betiği anar');
console.log(fails ? `\n${fails} hata` : '\ne2e-live düzen testleri geçti');
