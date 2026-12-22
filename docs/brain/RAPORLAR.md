---
tags: [harita]
type: harita
---
# Raporlar

Projede rapor üreten her araç tek yerde. Hepsi **yalnız okur ve raporlar**; hiçbiri kodu kendiliğinden değiştirmez (bağımlılık otopilotu PR açar, birleşmeyi CI doğrular). Grafik görünümü: `RAPOR.canvas`. Tablolar ve tuvaller: [[PANO]].

| Rapor | Üretici | Ne zaman | Çıktı | Sahibi aksiyon |
|---|---|---|---|---|
| Sağlık ve güvenlik izleme | `scripts/health-monitor.mjs` (`npm run health`) | her 6 saatte bir (CI) | `health-out/report.md`, tek issue ("health-monitor") | [[monitoring]] |
| Bağımlılık durumu | `scripts/dep-update.mjs report` | günlük danışma, haftalık güncelleme (CI) | `.dep-autopilot/report.md`, haftalık PR | [[autopilot]] |
| Kasa bekçisi | `scripts/kasa-bekci.mjs` (`npm run kasa:bekci`) | haftalık, pazartesi (CI) | tek issue (bayat belge, kod kayması, boyut bütçesi) | [[obsidian]] |
| IPC girdi incelemesi | `scripts/ipc-input-report.mjs` (`npm run ipc:girdi`) | elle | konsol raporu, gerekçeler `scripts/ipc-reviewed.json` | [[docs/brain/actions/audit|audit]] |
| Anonim analitik özeti | `scripts/analytics-report.mjs` (`npm run analytics:report`) | elle | konsol tablosu (kişi ve IP yok) | [[analytics]] |
| Obsidian canlı doğrulama | `scripts/obsidian-live.mjs` (`npm run obsidian:live`) | elle (≈3 dk) | geçici klasörde `rapor.json` + ekran görüntüleri | [[obsidian]] |

## Nasıl okunur
- `health-out/` ve `.dep-autopilot/` CI çalışma klasörleridir ve `.gitignore`'dadır: yerel kopyası eski olabilir, güncel durum için ilgili issue ya da PR'a bak.
- Sürekli denetim kayıtları rapor değil kasanın kendisidir: [[docs/brain/AUDIT|AUDIT]] (güvenlik ve kalite taraması), [[STATE]] (koddan üretilen durum), [[LOG]].
- Rapor bulgusu kalıcı karara dönüşürse [[DECISIONS]]'a, açık iş olarak devir notuna yazılır ([[AGENT]]).

## Gizlilik (KVKK)
Raporlar yerel dosya, git geçmişi ve herkese açık paket kayıt defteri bilgisini okur. Analitik özeti yalnız toplam sayıdır; jeton yalnız ortam değişkeninden okunur, rapora ya da dosyaya yazılmaz ([[security-kvkk]]).
