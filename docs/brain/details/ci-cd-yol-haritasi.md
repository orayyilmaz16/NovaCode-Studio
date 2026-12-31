---
type: ayrinti
parent: ci-cd
purpose: CI/CD, hızlı dağıtım, performans, ölçeklenebilirlik ve güvenlik için sıradaki iş listesi (öncelik, boyut, doğrulama ve risk ile; 29.12.2026)
status: güncel
---
# CI/CD yol haritası (29.12.2026)

> Üst aksiyon: [[actions/ci-cd|ci-cd]]. Biten işler ve ölçümler: [[details/ci-hizlandirma-29-12|kayıtlar]]. Geri alma: [[details/surum-geri-alma|kılavuz]]. Kod imzalama: [[details/kod-imzalama-arastirma|araştırma]].
> **Öncelik:** P1 yüksek değer/düşük risk, P2 orta, P3 isteğe bağlı/ileride. **Boyut:** K ≤ 1 saat, O ≈ yarım-bir gün, B birkaç gün. Her madde tek PR; kazanç ölçülmezse geri alınır; kapılar (çizim, bellek, güvenlik) gevşetilmez. `[ ]` açık, `[x]` bitti.

## Bugünkü durum (ölçülmüş)
- PR ≈ 2 dk (önce 3,5), sürüm hattı ≈ 6,6 dk (önce 10). En yavaş halkalar: Windows paketi 138 sn, macOS 125 sn, `Testler (3/3)` ≈ 67 sn.
- Var: CodeQL, Semgrep, gitleaks, dependency-review, OSV, SBOM, SLSA provenans (`attest-build-provenance`), yayın sonrası imza doğrulama, CODEOWNERS, SHA sabitli action'lar, actionlint, blockmap (Windows/macOS fark indirme), `smoke:ui` betiği.
- Yok (bu listenin konusu): OpenSSF Scorecard, zizmor, runner ağ denetimi, `npm audit signatures`, tekrar kullanılabilir workflow/composite action, deployment ortamı ve kademeli yayın, uygulama için uçtan uca arayüz testi CI'da, sunucu yük testi, otomatik geri alma.

> Kutular 31.12.2026'da [[details/ci-cd-yol-haritasi-kayit|ilerleme kaydına]] göre eşlendi: işaretli = yapıldı ya da gerekçeyle kapandı; kalanlar genel listede: [[PROJE-YOL-HARITASI]].

## A. CI hızı ve verimlilik
- [x] **A1 (P1, K) Test parçalarını dinamik sayıya bağla.** Test sayısı arttıkça 3 parça yetmez. `testler` matrisini `scripts/run-tests.mjs --list` toplam ağırlığından hesaplanan parça sayısıyla (hedef parça ≈ 45 sn) kur. Doğrulama: yeni testler eklenince parçalar ≤ %15 sapma.
- [x] **A2 (P1, K) `Testler (3/3)` dengesi.** CI ağırlıkları haftalık yenilemeyle düzelmeli; 2 hafta sonra parça süreleri (ci-trend) arasındaki fark > 15 sn ise ağırlık yenileme eşiğini %10'a çek.
- [x] **A3 (P2, O) Değişiklik süzgeci (paths-filter) ile akıllı atlama.** Yalnız `electron/` değişince arayüz çizim/bellek işleri, yalnız `src/` değişince ana süreç testleri atlansın. Kapı işi "atlandı = başarılı" saysın (şimdi `cizim`/`bellek` için yarım var). Risk: yanlış eşleme gerçek kırığı kaçırır; her atlamayı iş özetine yaz.
- [ ] **A4 (P2, O) Tekrarlanan kurulum adımlarını composite action'a topla.** `checkout + setup-node + npm ci` 8+ işte kopya. `.github/actions/kurulum/action.yml` ile tek yer; actionlint zaten denetler.
- [ ] **A5 (P2, O) Tekrar kullanılabilir workflow (`workflow_call`).** Issue açma/yorumlama kalıbı (kararsız test, gece testi, kurulum duman, doğrulama) 5 yerde kopya; tek `bildir.yml`.
- [ ] **A6 (P3, O) `node_modules` önbelleği ölçümü.** `npm ci` Linux'ta 5 sn, Windows'ta 16–23 sn; Windows'ta önbellek geri yükleme de dosya sayısına bağlı, kazanç beklenmiyor. Yalnız ölçüp kapat.
- [x] **A7 (P3, K) Artifact saklama süresini kısalt.** PR artifact'ı 7 gün, paketler 14 gün; depolama kotası şişerse 3/7 güne indir.
- [x] **A8 (P2, O) Bağımlılık önbellek isabet oranını raporla.** `actions/cache` çıktısındaki `cache-hit` iş özetine yazılsın; isabet < %80 ise anahtar (lock hash) gözden geçirilir.

