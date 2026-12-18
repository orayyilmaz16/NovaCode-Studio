---
tags: [harita]
type: harita
---
# Kasa haritası

> `scripts/vault.mjs` üretir (`npm run brain` / Stop hook); **elle düzenleme**. Her not bu haritadan en çok birkaç adımda erişilir; erişilemeyen yeni notlar en altta kendiliğinden listelenir. Kural: [[obsidian]].

## Beyin
- **Başla:** [[BRAIN]] · [[PROJECT]] · [[DECISIONS]] · [[BACKLOG]]
- **Üretilen:** [[STATE]] · [[LOG]] · [[docs/brain/AUDIT|AUDIT]] · [[VERSIONS]] · [[DOCKER]]
- **Aksiyonlar:** 44 oyun kitabı, liste [[BRAIN]] içinde; kod → aksiyon: [[KOD-HARITASI]]; sürüm → aksiyon: [[SURUM-HARITASI]]
- **Kalite (QA):** [[CHARTERS]] · [[QA]] · [[SMOKE]] · [[SPRINTS]]

## Kök belgeler
- [README](../../README.md) · [[AGENT]] · [[CLAUDE]] · [[SECURITY]] · [[PRIVACY]] · [[CHANGELOG]]

## Kullanıcı belgeleri (wiki)
- **Türkçe:** [[Home]] · [[Kurulum]] · [[Yerel-Yapay-Zeka]] · [[Editor-ve-Gezgin]] · [[Terminal-ve-Calistirma]] · [[Git-ve-GitHub]] · [[Yapay-Zeka-Asistani]] · [[Kisayollar]] · [[Gizlilik-ve-Guvenlik]] · [[SSS]]
- **English:** [[Home-EN]] · [[Installation]] · [[Local-AI]] · [[Editor-and-Explorer]] · [[Terminal-and-Run]] · [[Git-and-GitHub]] · [[docs/wiki/AI-Assistant|AI-Assistant]] · [[Shortcuts]] · [[Privacy-and-Security]] · [[FAQ]]
- **Wiki çerçevesi:** [[_Sidebar]] · [[_Footer]]

## Sürüm ve devir
- **Sürümler:** [[VERSIONS]] · [[v1.30.0]] · [[v1.29.1]] · [[v1.29.0]] (tümü VERSIONS içinde, 94 sürüm)
- **Yayımlanmamış sürüm notları:** [[changelog.d/README|changelog.d]] · [[CHANGELOG]]
- **Devir notları:** [[durum.d/README|durum.d]] · [[AGENT]]

