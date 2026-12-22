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

## Kaynak metin testleri ve taşınan kod (22.12.2026)
`layout-menu` ve `mcp-sidebar` testleri App.tsx kaynağında örüntü arar; kod `src/services/useShellListeners.ts` ve `src/components/ActivityBar.tsx`'e taşınınca bu dosyalar da okunur (örüntü aynı, yer değişti). Bölme yaparken önce bu iki testi çalıştır.

## Örtülü pencere ve e2e dalgalanması (22.12.2026)
`e2e:live` Ctrl+S denetimi iki kez tek seferlik kırıldı: teşhis çıktısında editör metni boştu, çünkü Chromium başka pencerenin altında kalan pencereyi çizmeyi durduruyordu. `e2e-live.cjs` ve `obsidian-live.mjs` artık çizimi sürdüren bayraklarla açılır; ardışık koşular temiz. Yeni bir canlı doğrulama betiği yazılırsa aynı bayraklar eklenir.

## e2e: gezgin panosu senaryosu (22.12.2026)
`E2E_ONLY=explorer` senaryosu gerçek uygulamada sağ tık menüsünden Kopyala/Kes/Yapıştır/Çoğalt'ı ve Ctrl'lu/Ctrl'suz sürükle-bırakı dener (dosya sistemi sonuçları doğrulanır). Ağaç öğeleri **tam yola** (`title` özniteliği) göre seçilir: açılan klasörün içindeki aynı adlı dosya yanlış öğeyi hedefleyip yanlış pozitif verebilir (ilk taslakta olan buydu). `E2E_DEBUG=1` sayfa konsolunu çıktıya yansıtır. Sayfada çalışan kodlara yol/etiket gibi değerler **koda gömülmez**: `app.call(fn, ...args)` ile değer olarak geçer (CodeQL `js/bad-code-sanitization` ilk taslakta `JSON.stringify` gömmesini yakaladı, düzeltildi; susturulmadı).

## Test kararlılığı (22.12.2026)
`vault.test.cjs` "gerçek depo denetimi hızlı" eşiği 10 sn'den 30 sn'ye çıkarıldı: tek başına ~2 sn sürer, tam paket paralel koşarken 20 sn görüldü (iki kez ilk denemede düştü). Eşik O(n²) gerilemesini yine yakalar. e2e gezgin senaryosunda `rightClickPick` menü öğesini bekler, animasyon bittikten sonra konumu yeniden ölçer ve bir kez yeniden dener; 4 ardışık koşuda 28/28 (önceki sürümde menü animasyonu yüzünden adımlar rastgele düşüyordu).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[AGENT]] · [[STATE]]
- **Yazar:** [[AGENT]]
- **Kullanıcı belgesi:** [[Terminal-ve-Calistirma]] · [[Terminal-and-Run]]
- **Ayrıntı notları:** [[elle-test-rehberi]] · [[testing-gecmis]]
- **Denetleyen testler:** `run-tests.test.cjs`, `testrun.test.cjs`, `testparse.test.cjs`, `boot-check.test.cjs`
- **İzlediği kod:** `scripts/run-tests.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Açık işler:** [[20261214-103758-aciklar-temizlik-540b|14.12.2026 · aciklar-temizlik]]: eski-00 (gerçek GitHub belirteciyle uçtan uca deneme) ve eski-01 (hesap sorgusu) kullanıc… · [[20261213-112119-mcp-izin-giris-codeql-17bd|13.12.2026 · mcp-izin-giris-codeql]]: eski-00 (gerçek GitHub belirteci) ve eski-01 (hesap sorgusu) kullanıcı girdisi gerektirir… · [[20261212-100801-kasa-bolme-mcp-duzeltme-6baf|12.12.2026 · kasa-bolme-mcp-duzeltme]]: arka plan tam koşuda yük altında zamanlama hâlâ gözlenmeli; Obsidian'da gözle denenmedi.
- **Son devir notları:** [[20261222-160641-e2e-ortulu-pencere-234e|22.12.2026 · e2e-ortulu-pencere]] · [[20261222-154936-canvas-testi-buyuk-kucuk-harf-55c1|22.12.2026 · canvas-testi-buyuk-kucuk-harf]] · [[20261222-153230-kaynak-metin-testleri-tasima-7dc4|22.12.2026 · kaynak-metin-testleri-tasima]]
- **İlgili kararlar (tahmini):** [[DECISIONS#20.12.2026 — Gerçek Obsidian ile tuval doğrulaması, tema tuvalleri|20.12.2026 — Gerçek Obsidian ile tuval doğrulaması, tem…]] · [[DECISIONS#20.12.2026 — Kod tuvali, kapsam kapısı, rehber notlar|20.12.2026 — Kod tuvali, kapsam kapısı, rehber notlar]] · [[karar-2026-12#16.12.2026 — App/Landing memo, SEC-SRV-PATH kuralı, IPC girdi raporu, kararsız test geçmişi|16.12.2026 — App/Landing memo, SEC-SRV-PATH kuralı, IPC…]] · [[karar-2026-12#16.12.2026 — Otonom sistem sıkılaştırma açık yamalama, PR güvenlik kapıları, taze dal, açık iş doğrulama, CI açılış ölçümü, hızlı test, bildirim zinciri|16.12.2026 — Otonom sistem sıkılaştırma: açık yamalama,…]] · [[karar-2026-12#16.12.2026 — semver açığı (CI kırığı) overrides ile; OSV/Semgrep blokajı açıldı; oturum geri yükleme testi|16.12.2026 — semver açığı (CI kırığı) overrides ile; OS…]]
- **Son sürümler (tahmini):** [[v1.29.0]] · [[v1.18.3]] · [[v1.18.2]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

- **CDP betiklerinde koda değer gömme (CodeQL `js/bad-code-sanitization`, 17.12.2026):** `Runtime.evaluate` metnine yol/ad gömerken `JSON.stringify` yetmez; `live-check.cjs` ve `a11y-scan.cjs` içindeki `lit()` yardımcısını kullan (`<`, `>`, `/`, U+2028/2029 kaçırılır). Aksi halde PR'da çözülmemiş inceleme konusu açılır ve `main-koruma` (konu çözümü zorunlu) birleşmeyi engeller.

- **Onarım döngüsü (17.12.2026):** Test panelinde "YZ ile düzelt" (ajan kipi, başarısız testin bağlamıyla) artık **izleme kipini de açar**; ajan dosyaları düzenledikçe testler kendiliğinden yeniden koşar ve sonuç aynı panele yansır. Döngü: başarısız test → Düzelt → ajan düzenler → izleme yeniden koşar → yeşil olunca durur. Ajanın bittiğini bildiren ayrı bir olay yoktur (bilinçli: izleme yeterli).

## Elle test rehberi (21.12.2026)
Otomatik testin göremediği şeyler (gerçek pencere, gerçek SSH, Release) için adım adım liste: [[details/elle-test-rehberi|elle-test-rehberi]]. Arayüz denetimi: `npm run build && npm run smoke:ui` / `smoke:matrix` (24 kombinasyon; bu makinede çalışır, 21.12.2026 bulgusuz). Gerçek OpenSSH denetimi: `npm run ssh:live` (Docker gerekir, kapalıysa atlar; 21.12.2026 koşusu 19/19).
