---
action: obsidian
purpose: Projeyi Obsidian kasası olarak açmak: kurulum adımları, hazır ayarlar, bağlantı kuralları, denetim ve güvenlik sınırları
reads: [BRAIN, PROJECT, brain-maintenance, security-kvkk]
writes: [DECISIONS, STATE]
watches: [scripts/vault.mjs, scripts/vault-lib.mjs, scripts/vault-hook.mjs, scripts/check-links.mjs, .github/workflows/link-check.yml, .obsidian/, scripts/obsidian-live.mjs, docs/brain/AKIS.canvas, docs/brain/SURUM.canvas, docs/brain/GUVEN.canvas, docs/brain/KOD.canvas, docs/brain/MIMARI.md, docs/brain/SOZLUK.md, docs/brain/ONBOARDING.md, scripts/watch-owner-check.mjs, scripts/not-dogrula.mjs, scripts/pre-push.mjs, .githooks/pre-push]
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

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[PROJECT]] · [[brain-maintenance]] · [[security-kvkk]]
- **Yazar:** [[DECISIONS]] · [[STATE]]
- **Ayrıntı notları:** [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]]
- **Denetleyen testler:** `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs`
- **İzlediği kod:** `scripts/vault.mjs`, `scripts/vault-lib.mjs`, `scripts/vault-hook.mjs`, `scripts/check-links.mjs`, `.github/workflows/link-check.yml`, `.obsidian/`, `scripts/obsidian-live.mjs`, `docs/brain/AKIS.canvas`, `docs/brain/SURUM.canvas`, `docs/brain/GUVEN.canvas`, `docs/brain/KOD.canvas`, `docs/brain/MIMARI.md`, `docs/brain/SOZLUK.md`, `docs/brain/ONBOARDING.md`, `scripts/watch-owner-check.mjs`, `scripts/not-dogrula.mjs`, `scripts/pre-push.mjs`, `.githooks/pre-push` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[docs/brain/actions/audit|audit]] (test ×1) · [[brain-maintenance]] (kod ×2) · [[wiki]] (test ×1) · [[ci-cd]] (kod ×1)
- **Açık işler:** [[20261213-102120-kasa-hook-kod-haritasi-73ea|13.12.2026 · kasa-hook-kod-haritasi]]: analitik ENDPOINT için kurucu alan adı gerekli (14.12.2026: eski-02/03 zaten kapalıydı, e… · [[20261212-100801-kasa-bolme-mcp-duzeltme-6baf|12.12.2026 · kasa-bolme-mcp-duzeltme]]: arka plan tam koşuda yük altında zamanlama hâlâ gözlenmeli; Obsidian'da gözle denenmedi.
- **Son devir notları:** [[20261221-145117-kasa-baglanti-sagligi-047f|21.12.2026 · kasa-baglanti-sagligi]] · [[20261221-142029-kasa-baginti-komsu-d134|21.12.2026 · kasa-baginti-komsu]] · [[20261220-094515-obsidian-canli-tuvaller-cf84|20.12.2026 · obsidian-canli-tuvaller]]
- **İlgili kararlar (tahmini):** [[DECISIONS#21.12.2026 — Kasa bağıntısı komşu aksiyonlar ve son devir notları|21.12.2026 — Kasa bağıntısı: komşu aksiyonlar ve son de…]] · [[DECISIONS#20.12.2026 — Gerçek Obsidian ile tuval doğrulaması, tema tuvalleri|20.12.2026 — Gerçek Obsidian ile tuval doğrulaması, tem…]] · [[DECISIONS#14.12.2026 — Kasa bekçisi haftalık otonom rapor, belge gizli bilgi taraması, dış istek (KVKK) envanteri testi|14.12.2026 — Kasa bekçisi: haftalık otonom rapor, belge…]] · [[DECISIONS#14.12.2026 — Kasa açık iş / karar / sürüm → aksiyon bağlantıları, sürüm ve test haritaları, dış bağlantı denetimi|14.12.2026 — Kasa: açık iş / karar / sürüm → aksiyon ba…]] · [[karar-2026-12#13.12.2026 — Kasa hook'ları, kod→aksiyon haritası, Bases; "Açık işler" sınırı kaldırıldı|13.12.2026 — Kasa hook'ları, kod→aksiyon haritası, Base…]]
- **Son sürümler (tahmini):** [[v1.26.0]] · [[v1.19.10]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Kod tuvali, kapsam kapısı ve rehber notlar (20.12.2026)
- **`docs/brain/KOD.canvas`** (üretilir, `vault.mjs` `buildCodeCanvas`): sütunlar arayüz (`src/components|services|i18n`) → köprü (`electron-main/preload`) → ana süreç modülleri (`electron/<konu>`) → betik/CI/belge; her kutu o alanı izleyen aksiyonları bağlar, oklar IPC akışını gösterir. Kaynak aksiyon ön yazısındaki `watches`; `codeArea()` yolu alana eşler. `MAP.canvas` gibi anlam değişmedikçe yeniden yazılmaz, `sync-main` çakışmada "theirs" alıp yeniden üretir.
- **Kapsam kapısı:** `watch-coverage.test.cjs` — `electron/` altındaki her `.cjs` modülü bir aksiyonun `watches` alanında olmalı ve her `watches` kaydı var olan bir yola işaret etmeli. Bu turda 12 izlenmeyen modül (`electron/app/*`, `workspace/{fs-ipc,history,preview,search,snippets,textbuffer,wsl}`) ilgili aksiyonlara bağlandı; `updates`, `performance`, `text-buffer` aksiyonlarının hiç `watches` alanı yoktu.
- **Rehber notlar** (elle yazılır, MAP "Anlamak için" satırında): [[MIMARI]] (üç katman, modül ↔ aksiyon tablosu, güvenlik sınırları, veri akışı özeti) ve [[SOZLUK]] (proje terimleri). Sayılar ve listeler bu notlara yazılmaz; üretilen notlara ([[STATE]], [[KOD-HARITASI]]) bağlanır ki bayatlamasın.
- **Karar bağları:** yeni kayıtların sonuna "Bkz:" ile başlayan, aksiyon notlarına yol nitelikli bağlantılar (ve ilgili test adı) içeren bir satır eklenir; kasa bunu geri bağlantı olarak da gösterir.
- **Boyut disiplini:** `performance` ve `testing` 15 KB'ı geçmeden tarihli bölümler `details/performance-olcumler` ve `testing-gecmis` notlarına taşındı (eşik: 16 KB uyarı, 20 KB bölme).

## Tuval ve Bases doğrulaması (20.12.2026)
- **`canvas.test.cjs`** Obsidian'ı açmadan yakalanabilenleri denetler: JSON Canvas şeması (tekil kimlik, tür, ok uçları, taraf/renk), kutu çakışması, **metnin kutuya sığması** (`nodeHeight` tahmini; Obsidian taşan metni kırpar), kopuk kutu, tuval metnindeki wikilink bağlantılarının çözülmesi, `.base` filtre klasörlerinin varlığı ve `.obsidian/*.json` ayrıştırması, grafik renk gruplarının var olan `type` değerlerine bakması.
- **Kutu boyutu:** `vault.mjs` kutu yüksekliğini sabit yazmaz, `vault-lib.mjs` `nodeHeight(metin, genişlik)` ile hesaplar; MAP.canvas sütunlarında kutular alt alta dizilir (40 px boşluk), KOD.canvas başlıkları da aynı hesabı kullanır. Bu düzeltme önceden kırpılan 11 kutuyu (ör. "Ayrıntı ve arşiv", `src/components`) kapattı.
- **KOD.canvas okları** yalnız katman başlıkları arasındadır (köprü, IPC kanalı, testler/CI) ve iki alan içi bağ; her alana ayrı ok çizmek 10 oku üst üste bindirip okunmaz kılıyordu (ekran görüntüsüyle görüldü).
- **Gözle kontrol yöntemi:** tuvali HTML'e çevirip Chrome ile görüntü alarak yerleşim bakılabilir; gerçek Obsidian çizimi yine de aynı olmayabilir (yazı boyutu ve kaydırma payı tahmindir, bu yüzden `nodeHeight` %10 pay bırakır).

## Gerçek Obsidian ile doğrulama ve tema tuvalleri (20.12.2026)
- **`npm run obsidian:live`** (`scripts/obsidian-live.mjs`, yalnız yerel; CI'da koşmaz): kasanın **geçici kopyasını** (yalnız izlenen md/canvas/base/ayar dosyaları) ayrı profille ikinci bir Obsidian'da açar, her tuvali çizdirir, her metin kutusundaki **gerçek içerik yüksekliğini** ölçer (kırpılan kutu varsa çıkış 1), ekran görüntüsü ve `rapor.json` bırakır. Açık Obsidian'ına, kasana ve ayarlarına dokunmaz; yalnız kendi başlattığı süreci kapatır; Obsidian yoksa atlar (`OBSIDIAN_PATH` ile yol verilir). Ölçülen kutu sayısı tuvaldeki metin kutusu sayısıyla eşleşmezse hata verir (arayüz değişirse sessizce geçmez). Ağ ve veri çıkışı yok (yalnız 127.0.0.1 hata ayıklama portu).
- **Kalibrasyon:** `nodeHeight` parametreleri gerçek ölçümle uyduruldu (Obsidian 1.15.1: ~8 px/karakter, gövde satırı 24 px, başlık 32 px, iç boşluk 44 px); en dar pay +7 px, ortalama boşluk ~20 px. Obsidian yazı tipi/sürümü değişirse `obsidian:live` kırpılmayı yakalar, parametreler `vault-lib.mjs`'de.
- **Okların yeri:** yatay oklarda etiket kesilmesin diye sütunlar arası boşluk 200+ px; etiketler kısa. Katmanlar `group` düğümüdür (renkli başlık etiketi), oklar gruplar arasındadır.
- **Tema tuvalleri** (hepsi `vault.mjs` `THEME_CANVASES`'ten üretilir, anlam değişmedikçe yeniden yazılmaz, MAP.md "Çalışma alanı"nda listelenir):
  - `AKIS.canvas` — bir turun yaşam döngüsü: istem → çalışma → belgeleme → gönderim (aksiyon notlarına bağlı).
  - `SURUM.canvas` — son 4 sürümün notları (`file` düğümü, önizleme kaydırılabilir) ve yayın hattı (parça → düzey → sürüm PR'ı → etiket/Release → wiki). Sürüm çıkınca kendiliğinden kayar.
  - `GUVEN.canvas` — güvensiz arayüz → ana süreç kapıları (yol doğrulama, klasör güveni, ağ, rıza) → dış dünya; hukuki dayanak [[PRIVACY]] ve [[SECURITY]].
  - Metin içeriği kodda yazılıdır (elle bakım); bağlantıları `canvas.test.cjs` ve `brain:check` doğrular. Gizlilik tuvalindeki dış hizmet listesi PRIVACY.md ile birlikte güncellenir.

## Aksiyon bağıntısı (21.12.2026)
- **Komşu aksiyonlar** (`neighbourActions`, `vault.mjs`): aynı `watches` yolunu (ya da biri diğerinin klasörünü) ya da aynı `enforcedBy` testini paylaşan aksiyonlar, aksiyonun bağlantı bloğunda "Komşu aksiyonlar" satırında karşılıklı bağlanır (ağırlık: test ×2, kod ×1; en çok 4). 6'dan çok aksiyonda geçen ortaklar (kapsam kapıları gibi) sayılmaz; veri ön yazıdandır, tahmin değil. 23 aksiyon bağlandı.
- **Son devir notları:** yalnız `<!-- alan: ad -->` ile işaretli devir notları aksiyona (en yeni 3) bağlanır; "Açık" işler zaten ayrı satırda, kapalı işler de artık grafikte aksiyona bağlı.
- **Grafik görünümleri:** "Aksiyon ağı" (`[type:aksiyon]`, komşu bağları görünür) ve "Sürüm hattı" süzgeçleri MAP'e eklendi. Kasa 1.754 → 1.804 bağlantı; hâlâ tek parça, 0 yetim. Sürüm notlarına dokunulmaz (kamuya açık; bağları SURUM-HARITASI'ndan).

## Kapsam ve grafik (21.12.2026)
- **`src/` kapsamı:** `watch-coverage.test.cjs` artık `src/**/*.ts(x)` dosyalarını da ister (173 dosya ilgili aksiyonların `watches` alanına bağlandı; dağıtım dosya adına göre sezgiyle yapıldı, yanlış sahip görürsen satırı taşı). Böylece doc-sync sahipliği ve [[KOD-HARITASI]] arayüz tarafında da kesin.
- **Grafik:** `rehber` türü (mimari, sözlük, onboarding) kendi rengini aldı; hazır süzgeçlere "Rehberler", "Karar günlüğü" ve "Güvenlik ve gizlilik" eklendi.
- **Rehber üçlüsü:** [[MIMARI]] (büyük resim) · [[SOZLUK]] (terimler) · [[ONBOARDING]] (ilk gün); MAP'te "Anlamak için" satırında.
- **Boyut:** `ai-assistant`, `updates`, `ui-design` tarihli bölümleri `details/` altına taşındı (`ai-karar-tek-saglayici`, `updates-gecmis`, `ui-design-gecmis`); ön yazıdaki uzun `watches` satırları not boyutunu şişirir, 16 KB uyarısı ona göre izlenir.

## Bağıntı sağlığı (21.12.2026)
- `AUDIT.md` "Kasa sağlığı" bölümüne iki satır eklendi (`linkHealth`, `vault.mjs`; salt okunur): **az bağlı notlar** (toplam bağ ≤ 4; üretilen dizinler, sürüm notları, devir notları, şablonlar hariç; en çok 8 gösterilir) ve **komşusu olmayan aksiyonlar** (ortak kod/test paylaşmayan; bilgi amaçlı, sorun sayılmaz). Amaç "bu not grafikte neden yalnız?" sorusuna erken cevap vermek.
