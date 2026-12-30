---
type: ayrinti
parent: ci-cd
purpose: CI/CD, hızlı dağıtım, performans, ölçeklenebilirlik ve güvenlik için sıradaki iş listesi (öncelik, boyut, doğrulama ve risk ile; 29.12.2026)
---
# CI/CD yol haritası (29.12.2026)

> Üst aksiyon: [[actions/ci-cd|ci-cd]]. Biten işler ve ölçümler: [[details/ci-hizlandirma-29-12|kayıtlar]]. Geri alma: [[details/surum-geri-alma|kılavuz]]. Kod imzalama: [[details/kod-imzalama-arastirma|araştırma]].
> **Öncelik:** P1 yüksek değer/düşük risk, P2 orta, P3 isteğe bağlı/ileride. **Boyut:** K ≤ 1 saat, O ≈ yarım-bir gün, B birkaç gün. Her madde tek PR; kazanç ölçülmezse geri alınır; kapılar (çizim, bellek, güvenlik) gevşetilmez. `[ ]` açık, `[x]` bitti.

## Bugünkü durum (ölçülmüş)
- PR ≈ 2 dk (önce 3,5), sürüm hattı ≈ 6,6 dk (önce 10). En yavaş halkalar: Windows paketi 138 sn, macOS 125 sn, `Testler (3/3)` ≈ 67 sn.
- Var: CodeQL, Semgrep, gitleaks, dependency-review, OSV, SBOM, SLSA provenans (`attest-build-provenance`), yayın sonrası imza doğrulama, CODEOWNERS, SHA sabitli action'lar, actionlint, blockmap (Windows/macOS fark indirme), `smoke:ui` betiği.
- Yok (bu listenin konusu): OpenSSF Scorecard, zizmor, runner ağ denetimi, `npm audit signatures`, tekrar kullanılabilir workflow/composite action, deployment ortamı ve kademeli yayın, uygulama için uçtan uca arayüz testi CI'da, sunucu yük testi, otomatik geri alma.

## A. CI hızı ve verimlilik
- [ ] **A1 (P1, K) Test parçalarını dinamik sayıya bağla.** Test sayısı arttıkça 3 parça yetmez. `testler` matrisini `scripts/run-tests.mjs --list` toplam ağırlığından hesaplanan parça sayısıyla (hedef parça ≈ 45 sn) kur. Doğrulama: yeni testler eklenince parçalar ≤ %15 sapma.
- [ ] **A2 (P1, K) `Testler (3/3)` dengesi.** CI ağırlıkları haftalık yenilemeyle düzelmeli; 2 hafta sonra parça süreleri (ci-trend) arasındaki fark > 15 sn ise ağırlık yenileme eşiğini %10'a çek.
- [ ] **A3 (P2, O) Değişiklik süzgeci (paths-filter) ile akıllı atlama.** Yalnız `electron/` değişince arayüz çizim/bellek işleri, yalnız `src/` değişince ana süreç testleri atlansın. Kapı işi "atlandı = başarılı" saysın (şimdi `cizim`/`bellek` için yarım var). Risk: yanlış eşleme gerçek kırığı kaçırır; her atlamayı iş özetine yaz.
- [ ] **A4 (P2, O) Tekrarlanan kurulum adımlarını composite action'a topla.** `checkout + setup-node + npm ci` 8+ işte kopya. `.github/actions/kurulum/action.yml` ile tek yer; actionlint zaten denetler.
- [ ] **A5 (P2, O) Tekrar kullanılabilir workflow (`workflow_call`).** Issue açma/yorumlama kalıbı (kararsız test, gece testi, kurulum duman, doğrulama) 5 yerde kopya; tek `bildir.yml`.
- [ ] **A6 (P3, O) `node_modules` önbelleği ölçümü.** `npm ci` Linux'ta 5 sn, Windows'ta 16–23 sn; Windows'ta önbellek geri yükleme de dosya sayısına bağlı, kazanç beklenmiyor. Yalnız ölçüp kapat.
- [ ] **A7 (P3, K) Artifact saklama süresini kısalt.** PR artifact'ı 7 gün, paketler 14 gün; depolama kotası şişerse 3/7 güne indir.
- [ ] **A8 (P2, O) Bağımlılık önbellek isabet oranını raporla.** `actions/cache` çıktısındaki `cache-hit` iş özetine yazılsın; isabet < %80 ise anahtar (lock hash) gözden geçirilir.

