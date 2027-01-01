---
type: ayrinti
parent: brain-maintenance
status: güncel
purpose: 7. toplu iş yükünün ikinci yarısı: editörde yapay zekâ ve tüm IDE için ek özellik adayları
---
# 7. toplu iş yükü: yapay zekâ, ajan ve tüm IDE (25.12.2026) (devam)

> Önceki bölümler: [[is-yuku-7-tur]].

## 4. Çoklu ajan ve orkestrasyon
- [x] **G26 (kısmi) · Paralel ajan oturumları, ayrı çalışma ağacında (L):** birden fazla ajan görevi aynı anda, her biri kendi `git worktree`'sinde; çakışma yok, bitince "değişiklikleri birleştir" akışı (mevcut çakışma çözücü). Worktree yöneticisi (F10) üzerine kurulur. *Risk orta.*
- [x] **G27 (kısmi) · Alt görev devri (L):** ana ajan büyük işi alt görevlere böler, her biri ayrı ajan oturumunda koşar, sonuçlar ana oturumda özetlenir. Kullanıcı planı onaylar; eşzamanlılık sınırı ayardan (varsayılan 2, yerel model belleği düşünülerek). *Risk orta.*
- [x] **G28 (kısmi) · Gözden geçiren ajan (M):** yazan ajanın değişikliklerini ayrı bir "gözden geçiren" istemle (farklı yönerge, salt okunur) denetler; bulguları satır yorumu olarak diff üzerinde gösterir. Kullanıcı bulguyu ajana geri verebilir. *Risk düşük.*
- [x] **G29 (kısmi) · Model yönlendirme (M):** görev türüne göre farklı yerel model (küçük hızlı: tamamlama/özet; büyük: planlama/yazma); kullanıcı eşlemeyi ayarlar, varsayılan tek model. Yüklü model yoksa net yönlendirme mesajı. *Risk düşük.*
- [x] **G30 (kısmi) · Ajan görev panosu (Kanban) ve Agent Board bağlantısı (M):** mevcut `agent-board` aksiyonuyla birleşik: görevler sütunlarda (bekleyen/sürüyor/inceleme/bitti), kartta ajan oturumu ve değişen dosyalar. *Risk düşük.*

## 5. Editörde yapay zekâ
- [x] **G31 · Satır içi düzenleme (Ctrl+K) (M):** seçili kodu doğal dille değiştir; sonuç editörde fark olarak (satır içi) gösterilir, kabul/ret/yeniden dene. Tek istek, ajan döngüsü yok. *Risk düşük.*
- [x] **G32 (kısmi) · Sonraki düzenleme tahmini (L):** son düzenlemelerin örüntüsüne göre "sıradaki değişiklik" önerisi (aynı kalıbı başka yerde uygula); Tab ile atla/kabul. Yerel model; kapalı varsayılan. *Risk orta (gürültü; kalite eşiği).*
- [x] **G33 · Kod yorumundan kod üretme (S):** `// TODO(ai): ...` ya da `# ai: ...` satırı kod lens'inde "üret" düğmesi çıkarır; sonuç fark onayıyla eklenir. *Risk düşük.*
- [x] **G34 · "Bunu açıkla" ve "neden böyle?" hover'ı (S):** seçimde bağlam menüsü: açıkla, basitleştir, performansı yorumla, güvenlik açığı var mı. Çıktı sohbette değil küçük bir yüzen kartta; kopyala/sohbete taşı. *Risk düşük.*
- [x] **G35 (kısmi) · Toplu yeniden düzenleme tarifleri (M):** "tüm `var` → `const`", "callback → async/await" gibi tarifler: ajan değişiklik setini üretir, dosya dosya önizleme (G12) ile uygulanır. Dönüşüm tarifleri yerelde `.nova/recipes/`. *Risk orta (geniş etki: önizleme zorunlu).*
- [x] **G36 (kısmi) · Belgelendirme üretici (S):** fonksiyon/sınıf için JSDoc/docstring önerisi (yalnız eksikse), toplu "belgesiz dışa aktarımlar" listesi. *Risk düşük.*
- [x] **G37 (kısmi) · Kod inceleme modu (M):** açık değişiklikler (çalışma ağacı ya da dal farkı) için model satır yorumları üretir (hata, stil, güvenlik); "yorumu düzeltmeye çevir" ajan görevi. PR panelinde de aynı motor. *Risk düşük.*
- [x] **G38 · Hata açıklayıcı (S):** Sorunlar panelindeki hata ve terminaldeki yığın izi üzerinde "bunu açıkla / düzelt" eylemi; ilgili satır bağlama kendiliğinden eklenir (önizlemeyle). *Risk düşük.*
- [x] **G39 (kısmi) · Yerel model sağlığı ve kurulum sihirbazı (M):** Ollama kurulu/çalışıyor mu, önerilen model, indirme ilerlemesi, bellek yeterli mi (yaklaşık), tek tıkla `ollama pull`. Dışa gidiş: yalnız kullanıcının Ollama'sı; ağdan model indirme Ollama'nın işidir (belgede yazar). *Risk düşük.*

