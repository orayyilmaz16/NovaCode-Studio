---
type: ayrinti
parent: updates
purpose: Gerçek makinede/istemcide denenmemiş güncelleme, kurulum, SSH ve GitHub girişi akışları için tek deneme planı: adım, beklenen sonuç, kim yapar (PROJE-YOL-HARITASI A3)
status: güncel
---
# Gerçek makine deneme planı (31.12.2026)

> Üst aksiyon: [[actions/updates|updates]]. Yol haritası: [[PROJE-YOL-HARITASI]] A3, D1, D2, D4, J1, K1, D7. Kaynak: [[katalog/ACIK-ISLER]] (36 açık işin hepsi bu belgedeki bir denemeye bağlanır). Sonuçlar bu tabloya tarihle yazılır; geçen deneme ilgili açık işi kapatır (`Açık: yok` notu).
> **Kim:** `K` = kurucu elle (gerçek makine/hesap/sunucu gerekir), `C` = Claude hazırlar/ölçer (betik, test, belge). Beta çıkarmak onay ister değil (sürümler onaysız otomatik, bellek notu); kararlı kanala geçiş aynı akıştır.

## 1. Güncelleme kanalları (beta ↔ kararlı)
| # | Deneme | Adımlar | Beklenen | Kim | Bağlı açık işler |
|---|---|---|---|---|---|
| U1 | Beta kanalı güncellemesi | Ayarlar → Güncelle → kanal "beta"; yeni beta çıkınca "İndir ve güncelle" | Arka planda iner, sihirbaz açılmaz, editör yeni sürümle açılır | K | beta-1-43-1-yayinda, yenilikler-otomatik |
| U2 | Kararlı kanal betayı görmez | Kanal "kararlı" iken en son beta etiketi varken güncelleme denetle | "Güncel" der, beta önerilmez | K | beta-istemcide-dogrulandi, beta-yalniz-beta |
| U3 | Sürüm seçici | Ayarlar → Sürümler: kanala göre liste; eski sürüme geç | Yalnız seçili kanalın sürümleri listelenir; sessiz kurulum eski sürümün üstüne yazar | K | surum-secici, surumler-kanala-gore |
| U4 | Kanal metni | Ayarlarda kanal açıklamasını 8 dilde oku | Metin "beta yalnız beta alır" davranışını anlatır (**31.12.2026 kontrol: `setDesc_updateChannel` 8 dilde bunu zaten söylüyor**) | K okur | beta-yalniz-beta |
| U5 | Yenilikler rozeti ve penceresi | Güncelleme sonrası ilk açılış | Rozet çıkar, pencere kendiliğinden açılır mı kararı kurucuda | K karar | beta3-bulgulari, yenilikler-otomatik |

## 2. Kurulum (NSIS) ve kurulum aralığı penceresi
| # | Deneme | Adımlar | Beklenen | Kim | Bağlı açık işler |
|---|---|---|---|---|---|
| I1 | Sessiz kurulum üstüne yazma | Eski sürüm kurulu iken güncelle | Eski sürümün üstüne kurulur, ayarlar korunur | K | surum-secici, kurulum-penceresi |
| I2 | Kurulum süresi ölçümü | `installMs` / `installerMs` değerini güncelleme sonrası günlükten oku | Önceki ölçümler: 24,6 / 32,5 sn; yeni değer kıyaslanır | K ölçer, C tabloya yazar | kurulum-boyutu, kurulum-suresi-olcum, kurulum-suresi-ayrinti |
| I3 | Kurulum aralığı penceresi | Editör kapandıktan sonra yeniden açılana kadar bak | "Güncelleniyor" penceresi görünür (**kod var:** `update-helper.cjs`, Windows WPF, Linux zenity; test geçiyor; gerçek kurulumda görülmedi) | K doğrular | guncelleme-ekrani, guncelleme-gercek-deneme |
| I4 | İndirme hızı | Gerçek ağda beta indir | Hız ve süre kaydedilir, fark (blockmap) indirmesi çalışır | K | beta2-bulgulari |
| I5 | Linux/macOS | AppImage açılır, macOS dmg açılır (imzasız: "yine de aç") | Açılır; macOS'ta otomatik güncelleme yok (belgelenmiş) | K (makine gerekir) | kurulum-penceresi |
| I6 | latest-mac.yml | İlk betada dosyanın 4 dosya listelediğini doğrula | 4 girdi (mimari bölme) | C doğrular (release dosyası) | ci-hizlandirma-mac-bol |

