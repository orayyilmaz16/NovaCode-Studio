---
action: obsidian
purpose: Projeyi Obsidian kasası olarak açmak: kurulum adımları, hazır ayarlar, bağlantı kuralları, denetim ve güvenlik sınırları
reads: [BRAIN, PROJECT, brain-maintenance, security-kvkk]
writes: [DECISIONS, STATE]
watches: [scripts/pr-summary.mjs, scripts/obsidian-live.mjs, src/components/BrainMiniGraph.tsx, scripts/beyin-iskele.mjs, scripts/kasa-arsiv.mjs, scripts/karar-etiket.mjs, scripts/kasa-stil.mjs, scripts/beyin.mjs, scripts/katalog.mjs, scripts/kasa-sema.mjs, scripts/kasa-sema-ekle.mjs, src/services/brainNotes.ts, src/components/BrainExplorer.tsx, src/i18n/uiTextBrain.ts, scripts/karar.mjs, docs/brain/IPC.canvas, scripts/vault.mjs, scripts/vault-lib.mjs, scripts/vault-hook.mjs, scripts/check-links.mjs, .github/workflows/link-check.yml, .obsidian/, scripts/obsidian-live.mjs, docs/brain/AKIS.canvas, docs/brain/SURUM.canvas, docs/brain/GUVEN.canvas, docs/brain/KOD.canvas, docs/brain/MIMARI.md, docs/brain/SOZLUK.md, docs/brain/ONBOARDING.md, scripts/watch-owner-check.mjs, scripts/not-dogrula.mjs, scripts/pre-push.mjs, .githooks/pre-push, scripts/kasa-split.mjs]
enforcedBy: [scripts/tests/proje-yol-haritasi.test.cjs, scripts/tests/kasa-araclar.test.cjs, scripts/tests/belge-tutarlilik.test.cjs, scripts/tests/brain-explorer-v2.test.cjs, scripts/tests/kasa-stil.test.cjs, scripts/tests/katalog.test.cjs, scripts/tests/kasa-sema.test.cjs, scripts/tests/base-views.test.cjs, scripts/tests/canvas-budget.test.cjs, scripts/tests/graph-views.test.cjs, scripts/tests/dir-hygiene.test.cjs, scripts/tests/kasa-yol-haritasi.test.cjs, scripts/tests/brain-notes.test.cjs, scripts/tests/brain-explorer.test.cjs, scripts/tests/doc-audit.test.cjs, scripts/tests/karar.test.cjs, scripts/tests/backlog-stats.test.cjs, scripts/tests/brain-budget.test.cjs, scripts/tests/obsidian.test.cjs, scripts/tests/vault.test.cjs, scripts/tests/draft-notes.test.cjs, scripts/tests/vault-hook.test.cjs, scripts/tests/check-links.test.cjs, scripts/tests/kasa-bekci.test.cjs, scripts/tests/watch-coverage.test.cjs, scripts/tests/canvas.test.cjs, scripts/tests/not-dogrula.test.cjs, scripts/tests/pre-push.test.cjs, scripts/tests/kasa-split.test.cjs]
triggers: ["obsidian", "kasa", "vault", "grafik görünümü", "geri bağlantı", "wikilink"]
type: aksiyon
status: güncel
---
# Aksiyon: Obsidian kasası

Depo kökü bir **Obsidian kasası**dır. Proje beyni ve belgeler zaten wikilink ve ön yazı (frontmatter) kullanır; ek dönüşüm gerekmez. Ayarlar `.obsidian/` içinde hazırdır.

