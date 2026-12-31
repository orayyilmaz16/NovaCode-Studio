---
action: testing
purpose: Değişikliği doğrulamak: tip, derleme, birim ve entegrasyon testleri, uygulamayı çalıştırma
komsu-gerekce: "Test altyapısı (koşucu, kapsam boşlukları) kendi dosyalarını izler; özellik aksiyonlarıyla ortak dosya paylaşmaz."
reads: [CLAUDE, AGENT, STATE]
writes: [AGENT]
watches: [electron/dev/testrun-filter.cjs, src/services/coverageGaps.ts, src/components/CoverageGaps.tsx, src/services/testFix.ts, scripts/run-tests.mjs]
enforcedBy: [scripts/tests/testrun-filter.test.cjs, scripts/tests/coverage-gaps.test.cjs, scripts/tests/test-fix.test.cjs, scripts/tests/run-tests.test.cjs, scripts/tests/testrun.test.cjs, scripts/tests/testparse.test.cjs, scripts/tests/boot-check.test.cjs]
triggers: ["test", "doğrula", "build", "tsc"]
type: aksiyon
status: güncel
---
# Aksiyon: Doğrulama

## Sıra (en fazla 3 tur)
1. `npx tsc --noEmit` — tip kontrolü (build tipleri denetlemez).
2. `npm test` — `scripts/run-tests.mjs` `scripts/tests/*.test.{cjs,mjs}` dosyalarını **kendisi bulur** ve paralel çalıştırır (12.12.2026: 143 sn → ~50 sn). Yalnız kırılan testin çıktısını (son 60 satır; `FAIL` satırları kısaltmada kaybolmasın diye ayrıca) ve en yavaş üç testi basar. **Kararsız test:** düşen test bir kez yeniden denenir (`--retries 0` kapatır); ikincide geçerse `≈ kararsız` diye raporlanır (hata gizlenmez, ilk denemenin `FAIL` satırı yazılır). Yük altında düşen test genelde gerçek bir yarış hatasıdır: yeniden denemeye güvenme, nedenini bul (12.12.2026: `mcp` testindeki `stopAll` düşmesi sunucu kodundaki iki gerçek hatayı gösterdi, bkz. [[mcp]]); zamanlama gerektiren testte sabit `sleep` yerine koşulu bekle (`testrun` testinde `waitOut`); bir test kırılırsa diğerleri yine çalışır, çıkış kodu 1 olur. Seçenekler: `npm test -- git mcp` (ada göre süz), `--serial` / `npm run test:serial`, `-j 2`, `--verbose`, `--list`, `--timeout <sn>` (varsayılan 180). Kapsam örnekleri: `ssh.test.cjs` (uzak yol/profil/parmak izi çekirdeği) ve `ssh-sftp.test.cjs` (sahte SSH/SFTP sunucusuyla uçtan uca; `ssh2` yoksa atlanır), `git.test.cjs` (durum, sahneleme, commit, dallar, kilit, yol güvenliği, diff, merge/çakışma, stash, etiket, amend/undo), `release.test.cjs` (sürüm düzeyi patch/minor/major, hazırlama çıktıları, bekleyen sürüm, etiket kararı, ata olmayan etiket; geçici git depolarında), `palettes.test.cjs` (renk temaları: hex geçerliliği, WCAG kontrast kapısı, şema↔tablo birebirliği, vurgu/yazı tipi yığınları), `sync.test.cjs` (yerel bare depoyla fetch/pull/push, ayrışma), `term.test.cjs` (terminal süzgeci, kimlik reddi, gerçek PowerShell/CMD turu), `textbuffer.test.cjs`, `debug.test.cjs` (gerçek Node süreci), `pty.test.cjs` (gerçek ConPTY), `lsp.test.cjs` (güvenlik + PATH'te pyright varsa gerçek sunucu; `NOVA_TEST_PATH`), `ai-tools.test.cjs` (ajan araçları), `ai-complete.test.cjs` (AI kod tamamlama, sahte Ollama).
3. `npm run brain:check` — md bağlantıları, aksiyon başlıkları, IPC eşleşmesi, i18n 8 dil.
4. `npm run build` + `node scripts/check-bundle.mjs` — bütçe: JS 700 KB (gzip 230), CSS 150 KB. Biçimlendirici TS/TSX için `babel-ts` ayrıştırıcısını kullanır (2 MB'lık `typescript` eklentisi yüklenmez; çıktı 124 dosyada aynı doğrulandı, #308).
5. `npm audit --audit-level=moderate` (28.12.2026: arayüz paketleri devDependencies olduğundan `--omit=dev` kaldırıldı).
6. Uygulamayı çalıştır: Vite (`npx vite --port 5173 --strictPort`) + `electron .` (`NODE_ENV=development`). Sayfa durumu için `--remote-debugging-port` yalnız geçici kullanılır, iş bitince kapatılır.

## Test yazarken
- **Canlı denetim (`npm run live:check`, `scripts/live-check.cjs`):** gerçek Electron'u ayrı profil ve geçici klasörle ekran dışı açar, CDP ile notebook/SQLite/.http/Mermaid akışlarını sürer (seed: `recent-folders.json`, çünkü klasör yalnız son klasörlerden açılır). `scripts/tests/`te değildir (arayüz ve Python gerekir), `npm test` içinde koşmaz. Uygulamanın kendi yazımını yoksayma penceresi 800 ms: dışarıdan değişiklik denemesinde bekle.
- **Yeni test = yalnız dosya ekle:** `scripts/tests/<ad>.test.cjs` (adı `.test.cjs` ile bitmeli; `fixtures/`, `mcp-mock-server.cjs` gibi yardımcılar çalıştırılmaz). `package.json`'a elle ekleme yok. Testler paralel koşar: sabit port ya da depo içine yazma yerine `mkdtemp` ve rastgele port kullan.
- Electron'u taklit eden yardımcı: testler `electron`'u `Module._load` ile taklit eder; gerçek `git` ve geçici dizinler kullanılır.
- Her yeni IPC kanalı için en az bir test ve bir "yetkisiz/bozuk girdi reddedilir" testi.
- **Gizli pencere:** test örneğini `NOVA_HEADLESS=1` ile başlat (pencere ekran dışında ve odaksız açılır; render sürer, kullanıcı görmez ve karışmaz). `electron . --user-data-dir=<dizin> --remote-debugging-port=<port>` ile birlikte kullan; `recent-folders.json`'u profile önceden yazarak gerçek bir proje klasörünü diyalog olmadan açabilirsin.
- **Ayrı profil:** çalışan uygulamayı bozmamak ve kullanıcının ayarlarına dokunmamak için testi `electron . --user-data-dir=<geçici dizin> --remote-debugging-port=<port>` ile ayrı örnekte çalıştır; işin bitince yalnız kendi süreçlerini kapat. Kullanıcının açık penceresinde ayar değiştirme.
- **Canlı ayar testi:** DevTools protokolüyle ayarı değiştir (React uyumlu: `HTMLSelectElement.prototype.value` setter + `change` olayı), sonra etkisini ölç: `document.documentElement.dataset.theme`, CSS değişkeni, `monaco.editor.getEditors()[n].getRawOptions()`.
- Görsel doğrulamada yalnız uygulamanın kendi içeriğini yakala (DevTools `Page.captureScreenshot`); ekran yakalama başka pencereleri içerebilir.

## GitHub oturumu gerektiren arayüz (Git paneli)
Yerel Git işlemleri GitHub oturumu istemez (23.12.2026); yalnız uzak kanallar (push/pull/fetch/sync/yayınla/etiket gönder) kilitlidir. Git arayüzünün gerçek Electron senaryosu oturumsuz çalışır: `E2E_PORT=<boş port> E2E_ONLY=git npm run e2e:live` (klasör `ai-trust.json` tohumuyla güvenilir yapılır; yazma komutları kısıtlı modda reddedilir). Uzak işlemleri sınamak için oturumu ürün koduna dokunmadan taklit et: `NODE_OPTIONS=--require=<test>/ghpatch.cjs` ile `electron/git/github.cjs`.`isConnected` ve `github:status` yanıtını geçersiz kıl (yalnız test betiğinde dursun).

## Arayüz doğrulama (ekran görüntüsü + ölçüm)
Ayrı profille Electron: `NOVA_HEADLESS=1 npx electron . --remote-debugging-port=<p> --user-data-dir=<tmp> --disable-features=CalculateNativeWinOcclusion --disable-backgrounding-occluded-windows --disable-renderer-backgrounding` (ekran dışı pencere bu bayraklar olmadan çizilmez). `ws` paketiyle CDP'ye bağlan: `Emulation.setDeviceMetricsOverride` (1360×860, 980×660, 720×600), `Page.captureScreenshot`, `Runtime.evaluate`. Taşma ölçümü: kök kaptan `scrollWidth/clientWidth` ve `scrollHeight/clientHeight`. Yalnız uygulamanın kendi sayfası görüntülenir. Klasör açmak için profilin `recent-folders.json` dosyasına yol yaz ve karşılama sayfasındaki öğeye tıkla. Güncelleme akışı için sahte besleme: [[updates]].

**RegExp dizesi:** `new RegExp('...')` içinde ters bölü çiftlenir (`'\\{'`); tek `\{` dize kaçışıdır ve CodeQL `js/useless-regexp-character-escape` (yüksek) üretir, PR'ı bloke eder.

**Push öncesi:** her zaman tam `npm test` (CI aynı koşucuyu çalıştırır; `npm test -- <süzgeç>` yalnız geliştirirken hızlı tur içindir, `github.test.cjs` gibi testleri kaçırabilir). Sıra bağımlılığından şüphelenirsen `npm run test:serial` ile karşılaştır. `github.test.cjs` ayrıca `github:collabProof` (ortak düzenleme oturum kanıtı) davranışını sınar.

**Test yazarken taşınabilirlik ve gizlilik (13.12.2026, CI'da yakalandı):** testte sabit Windows yolu (`C:/…`) kullanma, `os.tmpdir()`/`path.join` kullan (Linux CI'da `C:/x` mutlak yol sayılmaz). Sahte anahtar/token değerini kaynakta düz yazma (gitleaks `generic-api-key` yakalar): çalışma anında birleştir (`['TO','KEN'].join('')`). Yerelde yalnız Windows'ta koştuğun için bunlar ancak CI'da görünür.

**Paketli açılış denetimi:** `npm run boot:check` (`scripts/boot-check.cjs`): `electron-builder --dir` çıktısını geçici profille gizli açar, ana sürecin tüm aşamalarını ve temiz kapanışı doğrular. CI'da `desktop-smoke` işinde çalışır ([[ci-cd]]): Windows, macOS ve Linux'ta **zorunlu** (Linux'ta `xvfb-run`); 13.12.2026'da üçü de gerçek CI'da geçti. İlk gerçek Linux koşusu (13.12.2026) `ready-to-show` eksik dedi (`continue-on-error` hatayı "success" gösterir: sonucu adım günlüğünden oku): ölçüm turu kapanışı sabit 400 ms yerine yük + ilk kare ikisini bekler (15 sn tavan). Geliştirme ağacını (paketsiz) yalıtılmış denemek için `app.setPath('userData', <geçici>)` yapan küçük bir başlatıcıyla `electron-main.cjs` yüklenebilir; çalışan `electron:dev` oturumu tek örnek kilidini tutar.

**Bileşen testi (SSR):** `.tsx` bileşenleri `vite.ssrLoadModule` + `react-dom/server` `renderToStaticMarkup` ile yeni bağımlılık olmadan çizilir (örnekler: `trust-dialog.test.cjs`, `git-primary.test.cjs`). `useSyncExternalStore` kullanan servisler üçüncü parametreyi (`getServerSnapshot`) vermeli, yoksa SSR'de hata fırlar.

**Duman testi:** `npm run smoke:ui` (`scripts/ui-smoke.cjs`): Electron'u ayrı profille ekran dışında açıp CDP ile Ajan Penceresi + Bağlayıcılar penceresini sürer (katalog logoları, girişsiz OAuth sunucusu sarı nokta + "Giriş yap", Başlarken adımı); vite 5173'te yoksa kendisi başlatır; ekran görüntülerini verilen dizine yazar. `npm test` zincirinde DEĞİL (Electron gerekir). Kapsamı: editör penceresi (ortak düzenleme çipi, imleç etiketi) henüz yok.

## Çıktı
Sonucu [[AGENT]] **Durum**'a tek satır yaz (ne doğrulandı, ne doğrulanamadı).

## Geçmiş düzeltmeler
Tarihli denetim düzeltmeleri, Test sekmesi, #168 ana süreç modülleri, render sayımı ve Agent Window testleri: [[details/testing-gecmis|testing-gecmis]].

## Geçmiş ayrıntılar
Eski tarihli bölümler [[docs/brain/details/testing-gecmis|testing-gecmis]] notuna taşındı (içerik değişmedi). Kurallar ve güncel kararlar bu notta kalır.

## Test kurtarma döngüsü (G48, 25.12.2026)
Test sekmesindeki **Yapay zekâ ile düzelt** artık: (1) **deneme sınırı** (`testFix.ts`): aynı başarısız test kümesi 3 denemede düzelmediyse uyarı çıkar, düğmeye tekrar basmak sayacı sıfırlayıp zorlar; küme değişince (ilerleme) ya da testler geçince sayaç sıfırlanır; (2) çıktıdan **ilgili test dosyalarını** (en çok 5) istemde "önce bunları oku" diye verir; (3) **aynı testi yeniden çalıştırma komutunu** istemde belirtir. Ajan kipi, onay ve izin kuralları aynen geçerli; veri yalnız yerel modele gider. Test: `test-fix.test.cjs`.

## Yalnız başarısızları çalıştır (HD3, 01.01.2027)
Test panelinde başarısız test varken ve çalıştırıcı biliniyorsa (jest, vitest, node, pytest) "Yalnız başarısızları çalıştır" düğmesi çıkar. Renderer komut GÖNDERMEZ: `testrun:start(label, { runner, names })` yollar, komutu ana süreç `electron/dev/testrun-filter.cjs` ile kurar (jest/vitest `-t "ad1|ad2"`, node `--test-name-pattern`, pytest `--lf`; npm betiğinde `--` eklenir). Test adları çıktıdan gelen güvenilmez veridir: yalnız harf, rakam, boşluk, `_ . -` kalır, gerisi `.` olur (kabuk metakarakteri giremez); en çok 20 ad × 120 karakter. Geçersiz süzgeç `bad-filter` ile reddedilir, sessizce tüm testler koşmaz. Güven (untrusted) kapısı ve görev adı doğrulaması değişmedi. Test: `testrun-filter.test.cjs` (15 denetim).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[AGENT]] · [[STATE]]
- **Yazar:** [[AGENT]]
- **Kullanıcı belgesi:** [[Terminal-ve-Calistirma]] · [[Terminal-and-Run]]
- **Ayrıntı notları:** [[elle-test-rehberi]] · [[testing-gecmis]]
- **Denetleyen testler:** `testrun-filter.test.cjs`, `coverage-gaps.test.cjs`, `test-fix.test.cjs`, `run-tests.test.cjs`, `testrun.test.cjs`, `testparse.test.cjs`, `boot-check.test.cjs`
- **İzlediği kod:** `electron/dev/testrun-filter.cjs`, `src/services/coverageGaps.ts`, `src/components/CoverageGaps.tsx`, `src/services/testFix.ts`, `scripts/run-tests.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[debugging]] (kod ×1)
- **Son devir notları:** [[20261231-223528-hd3-basarisiz-8513|31.12.2026 · hd3-basarisiz]]
- **İlgili kararlar (tahmini):** [[DECISIONS#31.12.2026 — test Yerel depo anahtar kaydı (G4, 1. dilim)|31.12.2026 — [test  Yerel depo anahtar kaydı (G4, 1. di…]] · [[DECISIONS#31.12.2026 — test Lint için Biome, kapsam için kendi V8 betiği (E2/E4; kurucu onayı)|31.12.2026 — [test  Lint için Biome, kapsam için kendi …]] · [[karar-2026-12#26.12.2026 — ai Çoklu klasör çalışma alanı (G69) kök kümesi + yol doğrulaması genişlemesi, ağaç/LSP/ajan kapsam dışı (kurucu talimatıyla not gösterilmeden uygulandı)|26.12.2026 — [ai  Çoklu klasör çalışma alanı (G69): kök…]] · [[karar-2026-12#24.12.2026 — eklenti Eklenti imzası yerel doğrulama çekirdeği + yerel TOFU + `nova-ext` aracı; mağaza ertelendi, geliştirici modu kalır (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — [eklenti  Eklenti imzası: yerel doğrulama …]] · [[karar-2026-12#24.12.2026 — test Görüntüleyiciler beşinci tur 64 MB akışlı JSON, SQLite sütun süzme (parametreli LIKE), görsel yan yana/üst üste karşılaştırma, CSV dosyaya aktarma, "bu dosyada" rozeti, gerçek Electron e2e (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — [test  Görüntüleyiciler beşinci tur: 64 MB…]]
- **Son sürümler (tahmini):** [[v1.44.41]] · [[v1.44.16]] · [[v1.44.8]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

- **CDP betiklerinde koda değer gömme (CodeQL `js/bad-code-sanitization`, 17.12.2026):** `Runtime.evaluate` metnine yol/ad gömerken `JSON.stringify` yetmez; `live-check.cjs` ve `a11y-scan.cjs` içindeki `lit()` yardımcısını kullan (`<`, `>`, `/`, U+2028/2029 kaçırılır). Aksi halde PR'da çözülmemiş inceleme konusu açılır ve `main-koruma` (konu çözümü zorunlu) birleşmeyi engeller.

- **Onarım döngüsü (17.12.2026):** Test panelinde "YZ ile düzelt" (ajan kipi, başarısız testin bağlamıyla) artık **izleme kipini de açar**; ajan dosyaları düzenledikçe testler kendiliğinden yeniden koşar ve sonuç aynı panele yansır. Döngü: başarısız test → Düzelt → ajan düzenler → izleme yeniden koşar → yeşil olunca durur. Ajanın bittiğini bildiren ayrı bir olay yoktur (bilinçli: izleme yeterli).

## Elle test rehberi (21.12.2026)
Otomatik testin göremediği şeyler (gerçek pencere, gerçek SSH, Release) için adım adım liste: [[details/elle-test-rehberi|elle-test-rehberi]]. Arayüz denetimi: `npm run build && npm run smoke:ui` / `smoke:matrix` (24 kombinasyon; bu makinede çalışır, 21.12.2026 bulgusuz). Gerçek OpenSSH denetimi: `npm run ssh:live` (Docker gerekir, kapalıysa atlar; 21.12.2026 koşusu 19/19).

## Kapsam boşluğu avcısı (G49, 26.12.2026)
Test sekmesinin altında **Kapsam boşluklarını bul** (`CoverageGaps.tsx`, `coverageGaps.ts`): çalışma klasöründeki `coverage/lcov.info` (yoksa istanbul `coverage-final.json`) yerelde okunur (≤24 MB), dosya bazında kapsanmayan satır aralıkları ve alınmayan dal sayısı en çok boşluktan başlayarak ilk 10 dosyada listelenir (test dosyaları, `node_modules`, `dist`, `coverage` ve tam kapsananlar hariç; yollar köke göre göreli, kontrol karakterleri temizlenir). Dosya başına **Test öner** düğmesi ajanı (agent kipi) başlatır: kapsanmayan satır/dallar için mevcut test düzenini izleyen test yaz, çalıştır, önce testi düzelt, kaynağı yalnız gerçek hatada değiştir. Düğmeye basmak gönderir; dosya yazımı/komutlar ajanın onay kipine tabidir. Rapor yoksa nasıl üretileceği söylenir (`npm test -- --coverage`). KVKK/güvenlik: rapor cihazdan çıkmaz, model/ağ burada yok (ajan istemi yalnız dosya yolu ve satır numaraları taşır). Açık: **kapsam raporunu kendisi üretmez**; yalnız lcov ve istanbul json (c8/nyc çıktıları dahil), diğer biçimler yok; fonksiyon bazlı kapsam gösterilmez; ajan sonucunda kapsamı yeniden ölçme otomatik değil. Test: `coverage-gaps.test.cjs`.