## B. Hızlı ve güvenli dağıtım (deployment)
- [ ] **B1 (P1, O) Kademeli yayın (staged rollout).** `electron-updater` `latest.yml`'deki `stagingPercentage` ile kararlı sürümü önce %10–25 kullanıcıya sunar; sorun yoksa %100. Aracı: yayın sonrası iş `latest*.yml`'i günceller. Dikkat: asset güncelleme "aynı etiketi yeniden üretme" kuralına (onay ister) girmez, yalnız yml; yine de ilk denemeyi beta kanalında yap.
- [ ] **B2 (P1, O) Yayın sonrası otomatik sağlık kapısı.** `kurulum-duman` (Windows) var; Linux AppImage'ı açan ve macOS dmg'yi bağlayıp imza/yapı denetleyen duman testi ekle. Üçü de kırmızıysa Release'i otomatik `prerelease` yap (geri alınabilir; silme yok).
- [ ] **B3 (P2, O) Otomatik geri alma önerisi.** Duman testi/imza doğrulama kırılınca issue yerine "Release'i prerelease yap" düğmesi taşıyan yorum (kılavuz komutuyla); karar insanda kalır.
- [ ] **B4 (P2, O) Dağıtım ortamları (`environment`).** Kararlı yayını `production` ortamına bağla, beta `beta`. Ortam secret'ları ve (isteğe bağlı) kurucu onayı; imza anahtarı geldiğinde yalnız bu ortamda görünür.
- [ ] **B5 (P2, B) Güncelleme boyutunu küçült.** Windows tam kurulum ≈ 120 MB, fark indirme blockmap ile var; ölçülen güncelleme süresi 10–12 sn ve tabanı LZMA çıkarma. Asar-only güncelleme asar bütünlük fuse'u yüzünden güvenlik gevşetmeden yapılamıyor (bkz. updates); yeni fikir: `electron` ikilisi aynı sürümdeyse yalnız uygulama katmanını indiren imzalı "yama kanalı" tasarımı (araştırma, kurucu kararı).
- [ ] **B6 (P3, O) İndirme aynası.** GitHub Releases bant genişliği ve hız sınırı için CDN/ayna (ör. kendi sunucumuz ya da Cloudflare R2) araştırması; KVKK: indirme IP'si üçüncü tarafa gider, aydınlatma gerekir. Önce GitHub'ın gerçek indirme hızları ölçülsün (ihtiyaç doğrulanmadı).
- [ ] **B7 (P2, K) Sürüm notu ve duyuru.** Release notlarının TR+EN kısa özeti uygulama içi "Yenilikler" ile aynı kaynaktan; zaten changelog.d'den üretiliyor, tutarlılık testi ekle.

## C. Performans (uygulama ve CI kapıları)
- [ ] **C1 (P1, K) Açılış süresi kapısı.** `startup_ci` Windows'ta bilgi/issue; sürüm hattında kapı yapılacak kadar kararlı mı? 20 sürümlük veriyi ci-trend ile topla, kararlıysa tavanı kapı yap (şimdi gürültü nedeniyle bilgi).
- [ ] **C2 (P1, O) Uçtan uca arayüz testi CI'da.** `npm run smoke:ui` (Electron + sahte profil) PR'da yalnız Linux xvfb'de, geçici bir iş olarak; hedef ≤ 90 sn, paralel. Kırılırsa kapı değil önce bilgi (2 hafta), kararlıysa kapı.
- [ ] **C3 (P2, O) Bellek senaryosunu genişlet.** `memory-soak`: dosya açma/kapama, terminal, AI paneli döngüsü (açık iş). Tavan ölçümden sonra.
- [ ] **C4 (P2, K) Paket boyutu bütçesi.** `dist` (34 MB) ve kurulum (≈ 120 MB) için tavan; PR'da büyüme > %5 ise uyarı (bundle bütçesi `check-bundle` var, kurulum boyutu yok).
- [ ] **C5 (P2, O) Çizim bütçesini PR yorumuna taşı.** Kapı olarak var; sayıların PR'a tablo olarak yazılması (öncekine göre fark) gerileme nedenini hızlı gösterir.
- [ ] **C6 (P3, B) Performans izleme (RUM) yalnız rızayla.** Analitik ENDPOINT henüz boş; kurulunca açılış süresi ve çökme oranı toplanabilir. **KVKK:** veri = süre/sürüm/platform (kişisel değil, anonim kimlik yok), amaç = performans iyileştirme, hukuki sebep = açık rıza (analitik rıza olmadan yüklenmez), saklama = 90 gün öneri, yurt dışı = sunucu Türkiye/Almanya kararına bağlı. Hukuk onayı olmadan açılmaz.

