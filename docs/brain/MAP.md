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
- [README](../../README.md) · [[AGENT]] · [[CLAUDE]] · [[SECURITY]] · [[PRIVACY]] · [[SUPPORT]] · [[CODE_OF_CONDUCT]] · [[CHANGELOG]] · [[ROADMAP]]

## Kullanıcı belgeleri (wiki)
- **Türkçe:** [[Home]] · [[Kurulum]] · [[Yerel-Yapay-Zeka]] · [[Editor-ve-Gezgin]] · [[Terminal-ve-Calistirma]] · [[Git-ve-GitHub]] · [[Yapay-Zeka-Asistani]] · [[Kisayollar]] · [[Gizlilik-ve-Guvenlik]] · [[SSS]]
- **English:** [[Home-EN]] · [[Installation]] · [[Local-AI]] · [[Editor-and-Explorer]] · [[Terminal-and-Run]] · [[Git-and-GitHub]] · [[docs/wiki/AI-Assistant|AI-Assistant]] · [[docs/wiki/Shortcuts|Shortcuts]] · [[Privacy-and-Security]] · [[FAQ]]
- **Wiki çerçevesi:** [[_Sidebar]] · [[_Footer]]

## Sürüm ve devir
- **Sürümler:** [[VERSIONS]] · [[v1.44.75]] · [[v1.44.74]] · [[v1.44.73]] (tümü VERSIONS içinde, 195 sürüm)
- **Yayımlanmamış sürüm notları:** [[changelog.d/README|changelog.d]] · [[CHANGELOG]]
- **Devir notları:** [[durum.d/README|durum.d]] · [[AGENT]]

