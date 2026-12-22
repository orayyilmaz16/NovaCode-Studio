---
action: obsidian
purpose: Projeyi Obsidian kasası olarak açmak: kurulum adımları, hazır ayarlar, bağlantı kuralları, denetim ve güvenlik sınırları
reads: [BRAIN, PROJECT, brain-maintenance, security-kvkk]
writes: [DECISIONS, STATE]
watches: [docs/brain/IPC.canvas, scripts/vault.mjs, scripts/vault-lib.mjs, scripts/vault-hook.mjs, scripts/check-links.mjs, .github/workflows/link-check.yml, .obsidian/, scripts/obsidian-live.mjs, docs/brain/AKIS.canvas, docs/brain/SURUM.canvas, docs/brain/GUVEN.canvas, docs/brain/KOD.canvas, docs/brain/MIMARI.md, docs/brain/SOZLUK.md, docs/brain/ONBOARDING.md, scripts/watch-owner-check.mjs, scripts/not-dogrula.mjs, scripts/pre-push.mjs, .githooks/pre-push]
enforcedBy: [scripts/tests/obsidian.test.cjs, scripts/tests/vault.test.cjs, scripts/tests/draft-notes.test.cjs, scripts/tests/vault-hook.test.cjs, scripts/tests/check-links.test.cjs, scripts/tests/kasa-bekci.test.cjs, scripts/tests/watch-coverage.test.cjs, scripts/tests/canvas.test.cjs, scripts/tests/not-dogrula.test.cjs, scripts/tests/pre-push.test.cjs]
triggers: ["obsidian", "kasa", "vault", "grafik görünümü", "geri bağlantı", "wikilink"]
type: aksiyon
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

## Denetim
`npm run obsidian:check` (`scripts/obsidian-check.mjs`): çözülemeyen/belirsiz bağlantı, kapanmayan ön yazı, `.obsidian/app.json` kasa dışı listesi, `.gitignore` kişisel dosya satırları, git'te izlenen kişisel dosya. `brain:check` bağlantıları yol/takma ad biçimleriyle de doğrular. Test: `scripts/tests/obsidian.test.cjs` (geçici git deposunda bozuk durumları da dener).

## KVKK ve güvenlik
Kasa tamamen yereldir; ağa gidilmez. Belgelerde kişisel veri, anahtar, token yoktur (kural: `<API_KEY>` yer tutucu). Obsidian Sync/Publish kapalıdır; açılırsa notlar Obsidian sunucularına (yurt dışı) gider, bunu açmadan önce karar günlüğüne yaz. Topluluk eklentileri kasanın tüm içeriğini okuyabilir: yalnız güvendiklerini kur. `.env`, anahtar dosyaları `.md` değildir ve kasada görünmez; yine de gizli bilgiyi `.md` dosyasına yazma.

## Push öncesi gerçek Obsidian denetimi (21.12.2026, isteğe bağlı)
`npm run hooks:install` yerel git'e `core.hooksPath=.githooks` yazar (kaldırma: `git config --unset core.hooksPath`). `scripts/pre-push.mjs` yalnız `.canvas`, `vault.mjs`, `vault-lib.mjs` ya da `obsidian-live.mjs` değiştiyse devreye girer. **Varsayılan kapalı:** `NOVA_PREPUSH_LIVE=1` yoksa yalnız hatırlatır (~30 sn yavaşlatma ve otomatik commit/push akışını bekletme riski yüzünden). Açıkken `obsidian:live` çalışır: kırpılan kutu varsa (çıkış 1) push durur; Obsidian yok/ölçüm hatası uyarıdır, push'u engellemez. Senin açık Obsidian'ına dokunmaz (ayrı profil).

## Md koruma: blok içine yazılan bölüm silinmez (21.12.2026)
`upsertBlock(..., { keepForeign: true })` (`scripts/vault-lib.mjs`) yalnız aksiyon ve ayrıntı notlarının `vault:links` bloğunda açıktır: blok yeniden üretilirken içindeki üretecin yazmadığı `## ` bölümleri silinmez, bloğun önüne taşınır ve `Korundu: …` uyarısı basılır (ikinci üretimde tekrar tetiklenmez). Üretilen madde satırları her zaman yeniden yazılır. Yine de kural aynı: bölümleri bloğun ÖNÜNE yaz. Testler: `vault.test.cjs` (kurtarma, dış konum, idempotent, kapalıyken eski davranış).

