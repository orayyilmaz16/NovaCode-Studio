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

## Devamı
Taşınan bölümler: [[is-yuku-7-tur-devam]].

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[brain-maintenance]]
- **Kardeş notlar:** [[ilk-gun-denemesi]] · [[is-yuku-6-tur]] · [[is-yuku-7-tur-devam]] · [[karar-kaydi-sablonu]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
