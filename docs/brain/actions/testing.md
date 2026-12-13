---
action: testing
purpose: Değişikliği doğrulamak: tip, derleme, birim ve entegrasyon testleri, uygulamayı çalıştırma
reads: [CLAUDE, AGENT, STATE]
writes: [AGENT]
watches: [scripts/run-tests.mjs]
enforcedBy: [scripts/tests/run-tests.test.cjs, scripts/tests/testrun.test.cjs, scripts/tests/testparse.test.cjs, scripts/tests/boot-check.test.cjs]
triggers: ["test", "doğrula", "build", "tsc"]
type: aksiyon
---
# Aksiyon: Doğrulama

## Sıra (en fazla 3 tur)
1. `npx tsc --noEmit` — tip kontrolü (build tipleri denetlemez).
2. `npm test` — `scripts/run-tests.mjs` `scripts/tests/*.test.{cjs,mjs}` dosyalarını **kendisi bulur** ve paralel çalıştırır (12.12.2026: 143 sn → ~50 sn). Yalnız kırılan testin çıktısını (son 60 satır; `FAIL` satırları kısaltmada kaybolmasın diye ayrıca) ve en yavaş üç testi basar. **Kararsız test:** düşen test bir kez yeniden denenir (`--retries 0` kapatır); ikincide geçerse `≈ kararsız` diye raporlanır (hata gizlenmez, ilk denemenin `FAIL` satırı yazılır). Yük altında düşen test genelde gerçek bir yarış hatasıdır: yeniden denemeye güvenme, nedenini bul (12.12.2026: `mcp` testindeki `stopAll` düşmesi sunucu kodundaki iki gerçek hatayı gösterdi, bkz. [[mcp]]); zamanlama gerektiren testte sabit `sleep` yerine koşulu bekle (`testrun` testinde `waitOut`); bir test kırılırsa diğerleri yine çalışır, çıkış kodu 1 olur. Seçenekler: `npm test -- git mcp` (ada göre süz), `--serial` / `npm run test:serial`, `-j 2`, `--verbose`, `--list`, `--timeout <sn>` (varsayılan 180). Kapsam örnekleri: `ssh.test.cjs` (uzak yol/profil/parmak izi çekirdeği) ve `ssh-sftp.test.cjs` (sahte SSH/SFTP sunucusuyla uçtan uca; `ssh2` yoksa atlanır), `git.test.cjs` (durum, sahneleme, commit, dallar, kilit, yol güvenliği, diff, merge/çakışma, stash, etiket, amend/undo), `release.test.cjs` (sürüm düzeyi patch/minor/major, hazırlama çıktıları, bekleyen sürüm, etiket kararı, ata olmayan etiket; geçici git depolarında), `palettes.test.cjs` (renk temaları: hex geçerliliği, WCAG kontrast kapısı, şema↔tablo birebirliği, vurgu/yazı tipi yığınları), `sync.test.cjs` (yerel bare depoyla fetch/pull/push, ayrışma), `term.test.cjs` (terminal süzgeci, kimlik reddi, gerçek PowerShell/CMD turu), `textbuffer.test.cjs`, `debug.test.cjs` (gerçek Node süreci), `pty.test.cjs` (gerçek ConPTY), `lsp.test.cjs` (güvenlik + PATH'te pyright varsa gerçek sunucu; `NOVA_TEST_PATH`), `ai-tools.test.cjs` (ajan araçları), `ai-complete.test.cjs` (AI kod tamamlama, sahte Ollama).
3. `npm run brain:check` — md bağlantıları, aksiyon başlıkları, IPC eşleşmesi, i18n 8 dil.
4. `npm run build` + `node scripts/check-bundle.mjs` — bütçe: JS 700 KB (gzip 230), CSS 150 KB. Biçimlendirici TS/TSX için `babel-ts` ayrıştırıcısını kullanır (2 MB'lık `typescript` eklentisi yüklenmez; çıktı 124 dosyada aynı doğrulandı, #308).
5. `npm audit --omit=dev --audit-level=moderate`.
6. Uygulamayı çalıştır: Vite (`npx vite --port 5173 --strictPort`) + `electron .` (`NODE_ENV=development`). Sayfa durumu için `--remote-debugging-port` yalnız geçici kullanılır, iş bitince kapatılır.

## Test yazarken
- **Yeni test = yalnız dosya ekle:** `scripts/tests/<ad>.test.cjs` (adı `.test.cjs` ile bitmeli; `fixtures/`, `mcp-mock-server.cjs` gibi yardımcılar çalıştırılmaz). `package.json`'a elle ekleme yok. Testler paralel koşar: sabit port ya da depo içine yazma yerine `mkdtemp` ve rastgele port kullan.
- Electron'u taklit eden yardımcı: testler `electron`'u `Module._load` ile taklit eder; gerçek `git` ve geçici dizinler kullanılır.
- Her yeni IPC kanalı için en az bir test ve bir "yetkisiz/bozuk girdi reddedilir" testi.
- **Gizli pencere:** test örneğini `NOVA_HEADLESS=1` ile başlat (pencere ekran dışında ve odaksız açılır; render sürer, kullanıcı görmez ve karışmaz). `electron . --user-data-dir=<dizin> --remote-debugging-port=<port>` ile birlikte kullan; `recent-folders.json`'u profile önceden yazarak gerçek bir proje klasörünü diyalog olmadan açabilirsin.
- **Ayrı profil:** çalışan uygulamayı bozmamak ve kullanıcının ayarlarına dokunmamak için testi `electron . --user-data-dir=<geçici dizin> --remote-debugging-port=<port>` ile ayrı örnekte çalıştır; işin bitince yalnız kendi süreçlerini kapat. Kullanıcının açık penceresinde ayar değiştirme.
- **Canlı ayar testi:** DevTools protokolüyle ayarı değiştir (React uyumlu: `HTMLSelectElement.prototype.value` setter + `change` olayı), sonra etkisini ölç: `document.documentElement.dataset.theme`, CSS değişkeni, `monaco.editor.getEditors()[n].getRawOptions()`.
- Görsel doğrulamada yalnız uygulamanın kendi içeriğini yakala (DevTools `Page.captureScreenshot`); ekran yakalama başka pencereleri içerebilir.

## GitHub oturumu gerektiren arayüz (Git paneli)
Git verisi GitHub bağlı değilken kilitlidir. İzole testte oturumu ürün koduna dokunmadan taklit et: `NODE_OPTIONS=--require=<test>/ghpatch.cjs` ile `electron/git/github.cjs`.`isConnected` ve `github:status` yanıtını geçersiz kıl (yalnız test betiğinde dursun).

## Arayüz doğrulama (ekran görüntüsü + ölçüm)
Ayrı profille Electron: `NOVA_HEADLESS=1 npx electron . --remote-debugging-port=<p> --user-data-dir=<tmp> --disable-features=CalculateNativeWinOcclusion --disable-backgrounding-occluded-windows --disable-renderer-backgrounding` (ekran dışı pencere bu bayraklar olmadan çizilmez). `ws` paketiyle CDP'ye bağlan: `Emulation.setDeviceMetricsOverride` (1360×860, 980×660, 720×600), `Page.captureScreenshot`, `Runtime.evaluate`. Taşma ölçümü: kök kaptan `scrollWidth/clientWidth` ve `scrollHeight/clientHeight`. Yalnız uygulamanın kendi sayfası görüntülenir. Klasör açmak için profilin `recent-folders.json` dosyasına yol yaz ve karşılama sayfasındaki öğeye tıkla. Güncelleme akışı için sahte besleme: [[updates]].

**RegExp dizesi:** `new RegExp('...')` içinde ters bölü çiftlenir (`'\\{'`); tek `\{` dize kaçışıdır ve CodeQL `js/useless-regexp-character-escape` (yüksek) üretir, PR'ı bloke eder.

**Push öncesi:** her zaman tam `npm test` (CI aynı koşucuyu çalıştırır; `npm test -- <süzgeç>` yalnız geliştirirken hızlı tur içindir, `github.test.cjs` gibi testleri kaçırabilir). Sıra bağımlılığından şüphelenirsen `npm run test:serial` ile karşılaştır. `github.test.cjs` ayrıca `github:collabProof` (ortak düzenleme oturum kanıtı) davranışını sınar.

**Test yazarken taşınabilirlik ve gizlilik (13.12.2026, CI'da yakalandı):** testte sabit Windows yolu (`C:/…`) kullanma, `os.tmpdir()`/`path.join` kullan (Linux CI'da `C:/x` mutlak yol sayılmaz). Sahte anahtar/token değerini kaynakta düz yazma (gitleaks `generic-api-key` yakalar): çalışma anında birleştir (`['TO','KEN'].join('')`). Yerelde yalnız Windows'ta koştuğun için bunlar ancak CI'da görünür.

**Paketli açılış denetimi:** `npm run boot:check` (`scripts/boot-check.cjs`): `electron-builder --dir` çıktısını geçici profille gizli açar, ana sürecin tüm aşamalarını ve temiz kapanışı doğrular. CI'da `desktop-smoke` işinde çalışır ([[ci-cd]]): Windows, macOS ve Linux'ta **zorunlu** (Linux'ta `xvfb-run`); 13.12.2026'da üçü de gerçek CI'da geçti. İlk gerçek Linux koşusu (13.12.2026) `ready-to-show` eksik dedi (`continue-on-error` hatayı "success" gösterir: sonucu adım günlüğünden oku): ölçüm turu kapanışı sabit 400 ms yerine yük + ilk kare ikisini bekler (15 sn tavan). Geliştirme ağacını (paketsiz) yalıtılmış denemek için `app.setPath('userData', <geçici>)` yapan küçük bir başlatıcıyla `electron-main.cjs` yüklenebilir; çalışan `electron:dev` oturumu tek örnek kilidini tutar.

**Bileşen testi (SSR):** `.tsx` bileşenleri `vite.ssrLoadModule` + `react-dom/server` `renderToStaticMarkup` ile yeni bağımlılık olmadan çizilir (örnekler: `trust-dialog.test.cjs`, `git-primary.test.cjs`). `useSyncExternalStore` kullanan servisler üçüncü parametreyi (`getServerSnapshot`) vermeli, yoksa SSR'de hata fırlar.

**Duman testi:** `npm run smoke:ui` (`scripts/ui-smoke.cjs`): Electron'u ayrı profille ekran dışında açıp CDP ile Ajan Penceresi + Bağlayıcılar penceresini sürer (katalog logoları, girişsiz OAuth sunucusu sarı nokta + "Giriş yap", Başlarken adımı); vite 5173'te yoksa kendisi başlatır; ekran görüntülerini verilen dizine yazar. `npm test` zincirinde DEĞİL (Electron gerekir). Kapsamı: editör penceresi (ortak düzenleme çipi, imleç etiketi) henüz yok.

## Çıktı
Sonucu [[AGENT]] **Durum**'a tek satır yaz (ne doğrulandı, ne doğrulanamadı).

## Denetim düzeltmeleri (17.11.2026)
Yeni testler: `paths.test.cjs` (yol doğrulama, symlink), `fs-handlers.test.cjs` (fs:* IPC işleyicileri: çalışma klasörü sınırı, bağ kaçışı, geçersiz yol, onaylı dış dosyalar; electron taklit edilir, #168 kısmi), `secrets.test.cjs` (secrets:has/get/set: yalnız collabToken renderer'a, AI anahtarı reddedilir, diskte düz metin yok, şifreleme yokken yazılmaz; safeStorage taklit edilir), `ipc-contract.test.cjs` (preload ↔ ana süreç kanal sözleşmesi, statik tarama: invoke/send/on ↔ handle/on/send, kayıt tekrarı, dinamik kanal, ham ipcRenderer; uyarılar kullanılmayan kanalları listeler), `ai-security.test.cjs`, `syncserver.test.cjs` (sync sunucusu sertleştirme).

- Test dosyalarında sahte anahtar/özel anahtar değerleri kaynakta bütün yazılmaz, çalışma zamanında birleştirilir (`check-hygiene.mjs` sır taraması kaynakta eşleşme görmesin; bkz. `ai-security.test.cjs`).

## Denetim düzeltmeleri, ikinci dalga (17.11.2026)
Yeni testler: `services.test.cjs` (saf servisler, Vite SSR ile `.ts` yükleme), `i18n.test.cjs` (909+ anahtar 8 dil, yer tutucu, `MSG` tablosu; kullanılmayan anahtar yalnız uyarı), `electron-misc.test.cjs` (ext/llm/search saf kısımları), `replace.test.cjs`, `trust.test.cjs`, `preview-csp.test.cjs`, `history.test.cjs`, `snippets.test.cjs`, `keybindings.test.cjs`. Windows'ta sembolik bağ oluşturulamadığı için ilgili senaryolar atlanır. (28.11.2026: bu boşluklar kapandı; bkz. «#168 kapanışı» bölümü.)

## Uygulama içi Test sekmesi (21.11.2026)
Alt paneldeki Test sekmesi kullanıcı projesinin testlerini çalıştırıp özetler (bkz. [[terminal]]); ayrıştırıcı `src/services/testParse.ts`. Yeni runner eklenirse özet satırı deseni oraya eklenir ve örnek çıktıyla denenir.
**Canlı koşu (04.12.2026):** testler `electron/dev/testrun.cjs` ile ana süreçte çalışır (IPC `testrun:start/cancel`, olay `testrun:event`); durum `src/services/testRunStore.ts`, arayüz `TestPanel.tsx`; canlı satırlar `liveTests`, nihai özet `finalSummary`. Terminale yazılmaz. Testler: `testrun.test.cjs`, `testparse.test.cjs`.
**YZ köprüsü:** "Yapay zekâ ile düzelt" `src/services/aiBridge.ts` ile asistana istek bırakır (`nova:ai-ask`; asistan tembel yüklendiği için istek bekler, kipe geçilince gönderilir). `/test` slash komutu `nova:run-tests` olayıyla App'te testleri başlatır. Hata çıktısı yalnız yerel Ollama'ya gider.

## #168 kapanışı: ana süreç modülleri (28.11.2026)
Üretim kodu değiştirilmedi. Modüller `electron`, `electron-updater`, global `fetch` ve `package.json` taklidiyle (`Module._load`) yüklenir; issue'nun öngördüğü ayıklama (refactor) gerekmedi ([[DECISIONS]]).
- `update.test.cjs` (electron-update, 34 kontrol): geliştirme kanalında güncelleyici ve ağ yok; kurulum yalnız hazır paket için ve tek kez (`quitAndInstall(false, true)`); indirme sürerken gelen denetim olayı durumu geri almaz; hatalar `checksum` / `no-release` / `network` / `failed` koduna çevrilir; Hakkında'daki Electron sürümü sayısal karşılaştırmayla seçilir ve 6 saat önbelleğe alınır; `app:openLink` yalnız https ve kimlik bilgisiz adresleri açar.
- `github.test.cjs` (electron-github, 73 kontrol): cihaz akışı (bekleme, yavaşlatma, onay, red, süre dolumu, iptal, geçici ağ hatası); güvenilmeyen doğrulama adresi (host, şema) reddedilir; token yalnız şifreli yazılır, şifreleme yoksa diske yazılmaz; açılışta geri yükleme, yenileme ve geçersiz yenileme token'ının temizlenmesi; PR / yeni depo / commit yazarı / depo durumu girdi ve hata yolları; 401'de oturum temizlenir; token yalnız `api.github.com`a gider ve hiçbir renderer bildirimine girmez.
- `preload.test.cjs` (electron-preload, dinamik yükleme): tek köprü `electronAPI`; ham `ipcRenderer` açılmaz; her yöntemin kanalları `ad:eylem`; yakınlaştırma 0.8–1.5 ile sınırlı ve aynı değer tekrar uygulanmaz; dinleyici aboneliği kaldırılır.
- `electron-llm.cjs` yok: yerleşik model 18.11.2026'da kaldırıldı; #168'in llm maddesi kapsam dışı.
- Doğrulama: beş bilinçli bozulma (doğrulama adresi host kontrolü, şifreleme koruması, kurulum koşulu, sürüm karşılaştırması, yakınlaştırma sınırı) geçici bir kopyada denendi; her biri ilgili testte başarısız oldu. Repo dosyaları bu sırada değiştirilmedi.
- Test kaynağında sır görünümlü sahte değer bırakılmaz: jetonlar çalışma zamanında birleştirilir (`fake(...)`), çünkü hijyen adımı (`check-hygiene.mjs`) `token = '…'` biçimini "olası sır" sayar. Host denetimi URL ayrıştırmayla (`new URL(u).hostname`) yapılır; alt dize eşleşmesi CodeQL'in "Incomplete URL substring sanitization" uyarısına yol açar. Bu iki kural PR #198'de CI'yi durdurmuştu.

## Render sayımı: ayar sürüklemesi (#169, 28.11.2026)
- Üretim derlemesi `minify` kapalı alınır (bileşen adları korunur), statik sunucuyla açılır; Edge headless `--remote-debugging-port` ile CDP'ye bağlanılır. Ayrı derleme dizini kullanılır; çalışan `electron:dev` oturumunun Vite önbelleğine dokunulmaz.
- Sayfa açılmadan önce React DevTools global kancası enjekte edilir (`Page.addScriptToEvaluateOnNewDocument`). `onCommitFiberRoot` her commit'te fiber ağacını gezer; `PerformedWork` (bayrak 1) taşıyan fonksiyon, forwardRef ve memo bileşenleri sayılır.
- Kaydırıcı sürüklemesi native `value` setter ve `input` olayıyla adım adım simüle edilir. `uiZoom` gibi `deferred` kaydırıcılar yalnız bırakınca yazar; bu yüzden ölçüme uygun değildir. Ayar modalı önce ilgili kategoriye gidilerek açılır (`nav` düğmeleri).
- Uyarı: bayrağı eski kalan fiber'lar yanlış sayılabilir. Bir önceki commit'e bakan filtre bazı gerçek çizimleri de düşürdü (Terminal örneği); bu yüzden ham sayım raporlanır.
- Kapsam: yalnız web sürümü ölçülür (`electron` yok). Geçici dosyalar repoya girmez.

- `scripts/tests/settings-search.test.cjs` — ayar araması: aksan/ı-İ katlama, VE mantığı, puan sırası, kaba eşleşme, vurgu aralıkları, hız (200 kayıt × 300 sorgu < 400 ms).
- `scripts/tests/mcp.test.cjs` (+ `mcp-mock-server.cjs`) — MCP istemcisi: yapılandırma, güven, stdio/HTTP, hata/iptal, yeniden bağlanma, ortam süzme.
- `scripts/tests/mcp-oauth.test.cjs` — MCP OAuth: PKCE, state, kayıt, yenileme, çıkış, SSRF, zaman aşımı, şifreli depo.
- `scripts/tests/netguard.test.cjs` — ağ koruması: özel adres sınıfları, DNS çözümü, adres sabitleme, yönlendirme, zaman aşımı.
- `scripts/tests/mcp-transport.test.cjs` — HTTP kopma/oturum sona erme yeniden bağlanması, eski SSE ve otomatik geri düşme, Streamable HTTP dinleme akışı (Last-Event-ID, HTTP üzerinden yanıt).
- `scripts/tests/mcp.test.cjs` ayrıca: sampling, elicitation (hassas alan, doğrulama, hız sınırı), `${input:…}`, resources/subscribe.
- `scripts/tests/mcp-template.test.cjs` — MCP URI şablonu (RFC 6570 alt küme), yerel görsel model seçimi, `sampleOnce` görsel dönüşümü.
- `scripts/tests/mcp-sidebar.test.cjs` — MCP kenar çubuğu: özet/rozet/hızlı eylem, dış depo, panel+simge çıktısı, 8 dil metin bütünlüğü, App entegrasyonu kayma koruması.
- `scripts/tests/mcp-host.test.cjs` — NovaCode MCP sunucusu: token/Host/Origin, hız/boyut sınırı, salt-okunur araçlar, yol kaçışı, uçtan uca istemci.

## Agent Window testleri (07.12.2026)
`scripts/tests/agent-window.test.cjs`: ayrı pencere, IPC beyaz listesi, simge dosyaları, eklenti bütçesi, sabit "Agent Window" adı denetlenir.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[AGENT]] · [[STATE]]
- **Yazar:** [[AGENT]]
- **Kullanıcı belgesi:** [[Terminal-ve-Calistirma]] · [[Terminal-and-Run]]
- **Denetleyen testler:** `run-tests.test.cjs`, `testrun.test.cjs`, `testparse.test.cjs`, `boot-check.test.cjs`
- **İzlediği kod:** `scripts/run-tests.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Açık işler:** [[20261213-114159-kasa-bekci-4415|13.12.2026 · kasa-bekci]]: kasa-bekci.yml ilk koşuda (workflow_dispatch) issue açma/kapama akışı doğrulanacak; gizli… · [[20261213-112602-codeql-yorum-tarayici-c5de|13.12.2026 · codeql-yorum-tarayici]]: düzeltme PR'ı birleşince CodeQL'in main'de uyarıyı kapattığı panelden görülecek. · [[20261213-112119-mcp-izin-giris-codeql-17bd|13.12.2026 · mcp-izin-giris-codeql]]: CodeQL uyarılarının main'de kapandığı PR birleşince panelden görülecek; eski-00 (gerçek G… · [[20261213-111647-codeql-baglanti-duzeltme-f96e|13.12.2026 · codeql-baglanti-duzeltme]]: düzeltme PR'ında CodeQL yeşili görülecek. · [[20261212-100801-kasa-bolme-mcp-duzeltme-6baf|12.12.2026 · kasa-bolme-mcp-duzeltme]]: arka plan tam koşuda yük altında zamanlama hâlâ gözlenmeli; Obsidian'da gözle denenmedi.
- **İlgili kararlar (tahmini):** [[DECISIONS#14.12.2026 — Kasa açık iş / karar / sürüm → aksiyon bağlantıları, sürüm ve test haritaları, dış bağlantı denetimi|14.12.2026 — Kasa: açık iş / karar / sürüm → aksiyon ba…]] · [[DECISIONS#13.12.2026 — CodeQL düzeltmesi HTML yorum temizleme tekrarlı, test adres karşılaştırması URL ayrıştırıcıyla|13.12.2026 — CodeQL düzeltmesi: HTML yorum temizleme te…]] · [[DECISIONS#13.12.2026 — Test sırası en yavaştan; bölme sonrası yetim işaret koruması; taslak akışı denendi|13.12.2026 — Test sırası en yavaştan; bölme sonrası yet…]] · [[DECISIONS#13.12.2026 — Her aksiyonun testi zorunlu; boot-check macOS/Linux bilgilendirici|13.12.2026 — Her aksiyonun testi zorunlu; boot-check ma…]] · [[DECISIONS#12.12.2026 — Kararsız `mcp` testi iki gerçek MCP hatasını gösterdi; koşucuya "kararsız" raporu|12.12.2026 — Kararsız `mcp` testi iki gerçek MCP hatası…]]
- **Son sürümler (tahmini):** [[v1.25.0]] · [[v1.18.3]] · [[v1.18.2]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