## 3. Uzak geliştirme (SSH/SFTP)
| # | Deneme | Beklenen | Kim | Bağlı açık işler |
|---|---|---|---|---|
| S1 | Anahtar dosyası ile bağlan, aç, kaydet | Bağlanır, SFTP gezgini açılır | K (sunucu gerekir) | ssh-deneme-bitti |
| S2 | Parola ile bağlan | Bağlanır; parola diske yazılmaz | K | ssh-gercek-deneme, ssh-ajan-hata, ssh-sftp-mesaj |
| S3 | Bağlantı kopması | Ağı kes/sunucuyu durdur | Anlaşılır hata, yeniden bağlan; yarım yazma yok | K | ssh-gercek-deneme, ssh-ajan-hata |
| S4 | SFTP açılamaması | SFTP kapalı sunucu | Ayrı hata mesajı (8 dil) | K | ssh-gercek-deneme |
| S5 | Ajan kapalı hatası | Uzak oturumda ajan komutu | Açık, anlaşılır ret | K | ssh-gercek-deneme |

## 4. GitHub girişi
| # | Deneme | Beklenen | Kim | Bağlı açık işler |
|---|---|---|---|---|
| G1 | Cihaz akışı ile giriş | Kod gösterilir, tarayıcıda onay, hesap görünür | K | github-giris-denendi |
| G2 | Özel depo klonla/it | Çalışır (`repo` kapsamı, S-18 kabul) | K | github-giris-denendi |
| G3 | Çıkış | Token silinir, profil görünmez | K | github-giris-denendi |

## 5. Sürüm hattı ve ölçümler (Claude yapar)
| # | Deneme | Kim | Bağlı açık işler |
|---|---|---|---|
| R1 | Beta betiği uçtan uca (`beta:release`) bir kez bitirilsin | C | beta-betik-duzeltme |
| R2 | İlk gerçek PR süresi ve sürüm koşusu süresi ölç | C | ci-hizlandirma-1, ci-hizlandirma-3b, ci-hizlandirma-dengeleme |
| R3 | `perf:render` aşımı PR yorumunda görünür | C | render-gerileme |
| R4 | Bellek senaryosu, Monaco `language/` denetimi | C | bellek-sizinti-denetimi, editor-paketi-kucuk |
| R5 | Kod imzalama başvurusu (kurucu kararı B1) | K | kod-imzalama-arastirma |

## Sonuç günlüğü
| Tarih | Deneme | Sonuç |
|---|---|---|
| 31.12.2026 | Plan yazıldı | Hiçbir deneme koşulmadı |

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[updates]]
- **Kardeş notlar:** [[updates-bulgular]] · [[updates-cokme-gunlugunden-sorun-bildirme-30-12-2]] · [[updates-gecmis]] · [[updates-kurulum-araligi-penceresi-28-12-2026]] · [[updates-sorun-bildir-ve-sessiz-yenilikler-rozeti]] · [[updates-surum-secici-belirli-surume-gec-eski-sur]] · [[updates-tam-pencere-guncelleme-ekrani-28-12-2026]] · [[updates-yenilikler-karsilamasi-06-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Ek: fuse denemesi (C15, 31.12.2026)
Paketlenmiş sürümde `build.electronFuses.grantFileProtocolExtraPrivileges: false` dene: açılış, Monaco (çalışanlar), yazı tipleri, önizleme ve ajan penceresi çalışıyorsa kalıcı yap ve `electron-hardening.test.cjs`e ekle; bozuluyorsa gerekçesini `electron-guvenlik-denetimi.md`ye yaz. Geri dönüş: ayarı sil, yeniden paketle.
