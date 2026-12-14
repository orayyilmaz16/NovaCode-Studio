---
tags: [harita]
type: harita
---
# Kasa haritası

> `scripts/vault.mjs` üretir (`npm run brain` / Stop hook); **elle düzenleme**. Her not bu haritadan en çok birkaç adımda erişilir; erişilemeyen yeni notlar en altta kendiliğinden listelenir. Kural: [[obsidian]].

## Beyin
- **Başla:** [[BRAIN]] · [[PROJECT]] · [[DECISIONS]] · [[BACKLOG]]
- **Üretilen:** [[STATE]] · [[LOG]] · [[docs/brain/AUDIT|AUDIT]] · [[VERSIONS]] · [[DOCKER]]
- **Aksiyonlar:** 37 oyun kitabı, liste [[BRAIN]] içinde; kod → aksiyon: [[KOD-HARITASI]]; sürüm → aksiyon: [[SURUM-HARITASI]]
- **Kalite (QA):** [[CHARTERS]] · [[QA]] · [[SMOKE]] · [[SPRINTS]]

## Kök belgeler
- [README](../../README.md) · [[AGENT]] · [[CLAUDE]] · [[SECURITY]] · [[PRIVACY]] · [[CHANGELOG]]

## Kullanıcı belgeleri (wiki)
- **Türkçe:** [[Home]] · [[Kurulum]] · [[Yerel-Yapay-Zeka]] · [[Editor-ve-Gezgin]] · [[Terminal-ve-Calistirma]] · [[Git-ve-GitHub]] · [[Yapay-Zeka-Asistani]] · [[Kisayollar]] · [[Gizlilik-ve-Guvenlik]] · [[SSS]]
- **English:** [[Home-EN]] · [[Installation]] · [[Local-AI]] · [[Editor-and-Explorer]] · [[Terminal-and-Run]] · [[Git-and-GitHub]] · [[docs/wiki/AI-Assistant|AI-Assistant]] · [[Shortcuts]] · [[Privacy-and-Security]] · [[FAQ]]
- **Wiki çerçevesi:** [[_Sidebar]] · [[_Footer]]

## Sürüm ve devir
- **Sürümler:** [[VERSIONS]] · [[v1.26.2]] · [[v1.26.1]] · [[v1.26.0]] (tümü VERSIONS içinde, 86 sürüm)
- **Yayımlanmamış sürüm notları:** [[changelog.d/README|changelog.d]] · [[CHANGELOG]]
- **Devir notları:** [[durum.d/README|durum.d]] · [[AGENT]]

