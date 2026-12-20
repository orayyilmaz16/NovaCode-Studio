---
tags: [harita]
type: harita
---
# Kasa haritası

> `scripts/vault.mjs` üretir (`npm run brain` / Stop hook); **elle düzenleme**. Her not bu haritadan en çok birkaç adımda erişilir; erişilemeyen yeni notlar en altta kendiliğinden listelenir. Kural: [[obsidian]].

## Beyin
- **Başla:** [[BRAIN]] · [[PROJECT]] · [[DECISIONS]] · [[BACKLOG]]
- **Üretilen:** [[STATE]] · [[LOG]] · [[docs/brain/AUDIT|AUDIT]] · [[VERSIONS]] · [[DOCKER]]
- **Anlamak için:** [[MIMARI]] · [[SOZLUK]]
- **Aksiyonlar:** 44 oyun kitabı, liste [[BRAIN]] içinde; kod → aksiyon: [[KOD-HARITASI]]; sürüm → aksiyon: [[SURUM-HARITASI]]
- **Kalite (QA):** [[CHARTERS]] · [[QA]] · [[SMOKE]] · [[SPRINTS]]

## Kök belgeler
- [README](../../README.md) · [[AGENT]] · [[CLAUDE]] · [[SECURITY]] · [[PRIVACY]] · [[CHANGELOG]]

## Kullanıcı belgeleri (wiki)
- **Türkçe:** [[Home]] · [[Kurulum]] · [[Yerel-Yapay-Zeka]] · [[Editor-ve-Gezgin]] · [[Terminal-ve-Calistirma]] · [[Git-ve-GitHub]] · [[Yapay-Zeka-Asistani]] · [[Kisayollar]] · [[Gizlilik-ve-Guvenlik]] · [[SSS]]
- **English:** [[Home-EN]] · [[Installation]] · [[Local-AI]] · [[Editor-and-Explorer]] · [[Terminal-and-Run]] · [[Git-and-GitHub]] · [[docs/wiki/AI-Assistant|AI-Assistant]] · [[Shortcuts]] · [[Privacy-and-Security]] · [[FAQ]]
- **Wiki çerçevesi:** [[_Sidebar]] · [[_Footer]]

## Sürüm ve devir
- **Sürümler:** [[VERSIONS]] · [[v1.30.2]] · [[v1.30.1]] · [[v1.30.0]] (tümü VERSIONS içinde, 96 sürüm)
- **Yayımlanmamış sürüm notları:** [[changelog.d/README|changelog.d]] · [[CHANGELOG]]
- **Devir notları:** [[durum.d/README|durum.d]] · [[AGENT]]

