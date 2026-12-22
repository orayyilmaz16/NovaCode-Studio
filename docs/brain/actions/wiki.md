---
action: wiki
purpose: GitHub Wiki içeriği: kaynak docs/wiki/ klasöründe (TR + EN), wiki deposuna yayınlama ve güncel tutma
reads: [BRAIN, PROJECT, security-kvkk]
writes: [DECISIONS, CHANGELOG]
watches: [docs/wiki/, .github/workflows/wiki-sync.yml]
enforcedBy: [scripts/tests/wiki.test.cjs, scripts/tests/obsidian.test.cjs]
triggers: ["wiki", "kullanım kılavuzu", "rehber", "yardım sayfası", "dokümantasyon sitesi"]
type: aksiyon
---
# Aksiyon: GitHub Wiki

Kaynak gerçek **`docs/wiki/`** klasörüdür (sürüm kontrolünde, PR ile incelenir). GitHub Wiki ayrı bir git deposudur (`<repo>.wiki.git`); içerik buradan oraya kopyalanır.

## Yapı
- Türkçe sayfalar ana adla (`Kurulum`, `Git-ve-GitHub` …), İngilizce karşılıkları İngilizce adla (`Installation`, `Git-and-GitHub` …); giriş `Home` (TR) ve `Home-EN`.
- `_Sidebar.md` ve `_Footer.md` GitHub'ın özel dosyalarıdır.
- Bağlantılar `[Metin](Sayfa-Adi)` biçiminde, uzantısız.

## Yazım kuralları
- Yalnız README, PRIVACY ve kodla doğrulanan bilgi yazılır; özellik uydurulmaz. Rakam ve sürüm numarası sayfaya gömülmez (sürüm için Releases'e bağlantı).
- Gizlilik/ağ bilgisi README "Gizlilik ve ağ" bölümüyle birebir tutarlı olmalı. Sunucu IP'si, token, gerçek kullanıcı verisi yazılmaz.
- Özellik, kısayol veya gizlilik davranışı değişince ilgili sayfa aynı PR'da TR + EN güncellenir.
- Wiki metni uygulama arayüzü değildir; 8 dil kuralı arayüz içindir. Wiki TR + EN.

## Yayınlama (otomatik)
`docs/wiki/**` main'e girince `.github/workflows/wiki-sync.yml` çalışır: wiki deposunu klonlar, kaynakta olmayan sayfaları siler, `docs/wiki/*.md` dosyalarını kopyalar, fark varsa `docs(wiki): sync from <sha>` commit'iyle `GITHUB_TOKEN` ile gönderir (izin: `contents: write`, yalnız bu iş). Elle de çalıştırılabilir (Actions → "Wiki yayınla"). Wiki'de web arayüzünden yapılan değişiklik bir sonraki yayında **ezilir**; düzeltmeyi `docs/wiki/` içinde PR ile yap.
- Gereksinim: repoda Wiki özelliği açık ve en az bir sayfa var (ilk kurulum 06.12.2026'da yapıldı).
- Geri dönüş: wiki deposunda `git revert <sha>` ya da kaynakta düzeltip main'e gönder.
- Otomasyon zinciri: kod değişir → Stop hook [[doc-sync]] wiki + AGENT.md + beyin kapısını denetler → auto-commit/PR → main → `wiki-sync.yml` yayınlar.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[PROJECT]] · [[security-kvkk]]
- **Yazar:** [[DECISIONS]] · [[CHANGELOG]]
- **Kullanıcı belgesi:** [[Home]] · [[Home-EN]] · [[SSS]] · [[FAQ]] · [[_Sidebar]]
- **Denetleyen testler:** `wiki.test.cjs`, `obsidian.test.cjs`
- **İzlediği kod:** `docs/wiki/`, `.github/workflows/wiki-sync.yml` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[docs/brain/actions/audit|audit]] (test ×1) · [[obsidian]] (test ×1) · [[ci-cd]] (kod ×1)
- **Son devir notları:** [[20261222-074120-wiki-ayrica-bak-56c9|22.12.2026 · wiki-ayrica-bak]]
- **İlgili kararlar (tahmini):** [[DECISIONS#20.12.2026 — Kod tuvali, kapsam kapısı, rehber notlar|20.12.2026 — Kod tuvali, kapsam kapısı, rehber notlar]] · [[karar-2026-12#13.12.2026 — Kasa senkron (sync main), koddaki belge yolu denetimi, wiki kayması, açık işler, kural→test bağı, taslak|13.12.2026 — Kasa: senkron (sync:main), koddaki belge y…]] · [[karar-2026-12#06.12.2026 — GitHub Wiki kaynağı repoda|06.12.2026 — GitHub Wiki kaynağı repoda]] · [[karar-2026-12#06.12.2026 — Wiki yayını ve belge kapıları otomatik|06.12.2026 — Wiki yayını ve belge kapıları otomatik]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