## Test tuvali, grafik tohumu, yeni görünümler (22.12.2026)
- **TEST.canvas** (`buildTestCanvas`, `testCoverage`): aksiyon ↔ onu koruyan testler, ön yazıdaki `enforcedBy`'dan koddan sayılır; özet kutusu aksiyon/test sayısını, paylaşılan testi ve hiçbir aksiyonda anılmayan testi (şu an 0) gösterir. Sahte kasalarda (scripts/tests yok) üretilmez.
- **Grafik okunabilirlik tohumu:** `GRAPH_SEED` (etiket erken `textFadeMultiplier -0.6`, ince çizgi `0.7`, büyük düğüm `1.15`, `linkDistance 200`, `repelStrength 12`) damga dosyası `.obsidian/nova-graph-seed.json` yokken ya da sürümü eskiyken BİR kez yazılır; sonra kullanıcının Obsidian ayarı kalır. Damga değişince `graph.json` görünüm değerleri `auto-commit` gürültü süzgecinden geçmez (birlikte commit edilir). Değeri değiştirmek için `GRAPH_SEED.version`'ı artır.
- **Yeni renk grupları:** `docs/brain/notlar` (mor), altyapı `server/.claude/.github` (gri-mavi); yeni görünümler: "Altyapı" ve "Kalite ve test". Liste `MAP.md`'de otomatik.
- **Ölçüm aracı düzeltmesi:** `obsidian:live` kutular çizilene (yükseklik > 0) dek 10 kez yeniden ölçer, hâlâ çizilmediyse tuvali bir kez yeniden açıp tekrar ölçer; yavaş/arka plan çiziminde `h:0` ölçümü sahte "kırpılır" üretiyordu (tam koşu ~100 sn sürer).