## Açık işler (devir notlarından)
- [[20261220-094515-obsidian-canli-tuvaller-cf84|20.12.2026 · obsidian-canli-tuvaller]]: analitik ENDPOINT alan adı bekliyor; eski-00/01 gerçek GitHub girişi. → [[obsidian]]
- [[20261220-092243-tuval-okunurluk-085d|20.12.2026 · tuval-okunurluk]]: Obsidian uygulamasında son görsel kontrol sende; analitik ENDPOINT alan adı bekliyor. → [[obsidian]]
- [[20261220-091303-kasa-kod-tuvali-9ad1|20.12.2026 · kasa-kod-tuvali]]: analitik ENDPOINT alan adı bekliyor; eski-00/01 gerçek GitHub girişi; Obsidian'da MAP.canvas/KOD.canvas gözle kontrolü. → [[obsidian]]
- [[20261219-031856-perf-olcum-tekrar-329f|19.12.2026 · perf-olcum-tekrar]]: analitik ENDPOINT alan adı bekliyor. → [[performance]]
- [[20261215-133258-app-bolme-ve-olcum-1651|15.12.2026 · app-bolme-ve-olcum]]: eski-00 ve eski-01 kullanıcı girdisi bekliyor (oturum geri yükleme akışı 16.12.2026'da session-restore.test.cjs ile sınandı). → [[docs/brain/actions/audit|audit]]
- [[20261214-103758-aciklar-temizlik-540b|14.12.2026 · aciklar-temizlik]]: eski-00 (gerçek GitHub belirteciyle uçtan uca deneme) ve eski-01 (hesap sorgusu) kullanıcı girdisi bekliyor. → [[testing]]
- [[20261213-112119-mcp-izin-giris-codeql-17bd|13.12.2026 · mcp-izin-giris-codeql]]: eski-00 (gerçek GitHub belirteci) ve eski-01 (hesap sorgusu) kullanıcı girdisi gerektirir (16.12.2026: Code scanning API'sinde main için açık uyarı 0, CodeQL kısmı kapandı). → [[mcp]] · [[security-kvkk]] · [[testing]]
- [[20261213-102120-kasa-hook-kod-haritasi-73ea|13.12.2026 · kasa-hook-kod-haritasi]]: analitik ENDPOINT için kurucu alan adı gerekli (14.12.2026: eski-02/03 zaten kapalıydı, eski-00/01 gerçek kullanıcı girdisi bekliyor, bayat değil). → [[obsidian]] · [[doc-sync]]
- [[20261212-100801-kasa-bolme-mcp-duzeltme-6baf|12.12.2026 · kasa-bolme-mcp-duzeltme]]: arka plan tam koşuda yük altında zamanlama hâlâ gözlenmeli; Obsidian'da gözle denenmedi. → [[mcp]] · [[testing]] · [[obsidian]]

## Çalışma alanı
- **Ayrıntı notları:** [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-chat]] · [[ai-completion]] · [[ai-saglayici-ve-secici]] · [[ci-cd-gecmis]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-dallar]] · [[mcp-baglayicilar]] · [[mcp-gecmis]] · [[mcp-protokol]] · [[motion-gecmis]] · [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[performance-olcumler]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[settings-bicimlendirme]] · [[settings-tema]] · [[terminal-sekmeler-ve-gecmis]] · [[testing-gecmis]] · [[ui-agent-window]] · [[ui-bars]] · [[ui-design-gecmis]] · [[ui-git-panel]] · [[ui-responsive]]
- **Karar arşivi:** [[karar-2026-12]] · [[karar-2026-11]]
- **Şablonlar:** [[README-sablonlar]] · [[sablon-aksiyon]] · [[sablon-ayrinti]] · [[sablon-karar]]
- **Gelen kutusu:** [[Gelen-kutusu]]
- **Tablolar (Bases):** `docs/brain/bases/` (aksiyonlar, test kapsamı, bakım, ayrıntılar, karar arşivi, devir notları, sürüm notu parçaları)
- **Tuval:** `docs/brain/MAP.canvas` (katmanlar ve akış, tek bakışta)
- **Kod tuvali:** `docs/brain/KOD.canvas` (arayüz → köprü → ana süreç modülleri; her alanı izleyen aksiyonlar, `watches` ön yazısından üretilir)
- **AKIS tuvali:** `docs/brain/AKIS.canvas` (bir turun yaşam döngüsü: istem → çalışma → belgeleme → gönderim)
- **SURUM tuvali:** `docs/brain/SURUM.canvas` (son sürümler ve yayın hattı (changelog parçasından GitHub Release'e))
- **GUVEN tuvali:** `docs/brain/GUVEN.canvas` (güvenlik kapıları ve dışarıya veri giden yollar)

## Grafik görünümleri
Grafik görünümünde süzgeç kutusuna yapıştır (renkler türe göre kalır):
- Yalnız beyin (aksiyon, ayrıntı, karar): `path:docs/brain`
- Aksiyonlar ve ayrıntıları: `[type:aksiyon] OR [type:ayrinti] OR [type:harita]`
- Kullanıcı belgeleri: `path:docs/wiki`
- Sürüm notları hariç (sade grafik): `-path:release-notes -path:changelog.d -path:docs/brain/decisions`
- Devir notları ve aksiyonlar: `path:durum.d OR [type:aksiyon]`
