---
type: ayrinti
parent: brain-maintenance
purpose: 7. toplu iş yükü (25.12.2026): yapay zekâ ve ajan odaklı kapsamlı özellik adayları + tüm IDE için ek özellikler; öncelik, efor, risk ve KVKK etkisiyle
status: güncel
---
# 7. toplu iş yükü: yapay zekâ, ajan ve tüm IDE (25.12.2026)

> Üst aksiyon: [[actions/brain-maintenance|brain-maintenance]]. Önceki liste: [[is-yuku-6-tur]] (F1–F37, kalan yalnız kurucu kararı bekleyenler). Bu liste bir **iş yüküdür, yapıldı değildir**: her madde ayrı küçük dilimle (kod + test + 8 dil metin + belge + PR) alınır; bitenin yanına `[x]` ve PR numarası yazılır, kısmi olana `[~]`.
>
> **Efor:** S ≤ yarım gün · M 1–2 gün · L 3+ gün. **Risk:** düşük / orta / yüksek (yüksek = güvenlik, veri kaybı ya da geri alınması zor).
> **Değişmez kurallar (her madde için):** (1) **Ücretsiz ve açık kaynak**: ücretli hizmet, hesap zorunluluğu, kota yok; yapay zekâ yalnız kullanıcının yerel/kendi sunucusundaki modelle (Ollama vb.) çalışır. (2) **Yerel öncelik**: veri cihazdan çıkmaz; çıkacaksa madde "KVKK" notunda açıkça yazar ve varsayılan **kapalıdır**. (3) Güvenlik gevşetilmez: yol doğrulama, `contextIsolation`, ajan komut/yazma onayı, gizli dosya koruması, dompurify. (4) Arayüz sade: yeni renk/gölge/animasyon yok, `motion-*` jetonları. (5) Kullanıcı kodu 3. partiye gidecekse veri, amaç, hukuki sebep, saklama, yurt dışı aktarım yazılır. (6) Ajanın eylemi geri alınabilir olmalı ya da onaylı olmalı.
>
> **Kodda zaten var (tekrar alınmaz):** ajan modu (klasör kilidi, otonomi: sor/düzenle/tam, derleme döngüsü), `/plan` adım onayı, `/tests` test üretme, bağlam göstergesi + otomatik kısaltma, proje hafızası dosyası, kayıtlı istem şablonları, sohbet araması, dikte, özel komutlar (`.nova/commands`), MCP istemcisi + sunucu araç onayı, Ajanlar penceresi, tamamlama (satır satır kabul), `edit_lines`, komut bloğu yeniden çalıştırma, AI commit mesajı, AI arama, etkileşimli rebase, PR paneli (salt okunur), yeniden adlandırma önizlemesi, terminal kaydı + oynatıcı.