## Kasa panosu ve çok görünümlü Base (22.12.2026)
- `docs/brain/PANO.md` üretilir (elle yazılmaz): tüm Bases tabloları gömme (`!` + çift köşeli parantez + Base adı) ile **gömülü ve canlı**, tuvaller, ajan okuma sırası (BRAIN → MAP → aksiyon `watches`/`enforcedBy` → AGENT/DECISIONS). MAP "Çalışma alanı"ndan bağlanır.
- `docs/brain/bases/Kasa.base` (yoksa oluşturulur, kullanıcı değişikliği korunur): tek dosyada 10 görünüm (aksiyonlar, aksiyon kartları, test kapsamı, ayrıntılar `parent`'a göre, karar arşivi aya göre, wiki, devir, sürüm parçaları, bayat, bakım). Formül yok (formül sonucu `obsidian:live` ile sınanamıyor).
- `.base`/`.canvas` hedefli viki bağları md olmayan ek sayılır; `brain.mjs` ve `obsidian-check.mjs` bu kuralda `vault-lib.resolveLink` ile aynı.
- `obsidian:live`: çok görünümlü Base'in her görünümü ayrı geçici kopyada açılıp satır/hata sınanır; PANO açılıp 9 gömülü Base'in hepsinin (kaydırarak) satır çizdiği ve hata kutusu olmadığı ölçülür. **Koşu sırasında başka ağır iş (test, brain) çalıştırma:** yükte kutu yüksekliği 0 ölçülür ve sahte "kırpılır"/3-9 çıkar (22.12.2026'da yüksüz koşuda 28/28). Tam koşu ~3 dk (arka plana al).

## Rapor merkezi (22.12.2026)
- `docs/brain/RAPORLAR.md` (elle yazılır): rapor üreten 6 aracın (sağlık izleme, bağımlılık otopilotu, kasa bekçisi, IPC girdi incelemesi, analitik özeti, `obsidian:live`) tetikleyici, çıktı ve sahibi aksiyon tablosu; PANO okuma sırasından bağlanır.
- `docs/brain/RAPOR.canvas` üretilir: tetikleyici → üretici → çıktı/aksiyon. Grafik görünümü listesine "Raporlar" süzgeci eklendi.
- `health-out/` ve `.dep-autopilot/` CI çalışma klasörleridir (`.gitignore`): yerel `report.md` kopyaları eski olabilir, kasaya alınmaz.

## Sağlık skoru, özellik şeması, CSS parçası (22.12.2026)
- AUDIT "Kasa sağlığı" ilk satırı **Kasa sağlık skoru: N/100**: bölünmesi gereken not, yaklaşan boyut, kod kayması, bayatlık, wiki kayması, testsiz aksiyon, anılmayan test ve az bağlı not kalem başına **tavanlı** ceza (`healthScore`, vault.mjs). Tek sorun skoru yıkmaz; eşik yok, eğilim izlenir.
- `.obsidian/types.json` yoksa oluşturulur (`PROPERTY_TYPES`): ön yazı alanları Özellikler panelinde doğru türle (liste = `multitext`, etiket = `tags`) görünür. Yeni bir ön yazı anahtarı eklenirse `PROPERTY_TYPES`'a da eklenmeli (vault.test.cjs denetler).
- `.obsidian/snippets/nova-kasa.css`: elle düzenlenir, üretilmez; Ayarlar > Görünüm > CSS parçaları'ndan açılır. Grafik düğüm şekli CSS ile değişmez (canvas çizimi), yalnız renk değişkenleri.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[PROJECT]] · [[brain-maintenance]] · [[security-kvkk]]
- **Yazar:** [[DECISIONS]] · [[STATE]]
- **Ayrıntı notları:** [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[obsidian-gecmis]]
- **Denetleyen testler:** `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs`
- **İzlediği kod:** `docs/brain/IPC.canvas`, `scripts/vault.mjs`, `scripts/vault-lib.mjs`, `scripts/vault-hook.mjs`, `scripts/check-links.mjs`, `.github/workflows/link-check.yml`, `.obsidian/`, `scripts/obsidian-live.mjs`, `docs/brain/AKIS.canvas`, `docs/brain/SURUM.canvas`, `docs/brain/GUVEN.canvas`, `docs/brain/KOD.canvas`, `docs/brain/MIMARI.md`, `docs/brain/SOZLUK.md`, `docs/brain/ONBOARDING.md`, `scripts/watch-owner-check.mjs`, `scripts/not-dogrula.mjs`, `scripts/pre-push.mjs`, `.githooks/pre-push` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[docs/brain/actions/audit|audit]] (test ×1) · [[brain-maintenance]] (kod ×2) · [[wiki]] (test ×1) · [[ci-cd]] (kod ×1)
- **Açık işler:** [[20261222-083430-pano-olcum-siniri-5cdd|22.12.2026 · pano-olcum-siniri]]: tüm gömmeleri güvenilir ölçecek yöntem (örn. Base'i PANO'dan ayrı açıp aynı gömme kabuğun… · [[20261213-102120-kasa-hook-kod-haritasi-73ea|13.12.2026 · kasa-hook-kod-haritasi]]: analitik ENDPOINT için kurucu alan adı gerekli (14.12.2026: eski-02/03 zaten kapalıydı, e… · [[20261212-100801-kasa-bolme-mcp-duzeltme-6baf|12.12.2026 · kasa-bolme-mcp-duzeltme]]: arka plan tam koşuda yük altında zamanlama hâlâ gözlenmeli; Obsidian'da gözle denenmedi.
- **Son devir notları:** [[20261222-091444-saglik-skoru-sema-137b|22.12.2026 · saglik-skoru-sema]] · [[20261222-085737-rapor-merkezi-7e05|22.12.2026 · rapor-merkezi]]
- **İlgili kararlar (tahmini):** [[DECISIONS#22.12.2026 — Kasa panosu (PANO.md) ve çok görünümlü Kasa.base|22.12.2026 — Kasa panosu (PANO.md) ve çok görünümlü Kas…]] · [[DECISIONS#22.12.2026 — Grafik görünümü bir kerelik okunabilirlik tohumu|22.12.2026 — Grafik görünümü: bir kerelik okunabilirlik…]] · [[DECISIONS#21.12.2026 — Formüllü Obsidian Base eklenmedi|21.12.2026 — Formüllü Obsidian Base eklenmedi]] · [[DECISIONS#21.12.2026 — Kasa bağıntısı komşu aksiyonlar ve son devir notları|21.12.2026 — Kasa bağıntısı: komşu aksiyonlar ve son de…]] · [[DECISIONS#20.12.2026 — Gerçek Obsidian ile tuval doğrulaması, tema tuvalleri|20.12.2026 — Gerçek Obsidian ile tuval doğrulaması, tem…]]
- **Son sürümler (tahmini):** [[v1.26.0]] · [[v1.19.10]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Tuval, kapsam ve doğrulama geçmişi (20-21.12.2026)
Kod tuvali, kapsam kapısı, rehber notlar, tuval/Bases doğrulaması, gerçek Obsidian ile doğrulama, tema tuvalleri ve `src/` kapsamı ayrıntıları: [[obsidian-gecmis]]. Özet: `watch-coverage.test.cjs` kapsam kapısıdır; tuvaller `vault.mjs`'ten üretilir, `canvas.test.cjs` ve `obsidian:live` doğrular.

## Aksiyon bağıntısı (21.12.2026)
- **Komşu aksiyonlar** (`neighbourActions`, `vault.mjs`): aynı `watches` yolunu (ya da biri diğerinin klasörünü) ya da aynı `enforcedBy` testini paylaşan aksiyonlar, aksiyonun bağlantı bloğunda "Komşu aksiyonlar" satırında karşılıklı bağlanır (ağırlık: test ×2, kod ×1; en çok 4). 6'dan çok aksiyonda geçen ortaklar (kapsam kapıları gibi) sayılmaz; veri ön yazıdandır, tahmin değil. 23 aksiyon bağlandı.
- **Son devir notları:** yalnız `<!-- alan: ad -->` ile işaretli devir notları aksiyona (en yeni 3) bağlanır; "Açık" işler zaten ayrı satırda, kapalı işler de artık grafikte aksiyona bağlı.
- **Grafik görünümleri:** "Aksiyon ağı" (`[type:aksiyon]`, komşu bağları görünür) ve "Sürüm hattı" süzgeçleri MAP'e eklendi. Kasa 1.754 → 1.804 bağlantı; hâlâ tek parça, 0 yetim. Sürüm notlarına dokunulmaz (kamuya açık; bağları SURUM-HARITASI'ndan).

## Bağıntı sağlığı (21.12.2026)
- `AUDIT.md` "Kasa sağlığı" bölümüne iki satır eklendi (`linkHealth`, `vault.mjs`; salt okunur): **az bağlı notlar** (toplam bağ ≤ 4; üretilen dizinler, sürüm notları, devir notları, şablonlar hariç; en çok 8 gösterilir) ve **komşusu olmayan aksiyonlar** (ortak kod/test paylaşmayan; bilgi amaçlı, sorun sayılmaz). Amaç "bu not grafikte neden yalnız?" sorusuna erken cevap vermek.

## IPC tuvali (21.12.2026)
- **`docs/brain/IPC.canvas`** (üretilir, `vault.mjs` `buildIpcCanvas`, tema tuvallerinden biri; MAP "Çalışma alanı"nda listeli): preload köprüsü → ana süreç konuları (`electron/<konu>` başına **koddan sayılan** `ipcMain.handle/on` kanalı, en sık 4 önek, o alanı izleyen aksiyonlar) → kapılar (`ipc-guard`, `ipc-reviewed.json`). Sayılar elle yazılmaz; kanal eklenince `npm run brain` günceller ve `vault.test.cjs` toplamın güncel olduğunu denetler. `electron/` olmayan sahte kasalarda üretilmez.

## Bases canlı denetimi (21.12.2026)
- `npm run obsidian:live` artık her `.base` dosyasını gerçek Obsidian'da açar: tablo en az 1 satır çizmeli ve görünür hata kutusu olmamalı (çıkış 1 = bozuk). 8 tablonun hepsi tamam.
- **Sınır:** formül (`formulas:`) sonuçları ölçülmez; kasıtlı bozuk formül de iyi formülle aynı çıktıyı verdi. Bu yüzden kasada formüllü Base yok; bağıntı bilgisi `Aksiyonlar` ve `Test-kapsami` tablolarında düz özelliklerle (`watches`, `enforcedBy`, `reads`, `writes`) durur.
