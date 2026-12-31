---
type: ayrinti
parent: extensions
purpose: Kod çalıştıran yerel eklenti API'sinin güvenli tasarımı ve uygulaması (23.12.2026): tehdit modeli, KVKK, izin modeli, yalıtım ortamı (nova-ext: + sandbox iframe + Worker), sınırlar, kapatma anahtarı (varsayılan kapalı); gerçek Electron doğrulaması e2e-live extsandbox
status: güncel
---
# Eklenti API tasarımı (kod çalıştıran eklentiler)

> Üst aksiyon: [[actions/extensions|extensions]]. Kurallar: [[actions/security-kvkk|security-kvkk]]. Open VSX eklentileri yalnız **tema** katkısıdır ve kod çalıştırmaz; bu not o sınırı değiştirmez. Karar: DECISIONS 23.12.2026 (tasarım) ve 23.12.2026 (çalışma ortamı, kurucu onayı: `nova-ext:` protokolü + `frame-src` dar eklemesi).

## 1. Kapsam
- **İlk dilim (tasarlandı):** çalışma klasöründeki `.nova/extensions/<ad>/` yerel eklentisi: `extension.json` manifesti (`contributes.commands`) + `main.js` işleyicisi. API yüzeyi iki çağrı: `nova.window.showMessage(text)` ve `nova.workspace.readActiveFileText()` (yalnız `workspace.read` izniyle).
- **Dışı:** Open VSX VSIX'leri (dokunulmaz, yalnız tema), ağ, dosya yazma, terminal, süreç, başka eklentiyle konuşma, arayüz bileşeni (webview), `nova-ext` dışı kaynaktan kod yükleme.
- **Uygulanan:** saf politika `src/services/extSandboxPolicy.ts` + çalışma ortamı (ana süreç `electron/workspace/ext-sandbox.cjs`, arayüz `extSandboxHost.ts`/`extSandboxRuntime.ts`/`ExtSandboxUi.tsx`). Ayar `extSandbox` varsayılan **kapalı** (bkz. §7, §9).
- **Eklenti yazma:** `main.js` içinde `nova` genel nesnesi: `nova.commands.register(id, işleyici)` (yerel kayıt, ana tarafa istek atmaz), `nova.window.showMessage(text)`, `nova.workspace.readActiveFileText()`. `main.js` bir sınıf/ES modülü değil, işlev gövdesidir (`nova` parametresi, `use strict`).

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

Seçilen mimari ayrıntısı (UYGULANDI; tek fark: eklenti kodu protokolden değil IPC ile gelir, aşağıda 1):
1. Ana süreç `nova-ext:` protokolünü kaydeder (yalnız ayar açıkken işleyici eklenir); yalnız sabit `frame.html` ve `boot.js` sunar, başka her yol 404. **Eklenti kodu protokolden sunulmaz:** `extsb:load` onaylı özetle eşleşen baytları (yol doğrulama, gerçek yol eşitliği, 128 KB, symlink/junction yok) ana süreçte okuyup verir, çerçeve bunu Blob Worker'a koyar. Böylece onaylanan bayt ile çalışan bayt aynıdır (TOCTOU yok) ve protokolün dosya sistemi yüzeyi sıfırdır. Yanıt başlığı: `Content-Security-Policy: default-src 'none'; script-src nova-ext:; worker-src nova-ext:; connect-src 'none'; img-src 'none'; frame-src 'none'; form-action 'none'` (+ `Cross-Origin-Resource-Policy`). CSP başlıkla gelir, meta ile değil, ve ebeveynden devralınmaz.
2. Çerçeve `sandbox="allow-scripts"` (opak köken; `allow-same-origin`, `allow-top-navigation`, `allow-popups` YOK). Ebeveyn CSP `frame-src`'ine `nova-ext:` eklenmesi gerekir: bu **tek** CSP değişikliğidir, yalnız bu şema için ve kararla (gevşetme değil, dar ekleme).
3. Eklenti kodu çerçevede `Blob` URL'li bir Worker olarak çalışır (opak köken Worker'ı yalnız Blob ile kurabilir; `worker-src blob:`; Blob Worker çerçevenin CSP'sini miras alır: gerçek Electron'da doğrulandı). Ana iş parçacığını kilitleyemez. Ana taraf zaman aşımında çerçeveyi kaldırır (Worker ölür). Gözlem: çerçeve Electron'da ayrı işlemde (OOPIF) çalışır.
4. Worker önyüklemesi **izin listeli** global temizler (ES yerleşikleri + timer/URL/TextEncoder vb. dışındaki her ad zincirden silinir; `nova` donmuş nesnedir): CSP ana engel, bu ek katmandır. Ham sınamada (temizlik atlanarak) da hiçbir ağ vektörü geçmedi; ayrıca iç içe Blob Worker CSP ile engellenmez, temizlikle silinir.
5. Tek kanal `postMessage`: çerçeve → ebeveyn iletileri `event.source`/`event.origin === 'null'` ile ve `parseExtMessage` ile doğrulanır; ebeveyn → çerçeve iletileri yalnız `HostToExt` şemasındadır.