## B. Hızlı ve güvenli dağıtım (deployment)
- [x] **B1 (P1, O) Kademeli yayın (staged rollout).** `electron-updater` `latest.yml`'deki `stagingPercentage` ile kararlı sürümü önce %10–25 kullanıcıya sunar; sorun yoksa %100. Aracı: yayın sonrası iş `latest*.yml`'i günceller. Dikkat: asset güncelleme "aynı etiketi yeniden üretme" kuralına (onay ister) girmez, yalnız yml; yine de ilk denemeyi beta kanalında yap.
- [x] **B2 (P1, O) Yayın sonrası otomatik sağlık kapısı.** `kurulum-duman` (Windows) var; Linux AppImage'ı açan ve macOS dmg'yi bağlayıp imza/yapı denetleyen duman testi ekle. Üçü de kırmızıysa Release'i otomatik `prerelease` yap (geri alınabilir; silme yok).
- [x] **B3 (P2, O) Otomatik geri alma önerisi.** Duman testi/imza doğrulama kırılınca issue yerine "Release'i prerelease yap" düğmesi taşıyan yorum (kılavuz komutuyla); karar insanda kalır.
- [x] **B4 (P2, O) Dağıtım ortamları (`environment`).** Kararlı yayını `production` ortamına bağla, beta `beta`. Ortam secret'ları ve (isteğe bağlı) kurucu onayı; imza anahtarı geldiğinde yalnız bu ortamda görünür.
- [ ] **B5 (P2, B) Güncelleme boyutunu küçült.** Windows tam kurulum ≈ 120 MB, fark indirme blockmap ile var; ölçülen güncelleme süresi 10–12 sn ve tabanı LZMA çıkarma. Asar-only güncelleme asar bütünlük fuse'u yüzünden güvenlik gevşetmeden yapılamıyor (bkz. updates); yeni fikir: `electron` ikilisi aynı sürümdeyse yalnız uygulama katmanını indiren imzalı "yama kanalı" tasarımı (araştırma, kurucu kararı).
- [ ] **B6 (P3, O) İndirme aynası.** GitHub Releases bant genişliği ve hız sınırı için CDN/ayna (ör. kendi sunucumuz ya da Cloudflare R2) araştırması; KVKK: indirme IP'si üçüncü tarafa gider, aydınlatma gerekir. Önce GitHub'ın gerçek indirme hızları ölçülsün (ihtiyaç doğrulanmadı).
- [x] **B7 (P2, K) Sürüm notu ve duyuru.** Release notlarının TR+EN kısa özeti uygulama içi "Yenilikler" ile aynı kaynaktan; zaten changelog.d'den üretiliyor, tutarlılık testi ekle.