## Açık işler (devir notlarından)
- [[20270102-102238-sunucu-kurulumu-ertelendi-057c|02.01.2027 · sunucu-kurulumu-ertelendi]]: ortak çalışma sunucusunun kurulumu kurucu tarafından ertelendi (ayarlarda sunucu adresi boş). Yapılacak: Avrupa bölgesinde küçük Linux VPS kirala (yaklaşık 3-6 € + KDV/ay, x86, IPv4 dahil), server/deploy/install.sh ça… → [[sync-deploy]]
- [[20270102-102238-or1-owner-atma-2c51|02.01.2027 · or1-owner-atma]]: OR1 owner rolü ve atma (messageAdmin), katılımcı listesinde rol rozeti (sunucu rolü awareness ile yayınlamalı). → [[collab-invite]]
- [[20270102-084130-or1-sunucu-1656|02.01.2027 · or1-sunucu]]: OR1 istemci davet ekranı + nova-inv gönderme + rol rozeti; owner rolü ve atma. → [[collab-invite]]
- [[20270101-183718-gt10-dosyalar-9558|01.01.2027 · gt10-dosyalar]]: PR satır yorumu/onay yazma kurucu kararı bekliyor. → [[git-github]]
- [[20270101-143307-p3-siralama-onerisi-6fe0|01.01.2027 · p3-siralama-onerisi]]: kurucu kararları OR1 (4 karar), B2, B5, B6, B9, C10. → [[docs/brain/actions/audit|audit]]
- [[20270101-110222-or1-tasarim-1ebb|01.01.2027 · or1-tasarim]]: OR1 için kurucu kararları (davet üretimi, varsayılan rol/süre, belirteç geçişi) bekleniyor, kod yazılmadı. → [[collab-invite]]
- [[20270101-063212-p1-turu-99b2|01.01.2027 · p1-turu]]: GV1 gizlilik panosu (ağ isteği ana bilgisayar günlüğü, kapsam sınırı açık yazılmalı); DL2b biçimlendirici seçimi; sıradaki P2 maddeleri. → [[docs/brain/actions/audit|audit]]
- [[20261231-214523-editorconfig-decd|31.12.2026 · editorconfig]]: ED3 indent/eol kapsamı. → [[editor-tools]]
- [[20261231-213523-closeflow-e2e-1bd5|31.12.2026 · closeflow-e2e]]: I11 ajan penceresi gezintisi (Ollama gerekir). → [[qa-automation]]
- [[20261231-201537-proje-dalga-2-6009|31.12.2026 · proje-dalga-2]]: B2 (kurucu 5 adım), C10 (karar), B9 (resmî tarama), B5, B6 (kurucu işleri). → [[versioning]]
- [[20261231-195103-proje-g4d-7a1e|31.12.2026 · proje-g4d]]: G4 okuma tarafı ve ~35 çağrı, AYARLAR bağlama; G1 sekme durumu; G2; G3 kalan. → [[security-kvkk]]
- [[20261231-181241-proje-g3b-857d|31.12.2026 · proje-g3b]]: G3 kalan kayıtlar (modül modül, mainWindow/workspaceRoot kapanışlarına bağlı). → [[monitoring]]
- [[20261231-165856-proje-dalga-6d-69b1|31.12.2026 · proje-dalga-6d]]: G1 kalan sekme durumu (openFiles/handleCloseTab) ve olay işleyicileri. → [[ui-design]]
- [[20261231-153152-proje-dalga-6-hazirlik-3508|31.12.2026 · proje-dalga-6-hazirlik]]: C15 fuse paketli denemesi, I11 ajan penceresi gezintisi. → [[security-kvkk]]
- [[20261231-145525-proje-e2-e4-80df|31.12.2026 · proje-e2-e4]]: kapsam alt süreç başlatıp ortamı temizleyen testleri görmüyor (sync-server %0 görünür). → [[docs/brain/actions/audit|audit]]
- [[20261231-143715-proje-dalga-5-40f3|31.12.2026 · proje-dalga-5]]: F2 açılış kapısı için ≥ 20 sürümlük veri birikmeli. → [[docs/brain/actions/audit|audit]]
- [[20261231-135828-proje-dalga-4-10ca|31.12.2026 · proje-dalga-4]]: D1, D7, J1, K1 kurucunun gerçek makine denemesini bekliyor (docs/brain/details/gercek-makine-deneme-plani.md); D7 geri alma tatbikatı beta çıkarmayı gerektirir. → [[updates]]
- [[20261231-103837-proje-dalga-3b-0174|31.12.2026 · proje-dalga-3b]]: ajan penceresi arayüz gezintisi (I11) yapılmadı. → [[security-kvkk]]
- [[20261231-100646-proje-dalga-3a-c126|31.12.2026 · proje-dalga-3a]]: ana pencerede eklenti simgeleri ve GitHub avatarı gerçek uygulamada gözle denenmedi; smoke:ui koşulmadı. → [[security-kvkk]]
- [[20261231-092043-proje-yol-haritasi-9535|31.12.2026 · proje-yol-haritasi]]: maddeler sırayla uygulanacak; kurucu kararı gerektirenler B bölümünde. → [[obsidian]]
- [[20261230-183803-is-akisi-dilim-5-ffcf|30.12.2026 · is-akisi-dilim-5]]: panel verisiyle D1 engelleme (kurucu paneli), F1–F4. → [[ci-cd]]
- [[20261230-182817-is-akisi-dilim-4-49b4|30.12.2026 · is-akisi-dilim-4]]: B2 bot-PR composite, B3 ci-cd.yml bölme, D1 engelleme yayma, F1 geçici hata yeniden deneme. → [[ci-cd]]
- [[20261230-182114-is-akisi-dilim-3-ab54|30.12.2026 · is-akisi-dilim-3]]: B2 bot-PR composite, B3 ci-cd bölme, D1 engelleme yayma, E1/E3, F. → [[ci-cd]]
- [[20261230-180544-is-akisi-dilim-2-6d5a|30.12.2026 · is-akisi-dilim-2]]: B2 bot-PR composite, A1 release-finalize olaya çevirme, A2, B3, D1–D5. → [[ci-cd]]
- [[20261230-175620-is-akisi-dilim-1-d929|30.12.2026 · is-akisi-dilim-1]]: composite kur-node (B1), release-finalize olaya çevirme (A1), B2/B3, D1–D5. → [[ci-cd]]

