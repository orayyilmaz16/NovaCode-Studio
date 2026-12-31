---
type: ayrinti
parent: terminal
purpose: Panel davranışı, çıktıda arama, bölme ve dışa aktarma tur ayrıntıları
status: güncel
---
# Terminal: tur ayrıntıları

> Üst aksiyon: [[actions/terminal|terminal]] (kurallar ve doğrulama orada). Bu not o aksiyondan 24.12.2026'da taşınan ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## Panel davranışı (VS Code gibi)
- Panel **varsayılan kapalı**; `Ctrl+\``, başlık çubuğu düğmesi veya karşılama kartıyla açılır. İlk açılışta (klasör varsa) varsayılan kabukla bir terminal başlar.
- Üst çubuk: **TERMINAL | GÜNLÜK** sekmeleri; sağda **+ ▾** (yeni terminal / kabuk seç), temizle, sonlandır, **büyüt/küçült** (panelin %70'i), kapat.
- Birden fazla terminal varsa sağda **oturum listesi** (etkin olanın solunda çizgi, üzerine gelince kapatma). Son terminal kapanınca panel kapanır.
- Panel gizliyken oturumlar **canlı kalır** (bileşen her zaman bağlıdır; yükseklik animasyonla 0'a iner).
- İstem satırı çıktının sonunda **satır içidir** (ayrı çubuk yok): blok/çubuk/alt çizgi imleç (`terminalCursor`), komut renklendirme, ↑/↓ geçmiş, `Ctrl+L` temizle, `Ctrl+C` seçim yoksa satırı iptal eder (`^C`).
- Çıktı üst sınırı `terminalScrollback`; kullanıcı en alttaysa yeni çıktı izlenir, yukarı kaydırdıysa yerinde kalır.

## Denetim düzeltmeleri (17.11.2026)
Klasik terminal `cwd` çalışma klasörüyle sınırlı; PowerShell `RemoteSigned` (Bypass kalktı). Kabuk hazır olunca `term:ready` olayı (renderer'da `setTimeout` yerine). Kapanışta süreç ağaçları `taskkill /T /F`; PTY'de ağaç öldürüldükten sonra `p.kill()` çağrılmaz (ConPTY).

`cd` komutu `cdCommand(shell, dir)` ile kabuğa uygun alıntılanır (PowerShell tek tırnak, cmd çift tırnak); denetim karakteri/yeni satır/4096+ karakter reddedilir, cmd'de `%` ve `"` içeren yolda `cd` yapılmaz. Bekleyen komutlar FIFO kuyruğu (`cd` ve `run` birbirini ezmez).

## Çıktıda arama (23.12.2026)
Gerçek terminalde (PTY) `Ctrl+F` (⌘+F) arama çubuğunu açar (`TerminalSearchBar.tsx`, `PtyView` içinde; kabuğa gitmez). Enter / Shift+Enter sonraki / önceki sonuç, Esc kapatır ve odağı terminale döndürür. Büyük/küçük harf ve düzenli ifade düğmeleri; geçersiz ifade `aria-invalid` + "Geçersiz ifade" (hata fırlatmaz); sayaç `role="status"` (`3/12`, en çok 2000 sonra `+`). Eşleştirme saf işlevdir (`services/terminalSearch.ts`): kaydırma tamponunun tüm satırları `translateToString` ile okunur, sonuç xterm seçimiyle gösterilir ve gerekirse ortalanarak kaydırılır; arama başlarken ekranda görünen satırdan sonraki ilk sonuca gider. Yeni bağımlılık yok (`@xterm/addon-search` eklenmedi). `PtyHandle.openSearch()` dışarıdan açmak içindir.
- **Sınırlar:** (sarma ve geniş karakter sınırları 23.12.2026 üçüncü turda kalktı, aşağıya bak); arama çubuğu açıkken gelen yeni çıktı için sonuçlar otomatik yenilenmez (Enter / yazı değişikliği yeniler). Klasik (boru) terminalde yok.
- **KVKK:** tampon yalnız bellekte okunur, hiçbir yere yazılmaz/gönderilmez.
- Test: `scripts/tests/commit-type.test.cjs` (terminalSearch bölümü: harf duyarlılığı, düz metin kaçışı, regex, geçersiz ifade, boş eşleşme döngüsü, sınır, sarmalı gezinme). Elle denenmedi (gerçek Electron): xterm seçim/kaydırma davranışı, `Ctrl+F` ile Gezgin `Ctrl+F` çakışması yok (yalnız terminal odaktayken).

## Yan yana bölme ve sarılmış satır araması (23.12.2026)
- **Bölme:** başlıktaki "Terminali yan yana böl" düğmesi (`data-term-split`, yalnız gerçek PTY oturumunda) etkin oturumun kabuğuyla yeni bir PTY oturumu açar ve ikisini `[a, b]` çifti olarak yarı yarıya gösterir (`Terminal.tsx` `split`/`pair`; `PtyView` `pane='start'|'end'`, `shown`, `onFocusPane`). Odaklanan (tıklanan) terminal etkin oturum olur: başlık, temizle ve kapat ona uygular. Eşlerden biri kapanınca bölme kalkar; etkin oturum çiftte değilse tek görünüm gösterilir (çift korunur). Ekran okuyucuya `announce` ile bildirilir, her bölme `role=group` + ad taşır. Yeni durum, yeni IPC, yeni bağımlılık yok; veri cihazdan çıkmaz.
- **Sarılmış satır araması:** xterm sarılmış satırı birden çok tampon satırına böler (`isWrapped`). `terminalSearch.ts` `joinWrapped` sarılmış parçaları mantıksal satırda birleştirir (sondaki boşluk yalnız son parçadan kırpılır), `toBufferPos` bulunan ofseti tampon satır/sütununa çevirir; bu yüzden sarma sınırını kesen eşleşme de bulunur. Geniş (2 hücreli) karakter sınırı üçüncü turda kalktı (aşağıya bak).
- **Gerçek Electron:** `E2E_ONLY=newui` (ConPTY): 400 karakterlik satırda "9012" 39/39 bulundu, bölme iki eşit genişlikte, yazı yalnız odaktaki terminale gitti.
- Çıktıdaki `yol:satır` bağlantısı sınırı üçüncü turda kalktı (aşağıya bak).

## Çıktıyı dosyaya kaydet (23.12.2026, ikinci tur)
Terminal sekmesinde başlıkta **indir** düğmesi (temizle düğmesinin yanı): etkin oturumun çıktısı düz metin dosyası olarak dışa aktarılır (`<kabuk>-YYYY-AA-GG-SSDD.txt`). Gerçek terminalde xterm kaydırma tamponunun tamamı okunur (`PtyHandle.getText`; sarılmış satırlar tek satır, sondaki boş satırlar atılır), klasik terminalde çıktı ANSI kaçışlarından arındırılır. Saf işlevler `src/services/terminalExport.ts`; kaydetme `downloadText` (blob + `<a download>`, **yeni IPC yok**, Electron kaydetme penceresini açar). Boşsa dosya yazılmaz, `announce` ile "kaydedilecek çıktı yok" denir. **KVKK:** veri = terminal çıktısı (parola/anahtar içerebilir); amaç = kullanıcının kendi kaydı; yalnız kullanıcının seçtiği yere, isteğiyle yazılır, uygulama saklamaz/göndermez; paylaşmadan önce gözden geçirmesi kullanıcıya aittir. Sınır: bellekte tutulan tampon (xterm `scrollback`) kadar. Test: `workflow-tools.test.cjs`. Elle denenmedi (gerçek Electron): kaydetme penceresinin açılması ve varsayılan konum.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[terminal]]
- **Kardeş notlar:** [[terminal-bolme-cikti-konum]] · [[terminal-kabuk-entegrasyonu]] · [[terminal-sekmeler-ve-gecmis]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Hataları kopyala (G72, 25.12.2026)
Çıkış kodu ≠ 0 olan komutun yanında **Hataları kopyala** düğmesi: `extractErrors` (`terminalAsk.ts`) çıktıdan hata satırlarını (error/fail/exception/Traceback/ERR!/TS kodu/ENOENT/Hata… kelime sınırlı) ±1 satır bağlamla ayıklar, en çok 60 satır, aralar "…"; panoya kopyalanır. Tamamen yerel: model çağrısı, ağ, depolama yok. Yapay zekâya sormak için mevcut açık onaylı akış (`openAsk`) aynen durur. Test: `terminal-errors.test.cjs`.

## Doğal dilden komut: "# istek" (G71, 25.12.2026)
Ayar `termNlCommand` (varsayılan **kapalı**). Açıkken istemden sonra `# büyük dosyaları bul` yazıp Enter: kabuk satırı yorum diye yutar, `PtyView` isteği (`nlRequestOf`: `#` istemden sonraki İLK belirteç olmalı; `echo a # b` tetiklemez) ana sürece yollar. `ai:shellSuggest` (`electron/ai/ai-shell.cjs`) yalnız yerel Ollama'dan tek satırlık komut ister; yanıt `parseCommand` ve `safeSuggestion` ile süzülür (tek satır, denetim karakteri yok, ≤300) ve `classifyCommand` ile **risk etiketi** alır. Arayüz komutu 250 ms sonra satıra **yazar, Enter göndermez**; risk (salt okunur/yazar/ağ/yıkıcı/yönetici) uyarıda görünür, yıkıcı ve yönetici uyarı rengindedir. Ana süreç öneriyi asla çalıştırmaz. Test: `terminal-nl.test.cjs`.

**KVKK:** veri = kullanıcının yazdığı istek (≤300 karakter, `scrubSecrets` ile gizli değer kalıpları temizlenmiş) + kabuk türü; yol, çıktı, dosya içeriği gitmez. Amaç = komut önermek. Hukuki sebep = kullanıcının açık eylemi (ayarı açması + `# ` yazması). Saklama yok. Alıcı = yalnız bu bilgisayardaki Ollama (loopback doğrulanır); yurt dışı aktarım yok.