## C. Performans (uygulama ve CI kapıları)
- [x] **C1 (P1, K) Açılış süresi kapısı.** `startup_ci` Windows'ta bilgi/issue; sürüm hattında kapı yapılacak kadar kararlı mı? 20 sürümlük veriyi ci-trend ile topla, kararlıysa tavanı kapı yap (şimdi gürültü nedeniyle bilgi).
- [x] **C2 (P1, O) Uçtan uca arayüz testi CI'da.** `npm run smoke:ui` (Electron + sahte profil) PR'da yalnız Linux xvfb'de, geçici bir iş olarak; hedef ≤ 90 sn, paralel. Kırılırsa kapı değil önce bilgi (2 hafta), kararlıysa kapı.
- [x] **C3 (P2, O) Bellek senaryosunu genişlet.** `memory-soak`: dosya açma/kapama, terminal, AI paneli döngüsü (açık iş). Tavan ölçümden sonra.
- [x] **C4 (P2, K) Paket boyutu bütçesi.** `dist` (34 MB) ve kurulum (≈ 120 MB) için tavan; PR'da büyüme > %5 ise uyarı (bundle bütçesi `check-bundle` var, kurulum boyutu yok).
- [x] **C5 (P2, O) Çizim bütçesini PR yorumuna taşı.** Kapı olarak var; sayıların PR'a tablo olarak yazılması (öncekine göre fark) gerileme nedenini hızlı gösterir.
- [ ] **C6 (P3, B) Performans izleme (RUM) yalnız rızayla.** Analitik ENDPOINT henüz boş; kurulunca açılış süresi ve çökme oranı toplanabilir. **KVKK:** veri = süre/sürüm/platform (kişisel değil, anonim kimlik yok), amaç = performans iyileştirme, hukuki sebep = açık rıza (analitik rıza olmadan yüklenmez), saklama = 90 gün öneri, yurt dışı = sunucu Türkiye/Almanya kararına bağlı. Hukuk onayı olmadan açılmaz.

