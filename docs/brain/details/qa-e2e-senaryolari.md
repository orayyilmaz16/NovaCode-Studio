---
type: ayrinti
parent: qa-automation
purpose: e2e:live gerçek Electron senaryolarının tur tur ayrıntıları
status: güncel
---
# QA: e2e senaryo ayrıntıları

> Üst aksiyon: [[actions/qa-automation|qa-automation]] (kurallar ve doğrulama orada). Bu not o aksiyondan 24.12.2026'da taşınan ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## e2e:live gezgin senaryosu (22.12.2026)
`E2E_ONLY=explorer`: sağ tık menüsünden Kopyala/Kes/Yapıştır/Çoğalt/Geri al, Ctrl+tık çoklu seçim ve Ctrl'lu/Ctrl'suz sürükle-bırak gerçek uygulamada denenir, sonuçlar dosya sisteminden doğrulanır. Ağaç öğeleri tam yola (`title`) göre seçilir; sayfa koduna değerler `app.call(fn, ...args)` ile **değer olarak** geçer (koda gömülmez, CodeQL `js/bad-code-sanitization` bunu ister). `E2E_DEBUG=1` sayfa konsolunu yansıtır. Ayrıntı: testing.

## e2e gezgin senaryosu: sağlamlaştırma ve kapsam (22.12.2026)
Senaryo klasör kopyalama, aynı klasöre yapıştırınca ad çakışması (`f1 copy.txt`), Shift+tık aralık seçimi ve erişilebilirlik özniteliklerini (`aria-multiselectable`, `aria-selected`, `aria-live` duyuru bölgesi) de sınar (28 denetim). `rightClickPick` menü öğesini bekler, satır animasyonu bittikten sonra konumu yeniden ölçer ve bir kez yeniden dener: animasyon sırasında ölçülen konum kayık olduğundan adımlar rastgele düşüyordu; düzeltmeden sonra 4 ardışık koşu temiz.

## Özellikler ve kopyalama denetimleri (22.12.2026)
`e2e-live` gezgin senaryosu menüdeki Özellikler ve Adı kopyala öğelerini tıklar, ağacın ayakta kaldığını doğrular (30 denetim); `fs-handlers.test.cjs` `fs:statItem` için boyut, klasör öğe sayısı ve çalışma klasörü dışı reddi sınar.

## Yer imi ve satır sonu denetimleri (23.12.2026)
`e2e-live` arama/kaydet senaryosu Ctrl+Alt+K ile yer imi eklenip `localStorage`'a yazıldığını, kenar işaretinin çizildiğini ve durum çubuğundaki LF/CRLF yazısına tıklayınca satır sonunun döndüğünü gerçek uygulamada sınar. İlk koşuda gösterge çevirmeden sonra tazelenmiyordu (imleç oynamadığı için); bileşene elle tazeleme eklenerek düzeltildi.

## Sekme sabitleme denetimi (23.12.2026)
`e2e-live` arama/kaydet senaryosu iğneye basınca sekmenin sabitlendiğini ve kapat düğmesinin kalktığını, yolun `localStorage`'a yazıldığını, Ctrl+W'nin sabitlenmiş sekmeyi kapatmadığını ve sabitleme kalkınca düğmenin geri geldiğini gerçek uygulamada sınar (iki ardışık koşu temiz).
`E2E_ONLY=extsandbox` (23.12.2026): yerel eklenti yalıtımı gerçek Electron'da sınanır: yerel TCP dinleyicisi (pozitif kontrollü) eklenti ağ saldırısında 0 bağlantı görmeli; çerçeve CDP ile (OOPIF hedef oturumu) ham CSP sınamasından geçer ve aynı Worker sınaması CSP'siz çerçevede dinleyiciye ulaşır (kontrol); sonsuz döngü ve bellek bombası zaman aşımıyla sonlanır, izin/güven/yeniden onay kapıları denetlenir. Başka bir geliştirme sunucusu 5173'teyse `E2E_PORT=<boş port>` ver: betik dist'i o portta sunar ve ana sürece `NOVA_DEV_PORT` (yalnız paketlenmemiş sürümde geçerli) iletir; aksi hâlde `localhost` ::1 üzerindeki başka sunucuya gidip yanlış kodu sınayabilir. Betikte `Kapat` metnine tıklama: başlık çubuğunun pencere kapatma düğmesiyle eşleşir ve uygulamayı kapatır.

