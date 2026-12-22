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
- **Aksiyonlar:** 44 oyun kitabı, liste [[BRAIN]] içinde; kod → aksiyon: [[KOD-HARITASI]]; sürüm → aksiyon: [[SURUM-HARITASI]]
- **Kalite (QA):** [[CHARTERS]] · [[QA]] · [[SMOKE]] · [[SPRINTS]]

## Kök belgeler
- [README](../../README.md) · [[AGENT]] · [[CLAUDE]] · [[SECURITY]] · [[PRIVACY]] · [[CHANGELOG]]

## Kullanıcı belgeleri (wiki)
- **Türkçe:** [[Home]] · [[Kurulum]] · [[Yerel-Yapay-Zeka]] · [[Editor-ve-Gezgin]] · [[Terminal-ve-Calistirma]] · [[Git-ve-GitHub]] · [[Yapay-Zeka-Asistani]] · [[Kisayollar]] · [[Gizlilik-ve-Guvenlik]] · [[SSS]]
- **English:** [[Home-EN]] · [[Installation]] · [[Local-AI]] · [[Editor-and-Explorer]] · [[Terminal-and-Run]] · [[Git-and-GitHub]] · [[docs/wiki/AI-Assistant|AI-Assistant]] · [[Shortcuts]] · [[Privacy-and-Security]] · [[FAQ]]
- **Wiki çerçevesi:** [[_Sidebar]] · [[_Footer]]

## Sürüm ve devir
- **Sürümler:** [[VERSIONS]] · [[v1.33.3]] · [[v1.33.2]] · [[v1.33.1]] (tümü VERSIONS içinde, 105 sürüm)
- **Yayımlanmamış sürüm notları:** [[changelog.d/README|changelog.d]] · [[CHANGELOG]]
- **Devir notları:** [[durum.d/README|durum.d]] · [[AGENT]]

## Açık işler (devir notlarından)
- [[20261222-095558-app-bolme-kabuk-dinleyicileri-9bb9|22.12.2026 · app-bolme-kabuk-dinleyicileri]]: build, smoke:ui ve e2e:live sonucu yazılacak; kalan gövde (~2470 satır) duruma sıkı bağlı. → [[ui-design]]
- [[20261222-083430-pano-olcum-siniri-5cdd|22.12.2026 · pano-olcum-siniri]]: tüm gömmeleri güvenilir ölçecek yöntem (örn. Base'i PANO'dan ayrı açıp aynı gömme kabuğunu sınamak). → [[obsidian]]
- [[20261221-172715-release-provenans-6a84|21.12.2026 · release-provenans]]: ilk gerçek imza sonraki sürümde gh attestation verify ile doğrulanmalı (iş akışı yerelde sınanamaz). → [[docs/brain/actions/audit|audit]]
- [[20261221-161807-sbom-release-f0b2|21.12.2026 · sbom-release]]: (imzalama/provenans 21.12.2026'da eklendi, #560.) (v1.33.0 Release'inde sbom.cdx.json ekli, 110 bileşen: doğrulandı.) → [[docs/brain/actions/audit|audit]]
- [[20261221-084149-app-panel-boyutlari-prepush-3ca9|21.12.2026 · app-panel-boyutlari-prepush]]: App.tsx bölmesi sürüyor (açık/kapalı panel bayrakları, dosya işlemleri). → [[performance]]
- [[20261221-080405-hata-dongusu-son-acilanlar-4c65|21.12.2026 · hata-dongusu-son-acilanlar]]: analitik ENDPOINT alan adı bekliyor; eski-00/01 gerçek GitHub girişi. → [[search-palette]]
- [[20261215-133258-app-bolme-ve-olcum-1651|15.12.2026 · app-bolme-ve-olcum]]: eski-00 ve eski-01 kullanıcı girdisi bekliyor (oturum geri yükleme akışı 16.12.2026'da session-restore.test.cjs ile sınandı). → [[docs/brain/actions/audit|audit]]
- [[20261214-103758-aciklar-temizlik-540b|14.12.2026 · aciklar-temizlik]]: eski-00 (gerçek GitHub belirteciyle uçtan uca deneme) ve eski-01 (hesap sorgusu) kullanıcı girdisi bekliyor. → [[testing]]
- [[20261213-112119-mcp-izin-giris-codeql-17bd|13.12.2026 · mcp-izin-giris-codeql]]: eski-00 (gerçek GitHub belirteci) ve eski-01 (hesap sorgusu) kullanıcı girdisi gerektirir (16.12.2026: Code scanning API'sinde main için açık uyarı 0, CodeQL kısmı kapandı). → [[mcp]] · [[security-kvkk]] · [[testing]]
- [[20261213-102120-kasa-hook-kod-haritasi-73ea|13.12.2026 · kasa-hook-kod-haritasi]]: analitik ENDPOINT için kurucu alan adı gerekli (14.12.2026: eski-02/03 zaten kapalıydı, eski-00/01 gerçek kullanıcı girdisi bekliyor, bayat değil). → [[obsidian]] · [[doc-sync]]
- [[20261212-100801-kasa-bolme-mcp-duzeltme-6baf|12.12.2026 · kasa-bolme-mcp-duzeltme]]: arka plan tam koşuda yük altında zamanlama hâlâ gözlenmeli; Obsidian'da gözle denenmedi. → [[mcp]] · [[testing]] · [[obsidian]]

## Çalışma alanı
- **Ayrıntı notları:** [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-chat]] · [[ai-completion]] · [[ai-karar-tek-saglayici]] · [[ai-saglayici-ve-secici]] · [[ci-cd-gecmis]] · [[elle-test-rehberi]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-dallar]] · [[mcp-baglayicilar]] · [[mcp-gecmis]] · [[mcp-protokol]] · [[motion-gecmis]] · [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[obsidian-gecmis]] · [[performance-olcumler]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[settings-bicimlendirme]] · [[settings-tema]] · [[terminal-sekmeler-ve-gecmis]] · [[testing-gecmis]] · [[ui-agent-window]] · [[ui-bars]] · [[ui-design-gecmis]] · [[ui-git-panel]] · [[ui-responsive]] · [[updates-gecmis]]
- **Karar arşivi:** [[karar-2026-12]] · [[karar-2026-11]]
- **Şablonlar:** [[README-sablonlar]] · [[sablon-aksiyon]] · [[sablon-ayrinti]] · [[sablon-karar]]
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
- Güvenlik ve gizlilik: `[type:aksiyon] path:docs/brain/actions/security OR file:SECURITY OR file:PRIVACY`