## 7. Test, hata ayıklama ve kalite için yapay zekâ
- [x] **G48 · Başarısız test kurtarma döngüsü (M):** test çalıştırıcı kırmızıysa "ajanla düzelt": hata çıktısı + ilgili kaynak bağlama alınır, ajan düzeltir, aynı testi yeniden çalıştırır; deneme sınırı (G3). *Risk düşük.*
- [x] **G49 (kısmi) · Kapsam boşluğu avcısı (M):** kapsam raporunu (lcov/istanbul çıktısı) okuyup kapsanmayan dallar için test önerir (`/tests` ile birleşik). *Risk düşük.*
- [x] **G50 (kısmi) · Hata ayıklayıcıyla ajan (L):** ajan kesme noktası koyup değişkenleri okuyan salt okunur hata ayıklama oturumu açabilir (kullanıcı onaylı); "neden bu değer null?" soruları için. *Risk orta (süreç çalıştırır: onay şart).*
- [x] **G51 · Çökme/kayıt analizi (S):** yerel çökme günlüğü ve terminal çıktısı seçilerek "ne olmuş olabilir?" analizi (sır maskesi önce). *Risk düşük.*
- [x] **G52 (kısmi) · Bağımlılık ve güvenlik taraması yorumu (M):** `npm audit`/`pip-audit` çıktısını açıklayıp güvenli sürüm yükseltme planı çıkarır; yükseltme ajan görevi olarak onayla. *Risk orta.*
- [x] **G53 (kısmi) · Performans profil yorumlayıcı (M):** Chrome/Node profil dosyasını (yerel) okuyup en pahalı işlevleri ve öneri listesini verir. *Risk düşük.*

## 9. MCP, eklentiler ve araçlar
- [x] **G59 (kısmi) · MCP araç kataloğu ve izin matrisi (M):** bağlı sunucuların araçları tek tabloda; araç bazında "her zaman sor / bu oturum izin / kapalı"; ajan profiline (G7) bağlanır. *Risk düşük.*
- [x] **G60 (kısmi) · Yerel MCP sunucusu olarak IDE (L):** NovaCode'un kendi araçlarını (dosya oku, ara, sembol, terminal son çıktısı) **yalnız yerel** (stdio/loopback) MCP sunucusu olarak sunar; harici istemciler bağlanabilir. Varsayılan kapalı, belirteçli, salt okunur başlar. KVKK: dışarı çıkmaz. *Risk yüksek (güvenlik incelemesi şart).*
- [x] **G61 (kısmi) · Eklenti API: ajan aracı kaydı (L):** eklentiler kullanıcı onayıyla ajana yeni araç ekleyebilir (izin bildirimi `ext-sandbox` kurallarıyla; salt okunur varsayılan). *Risk yüksek.*
- [x] **G62 · Araç sonucu önbelleği (S):** aynı oturumda aynı salt okunur araç çağrısı (dosya oku/ara) dosya değişmedikçe önbellekten gelir; token ve süre tasarrufu. *Risk düşük.*

