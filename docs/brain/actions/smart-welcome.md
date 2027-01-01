---
action: smart-welcome
purpose: Karşılama sayfasında cihaz içi alışkanlık modeline dayalı öneri ve bilgi kartları (frecency, Markov, gün saati); KVKK uyumlu, kapatılabilir
reads: [BRAIN, security-kvkk, explorer, ui-design, motion]
watches: [src/services/recentPins.ts, src/components/LandingPage.tsx, src/components/SmartWelcome.tsx, src/components/SplashScreen.tsx, src/components/GettingStarted.tsx, src/services/gettingStarted.ts]
writes: [DECISIONS, AGENT]
enforcedBy: [scripts/tests/recent-pins.test.cjs, scripts/tests/smart-welcome.test.cjs, scripts/tests/help-a11y.test.cjs]
triggers: ["karşılama", "akıllı karşılama", "öneri", "alışkanlık", "tahmin", "info card", "habits", "smart welcome"]
type: aksiyon
status: güncel
---
# Aksiyon: Akıllı karşılama

Karşılama sayfasının üstünde **"Senin için"** bölümü: kullanıma göre sıralanan 3 öneri kartı, "Fark ettiklerim" bilgi satırları ve "Nasıl öğreniyor?" algoritma kartları. Her şey cihaz içinde hesaplanır; sinir ağı, bulut ya da ağ çağrısı yoktur.

## Dosyalar
| Dosya | Görev |
|---|---|
| `src/services/habits.ts` | Saf model + yerel depo (`createHabitStore`, `recordHabit`). Test edilen çekirdek |
| `src/services/useHabits.ts` | React bağlantısı (`useSyncExternalStore`) |
| `src/components/SmartWelcome.tsx` | Kartlar, kapat/sil düğmeleri, gizlilik notu |
| `src/i18n/uiTextHabits.ts` | 48 anahtar × 8 dil (`HABITS_TEXT`, gecikmeli sözlük) |
| `src/App.tsx` | `recordHabit(...)` sayım noktaları ve `runHabit` (karta dokununca eylem) |
| `scripts/tests/habits.test.cjs`, `smart-welcome.test.cjs` | Model ve 8 dilde arayüz testleri (`npm test` içinde) |

## Algoritmalar (hepsi birkaç yüz olay üzerinde ms düzeyinde)
1. **Frecency:** her olay yaşıyla `0.5^(yaş/7 gün)` ağırlık alır; sık ve yakın kullanılan öne çıkar.
2. **Markov zinciri (1. derece, Laplace α=0,5):** bir eylem ya da oturum başı (`START`, 30 dk boşluk) sonrası ne açıldığı. Kendine geçişler sayılmaz. Az örnekte tahmine az güvenilir (`n/(n+3)`).
3. **Gün saati eğilimi:** gece/sabah/öğleden sonra/akşam dilimi için `P(dilim|eylem)` yumuşatılmış, tekdüze dağılımdan sapma (lift) 0..1.
4. **Birleşim:** `0,45·frecency + 0,35·sıradaki + 0,20·saat`. Yalnız kullanılmış ve uygulanabilir eylemler önerilir; azsa başlangıç akışıyla 3 karta tamamlanır. Hiç kullanılmayan özellik "keşif" kartına gider.
5. **Soğuk başlangıç:** 6 etkileşimden az: klasör yoksa Klasör aç / Yeni dosya / AI, varsa Dosyaya git / AI / Git ("Başlangıç önerisi").
6. **Bilgi kartları** (eşikli, en çok 3): sıradaki/oturum başı tahmini (≥4 örnek, ≥%40), haftanın en çok kullanılanı (≥3), en yoğun dilim (≥12 olay, ≥%45), "henüz denemedin" (≥10 olay).
- Klasör gerektiren eylemler (Dosyaya git, Ara, Git, Terminal, Hata ayıklama) klasör yokken önerilmez: her kart tek dokunuşla çalışır.

## Sayım noktaları ve yeni özellik eklerken
Sayım yalnız `HABIT_ACTIONS` kapalı listesindeki kimliklerle yapılır (`recordHabit(id)`). Yeni bir izlenecek özellik: kimliği `HABIT_ACTIONS`'a (+ önerilebilirse `SUGGESTABLE`, klasör gerekiyorsa `NEEDS_FOLDER`), 8 dil etiketi `smAct<Id>` anahtarıyla `uiTextHabits.ts`'e, `LABEL`/`ICON` eşlemesini `SmartWelcome.tsx`'e, `runHabit` içine `case` ekle; `smart-welcome.test.cjs` eksik olanı yakalar. Aynı eylem 1,5 sn içinde tekrar sayılmaz (çift tetik).

