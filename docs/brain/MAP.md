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
- [README](../../README.md) · [[AGENT]] · [[CLAUDE]] · [[SECURITY]] · [[PRIVACY]] · [[CHANGELOG]]

## Kullanıcı belgeleri (wiki)
- **Türkçe:** [[Home]] · [[Kurulum]] · [[Yerel-Yapay-Zeka]] · [[Editor-ve-Gezgin]] · [[Terminal-ve-Calistirma]] · [[Git-ve-GitHub]] · [[Yapay-Zeka-Asistani]] · [[Kisayollar]] · [[Gizlilik-ve-Guvenlik]] · [[SSS]]
- **English:** [[Home-EN]] · [[Installation]] · [[Local-AI]] · [[Editor-and-Explorer]] · [[Terminal-and-Run]] · [[Git-and-GitHub]] · [[docs/wiki/AI-Assistant|AI-Assistant]] · [[docs/wiki/Shortcuts|Shortcuts]] · [[Privacy-and-Security]] · [[FAQ]]
- **Wiki çerçevesi:** [[_Sidebar]] · [[_Footer]]

## Sürüm ve devir
- **Sürümler:** [[VERSIONS]] · [[v1.44.17]] · [[v1.44.16]] · [[v1.44.15]] (tümü VERSIONS içinde, 137 sürüm)
- **Yayımlanmamış sürüm notları:** [[changelog.d/README|changelog.d]] · [[CHANGELOG]]
- **Devir notları:** [[durum.d/README|durum.d]] · [[AGENT]]

## Açık işler (devir notlarından)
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
- [[20261228-080927-surum-secici-2ad7|28.12.2026 · surum-secici]]: NSIS sessiz kurulumun eski sürüm üstüne yazması gerçek makinede denenmedi; denemek için yeni beta çıkar (onay ister). → [[updates]]
- [[20261228-073201-beta-istemcide-dogrulandi-b05f|28.12.2026 · beta-istemcide-dogrulandi]]: kararlı kanalın betayı görmediği denenmedi; beta/ssh-duzeltmeleri ve beta/guncelleme-denemesi dalları silinebilir (onay ister). → [[versioning]]
- [[20261228-053129-beta-kanali-ayar-hatasi-ca7e|28.12.2026 · beta-kanali-ayar-hatasi]]: 1.43.0 ve v1.43.1-beta.1 bu hatayı taşıyor; beta güncellemenin gerçek istemcide denenmesi için düzeltmeli kararlı 1.43.1'e geçip ardından yeni bir beta (beta.2) çıkarmak gerekir (onay ister). → [[versioning]]
- [[20261228-052029-beta-1-43-1-yayinda-70d9|28.12.2026 · beta-1-43-1-yayinda]]: Beta kanalından güncellemenin gerçek istemcide (Ayarlar → Güncelle) denenmesi; kararlı kanalın betayı görmediğinin doğrulanması; deneme bitince beta dalı silinir. → [[versioning]]
- [[20261227-192005-github-giris-denendi-fa6d|27.12.2026 · github-giris-denendi]]: beta/kararlı güncelleme kanalı gerçek istemcide denenmedi (beta ön sürümü onay ister). → [[git-github]]

## Çalışma alanı
- **Ayrıntı notları:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-kontrol-noktalari]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[ajan-eval-kosucusu]] · [[anlamsal-kod-dizini]] · [[arama-tarifleri]] · [[ci-cd-gecmis]] · [[ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a]] · [[ci-cd-kurucu-adimlari]] · [[ci-cd-otonom-akis-ozeti-25-11-2026]] · [[ci-cd-pr-ozeti-16-12-2026-anahtarsiz]] · [[ci-cd-yol-haritasi-kayit]] · [[ci-cd-yol-haritasi]] · [[ci-hizlandirma-29-12]] · [[coklu-klasor]] · [[cpu-profil]] · [[data-viewers-besinci-tur-24-12-2026-akisli-json-gorse]] · [[editor-nav-4-tur]] · [[editor-tools-dorduncu-tur-24-12-2026]] · [[editor-tools-gezinti-izi-menusu-24-12-2026]] · [[editor-tools-sekme-gruplari-kaydedilmedi-ve-girinti-g]] · [[eklenti-ajan-araclari]] · [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]] · [[eklenti-imza-uygulama]] · [[elle-test-rehberi]] · [[env-maske]] · [[explorer-gecmis]] · [[explorer-ozellikler]] · [[extensions-dosya-izleme-saglik-olcumu-ve-islem-yali]] · [[extensions-eklenti-sablon-turleri-24-12-2026]] · [[git-cakisma-cozucu]] · [[git-calisma-agaci-pr-rebase]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-arama-stash-bisect]] · [[git-gecmis-dallar]] · [[git-yerel-sahneleme-gecmis]] · [[gorev-gecmisi]] · [[is-yuku-6-tur]] · [[is-yuku-7-tur-sohbet-git-olcum]] · [[is-yuku-7-tur]] · [[kod-imzalama-arastirma]] · [[kod-inceleme]] · [[mcp-baglayicilar]] · [[mcp-gecmis]] · [[mcp-protokol]] · [[motion-gecmis]] · [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[obsidian-gecmis]] · [[obsidian-gorunum-ve-dogrulama]] · [[performance-29-12]] · [[performance-30-12]] · [[performance-gecmis]] · [[performance-guvenlik-acik]] · [[performance-ilk-render]] · [[performance-olcumler]] · [[qa-e2e-senaryolari]] · [[remote-ssh-ozellikler]] · [[remote-ssh-turlar]] · [[search-akilli-ai-gecmis]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[security-eklenti-mcp-turlar]] · [[security-ipc-kanallari]] · [[sembol-arama]] · [[settings-bicimlendirme]] · [[settings-tema]] · [[sonraki-duzenleme]] · [[surum-geri-alma]] · [[terminal-bolme-cikti-konum]] · [[terminal-kabuk-entegrasyonu]] · [[terminal-sekmeler-ve-gecmis]] · [[terminal-turlar]] · [[testing-gecmis]] · [[ui-agent-window]] · [[ui-bars]] · [[ui-design-cerceve-ust-cubuk-etkinlik-seridi-yan-pa]] · [[ui-design-gecmis]] · [[ui-design-katman-sirasi-z-index-ve-ayarlar-pencere]] · [[ui-git-panel]] · [[ui-onay-roving-kontrast]] · [[ui-responsive]] · [[updates-bulgular]] · [[updates-gecmis]] · [[updates-kurulum-araligi-penceresi-28-12-2026]] · [[updates-sorun-bildir-ve-sessiz-yenilikler-rozeti]] · [[versioning-beta-kanali-23-12-2026]] · [[versioning-beta-kanali-gercek-istemcide-ayar-okunmu]] · [[versioning-bulut-etiket]] · [[versioning-otomatik-yayin-onay-sorulmaz-28-12-2026]] · [[yapisal-arama]]
- **Karar arşivi:** [[karar-2026-12]] · [[karar-2026-11]]
- **Şablonlar:** [[README-sablonlar]] · [[sablon-aksiyon]] · [[sablon-ayrinti]] · [[sablon-devir-notu]] · [[sablon-karar]] · [[sablon-surum-parcasi]]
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