## Açık işler (devir notlarından)
- [[20261218-093019-panel-yerlesim-b694|18.12.2026 · panel-yerlesim]]: analitik ENDPOINT alan adı bekliyor. → [[explorer]]
- [[20261218-091950-fileops-electron-0f0b|18.12.2026 · fileops-electron]]: App.tsx panel dilimleri (ayrı oturum, önce test); analitik ENDPOINT alan adı bekliyor. → [[explorer]]
- [[20261218-090211-react-flask-vault-3756|18.12.2026 · react-flask-vault]]: App.tsx dosya oluşturma/silme ve paneller (önce davranış testi); analitik ENDPOINT alan adı bekliyor. → [[templates]]
- [[20261218-085124-optimizasyon-turu-b832|18.12.2026 · optimizasyon-turu]]: Monaco kullanılmayan dil paketlerini ayıklama (kurulum boyutu) ölçülmedi; analitik ENDPOINT alan adı bekliyor. → [[testing]]
- [[20261218-083913-docker-dogrulama-stash-91a5|18.12.2026 · docker-dogrulama-stash]]: App.tsx'te dosya oluşturma/silme ve paneller içeride (yüksek bağlaşım, ayrı oturumda). → [[devcontainer]]
- [[20261218-083315-olculu-turu-5c5f|18.12.2026 · olculu-turu]]: Docker kapalı olduğundan Dev Container gerçek kapsayıcıda denenmedi; 8 eski nova-auto-carry stash'i kaynak kod içerdiği için silinmedi (kullanıcı kararı); App.tsx'te dosya oluşturma/silme ve paneller hâlâ içeride. → [[performance]]
- [[20261218-080418-sablon-davet-pano-devcontainer-d4fe|18.12.2026 · sablon-davet-pano-devcontainer]]: Dev Container tam uzaktan geliştirme (sunucu ajanı) yapılmadı; ajan panosunda kilit yok yalnız uyarı; şablon sayısı 5. → [[templates]]
- [[20261217-113319-canli-denetim-perf-81a9|17.12.2026 · canli-denetim-perf]]: Dev Container (Docker doğrulanamadı), çoklu ajan panosu, canlı paylaşım daveti, başlangıç şablonları, Mermaid kurulum boyutu ölçümü → [[performance]] · [[testing]]
- [[20261217-110618-notebook-sqlite-b70f|17.12.2026 · notebook-sqlite]]: electron:dev ile canlı doğrulama; notebook dış değişiklikte yenilenmiyor; sıradaki: çoklu ajan panosu, test onarım döngüsü, Dev Container, erişilebilirlik turu → [[explorer]] · [[testing]]
- [[20261217-104835-http-mermaid-892d|17.12.2026 · http-mermaid]]: kurulum boyutu ölçülmeli (electron:build), CodeLens canlı doğrulanmalı → [[preview]]
- [[20261217-101815-app-bolme-agac-6bff|17.12.2026 · app-bolme-agac]]: App.tsx bölmesi sürüyor (kalan: git yenileme, dosya işlemleri, kenar çubuğu/paneller) → [[performance]]
- [[20261216-130826-app-render-ipc-4aec|16.12.2026 · app-render-ipc]]: App.tsx bölmesi hâlâ yapılmadı (kalan çizim yükü sarmalayıcılar). → [[performance]] · [[testing]] · [[docs/brain/actions/audit|audit]]
- [[20261215-133601-performans-denemesi-3ade|15.12.2026 · performans-denemesi]]: ölçüm yüksüz makinede (Chrome/VS Code kapalıyken) bir kez daha alınabilir. → [[performance]]
- [[20261215-133258-app-bolme-ve-olcum-1651|15.12.2026 · app-bolme-ve-olcum]]: eski-00 ve eski-01 kullanıcı girdisi bekliyor (oturum geri yükleme akışı 16.12.2026'da session-restore.test.cjs ile sınandı). → [[docs/brain/actions/audit|audit]]
- [[20261214-103758-aciklar-temizlik-540b|14.12.2026 · aciklar-temizlik]]: eski-00 (gerçek GitHub belirteciyle uçtan uca deneme) ve eski-01 (hesap sorgusu) kullanıcı girdisi bekliyor. → [[testing]]
- [[20261213-112119-mcp-izin-giris-codeql-17bd|13.12.2026 · mcp-izin-giris-codeql]]: eski-00 (gerçek GitHub belirteci) ve eski-01 (hesap sorgusu) kullanıcı girdisi gerektirir (16.12.2026: Code scanning API'sinde main için açık uyarı 0, CodeQL kısmı kapandı). → [[mcp]] · [[security-kvkk]] · [[testing]]
- [[20261213-102120-kasa-hook-kod-haritasi-73ea|13.12.2026 · kasa-hook-kod-haritasi]]: analitik ENDPOINT için kurucu alan adı gerekli (14.12.2026: eski-02/03 zaten kapalıydı, eski-00/01 gerçek kullanıcı girdisi bekliyor, bayat değil). → [[obsidian]] · [[doc-sync]]
- [[20261212-100801-kasa-bolme-mcp-duzeltme-6baf|12.12.2026 · kasa-bolme-mcp-duzeltme]]: arka plan tam koşuda yük altında zamanlama hâlâ gözlenmeli; Obsidian'da gözle denenmedi. → [[mcp]] · [[testing]] · [[obsidian]]
- [[20261212-080855-test-kosucu-ve-bolme-a54e|12.12.2026 · test-kosucu-ve-bolme]]: analitik ENDPOINT (kurucu alan adı). → [[analytics]] · [[sync-deploy]]

## Çalışma alanı
- **Ayrıntı notları:** [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-chat]] · [[ai-completion]] · [[ai-saglayici-ve-secici]] · [[ci-cd-gecmis]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-dallar]] · [[mcp-baglayicilar]] · [[mcp-gecmis]] · [[mcp-protokol]] · [[motion-gecmis]] · [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[settings-bicimlendirme]] · [[settings-tema]] · [[terminal-sekmeler-ve-gecmis]] · [[testing-gecmis]] · [[ui-agent-window]] · [[ui-bars]] · [[ui-design-gecmis]] · [[ui-git-panel]] · [[ui-responsive]]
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
