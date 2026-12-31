---
type: ayrinti
parent: obsidian
purpose: Haftalık kasa bekçisi: bayat belge, boyut bütçesi + bölme taslağı, karar yaşlanması, belge gizli bilgi taraması, dış istek envanteri
status: güncel
---
# Kasa bekçisi (otonom bakım)

> Üst aksiyon: [[actions/obsidian|obsidian]]. Bekçi **hiçbir dosyayı değiştirmez**; haftalık tek issue ile bakılacak işleri bildirir. Kod: `scripts/kasa-bekci.mjs`, `scripts/doc-secrets.mjs`, `scripts/egress-scan.mjs`; iş akışı `.github/workflows/kasa-bekci.yml`; testler `kasa-bekci.test.cjs`, `doc-secrets.test.cjs`, `egress.test.cjs`.

## Ne yapar
- **Haftalık rapor (`npm run kasa:bekci`, Pazartesi CI):** bayat belge (90+ gün), kod notun önüne geçti (14+ gün), wiki TR↔EN kayması (7+ gün), boyut bütçesi, karar yaşlanması, belge gizli bilgi şüphesi, dış istek envanteri, testsiz aksiyon. Bakılacak iş varsa `kasa-bekci` etiketli **tek** issue açılır/güncellenir; sıfırlanınca kendiliğinden kapanır. Çıkış her zaman 0 (CI'ı kırmaz).
- **Bölme taslağı:** ≥ 20 KB aksiyon/ayrıntı notunda hangi `##` bölümünün hangi `details/` notuna taşınacağını boyutlarıyla önerir (hedef 14 KB; "Bağlantılar", "Test", "Açık işler" ana notta kalır). **Dosyaya yazmaz**: uygulamak için onay iste, sonra elle böl ve `parent:` ön yazısını ekle.
- **Karar yaşlanması:** 180+ gün önceki karar listelenir. Hâlâ geçerliyse kayda `Gözden geçirildi: GG.AA.YYYY` yaz (yaş o tarihten sayılır), kalıcıysa başlığa `[sabit]` ekle.
- **Belge gizli bilgi taraması (`npm run docs:secrets`):** README, SECURITY, docs/, durum.d/, changelog.d/, release-notes/ içinde API anahtarı/token (hata), genel IP, e-posta ve UUID (uyarı) arar; yer tutucu (`<API_KEY>`), yerel/özel/belgeleme IP'si ve `noreply` adresleri atlanır. Bilerek yazılmış örnek satırın sonuna `<!-- gizli-izin -->` konur. Rapor değeri yazmaz (maskeli ön ek). `--strict` bulgu varsa çıkış 1 verir. gitleaks kodu tarar; bu belge tarafını kapatır.
- **Dış istek envanteri (`npm run egress:check`, test `egress.test.cjs`):** `electron/`, `src/`, `server/` ve kök `electron-*.cjs` içindeki `https://konak` değişmezleri [[security-dis-istekler]] listesiyle karşılaştırılır. **Listede olmayan konak CI'ı kırar** (yeni dış istek KVKK tablosuna yazılmadan eklenemez); listede olup kodda geçmeyen konak uyarı. Kapsam sınırı: yalnız koddaki değişmezler; kullanıcının girdiği adresler (AI sağlayıcı tabanı, MCP URL'si) çalışma anında belirlendiği için kapsam dışıdır ve ayrıca `netguard` ile korunur.
- **Bayat notlar görünümü:** `docs/brain/bases/Bayat-notlar.base` (en uzun süredir değişmeyen aksiyon/ayrıntı üstte).

## Neden böyle
- Uyarı modu: gizli bilgi taraması IP/e-posta/UUID'de yanlış alarm üretebilir; yalnız anahtar/token türü sert hatadır. Uyarılar haftalık issue'da görünür, CI'ı kırmaz.
- Bölme otomatik uygulanmaz: içerik bölmek anlam kararıdır (hangi bölüm ayrıntıdır), yanlış bölme bağlantıları ve `enforcedBy` ilişkisini bozar.
- Envanter testi kırar: KVKK'da en pahalı hata "bilmeden dış servise veri göndermek"; yeni konak eklemek bilinçli olmalı.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[obsidian]]
- **Kardeş notlar:** [[kasa-skor-serisi]] · [[obsidian-baglanti-sistemi]] · [[obsidian-gecmis]] · [[obsidian-gorunum-ve-dogrulama]] · [[obsidian-guncel-akis-degisiklikten-kasaya-27-12-2]] · [[obsidian-kasa-ve-beyin-iyilestirme-akisi-30-12-20]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
