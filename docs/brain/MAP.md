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
- **Aksiyonlar:** 46 oyun kitabı, liste [[BRAIN]] içinde; kod → aksiyon: [[KOD-HARITASI]]; sürüm → aksiyon: [[SURUM-HARITASI]]
- **Kalite (QA):** [[CHARTERS]] · [[QA]] · [[SMOKE]] · [[SPRINTS]]

## Kök belgeler
- [README](../../README.md) · [[AGENT]] · [[CLAUDE]] · [[SECURITY]] · [[PRIVACY]] · [[CHANGELOG]]

## Kullanıcı belgeleri (wiki)
- **Türkçe:** [[Home]] · [[Kurulum]] · [[Yerel-Yapay-Zeka]] · [[Editor-ve-Gezgin]] · [[Terminal-ve-Calistirma]] · [[Git-ve-GitHub]] · [[Yapay-Zeka-Asistani]] · [[Kisayollar]] · [[Gizlilik-ve-Guvenlik]] · [[SSS]]
- **English:** [[Home-EN]] · [[Installation]] · [[Local-AI]] · [[Editor-and-Explorer]] · [[Terminal-and-Run]] · [[Git-and-GitHub]] · [[docs/wiki/AI-Assistant|AI-Assistant]] · [[docs/wiki/Shortcuts|Shortcuts]] · [[Privacy-and-Security]] · [[FAQ]]
- **Wiki çerçevesi:** [[_Sidebar]] · [[_Footer]]

## Sürüm ve devir
- **Sürümler:** [[VERSIONS]] · [[v1.35.0]] · [[v1.34.0]] · [[v1.33.3]] (tümü VERSIONS içinde, 107 sürüm)
- **Yayımlanmamış sürüm notları:** [[changelog.d/README|changelog.d]] · [[CHANGELOG]]
- **Devir notları:** [[durum.d/README|durum.d]] · [[AGENT]]

