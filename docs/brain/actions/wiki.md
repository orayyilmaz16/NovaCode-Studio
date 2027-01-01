---
action: wiki
purpose: GitHub Wiki içeriği: kaynak docs/wiki/ klasöründe (TR + EN), wiki deposuna yayınlama ve güncel tutma
reads: [BRAIN, PROJECT, security-kvkk]
writes: [DECISIONS, CHANGELOG]
watches: [src/services/helpLinks.ts, docs/wiki/, .github/workflows/wiki-sync.yml]
enforcedBy: [scripts/tests/help-links.test.cjs, scripts/tests/wiki.test.cjs, scripts/tests/obsidian.test.cjs]
triggers: ["wiki", "kullanım kılavuzu", "rehber", "yardım sayfası", "dokümantasyon sitesi"]
type: aksiyon
status: güncel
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

## Yardım menüsü kısayolları (BS5, 01.01.2027)
Yardım > "Wiki (kullanım kılavuzu)" ve "Sık sorulan sorular" GitHub Wiki'yi açar. Wiki yalnız TR + EN yazıldığı için `helpLinks.ts` dil eşlemesi yapar: arayüz dili `tr`/`az` → Türkçe sayfalar (`/wiki`, `SSS`), diğer tüm diller → İngilizce (`Home-EN`, `FAQ`). Açma işi mevcut `openDocs` (izinli GitHub adresi) üzerinden; yol yalnız güvenli karakter içerir. Test: `help-links.test.cjs` (eşlenen her sayfa `docs/wiki` içinde var mı denetler).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[PROJECT]] · [[security-kvkk]]
- **Yazar:** [[DECISIONS]] · [[CHANGELOG]]
- **Kullanıcı belgesi:** [[Home]] · [[Home-EN]] · [[SSS]] · [[FAQ]] · [[_Sidebar]]
- **Denetleyen testler:** `help-links.test.cjs`, `wiki.test.cjs`, `obsidian.test.cjs`
- **İzlediği kod:** `src/services/helpLinks.ts`, `docs/wiki/`, `.github/workflows/wiki-sync.yml` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[docs/brain/actions/audit|audit]] (test ×1) · [[obsidian]] (test ×1) · [[ci-cd]] (kod ×1)
- **Son devir notları:** [[20270101-154612-bs5-yardim-wiki-fe2d|01.01.2027 · bs5-yardim-wiki]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#20.12.2026 — kasa Kod tuvali, kapsam kapısı, rehber notlar|20.12.2026 — [kasa  Kod tuvali, kapsam kapısı, rehber n…]] · [[karar-2026-12#13.12.2026 — güvenlik Kasa senkron (sync main), koddaki belge yolu denetimi, wiki kayması, açık işler, kural→test bağı, taslak|13.12.2026 — [güvenlik  Kasa: senkron (sync:main), kodd…]] · [[karar-2026-12#06.12.2026 — git GitHub Wiki kaynağı repoda|06.12.2026 — [git  GitHub Wiki kaynağı repoda]] · [[karar-2026-12#06.12.2026 — kasa Wiki yayını ve belge kapıları otomatik|06.12.2026 — [kasa  Wiki yayını ve belge kapıları otoma…]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