## D. Ölçeklenebilirlik
- [ ] **D1 (P1, O) Senkron sunucusu yük testi.** `server/sync-server.mjs` (Yjs) için eş zamanlı bağlantı/belge sayısı ölçümü (k6 ya da Node betiği); sonuç `docs`'a yazılır, eşik üstünde uyarı. Üretim sunucusuna bağlanma; yalnız yerel/Docker.
- [ ] **D2 (P2, O) Docker imajı: boyut, tarama ve çok mimarili yayın.** `docker.yml` var; Trivy ile imaj taraması ve `linux/amd64,arm64` derleme (QEMU maliyeti ölçülsün).
- [ ] **D3 (P2, B) Çalıştırıcı (runner) planı.** Açık kaynak depoda ücretsiz; depo özel olur ya da kota dolarsa: macOS işi sürüm koşusuna sınırlı (zaten PR'da yalnız arm64 duman), Windows paketi yalnız etiket koşusu. Büyük runner/self-hosted yalnız ölçüm "dakika darboğazı" gösterirse.
- [ ] **D4 (P3, B) Depo büyümesi.** 342 test, 27 workflow, 380 belge. Test klasörünü alt gruplara bölme ve eski belge arşivleme ölçütleri (zaten decisions arşivi var). Kriter: `npm test` > 4 dk ya da `brain` > 30 sn olunca.
- [ ] **D5 (P3, O) Kuruluşa taşıma değerlendirmesi.** Kişisel hesapta merge queue, rulesets için ek rol, GitHub Environments onayı yok ya da kısıtlı; bir GitHub organizasyonu bunları açar. Yalnız ihtiyaç doğarsa (kurucu kararı).

## E. Güvenlik
- [ ] **E1 (P1, K) OpenSSF Scorecard.** Haftalık `ossf/scorecard-action` (SARIF → Code scanning). Mevcut sertleştirmeyi (SHA sabitleme, izinler, CODEOWNERS) puanlar, eksikleri gösterir. Yeni üçüncü taraf action: SHA'ya sabitlenir, `DECISIONS`'a gerekçe.
- [ ] **E2 (P1, K) zizmor ile Actions güvenlik taraması.** Komut enjeksiyonu (`${{ github.event... }}` doğrudan `run`'da), aşırı izin, `pull_request_target` hataları. actionlint sözdizimini, zizmor güvenliği denetler. Önce bilgi, bulgular temizlenince kapı.
- [ ] **E3 (P1, K) `npm audit signatures`.** Kayıt imzalarını/provenans'ı doğrular (tedarik zinciri). Hızlı kapı işine tek adım; kırılırsa önce istisna listesi değil nedenine bak.
- [ ] **E4 (P1, O) Güvenilen `RELEASE_TOKEN` yerine GitHub App.** `auto-release`/`test-weights` PAT ya da `GITHUB_TOKEN`+elle tetikleme kullanıyor. Kısa ömürlü, kapsamlı App token'ı PR olaylarını CI'a kendiliğinden bağlar ve kişisel hesabın PAT'ine bağımlılığı kaldırır. Kurucu: App kurulumu.
- [ ] **E5 (P2, O) Runner ağ denetimi.** `step-security/harden-runner` ile CI'da giden bağlantıları izle (önce `audit`, sonra `block` izin listesiyle). Tedarik zinciri ihlalinde veri çıkışını yakalar. Üçüncü taraf action; SHA sabit.
- [ ] **E6 (P2, K) Her iş için en düşük izin.** Üst düzey `contents: read` var; her işin izni gözden geçirilsin (özellikle `issues: write`, `actions: write` taşıyanlar). Test: actionlint + elle tablo.
- [ ] **E7 (P2, K) İmzalı commit/etiket zorunluluğu değerlendirmesi.** `main-koruma`'ya `required_signatures`: bot commit'leri (`novacode-bot`) ve squash birleşmeleri GitHub tarafından imzalanır; kurucu yerel commit'leri imzalı değilse engellenir. Önce kurucu imza anahtarı kurulumu.
- [ ] **E8 (P2, O) Sürüm artefaktlarını gerçek istemcide doğrula.** Güncelleyici `sha512` doğruluyor; Windows'ta yayıncı imzası (`publisherName`) kod imzasından sonra devreye girer. İmza gelince `latest.yml` `publisherName` ve doğrulama testi.
- [ ] **E9 (P1, B, kurucu) Kod imzalama.** SignPath Foundation başvurusu (MFA'lı hesap) ya da ücretli sertifika; Defender/SmartScreen uyarısını azaltır, macOS otomatik güncelleme için şart (zip geri gelir). Ayrıntı: [[details/kod-imzalama-arastirma|araştırma]].
- [ ] **E10 (P3, K) Gizli bilgi taraması geçmişe.** gitleaks push/PR'da var; tam geçmiş taramasını (`--log-opts=--all`) aylık çalıştır; yeni kural: `<API_KEY>` yer tutucu dışı bulgu issue.
- [ ] **E11 (P3, K) Güvenlik duyuru kanalı.** `SECURITY.md` var; GitHub Private Vulnerability Reporting açık mı kontrol et (ayar), yanıt süresini yaz.
- **KVKK (hepsi için):** yeni işler yalnız iş adı, süre, dosya yolu ve test adı işler; kişisel veri yok. C6 ve B6 dışında dış servise veri gitmez; o ikisi ayrıca onay ister.

## F. İş akışı ve geliştirici deneyimi
- [ ] **F1 (P2, K) Yerelde workflow denemesi.** `act` ile hızlı döngü ya da en azından `actionlint` + `node scripts/ci-timing.mjs` yerel komutları `npm run ci:lint` olarak ekle.
- [ ] **F2 (P2, K) PR otomatik etiketleme.** Değişen yola göre (`ui`, `electron`, `ci`, `docs`) etiket; sürüm ve triyaj için. `actions/labeler` (SHA sabit).
- [ ] **F3 (P3, K) Durum rozetleri.** README'ye CI, Scorecard, son sürüm rozeti (yalnız yeni üçüncü taraf kaynaksız: GitHub'ın kendi rozetleri).
- [ ] **F4 (P2, O) Tek komutla "sürüm sağlığı" raporu.** `npm run ci:report`: son 10 koşu süresi, kararsız testler, Release dosya kontrolü, açık CI issue'ları (hepsi zaten API'de).
- [ ] **F5 (P3, O) Sürüm notlarının dil denetimi.** 8 dil kuralı arayüz için; sürüm notları TR+EN. `changelog:add` biçim testi var; çevirisiz madde uyarısı.

## Önerilen sıra
1. E3, E2, E1 (güvenlik, hepsi K, hızlı kapıya adım): tedarik zinciri ve Actions güvenliği.
2. A1, A2 (test parça dengesi), C1 (açılış kapısı verisi toplama), D1 (sync yük testi).
3. B2, B1 (yayın sağlığı ve kademeli yayın) ve C2 (arayüz duman testi).
4. E4, E6, A4, A5 (token, izin, tekrar azaltma).
5. Kurucu kararları: E9 (imza), D5/E7, B5, B6, C6.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ci-cd]]
- **Kardeş notlar:** [[ci-cd-gecmis]] · [[ci-cd-kurucu-adimlari]] · [[ci-hizlandirma-29-12]] · [[kod-imzalama-arastirma]] · [[surum-geri-alma]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## İlerleme (kayıt)
- **E1, E2, E3 (29.12.2026, yapıldı):** `npm audit signatures` hızlı kapıda (438 paket imzalı, 125 provenans); `zizmor` 1.33.1 yüksek bulguda kapı (başlangıç 188 bulgu, 8 yüksek → 0 yüksek; 4 şablon enjeksiyonu `env`'e, `dependabot-automerge` PR yazarına bağlandı, yayın işinde önbellek kapalı, 26 checkout `persist-credentials: false`, `security.yml` `security-events: write` işe indirildi); `scorecard.yml` haftalık. Kalan orta bulgular: 11 `artipacked` (kasıtlı push yapan işler, kimlik bilgisi gerekli) ve 5 bilgi; iş özetinde görünür. Kabuller `.github/zizmor.yml`'de gerekçeli.
- **A1, A2, A7, A8, C4 (29.12.2026, yapıldı):**
  - **A1 (dinamik parça yerine bütçe testi):** dinamik "plan" işi her PR'a ≈ 15 sn ekleyeceği için yapılmadı; yerine `scripts/tests/shard-budget.test.cjs`: `ci-cd.yml`'deki parça listesi ve `--shard K/N` böleni tutarlı mı, en ağır parça ≤ 130 sn ağırlık (bugün 95), parçalar arası fark ≤ %25. Test büyürse kırılır ve parça sayısını artırmayı söyler.
  - **A2:** haftalık ağırlık işinin dengesizlik eşiği %15 → %10.
  - **A7 (ölçüldü, değişiklik yok):** kota sorunu yok, artifact süreleri (PR 7, paket 14 gün) kalır.
  - **A8:** electron-builder önbelleği isabet/ıska iş özetine yazılır (`build-desktop` ve `desktop-smoke`).
  - **C4:** `scripts/size-report.mjs` `dist` boyutunu (28,5 MB) `scripts/size-baseline.json` tabanıyla karşılaştırır, %5'ten fazla büyürse uyarır (bilgi). Kurulum boyutu tabanı ilk gerçek ölçümle eklenir.
- **E10, E11 (zaten sağlanıyor):** gitleaks işi `fetch-depth: 0` ile tüm geçmişi tarar (push, PR ve haftalık zamanlama); Private Vulnerability Reporting açık (`enabled: true`). Ek iş yok.
- **F1, F2, F4 (29.12.2026, yapıldı):** `npm run ci:lint` (actionlint + zizmor, PATH'te varsa, CI ile aynı ayar); `.github/labeler.yml` + `pr-etiket.yml` (yola göre `ui/electron/ci/tests/docs/sunucu/bağımlılık` etiketi, `actions/labeler` v7.0.0 SHA sabit, `pull_request` ile, hedef değil); `npm run ci:report` (son koşu süreleri, açık CI/kararsız-test issue'ları, son Release'in zorunlu dosyaları; salt okuma).
- **F3 (yapılmadı, gerekçeli):** README'ye rozet eklemek üst belge bloklarını (`top-docs.mjs`) etkiler ve değer düşük; GitHub'ın kendi iş akışı rozeti gerekirse tek satırla eklenir. **F5 (zaten sağlanıyor):** `changelog:add` tr+en ve aynı etiketi zorunlu kılar (test var).
- **Bulgu (kararsız test izleyici işe yaradı):** `syncserver-github` (geçici GitHub hatası 500 önbelleğe alınmaz) main'de kararsız çıktı; otomatik issue #881 açıldı. Kök neden araştırılacak (zamanlama: iki `open` çağrısı arası fetch sayısı).
- **Kararsız test #881 kapatıldı (29.12.2026):** `syncserver-github` kök neden: alt sürecin stderr borusu asenkron, `GHCALL` satırları WebSocket yanıtından sonra gelebiliyor; test hemen sayınca CI'da eksik buluyordu (sunucu doğru). Sayımlardan önce 300 ms `settle` eklendi.
- **E6 (zaten sağlanıyor):** çok işli tek iş akışı `ci-cd.yml` üst düzey `contents: read` + işe özel yazma; diğer 28 iş akışı tek işli, üst düzey izin = iş izni. Ek iş yok.
- **C2 (29.12.2026, yapıldı):** `cizim` işine `smoke:ui` (xvfb, tek açılış; arayüz dosyası değişmeyen PR'da atlanır) ve hata halinde `smoke-ui-out` artifact'ı eklendi. Tam matris (8 dil × 3 boyut) gece `qa-sweep`'te kalır.
- **B2 (kısmen mevcut):** `desktop-smoke` Windows/macOS/Linux'ta paketlenmiş uygulamayı `boot-check` ile açıyor; sürüm sonrası kurulum dumanı yalnız Windows. Linux/macOS kurulum dumanı değeri düşük (AppImage/dmg kurulumu yok), yapılmadı.
- **D1 (29.12.2026, yapıldı):** `scripts/sync-load.mjs` (`npm run perf:sync`) `bellek` CI işinde kapı: 150 istemci/30 oda, bağlantı p95 ≈ 255 ms, yayılım p95 ≈ 19 ms, RSS ≈ 74 MB; tavanlar 1500 ms / 750 ms / 400 MB. Ayrıntı: `actions/sync-deploy.md`.
- **C1 (bekliyor, veri gerekli):** kapı yapmak için ≥ 20 sürümlük açılış süresi verisi lazım; `ci-trend` yalnız iş süresini toplar, `startup_ci` sürüm başına kaydedilmiyor. Önce kayıt eklenmeli (sonraki dilim).
- **C1 veri toplama (30.12.2026, yapıldı):** `perf-bench.cjs startup --out startup-olcum.json`; sürüm hattında Windows ölçümü her koşuda `acilis-olcumu-<sürüm>` artifact'ı olarak 90 gün saklanıyor (süre + sürüm/ref, kişisel veri yok). ≥ 20 sürüm birikince tavan kapıya çevrilir (yeni iş: toplayıp kararlılığı hesaplayan betik). Açık.
- **B7 (30.12.2026, yapıldı):** `scripts/tests/release-notes-tr-en.test.cjs`: son 30 sürüm notunda başlık sürümle eşleşir, TR+EN bölümü vardır, madde sayıları eşittir (hepsi bugün geçiyor).
- **Bilinçli ertelenenler (30.12.2026):** **A4/A5** (composite action, `workflow_call`): 8+ işte kopya adım var ama refactor 25 workflow'a dokunur, kazanç okunabilirlik; hız/güvenlik kazancı yok, riski var → yalnız yeni iş akışı yazarken kullanılacak. **B1** (kademeli yayın) kullanıcıya dönük yayın davranışını değiştirir → önce beta kanalında denenmeli, kurucu kararı. **B3/B4** (geri alma önerisi, `environment`) imza anahtarı/E9 ile birlikte anlamlı. **D2** (Trivy imaj taraması): yeni üçüncü taraf tarayıcı, seçim kararı gerek. **C3, C5**: ölçüm/PR yorumu işi, düşük öncelik.
- **E5, D2 (30.12.2026, yapıldı):** `harden-runner` izleme kipi `hizli` işinde (kurucu onayı, KVKK notu DECISIONS'ta); Trivy 0.77.0 (sha256 sabit) `docker.yml` imaj işinde: düzeltilmiş CRITICAL kapı, HIGH özet. İlk koşuda sonuç gözlenir; kapı çok gürültülüyse CRITICAL → bilgi.
- **Ertelenenler yeniden değerlendirildi (kurucu "kalanı onaylıyorum" dedi):** A4/A5, B1, B3, B4 sürüm/yayın zincirine ve 25 iş akışına dokunur, gerçek bir sürüm koşusu olmadan doğrulanamaz; sürüm hattı sağlıklıyken riske atılmadı. B1/B3/B4 imza (E9) gelince, A4/A5 yeni iş akışı yazarken ele alınacak.
- **C5 (30.12.2026, yapıldı, kurucu onayı):** `render-bench.mjs --comment-out` tabana göre fark tablosu üretir (`diffTable`, testli); `cizim` işi PR'a tek, güncellenen yorum yazar (işaretçi `<!-- nova-render-bench -->`, yalnız aynı depodaki PR). Bedel: `cizim` işine `pull-requests: write` (iş düzeyi).
- **C3 (30.12.2026, yapıldı, kurucu onayı):** `memory-soak.mjs` döngüsüne terminal (Ctrl+`) ve AI paneli (Ctrl+Shift+L) aç/kapa eklendi. Yerel ölçüm: 40 döngüde yığın +562 KB, DOM +0, dinleyici +0 (tavan 2048 KB / 150 / 30, değişmedi). Sonda: web derlemesinde AI paneli açılıyor (+13 düğüm), terminal paneli açılmıyor (masaüstü köprüsü yok); terminal tuşu zararsız, masaüstü sızıntısı için ayrı Electron denemesi gerekir (açık).
- **B3 (30.12.2026, yapıldı, kurucu onayı):** `scripts/rollback-hint.sh` (yalnız metin, etiketi doğrular): imza doğrulama ve kurulum duman issue'larına geri alma önerisi eklenir (`gh release edit <etiket> --prerelease`, geri alma komutu, silme/yeniden üretme için onay uyarısı). Hat hiçbir şeyi kendisi geri almaz.
- **B4 (30.12.2026, yapıldı, kurucu onayı):** `release-desktop` işi `environment`: ön sürüm (etiket/sürümde `-`) `beta`, kararlı `production`. Koruma kuralı (onaycı/bekleme) YOK; yalnız dağıtım kaydı + ileride imza anahtarını yalnız bu ortama koymak için bağ. İlk gerçek sürümde doğrulanır (ortam kendiliğinden oluşur; `gh attestation verify` yalnız depoya baktığı için etkilenmez). Onaycı eklenirse sürüm hattı onay bekler: bilinçli karar.
- **B1 (30.12.2026, yapıldı, kurucu onayı; varsayılan davranış değişmedi):** `rollout.yml` (yalnız elle) + `scripts/rollout-yml.mjs`: `stagingPercentage` yazar/kaldırır. Önce beta etiketinde denenmeli (henüz denenmedi: açık). Kılavuz: `surum-geri-alma.md` "Kademeli yayın".

## Kapanış durumu (30.12.2026, kurucu "açık işlerin hepsini yap, KVKK/hukuk onayı veriyorum")
- **Yapıldı:** C6 (açılış hızı kovaları, mevcut rızalı analitiğe; KVKK kararı DECISIONS'ta), E1–E3, E5, E6, A1/A2/A7/A8, B1–B4, B7, C2–C5, D1, D2, F1–F5.
- **Ölçüldü, iş gerekmedi:** **A6** (`npm ci` Linux 5 sn; önbellek kazancı yok). **D4:** eşik altında (`npm test` ≈ 140 sn < 4 dk, `brain` 5 sn < 30 sn, 352 test, 190 md). **D3:** plan: depo açık kaynak (ücretsiz runner); dakika darboğazı ölçülünce macOS işi yalnız etiket koşusuna alınır (şimdi gereksiz). **B6 (indirme aynası):** gerek yok: toplam 1.186 indirme, 123 MB paket bu makineden ≈ 53 sn (yerel hat sınırı), GitHub hız sınırı belirtisi yok; aynası KVKK'da yeni yurt dışı aktarım doğurur, gereksiz risk → yapılmadı, yeniden değerlendirme ölçütü: indirme sayısı ≫ 100 bin ya da hız sınırı hatası.
- **Bilinçli yapılmadı:** **A3** (paths-filter): PR zaten ≈ 2 dk; yanlış eşleme gerçek kırığı kaçırır, kazanç küçük. **A4/A5:** bkz. yukarıdaki gerekçe. **B5** (yama kanalı): asar bütünlük fuse'u ve imzasız ortamda güvenlik gevşetmeden yapılamıyor; E9 (kod imzalama) gelmeden tasarlanmaz.
- **E7 denendi, geri alındı:** `required_signatures` otomatik (imzasız) dal commit'lerini engelledi; yerelde commit imzalama kurulunca yeniden denenecek (ayrıntı kurucu adımlarında).
- **Yalnız kurucu hesabıyla yapılabilir:** E9, E4, D5, E7 imza anahtarı → adımlar [[details/ci-cd-kurucu-adimlari|ci-cd-kurucu-adimlari]]. E8 E9'a bağlı.