## Kullanıcı kurulumu (bir kez)
1. https://obsidian.md adresinden Obsidian'ı kur (ücretsiz, hesap gerekmez).
2. Obsidian → **Open folder as vault** → bu deponun kök klasörünü seç (ör. `NovaCode-Studio`). Kasa adı serbest.
3. İlk açılışta "Trust author and enable plugins" sorusuna **gerek yok**: yalnız çekirdek eklentiler kullanılır; topluluk eklentisi kurma (kurarsan `.obsidian/plugins/` git'e girmez ama eklenti dışarıya veri gönderebilir).
4. Başlangıç notu: `docs/brain/BRAIN.md` (okuma sırası + aksiyon haritası). Sol şeritten **Graph view** ile bilgi haritası, sağ panelden **Backlinks** ve **Properties** (ön yazı: `reads`, `writes`, `triggers`) görülür.
5. Ayarlar → *Files and links* içinde "Excluded files" listesinin dolu olduğunu gör (`node_modules/`, `dist/`, `release/`, `.git/` …): bu yüzden Obsidian yavaşlamaz. Wiki, sunucu ve diğer her şey kasada görünür; yalnız gizli dosyalar (`.env*`, anahtar/sertifika, `secrets.*`, `github-token.bin`) regex filtreyle gizlenir. Kod ve JSON dosyaları gezgini doldurmaz (`showUnsupportedFiles` kapalı, 12.12.2026); notlardaki bağlantıları yine açılır.

## Hazır ayarlar (`.obsidian/`, git'te)
| Dosya | İçerik |
|---|---|
| `app.json` | çift köşeli parantezli bağlantı (wikilink) biçimi, en kısa yol, bağlantı güncelleme, kasa dışı klasörler (`userIgnoreFilters`), desteklenmeyen dosyalar gizli, yeni not `docs/brain/notlar/` (gelen kutusu), ekler `docs/brain/ekler/` |
| `templates.json` | Şablon klasörü `docs/brain/sablonlar/` (aksiyon, ayrıntı, karar şablonları), tarih biçimi GG.AA.YYYY |
| `core-plugins.json` | Dosya gezgini, arama, geri bağlantı, giden bağlantı, grafik, özellikler, anahat, yer imi açık; **Sync ve Publish kapalı** (veri buluta gitmez) |
| `graph.json` | Filtresiz tam görünüm ve renk grupları (`scripts/vault.mjs` yönetir, aşağıda) |
Git'e girmeyenler (`.gitignore`): `workspace*.json` (pencere düzeni), `cache`, `plugins/`, `themes/`, `hotkeys.json`, `appearance.json`, `bookmarks.json`, `.trash/`.

## Kurallar
- **Üretilen dosyalara elle yazma:** `STATE`, `LOG`, `AUDIT`, `VERSIONS`, `DOCKER` otomatik üretilir; Obsidian'da düzenlenirse sonraki turda ezilir. Elle yazılanlar: `PROJECT`, `DECISIONS`, `BACKLOG`, `actions/*`, `AGENT`, `CLAUDE`.
- **Bağlantı biçimi:** çift köşeli parantez içinde dosya adı. Aynı ada (büyük/küçük harf yok sayılarak) sahip iki dosya varsa Obsidian hangisini açacağını bilemez; bu durumda **yol nitelikli** yaz: `[[actions/audit|audit]]` (aksiyon) ve `[[brain/AUDIT|AUDIT]]` (rapor). Üreticiler (`brain.mjs`, `doc-sync.mjs`) bunu kendileri yapar.
- **Yeni not:** Obsidian yeni notu [[Gelen-kutusu|gelen kutusuna]] (`docs/brain/notlar/`) açar; olgunlaşınca taşı. Aksiyon için şablon `sablon-aksiyon` (ön yazı: `action`, `purpose`, `reads`, `writes`) ve [[BRAIN]] tablosuna satır. Taşınmamış not haritada "Diğer notlar" altında görünür.
- **Büyüyen aksiyon:** ~20 KB'ı aşan aksiyonun konu bölümleri `docs/brain/details/<ad>.md` ayrıntı notuna taşınır (ön yazı `parent: <aksiyon>`, şablon `sablon-ayrinti`); kural ve güvenlik sınırı üst aksiyonda kalır, bağlantıları üretici kurar. İlk bölme 12.12.2026: `ai-assistant` 55→19 KB, `ui-design` 40→12 KB; ikinci tur: `git-github` 25→2, `mcp` 23→4, `settings` 20→6 KB, `ai-agent-window` ayrıntısı ikiye.
- **Obsidian Git eklentisini kurma:** commit/push zaten Stop hook'u (`scripts/auto-commit.mjs`) ile otomatiktir; ikisi çakışır. Obsidian'da yaptığın `.md` değişikliği bir sonraki Claude turu sonunda otomatik commit'e girer (belge kuralları aynı).
- **Wiki** (`docs/wiki/`) kasadadır; TR/EN çift sayfa aynı adlı olduğundan bağlantılar yol nitelikli wikilink olarak yazılır.

## Bağlantı sistemi (12.12.2026, kurucu isteği)
Amaç: kasadaki **her** not tek, bağlı bir grafikte olsun ve yeni not kendiliğinden bağlansın; üretici `scripts/vault.mjs` (`npm run brain`, denetim `brain:check`). Üretilen bloklar `<!-- vault:* -->` içindedir, elle yazılmaz. **Ayrıntı (bloklar, eşleşme kuralları, açık iş/karar/sürüm bağlantıları, dış bağlantı denetimi, kod ve sürüm haritaları, test→aksiyon tablosu):** [[obsidian-baglanti-sistemi]]. Haftalık otonom bakım: [[obsidian-bekci]].

## Kasa ve beyin iyileştirme akışı (30.12.2026, 1. dilim)
Ayrıntı: [[details/obsidian-kasa-ve-beyin-iyilestirme-akisi-30-12-20|Kasa ve beyin iyileştirme akışı (30.12.2026, 1. dilim)]] (taşındı 30.12.2026).

## Sıradaki işler
Kasa, grafik, tuval, Base, ön yazı şeması, üretilen kataloglar, proje beyni, gezgin v2, wiki ve süreç işleri tek yerde, kimlikli ve dalga dalga: [[KASA-YOL-HARITASI]] (ilerleme günlüğü orada). Bitenler kutu işaretiyle ve günlük satırıyla kapanır.

## Denetim
`npm run obsidian:check` (`scripts/obsidian-check.mjs`): çözülemeyen/belirsiz bağlantı, kapanmayan ön yazı, `.obsidian/app.json` kasa dışı listesi, `.gitignore` kişisel dosya satırları, git'te izlenen kişisel dosya. `brain:check` bağlantıları yol/takma ad biçimleriyle de doğrular. Test: `scripts/tests/obsidian.test.cjs` (geçici git deposunda bozuk durumları da dener).

## KVKK ve güvenlik
Kasa tamamen yereldir; ağa gidilmez. Belgelerde kişisel veri, anahtar, token yoktur (kural: `<API_KEY>` yer tutucu). Obsidian Sync/Publish kapalıdır; açılırsa notlar Obsidian sunucularına (yurt dışı) gider, bunu açmadan önce karar günlüğüne yaz. Topluluk eklentileri kasanın tüm içeriğini okuyabilir: yalnız güvendiklerini kur. `.env`, anahtar dosyaları `.md` değildir ve kasada görünmez; yine de gizli bilgiyi `.md` dosyasına yazma.

## Ayrıntılar (22.12.2026)
Tuvaller (TEST, IPC, RAPOR), Kasa.base ve PANO, rapor merkezi, sağlık skoru, özellik şeması, grafik tohumu, canlı Obsidian denetimi ve md koruma ayrıntıları: [[details/obsidian-gorunum-ve-dogrulama|obsidian-gorunum-ve-dogrulama]]. Şablonlar, tuval gezintisi kutusu ve yeni grafik görünümleri de orada (22.12.2026).

## Güncel akış: değişiklikten kasaya (27.12.2026, v1.43 hazırlığı)
Ayrıntı: [[details/obsidian-guncel-akis-degisiklikten-kasaya-27-12-2|Güncel akış: değişiklikten kasaya (27.12.2026, v1.43 hazırlığı)]] (taşındı 30.12.2026).

## Bölme ve bağ bakımı (23.12.2026)
Aksiyon notu 14 KB'ı geçmeden tarihli bölümlerini `docs/brain/details/` altındaki ilgili ayrıntı notuna taşı (ön yazı `type: ayrinti`, `parent: <aksiyon>`); aksiyon notunda yalnız kural ve kısa özet kalır. Taşırken bir bölümün sonu bir sonraki `##` başlığı ya da `<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[PROJECT]] · [[brain-maintenance]] · [[security-kvkk]]
- **Yazar:** [[DECISIONS]] · [[STATE]]
- **Ayrıntı notları:** [[kasa-skor-serisi]] · [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[obsidian-gecmis]] · [[obsidian-gorunum-ve-dogrulama]] · [[obsidian-guncel-akis-degisiklikten-kasaya-27-12-2]] · [[obsidian-kasa-ve-beyin-iyilestirme-akisi-30-12-20]]
- **Denetleyen testler:** `proje-yol-haritasi.test.cjs`, `kasa-araclar.test.cjs`, `belge-tutarlilik.test.cjs`, `brain-explorer-v2.test.cjs`, `kasa-stil.test.cjs`, `katalog.test.cjs`, `kasa-sema.test.cjs`, `base-views.test.cjs`, `canvas-budget.test.cjs`, `graph-views.test.cjs`, `dir-hygiene.test.cjs`, `kasa-yol-haritasi.test.cjs`, `brain-notes.test.cjs`, `brain-explorer.test.cjs`, `doc-audit.test.cjs`, `karar.test.cjs`, `backlog-stats.test.cjs`, `brain-budget.test.cjs`, `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs`, `kasa-split.test.cjs`
- **İzlediği kod:** `scripts/pr-summary.mjs`, `scripts/obsidian-live.mjs`, `src/components/BrainMiniGraph.tsx`, `scripts/beyin-iskele.mjs`, `scripts/kasa-arsiv.mjs`, `scripts/karar-etiket.mjs`, `scripts/kasa-stil.mjs`, `scripts/beyin.mjs`, `scripts/katalog.mjs`, `scripts/kasa-sema.mjs`, `scripts/kasa-sema-ekle.mjs`, `src/services/brainNotes.ts`, `src/components/BrainExplorer.tsx`, `src/i18n/uiTextBrain.ts`, `scripts/karar.mjs`, `docs/brain/IPC.canvas`, `scripts/vault.mjs`, `scripts/vault-lib.mjs`, `scripts/vault-hook.mjs`, `scripts/check-links.mjs`, `.github/workflows/link-check.yml`, `.obsidian/`, `scripts/obsidian-live.mjs`, `docs/brain/AKIS.canvas`, `docs/brain/SURUM.canvas`, `docs/brain/GUVEN.canvas`, `docs/brain/KOD.canvas`, `docs/brain/MIMARI.md`, `docs/brain/SOZLUK.md`, `docs/brain/ONBOARDING.md`, `scripts/watch-owner-check.mjs`, `scripts/not-dogrula.mjs`, `scripts/pre-push.mjs`, `.githooks/pre-push`, `scripts/kasa-split.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[docs/brain/actions/audit|audit]] (test ×1) · [[brain-maintenance]] (kod ×2) · [[wiki]] (test ×1) · [[ci-cd]] (kod ×1)
- **Açık işler:** [[20261231-092043-proje-yol-haritasi-9535|31.12.2026 · proje-yol-haritasi]]: maddeler sırayla uygulanacak; kurucu kararı gerektirenler B bölümünde. · [[20261231-074915-kasa-dalga-11-649a|31.12.2026 · kasa-dalga-11]]: T1, T6, P6, P9, W1, W2, S3–S5, G8, C4, C6, C8, C9, E4, E5, E7 yapılmadı; D7 hukuki onay b… · [[20261231-061348-kasa-dalga-9-10-a511|31.12.2026 · kasa-dalga-9-10]]: W1, W2, S1–S5 ertelendi; tüm dalgalar tamam, kalanlar KASA-YOL-HARITASI'nda. · [[20261231-060257-kasa-dalga-8-121e|31.12.2026 · kasa-dalga-8]]: E4, E5, E7 ertelendi, E8 kurucu onayı bekliyor; sıradaki Dalga 9 (wiki). · [[20261231-054530-kasa-dalga-7-e97b|31.12.2026 · kasa-dalga-7]]: P5, P6, P7, P9 ertelendi (ayrı karar); sıradaki Dalga 8.
- **Son devir notları:** [[20261231-082410-kasa-dalga-12-58c0|31.12.2026 · kasa-dalga-12]]
- **İlgili kararlar (tahmini):** [[DECISIONS#31.12.2026 — kasa Beyin gezgini v2 (Dalga 8)|31.12.2026 — [kasa  Beyin gezgini v2 (Dalga 8)]] · [[DECISIONS#31.12.2026 — kasa Yol haritasının kalanı kapatıldı (Dalga 12)|31.12.2026 — [kasa  Yol haritasının kalanı kapatıldı (D…]] · [[DECISIONS#31.12.2026 — kasa Kurucu kararları uygulandı ve ertelenenler tamamlandı (Dalga 11)|31.12.2026 — [kasa  Kurucu kararları uygulandı ve ertel…]] · [[DECISIONS#31.12.2026 — kasa Proje beyni iyileştirmeleri (Dalga 7)|31.12.2026 — [kasa  Proje beyni iyileştirmeleri (Dalga …]] · [[DECISIONS#31.12.2026 — kasa Katalog belgeleri (Dalga 6)|31.12.2026 — [kasa  Katalog belgeleri (Dalga 6)]]
- **Son sürümler (tahmini):** [[v1.42.0]] · [[v1.26.0]] · [[v1.19.10]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Bölme uygulayıcısı (30.12.2026)
`node scripts/kasa-split.mjs <aksiyon> [--min-kb 18] [--apply]`: kasa bekçisinin bölme taslağını uygular (büyük `##` bölümlerini `docs/brain/details/` altına `parent` ön yazısıyla taşır, ana notta başlık + işaretçi bırakır). Sonra `npm run brain` ve `npm run brain:check`. 30.12.2026'da 8 aksiyon notuna uygulandı (≥ 18 KB → 10–16 KB); yol haritası ilerleme kaydı ayrı nota taşındı.