## 1. Ajan çekirdeği: planlama, yürütme, kurtarma
- [x] **G1 (kısmi) · Ajan görev panosu (M):** ajanın o anki planını (yapılacak / sürüyor / bitti / engelli) sohbetin yanında canlı bir liste olarak göster; adım tıklanınca ilgili dosya/komut çıktısına git. Plan `/plan` onayından beslenir; kullanıcı adım ekleyip silebilir, sırayı değiştirebilir. *Risk düşük.*
- [x] **G2 (kısmi) · Kontrol noktaları ve "ajan turunu geri al" (L):** ajan her yazma turundan önce çalışma ağacının hafif bir anlık görüntüsünü alır (yerel geçmiş altyapısı + `git stash create` benzeri, çalışma ağacı değişmeden); sohbette "bu adımdan öncesine dön" düğmesi yalnız ajanın dokunduğu dosyaları geri yükler, kullanıcının sonradan yaptığı değişikliği ezmeden önce fark gösterir. *Risk orta (veri kaybı: onay + fark zorunlu).*
- [x] **G3 · Hata sonrası kendi kendini düzeltme sınırı (S):** aynı komut/araç hatası ikinci kez tekrarlanırsa ajan durur, nedenini ve üç öneriyi yazar (döngü koruması); deneme sayısı ayardan (varsayılan 3). *Risk düşük.*
- [x] **G4 (kısmi) · Uzun görev kuyruğu ve arka planda çalışma (L):** ajan görevi Ajanlar penceresinde arka plan işi olarak sürer; ana editör serbest kalır; bitince bildirim + özet (değişen dosya listesi, çalışan komutlar, süre). Aynı klasörde aynı anda tek yazan ajan (kilit). *Risk orta.*
- [x] **G5 · Ajan "dene ve doğrula" kapısı (M):** ajan bitirdiğini söylemeden önce yapılandırılmış doğrulama adımlarını çalıştırır (tip denetimi, lint, ilgili testler: proje görevlerinden otomatik bulunur); başarısızsa "bitti" yerine "doğrulanamadı" raporu verir. Komutlar yine onay kuralına tabidir. *Risk düşük.*
- [x] **G6 · Görev şablonları: "tek tıkla iş akışı" (M):** "hata düzelt", "test ekle", "yeniden düzenle", "belge yaz", "bağımlılık güncelle" gibi hazır ajan görev şablonları (ön yönerge + izinli araçlar + doğrulama adımı); kullanıcı kendi şablonunu `.nova/tasks/` altında yazar. *Risk düşük.*
- [x] **G7 · Ajan kendini sınırlama profilleri (S):** "salt okunur gezgin", "yalnız bu klasör", "yalnız testler", "tam" profilleri; profil araç iznini ve yazılabilir yol kümesini belirler (otonomi ayarının üstünde ek bir kafes). *Risk düşük, güvenliği artırır.*
- [x] **G8 · Adım adım yürütme ve duraklat/devam (M):** ajanı bir araç çağrısı sonrası otomatik durduran "tek adım" kipi; kullanıcı sonraki adımı onaylar, düzenler ya da atlatır. Hata ayıklamadaki F10 mantığının ajan karşılığı. *Risk düşük.*
- [x] **G9 (kısmi) · Başarısız ajan oturumundan ders çıkarma (M):** biten/başarısız oturumun sonunda "ne denendi, ne işe yaramadı" özeti proje hafızası dosyasına **kullanıcı onayıyla** eklenir (öneri olarak gösterilir, kendiliğinden yazılmaz). *Risk düşük.*

## 2. Ajan güvenliği, şeffaflık ve denetim
- [x] **G10 · Ajan eylem günlüğü (S):** her araç çağrısı (okunan/yazılan dosya, çalışan komut, süre, çıkış kodu) oturum başına yerel bir günlükte; sohbetten ayrı "Ne yaptı?" görünümü; `.json`/`.md` dışa aktarma. Komut çıktısı sır maskesinden geçer. KVKK: yerel, saklama = kullanıcı silene kadar (oturumla silinir seçeneği). *Risk düşük.*
- [x] **G11 · Komut risk sınıflandırıcı (M):** onay penceresinde komut "okuma / yazma / ağ / yıkıcı / ayrıcalıklı" olarak etiketlenir (saf kural tabanlı ayrıştırıcı: `rm -rf`, `curl | sh`, `git push --force`, `chmod`, `sudo`, ağ komutları); yıkıcı ve ağ komutları "tam otonom"da bile hep sorar. *Risk düşük, güvenliği artırır.*
- [x] **G12 · Yazma öncesi fark onayı iyileştirme (M):** ajanın düzenlemeleri tek dosyada değil "değişiklik seti" olarak toplanır; dosya dosya kabul/ret + hepsini kabul + parça (hunk) bazlı kabul. Reddedilen parça ajana "reddedildi, nedeni?" geri bildirimiyle döner. *Risk düşük.*
- [x] **G13 · Gizli bilgi sızıntı bekçisi (M):** ajanın yazacağı dosya içeriği ve komutları, modele gidecek bağlam ve sohbet çıktısı sır desenleriyle taranır; eşleşirse yazma/gönderme durur ve uyarılır (anahtar, token, özel anahtar başlığı, `.env` değerleri). Mevcut `secretScan`/`secretMask` yeniden kullanılır. *Risk düşük.*
- [x] **G14 (kısmi) · Ağ erişimi kapalı ajan kafesi (S):** ajan tarafından başlatılan komutlar için "ağ yok" kipi (mümkün olan yerlerde proxy/ortam değişkeni ile kapatma + kullanıcıya açık uyarı: tam yalıtım değildir); kapalıysa ağ komutları onaya düşer. Dürüst sınır notu belgeye yazılır. *Risk orta (yanlış güven vermemeli).*
- [x] **G15 · Prompt-enjeksiyon uyarısı (M):** dosyadan, web sayfasından ya da MCP çıktısından gelen metinde "önceki talimatları yoksay", "komutu çalıştır" gibi kalıplar varsa sohbette "bu içerik talimat içeriyor olabilir" uyarısı çıkar ve o içerikten kaynaklanan araç çağrısı otomatik onaya düşer. *Risk düşük.*
- [x] **G16 · Salt okunur "danış" kipi (S):** ajan hiçbir yazma/komut aracı görmeden yalnız okuyarak sorulara yanıt verir (kod gezgini); "danış"tan "uygula"ya tek tıkla geçiş, plan taşınır. *Risk düşük.*
- [x] **G17 · Ajan izin geçmişi ve geri çekme (S):** "bu oturumda her zaman izin ver" diye verilen izinler listelenir, tek tıkla geri alınır; oturum bitince otomatik düşer. *Risk düşük.*