## 6. Sınırlar
`EXT_LIMITS` (tek kaynak `extSandboxPolicy.ts`; ana süreç kopyası testle eşitlenir): manifest 16 KB, kod 128 KB, ileti 64 KB (bayt, derinlik 6), okuma sonucu 512 KB, `showMessage` 500 karakter, en çok 20 komut, bekleyen çağrı 8, en çok 5 etkin eklenti, 100 ileti/sn, etkinleştirme 3 sn, çağrı 2 sn. Aşımda eklenti sonlandırılır ve oturum boyunca devre dışı kalır (Çökme günlüğüne yalnız ad ve neden: içerik yok).

## 7. Kapatma anahtarı
Ayar `extSandbox` **varsayılan KAPALI** (gizli değil, Eklentiler kategorisi, açıklama metni riski söyler). Kapalıyken manifest bile okunmaz, çerçeve oluşturulmaz, protokol işleyicisi kayıtlı olmaz. Ayar kapanınca tüm çerçeveler hemen kaldırılır. Ayar eklendi (`settingsSchema.json`, kategori Eklentiler, açıklamalı anahtar; 8 dil `uiTextExtSandbox.ts`). Ayar `extsb:enable` ile ana sürece bildirilir; kapalıyken ana süreçteki her `extsb:*` çağrısı `disabled` döner.

## 8. İmza ve kaynak uyarısı
Yalnız yerel klasör eklentisi vardır; imza/mağaza doğrulaması yok, bu yüzden her onay penceresinde kaynak etiketi ve "yalnız tanıdığın kodu çalıştır" uyarısı zorunludur. Open VSX VSIX'leri bu yola **bağlanmaz** (indirilen kodun çalıştırılması ayrı karar ve imza/derleme doğrulaması ister).

## 9. Uygulananlar ve Uygulanmayanlar
**Uygulandı (23.12.2026):** politika (`extSandboxPolicy.ts`), ana süreç modülü (`ext-sandbox.cjs`: protokol, yükleyici, onay deposu, 6 IPC), arayüz (çerçeve yöneticisi, çalışma zamanı, onay penceresi, palet komutları), ayar `extSandbox` (varsayılan kapalı), 8 dil metinleri, `frame-src`'e `nova-ext:` (başka CSP değişikliği yok). Testler: `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs` ve gerçek Electron'da `E2E_ONLY=extsandbox node scripts/e2e-live.cjs`.

