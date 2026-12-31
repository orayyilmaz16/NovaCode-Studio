---
type: ayrinti
parent: security-kvkk
purpose: Yeni IPC kanallarının güvenlik gerekçeleri (22–23.12.2026): fs:copyItem, fs:statItem, git:blameLine/fileLog/stashFiles, fs:importFiles, fs:zipItems/unzip, sohbet bağlamı gizli dosya koruması
status: güncel
---
# Güvenlik: yeni IPC kanalları

> Üst aksiyon: [[actions/security-kvkk|security-kvkk]] (gevşetilmez kurallar ve KVKK soru listesi orada). Bu not o aksiyonun kanal bazlı gerekçeleridir; yeni kanal gerekçesi buraya, kural üst nota yazılır.

## Yeni IPC kanalı: fs:copyItem (22.12.2026)
Gezgin "Çoğalt" için `fs:copyItem`: yalnız yerel, kaynak ve hedef çalışma klasörü içinde (dışarıdan veri çekilemez, dışarıya yazılamaz), var olanı ezmez, kök ve üst düzey sembolik bağ reddedilir, klasör içi bağlar bağın kendisi olarak kopyalanır. Veri cihazdan çıkmaz; yeni saklama, 3. parti ya da yurt dışı aktarım yok (KVKK etkisi yok). Ayrıntı: explorer, DECISIONS 22.12.2026.

## fs:statItem (22.12.2026)
Özellikler menüsü için eklenen `fs:statItem` yalnız üst veri döndürür (boyut, tarih, klasörde öğe sayısı); çalışma klasörü dışı ve uzak yollar reddedilir, içerik okunmaz, yeni 3. parti yok. Testi `fs-handlers.test.cjs`.

## git:blameLine (23.12.2026)
Satır blame için eklenen `git:blameLine` salt okunurdur: `guard` (GitHub bağlı + geçerli yol), `safeRelPaths` ile depo içi yol, tamsayı satır (1..10⁷), `--` ile seçenek enjeksiyonu yok. Yazar adı yerel git geçmişinden okunur; cihazdan çıkmaz, kaydedilmez, analitiğe girmez. Testler: `git.test.cjs`, `blame.test.cjs`.

## Sohbet bağlamı gizli dosya koruması (23.12.2026)
Sohbet/ajan penceresinin etkin dosya bağlamı artık `SECRET_FILE` ile aynı desenle (`src/services/aiContext.ts`) gizli dosyaları (.env, anahtar, kimlik bilgisi) hiç göndermez; önceden yalnız ajan araçları ve satır içi tamamlama korunuyordu. Desen eşitliği `ai-context.test.cjs` ile zorlanır. Ayrıntı: [[actions/ai-assistant|ai-assistant]].

## git:compare, git:commitTemplate ve git:diffFile `base` (23.12.2026)
`git:compare` salt okunurdur: `guard` (GitHub bağlı + geçerli yol), iki ref `refOk` ile (`-` ile başlayan/`REF_RE` dışı reddedilir) doğrulanır, git'e yalnız sabit argüman dizisi ve `--` ile gider; çıktı boyutu 50 commit / 200 dosya ile sınırlıdır. `git:commitTemplate` yalnız `commit.template` ayarının işaret ettiği dosyayı okur: yol `realpath` sonrası depo ya da ev klasörü içinde olmak zorundadır (ayar sistem dosyasına çevrilse bile `/etc/passwd`, `win.ini` gibi dosyalar okunmaz), dosya normal ve ≤ 16 KB olmalı, NUL içermemeli; içerik yalnız metin olarak renderer'a döner. `git:diffFile`'a eklenen isteğe bağlı `base`, `refOk` ile doğrulanır ve `merge-base` ile çözülür; yeni yol yazma yetkisi vermez. Test: `scripts/tests/git-compare.test.cjs`.

## git:fileLog ve git:stashFiles (23.12.2026)
Dosya geçmişi ve stash önizlemesi için eklenen iki git kanalı salt okunurdur: `guard` (GitHub bağlı + geçerli yol), dosya yolu `safeRelPaths` ile depo içinde, stash indeksi `stashRef` ile doğrulanır, `--` ayracıyla seçenek enjeksiyonu yok. Veri yerel git geçmişidir (commit başlığı, yazar adı); cihazdan çıkmaz, kaydedilmez. Testler: `git.test.cjs`, `blame.test.cjs`.

## fs:importFiles (23.12.2026)
İçeri aktar kanalı kaynağı yalnız ana sürecin açtığı yerel seçiciden alır (sürükle-bırak yolu bilerek desteklenmez: ana süreç doğrulayamaz). Hedef çalışma klasörü içinde, var olan ezilmez, sembolik bağ ve `SECRET_FILE` kopyalanmaz, öğe sayısı ve boyut sınırlı, uzak (SSH) reddedilir. Test: `fs-handlers.test.cjs`.

## fs:zipItems / fs:unzip (23.12.2026)
Zip çıkarma güvenilmeyen girdidir: zip-slip, bomba (sayı/boyut/oran), şifreli, zip64, sembolik bağ ve gizli dosya reddedilir ya da atlanır; arşiv yazmadan önce bellekte tümden doğrulanır; hedef her zaman arşivin yanında yeni klasör, `wx` ile yazılır. Zip'lemede gizli dosya ve sembolik bağ arşive girmez (sızıntıyı önler). Uzak (SSH) reddedilir. Testler: `zip.test.cjs`, `fs-handlers.test.cjs`.

## extsb:* (6 kanal, 23.12.2026)
Yerel eklenti çalışma ortamı kanalları (`electron/workspace/ext-sandbox.cjs`): `extsb:enable` (yalnız boolean; açınca `nova-ext:` işleyicisi eklenir), `extsb:scan`, `extsb:approve(dir, digest)`, `extsb:revoke(dir|null)`, `extsb:load(dir)`, `extsb:canRead(path)`. Ortak kapı: ayar açık + klasör var + yerel (ssh/URL değil) + güvenilir; aksi `disabled/untrusted/remote` döner. Girdi doğrulama: `dir` `NAME_RE`, özet 64 hex, yol `isValidPath` + `insideWorkspace` + `SECRET_FILE`; okunan dosyalar `lstat` + gerçek yol eşitliği (symlink/junction yok) + boyut sınırı. Onay yalnız renderer'daki kullanıcı penceresinden gelir ve ana süreçte özet yeniden doğrulanır. Veri cihazdan çıkmaz (3. parti yok). Testi `ext-sandbox-host.test.cjs`, gerçek Electron `e2e-live.cjs` extsandbox. Tasarım: [[eklenti-api-tasarimi]].

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[security-kvkk]]
- **Kardeş notlar:** [[coklu-klasor]] · [[electron-guvenlik-denetimi]] · [[github-app-oauth-degerlendirme]] · [[kvkk-veri-envanteri-taslak]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[security-eklenti-mcp-turlar]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