## Çalışma alanı
- **Ayrıntı notları:** [[agent-board-alt-gorev-devri-g27]] · [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-kontrol-noktalari]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[ajan-eval-kosucusu]] · [[anlamsal-kod-dizini]] · [[arama-tarifleri]] · [[ci-cd-electron-chromium-ve-node-js-hep-guncel-]] · [[ci-cd-gecmis]] · [[ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a]] · [[ci-cd-kurucu-adimlari]] · [[ci-cd-otomasyon-2026-11]] · [[ci-cd-otonom-akis-ozeti-25-11-2026]] · [[ci-cd-pr-ozeti-16-12-2026-anahtarsiz]] · [[ci-cd-surum-hizlandirma-04-12-2026]] · [[ci-cd-yol-haritasi-kayit]] · [[ci-cd-yol-haritasi]] · [[ci-hizlandirma-29-12]] · [[coklu-klasor]] · [[cpu-profil]] · [[data-viewers-besinci-tur-24-12-2026-akisli-json-gorse]] · [[editor-nav-4-tur]] · [[editor-tools-diskle-karsilastir-23-12-2026-ikinci-tur]] · [[editor-tools-dorduncu-tur-24-12-2026]] · [[editor-tools-gezinti-izi-menusu-24-12-2026]] · [[editor-tools-p3-turu-01-01-2027]] · [[editor-tools-sekme-gruplari-kaydedilmedi-ve-girinti-g]] · [[eklenti-ajan-araclari]] · [[eklenti-api-tasarimi-ikinci-tur]] · [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]] · [[eklenti-imza-uygulama]] · [[electron-guvenlik-denetimi]] · [[elle-test-rehberi]] · [[env-maske]] · [[explorer-gecmis]] · [[explorer-ozellikler]] · [[extensions-calisirken-kod-degisimi-algisi-23-12-202]] · [[extensions-dosya-izleme-saglik-olcumu-ve-islem-yali]] · [[extensions-eklenti-sablon-turleri-24-12-2026]] · [[extensions-yerel-eklenti-calisma-ortami-23-12-2026-]] · [[gercek-makine-deneme-plani]] · [[git-cakisma-cozucu]] · [[git-calisma-agaci-pr-rebase]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-arama-stash-bisect]] · [[git-gecmis-dallar]] · [[git-yerel-sahneleme-gecmis]] · [[github-app-oauth-degerlendirme]] · [[gorev-gecmisi]] · [[ilk-gun-denemesi]] · [[is-yuku-6-tur]] · [[is-yuku-7-tur-devam]] · [[is-yuku-7-tur-sohbet-git-olcum]] · [[is-yuku-7-tur]] · [[karar-kaydi-sablonu]] · [[kasa-skor-serisi]] · [[kod-imzalama-arastirma]] · [[kod-inceleme]] · [[kvkk-veri-envanteri-taslak]] · [[marka-taramasi]] · [[mcp-baglayicilar]] · [[mcp-gecmis]] · [[mcp-protokol]] · [[motion-gecmis]] · [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[obsidian-gecmis]] · [[obsidian-gorunum-ve-dogrulama]] · [[obsidian-guncel-akis-degisiklikten-kasaya-27-12-2]] · [[obsidian-kasa-ve-beyin-iyilestirme-akisi-30-12-20]] · [[ortak-oturum-guvenlik-tasarimi]] · [[performance-29-12]] · [[performance-30-12]] · [[performance-acilis-gecmisi-require-kaynak-izleme-ve-]] · [[performance-gecmis]] · [[performance-guvenlik-acik]] · [[performance-i18n-dil-parcalama-23-12-2026-olcum]] · [[performance-ilk-render]] · [[performance-masaustu-terminal-bellek-denemesi-ve-pty]] · [[performance-olcum]] · [[performance-olcumler]] · [[performance-performans-turu-30-12-2026]] · [[qa-automation-e2e-e2e-only-support-sorun-bildir-ve-yen]] · [[qa-automation-e2e-e2e-only-viewers-24-12-2026]] · [[qa-automation-e2e-live-notu-27-12-2026]] · [[qa-automation-erisilebilirlik-denetimi-axe-core-30-12-]] · [[qa-automation-erisilebilirlik-denetimi-npm-run-a11y-au]] · [[qa-e2e-senaryolari]] · [[remote-ssh-ozellikler]] · [[remote-ssh-turlar]] · [[search-akilli-ai-gecmis]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[security-eklenti-mcp-turlar]] · [[security-ipc-kanallari]] · [[sembol-arama]] · [[settings-bicimlendirme]] · [[settings-tema]] · [[sonraki-duzenleme]] · [[surum-geri-alma]] · [[terminal-bolme-cikti-konum]] · [[terminal-kabuk-entegrasyonu]] · [[terminal-sekmeler-ve-gecmis]] · [[terminal-turlar]] · [[testing-gecmis]] · [[ui-agent-window]] · [[ui-bars]] · [[ui-design-cerceve-ust-cubuk-etkinlik-seridi-yan-pa]] · [[ui-design-gecmis]] · [[ui-design-katman-sirasi-z-index-ve-ayarlar-pencere]] · [[ui-git-panel]] · [[ui-onay-roving-kontrast]] · [[ui-responsive]] · [[updates-bulgular]] · [[updates-cokme-gunlugunden-sorun-bildirme-30-12-2]] · [[updates-gecmis]] · [[updates-kurulum-araligi-penceresi-28-12-2026]] · [[updates-sorun-bildir-ve-sessiz-yenilikler-rozeti]] · [[updates-surum-secici-belirli-surume-gec-eski-sur]] · [[updates-tam-pencere-guncelleme-ekrani-28-12-2026]] · [[updates-yenilikler-karsilamasi-06-12-2026]] · [[versioning-beta-kanali-23-12-2026]] · [[versioning-beta-kanali-gercek-istemcide-ayar-okunmu]] · [[versioning-bulut-etiket]] · [[versioning-otomatik-yayin-onay-sorulmaz-28-12-2026]] · [[yapisal-arama]] · [[yeni-dil-ekleme-rehberi]]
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
