---
type: ayrinti
parent: ci-cd
purpose: CI/CD yol haritası madde madde ilerleme kaydı (29-30.12.2026): ne yapıldı, ölçüm, gerekçe
status: güncel
---
# CI/CD yol haritası: ilerleme kaydı

> Üst: [[details/ci-cd-yol-haritasi|yol haritası]] ve [[actions/ci-cd|ci-cd]]. Kapanış özeti yol haritasında.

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

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ci-cd]]
- **Kardeş notlar:** [[ci-cd-electron-chromium-ve-node-js-hep-guncel-]] · [[ci-cd-gecmis]] · [[ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a]] · [[ci-cd-kurucu-adimlari]] · [[ci-cd-otomasyon-2026-11]] · [[ci-cd-otonom-akis-ozeti-25-11-2026]] · [[ci-cd-pr-ozeti-16-12-2026-anahtarsiz]] · [[ci-cd-surum-hizlandirma-04-12-2026]] · [[ci-cd-yol-haritasi]] · [[ci-hizlandirma-29-12]] · [[kod-imzalama-arastirma]] · [[surum-geri-alma]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Ek iyileştirmeler: kararlar (30.12.2026)
- **Test süresi:** `vault` ve `git-conflicts` **tek başına** ölçüldü (başka koşu yokken): vault 27 sn, git-conflicts 16,5 sn; tam `npm test` içinde paralel çekişmeyle 40 sn'ye çıkıyor. Bölmenin kazancı küçük (en uzun parça ≈ 15 sn), riski var → **bölünmedi**. `json-index` tek başına 6 sn, `fuzz-parsers` 2 sn. Ölçüm kuralı: bir testi başka koşu sürerken ölçme.
- **Ölü kod taraması:** `find_dead_code` 3019 "kullanılmayan" sembol bildirdi, örnekler (`openExternalSafe`, `createWindow`, `dropStaleBlockmap`, `callIfFn`) kodda kullanılıyor: araç CJS/Electron kapanışlarını ve `module.exports` kullanımını görmüyor, **güvenilmez**. Hiçbir şey silinmedi. Gerçek ölü kod için TS tarafında `knip` ayrı iş (yapılandırma gerekir).
- **SBOM + yapı kanıtı:** zaten hatta (`release-desktop`): v1.44.9'da `sbom.cdx.json` yayında ve imzalı kanıtı (attestation) kayıtlı; ek iş yok.
- **Commit imzalama (E7):** `setup-signing.mjs` kuruldu ama **geçici olarak kapatıldı**: GitHub anahtarı tanımadığı için imzalı commit'ler `unknown_key` oluyor ve ruleset'teki `require_extra_approval_for_unattributed_changes` PR'ı BLOKE ediyor (#924). Anahtar GitHub'a eklenince `node scripts/setup-signing.mjs --apply` ile yeniden açılır.
