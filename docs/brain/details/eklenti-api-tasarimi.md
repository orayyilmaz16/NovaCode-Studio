---
type: ayrinti
parent: extensions
purpose: Kod çalıştıran eklenti API'sinin güvenli tasarımı (23.12.2026): tehdit modeli, KVKK, izin modeli, yalıtım ortamı seçimi, sınırlar, kapatma anahtarı; yalnız saf politika katmanı yazıldı, çalıştırma ortamı bilerek ertelendi
---
# Eklenti API tasarımı (kod çalıştıran eklentiler)

> Üst aksiyon: [[actions/extensions|extensions]]. Kurallar: [[actions/security-kvkk|security-kvkk]]. Bugün Open VSX eklentileri yalnız **tema** katkısıdır ve kod çalıştırmaz; bu not o sınırı değiştirmez. Karar: DECISIONS 23.12.2026.

## 1. Kapsam
- **İlk dilim (tasarlandı):** çalışma klasöründeki `.nova/extensions/<ad>/` yerel eklentisi: `extension.json` manifesti (`contributes.commands`) + `main.js` işleyicisi. API yüzeyi iki çağrı: `nova.window.showMessage(text)` ve `nova.workspace.readActiveFileText()` (yalnız `workspace.read` izniyle).
- **Dışı:** Open VSX VSIX'leri (dokunulmaz, yalnız tema), ağ, dosya yazma, terminal, süreç, başka eklentiyle konuşma, arayüz bileşeni (webview), `nova-ext` dışı kaynaktan kod yükleme.
- **Uygulanan:** yalnız saf politika katmanı `src/services/extSandboxPolicy.ts` (manifest, ileti şeması, izin kapısı, sınırlar). **Çalıştırma ortamı yok** (bkz. §5 ve §9).

## 2. Tehdit modeli
Eklenti kodu **düşmandır**: klasörü açan kullanıcı kodun yazarı olmayabilir (depo klonu, indirilen proje).

| Tehdit | Örnek | Karşı önlem |
|---|---|---|
| Dosya sızdırma | Etkin dosyayı/başka dosyayı okuyup dışarı yollamak | Okuma yalnız `workspace.read` ile, yalnız ETKİN dosya metni; gizli dosya (`SECRET_FILE`) reddi; ağ yok (§5) |
| Ağ çıkışı | `fetch`, `XMLHttpRequest`, `WebSocket`, `import('https://…')`, `<img src>` ile sorgu dizesinde sızıntı | Başlık (header) tabanlı CSP `connect-src 'none'`, `img-src 'none'`, `script-src` yalnız kendi kaynağı; ağ izni YOK |
| IPC kaçışı | `window.electronAPI`, `parent.*`, `top.*` | Opak köken (`sandbox` `allow-same-origin` YOK), `allow-top-navigation` YOK; preload köprüsü yalıtım çerçevesine hiç açılmaz; ana pencereyle tek kanal postMessage RPC |
| Prototype pollution | `__proto__`, `constructor` anahtarlı iletiler | Ana taraf yalnız şema doğrulanmış, düz nesne iletisini işler (`parseExtMessage`); ayrıcalıklı anahtar reddi; ileti yapısal kopya/JSON, ana taraf nesnesi paylaşılmaz |
| Sonsuz döngü / bellek | `while(true)`, devasa dizi | Ayrı iş parçacığında çalışma + ana tarafta zaman aşımı → sonlandır (`terminate`); ileti boyutu/derinliği ve bekleyen çağrı sınırı |
| Kullanıcı arayüzü sahteciliği | `showMessage` içinde HTML, bidi karakter, uzun metin | Düz metin (React metni, HTML yok), 500 karakter, denetim/bidi karakterleri atılır; iletide eklenti adı önek olarak gösterilir |
| Kod değişimi (rug pull) | Onaydan sonra `main.js`'i değiştirmek | Onay `ad + sürüm + izinler + main.js SHA-256` üzerine; özet değişirse yeniden onay |
| Güvenilmeyen klasör | Klonlanmış depo | Güvenilmeyen (trust) klasörde eklenti ASLA başlamaz (LSP/hata ayıklayıcıyla aynı kural) |
| Kaynak tüketimi (çok eklenti) | 100 eklenti | En çok 5 etkin eklenti, her biri tek Worker |