## KVKK
- **Veri:** yalnız özellik kimliği (kapalı liste) + zaman damgası. Dosya adı, yol, içerik, kullanıcı kimliği yok.
- **Amaç:** karşılamada kullanıma göre sıralı öneri. **Yer:** yalnız bu cihaz (`localStorage`, `nova.habits.v1`); ağa/3. tarafa/yurt dışına aktarım yok, Masqot/NovaCode'a ulaşmaz.
- **Saklama:** en çok 300 olay ve 30 gün. **Kontrol:** karşılamada "Verileri sil" ve "Kapat" (kapatınca kayıt silinir, yeniden başlamaz; "Aç" sıfırdan başlar). Varsayılan açık.
- **Hukuki sebep (kurucu onaylı, 06.12.2026):** meşru menfaat (KVKK m. 5/2-f): uygulamanın kullanıcıya kullanımına göre öneri sunması. Denge testi: veri yalnız cihazda, kimseye ulaşmaz; yalnız kapalı listedeki özellik kimliği + zaman; 300 olay/30 gün; tek tıkla silme ve kapatma (kapatınca kayıt silinir); varsayılan açık ama kartta açıkça bildirilir. Dayanak `PRIVACY.md` "Hukuki dayanak" bölümüne (TR + EN) yazıldı. Kapsam genişlerse (dosya adı/yol, uzaktan gönderim, profil çıkarma) bu onay geçersizdir; yeniden onay ve açık rıza gerekir. Uzaktan analitik (`analytics.md`) bundan bağımsızdır ve açık rıza ister.
- Hiçbir kod `habits.ts` verisini IPC/ağ ile dışarı çıkarmaz (testle korunur).

## Arayüz notları
Düz yüzey, tek vurgu, gölge yalnız `motion-card` kartlarında; geçişler `motion-*` sınıflarıyla. Sağdan sola dillerde mantıksal sınıflar (`text-start`, `rtl:rotate-180`) ve etiketler Unicode yalıtımıyla (FSI…PDI) sarılır; Latin harfli "Git" Arapça cümlede tırnak/noktayı kaydırmaz.

## Bilinçli yapılmadı
Ayarlar sayfasında ayrı anahtar (kontrol kartın içinde, tek tıkla), dosya adı/yol düzeyinde izleme (KVKK riski, gerek yok), uzaktan model eğitimi, ağır ML kütüphanesi (yeni bağımlılık, paket boyutu).

## Başlarken listesi (23.12.2026)
Karşılamada `SmartWelcome` üstünde 6 adımlık ilk kullanım listesi (`GettingStarted.tsx`, `gettingStarted.ts`, `nova.gettingStarted.v1`): ayrıntı, KVKK ve test [[docs/brain/actions/shortcuts|shortcuts]] notunda. Alışkanlık deposundan bağımsızdır; "Kapat" ve "Verileri sil" onu etkilemez, kendi "Rehberi gizle" düğmesi vardır. Karşılama ipuçları artık etkin kısayolu gösterir.

## Son projeleri sabitleme (PR9, 01.01.2027)
Karşılama ekranındaki "Son açılanlar" satırında iğne düğmesi: sabitlenen klasör listenin başında kalır (en çok 10, sabitleme sırasıyla). `nova.recent.pinned.v1` (içerik sınıfı: klasör yolu kullanıcı adı içerebilir; yalnız cihazda, ağa gitmez, "Yerel verilerim"den dışa aktarılır/silinir). Listede olmayan (silinmiş/unutulmuş) klasörün sabiti yok sayılır. Var olmayan yolları temizleme ve tek/toplu "listeden çıkar" zaten vardı (ana süreç `existsSync` ile doğrular). Kapsam dışı: git durumu rozeti, gruplama. Test: `recent-pins.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[security-kvkk]] · [[explorer]] · [[ui-design]] · [[motion]]
- **Yazar:** [[DECISIONS]] · [[AGENT]]
- **Denetleyen testler:** `recent-pins.test.cjs`, `smart-welcome.test.cjs`, `help-a11y.test.cjs`
- **İzlediği kod:** `src/services/recentPins.ts`, `src/components/LandingPage.tsx`, `src/components/SmartWelcome.tsx`, `src/components/SplashScreen.tsx`, `src/components/GettingStarted.tsx`, `src/services/gettingStarted.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[docs/brain/actions/shortcuts|shortcuts]] (kod ×2, test ×1) · [[ui-design]] (test ×1)
- **Son devir notları:** [[20270101-155644-pr9-gd7-6b6d|01.01.2027 · pr9-gd7]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#26.12.2026 — ai Sonraki düzenleme tahmini (G32) model değil, deterministik örüntü tekrarı (yeni bağımlılık yok, veri cihazdan çıkmaz)|26.12.2026 — [ai  Sonraki düzenleme tahmini (G32): mode…]] · [[karar-2026-12#25.12.2026 — kvkk Terminalde " istek" komut önerisi varsayılan kapalı|25.12.2026 — [kvkk  Terminalde "# istek" komut önerisi …]] · [[karar-2026-12#08.12.2026 (Agent Window karşılama şema üstte, "Bu bilgisayar" sekmesi)|08.12.2026 (Agent Window karşılama: şema üstte, "Bu bil…]] · [[karar-2026-12#08.12.2026 (Agent Window karşılaması kaldırıldı)|08.12.2026 (Agent Window karşılaması kaldırıldı)]] · [[karar-2026-12#06.12.2026 — ai Akıllı karşılama (cihaz içi alışkanlık modeli)|06.12.2026 — [ai  Akıllı karşılama (cihaz içi alışkanlı…]]
- **Son sürümler (tahmini):** [[v1.19.9]] · [[v1.19.6]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
