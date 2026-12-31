---
type: katalog
purpose: Devir notlarındaki açık işler: tarih, alan, metin, otomatik doğrulama var mı
kaynak-ozeti: 69de683a85af
---
# Açık işler

> Üretilir (`npm run katalog`), **elle düzenleme**. Kaynak özeti `69de683a85af`; kod değişip belge yenilenmezse `npm run brain:check` hata verir. Girişi: [[MAP]]. İçerikte değer, anahtar ya da e-posta yok.

45 devir notunda açık iş var (0 tanesinde otomatik doğrulama koşulu). Kaynak `durum.d/`; kapanış: `npm run durum:dogrula -- --kapat`. Yeni nota `--dogrula` ekle.

| Tarih | Not | Alan | Açık iş | Doğrulama |
|---|---|---|---|---|
| 27.12.2026 | ssh-deneme-bitti | remote-ssh | anahtar dosyası yöntemi gerçek makinede denenmedi. | yok |
| 27.12.2026 | github-giris-denendi | git-github | beta/kararlı güncelleme kanalı gerçek istemcide denenmedi (beta ön sürümü onay ister). | yok |
| 28.12.2026 | beta-1-43-1-yayinda | versioning | Beta kanalından güncellemenin gerçek istemcide (Ayarlar → Güncelle) denenmesi; kararlı kanalın betayı görmediğinin doğrulanması; deneme biti… | yok |
| 28.12.2026 | beta-kanali-ayar-hatasi | versioning | 1.43.0 ve v1.43.1-beta.1 bu hatayı taşıyor; beta güncellemenin gerçek istemcide denenmesi için düzeltmeli kararlı 1.43.1'e geçip ardından ye… | yok |
| 28.12.2026 | beta-istemcide-dogrulandi | versioning | kararlı kanalın betayı görmediği denenmedi; beta/ssh-duzeltmeleri ve beta/guncelleme-denemesi dalları silinebilir (onay ister). | yok |
| 28.12.2026 | surum-secici | updates | NSIS sessiz kurulumun eski sürüm üstüne yazması gerçek makinede denenmedi; denemek için yeni beta çıkar (onay ister). | yok |
| 28.12.2026 | guncelleme-ekrani | updates | editör kapanıp yeniden açılana kadarki kurulum aralığı hâlâ pencere göstermiyor (ayrı yardımcı pencere kararı bekliyor); ekran görsel olarak… | yok |
| 28.12.2026 | kurulum-penceresi | updates | paketli uygulamayla gerçek NSIS kurulumunda ve gerçek Linux/macOS'ta denenmedi (yeni beta ile denenmeli, onay ister). | yok |
| 28.12.2026 | guncelleme-gercek-deneme | updates | paketli uygulamayla gerçek NSIS kurulumu ve kurulum aralığı penceresinin gerçek kurulumda davranışı kullanıcının beta güncellemesiyle denene… | yok |
| 28.12.2026 | beta2-bulgulari | updates | düzeltme yeni bir betayla (beta.3) kullanıcıda doğrulanacak; indirme hızı gerçek ağda ölçülmedi. | yok |
| 28.12.2026 | beta3-bulgulari | updates | beta.3'te Yenilikler rozeti/penceresi kullanıcıda görülmedi; rozetin çıkıp çıkmadığı ve pencerenin kendiliğinden açılması isteği kurucudan n… | yok |
| 28.12.2026 | yenilikler-otomatik | updates | beta.4 ile gerçek beta güncellemesinde (UpdateScreen arka plan indirmesi + pencere) kullanıcıda doğrulanacak. | yok |
| 28.12.2026 | beta-yalniz-beta | updates | ayarlardaki kanal açıklama metni (8 dil) bu davranışı henüz anlatmıyor; gerçek betada denenmedi. | yok |
| 28.12.2026 | kurulum-boyutu | updates | yeni installMs gerçek makinede ölçülecek (önceki 24,6 sn); ilk güncellemede fark indirme normalden büyük olabilir (dosya düzeni değişti). SB… | yok |
| 28.12.2026 | surumler-kanala-gore | updates | gerçek makinede denenmedi. | yok |
| 28.12.2026 | beta-betik-duzeltme | versioning | betik tam akışıyla henüz bir kez uçtan uca bitmedi. | yok |
| 28.12.2026 | kurulum-suresi-olcum | updates | kullanıcı makinesinde yeni installMs (önceki 32,5 sn) ölçülecek. | yok |
| 29.12.2026 | kurulum-suresi-ayrinti | updates | kullanıcı makinesinde installerMs ölçülecek. | yok |
| 29.12.2026 | kod-imzalama-arastirma | ci-cd | kurucu kararı: SignPath Foundation başvurusu (MFA'lı hesap) ya da ücretli sertifika; onaydan sonra ci-cd.yml imza adımı ve blockmap sırası. | yok |
| 29.12.2026 | bellek-sizinti-denetimi | performance | bellek senaryosuna dosya açma/terminal/AI paneli döngüsü eklenebilir. | yok |
| 29.12.2026 | editor-paketi-kucuk | performance | Monaco yükseltmesinde language/ geri gelirse aynı sunucu-isteği denemesiyle doğrula. | yok |
| 29.12.2026 | ci-hizlandirma-1 | ci-cd | her adımdan sonra süreyi başlangıçla karşılaştır. | yok |
| 29.12.2026 | ci-hizlandirma-3b | ci-cd | ilk gerçek PR süresini ölç; sürüm koşusunda (10) vite build'i tek sefer yap. | yok |
| 29.12.2026 | ci-hizlandirma-dengeleme | ci-cd | macOS mimari bölme (latest-mac.yml birleştirme) ve Release adımı süresi. | yok |
| 29.12.2026 | ci-hizlandirma-mac-bol | ci-cd | ilk betada latest-mac.yml'in 4 dosyayı listelediğini doğrula; sorunda eski tek macOS girdisine dön. | yok |
| 30.12.2026 | is-akisi-dilim-1 | ci-cd | composite kur-node (B1), release-finalize olaya çevirme (A1), B2/B3, D1–D5. | yok |
| 30.12.2026 | is-akisi-dilim-2 | ci-cd | B2 bot-PR composite, A1 release-finalize olaya çevirme, A2, B3, D1–D5. | yok |
| 30.12.2026 | is-akisi-dilim-3 | ci-cd | B2 bot-PR composite, B3 ci-cd bölme, D1 engelleme yayma, E1/E3, F. | yok |
| 30.12.2026 | is-akisi-dilim-4 | ci-cd | B2 bot-PR composite, B3 ci-cd.yml bölme, D1 engelleme yayma, F1 geçici hata yeniden deneme. | yok |
| 30.12.2026 | is-akisi-dilim-5 | ci-cd | panel verisiyle D1 engelleme (kurucu paneli), F1–F4. | yok |
| 31.12.2026 | proje-yol-haritasi | obsidian | maddeler sırayla uygulanacak; kurucu kararı gerektirenler B bölümünde. | yok |
| 31.12.2026 | proje-dalga-3a | security-kvkk | ana pencerede eklenti simgeleri ve GitHub avatarı gerçek uygulamada gözle denenmedi; smoke:ui koşulmadı. | yok |
| 31.12.2026 | proje-dalga-3b | security-kvkk | ajan penceresi arayüz gezintisi (I11) yapılmadı. | yok |
| 31.12.2026 | proje-dalga-4 | updates | D1, D7, J1, K1 kurucunun gerçek makine denemesini bekliyor (docs/brain/details/gercek-makine-deneme-plani.md); D7 geri alma tatbikatı beta ç… | yok |
| 31.12.2026 | proje-dalga-5 | audit | F2 açılış kapısı için ≥ 20 sürümlük veri birikmeli. | yok |
| 31.12.2026 | proje-e2-e4 | audit | kapsam alt süreç başlatıp ortamı temizleyen testleri görmüyor (sync-server %0 görünür). | yok |
| 31.12.2026 | proje-dalga-6a | ui-design | G1 devam (oturum/sekme, yerleşim, menü kayıtları), G2–G5, F3. | yok |
| 31.12.2026 | proje-dalga-6-hazirlik | security-kvkk | C15 fuse paketli denemesi, I11 ajan penceresi gezintisi. | yok |
| 31.12.2026 | proje-dalga-6b | ui-design | G1 yerleşim ve menü/komut kayıtları, kalan sekme durumu; G2–G5, F3. | yok |
| 31.12.2026 | proje-dalga-6c | ui-design | G1 menü/komut kayıtları ve kalan sekme durumu; G2–G5, F3. | yok |
| 31.12.2026 | proje-dalga-6d | ui-design | G1 kalan sekme durumu ve olay işleyicileri; G2–G5, F3. | yok |
| 31.12.2026 | proje-g4 | security-kvkk | G4 okuma/yazma yardımcısı ve AYARLAR kataloğuna bağlama; G1 kalan sekme durumu; G2, G3, G5, F3. | yok |
| 31.12.2026 | proje-g3 | monitoring | G3 kalan kayıtlar modül modül; G1 sekme durumu; G2; G4 yardımcı. | yok |
| 31.12.2026 | proje-g3b | monitoring | G3 kalan kayıtlar; G1 sekme durumu; G2; G4 yardımcı. | yok |
| 31.12.2026 | proje-g4b | security-kvkk | G4 kalan ~58 localStorage çağrısı dokunuldukça taşınır, AYARLAR kataloğuna bağlama; G1; G2; G3 kalan. | yok |
