---
tags: [harita]
type: harita
---
# Kasa haritası

> `scripts/vault.mjs` üretir (`npm run brain` / Stop hook); **elle düzenleme**. Her not bu haritadan en çok birkaç adımda erişilir; erişilemeyen yeni notlar en altta kendiliğinden listelenir. Kural: [[obsidian]].

## Beyin
- **Başla:** [[BRAIN]] · [[PROJECT]] · [[DECISIONS]] · [[BACKLOG]]
- **Üretilen:** [[STATE]] · [[LOG]] · [[docs/brain/AUDIT|AUDIT]] · [[VERSIONS]] · [[DOCKER]]
- **Anlamak için:** [[MIMARI]] · [[SOZLUK]] · [[ONBOARDING]]
- **Aksiyonlar:** 47 oyun kitabı, liste [[BRAIN]] içinde; kod → aksiyon: [[KOD-HARITASI]]; sürüm → aksiyon: [[SURUM-HARITASI]]
- **Kalite (QA):** [[CHARTERS]] · [[QA]] · [[SMOKE]] · [[SPRINTS]]

## Kök belgeler
- [README](../../README.md) · [[AGENT]] · [[CLAUDE]] · [[SECURITY]] · [[PRIVACY]] · [[SUPPORT]] · [[CODE_OF_CONDUCT]] · [[CHANGELOG]]

## Kullanıcı belgeleri (wiki)
- **Türkçe:** [[Home]] · [[Kurulum]] · [[Yerel-Yapay-Zeka]] · [[Editor-ve-Gezgin]] · [[Terminal-ve-Calistirma]] · [[Git-ve-GitHub]] · [[Yapay-Zeka-Asistani]] · [[Kisayollar]] · [[Gizlilik-ve-Guvenlik]] · [[SSS]]
- **English:** [[Home-EN]] · [[Installation]] · [[Local-AI]] · [[Editor-and-Explorer]] · [[Terminal-and-Run]] · [[Git-and-GitHub]] · [[docs/wiki/AI-Assistant|AI-Assistant]] · [[docs/wiki/Shortcuts|Shortcuts]] · [[Privacy-and-Security]] · [[FAQ]]
- **Wiki çerçevesi:** [[_Sidebar]] · [[_Footer]]

## Sürüm ve devir
- **Sürümler:** [[VERSIONS]] · [[v1.44.22]] · [[v1.44.21]] · [[v1.44.20]] (tümü VERSIONS içinde, 142 sürüm)
- **Yayımlanmamış sürüm notları:** [[changelog.d/README|changelog.d]] · [[CHANGELOG]]
- **Devir notları:** [[durum.d/README|durum.d]] · [[AGENT]]