## Açık işler (devir notlarından)
- [[20261214-112846-mcp-bagli-hesap-6c5c|14.12.2026 · mcp-bagli-hesap]]: gerçek GitHub belirteciyle uçtan uca deneme (eski-00) kullanıcıda; gerçek GitHub MCP sunucusunda get_me çıktısı elle görülmedi, yalnız sahte sunucuyla test edildi. → [[mcp]]
- [[20261214-103758-aciklar-temizlik-540b|14.12.2026 · aciklar-temizlik]]: eski-00 (gerçek GitHub belirteciyle uçtan uca deneme) ve eski-01 (hesap sorgusu) kullanıcı girdisi bekliyor. → [[testing]]
- [[20261213-114159-kasa-bekci-4415|13.12.2026 · kasa-bekci]]: kasa-bekci.yml ilk koşuda (workflow_dispatch) issue açma/kapama akışı doğrulanacak; gizli bilgi taraması IP/e-posta/UUID uyarılarında yanlış alarm görülürse eşikler daraltılacak. → [[obsidian]] · [[security-kvkk]] · [[testing]]
- [[20261213-112602-codeql-yorum-tarayici-c5de|13.12.2026 · codeql-yorum-tarayici]]: düzeltme PR'ı birleşince CodeQL'in main'de uyarıyı kapattığı panelden görülecek. → [[obsidian]] · [[testing]]
- [[20261213-112119-mcp-izin-giris-codeql-17bd|13.12.2026 · mcp-izin-giris-codeql]]: CodeQL uyarılarının main'de kapandığı PR birleşince panelden görülecek; eski-00 (gerçek GitHub belirteci) ve eski-01 (hesap sorgusu) kullanıcı girdisi gerektirir. → [[mcp]] · [[security-kvkk]] · [[testing]]
- [[20261213-111647-codeql-baglanti-duzeltme-f96e|13.12.2026 · codeql-baglanti-duzeltme]]: düzeltme PR'ında CodeQL yeşili görülecek. → [[testing]] · [[ui-design]]
- [[20261213-102120-kasa-hook-kod-haritasi-73ea|13.12.2026 · kasa-hook-kod-haritasi]]: analitik ENDPOINT için kurucu alan adı gerekli (14.12.2026: eski-02/03 zaten kapalıydı, eski-00/01 gerçek kullanıcı girdisi bekliyor, bayat değil). → [[obsidian]] · [[doc-sync]]
- [[20261212-100801-kasa-bolme-mcp-duzeltme-6baf|12.12.2026 · kasa-bolme-mcp-duzeltme]]: arka plan tam koşuda yük altında zamanlama hâlâ gözlenmeli; Obsidian'da gözle denenmedi. → [[mcp]] · [[testing]] · [[obsidian]]
- [[20261212-080855-test-kosucu-ve-bolme-a54e|12.12.2026 · test-kosucu-ve-bolme]]: analitik ENDPOINT (kurucu alan adı). → [[analytics]] · [[sync-deploy]]
- [[20261210-000000-eski-00-aaaa|10.12.2026 · eski-00]]: gerçek GitHub belirteciyle uçtan uca deneme (kullanıcı girer), rehber adresleri 14.12.2026'da otomatik denendi: 9'undan 7'si açıldı ya da giriş sayfasına yönlendirdi (adres geçerli), Cloudflare/Asana botlara 403 verdi… → [[git-github]] · [[testing]]

## Çalışma alanı
- **Ayrıntı notları:** [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-chat]] · [[ai-completion]] · [[ai-saglayici-ve-secici]] · [[git-commit-akisi]] · [[git-gecmis-dallar]] · [[mcp-baglayicilar]] · [[mcp-gecmis]] · [[mcp-protokol]] · [[motion-gecmis]] · [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[settings-bicimlendirme]] · [[settings-tema]] · [[terminal-sekmeler-ve-gecmis]] · [[testing-gecmis]] · [[ui-agent-window]] · [[ui-bars]] · [[ui-design-gecmis]] · [[ui-git-panel]] · [[ui-responsive]]
- **Karar arşivi:** [[karar-2026-12]] · [[karar-2026-11]]
- **Şablonlar:** [[README-sablonlar]] · [[sablon-aksiyon]] · [[sablon-ayrinti]] · [[sablon-karar]]
- **Gelen kutusu:** [[Gelen-kutusu]]
- **Tablolar (Bases):** `docs/brain/bases/` (aksiyonlar, test kapsamı, bakım, ayrıntılar, karar arşivi, devir notları, sürüm notu parçaları)
- **Tuval:** `docs/brain/MAP.canvas` (katmanlar ve akış, tek bakışta)

## Grafik görünümleri
Grafik görünümünde süzgeç kutusuna yapıştır (renkler türe göre kalır):
- Yalnız beyin (aksiyon, ayrıntı, karar): `path:docs/brain`
- Aksiyonlar ve ayrıntıları: `[type:aksiyon] OR [type:ayrinti] OR [type:harita]`
- Kullanıcı belgeleri: `path:docs/wiki`
- Sürüm notları hariç (sade grafik): `-path:release-notes -path:changelog.d -path:docs/brain/decisions`
- Devir notları ve aksiyonlar: `path:durum.d OR [type:aksiyon]`
