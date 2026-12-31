---
type: ayrinti
parent: obsidian
purpose: Kasa görünümü ve doğrulama ayrıntıları: tuvaller, Bases, pano, rapor merkezi, sağlık skoru, canlı Obsidian denetimi
status: güncel
---
# Obsidian kasası: görünüm ve doğrulama ayrıntıları

> Üst aksiyon: [[actions/obsidian|obsidian]] (kurulum, kurallar, bağlantı sistemi, KVKK orada). Bu not o aksiyonun tarihli ayrıntı bölümlerini taşır (16 KB eşiği, 22.12.2026).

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

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[obsidian]]
- **Kardeş notlar:** [[kasa-skor-serisi]] · [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[obsidian-gecmis]] · [[obsidian-guncel-akis-degisiklikten-kasaya-27-12-2]] · [[obsidian-kasa-ve-beyin-iyilestirme-akisi-30-12-20]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Şablonlar, tuval gezintisi, grafik görünümleri (22.12.2026)
- **Şablonlar** (`docs/brain/sablonlar/`): aksiyon şablonuna `watches`/`enforcedBy` eklendi (boş bırakılırsa denetim "denetleyen test yok" der) ve güvenlik/KVKK bölümü; ayrıntı şablonunda `parent: aksiyon-adi` yer tutucusu (gerçek bir aksiyona benzemez, yanlış kalırsa `brain:check` yakalar); karar şablonuna "Geri dönüş" ve KVKK satırı; yeni `sablon-devir-notu` ve `sablon-surum-parcasi`. Şablonlar yoksa oluşturulur, var olan dosya ezilmez.
- **Tuval gezintisi**: her tuvalin sol üstünde "Tuvaller" kutusu (`nav-tuvaller`) diğer tuvallere bağlar, kendine bağlamaz; kenarlar hedef düğümün rengini alır (`decorateCanvas`). Gezinti kutusu okla bağlanmaz (canvas testi muaf tutar).
- **Grafik**: `path:docs/brain/sablonlar` için renk grubu (a3e635) ve iki görünüm: "Şablonlar ve gelen kutusu", "Sağlık ve denetim".
- **Etkinlik çubuğu** `src/components/ActivityBar.tsx`'e taşındı (App.tsx bölmesi, ayrıntı: ui-design).
- **Örtülü pencere (22.12.2026):** tekrarlayan "kırpılır h:0" ve donan ekran görüntüsünün asıl nedeni yük değil, Chromium'un başka pencerenin altında kalan ölçüm penceresini çizmeyi durdurmasıydı. `obsidian-live.mjs` artık `--disable-backgrounding-occluded-windows`, `--disable-renderer-backgrounding`, `--disable-background-timer-throttling` ve `--disable-features=CalculateNativeWinOcclusion` ile açar; bu bayraklarla art arda tam koşu 28/28 temiz.