## D. Ölçeklenebilirlik
- [x] **D1 (P1, O) Senkron sunucusu yük testi.** `server/sync-server.mjs` (Yjs) için eş zamanlı bağlantı/belge sayısı ölçümü (k6 ya da Node betiği); sonuç `docs`'a yazılır, eşik üstünde uyarı. Üretim sunucusuna bağlanma; yalnız yerel/Docker.
- [x] **D2 (P2, O) Docker imajı: boyut, tarama ve çok mimarili yayın.** `docker.yml` var; Trivy ile imaj taraması ve `linux/amd64,arm64` derleme (QEMU maliyeti ölçülsün).
- [ ] **D3 (P2, B) Çalıştırıcı (runner) planı.** Açık kaynak depoda ücretsiz; depo özel olur ya da kota dolarsa: macOS işi sürüm koşusuna sınırlı (zaten PR'da yalnız arm64 duman), Windows paketi yalnız etiket koşusu. Büyük runner/self-hosted yalnız ölçüm "dakika darboğazı" gösterirse.
- [ ] **D4 (P3, B) Depo büyümesi.** 342 test, 27 workflow, 380 belge. Test klasörünü alt gruplara bölme ve eski belge arşivleme ölçütleri (zaten decisions arşivi var). Kriter: `npm test` > 4 dk ya da `brain` > 30 sn olunca.
- [ ] **D5 (P3, O) Kuruluşa taşıma değerlendirmesi.** Kişisel hesapta merge queue, rulesets için ek rol, GitHub Environments onayı yok ya da kısıtlı; bir GitHub organizasyonu bunları açar. Yalnız ihtiyaç doğarsa (kurucu kararı).

## E. Güvenlik
- [x] **E1 (P1, K) OpenSSF Scorecard.** Haftalık `ossf/scorecard-action` (SARIF → Code scanning). Mevcut sertleştirmeyi (SHA sabitleme, izinler, CODEOWNERS) puanlar, eksikleri gösterir. Yeni üçüncü taraf action: SHA'ya sabitlenir, `DECISIONS`'a gerekçe.
- [x] **E2 (P1, K) zizmor ile Actions güvenlik taraması.** Komut enjeksiyonu (`${{ github.event... }}` doğrudan `run`'da), aşırı izin, `pull_request_target` hataları. actionlint sözdizimini, zizmor güvenliği denetler. Önce bilgi, bulgular temizlenince kapı.
- [x] **E3 (P1, K) `npm audit signatures`.** Kayıt imzalarını/provenans'ı doğrular (tedarik zinciri). Hızlı kapı işine tek adım; kırılırsa önce istisna listesi değil nedenine bak.
- [ ] **E4 (P1, O) Güvenilen `RELEASE_TOKEN` yerine GitHub App.** `auto-release`/`test-weights` PAT ya da `GITHUB_TOKEN`+elle tetikleme kullanıyor. Kısa ömürlü, kapsamlı App token'ı PR olaylarını CI'a kendiliğinden bağlar ve kişisel hesabın PAT'ine bağımlılığı kaldırır. Kurucu: App kurulumu.
- [x] **E5 (P2, O) Runner ağ denetimi.** `step-security/harden-runner` ile CI'da giden bağlantıları izle (önce `audit`, sonra `block` izin listesiyle). Tedarik zinciri ihlalinde veri çıkışını yakalar. Üçüncü taraf action; SHA sabit.
- [x] **E6 (P2, K) Her iş için en düşük izin.** Üst düzey `contents: read` var; her işin izni gözden geçirilsin (özellikle `issues: write`, `actions: write` taşıyanlar). Test: actionlint + elle tablo.
- [ ] **E7 (P2, K) İmzalı commit/etiket zorunluluğu değerlendirmesi.** `main-koruma`'ya `required_signatures`: bot commit'leri (`novacode-bot`) ve squash birleşmeleri GitHub tarafından imzalanır; kurucu yerel commit'leri imzalı değilse engellenir. Önce kurucu imza anahtarı kurulumu.
- [ ] **E8 (P2, O) Sürüm artefaktlarını gerçek istemcide doğrula.** Güncelleyici `sha512` doğruluyor; Windows'ta yayıncı imzası (`publisherName`) kod imzasından sonra devreye girer. İmza gelince `latest.yml` `publisherName` ve doğrulama testi.
- [ ] **E9 (P1, B, kurucu) Kod imzalama.** SignPath Foundation başvurusu (MFA'lı hesap) ya da ücretli sertifika; Defender/SmartScreen uyarısını azaltır, macOS otomatik güncelleme için şart (zip geri gelir). Ayrıntı: [[details/kod-imzalama-arastirma|araştırma]].
- [x] **E10 (P3, K) Gizli bilgi taraması geçmişe.** gitleaks push/PR'da var; tam geçmiş taramasını (`--log-opts=--all`) aylık çalıştır; yeni kural: `<API_KEY>` yer tutucu dışı bulgu issue.
- [x] **E11 (P3, K) Güvenlik duyuru kanalı.** `SECURITY.md` var; GitHub Private Vulnerability Reporting açık mı kontrol et (ayar), yanıt süresini yaz.
- **KVKK (hepsi için):** yeni işler yalnız iş adı, süre, dosya yolu ve test adı işler; kişisel veri yok. C6 ve B6 dışında dış servise veri gitmez; o ikisi ayrıca onay ister.

## F. İş akışı ve geliştirici deneyimi
- [x] **F1 (P2, K) Yerelde workflow denemesi.** `act` ile hızlı döngü ya da en azından `actionlint` + `node scripts/ci-timing.mjs` yerel komutları `npm run ci:lint` olarak ekle.
- [x] **F2 (P2, K) PR otomatik etiketleme.** Değişen yola göre (`ui`, `electron`, `ci`, `docs`) etiket; sürüm ve triyaj için. `actions/labeler` (SHA sabit).
- [x] **F3 (P3, K) Durum rozetleri.** README'ye CI, Scorecard, son sürüm rozeti (yalnız yeni üçüncü taraf kaynaksız: GitHub'ın kendi rozetleri).
- [x] **F4 (P2, O) Tek komutla "sürüm sağlığı" raporu.** `npm run ci:report`: son 10 koşu süresi, kararsız testler, Release dosya kontrolü, açık CI issue'ları (hepsi zaten API'de).
- [x] **F5 (P3, O) Sürüm notlarının dil denetimi.** 8 dil kuralı arayüz için; sürüm notları TR+EN. `changelog:add` biçim testi var; çevirisiz madde uyarısı.

## Önerilen sıra
1. E3, E2, E1 (güvenlik, hepsi K, hızlı kapıya adım): tedarik zinciri ve Actions güvenliği.
2. A1, A2 (test parça dengesi), C1 (açılış kapısı verisi toplama), D1 (sync yük testi).
3. B2, B1 (yayın sağlığı ve kademeli yayın) ve C2 (arayüz duman testi).
4. E4, E6, A4, A5 (token, izin, tekrar azaltma).
5. Kurucu kararları: E9 (imza), D5/E7, B5, B6, C6.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ci-cd]]
- **Kardeş notlar:** [[ci-cd-electron-chromium-ve-node-js-hep-guncel-]] · [[ci-cd-gecmis]] · [[ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a]] · [[ci-cd-kurucu-adimlari]] · [[ci-cd-otomasyon-2026-11]] · [[ci-cd-otonom-akis-ozeti-25-11-2026]] · [[ci-cd-pr-ozeti-16-12-2026-anahtarsiz]] · [[ci-cd-surum-hizlandirma-04-12-2026]] · [[ci-cd-yol-haritasi-kayit]] · [[ci-hizlandirma-29-12]] · [[kod-imzalama-arastirma]] · [[surum-geri-alma]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## İlerleme (kayıt)
Taşındı: [[details/ci-cd-yol-haritasi-kayit|ilerleme kaydı]] (30.12.2026).

## Kapanış durumu (30.12.2026, kurucu "açık işlerin hepsini yap, KVKK/hukuk onayı veriyorum")
- **Yapıldı:** C6 (açılış hızı kovaları, mevcut rızalı analitiğe; KVKK kararı DECISIONS'ta), E1–E3, E5, E6, A1/A2/A7/A8, B1–B4, B7, C2–C5, D1, D2, F1–F5.
- **Ölçüldü, iş gerekmedi:** **A6** (`npm ci` Linux 5 sn; önbellek kazancı yok). **D4:** eşik altında (`npm test` ≈ 140 sn < 4 dk, `brain` 5 sn < 30 sn, 352 test, 190 md). **D3:** plan: depo açık kaynak (ücretsiz runner); dakika darboğazı ölçülünce macOS işi yalnız etiket koşusuna alınır (şimdi gereksiz). **B6 (indirme aynası):** gerek yok: toplam 1.186 indirme, 123 MB paket bu makineden ≈ 53 sn (yerel hat sınırı), GitHub hız sınırı belirtisi yok; aynası KVKK'da yeni yurt dışı aktarım doğurur, gereksiz risk → yapılmadı, yeniden değerlendirme ölçütü: indirme sayısı ≫ 100 bin ya da hız sınırı hatası.
- **Bilinçli yapılmadı:** **A3** (paths-filter): PR zaten ≈ 2 dk; yanlış eşleme gerçek kırığı kaçırır, kazanç küçük. **A4/A5:** bkz. yukarıdaki gerekçe. **B5** (yama kanalı): asar bütünlük fuse'u ve imzasız ortamda güvenlik gevşetmeden yapılamıyor; E9 (kod imzalama) gelmeden tasarlanmaz.
- **E7 denendi, geri alındı:** `required_signatures` otomatik (imzasız) dal commit'lerini engelledi; yerelde commit imzalama kurulunca yeniden denenecek (ayrıntı kurucu adımlarında).
- **Yalnız kurucu hesabıyla yapılabilir:** E9, E4, D5, E7 imza anahtarı → adımlar [[details/ci-cd-kurucu-adimlari|ci-cd-kurucu-adimlari]]. E8 E9'a bağlı.