## 10. Tüm IDE: editör, gezgin, arama
- [x] **G63 (kısmi) · Sembol arama çalışma alanı geneli (M):** `Ctrl+T`: tüm dosyalarda sınıf/fonksiyon adıyla ara (Monaco/LSP sembolleri + yedek regex dizini). *Risk düşük.*
- [x] **G64 (kısmi) · Yapısal arama/değiştirme (L):** sözdizimi ağacı tabanlı arama (ör. "`console.log(...)` çağrıları", "boş catch blokları") + önizlemeli toplu değiştirme; yerel çözümleyici. *Risk orta.*
- [x] **G65 · Dosya ağacında ajan değişiklik işaretleri (S):** son ajan turunda değişen dosyalar gezgin ve sekmede rozetle işaretlenir; "tümünü incele" düğmesi. *Risk düşük.*
- [x] **G66 · Çalışma alanı genelinde TODO panosu (S):** mevcut TODO bulucu + sahip/etiket süzgeci + "ajanla çöz" eylemi. *Risk düşük.*
- [x] **G67 (kısmi) · Sekme grupları ve adlandırılmış düzenler (M):** kullanıcı düzenleri (sekme grupları, panel yerleşimi) adla kaydedilir, komut paletinden geçilir ("odak", "inceleme", "hata ayıklama"). *Risk düşük.*
- [x] **G68 (kısmi) · Zaman çizelgesi: ajan ve kullanıcı değişiklikleri (M):** dosya geçmişinde (yerel geçmiş) değişikliğin kaynağı etiketlenir (kullanıcı / ajan / biçimlendirici); süz. *Risk düşük.*
- [x] **G69 (kısmi) · Çoklu klasör çalışma alanı (L):** tek pencerede birden çok kök klasör (`.code-workspace` benzeri açık biçim); arama/git/LSP kök başına. Yol doğrulaması kök kümesine genişler (güvenlik testleri güncellenir). *Risk yüksek (yol doğrulama).*
- [x] **G70 · Sürükle-bırak: dosyayı sohbete/ajana ekle (S):** gezgin ve sekmeden sohbete bırakılan dosya @-anması olarak eklenir. *Risk düşük.*

## 11. Terminal, çalıştırma ve ortam
- [x] **G71 · Doğal dilden komut (S):** terminalde `#` ile başlayan istem → önerilen komut (çalıştırılmaz, satıra yazılır; kullanıcı Enter'a basar). Risk sınıfı etiketi (G11). *Risk düşük.*
- [x] **G72 · Komut çıktısı özetleyici (S):** uzun terminal bloğunu (derleme/test günlüğü) "özetle / hataları ayıkla" ile kısaltır. *Risk düşük.*
- [x] **G73 (kısmi) · Ortam değişkenleri ve gizli değer yöneticisi (M):** `.env` dosyaları için maskeli görünüm, ajanın göremeyeceği "gizli" etiketi, terminale yalnız seçili değişkenleri verme; değerler hiçbir zaman sohbete/günlüğe girmez. KVKK/güvenlik. *Risk orta.*
- [x] **G74 (kısmi) · Görev çalıştırıcı geçmişi (S):** son çalıştırılan görevler, çıkış kodu, süre; tek tıkla yeniden çalıştır. *Risk düşük.*
- [x] **G75 (kısmi) · Geliştirme kapsayıcısı + ajan (M):** devcontainer açıkken ajan komutları kapsayıcıda çalışır (varsa); ayrım arayüzde açık yazar. *Risk orta.*

## 6, 8 ve 12. bölümler (taşındı)
Sohbet deneyimi, Git/işbirliği ve ölçüm/kalite maddeleri (G37, G40–G49, G51, G53–G56, G58, G77–G80 vb.) ayrı notta: [[is-yuku-7-tur-sohbet-git-olcum]] (durum işaretleri orada güncellenir).

Önerilen sıra, KVKK/güvenlik özeti ve bakım notları: [[is-yuku-7-tur-sohbet-git-olcum]].

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[brain-maintenance]]
- **Kardeş notlar:** [[ilk-gun-denemesi]] · [[is-yuku-6-tur]] · [[is-yuku-7-tur]] · [[karar-kaydi-sablonu]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