## Açık işler (devir notlarından)
- [[20261231-092043-proje-yol-haritasi-9535|31.12.2026 · proje-yol-haritasi]]: maddeler sırayla uygulanacak; kurucu kararı gerektirenler B bölümünde. → [[obsidian]]
- [[20261230-183803-is-akisi-dilim-5-ffcf|30.12.2026 · is-akisi-dilim-5]]: panel verisiyle D1 engelleme (kurucu paneli), F1–F4. → [[ci-cd]]
- [[20261230-182817-is-akisi-dilim-4-49b4|30.12.2026 · is-akisi-dilim-4]]: B2 bot-PR composite, B3 ci-cd.yml bölme, D1 engelleme yayma, F1 geçici hata yeniden deneme. → [[ci-cd]]
- [[20261230-182114-is-akisi-dilim-3-ab54|30.12.2026 · is-akisi-dilim-3]]: B2 bot-PR composite, B3 ci-cd bölme, D1 engelleme yayma, E1/E3, F. → [[ci-cd]]
- [[20261230-180544-is-akisi-dilim-2-6d5a|30.12.2026 · is-akisi-dilim-2]]: B2 bot-PR composite, A1 release-finalize olaya çevirme, A2, B3, D1–D5. → [[ci-cd]]
- [[20261230-175620-is-akisi-dilim-1-d929|30.12.2026 · is-akisi-dilim-1]]: composite kur-node (B1), release-finalize olaya çevirme (A1), B2/B3, D1–D5. → [[ci-cd]]
- [[20261229-133219-ci-hizlandirma-mac-bol-cee4|29.12.2026 · ci-hizlandirma-mac-bol]]: ilk betada latest-mac.yml'in 4 dosyayı listelediğini doğrula; sorunda eski tek macOS girdisine dön. → [[ci-cd]]
- [[20261229-132604-ci-hizlandirma-dengeleme-5a9a|29.12.2026 · ci-hizlandirma-dengeleme]]: macOS mimari bölme (latest-mac.yml birleştirme) ve Release adımı süresi. → [[ci-cd]]
- [[20261229-130325-ci-hizlandirma-3b-94ec|29.12.2026 · ci-hizlandirma-3b]]: ilk gerçek PR süresini ölç; sürüm koşusunda (10) vite build'i tek sefer yap. → [[ci-cd]]
- [[20261229-124458-ci-hizlandirma-1-e6b5|29.12.2026 · ci-hizlandirma-1]]: her adımdan sonra süreyi başlangıçla karşılaştır. → [[ci-cd]]
- [[20261229-101213-editor-paketi-kucuk-c252|29.12.2026 · editor-paketi-kucuk]]: Monaco yükseltmesinde language/ geri gelirse aynı sunucu-isteği denemesiyle doğrula. → [[performance]]
- [[20261229-095327-bellek-sizinti-denetimi-de48|29.12.2026 · bellek-sizinti-denetimi]]: bellek senaryosuna dosya açma/terminal/AI paneli döngüsü eklenebilir. → [[performance]]
- [[20261229-093958-kod-imzalama-arastirma-c2d5|29.12.2026 · kod-imzalama-arastirma]]: kurucu kararı: SignPath Foundation başvurusu (MFA'lı hesap) ya da ücretli sertifika; onaydan sonra ci-cd.yml imza adımı ve blockmap sırası. → [[ci-cd]]
- [[20261229-071720-render-gerileme-886b|29.12.2026 · render-gerileme]]: perf:render CI'da continue-on-error, aşım sessiz geçiyor; ileride bilgilendirme olarak PR yorumu ya da zorunlu yapılabilir. → [[performance]]
- [[20261229-060939-kurulum-suresi-ayrinti-0bff|29.12.2026 · kurulum-suresi-ayrinti]]: kullanıcı makinesinde installerMs ölçülecek. → [[updates]]
- [[20261228-192926-kurulum-suresi-olcum-fd48|28.12.2026 · kurulum-suresi-olcum]]: kullanıcı makinesinde yeni installMs (önceki 32,5 sn) ölçülecek. → [[updates]]
- [[20261228-174205-beta-betik-duzeltme-a80e|28.12.2026 · beta-betik-duzeltme]]: betik tam akışıyla henüz bir kez uçtan uca bitmedi. → [[versioning]]
- [[20261228-172407-surumler-kanala-gore-fc51|28.12.2026 · surumler-kanala-gore]]: gerçek makinede denenmedi. → [[updates]]
- [[20261228-161526-kurulum-boyutu-51a8|28.12.2026 · kurulum-boyutu]]: yeni installMs gerçek makinede ölçülecek (önceki 24,6 sn); ilk güncellemede fark indirme normalden büyük olabilir (dosya düzeni değişti). SBOM yalnız ana süreç paketlerini listeler. → [[updates]]
- [[20261228-152128-beta-yalniz-beta-c15f|28.12.2026 · beta-yalniz-beta]]: ayarlardaki kanal açıklama metni (8 dil) bu davranışı henüz anlatmıyor; gerçek betada denenmedi. → [[updates]]
- [[20261228-141530-yenilikler-otomatik-0d3a|28.12.2026 · yenilikler-otomatik]]: beta.4 ile gerçek beta güncellemesinde (UpdateScreen arka plan indirmesi + pencere) kullanıcıda doğrulanacak. → [[updates]]
- [[20261228-140225-beta3-bulgulari-debc|28.12.2026 · beta3-bulgulari]]: beta.3'te Yenilikler rozeti/penceresi kullanıcıda görülmedi; rozetin çıkıp çıkmadığı ve pencerenin kendiliğinden açılması isteği kurucudan netleşecek. → [[updates]]
- [[20261228-105350-beta2-bulgulari-0c60|28.12.2026 · beta2-bulgulari]]: düzeltme yeni bir betayla (beta.3) kullanıcıda doğrulanacak; indirme hızı gerçek ağda ölçülmedi. → [[updates]]
- [[20261228-102004-guncelleme-gercek-deneme-2cb4|28.12.2026 · guncelleme-gercek-deneme]]: paketli uygulamayla gerçek NSIS kurulumu ve kurulum aralığı penceresinin gerçek kurulumda davranışı kullanıcının beta güncellemesiyle denenecek; Linux/macOS elle denenmedi. → [[updates]]
- [[20261228-085722-guncelleme-ekrani-622d|28.12.2026 · guncelleme-ekrani]]: editör kapanıp yeniden açılana kadarki kurulum aralığı hâlâ pencere göstermiyor (ayrı yardımcı pencere kararı bekliyor); ekran görsel olarak gerçek güncellemede denenmedi. → [[updates]]

## Çalışma alanı
- **Ayrıntı notları:** [[agent-board-alt-gorev-devri-g27]] · [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-kontrol-noktalari]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[ajan-eval-kosucusu]] · [[anlamsal-kod-dizini]] · [[arama-tarifleri]] · [[ci-cd-electron-chromium-ve-node-js-hep-guncel-]] · [[ci-cd-gecmis]] · [[ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a]] · [[ci-cd-kurucu-adimlari]] · [[ci-cd-otomasyon-2026-11]] · [[ci-cd-otonom-akis-ozeti-25-11-2026]] · [[ci-cd-pr-ozeti-16-12-2026-anahtarsiz]] · [[ci-cd-surum-hizlandirma-04-12-2026]] · [[ci-cd-yol-haritasi-kayit]] · [[ci-cd-yol-haritasi]] · [[ci-hizlandirma-29-12]] · [[coklu-klasor]] · [[cpu-profil]] · [[data-viewers-besinci-tur-24-12-2026-akisli-json-gorse]] · [[editor-nav-4-tur]] · [[editor-tools-diskle-karsilastir-23-12-2026-ikinci-tur]] · [[editor-tools-dorduncu-tur-24-12-2026]] · [[editor-tools-gezinti-izi-menusu-24-12-2026]] · [[editor-tools-sekme-gruplari-kaydedilmedi-ve-girinti-g]] · [[eklenti-ajan-araclari]] · [[eklenti-api-tasarimi-ikinci-tur]] · [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]] · [[eklenti-imza-uygulama]] · [[elle-test-rehberi]] · [[env-maske]] · [[explorer-gecmis]] · [[explorer-ozellikler]] · [[extensions-calisirken-kod-degisimi-algisi-23-12-202]] · [[extensions-dosya-izleme-saglik-olcumu-ve-islem-yali]] · [[extensions-eklenti-sablon-turleri-24-12-2026]] · [[extensions-yerel-eklenti-calisma-ortami-23-12-2026-]] · [[git-cakisma-cozucu]] · [[git-calisma-agaci-pr-rebase]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-arama-stash-bisect]] · [[git-gecmis-dallar]] · [[git-yerel-sahneleme-gecmis]] · [[gorev-gecmisi]] · [[ilk-gun-denemesi]] · [[is-yuku-6-tur]] · [[is-yuku-7-tur-devam]] · [[is-yuku-7-tur-sohbet-git-olcum]] · [[is-yuku-7-tur]] · [[kasa-skor-serisi]] · [[kod-imzalama-arastirma]] · [[kod-inceleme]] · [[kvkk-veri-envanteri-taslak]] · [[mcp-baglayicilar]] · [[mcp-gecmis]] · [[mcp-protokol]] · [[motion-gecmis]] · [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[obsidian-gecmis]] · [[obsidian-gorunum-ve-dogrulama]] · [[obsidian-guncel-akis-degisiklikten-kasaya-27-12-2]] · [[obsidian-kasa-ve-beyin-iyilestirme-akisi-30-12-20]] · [[performance-29-12]] · [[performance-30-12]] · [[performance-acilis-gecmisi-require-kaynak-izleme-ve-]] · [[performance-gecmis]] · [[performance-guvenlik-acik]] · [[performance-i18n-dil-parcalama-23-12-2026-olcum]] · [[performance-ilk-render]] · [[performance-masaustu-terminal-bellek-denemesi-ve-pty]] · [[performance-olcum]] · [[performance-olcumler]] · [[performance-performans-turu-30-12-2026]] · [[qa-automation-e2e-e2e-only-support-sorun-bildir-ve-yen]] · [[qa-automation-e2e-e2e-only-viewers-24-12-2026]] · [[qa-automation-e2e-live-notu-27-12-2026]] · [[qa-automation-erisilebilirlik-denetimi-axe-core-30-12-]] · [[qa-automation-erisilebilirlik-denetimi-npm-run-a11y-au]] · [[qa-e2e-senaryolari]] · [[remote-ssh-ozellikler]] · [[remote-ssh-turlar]] · [[search-akilli-ai-gecmis]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[security-eklenti-mcp-turlar]] · [[security-ipc-kanallari]] · [[sembol-arama]] · [[settings-bicimlendirme]] · [[settings-tema]] · [[sonraki-duzenleme]] · [[surum-geri-alma]] · [[terminal-bolme-cikti-konum]] · [[terminal-kabuk-entegrasyonu]] · [[terminal-sekmeler-ve-gecmis]] · [[terminal-turlar]] · [[testing-gecmis]] · [[ui-agent-window]] · [[ui-bars]] · [[ui-design-cerceve-ust-cubuk-etkinlik-seridi-yan-pa]] · [[ui-design-gecmis]] · [[ui-design-katman-sirasi-z-index-ve-ayarlar-pencere]] · [[ui-git-panel]] · [[ui-onay-roving-kontrast]] · [[ui-responsive]] · [[updates-bulgular]] · [[updates-cokme-gunlugunden-sorun-bildirme-30-12-2]] · [[updates-gecmis]] · [[updates-kurulum-araligi-penceresi-28-12-2026]] · [[updates-sorun-bildir-ve-sessiz-yenilikler-rozeti]] · [[updates-surum-secici-belirli-surume-gec-eski-sur]] · [[updates-tam-pencere-guncelleme-ekrani-28-12-2026]] · [[updates-yenilikler-karsilamasi-06-12-2026]] · [[versioning-beta-kanali-23-12-2026]] · [[versioning-beta-kanali-gercek-istemcide-ayar-okunmu]] · [[versioning-bulut-etiket]] · [[versioning-otomatik-yayin-onay-sorulmaz-28-12-2026]] · [[yapisal-arama]]
- **Karar arşivi:** [[karar-2026-12]] · [[karar-2026-11]]
- **Şablonlar:** [[README-sablonlar]] · [[sablon-aksiyon]] · [[sablon-ayrinti]] · [[sablon-devir-notu]] · [[sablon-karar]] · [[sablon-surum-parcasi]]
- **Kataloglar (koddan üretilir, `npm run katalog`):** [[ACIK-ISLER]] · [[AKSIYON-KARTLARI]] · [[ANALITIK]] · [[AYARLAR]] · [[BETIKLER]] · [[GUVENLIK-ESLEME]] · [[I18N-KAPSAMA]] · [[IPC-REFERANS]] · [[LISANS]] · [[MD-HARITASI]] · [[ORTAM]] · [[TESTLER]] · [[WIKI-ESLERI]] · [[WORKFLOWS]]
- **Gelen kutusu:** [[Gelen-kutusu]]
- **Pano:** [[PANO]] (tüm Bases tabloları tek notta gömülü ve canlı; tuvaller; ajan okuma sırası)
- **Tablolar (Bases):** `docs/brain/bases/` (çok görünümlü [[Kasa.base|Kasa]] + aksiyonlar, test kapsamı, bakım, ayrıntılar, karar arşivi, devir notları, sürüm notu parçaları)
- **Tuval:** `docs/brain/MAP.canvas` (katmanlar ve akış, tek bakışta)
- **Kod tuvali:** `docs/brain/KOD.canvas` (arayüz → köprü → ana süreç modülleri; her alanı izleyen aksiyonlar, `watches` ön yazısından üretilir)
- **AKIS tuvali:** `docs/brain/AKIS.canvas` (bir turun yaşam döngüsü: istem → çalışma → belgeleme → gönderim)
- **SURUM tuvali:** `docs/brain/SURUM.canvas` (son sürümler ve yayın hattı (changelog parçasından GitHub Release'e))
- **GUVEN tuvali:** `docs/brain/GUVEN.canvas` (güvenlik kapıları ve dışarıya veri giden yollar)
- **TEST tuvali:** `docs/brain/TEST.canvas` (aksiyon ↔ onu koruyan testler (ön yazıdaki enforcedBy'dan sayılır; hiçbir aksiyonda anılmayan test görünür))
- **RAPOR tuvali:** `docs/brain/RAPOR.canvas` (rapor üreten araçlar: tetikleyici → üretici → çıktı → sahibi aksiyon)
- **IPC tuvali:** `docs/brain/IPC.canvas` (preload köprüsü → ana süreç konularındaki IPC kanalları ve onları izleyen aksiyonlar (koddan sayılır))
- **ISAKISI tuvali:** `docs/brain/ISAKISI.canvas` (GitHub Actions iş akışları: her push/PR, zamanlı, olay zinciri (gizli anahtarın yalnız adı; koddan sayılır))
- **BOT tuvali:** `docs/brain/BOT.canvas` (bot PR hattı: kendi PR açan iş akışları, belirteç türü ve zorunlu kontroller)
- **KARAR tuvali:** `docs/brain/KARAR.canvas` (karar zaman çizelgesi: ay başına karar sayısı ve en yeni başlıklar)
- **VERI tuvali:** `docs/brain/VERI.canvas` (dış istek konakları türüne göre (taslak; hukuki onay değildir, KVKK tablosu security-kvkk notunda))

## Grafik görünümleri
Grafik görünümünde süzgeç kutusuna yapıştır (renkler türe göre kalır):
- Yalnız beyin (aksiyon, ayrıntı, karar): `path:docs/brain`
- Aksiyonlar ve ayrıntıları: `[type:aksiyon] OR [type:ayrinti] OR [type:harita]`
- Kullanıcı belgeleri: `path:docs/wiki`
- Sürüm notları hariç (sade grafik): `-path:release-notes -path:changelog.d -path:docs/brain/decisions`
- Devir notları ve aksiyonlar: `path:durum.d OR [type:aksiyon]`
- Rehberler (mimari, sözlük): `[type:rehber] OR file:BRAIN OR file:MAP`
- Aksiyon ağı (yalnız aksiyonlar, komşu bağlarıyla): `[type:aksiyon]`
- Sürüm hattı: `path:release-notes OR file:VERSIONS OR file:SURUM-HARITASI`
- Karar günlüğü: `[type:karar] OR file:DECISIONS`
- Altyapı: sunucu, beceri, şablonlar: `path:server OR path:.claude OR path:.github OR [type:aksiyon]`
- Kalite ve test (aksiyonlar + qa): `path:docs/brain/qa OR path:docs/brain/actions/testing OR path:docs/brain/actions/qa-automation OR path:docs/brain/actions/qa-agile`
- Raporlar (üreticiler ve sahibi aksiyonlar): `file:RAPORLAR OR file:PANO OR file:monitoring OR file:autopilot OR file:audit OR file:analytics OR file:obsidian OR file:AUDIT`
- Şablonlar ve gelen kutusu: `path:docs/brain/sablonlar OR path:docs/brain/notlar OR file:MAP`
- Sağlık ve denetim: `file:AUDIT OR file:STATE OR file:BACKLOG OR file:monitoring OR file:audit OR file:RAPORLAR`
- Güvenlik ve gizlilik: `[type:aksiyon] path:docs/brain/actions/security OR file:SECURITY OR file:PRIVACY`
- CI ve iş akışı: `file:ci-cd OR file:workflow OR file:autopilot OR file:monitoring OR path:.github`
- Test ve kapsam: `file:testing OR file:qa OR file:TEST OR path:docs/brain/qa`
- Hub'sız sade grafik (dizin notları gizli): `-file:STATE -file:SURUM-HARITASI -file:VERSIONS -file:KOD-HARITASI -file:LOG`
- Açık işler ve bulgular: `path:durum.d OR file:BACKLOG OR file:AUDIT`
- Sürüm ve yayın: `file:versioning OR file:updates OR file:VERSIONS OR file:SURUM-HARITASI OR path:release-notes`
- Karar arşivi, 2026-12: `file:karar-2026-12`
- Karar arşivi, 2026-11: `file:karar-2026-11`

## Göreve göre odak
Hangi iş için hangi süzgeç, tuval ve tablo (süzgeç adları yukarıdaki listeden):

| Görev | Grafik süzgeci | Tuval | Tablo |
|---|---|---|---|
| Sürüm çıkarma | Sürüm ve yayın | `SURUM.canvas` | `Surum-parcalari.base` |
| Yeni özellik | Aksiyonlar ve ayrıntıları | `KOD.canvas` | `Aksiyonlar.base` |
| Hata ayıklama | Kalite ve test (aksiyonlar + qa) | `TEST.canvas` | `Test-kapsami.base` |
| Güvenlik incelemesi | Güvenlik ve gizlilik | `GUVEN.canvas` | `Bakim.base` |
| CI ve iş akışı | CI ve iş akışı | `AKIS.canvas` | `Bakim.base` |
| Kasa bakımı | Sağlık ve denetim | `RAPOR.canvas` | `Bayat-notlar.base` |

Yetim notlar için grafik ayarında "Yetim" açık kalır; bayat notlar için Bakım ve Bayat-notlar tablolarına bak.
