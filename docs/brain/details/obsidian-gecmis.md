---
type: ayrinti
parent: obsidian
purpose: Obsidian kasası tarihli bölümleri: kod tuvali, kapsam kapısı, tuval ve Bases doğrulaması, gerçek Obsidian doğrulaması, tema tuvalleri, src kapsamı
status: güncel
---
# Obsidian kasası: tuval, kapsam ve doğrulama geçmişi

> Üst aksiyon: [[actions/obsidian|obsidian]]. Aşağıdaki bölümler 21.12.2026'da aksiyon notunun boyut bütçesi için buraya taşındı; içerik aynıdır.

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


## Kapsam ve grafik (21.12.2026)
- **`src/` kapsamı:** `watch-coverage.test.cjs` artık `src/**/*.ts(x)` dosyalarını da ister (173 dosya ilgili aksiyonların `watches` alanına bağlandı; dağıtım dosya adına göre sezgiyle yapıldı, yanlış sahip görürsen satırı taşı). Böylece doc-sync sahipliği ve [[KOD-HARITASI]] arayüz tarafında da kesin.
- **Grafik:** `rehber` türü (mimari, sözlük, onboarding) kendi rengini aldı; hazır süzgeçlere "Rehberler", "Karar günlüğü" ve "Güvenlik ve gizlilik" eklendi.
- **Rehber üçlüsü:** [[MIMARI]] (büyük resim) · [[SOZLUK]] (terimler) · [[ONBOARDING]] (ilk gün); MAP'te "Anlamak için" satırında.
- **Boyut:** `ai-assistant`, `updates`, `ui-design` tarihli bölümleri `details/` altına taşındı (`ai-karar-tek-saglayici`, `updates-gecmis`, `ui-design-gecmis`); ön yazıdaki uzun `watches` satırları not boyutunu şişirir, 16 KB uyarısı ona göre izlenir.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[obsidian]]
- **Kardeş notlar:** [[kasa-skor-serisi]] · [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[obsidian-gorunum-ve-dogrulama]] · [[obsidian-guncel-akis-degisiklikten-kasaya-27-12-2]] · [[obsidian-kasa-ve-beyin-iyilestirme-akisi-30-12-20]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
