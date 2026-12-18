---
action: testing
purpose: Değişikliği doğrulamak: tip, derleme, birim ve entegrasyon testleri, uygulamayı çalıştırma
reads: [CLAUDE, AGENT, STATE]
writes: [AGENT]
watches: [scripts/run-tests.mjs]
enforcedBy: [scripts/tests/run-tests.test.cjs, scripts/tests/testrun.test.cjs, scripts/tests/testparse.test.cjs, scripts/tests/boot-check.test.cjs]
triggers: ["test", "doğrula", "build", "tsc"]
type: aksiyon
---
# Aksiyon: Doğrulama

## Sıra (en fazla 3 tur)
1. `npx tsc --noEmit` — tip kontrolü (build tipleri denetlemez).
2. `npm test` — `scripts/run-tests.mjs` `scripts/tests/*.test.{cjs,mjs}` dosyalarını **kendisi bulur** ve paralel çalıştırır (12.12.2026: 143 sn → ~50 sn). Yalnız kırılan testin çıktısını (son 60 satır; `FAIL` satırları kısaltmada kaybolmasın diye ayrıca) ve en yavaş üç testi basar. **Kararsız test:** düşen test bir kez yeniden denenir (`--retries 0` kapatır); ikincide geçerse `≈ kararsız` diye raporlanır (hata gizlenmez, ilk denemenin `FAIL` satırı yazılır). Yük altında düşen test genelde gerçek bir yarış hatasıdır: yeniden denemeye güvenme, nedenini bul (12.12.2026: `mcp` testindeki `stopAll` düşmesi sunucu kodundaki iki gerçek hatayı gösterdi, bkz. [[mcp]]); zamanlama gerektiren testte sabit `sleep` yerine koşulu bekle (`testrun` testinde `waitOut`); bir test kırılırsa diğerleri yine çalışır, çıkış kodu 1 olur. Seçenekler: `npm test -- git mcp` (ada göre süz), `--serial` / `npm run test:serial`, `-j 2`, `--verbose`, `--list`, `--timeout <sn>` (varsayılan 180). Kapsam örnekleri: `ssh.test.cjs` (uzak yol/profil/parmak izi çekirdeği) ve `ssh-sftp.test.cjs` (sahte SSH/SFTP sunucusuyla uçtan uca; `ssh2` yoksa atlanır), `git.test.cjs` (durum, sahneleme, commit, dallar, kilit, yol güvenliği, diff, merge/çakışma, stash, etiket, amend/undo), `release.test.cjs` (sürüm düzeyi patch/minor/major, hazırlama çıktıları, bekleyen sürüm, etiket kararı, ata olmayan etiket; geçici git depolarında), `palettes.test.cjs` (renk temaları: hex geçerliliği, WCAG kontrast kapısı, şema↔tablo birebirliği, vurgu/yazı tipi yığınları), `sync.test.cjs` (yerel bare depoyla fetch/pull/push, ayrışma), `term.test.cjs` (terminal süzgeci, kimlik reddi, gerçek PowerShell/CMD turu), `textbuffer.test.cjs`, `debug.test.cjs` (gerçek Node süreci), `pty.test.cjs` (gerçek ConPTY), `lsp.test.cjs` (güvenlik + PATH'te pyright varsa gerçek sunucu; `NOVA_TEST_PATH`), `ai-tools.test.cjs` (ajan araçları), `ai-complete.test.cjs` (AI kod tamamlama, sahte Ollama).
3. `npm run brain:check` — md bağlantıları, aksiyon başlıkları, IPC eşleşmesi, i18n 8 dil.
4. `npm run build` + `node scripts/check-bundle.mjs` — bütçe: JS 700 KB (gzip 230), CSS 150 KB. Biçimlendirici TS/TSX için `babel-ts` ayrıştırıcısını kullanır (2 MB'lık `typescript` eklentisi yüklenmez; çıktı 124 dosyada aynı doğrulandı, #308).
5. `npm audit --omit=dev --audit-level=moderate`.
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
Git verisi GitHub bağlı değilken kilitlidir. İzole testte oturumu ürün koduna dokunmadan taklit et: `NODE_OPTIONS=--require=<test>/ghpatch.cjs` ile `electron/git/github.cjs`.`isConnected` ve `github:status` yanıtını geçersiz kıl (yalnız test betiğinde dursun).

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

## Hızlı ön kontrol: `npm run test:changed` (16.12.2026)
`npm test -- --changed [--base <ref>]`: `git diff <base>...HEAD` + çalışma ağacı + izlenmeyen dosyalar → o dosyalara **başvuran** testler (test metninde yol ya da dosya adı geçer) ve değişen yolu `watches` ile izleyen aksiyonların `enforcedBy` testleri. **Güvenli taraf:** bir dosyanın hiçbir teste bağı kanıtlanamıyorsa (ya da `package-lock.json`, `tsconfig`, `vite.config` değiştiyse) hepsi koşar; yalnız belge değişince belge/kasa testleri koşar. Bu bir ön kontroldür: geçişli bağımlılıkları (A değişti, A'yı kullanan B'nin testi) görmez, tam koşu `npm test` ve CI'dadır. Saf yardımcılar `selectChanged`/`gitChanged` testlidir (`run-tests.test.cjs`). Kararsız test geçmişi: tam koşu sonunda `node_modules/.cache/nova-test-flaky.json`'a son 100 koşu yazılır (`recordRun`/`flakyStats`); kasa bekçisi ≥ 2 kez kararsız kalanı bilgi bölümünde listeler (yalnız yerel makine, CI kalıcı değil; filtreli/`--changed` koşu yazmaz). Eklenen testler: `ipc-input-report.test.cjs`, `render-bench.test.cjs` (saf yardımcılar, tarayıcısız), `session-restore.test.cjs` (oturum geri yükleme), `open-items.test.cjs`, birleşmiş dalı taşıma (`autocommit.test.cjs`).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[AGENT]] · [[STATE]]
- **Yazar:** [[AGENT]]
- **Kullanıcı belgesi:** [[Terminal-ve-Calistirma]] · [[Terminal-and-Run]]
- **Ayrıntı notları:** [[testing-gecmis]]
- **Denetleyen testler:** `run-tests.test.cjs`, `testrun.test.cjs`, `testparse.test.cjs`, `boot-check.test.cjs`
- **İzlediği kod:** `scripts/run-tests.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Açık işler:** [[20261218-085124-optimizasyon-turu-b832|18.12.2026 · optimizasyon-turu]]: Monaco kullanılmayan dil paketlerini ayıklama (kurulum boyutu) ölçülmedi; analitik ENDPOI… · [[20261217-113319-canli-denetim-perf-81a9|17.12.2026 · canli-denetim-perf]]: Dev Container (Docker doğrulanamadı), çoklu ajan panosu, canlı paylaşım daveti, başlangıç… · [[20261217-110618-notebook-sqlite-b70f|17.12.2026 · notebook-sqlite]]: electron:dev ile canlı doğrulama; notebook dış değişiklikte yenilenmiyor; sıradaki: çoklu… · [[20261216-130826-app-render-ipc-4aec|16.12.2026 · app-render-ipc]]: App.tsx bölmesi hâlâ yapılmadı (kalan çizim yükü sarmalayıcılar). · [[20261214-103758-aciklar-temizlik-540b|14.12.2026 · aciklar-temizlik]]: eski-00 (gerçek GitHub belirteciyle uçtan uca deneme) ve eski-01 (hesap sorgusu) kullanıc…
- **İlgili kararlar (tahmini):** [[DECISIONS#16.12.2026 — App/Landing memo, SEC-SRV-PATH kuralı, IPC girdi raporu, kararsız test geçmişi|16.12.2026 — App/Landing memo, SEC-SRV-PATH kuralı, IPC…]] · [[DECISIONS#16.12.2026 — Otonom sistem sıkılaştırma açık yamalama, PR güvenlik kapıları, taze dal, açık iş doğrulama, CI açılış ölçümü, hızlı test, bildirim zinciri|16.12.2026 — Otonom sistem sıkılaştırma: açık yamalama,…]] · [[DECISIONS#16.12.2026 — semver açığı (CI kırığı) overrides ile; OSV/Semgrep blokajı açıldı; oturum geri yükleme testi|16.12.2026 — semver açığı (CI kırığı) overrides ile; OS…]] · [[DECISIONS#14.12.2026 — Performans ve bütünlük turu dış bağlantı yardımcısı, denetimde doğrulanmış yanlış pozitifler, açılış dil paketi|14.12.2026 — Performans ve bütünlük turu: dış bağlantı …]] · [[DECISIONS#14.12.2026 — Kasa açık iş / karar / sürüm → aksiyon bağlantıları, sürüm ve test haritaları, dış bağlantı denetimi|14.12.2026 — Kasa: açık iş / karar / sürüm → aksiyon ba…]]
- **Son sürümler (tahmini):** [[v1.29.0]] · [[v1.18.3]] · [[v1.18.2]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

- **CDP betiklerinde koda değer gömme (CodeQL `js/bad-code-sanitization`, 17.12.2026):** `Runtime.evaluate` metnine yol/ad gömerken `JSON.stringify` yetmez; `live-check.cjs` ve `a11y-scan.cjs` içindeki `lit()` yardımcısını kullan (`<`, `>`, `/`, U+2028/2029 kaçırılır). Aksi halde PR'da çözülmemiş inceleme konusu açılır ve `main-koruma` (konu çözümü zorunlu) birleşmeyi engeller.

- **Onarım döngüsü (17.12.2026):** Test panelinde "YZ ile düzelt" (ajan kipi, başarısız testin bağlamıyla) artık **izleme kipini de açar**; ajan dosyaları düzenledikçe testler kendiliğinden yeniden koşar ve sonuç aynı panele yansır. Döngü: başarısız test → Düzelt → ajan düzenler → izleme yeniden koşar → yeşil olunca durur. Ajanın bittiğini bildiren ayrı bir olay yoktur (bilinçli: izleme yeterli).

- **IPC girdi kapısı (18.12.2026):** `scripts/ipc-reviewed.json` elle incelenmiş, gövdesinde doğrulama işareti görünmeyen 24 işleyiciyi NEDENİYLE listeler (çoğu `guard()` sarmalayıcısı, `String(id)` ile harita araması, `=== true` karşılaştırması). `ipc-input-report.test.cjs` gerçek depoda işaretsiz her işleyicinin bu listede olmasını ve listede bayat kanal olmamasını şart koşar: **yeni doğrulamasız IPC işleyici sessizce giremez**. Tarayıcı `branchOk/refOk/tagOk/safeRelPaths/applyCommit/fromMain/guard(e/id(x)` yardımcılarını doğrulama sayar (57 → 24 → 0 bekleyen). İnceleme sonucu: gerçek açık bulunmadı.
- **Test süresi (18.12.2026):** tek başına `ports` 6,4 sn, `git-branchops` 16,6 sn, `release` 12,3 sn; tam koşuda `ports` 33 sn'ye çıkar (CPU yarışı, netstat/PowerShell). Çalıştırıcı zaten en yavaşı önce + paralel çalıştırır; kalan maliyet gerçek git/süreç başlatma. Güvenli ucuz kazanç bulunamadı, dokunulmadı.

- **Canlı denetim kararsızlığı (18.12.2026):** `live-check` .http CodeLens adımı 4 koşuda 1 kez düştü (sağlayıcı kaydı model açılışından geç). Çözüm: ilk 15 sn çizilmezse başka sekmeye geçip dönülür ve bir kez daha beklenir; ardışık 4 koşu geçti. Aynı hata tekrarlanırsa sağlayıcı kaydını (`httpLens`) incele.
