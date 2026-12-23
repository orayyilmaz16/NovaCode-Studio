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
ok(/listen\((?:PORT|5173), '127\.0\.0\.1'/.test(src) && !/0\.0\.0\.0/.test(src), 'sunucu yalnız 127.0.0.1\'e bağlanır');
ok(/distTable\(\)/.test(src) && /table\.get\(/.test(src) && !/path\.join\(DIST, u/.test(src), 'statik sunucu yalnız açılışta taranan dosya tablosundan yanıt verir (istek metni yol olmaz; CodeQL path-injection)');
ok(/callFunctionOn/.test(src) && !/\$\{JSON\.stringify\(txt\)\}/.test(src), 'sayfaya argümanlar koda gömülmeden geçer (CodeQL bad-code-sanitization)');
ok(/mkdtempSync\(path\.join\(os\.tmpdir\(\)/.test(src) && /--user-data-dir=/.test(src), 'yalıtılmış geçici profil kullanılır (gerçek kullanıcı verisine dokunmaz)');
ok(!/https?:\/\/(?!127\.0\.0\.1|localhost)/.test(src.replace(/https:\/\/example\.com\/x/g, '')), 'dış ağ adresi yok (yalnız yerel)');
ok(/ok\(await dismissTrust\(app\)/.test(src) && /waitFor/.test(src), 'güven penceresi sabit bekleme yerine beklenerek kapatılır (kararsızlık kök nedeni)');
ok(/Kısıtlı modda aç/.test(src) && !/click\('Güven'\)/.test(src), 'çalışma alanı güveni verilmez (kısıtlı mod seçilir)');
ok(/taskkill/.test(src) && /rmTmp\(app\.profile\)/.test(src) && /srv\.close\(\)/.test(src), 'kendi başlattığı süreçleri kapatır, geçici dosyaları siler');
ok(!/dotenv|\.env['"`]|token|password|secret/i.test(src.replace(/auth: 'password'/g, '')), "betikte gizli bilgi anahtar sözcüğü yok (yalnız kimlik doğrulama YÖNTEMİ adı 'password' serbest; değer değil)");
// Gerçek SSH senaryosu (E2E_ONLY=ssh): yalnız yerel, geçici kimlik bilgisi; koda sabit parola/anahtar yok
const ssh = rd('scripts/ssh-testserver.cjs');
ok(/startSshServer/.test(src) && /127\.0\.0\.1::2222/.test(ssh) && !/0\.0\.0\.0/.test(ssh), 'SSH e2e: sunucu yalnız 127.0.0.1\'e bağlanır (rastgele port)');
ok(/randomBytes\(12\)/.test(ssh) && /ssh-keygen/.test(ssh) && !/(?:USER_PASSWORD=|PUBLIC_KEY=)[A-Za-z0-9]{6,}/.test(ssh), 'SSH e2e: parola ve anahtar her çalıştırmada üretilir, koda yazılmaz');
ok(/stop\(\)/.test(src) && /rm', '-f'/.test(ssh) && /rmSync\(keyDir/.test(ssh), 'SSH e2e: kapsayıcı ve geçici anahtar klasörü silinir');
ok(/dockerUp\(\)/.test(src) && /atla  Docker/.test(src), 'SSH e2e: Docker kapalıysa atlanır (CI kırılmaz)');
ok(/leaked\.length === 0/.test(src), 'SSH e2e: parolanın kullanıcı verisi klasöründe düz yazılmadığı denetlenir');
ok(/--matrix|smoke/.test(rd('docs/brain/details/elle-test-rehberi.md')) && /e2e:live/.test(rd('docs/brain/details/elle-test-rehberi.md')) && /e2e:live/.test(rd('docs/brain/actions/qa-automation.md')), 'elle test rehberi ve aksiyon notu betiği anar');
console.log(fails ? `\n${fails} hata` : '\ne2e-live düzen testleri geçti');