## Açık işler (devir notlarından)
- [[20261223-175558-ai-ayar-onizleme-ekler-a0f7|23.12.2026 · ai-ayar-onizleme-ekler]]: gerçek Electron'da elle denenmedi (şablon penceresi, dosya seçici, editör-önizleme kaydırma akıcılığı); önizleme→editör ters kaydırma ve şablon klasör paylaşımı ayrı iş. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261223-164404-git-terminal-ekler-1efb|23.12.2026 · git-terminal-ekler]]: gerçek Electron'da elle denenmedi (menü odağı, xterm seçim/kaydırma, uzun dal adı düzeni); terminal bölme ve sarılmış satırda arama ayrı iş. → [[git-github]]
- [[20261223-164225-yardim-erisilebilirlik-65bf|23.12.2026 · yardim-erisilebilirlik]]: gerçek Electron'da Ctrl+F1 (Monaco odaktayken), NVDA/Narrator ve Windows Yüksek Karşıtlık elle denenmeli. → [[docs/brain/actions/shortcuts|shortcuts]]
- [[20261223-163958-editor-menuleri-ccd8|23.12.2026 · editor-menuleri]]: gerçek Electron'da sağ tık menüsü konumu, girinti çevirme ve palette komutları elle denenmedi. → [[editor-tools]]
- [[20261223-163954-gezinti-uc-ozellik-7b46|23.12.2026 · gezinti-uc-ozellik]]: kapsam Akıllı/AI ve SSH aramaya taşınmadı; Electron'da elle denenmedi. → [[search-palette]]
- [[20261223-163127-eklenti-calisma-ortami-fac3|23.12.2026 · eklenti-calisma-ortami]]: sert bellek sınırı yok (yalnız zaman aşımı + ayrı işlem); çalışırken kod değişikliği canlı algılanmıyor; Open VSX VSIX'leri bu yola bağlı değil, imza altyapısı yok. → [[extensions]]
- [[20261223-161749-beta-yml-kopya-2791|23.12.2026 · beta-yml-kopya]]: beta güncellemesinin gerçek istemcide (kararlı 1.35.0 → Ayarlar'dan beta kanalı) alınması denenmedi. → [[updates]]
- [[20261223-150949-eklenti-sandbox-d5ae|23.12.2026 · eklenti-sandbox]]: nova-ext: protokolü + sandbox iframe + Worker uygulaması gerçek Electron'da doğrulanmalı (fetch/import/parent/top/while(true) denemeleri), ayar extSandbox varsayılan kapalı, 8 dil onay metinleri ve frame-src için dar … → [[extensions]]
- [[20261223-150835-beta-kanali-279f|23.12.2026 · beta-kanali]]: ilk beta yayını (beta/ dalı, dry_run=false) kurucu onayı bekliyor; softprops make_latest girdisi ilk gerçek beta Release'te doğrulanmalı. → [[versioning]]
- [[20261223-145608-olcum-notlari-8a1b|23.12.2026 · olcum-notlari]]: dil başına i18n parçalama (≈95 kB gzip kazanç, 1500+ anahtar yeniden biçimleme gerekir) yapılmadı. → [[performance]]
- [[20261223-144929-gezgin-gorev-menusu-1062|23.12.2026 · gezgin-gorev-menusu]]: kod çalıştıran eklenti API'si için sandbox tasarımı. → [[search-palette]]
- [[20261223-111651-kanal-ve-katilimci-f4fb|23.12.2026 · kanal-ve-katilimci]]: beta ön sürüm yayın akışı (release.mjs/ci-cd) kurucu kararı bekliyor; bu yüzden beta bugün etkisiz. → [[updates]]
- [[20261222-155926-panel-eylemleri-kancasi-2820|22.12.2026 · panel-eylemleri-kancasi]]: kalan panel bayrakları ve dosya işlemleri (app-panel-boyutlari-prepush). → [[performance]]
- [[20261221-084149-app-panel-boyutlari-prepush-3ca9|21.12.2026 · app-panel-boyutlari-prepush]]: App.tsx bölmesi sürüyor (açık/kapalı panel bayrakları, dosya işlemleri). → [[performance]]
- [[20261221-080405-hata-dongusu-son-acilanlar-4c65|21.12.2026 · hata-dongusu-son-acilanlar]]: analitik ENDPOINT alan adı bekliyor; eski-00/01 gerçek GitHub girişi. → [[search-palette]]
- [[20261215-133258-app-bolme-ve-olcum-1651|15.12.2026 · app-bolme-ve-olcum]]: eski-00 ve eski-01 kullanıcı girdisi bekliyor (oturum geri yükleme akışı 16.12.2026'da session-restore.test.cjs ile sınandı). → [[docs/brain/actions/audit|audit]]
- [[20261214-103758-aciklar-temizlik-540b|14.12.2026 · aciklar-temizlik]]: eski-00 (gerçek GitHub belirteciyle uçtan uca deneme) ve eski-01 (hesap sorgusu) kullanıcı girdisi bekliyor. → [[testing]]
- [[20261213-112119-mcp-izin-giris-codeql-17bd|13.12.2026 · mcp-izin-giris-codeql]]: eski-00 (gerçek GitHub belirteci) ve eski-01 (hesap sorgusu) kullanıcı girdisi gerektirir (16.12.2026: Code scanning API'sinde main için açık uyarı 0, CodeQL kısmı kapandı). → [[mcp]] · [[security-kvkk]] · [[testing]]
- [[20261213-102120-kasa-hook-kod-haritasi-73ea|13.12.2026 · kasa-hook-kod-haritasi]]: analitik ENDPOINT için kurucu alan adı gerekli (14.12.2026: eski-02/03 zaten kapalıydı, eski-00/01 gerçek kullanıcı girdisi bekliyor, bayat değil). → [[obsidian]] · [[doc-sync]]
- [[20261212-100801-kasa-bolme-mcp-duzeltme-6baf|12.12.2026 · kasa-bolme-mcp-duzeltme]]: arka plan tam koşuda yük altında zamanlama hâlâ gözlenmeli; Obsidian'da gözle denenmedi. → [[mcp]] · [[testing]] · [[obsidian]]

## Çalışma alanı
- **Ayrıntı notları:** [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-saglayici-ve-secici]] · [[ci-cd-gecmis]] · [[eklenti-api-tasarimi]] · [[elle-test-rehberi]] · [[explorer-gecmis]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-dallar]] · [[mcp-baglayicilar]] · [[mcp-gecmis]] · [[mcp-protokol]] · [[motion-gecmis]] · [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[obsidian-gecmis]] · [[obsidian-gorunum-ve-dogrulama]] · [[performance-gecmis]] · [[performance-olcumler]] · [[remote-ssh-ozellikler]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[security-ipc-kanallari]] · [[settings-bicimlendirme]] · [[settings-tema]] · [[terminal-sekmeler-ve-gecmis]] · [[testing-gecmis]] · [[ui-agent-window]] · [[ui-bars]] · [[ui-design-gecmis]] · [[ui-git-panel]] · [[ui-responsive]] · [[updates-gecmis]]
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
