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
- **Sürümler:** [[VERSIONS]] · [[v1.26.0]] · [[v1.25.1]] · [[v1.25.0]] (tümü VERSIONS içinde, 84 sürüm)
- **Yayımlanmamış sürüm notları:** [[changelog.d/README|changelog.d]] · [[CHANGELOG]]
- **Devir notları:** [[durum.d/README|durum.d]] · [[AGENT]]

## Açık işler (devir notlarından)
- [[20261213-111647-codeql-baglanti-duzeltme-f96e|13.12.2026 · codeql-baglanti-duzeltme]]: düzeltme PR'ında CodeQL yeşili görülecek. → [[testing]] · [[ui-design]]
- [[20261213-111037-kasa-baglam-baglantilari-5bc5|13.12.2026 · kasa-baglam-baglantilari]]: link-check.yml ilk haftalık koşuda doğrulanacak; eşleşme gürültüsü görülürse ilgili aksiyonun triggers alanı daraltılacak. → [[obsidian]] · [[merge-conflicts]]
- [[20261213-102120-kasa-hook-kod-haritasi-73ea|13.12.2026 · kasa-hook-kod-haritasi]]: 10.12.2026 tarihli eski-00…03 notlarındaki 4 açık madde bayat olabilir, tek tek bakılıp Açık: yok yapılacak; analitik ENDPOINT için kurucu alan adı gerekli. → [[obsidian]] · [[doc-sync]]
- [[20261212-100801-kasa-bolme-mcp-duzeltme-6baf|12.12.2026 · kasa-bolme-mcp-duzeltme]]: arka plan tam koşuda yük altında zamanlama hâlâ gözlenmeli; Obsidian'da gözle denenmedi. → [[mcp]] · [[testing]] · [[obsidian]]
- [[20261212-080855-test-kosucu-ve-bolme-a54e|12.12.2026 · test-kosucu-ve-bolme]]: analitik ENDPOINT (kurucu alan adı). → [[analytics]] · [[sync-deploy]]
- [[20261210-000003-eski-03-aaaa|10.12.2026 · eski-03]]: OAuth hata kodu (`mcp:login` → `error`) arayüzde hâlâ genel mesaja düşüyor. → [[ui-design]]
- [[20261210-000002-eski-02-aaaa|10.12.2026 · eski-02]]: sohbet silinince izin kaydı temizlenmiyor (bellekte küçük, yenilemede sıfırlanır); `destructiveHint` bildirmeyen sunucu yıkıcı aracı güvenli gösterebilir.
- [[20261210-000001-eski-01-aaaa|10.12.2026 · eski-01]]: "hangi hesap" bilgisi yalnız sunucunun bildirdiği ad/sürüm kadar (hesap sorgusu yapılmadı); ajan araç-çağrısı onayına oturum izni eklenmedi (AI modülü, ayrı karar). → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[versioning]]
- [[20261210-000000-eski-00-aaaa|10.12.2026 · eski-00]]: gerçek GitHub belirteciyle uçtan uca deneme (kullanıcı girer), Supabase vb. rehber adresleri satıcı sayfalarına karşı elle doğrulanmadı (adres değişirse `tokenGuides.ts` + `token-pages.cjs`). → [[git-github]] · [[testing]]

## Çalışma alanı
- **Ayrıntı notları:** [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-chat]] · [[ai-completion]] · [[ai-saglayici-ve-secici]] · [[git-commit-akisi]] · [[git-gecmis-dallar]] · [[mcp-baglayicilar]] · [[mcp-gecmis]] · [[mcp-protokol]] · [[security-denetim-gecmisi]] · [[settings-bicimlendirme]] · [[settings-tema]] · [[terminal-sekmeler-ve-gecmis]] · [[ui-agent-window]] · [[ui-bars]] · [[ui-git-panel]] · [[ui-responsive]]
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
