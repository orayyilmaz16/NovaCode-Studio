---
tags: [sozluk, rehber]
type: rehber
---
# Sözlük

> Projede sık geçen terimler. Mimari için [[MIMARI]], okuma sırası için [[BRAIN]], harita için [[MAP]].

## Proje beyni
- **Aksiyon (oyun kitabı):** bir iş türü için kısa kılavuz, `docs/brain/actions/<ad>.md`. Ön yazı alanları: `purpose`, `reads`, `writes`, `watches`, `enforcedBy`, `triggers`. Liste: [[BRAIN]].
- **`watches`:** aksiyonun izlediği kod yolları. Kod değişince hangi notun güncelleneceğini [[KOD-HARITASI]] gösterir; katmanlı görünüm `docs/brain/KOD.canvas`. `electron/` altındaki her modül bir aksiyonda izlenmek zorundadır (`watch-coverage.test.cjs`).
- **`enforcedBy`:** kuralı otomatik denetleyen testler. Hiçbir aksiyonda anılmayan test kalmamalıdır ([[docs/brain/AUDIT|AUDIT]] "Kural→test bağı").
- **Ayrıntı notu (`details/`):** büyüyen aksiyonun bölümü; ön yazıda `parent`. Aksiyon/ayrıntı ≥ 20 KB olunca bölünür ([[actions/obsidian|obsidian]]).
- **Karar günlüğü:** [[DECISIONS]] en yeni 30 kaydı tutar; eskisi `docs/brain/decisions/` aylık arşive kendiliğinden taşınır, silinmez.
- **Devir notu (Durum):** her turun kısa özeti, `durum.d/` parçaları → `AGENT.md` **Durum** bloğu. `Açık: …` ile yazılan iş haritadaki "Açık işler"e düşer; koşullu `<!-- doğrula: … -->` ile kendiliğinden kapanabilir ([[actions/doc-sync|doc-sync]]).
- **Sürüm notu parçası:** `changelog.d/` altında tr+en çift; sürüm düzeyini etiketler belirler (varsayılan patch; `[feat]` ≥ 2 ya da ≥ 6 madde minor; major elle). Bkz. [[actions/versioning|versioning]].
- **Üretilen dosya:** `<!-- vault:* -->` blokları, `STATE`, `LOG`, `AUDIT`, `MAP`, `KOD-HARITASI`, `*.canvas`, `AGENT.md` sürüm/Durum blokları. Elle yazılmaz; çakışırsa elle çözülmez, `npm run brain` ile yeniden üretilir.
- **Kasa (vault):** depo kökünün Obsidian kasası olarak açılmış hâli; bağlantı bütünlüğü `brain:check`'te ([[actions/obsidian|obsidian]]).
- **Bases / Canvas:** Obsidian tabloları (`docs/brain/bases/`) ve tuvalleri (`MAP.canvas`, `KOD.canvas`). İkisi de anlam değişmedikçe yeniden yazılmaz.

## Güvenlik ve uyum
- **Kabul listesi:** elle incelenip yanlış pozitif sayılan kayıtlar (`audit-scan.mjs` `VERIFIED`, `scripts/ipc-reviewed.json`). Gerekçe ve tarih şart; 180 günde bir yeniden incelenir ([[actions/audit|audit]]).
- **Güven (trust):** klasör bazlı onay; güvenilmeyen klasörde komut/kod çalışmaz ([[actions/security-kvkk|security-kvkk]]).
- **Egress envanteri:** uygulamanın konuşabildiği tüm dış konakların listesi; listede olmayan konak testi kırar.
- **Rıza:** analitik ve ticari ileti için açık onay; yönetici adına verilemez, yalnız geri alınabilir ([[PRIVACY]]).

## Ürün
- **Ajan panosu:** aynı anda çalışan ajanları, adımlarını, süresini ve dosya çakışmasını gösterir; yazma kilidi var, okuma serbest ([[actions/agent-board|agent-board]]).
- **Dev Container:** `.devcontainer/devcontainer.json`'dan yalnız `image` + `forwardPorts` okunur; tam `docker run` komutu kullanıcıya onaya sunulur ([[actions/devcontainer|devcontainer]]).
- **Şablon:** yeni proje iskeleti (9 adet); oluştururken hiçbir şey kurulmaz ([[actions/templates|templates]]).
- **Notebook (.ipynb):** uygulamanın kendi küçük Python çekirdeği, Jupyter gerekmez ([[actions/notebook|notebook]]).
- **Zen modu:** kenar çubuğu, terminal ve sağ paneli gizler; çıkışta önceki düzen geri gelir (`panelLayout.ts`).

## Süreç
- **`auto/<zaman>` dalı:** otomatik commit akışının PR dalı; CI yeşilse auto-merge. `main` korumalıdır (squash, zorunlu kontroller).
- **Kasa bekçisi:** haftalık otonom bakım raporu; hiçbir dosyayı değiştirmez, tek issue açar ([[actions/obsidian|obsidian]]).
- **Kararsız test (flaky):** ilk denemede düşüp ikincide geçen test; çalıştırıcı raporlar, sessizce geçirmez ([[actions/testing|testing]]).