## Toplu yeniden adlandırma denetimi (23.12.2026)
`e2e-live` gezgin senaryosu çoklu seçimden iletişim kutusunu açar, deseni yazar, canlı önizlemeyi doğrular ve gerçek diskte `toplu-1/2/3.txt` oluştuğunu, içeriklerin korunduğunu sınar (iki ardışık koşu temiz).

## e2e seçici dersi: sayfada hep var olan canlı bölgeler (23.12.2026)
`HelpLayer` iki görünmez ekran okuyucu bölgesi (`role=status`, `aria-live`) tüm sayfada tutar. Testlerde `document.querySelector('[role=status]')` ya da `[aria-live=polite].sr-only` ilk eşleşeni alır ve yanlış öğeyi bulur: seçiciyi bileşene (`[role=dialog] [role=status]`) daralt ya da tüm eşleşenlerde `some` kullan. Canlı bölgeye `role=alert` VERME: boş bile olsa `smoke:ui` onu ErrorBoundary sayar (bölge `role=status` + `aria-live=assertive` kullanır).

## Eklenti sağlığı ve gerçek SSH senaryoları (23.12.2026)
- `E2E_ONLY=exthealth` (`extHealth()`): çalışan eklentinin dosyası **odak olayı olmadan** değişince durur + yeniden onay (~0,3-0,7 sn), aynı bayt yazımı onayı korur, "Eklenti durumunu göster" (yanıt süresi, CPU, bellek), komut dışı sonsuz döngüde "yavaş" uyarısı sonra `yanıt vermiyor` sonlandırması (arayüz donmaz), yavaş bellek sızıntısında uyarı + sonlandırma. Ayrıntı: [[extensions]].
- `E2E_ONLY=ssh` (`sshRemote()`): yerel Docker OpenSSH'e (yalnız 127.0.0.1, geçici kimlik bilgisi; Docker yoksa atlanır) karşı gerçek Electron'da bağlanma, dosya işlemleri, kapsamlı arama. Ayrıntı: [[remote-ssh]].
- Yalnız tek bölüm: `E2E_PORT=<boş port> E2E_ONLY=<ad> node scripts/e2e-live.cjs`; çalıştırmadan önce `npm run build`.

## Yeni arayüzler için gerçek Electron senaryosu: `E2E_ONLY=newui` (23.12.2026)
`scripts/e2e-live.cjs` `newUi()`: karşılama Başlarken listesi + son klasörü unut/temizle (`recent-folders.json` dosyası denetlenir); sekme sağ tık menüsü (konum), Shift+F10, "Diğerlerini kapat" (sabit ve kaydedilmemişi atlar); girinti menüsü (çevirme, tek geri alma, algılama); palet satır sıralama (seçimde, tek geri alma); Ctrl+P `dosya:satır`; Ctrl+F1 (Monaco odaktayken, Esc ile odak dönüşü); arama kapsamı (Tam, Akıllı); terminal Ctrl+F, sarılmış satır, yan yana bölme. Çalıştırma: `npm run build` sonra `E2E_PORT=<boş port> E2E_ONLY=newui node scripts/e2e-live.cjs` (varsayılan koşuya dahildir).
**Dersler:** (1) `app.key('Home'|'Delete', …)` `windowsVirtualKeyCode` 13 gönderir (Enter): Monaco'ya giden çok harfli tuşlar için `vkey(...)` ile gerçek VK kodu ver. (2) Şablon dizgesinde `\d` `d` olur; `ev` ifadelerinde `\\d` yaz. (3) Sekme sayımında `.nova-tab[role=tab]` kullan (alt panel sekmeleri de `role=tab`). (4) Girinti sekmeye çevrilince Monaco `insertSpaces` seçeneği false kalır; geri alma metni döndürür ama Ctrl+S biçimlendirici sekmeyle yeniden çevirir: geri almayı diske değil çizim genişliğine bakarak sına. (5) **Kaynak Denetimi ve tüm `git:*` IPC'leri GitHub oturumu ister** (`github-required`), e2e'de oturum yok: dal karşılaştırma/commit türü arayüzü bu yolla sınanamaz (arka uç `git-compare.test.cjs`'de sahte oturumla gerçek gitle sınanır).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[qa-automation]]
- **Kardeş notlar:** [[qa-automation-e2e-e2e-only-support-sorun-bildir-ve-yen]] · [[qa-automation-e2e-e2e-only-viewers-24-12-2026]] · [[qa-automation-e2e-live-notu-27-12-2026]] · [[qa-automation-erisilebilirlik-denetimi-axe-core-30-12-]] · [[qa-automation-erisilebilirlik-denetimi-npm-run-a11y-au]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