## 3. KVKK etkisi
| Veri | Amaç | Hukuki sebep | Saklama | Yurt dışı |
|---|---|---|---|---|
| Eklenti kodu ve manifest (kullanıcının klasöründen yerel okunur) | Kullanıcının kurduğu komutu çalıştırmak | Kullanıcının açık onayı (eklenti başına) | Onay kaydı yerelde, kullanıcı silene dek (yalnız ad, sürüm, izinler, özet; içerik yok) | Yok |
| Etkin dosya metni (`workspace.read` izniyle eklenti koduna gider) | Komutun işlevi | Kullanıcının onayladığı izin | Bellekte, çağrı bitince atılır; diske yazılmaz | Yok: yalıtım ağı keser; eklenti kendi sunucusuna gönderemez |

- **Kullanıcı kodu/içeriğinin 3. partiye gitmesi:** tasarım bunu yapısal olarak engeller (ağ izni yok, CSP). Eklenti AI sağlayıcıya, analitiğe ya da başka servise bağlanamaz; NovaCode da eklenti adına istek atmaz. İleride ağ izni eklenirse ayrı karar + KVKK değerlendirmesi şarttır (alıcı, yurt dışı aktarım, rıza metni).
- **Yönetici/kurucu adına onay verilemez**; onay yalnız o makinedeki kullanıcıdan gelir, kullanıcı geri alabilir (Ayarlar'da onayları temizle).
- Eklenti kodunun kendisi telemetri göndermez ve NovaCode eklenti kullanımını anonim sayaca yazmaz.

## 4. İzin modeli
- **Varsayılan: hiçbir izin yok.** Bilinen tek izin: `workspace.read` (etkin dosyanın metnini okur). Yazma, ağ, terminal, süreç izni **tanımlı değildir**; manifestte yazılırsa manifest reddedilir.
- Manifest bildirimseldir, bilinmeyen alan/anahtar reddedilir; `main` yalnız eklenti klasörü içinde göreli `.js`.
- Her API çağrısı ana tarafta yeniden yetkilendirilir (`authorizeCall`): izin beyan edilmiş **ve** kullanıcı onaylamış olmalı. İstemci tarafı iddiasına güvenilmez.
- `workspace.readActiveFileText`: yalnız çalışma klasörü içindeki, yerel (SSH değil), `SECRET_FILE` olmayan etkin dosya; sonuç `capReadResult` ile 512 KB.
- Onay penceresi: eklenti adı, sürüm, izin listesi, "Bu eklenti kodu bilgisayarında çalışır, ağa çıkamaz" uyarısı, kaynak etiketi: **"Yerel, imzasız, doğrulanmamış"**. İmza altyapısı yok; ileride imza eklenirse bu etiket değişir, yoksa uyarı kalır.

## 5. Yalıtım ortamı: seçim ve gerekçe
Uygulamanın CSP'si (`index.html`) gevşetilmez: `script-src 'self'`, `frame-src nova-preview: http://localhost:* http://127.0.0.1:*`, `connect-src 'self' data: blob: ws: wss:`, `worker-src 'self' blob: data:`.

| Aday | Sonuç |
|---|---|
| Paketlenmiş (aynı köken) Worker + global temizleme | **Reddedildi.** Aynı kökenden `fetch`/IndexedDB; global silinse bile `import('https://…')` söz dizimi silinemez (URL ile sızıntı); `wss:` açık |
| `<iframe sandbox srcdoc>` | **Reddedildi.** `srcdoc` ebeveynin CSP'sini devralır (`script-src 'self'`: satır içi betik/eval yok); çalışması için CSP gevşetilmeli |
| `utilityProcess` + Node izin modeli | **Şimdilik reddedildi.** Node `fs`/`net` varsayılan açık; `--permission` ağ kısıtını Electron'un `utilityProcess` içinde doğrulayamadık; çıkış sızıntısı güvenliği garanti edilemez |
| **Seçilen:** `sandbox="allow-scripts"` iframe (opak köken) + ana süreçte özel protokol `nova-ext:` (başlıkla CSP) + iframe içinde Worker | Önerilen mimari |

Seçilen mimari ayrıntısı:
1. Ana süreç `nova-ext:` protokolünü kaydeder; yalnız (a) sabit çerçeve sayfası ve (b) güvenilen çalışma klasöründeki `.nova/extensions/<ad>/main.js` (yol doğrulama, `realpath` içinde, 128 KB, sembolik bağ yok) sunar. Yanıt başlığı: `Content-Security-Policy: default-src 'none'; script-src nova-ext:; worker-src nova-ext:; connect-src 'none'; img-src 'none'; frame-src 'none'; form-action 'none'` (+ `Cross-Origin-Resource-Policy`). CSP başlıkla gelir, meta ile değil, ve ebeveynden devralınmaz.
2. Çerçeve `sandbox="allow-scripts"` (opak köken; `allow-same-origin`, `allow-top-navigation`, `allow-popups` YOK). Ebeveyn CSP `frame-src`'ine `nova-ext:` eklenmesi gerekir: bu **tek** CSP değişikliğidir, yalnız bu şema için ve kararla (gevşetme değil, dar ekleme).
3. Eklenti `main.js` bir Worker olarak çerçevede çalışır (kendi başlıklı CSP'si altında; ana iş parçacığını kilitleyemez). Ana taraf zaman aşımında çerçeveyi kaldırır (Worker ölür).
4. Çerçeve içi önyükleme Worker'ı **izin listeli** global temizler (ES yerleşikleri + `postMessage` dışı hepsi silinir, ES ara nesneleri dondurulur): CSP ana engel, bu ek katmandır.
5. Tek kanal `postMessage`: çerçeve → ebeveyn iletileri `event.source`/`event.origin === 'null'` ile ve `parseExtMessage` ile doğrulanır; ebeveyn → çerçeve iletileri yalnız `HostToExt` şemasındadır.

## 6. Sınırlar
`EXT_LIMITS` (tek kaynak `extSandboxPolicy.ts`): manifest 16 KB, kod 128 KB, ileti 64 KB (bayt, derinlik 6), okuma sonucu 512 KB, `showMessage` 500 karakter, en çok 20 komut, bekleyen çağrı 8, etkinleştirme 3 sn, çağrı 2 sn. Aşımda eklenti sonlandırılır ve oturum boyunca devre dışı kalır (Çökme günlüğüne yalnız ad ve neden: içerik yok).

## 7. Kapatma anahtarı
Ayar `extSandbox` **varsayılan KAPALI** (gizli değil, Eklentiler kategorisi, açıklama metni riski söyler). Kapalıyken manifest bile okunmaz, çerçeve oluşturulmaz, protokol işleyicisi kayıtlı olmaz. Ayar kapanınca tüm çerçeveler hemen kaldırılır. İlk dilimde ayar **eklenmedi** çünkü bağlanacak çalıştırma ortamı yok.

## 8. İmza ve kaynak uyarısı
Yalnız yerel klasör eklentisi vardır; imza/mağaza doğrulaması yok, bu yüzden her onay penceresinde kaynak etiketi ve "yalnız tanıdığın kodu çalıştır" uyarısı zorunludur. Open VSX VSIX'leri bu yola **bağlanmaz** (indirilen kodun çalıştırılması ayrı karar ve imza/derleme doğrulaması ister).

## 9. Uygulananlar ve Uygulanmayanlar
**Uygulandı:** `src/services/extSandboxPolicy.ts` (saf, kod çalıştırmaz, hiçbir yere bağlı değil) ve `scripts/tests/ext-sandbox.test.cjs` (şema/izin/boyut/derinlik/prototype saldırıları, politika dosyasında yasak belirteç yok, `.nova/extensions` okuyan kodda eval yok, bu notun bölümleri).

**Uygulanmadı (bilerek) ve neden:**
- Çalıştırma ortamı (`nova-ext:` protokolü, çerçeve, Worker, ayar, komut paleti bağı, onay penceresi, 8 dil metinleri): yalıtımın gerçek tarayıcı/Electron'da doğrulanması şart; bu turda Electron/dev sunucusu/smoke çalıştırılamadı. CSP başlığı, opak köken, `sandbox` ve Worker davranışı yalnız Node testiyle kanıtlanamaz. Doğrulanmamış güvenlik sınırı sunmak "güvenlik gevşetilmez" kuralına aykırı olurdu.
- `frame-src` CSP eklemesi: kurucu kararı ve gerçek uygulama doğrulaması ister.
- Yeni IPC kanalı eklenmedi (`ipc-input-report` etkilenmez); planlanan protokol işleyicisi yol doğrulaması ve test ister.

## 10. Sonraki dilim için kontrol listesi
1. Başlık CSP'li `nova-ext:` protokolü + yol/güven/boyut testleri (birim) ve gerçek Electron'da: `fetch`, `import('https://…')`, `parent.electronAPI`, `top.location`, `while(true)`, bellek patlatma, `<img>` sızıntısı denemeleri (elle test rehberi `elle-test-rehberi` notuna).
2. Çerçeve + Worker + RPC; zaman aşımı sonlandırma testi.
3. Ayar `extSandbox` (varsayılan kapalı), onay penceresi, 8 dil metinleri, trust kapısı.
4. `docs/brain/details/security-ipc-kanallari.md` ve ipc işaretleri, KVKK tablosu, wiki, SECURITY.md güncellemesi.
5. Sorun çıkarsa: ayarı kapat; protokol işleyicisi kayıtlı değilse yüzey yok.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[extensions]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