**Gerçek Electron'da kanıtlananlar (e2e-live extsandbox):** (1) zararsız eklenti çalışır, komutu palette görünür, ileti ad önekiyle düz metin; (2) izin yokken `readActiveFileText` reddedilir, izinle etkin dosya okunur; (3) saldırı eklentisi (fetch, XHR, WebSocket, EventSource, importScripts, import(), sendBeacon, IndexedDB, localStorage, window/parent/top/electronAPI, eval/Function/constructor, iç içe Worker) hiçbir şey sızdıramaz, yerel TCP dinleyicisine **0** bağlantı gelir (dinleyici pozitif kontrolle doğrulandı); (4) CSP katmanı tek başına: temizlik atlanarak çerçeve ana iş parçacığı ve Blob Worker'da ham sınama, `parent.document`/`top.electronAPI` SecurityError, opak köken (`null`), localStorage/cookie/IndexedDB yasak, `eval` EvalError, satır içi betik/img/css/script/iframe/form engelli, dinleyiciye 0 bağlantı; **kontrol:** aynı Worker sınaması CSP'siz çerçevede dinleyiciye ulaşır (yöntem gerçekten yakalıyor); (5) sonsuz döngü ~3 sn'de sonlanır, arayüz tepkisi etkilenmez (en yavaş çağrı ms düzeyinde); (6) bellek bombası zaman aşımıyla sonlanır, ana pencere ayakta; (7) kod değişince yeniden onay, ayar kapanınca çerçeveler hemen kalkar; (8) güvenilmeyen klasörde komut/çerçeve yok.

**Uygulanmadı (bilerek):**
- Open VSX VSIX'lerinin bu yola bağlanması (indirilen kodun çalıştırılması ayrı karar + imza doğrulaması).
- Ağ/yazma/terminal izinleri, webview/arayüz bileşeni, eklentiler arası iletişim.
- İmza/mağaza doğrulaması: kaynak etiketi her onayda "Yerel, imzasız, doğrulanmamış".
- ~~Çalışırken kod değişikliğinin canlı algılanması~~ **Uygulandı (23.12.2026):** odak olayında + dar `fs.watch` ile algılanır, eklenti hemen durur, yeniden onay istenir (bkz. `docs/brain/actions/extensions.md`).
- **Sert** bellek sınırı (Worker `resourceLimits` web'de yok, `performance.memory` Worker'da yok): **mümkün değil**. Yerine ölçüme dayalı sonlandırma var (nabız gecikmesi + eklenti işleminin belleği, eşik aşımı SONRADAN yakalanır); hızlı bellek ayıran kod ölçümden önce yalnız kendi işlemini çökertebilir. Her eklenti kendi konağında (`frame-<ad>`) = kendi işleminde çalışır.

## 10. Geri alma ve sorun giderme
Ayarı kapat: tüm çerçeveler kalkar, protokol işleyicisi kaldırılır, `extsb:*` reddeder. Tamamen kaldırmak için `ext-sandbox.cjs`, `extSandbox*` dosyaları ve index.html'deki `nova-ext:` silinir; başka yere bağlı değildir. Onayları temizlemek: palet → "Bu klasördeki eklenti onaylarını kaldır" ya da `userData/ext-consent.json` silinir.

