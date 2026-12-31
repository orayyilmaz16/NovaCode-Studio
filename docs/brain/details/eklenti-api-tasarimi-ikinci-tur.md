---
type: ayrinti
parent: extensions
status: güncel
purpose: Eklenti API tasarımı: ikinci tur (24.12.2026) bellek eşikleri, yok-say, şablon, workspace.search
---
# Eklenti API tasarımı (kod çalıştıran eklentiler) (devam)

> Önceki bölümler: [[eklenti-api-tasarimi]].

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
- **Kardeş notlar:** [[eklenti-ajan-araclari]] · [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]] · [[eklenti-imza-uygulama]] · [[extensions-calisirken-kod-degisimi-algisi-23-12-202]] · [[extensions-dosya-izleme-saglik-olcumu-ve-islem-yali]] · [[extensions-eklenti-sablon-turleri-24-12-2026]] · [[extensions-yerel-eklenti-calisma-ortami-23-12-2026-]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
