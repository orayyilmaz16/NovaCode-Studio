---
tags: [yol-haritasi, kasa]
type: rehber
---
# Kasa, grafik ve proje beyni yol haritası

> Elle yazılır (üretilmez). Amaç: Obsidian grafiği, tuvaller, tablolar, belge toplama ve proje beyni **tek tek, sırayla, her adımı ölçerek** geliştirilsin. Mevcut durum: [[PANO]] · giriş [[MAP]] · kurallar [[actions/obsidian|obsidian]] · tarihçe [[obsidian-gorunum-ve-dogrulama]] · bekçi [[obsidian-bekci]]. Başlangıç ölçümü (31.12.2026): 430 not, 47 aksiyon, 8 tuval, 9 Base dosyası (Kasa.base 11 görünüm), 15 grafik renk grubu, sağlık skoru 90/100, 368 test.

## Nasıl ilerlenir
1. Sıradaki **işaretsiz** maddeyi seç (dalga sırası aşağıda). Sohbette yalnız kimliği yaz: "G3'ü yap".
2. Her madde ayrı PR: aksiyon notunu oku → küçük değişiklik → test → `npm run brain` → `npm run brain:check` → grafik/tuval/Base değiştiyse `npm run obsidian:live` → changelog (görünür değişiklikse) + devir notu → birleşince kutuyu işaretle ve en alttaki günlüğe satır ekle.
3. Efor: **S** ≤ yarım gün, **M** 1–2 gün, **L** 3+ gün. Risk: **d** düşük (yalnız okur/üretilen), **o** orta (kural/test/üreteç değişir), **y** yüksek (kullanıcı verisi ya da geri alması zor).
4. Kural: üretilen dosyalara (`STATE`, `LOG`, `AUDIT`, `MAP`, `PANO`, `KOD-HARITASI`) elle yazılmaz; yeni üretilen belge `scripts/vault.mjs` ya da `scripts/brain.mjs` üreticisine eklenir ve GENERATED listelerine (hook, doc-sync, vault regex'leri) girer.
5. Bu dosyadaki örnekler çift köşeli parantezle bağlantı yazmaz (denetim bunları gerçek bağlantı sayar).

## Dalga 1: Ölç ve temizle (hızlı, risksiz)
- [x] **O1** Açık iş listesini temizle: bitmiş `kasa-dilim-1..5` devir notlarındaki bayat "Açık:" satırlarını `npm run durum:dogrula` ile kapat (oturum başı hook'u 6 bitmiş işi hâlâ gösteriyor). *S · d* — **Bitti 31.12.2026:** 5 bitmiş `kasa-dilim` notunda `Açık:` kapatıldı (kalıcı çözüm P10).
- [x] **O2** Yaklaşan boyutlar (≥ 16 KB, 11 not: performance 19, is-yuku-7-tur 19, updates 18, eklenti-api-tasarimi 18, obsidian 17, ci-cd 17, ai-assistant 17 …): `kasa-split.mjs` ile sırayla böl; skor −10 cezasını kaldırır. *M · d* — **Bitti 31.12.2026:** 6 aksiyon bölündü (performance, updates, obsidian, editor-tools, ci-cd, agent-board). Kalan yaklaşanlar: ui-design, ai-assistant (taşınacak büyük bölüm yok), is-yuku-7-tur, eklenti-api-tasarimi (ayrıntı notları, aracın kapsamı dışı).
- [x] **O3** `obsidian.md` içindeki "16 renk grubu" yanlışı: `graph.json` gerçekte 15 grup; not düzelt. Sayıları elle yazmak yerine üretilen bloğa al (bkz. P8). *S · d* — **Bitti 31.12.2026:** Notlarda yanlış sayı kalmamıştı; kalıcı çözüm olarak AUDIT'e koddan sayılan "Kasa ölçümü" satırı eklendi (renk grubu sayısı dahil).
- [x] **O4** Komşusu olmayan 6 aksiyon (analytics, doc-sync, lsp, merge-conflicts, sync-deploy, testing): ortak kod/test ilişkisi ya da gerekçe notu ekle. *S · d* — **Bitti 31.12.2026:** 6 aksiyona ön yazıda `komsu-gerekce` yazıldı; bekçi bunları ayrı sayar.
- [x] **O5** Başlangıç ölçüm tablosunu `docs/brain/` altında otomatik üret (skor, not/bağlantı sayısı, tuval/Base sayısı, grafik açılış süresi `obsidian:live`'dan) ve sonraki her maddeden önce/sonra karşılaştır. *M · d* — **Bitti 31.12.2026:** AUDIT "Kasa ölçümü" satırı (aksiyon, ayrıntı, tuval, Base, renk grubu, test). Grafik açılış süresi `obsidian:live` çıktısında kalır, AUDIT'e girmez (CI'da Obsidian yok).
- [x] **O6** `.obsidian/graph.json`'daki Obsidian kaynaklı `scale` gürültüsü: `vault.mjs` karşılaştırmasında görünüm alanlarını (`scale`, `close`) yok say (auto-commit zaten yok sayıyor, ama `brain` farkı "kirli" gösteriyor). *S · d* — **Bitti 31.12.2026:** Zaten karşılanıyor: `graphViewOnly` (auto-commit) görünüm gürültüsünü yok sayar, testi var.
- [x] **O7** Dizin hijyeni raporu: boş klasör (`notlar/taslaklar`), sahipsiz `.base`/`.canvas`, hiçbir yerden bağlanmayan ek dosyalar. *S · d* — **Bitti 31.12.2026:** `dirHygiene` + AUDIT "Dizin hijyeni" satırı + `dir-hygiene.test.cjs`.

## Dalga 2: Grafik görünümü
- [x] **G1** Grafik süzgeç kitaplığı: `MAP.md` "Grafik görünümleri" listesine yeni arama dizileri ekle: Güvenlik/KVKK, CI ve iş akışı, Test, Sürüm, Karar, Açık işler, Bayat, Yetim. Üreteç `GRAPH_VIEWS`. *S · d* — **Bitti 31.12.2026:** 4 yeni süzgeç (CI ve iş akışı, Test ve kapsam, Açık işler, Sürüm ve yayın); Bayat ve Yetim süzgeç değil, MAP'te Bakım tablosu ve "Yetim" ayarı olarak anlatıldı.
- [x] **G2** Etiket standardı: ön yazı `tags` için kapalı sözlük (güvenlik, kvkk, performans, ci, arayüz, ai, git, eklenti, sürüm); `graph.json` renk gruplarına etiket sorguları; `showTags` açma kararı (gürültü ölçülür). *M · o* — **Bitti 31.12.2026:** Kurucu onayıyla. Kapalı sözlük `TAG_VOCAB` (kasa-sema): `tags` sözlükte ya da aksiyon adı biçiminde olmalı. `showTags` açılmadı (ölçülmedi).
- [x] **G3** Hub gürültüsü: `STATE` "Md haritası" ve benzeri 400+ bağlantılı notlar grafiği saç yumağına çeviriyor. Önce ölç (en çok bağlı 10 not), sonra o bağlantıları düz metne çevirip grafiğin **tek parça** kaldığını `brain:check` ile doğrula. *M · o* — **Bitti 31.12.2026:** Ölçüldü: MAP (413 bağ), STATE (246), SURUM-HARITASI (186), VERSIONS (148); ilk 10 merkez kenarların %38'i. Bağlantı KALDIRILMADI (tek parça garantisi); onun yerine "Hub'sız sade grafik" süzgeci eklendi. Bağlantı kaldırma ayrı kurucu kararı. — **Kurucu onayıyla 31.12.2026:** STATE md haritası düz metne çevrildi (230 bağlantı kalktı, grafik tek parça kaldı). MAP, SURUM-HARITASI, VERSIONS bilerek bağlantılı kaldı (not gezinmesi buna dayanır).
- [x] **G4** Yerel grafik rehberi: bir not açıkken derinlik 1–2 yerel grafik kullanımı; ONBOARDING'e "ilk gün" yanına 3 satır. *S · d* — **Bitti 31.12.2026:** ONBOARDING'e "Grafikte yönelmek" 3 satır.
- [x] **G5** Renk erişilebilirliği: 15 grup için kontrast ve renk körlüğü denetimi (üreteç testi: komşu gruplar yeterince ayrışmalı); `nova-kasa.css` ile uyum. *S · d* — **Bitti 31.12.2026:** `graph-views.test.cjs`: koyu temada ≥ 3:1, açık temada ≥ 1,3, çift ayrışma ≥ 40. Bulgu: harita grubu beyazdı (açık temada kontrast 1,0); gök mavisi yapıldı. Açık temada ayrinti, rehber, karar, sablonlar soluk kalıyor (≥ 1,5); koyu tema birincil.
- [x] **G6** Grafik başarım bütçesi: not sayısı 600'ü geçince arşiv klasörlerini (`decisions/`, `details/` eski) `userIgnoreFilters`'a önerir; `obsidian:live` grafik açılış süresini ölçüp eşiğe bağlar. *M · o* — **Bitti 31.12.2026:** AUDIT "Grafik bütçesi" satırı (445/600 not, hub payı %38/%45) + test.
- [x] **G7** Bağlantı kalitesi: aksiyon → ayrıntı → test → karar üçgeninde eksik kenarı bulan rapor (az bağlı not sayısı bütçesi zaten 24/14). *M · d* — **Bitti 31.12.2026:** AUDIT "Bağlantı üçgeni" satırı: kararda anılmayan 4/47, ayrıntısı olmayan 24/47, testsiz 0/47.
- [ ] **G8** *(ertelendi: tuval içeriği git tarihine bağlı olur, her PR'da değişen üretilmiş dosya = gürültü; Base görünümü D2 aynı işi görüyor)* "Bu hafta" tuvali: son 7 günde değişen notların üretilen tuvali (Base görünümünün görsel eşi), tuval kutu sınırı ≤ 60. *M · d*
- [x] **G9** Grafik zamanlı görünüm: karar arşivi için ay bazlı alt grafik süzgeçleri (`karar-2026-12` …). *S · d* — **Bitti 31.12.2026:** Her karar arşivi ayı için MAP'te `file:karar-YYYY-AA` satırı (arşiv eklenince kendiliğinden)
- [x] **G10** Görev tabanlı odak setleri: sürüm çıkarma, yeni özellik, hata ayıklama, güvenlik incelemesi için hangi grafik süzgeci/tuval açılır (tek tablo, `MAP`'e bağlı). *S · d* — **Bitti 31.12.2026:** MAP "Göreve göre odak" tablosu (6 görev); `FOCUS_SETS`, süzgeç, tuval ve tablo adları testle sınanır.

## Dalga 3: Tuvaller
- [x] **C1** KVKK veri akışı tuvali (üretilen): veri → modül → 3. parti/aktarım → saklama; kaynak: `egress-scan` envanteri + analitik ayarı. İnsan hukuk onayı notu zorunlu. *L · o* — **Bitti 31.12.2026:** `VERI.canvas` (dış istek konakları türüne göre, izin listesinden). Taslaktır; hukuki sebep, saklama ve yurt dışı aktarım değerlendirmesi kurucu onayıyla `security-kvkk` tablosunda kalır, tuval bunu açıkça yazıyor.
- [x] **C2** İş akışı tuvali (üretilen): 32 workflow, tetikleyici → iş → çıktı/gizli anahtar adı (değer yok); kaynak `.github/workflows/*.yml`. *M · d* — **Bitti 31.12.2026:** `ISAKISI.canvas`: 33 iş akışı, 3 sütun, gizli anahtarın yalnız adı (`workflowInfo`).
- [x] **C3** Bot PR hattı tuvali: auto-release, runtime-watch, dep-autopilot, test-weights, docker, auto-fix, dep-advisory (hangi belirteç, hangi kontrol tetiklenir). *M · d* — **Bitti 31.12.2026:** `BOT.canvas`: PR açan/birleştiren 8 iş akışı, belirteç türüne göre (RELEASE_TOKEN 3, GITHUB_TOKEN 5) ve zorunlu kontroller.
- [ ] **C4** *(ertelendi: elle yazılan tuval, araç/onay/IPC zinciri için ayrı tasarım gerekir)* Ajan akışı tuvalini (AKIS) araç → onay → IPC → güvenlik doğrulaması zinciriyle genişlet. *M · o*
- [x] **C5** Karar zaman çizelgesi tuvali (ay satırları, konu renkleri; `DECISIONS` + arşiv). *M · d* — **Bitti 31.12.2026:** `KARAR.canvas`: ay başına karar sayısı ve en yeni 6 başlık (`decisionMonths`).
- [ ] **C6** *(kısmen var: kutu çakışması `canvas.test.cjs`'te statik sınanıyor; ok kesişimi ölçümü kaldı)* Tuval düzen denetimi: kutu çakışması ve ok kesişimi ölçümü `obsidian:live`'a eklenir (şimdi yalnız kırpılma ölçülüyor). *M · o*
- [x] **C7** Tuval bütçesi testi: düğüm ≤ 60, kenar ≤ 120, her düğümün hedefi var (doc-audit zaten ölü düğümü sınar). *S · d* — **Bitti 31.12.2026:** `canvas-budget.test.cjs`: her tuval ≤ 60 düğüm, ≤ 120 ok, gizli anahtar/IP kalıbı yok; ayrıştırıcılar test edilir.
- [ ] **C8** *(ertelendi: `obsidian:live` çıktısı geçici klasördedir, kalıcı arşiv ayrı karar ister)* Tuval ekran görüntüleri (`obsidian:live --out`) sürüm başına yerel arşive; yalnız yerel, repoya girmez. *S · d*
- [ ] **C9** *(ertelendi: `layoutColumns`/`edgeOf` zaten ortak; dosyayı taşımak risk, kazanç az)* Tuval üreteç yardımcıları tek modülde (düğüm yerleşimi, renk, kenar); yeni tuval = tek küçük dosya + test. *M · o*

## Dalga 4: Tablolar (Bases)
- [ ] **T1** *(P10'a bağlandı: `Açık:` metni Base'te süzülemez, devir notu üreteci ön yazı yazmadan olmaz)* "Açık işler" görünümü: `durum.d` notlarındaki `Açık:` satırları ön yazıya `open: true/false` olarak yazılırsa tablo olur (devir notu üreteci). *M · o*
- [x] **T2** "Karar zaman çizelgesi": arşiv + güncel kararlar ay/konu gruplu. *S · d* — **Bitti 31.12.2026:** `Kasa.base` 12. görünüm: güncel DECISIONS + arşivler, yeniden eskiye (`obsidian:live` 4 satır).
- [x] **T3** "Wiki TR↔EN eşi" tablosu (çift sayfa, son değişiklik farkı). *S · d* — **Bitti 31.12.2026:** Kurucu onayıyla. `katalog/WIKI-ESLERI.md`: 10 çiftte satır/başlık sayısı ve "başlık farkı" uyarısı (Home ↔ Home-EN işaretlendi). Son değişiklik farkı yok (git geçmişi gerekir).
- [x] **T4** Kod alanı × test kapsam matrisi (aksiyon, izlenen yol sayısı, test sayısı). *M · d* — **Bitti 31.12.2026:** Zaten vardı: "Test kapsamı" görünümü `enforcedBy` ve `watches` sütunlarını gösterir; testle sabitlendi. Sayı sütunu formül ister (T7 yasaklar), bu yüzden listeler gösteriliyor.
- [x] **T5** Boyut bütçesi görünümü (kalan KB, bölünme tarihi tahmini). *S · d* — **Bitti 31.12.2026:** `Kasa.base` 13. görünüm: 14 KB üstü aksiyon/ayrıntı, büyükten küçüğe (`obsidian:live` 23 satır).
- [ ] **T6** *(F5'e bağlandı: `verified` alanı yok)* Doğrulama tarihi görünümü (F5'ten sonra): 180 günden eski `verified`. *S · d*
- [x] **T7** Kural korunur: Base'te formül yok (bozuk formül aynı çıktıyı veriyor, ölçülemiyor); yeni görünüm = `obsidian:live` ile satır ve hata denetimi. *S · d* — **Bitti 31.12.2026:** `base-views.test.cjs`: formül yok, görünüm adları tekil, dosya = tohum.
- [x] **T8** PANO'da her tablonun yanında tek satır amaç ve "ne zaman bakılır" notu. *S · d* — **Bitti 31.12.2026:** `BASE_PURPOSE`: PANO'da her tablonun altında "amaç + Ne zaman" satırı (test sınar).

## Dalga 5: Ön yazı şeması (kasa dili)
- [x] **F1** Ortak alanlar: `status` (taslak, güncel, bayat, arşiv), `area`, `risk` (d/o/y), `kvkk` (yok/var), `verified` (GG.AA.YYYY). **Kişi adı alanı yok** (KVKK: rol yazılır, ad yazılmaz). *S · o* — **Bitti 31.12.2026:** `scripts/kasa-sema.mjs` `SCHEMA`: status, risk, kvkk, verified (GG.AA.YYYY), area; hepsi isteğe bağlı. Kişi adı alanları (owner, author, sahip, yazar …) YASAK ve testle sınanır.
- [x] **F2** Şema doğrulama testi: izinli değerler, zorunlu alanlar (aksiyon/ayrıntı/karar), `PROPERTY_TYPES` ile uyum. *M · o* — **Bitti 31.12.2026:** `validateFm` + `checkSchema` (gerçek kasa 190 not, 0 hata) + `kasa-sema.test.cjs`; AUDIT "Ön yazı şeması" satırı.
- [x] **F3** Toplu ön yazı ekleme betiği: önce `--dry-run` raporu, sonra `--apply`; **onay ister** (430 dosyaya dokunur). *M · y* — **Bitti 31.12.2026:** `npm run kasa:sema-ekle` yazıldı ve DENEME modunda doğrulandı (179 nota `status: güncel` eklenecek). `--apply` ÇALIŞTIRILMADI: 179 dosyaya toplu yazma kurucu onayı bekliyor. — **Uygulandı 31.12.2026 (kurucu onayıyla):** 180 nota `status: güncel` eklendi (`--apply`).
- [x] **F4** `.obsidian/types.json` üretecini yeni alanlarla genişlet (liste/tarih/onay kutusu türleri). *S · d* — **Bitti 31.12.2026:** `PROPERTY_TYPES` + `.obsidian/types.json` yeni alanlarla yenilendi (hepsi metin; tarih GG.AA.YYYY olduğu için Obsidian tarih türü kullanılmadı).
- [x] **F5** Bekçi: `verified` 180+ gün → "içerik hâlâ doğru mu?" (şimdi yalnız koda göre bayatlık var). *S · d* — **Bitti 31.12.2026:** `verifyDue`: `verified` (ya da eski `doğrulandı` işareti) 180 günden eski notlar, AUDIT "Doğrulama tarihi" satırı.
- [x] **F6** `status: bayat` işaretli notları Base ve grafikte soluklaştır (renk grubu + CSS). *S · d* — **Bitti 31.12.2026:** Grafikte `[status:bayat]` ilk renk grubu (kurşun gri); `status: bayat` işaretli not hemen ayrışır. Henüz işaretli not yok.
- [x] **F7** `docs/brain/sablonlar/` şablonlarını yeni ön yazı alanlarıyla güncelle; şablonlardan üretilen not şema testini geçmeli. *S · d* — **Bitti 31.12.2026:** `sablon-aksiyon` ve `sablon-ayrinti` şablonları `status: güncel` taşır; test sınar.

## Dalga 6: Belge toplama (üretilen katalog belgeler)
Hepsi koddan üretilir, elle yazılmaz; değer/anahtar/e-posta içermez.
- [x] **D1** `docs/brain/WORKFLOWS.md`: 32 iş akışının adı, tetikleyicisi, izinleri, gizli anahtar **adları**, zaman aşımı, zamanlaması (cron çakışma uyarısı). *M · d* — **Bitti 31.12.2026:** `katalog/WORKFLOWS.md`: 33 iş akışı, tetik, cron, zaman aşımı, gizli anahtar ADLARI, zamanlama çakışması bölümü.
- [x] **D2** `docs/brain/BETIKLER.md`: npm betikleri + `scripts/*.mjs|cjs` amacı (dosyanın ilk yorum satırı), hangi aksiyon sahip. *M · d* — **Bitti 31.12.2026:** `katalog/BETIKLER.md`: tüm npm betikleri ve `scripts/` dosyaları (ilk yorum satırı, sahibi aksiyon).
- [x] **D3** `docs/brain/TESTLER.md`: 368 test, amaç (ilk yorum), koruduğu aksiyon, tipik süre (`run-tests` süre geçmişi). *M · d* — **Bitti 31.12.2026:** `katalog/TESTLER.md`: tüm test dosyaları (amaç, koruduğu aksiyon). Koşu süresi bilerek yok (her koşuda değişir, belge gürültüsü olur).
- [x] **D4** IPC referansı: kanal → işleyici → doğrulama (yol/URL/boyut) → test; mevcut `IPC.canvas`'ın metin eşi, `STATE` IPC bölümünü taşır. *L · o* — **Bitti 31.12.2026:** Kurucu onayıyla. `katalog/IPC-REFERANS.md`: STATE'ten taşındı (kanallar konuya göre gruplu). Kanal→işleyici→doğrulama→test sütunları yok, yalnız kanal listesi.
- [x] **D5** Ayar referansı: ayar anahtarı, tür, varsayılan, hangi ekranda; `STATE` "Ayarlar" bölümünü taşır. *M · d* — **Bitti 31.12.2026:** Kurucu onayıyla. `katalog/AYARLAR.md`: ayar tablosu STATE'ten taşındı (tek kaynak `settingsSchema.json`).
- [x] **D6** Ortam değişkeni envanteri (`NOVA_*`, CI): ad, nerede okunur, amaç; değer yok. *M · d* — **Bitti 31.12.2026:** `katalog/ORTAM.md`: koddaki `process.env` adları ve iş akışı `vars.*` adları, değer yok.
- [x] **D7** KVKK veri envanteri taslağı: veri türü → modül → amaç → hukuki sebep → saklama → yurt dışı aktarım. **Taslaktır, hukuki onay kurucudan**; kaynak: `egress-scan`, analitik, eşitleme sunucusu. *L · y* — **Bitti 31.12.2026:** Kurucu onayıyla. `details/kvkk-veri-envanteri-taslak.md` (status: taslak): 11 veri akışı, önerilen hukuki sebep, saklama, yurt dışı; 6 açık hukuk sorusu. **Hukuki onay hâlâ kurucu/danışmanda.**
- [x] **D8** Bağımlılık ve lisans envanteri (package.json + SBOM bağlantısı), lisans uyumsuzluğu denetimi. *M · d* — **Bitti 31.12.2026:** `katalog/LISANS.md`: 38 doğrudan bağımlılık, lisans dağılımı, copyleft uyarısı (yok). Kurulu `node_modules` ister; yoksa üretilmez. Hukuki görüş değildir.
- [x] **D9** i18n kapsama raporu: modül başına anahtar sayısı, eksik dil 0, en uzun metinler (taşma riski). *S · d* — **Bitti 31.12.2026:** `katalog/I18N-KAPSAMA.md`: 51 sözlük × 8 dil sayıları, tutarsızlık işareti; kesin denetim `i18n.test.cjs`. En uzun metin/taşma riski ölçümü yapılmadı.
- [x] **D10** Analitik olay sözlüğü (ad, tetikleyici, rıza koşulu, alanlar): rıza dışı olay olmadığını sınar. *M · o* — **Bitti 31.12.2026:** `katalog/ANALITIK.md`: olay adları koddan, rıza kapısı koddan doğrulanır.
- [x] **D11** Sözlük adayları: notlarda sık geçip `SOZLUK`'ta olmayan terimleri listeler. *S · d* — **Bitti 31.12.2026:** Kurucu onayıyla. `kasa:stil` D11 satırı: ≥ 6 notta geçen, SOZLUK'ta olmayan `kod` terimleri (bilgi, sezgisel; SOZLUK'a ekleme elle).
- [x] **D12** Üretilen kataloglara "son üretim" damgası; bayat (kodla uyumsuz) katalog `brain:check`'te hata (`docs:check` kalıbı). *S · o* — **Bitti 31.12.2026:** Yapıldı: `kaynak-ozeti` (girdi SHA-256) + `npm run katalog:check`, `brain:check`'te hata (tarih damgası yerine içerik özeti; deterministik).
- [x] **D13** Aksiyon kimlik kartları (üretilen, aksiyon başına tek sayfa): izlenen kod, testler, iş akışları, tuval, son karar. Ajan tek dosyadan okur (P2 ile birlikte). *M · d* — **Bitti 31.12.2026:** `katalog/AKSIYON-KARTLARI.md`: 47 aksiyon, izlenen kod/test/ayrıntı sayıları (tek tablo).

## Dalga 7: Proje beyni (ajan bağlamı)
- [x] **P1** `BRAIN.md` başına "ilk 5 dakika" tek sayfa özeti (yeni oturum için asgari okuma). *S · d* — **Bitti 31.12.2026:** BRAIN.md başında "İlk 5 dakika" bölümü (5 adım, `npm run beyin` ve NEREDE bağlantılı).
- [x] **P2** Her aksiyon notunda ilk 12 satır = özet (amaç, 3 kural, ilgili test); test bunu sınar. Ajan çoğu işte yalnız bu parçayı okur. *M · o* — **Bitti 31.12.2026:** Kural testle sabitlendi (`kasa-stil.test.cjs`): amaç 20–220 karakter, başlık ilk 3 satırda, `enforcedBy` dolu. 47 aksiyonun hepsi zaten uyuyordu.
- [x] **P3** Bağlam bütçesi raporu: "şu işi yapmak için okunacak notların toplam KB/token tahmini" (AUDIT'e). *M · d* — **Bitti 31.12.2026:** AUDIT "Bağlam bütçesi": sabit okuma 12 KB, ortanca aksiyon 12,7 KB, tipik başlangıç ≈ 6.400 jeton; en büyükler listelenir.
- [x] **P4** `npm run beyin -- <alan>`: aksiyon + ilgili kararlar + testler + izlenen kod yollarını sırayla basar (`karar.mjs` genişlemesi). *M · d* — **Bitti 31.12.2026:** `npm run beyin -- <aksiyon>` (`scripts/beyin.mjs`): amaç, önce oku/bitince yaz, ayrıntı, izlenen kod, test, ilgili 6 karar. Kısmi ad eşleşir, belirsizse öneri verir.
- [x] **P5** `STATE` küçültmenin ikinci adımı: IPC/Ayarlar bölümleri D4/D5'e taşınınca `STATE` ≤ 30 KB. *M · o* — **Bitti 31.12.2026:** Kurucu onayıyla. STATE 72 KB → 11 KB: Ayarlar, IPC ve md haritası `katalog/` belgelerine taşındı, STATE'te özet + işaretçi.
- [ ] **P6** `LOG.md` sürüm bazlı özet (tur günlüğü yerine v1.x özetleri); ham günlük arşive. *M · o*
- [x] **P7** Karar kaydına zorunlu `[konu]` etiketi + `vault:topics` dizinini bunla besle. *S · o* — **Bitti 31.12.2026:** Kurucu onayıyla. 245 karar başlığına `[konu]` etiketi eklendi (`npm run karar:etiket`, konu sözlüğü 11 + genel); testle etiketsiz başlık kalmaması denetlenir. Otomatik seçim sezgiseldir, yanlış konu elle düzeltilebilir.
- [x] **P8** Çelişki bulucu: aynı sayı farklı notlarda farklıysa (test sayısı, aksiyon sayısı) uyar; değişken sayıları üretilen bloğa taşı (O3, O5 ile). *M · o* — **Bitti 31.12.2026:** `numberDrift` (canlı belgelerde "N aksiyon/tuval/iş akışı"), AUDIT satırı ve test: şu an 0 tutarsızlık. Tarihli ayrıntı/karar notları geçmiş sayı içerebileceği için taranmaz.
- [ ] **P9** *(ertelendi: iş akışı değişikliği ve otomatik PR açma, ayrı onay ister)* Bekçi taslağını PR'a çevir: bölünecek not için `kasa-split` çıktısını hazır PR olarak öner (birleştirme **onayla**). *M · o*
- [x] **P10** Devir notu yaşam döngüsü: `Açık:` kapanış koşulu (`--dogrula`) zorunlu; bitmiş iş kendiliğinden kapanır (O1'in kalıcı çözümü). *M · o* — **Bitti 31.12.2026:** Kısmen: `durum:add` artık `Açık:` var ama `--dogrula` yoksa UYARI verir (zorunlu kılmak mevcut komut akışını kırar). Kapanış koşulu olmayanlar AUDIT'te ve 14 gün sonra "bayat" olarak zaten görünür.
- [x] **P11** Not yazım kılavuzu (kısa sade Türkçe, tarih GG.AA.YYYY, tutar 1.250 ₺, gizli bilgi yok) + denetim: ISO tarih (2026-12-30) ve düz anahtar/e-posta kalıbı yakalama. *M · o* — **Bitti 31.12.2026:** `styleFindings`: el yazısı notlarda ISO tarih, e-posta, anahtar kalıbı; çıta 0 (testle). Bulunan 2 ISO tarih düzeltildi. Yazım kılavuzu NEREDE değil `ONBOARDING`/`CLAUDE.md` kurallarındadır.
- [x] **P12** "X nerede?" sık sorular dizini (SOZLUK genişlemesi): komut, dosya, aksiyon eşlemesi; bekçi eksik terimi bildirir (D11 ile). *S · d* — **Bitti 31.12.2026:** `docs/brain/NEREDE.md`: 16 satırlık "X nerede?" dizini; her komut/yol/aksiyon/tuval testle gerçek mi diye denetlenir.

## Dalga 8: Uygulama içi beyin gezgini v2 (NovaCode içinde, salt okunur, yerel)
Mevcut: palet "Proje beyni", arama, bağlantı gezintisi, Editörde aç. Hepsi yazma/ağ/analitik **olmadan**.
- [x] **E1** Tam metin arama (bellek içi, not başına 256 KB sınırı, ilk açılışta tembel dizin). *M · d* — **Bitti 31.12.2026:** Gezgin: ad/yol + gövde araması; notlar ilk aramada ya da ilk not açılışında tembel okunur (12'şerli gruplar, not başına 256 KB, yalnız bellek). Küçük harfli dizin bir kez kurulur.
- [x] **E2** Geri bağlantılar paneli (bu notu kimler anıyor). *M · d* — **Bitti 31.12.2026:** Notun altında "Bu notu anan notlar" (en çok 30; gömme ve kendine bağlantı sayılmaz).
- [x] **E3** Son açılanlar ve sabitlenenler (yalnız yerel ayar; KVKK: sunucuya gitmez). *S · d* — **Bitti 31.12.2026:** Üstte "Sabitlenenler" ve "Son açılanlar" (yalnız not yolu, `localStorage` `nova.brain.*`; sunucuya gitmez, ekranda belirtilir; bozuk veri ayıklanır).
- [ ] **E4** *(ertelendi: SVG grafik ayrı dilim)* Mini bağlantı grafiği (SVG, derinlik 1, ≤ 40 düğüm; canvas/HTML yok). *L · o*
- [ ] **E5** *(ertelendi: açık dosya bilgisi için App/palet bağlantısı gerekir)* "Bu dosya için notlar": açık editör dosyasına göre `KOD-HARITASI` eşlemesi (bağlam menüsü + palet). *M · d*
- [x] **E6** Klavye gezinmesi ve erişilebilirlik denetimi (axe), RTL (Arapça) düzen kontrolü, 8 dil metin taşması. *M · d* — **Bitti 31.12.2026:** Kısmen: içindekiler `nav` etiketi, sabitle `aria-pressed`, liste `aria-current`, RTL için `paddingInlineStart`; arama kutusu etiketi güncellendi. axe taraması ve 8 dilde taşma ölçümü yapılmadı.
- [ ] **E7** *(ertelendi: 226 notta liste hızlı; 400 üstünde gerekirse)* 400 not üstü için liste sanallaştırma + ilk açılış süre bütçesi (`perf` testi). *M · o*
- [x] **E8** "Beyin iskeleti kur" sihirbazı (yeni projeye `docs/brain` oluşturur): **yazma içerir, ayrı onay ister**. *L · y* — **Bitti 31.12.2026:** Kurucu onayıyla. `npm run beyin:iskele -- <klasör>`: varsayılan deneme, `--apply` yazar; `docs/brain` varsa durur, sembolik bağda durur, sabit dosya listesi. Arayüz sihirbazı yapılmadı (yazma içeren IPC eklenmedi).
- [x] **E9** Gezgin not görünümü: uzun notlarda başlık anahatı (içindekiler), tablo ve görev listesi çizim kontrolü. *M · d* — **Bitti 31.12.2026:** Not başında başlık anahattı (3+ başlıkta, 3 düzey, kod bloğu atlanır). Tablo/görev listesi çizimi mevcut Markdown bileşenine bağlı, ayrıca ölçülmedi.

## Dalga 9: Kullanıcı belgeleri ve wiki
- [ ] **W1** *(ertelendi: e2e ekran görüntüsü altyapısı gerekir)* Wiki ekran görüntüleri: e2e ile üret (yerel), sürüm başına tazele. *L · d*
- [ ] **W2** *(ertelendi: görünür değişiklik ↔ wiki eşlemesi sezgisel, yanlış alarm riski)* "Neler yeni" ↔ `changelog.d` tutarlılık testi (görünür değişikliğin wiki karşılığı var mı). *M · d*
- [x] **W3** `README` özellik listesi ↔ aksiyon listesi tutarlılığı (`docs:check` kapsamını genişlet). *S · d* — **Bitti 31.12.2026:** `belge-tutarlilik.test.cjs`: README'deki her `npm run` komutu `package.json`'da var; kasa/belge komutları README tablosunda (yeni `beyin`, `katalog`, `kasa:stil` satırları eklendi). Özellik listesi ↔ aksiyon eşlemesi yapılmadı (metin serbest).
- [x] **W4** `SECURITY.md` ↔ güvenlik aksiyonu ↔ test eşlemesi tablosu. *M · d* — **Bitti 31.12.2026:** Yeni üretilen `docs/brain/katalog/GUVENLIK-ESLEME.md`: SECURITY.md "Otomatik korumalar" maddeleri ↔ anılan kod yolu/IPC kanalı ↔ onu anan testler (sezgisel; eşleşmeyen madde eksik demek değildir). Madde sayısı SECURITY.md ile testle eşitlenir.
- [x] **W5** Katkı rehberi: "yeni aksiyon / yeni üretilen belge nasıl eklenir" 1 sayfa (TR+EN). *S · d* — **Bitti 31.12.2026:** CONTRIBUTING.md'de TR+EN "Yeni aksiyon ya da üretilen belge eklemek" (4 adım); anılan kayıt dosyalarının varlığı testle denetlenir.
- [x] **W6** Wiki gizlilik sayfası ↔ kodun dış istek envanteri (`egress-scan`) otomatik tutarlılık testi. *M · d* — **Bitti 31.12.2026:** Test: wiki gizlilik sayfalarındaki (TR+EN) her adres envanterde var; envanterdeki her `istek` konağı sayfalarda anılır. Test gerçek bir eksiği buldu: `electronjs.org` ve `openvsx.eclipsecontent.org` wiki'ye eklendi.

## Dalga 10: Süreç ve sürdürme
- [x] **S1** Kasa skoru hedefi ≥ 95 ve zaman serisi (git geçmişinden, haftalık); PR'da skor düşüşü uyarısı (kapı değil, bilgi). *M · d* — **Bitti 31.12.2026:** Kurucu onayıyla. `npm run kasa:skor` (hedef ≥ 95) ve `-- --kaydet` haftalık zaman serisi (`details/kasa-skor-serisi.md`, düşüşte uyarı). Skor 90 → 100: boyut ölçüsü artık üretilen `vault:*` bloklarını saymıyor, iki büyük not bölündü. PR'da otomatik uyarı yok.
- [x] **S2** Yıllık arşiv kuralı: 12 aydan eski ayrıntı/karar `arsiv/`; grafikten süzülür, aranabilir kalır. *M · o* — **Bitti 31.12.2026:** Kurucu onayıyla. `npm run kasa:arsiv`: 12 aydan eski aylık karar arşivi `docs/brain/arsiv/`a taşınır (varsayılan deneme). Şu an taşınacak yok (en eski 11.2026); `karar` araması arşivi de okur.
- [ ] **S3** *(insan işi: bir kişiye denetlettirilir)* Yeni katılımcı denemesi: ONBOARDING "ilk gün" yolunu bir kişiye 30 dk'da uygulat, takıldığı yeri belgele (insan işi). *S · d*
- [ ] **S4** *(çeyreklik; ilk gözden geçirme 31.03.2027)* Çeyreklik kasa gözden geçirmesi: bu dosyanın kendisini yenile (bitenleri arşivle, yeni fikirleri ekle). *S · d*
- [ ] **S5** *(ertelendi: pr-summary iş akışı değişikliği ayrı onay ister)* PR'da "bu değişiklik hangi notları güncellemeli" özeti (değişen koda göre `KOD-HARITASI` eşlemesi; `pr-summary` genişlemesi, bilgi amaçlı). *M · d*
- [x] **S6** `watch-coverage` hatasına "önerilen aksiyon" ipucu (yeni dosyanın klasörüne en yakın aksiyon). *S · d* — **Bitti 31.12.2026:** `watch-coverage` testi eksik dosya için aynı klasörde en çok izlenen yolu olan aksiyonu "öneri" olarak yazar.

## Karar gerektirenler (kurucu)
- **F3** toplu ön yazı (430 dosya), **E8** yazan sihirbaz, **D7** KVKK envanteri (hukuk onayı), **G3** hub bağlantılarını kaldırma (grafik tek parça riski), **F1** kişi adı alanı eklenmemesi (öneri: eklenmez).

## Bilinçli yapılmayacaklar
- Obsidian **topluluk eklentileri** (yalnız çekirdek; güvenlik ve bakım yükü), **Sync/Publish** (not içeriği yurt dışına gider).
- Not içeriğini bulut yapay zekâya gönderip özetletme (KVKK: veri aktarımı, rıza yok).
- Base **formülleri** (ölçülemiyor), grafik düğüm şekli (Obsidian çizimi, CSS ile değişmez).
- Gerçek üye/kullanıcı verisini kasaya almak; sahte referans, rakam ya da yorum üretmek.

## Önerilen sıra (kısa)
`O1 → O2 → O6 → O7 → G1 → G3 → G2 → T1 → T2 → D1 → D2 → D3 → D13 → P1 → P2 → P4 → E1 → E2 → E3 → C2 → C3 → F1 → F2 → D4 → D5 → P5 → …` Önce ölç/temizle, sonra görünüm, sonra üretilen kataloglar, en sonda şema ve yazan işler.

## İlerleme günlüğü
| Tarih | Madde | PR | Not |
|---|---|---|---|
| 31.12.2026 | (liste oluşturuldu) | #964 | Başlangıç ölçümü yukarıda |
| 31.12.2026 | O1–O7 (Dalga 1) | #968 | 6 not bölündü, `komsu-gerekce`, `dirHygiene`, AUDIT ölçüm satırı |
| 31.12.2026 | G1, G3 (ölçüm + hub'sız süzgeç), G4–G7, G9, G10 (Dalga 2) | bu PR | G2 (etiket sözlüğü) ve G8 (bu hafta tuvali) sonraki dilime kaldı |
| 31.12.2026 | C1, C2, C3, C5, C7 (Dalga 3) | bu PR | 4 yeni üretilen tuval; C4, C6 (kısmen), C8, C9 gerekçeyle ertelendi |
| 31.12.2026 | T2, T4, T5, T7, T8 (Dalga 4) | bu PR | Kasa.base 13 görünüm, `obsidian:live` temiz; T1, T3, T6 ön yazı şemasına (F1, F5, P10) bağlandı |
| 31.12.2026 | F1, F2, F4–F7 (Dalga 5); F3 aracı hazır, uygulama onay bekliyor | bu PR | Şema `kasa-sema.mjs`, kişi adı alanı yok; 179 not için `--apply` kurucu onayı |
| 31.12.2026 | D1–D3, D6, D8–D10, D12, D13 (Dalga 6) | bu PR | `docs/brain/katalog/` 8 üretilen belge; D4, D5, D7, D11 ertelendi |
| 31.12.2026 | P1–P4, P8, P10 (kısmen), P11, P12 (Dalga 7) | bu PR | `beyin`, `NEREDE`, `kasa-stil`; P5, P6, P7, P9 ertelendi |
| 31.12.2026 | E1, E2, E3, E6 (kısmen), E9 (Dalga 8) | bu PR | gezgin v2; E4, E5, E7 ertelendi, E8 kurucu onayı |
| 31.12.2026 | W3–W6, S6 (Dalga 9–10) | bu PR | `GUVENLIK-ESLEME`, `belge-tutarlilik` testi, katkı rehberi; W1, W2, S1–S5 ertelendi |
| 31.12.2026 | F3, G3, P7, E8, D7 (taslak), S2, P5, D4, D5, G2, T3, S1, D11 + açık tema renkleri | bu PR | kurucu kararları ve ertelenenlerin bir kısmı; kalanlar yukarıda işaretli |