## 11. İkinci tur (24.12.2026): bellek eşikleri, yok-say, şablon, workspace.search
**Bellek eşikleri (ayar).** `extMemWarnMb` (128-512, varsayılan 256) ve `extMemKillMb` (384-1536, varsayılan 768) yalnız `extSandbox` açıkken görünür. Tek kaynak `extSandboxPolicy.ts` `EXT_MEM_RANGE` + `resolveMemLimits` (sayı değilse varsayılan, aralığa sıkıştırma, **uyarı < sonlandırma zorunlu**: değilse sonlandırma = uyarı + 64 MB). Ana süreç `ext-sandbox.cjs` aynı aralığı ve kuralı yeniden uygular (`MEM_RANGE`, `resolveMemLimits`; test iki tarafı ızgarada karşılaştırır). `extsb:setLimits(warnMb, killMb)` yalnız iki sayıyı kabul eder, ETKİN değeri döndürür; istemci (`extSandboxRuntime.ts` `setExtTuning`) onu kullanır, ana süreç ulaşılamazsa yerel sonucu. `assessHealth/hbTick` eşiği parametre alır (varsayılan = eski sabitler). Ayar değişince eklentiler yeniden başlamaz.
**"Yavaş" yok-say.** `extSlowIgnore` (virgülle ayrılmış eklenti adları, en çok 20, ad deseni sıkı). `slowNoticeAllowed`: listedeki eklentinin YALNIZ "yavaş" bildirimi susar. Ölçüm, bellek uyarısı ve sonlandırma (yanıt vermiyor, bellek) etkilenmez; bellek uyarı eşiğini aşan eklentinin bildirimi liste ile susturulamaz. "Yavaş" bildiriminde "Bunun için yavaş uyarısını kapat" düğmesi listeye ekler (`addSlowIgnore`). Satır içi bildirim `role=status`; düğme tek eylem.
**Eklenti şablonu (`nova-ext init`).** Palet "Eklenti şablonu oluştur" → ad penceresi (ad = `NAME_RE`) → uygulama içi onay (`useConfirm`) → `extsb:init(name)`. Ana süreç: ayar açık + güvenilir + yerel kapısı, `.nova` ve `.nova/extensions` gerçek klasör olmalı (sembolik bağ/junction reddi), hedef klasör `fs.mkdirSync` (özyinelemesiz) ile alınır: var olan klasör/dosya (boş olsa da) `exists` döner, ÜZERİNE YAZILMAZ. Dosyalar `wx` geçici dosya + `rename` ile atomik yazılır; yarım kalırsa yalnız kendi yarattığı klasör silinir; sonuç `readExtension` ile doğrulanır. Şablon izinsizdir (en az yetki), tek komut (`<ad>.hello`).
**workspace.search.** Yeni izin adı `workspace.search` (manifestte AÇIKÇA istenmedikçe verilmez; onay penceresinde ayrı satır, 8 dilde `esbPermSearch`). Politika: sorgu 2-100 karakter düz metin (denetim/bidi karakteri yok), eklenti başına 10 sn'de 5 çağrı (`windowAllow`), en çok 50 sonuç, sonuç JSON'u 48 KB, satır metni 200 karakter, `capSearchResults` istemcide ikinci süzgeç (mutlak yol, `..`, gizli dosya adı elenir). Ana süreç `extsb:search(ad, sorgu)`: kapı + ad deseni + sorgu denetimi, **her çağrıda** manifest izni ve onay özeti yeniden okunur (renderer'ın izin iddiasına güvenilmez; sonradan izin eklemek özeti bozar), ayrı hız sınırı ve eşzamanlılık 1, 1,5 sn zaman bütçesi (iptal sinyali), mevcut arama motoru `searchText` (gizli dosya, ikili, yok-sayılan klasör, sembolik bağ atlama korumaları) + `SECRET_FILE` + `.nova/` hariç, kök dışı yol elenir. Eklentiye yalnız `{ rel, line, text }` gider (mutlak yol/kullanıcı klasörü yok). Sandbox/CSP değişmedi.

**workspace.search seçenekleri (24.12.2026).** İkinci argüman `{ regex, caseSensitive, wholeWord, files }` (yalnız boolean; bilinmeyen anahtar/tür reddedilir). Yeni izin eklenmedi: aynı izin, aynı sınırlar ve süzgeçler. Regex ana süreçte ReDoS sezgisi + zaman bütçesiyle çalışır; `files` yalnız yolu eşler, içerik okunmaz. KVKK etkisi değişmez (eklentiye yalnız göreli yol/satır/kısa metin gider, cihazdan çıkmaz).
**KVKK:** ölçüm ve arama yalnız cihazda; hiçbir şey ağa gitmez, kaydedilmez. Yok-say listesi yalnız eklenti adı (yerel ayar).
**Test:** `scripts/tests/ext-api-tuning.test.cjs` (politika, ana süreç gerçek dosya sistemi + gerçek arama motoru, ExtHost sahte DOM ile saldırı eklentileri, gerçek zamanlayıcıyla eşik/yok-say); gerçek Electron: `E2E_ONLY=extapi` (arama saldırıları, eşikler, yok-say düğmesi, şablon, 8 dilde bildirim/onay penceresi metin-taşma-yön denetimi).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[extensions]]
- **Kardeş notlar:** [[eklenti-ajan-araclari]] · [[eklenti-imza-magaza-tasarimi]] · [[eklenti-imza-uygulama]] · [[extensions-dosya-izleme-saglik-olcumu-ve-islem-yali]] · [[extensions-eklenti-sablon-turleri-24-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