## 3. Bağlam, hafıza ve kod anlama
- [x] **G18 (kısmi) · Yerel anlamsal kod dizini (L):** çalışma klasörü yerel bir gömme modeliyle (Ollama gömme uç noktası) parçalanıp dizinlenir; sohbette "projede X nerede?" yanıtı ilgili parçaları getirir. Dizin yalnız yerel dosyada (`.nova-cache`, git'e girmez), gizli dosyalar hariç, silme düğmesi var. KVKK: veri cihazdan çıkmaz. *Risk orta (disk/süre: arka plan, sınırlı).*
- [x] **G19 (kısmi) · Sembol grafiği bağlamı (M):** ajan ve sohbet için "bu fonksiyonu çağıranlar / çağırdıkları / içe aktaranlar" yerel çözümleyiciyle (Monaco TS hizmeti, LSP referansları) çıkarılıp bağlama eklenir; token bütçesine göre kırpılır. *Risk düşük.*
- [x] **G20 · @-anmalar genişletme (S):** `@dosya` yanında `@klasör`, `@sembol`, `@git-diff`, `@terminal-son-çıktı`, `@hatalar` (Sorunlar paneli), `@seçim`; hepsi bağlam önizlemesinde görünür ve tek tek çıkarılabilir (mevcut şeffaflık kuralı). *Risk düşük.*
- [x] **G21 (kısmi) · Akıllı bağlam seçici (M):** istem gönderilmeden önce "bu soru için önerilen dosyalar" (açık sekmeler, son düzenlenenler, içe aktarma komşuları) çip olarak önerilir; kullanıcı onaylar. Otomatik ekleme yok. *Risk düşük.*
- [x] **G22 (kısmi) · Çok katmanlı proje hafızası (M):** `AGENTS.md`/`NOVA.md` benzeri dosyaya ek: klasör bazlı hafıza dosyaları (alt klasördeki kural yalnız o klasörde çalışırken yüklenir), kullanıcı genel hafızası (tüm projeler, yerel). Hangi hafızanın yüklendiği bağlam önizlemesinde yazar. *Risk düşük.*
- [x] **G23 · Uzun sohbet özeti (M):** bağlam bütçesi aşılırken en eski iletiler atılmak yerine yerel modelle özetlenir (isteğe bağlı, kapalı varsayılan); özet sohbette görünür ve düzenlenebilir. *Risk düşük.*
- [x] **G24 · Bağlam anlık görüntüsü ve yeniden kullanım (S):** "bu bağlam setini kaydet" (dosya listesi + talimat) ve başka sohbette tek tıkla yükle. *Risk düşük.*
- [x] **G25 (kısmi) · Belge/URL bağlamı: yerel kütüphane (M):** kullanıcının seçtiği yerel belge klasörü (PDF yok, md/txt/html) "referans kitaplık" olarak dizinlenir; sohbette `@kitaplık` ile aranır. İnternetten otomatik çekme **yok**; kullanıcı dosyayı kendisi koyar. *Risk düşük.*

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
- **Kardeş notlar:** [[is-yuku-6-tur]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
