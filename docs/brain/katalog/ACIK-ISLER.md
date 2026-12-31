---
type: katalog
purpose: Devir notlarındaki açık işler: tarih, alan, metin, otomatik doğrulama var mı
kaynak-ozeti: ead7d5172cf7
---
# Açık işler

> Üretilir (`npm run katalog`), **elle düzenleme**. Kaynak özeti `ead7d5172cf7`; kod değişip belge yenilenmezse `npm run brain:check` hata verir. Girişi: [[MAP]]. İçerikte değer, anahtar ya da e-posta yok.

47 devir notunda açık iş var (0 tanesinde otomatik doğrulama koşulu). Kaynak `durum.d/`; kapanış: `npm run durum:dogrula -- --kapat`. Yeni nota `--dogrula` ekle.

| Tarih | Not | Alan | Açık iş | Doğrulama |
|---|---|---|---|---|
| 27.12.2026 | is-yuku-7-dilim-89 | qa-automation | ajan penceresinin (ayrı BrowserWindow) arayüzü elle/DOM ile gezilmedi; model komutu bozarsa komut denetimleri atlanır. | yok |
| 27.12.2026 | ssh-gercek-deneme | remote-ssh | SFTP açılamayınca ayrı hata mesajı (8 dil); parola yöntemi, ajan kapalı hatası, bağlantı kopması elle sınanmadı. | yok |
| 27.12.2026 | ssh-ajan-hata | remote-ssh | bağlantı kopması ve parola yöntemi gerçek makinede elle sınanmadı. | yok |
| 27.12.2026 | ssh-sftp-mesaj | remote-ssh | parola yöntemi ve bağlantı kopması sonuçları kullanıcıdan teyit bekliyor. | yok |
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
| 29.12.2026 | render-gerileme | performance | perf:render CI'da continue-on-error, aşım sessiz geçiyor; ileride bilgilendirme olarak PR yorumu ya da zorunlu yapılabilir. | yok |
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
| 31.12.2026 | kasa-yol-haritasi | obsidian | yol haritasındaki maddeler sırayla. | yok |
| 31.12.2026 | kasa-dalga-1 | obsidian | yol haritasındaki Dalga 2–10. | yok |
| 31.12.2026 | kasa-dalga-2 | obsidian | G2 etiket sözlüğü (F1 ile) ve G8 bu hafta tuvali (ertelendi); sıradaki Dalga 3. | yok |
| 31.12.2026 | kasa-dalga-3 | obsidian | C4, C6 (ok kesişimi), C8, C9 ertelendi; sıradaki Dalga 4 (tablolar). | yok |
| 31.12.2026 | kasa-dalga-4 | obsidian | T1, T3, T6 ön yazı şemasına bağlı; sıradaki Dalga 5. | yok |
| 31.12.2026 | kasa-dalga-5 | obsidian | F3 toplu ekleme (179 nota status) kurucu onayı bekliyor; sıradaki Dalga 6. | yok |
| 31.12.2026 | kasa-dalga-6 | obsidian | D4, D5, D7, D11 ertelendi; sıradaki Dalga 7. | yok |
| 31.12.2026 | kasa-dalga-7 | obsidian | P5, P6, P7, P9 ertelendi (ayrı karar); sıradaki Dalga 8. | yok |
| 31.12.2026 | kasa-dalga-8 | obsidian | E4, E5, E7 ertelendi, E8 kurucu onayı bekliyor; sıradaki Dalga 9 (wiki). | yok |
| 31.12.2026 | kasa-dalga-9-10 | obsidian | W1, W2, S1–S5 ertelendi; tüm dalgalar tamam, kalanlar KASA-YOL-HARITASI'nda. | yok |
| 31.12.2026 | kasa-dalga-11 | obsidian | T1, T6, P6, P9, W1, W2, S3–S5, G8, C4, C6, C8, C9, E4, E5, E7 yapılmadı; D7 hukuki onay bekliyor. | yok |
| 31.12.2026 | proje-yol-haritasi | obsidian | maddeler sırayla uygulanacak; kurucu kararı gerektirenler B bölümünde. | yok |
