---
type: ayrinti
parent: security-kvkk
status: taslak
purpose: KVKK veri envanteri TASLAĞI: veri → modül → amaç → önerilen hukuki sebep → saklama → yurt dışı; hukuk onayı bekleyen sorular
---
# KVKK veri envanteri (TASLAK, hukuk onayı bekliyor)

> Üst aksiyon: [[actions/security-kvkk|security-kvkk]]. Kaynaklar: aynı aksiyondaki "KVKK sorusu listesi", [[details/security-dis-istekler|dış istek envanteri]], `docs/brain/katalog/ANALITIK.md`, wiki gizlilik sayfası. **Bu belge hukuki görüş değildir.** "Önerilen hukuki sebep" sütunu mühendislik tarafının önerisidir (6698 sayılı KVKK m.5 ve m.6); nihai belirleme, aydınlatma metni ve VERBİS değerlendirmesi kurucu ve hukuk danışmanından geçmeden bağlayıcı sayılmaz.

Önemli çerçeve: NovaCode Studio yerel çalışan açık kaynak bir editördür; kod, sohbet ve ses varsayılan olarak **cihaz dışına çıkmaz** (yapay zekâ yerel Ollama/Whisper). Aşağıdaki akışların çoğunda veri sorumlusu kullanıcının kendisidir ya da veri hiç toplanmaz; proje yalnız yazılımı sağlar.

| Veri türü | Modül | Amaç | Önerilen hukuki sebep (m.5) | Saklama | Yurt dışı aktarım |
|---|---|---|---|---|---|
| GitHub kullanıcı adı, ad, avatar, erişim token'ı | `electron/git/` (GitHub girişi) | Kimlik doğrulama, depo/PR işlemleri | Kullanıcının talep ettiği işlemin ifası (sözleşmenin kurulması/ifası, m.5/2-c) | Cihazda, token `safeStorage` ile şifreli; çıkışta silinir | GitHub (ABD); kullanıcı eylemiyle |
| PR başlığı/gövdesi, depo adı, commit'ler | Git paneli | Kullanıcının yayınlama isteği | Sözleşmenin ifası (m.5/2-c) | GitHub'da (kullanıcının hesabı) | GitHub (ABD) |
| Dosya içeriği (ortak düzenleme) | `server/sync-server.mjs`, `src/services` eşitleme | Kullanıcının kendi sunucusuna eşitleme | Sözleşmenin ifası; veri sorumlusu sunucuyu işleten kişi | Kullanıcının sunucusunda | Kullanıcının seçtiği sunucu |
| Senkron / SSH token ve profilleri | `electron/security/secrets.cjs`, `electron/remote/` | Kimlik doğrulama | Sözleşmenin ifası | Yerelde, şifreli; parola saklanmaz | Yok (yalnız kullanıcının sunucusuna) |
| Sohbet oturumları, yerel geçmiş, ayarlar, son klasörler | `electron/workspace/`, `localStorage` | İşlevin sunulması, kişiselleştirme | Veri işlenmesi cihazda; proje erişmez (kapsam dışı) | Yalnız cihazda | Yok |
| Çökme günlüğü (hata türü, sürüm, işletim sistemi, kısaltılmış yığın; kişisel veri yok) | `electron/app/` | Hata ayıklama | Kimliksiz; kişisel veri sayılmaması hedeflenir, değilse meşru menfaat (m.5/2-f) | Yerelde, en çok 30 kayıt / 30 gün | Yok (gönderilmez) |
| Akıllı karşılama sayacı (özellik adı, zaman) | `src/services` | Yerel öneriler | Cihazda; proje erişmez | Yerelde, en çok 300 olay / 30 gün | Yok |
| Anonim kullanım sayacı (sürüm, işletim sistemi, dil, izinli olay sayaçları) | `src/services/analytics.ts`, `electron/app/` | Ürün istatistiği | **Açık rıza** (m.5/1), varsayılan kapalı, toplama adresi tanımsız | İstemcide ≤ 1 gün; sunucuda günlük toplam 400 gün | Yalnız ileride tanımlanacak toplama sunucusu |
| Ajan geçmişi (başlık, durum, süre, dosya yolu, adım çizelgesi; içerik yok) | `electron/ai/` | Kullanıcının geçmişi görmesi | Açık rıza (kullanıcı ayarı), varsayılan kapalı | Yerelde 30 gün | Yok |
| Güncelleme denetimi (istek IP'si GitHub tarafında görünür) | `electron/app/` | Güncelleme bildirimi | Meşru menfaat (m.5/2-f); kullanıcı kapatabilir | İstemci tarafında yok | GitHub (ABD) |
| Eklenti arama (Open VSX) | `electron/workspace/` | Eklenti mağazası | Kullanıcı eylemiyle, sözleşmenin ifası | İstemci tarafında yok | Open VSX / CDN |

## Hukuk onayı bekleyen sorular
1. **Veri sorumlusu kim?** Yerel yazılımda geliştirici genellikle veri işlemez; ancak GitHub girişi, güncelleme denetimi ve (açılırsa) analitikte rol netleştirilmeli.
2. **Aydınlatma metni** (m.10): uygulama içi "Gizlilik" sayfası bu yükümlülüğü karşılıyor mu, ayrı metin gerekir mi?
3. **Yurt dışı aktarım** (m.9): GitHub/Open VSX bağlantıları kullanıcı eylemiyle kendi hesabına yapıldığı için aktarım sayılır mı? Analitik açılırsa sunucu konumu (Almanya/AB) ve m.9 şartları.
4. **VERBİS** kaydı gerekli mi (yıllık çalışan/bilanço eşikleri, ana faaliyet konusu)?
5. **Analitik rızası:** mevcut rıza kapısı (varsayılan kapalı, geri alınabilir) yeterli açıklıkta mı?
6. **Saklama süreleri** (30 gün, 400 gün) için dayanak ve imha politikası yazılı olmalı mı?

Doğrulama: yeni dış adres ya da veri akışı eklenince bu tablo ve `security-kvkk` tablosu birlikte güncellenir; dış adresler `npm run egress:check` ile denetlenir.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[security-kvkk]]
- **Kardeş notlar:** [[coklu-klasor]] · [[electron-guvenlik-denetimi]] · [[github-app-oauth-degerlendirme]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[security-eklenti-mcp-turlar]] · [[security-ipc-kanallari]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
