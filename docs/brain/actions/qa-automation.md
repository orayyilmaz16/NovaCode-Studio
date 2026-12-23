---
action: qa-automation
purpose: Otomatik arayüz/çökme kalite sistemi: duman testi ve dil/boyut matrisi (smoke:ui/matrix), yerel çökme günlüğü, bulgu önceliklendirme skoru (triage), günlük QA kapısı ve sınırlar
reads: [BRAIN, qa-agile, autopilot, monitoring, testing, security-kvkk]
writes: [qa-agile, SMOKE, DECISIONS, AGENT, CHANGELOG]
watches: [scripts/e2e-live.cjs, scripts/triage.mjs, electron/app/crashlog.cjs]
enforcedBy: [scripts/tests/e2e-live.test.cjs, scripts/tests/triage.test.cjs, scripts/tests/crashlog.test.cjs]
triggers: ["smoke", "duman testi", "arayüz çökmesi", "ui testi", "qa otomasyonu", "konsol hatası", "açılış süresi", "ErrorBoundary"]
type: aksiyon
---
# Aksiyon: QA otomasyonu (arayüz ve çökme)

Mevcut katmanlar: statik tarama [[actions/audit|audit]], sürekli izleme [[monitoring]], günlük kapılar [[autopilot]] (`tsc`, `npm test`, `brain:check`). Eksik olan, **derlenmiş arayüzün gerçekten açılıp açılmadığını** her gün denetleyen katmandı. Bu aksiyon onu ekler.

## `npm run smoke:ui` (`scripts/smoke-ui.cjs`)
`dist/` çıktısını gizli bir Electron penceresinde (sandbox, contextIsolation açık, Node yok) açar. Yeni bağımlılık yok: Electron zaten var. Geçici kullanıcı profili kullanır, gerçek profile dokunmaz; dış ağ isteklerini iptal eder; kullanıcı verisi toplamaz (KVKK etkisi yok). Sonuç `smoke-ui-out/result.json` (git'e girmez).

| Kural | Ağırlık | Anlamı |
|---|---|---|
| `cokme` | hata | render süreci düştü |
| `yukleme` | hata | ana sayfa yüklenemedi |
| `donma` | hata | sayfa yanıt vermiyor |
| `bos-arayuz`, `bos-metin` | hata | 20 sn içinde `#root` çizilmedi / görünür metin yok |
| `hata-siniri` | hata | ErrorBoundary ekranı (`role="alert"`) göründü |
| `konsol-hatasi` | hata | konsola `error` düzeyinde mesaj düştü (bilinen zararsız gürültü hariç) |
| `zaman-asimi` | hata | 30 sn içinde bitmedi |
| `matris-bos`, `matris-hata-siniri` | hata | `--matrix`: bir dil/boyut hücresinde arayüz çizilmedi / hata ekranı çıktı |
| `matris-dil-uygulanmadi` | hata | 8 dilde 4'ten az farklı arayüz metni görüldü: dil ayarı uygulanmıyor, matris anlamsız |
| `yavas-acilis` | uyarı | ilk render > 8 sn (`SMOKE_RENDER_BUDGET_MS`) |
| `yatay-tasma` | uyarı | sayfa yatay taşıyor |
| `adsiz-dugme` | uyarı | erişilebilir adı olmayan düğme (aria-label/title/metin yok) |
| `matris-tasma`, `matris-rtl` | uyarı | `--matrix`: bir dil/boyutta yatay taşma; Arapçada düzen sağdan sola değil |

**Dil × boyut matrisi** (`npm run smoke:matrix`, günlük kapı bunu çalıştırır): 8 dil × 3 pencere (1280×800, 900×600, 640×480) = 24 hücre; dil, gerçek kullanıcı yoluyla (`language` ayarı) yazılıp sayfa yeniden yüklenir.

Yalnız **hata** çıkış kodunu 1 yapar; uyarı sonuca yazılır, CI'ı durdurmaz. Ölçüm notu: ilk çalıştırmada (soğuk disk önbelleği, antivirüs taraması) ilk render ~10 sn çıkabilir; sıcakta ~0,3 sn. Uyarı tek başına regresyon sayılmaz, tekrarlıyorsa incele.

## Akış
`qa-sweep.yml` (her gün 03:17 UTC, Windows) `smoke-ui` kapısını çalıştırır (`npm run build` + `smoke:ui`). Başarısızsa mevcut otopilot mekanizması tek issue açar (`[auto] Arayüz duman testi başarısız`, `sev:major`), yeşile dönünce kapatır. Auto-fix yok: arayüz hatası insan işidir.

## Yerel çökme günlüğü (uygulama içi)
`electron/app/crashlog.cjs` kısa bir kaydı **yalnız bu cihazda** (`userData/crash-log.json`) tutar: ana süreç istisnası ve işlenmeyen söz reddi (`uncaughtExceptionMonitor` ve `unhandledRejection`; Electron'un varsayılan davranışı değişmez), render/alt süreç çökmesi (`render-process-gone`, `child-process-gone`), arayüz hatası ve ErrorBoundary (`window.onerror`, `unhandledrejection`, `componentDidCatch` → `crashlog:report`; yalnız ana pencere, oturum başına 20 rapor).
- **KVKK:** kişisel veri yok. Yollar dosya adına iner, e-posta/URL sorgusu/uzun belirteç/kullanıcı adı silinir, ileti 300 karaktere, yığın 12 satıra kırpılır; kod, sohbet ve dosya içeriği yazılmaz. Saklama: en çok 30 kayıt, 30 gün, 100 KB. Ağa gitmez, otomatik gönderilmez.
- **Kullanıcı kontrolü:** Ayarlar → Hakkında → Çökme günlüğü: sayı, kopyala, sil (8 dil). Paylaşmak kullanıcının tercihidir (issue'ya yapıştırır).
- **IPC:** `crashlog:report` (gönder), `crashlog:count`, `crashlog:text`, `crashlog:clear`; hepsi ana pencereden gelmeyen çağrıyı reddeder. Test: `scripts/tests/crashlog.test.cjs`.

## Bulgu önceliklendirme (`npm run triage`, `scripts/triage.mjs`)
Sağlık raporu, duman testi, QA kapıları ve statik denetim temel çizgisini **tek sıralı listede** birleştirir; her bulguya 0-100 skor verir: önem (kritik 92, yüksek 72, orta 40, düşük 10) × alan çarpanı (güvenlik 1,15; çökme 1,12; ux 0,9; kalite 0,85; bakım 0,7) + eğilim (önceki koşuda yoksa +8 regresyon adayı, her koşuda açık kalırsa +3 [en çok +12], önemi artarsa +10) + bütçeye yakınlık (≥%95 +10, ≥%85 +4) + çok yerde tekrar (en çok +8). Bantlar: ≥80 kritik, ≥60 yüksek, ≥30 orta. Giderilenler ayrıca listelenir.
- **Çalıştığı yerler:** `health-monitor.yml` (önceki koşu `health-out/triage.json` cache'ten gelir; eğilim buradan) ve `qa-sweep.yml` (kapılar + duman testi). Çıktı: Actions özet sayfası ve artifact (`triage.json`, `triage.md`).
- **Gizlilik:** public repo; statik denetim kural başına tek satırdır, dosya:satır çıktıya girmez. Deterministik, ağsız, yapay zekâsız. Test: `scripts/tests/triage.test.cjs`.

## Sınırlar (dürüst)
- Duman testi web kipinde (masaüstü köprüsü yok) açar; ana süreç, IPC, terminal, Git gibi masaüstü akışlarını sınamaz. Onlar `npm test` ve elle [[SMOKE]] listesindedir.
- Matris yalnız açılış ekranını gezer; Ayarlar, Git paneli gibi ekranlar için ayrı rota/tıklama senaryosu yok.
- Çökme günlüğü yalnız yakalanan hataları görür; işletim sistemi düzeyinde sert çökmede (ör. bellek yetersizliği) ana süreç kayıt yazamaz, bir sonraki açılışta iz kalmaz.
- Skor sezgiseldir: ağırlıklar `scripts/triage.mjs` başındadır; yanlış önceliklendirme görürsen ağırlığı testle birlikte ayarla.

## Gerçek uygulamayla uçtan uca (`npm run e2e:live`, 21.12.2026)
`npm run build && npm run e2e:live`: gerçek ana süreç + preload, derlenmiş arayüz `127.0.0.1:5173`'te bağımlılıksız sunulur, Chrome DevTools Protokolü ile gerçek fare/klavye olayları gönderilir. Kapsam (29 denetim): Markdown HTML dışa aktarma (indirme, betik yok, CSP, `h1`); çalışma alanı araması (eşleşen/eşleşmeyen dosya) ve sonuçtan dosya açıp düzenleyip Ctrl+S ile diske kaydetme (`readText`/`appHelpers` yolunu da sınar); snippet içe aktarma (geçerli/bozuk/>256 KB), kaydetme, dışa aktarma. `E2E_ONLY=md|search|snippets` tek bölüm koşar. Geçici profil/klasör, kısıtlı mod (güven verilmez), iş bitince kendi süreçlerini kapatır. CI'da koşmaz (ekran gerekir). **Kararsızlık kök nedeni (22.12.2026):** "Bu klasöre güveniyor musun?" penceresi geç çıkarsa sabit beklemeli tıklama boşa gider ve pencere sonraki tüm girdileri yutar; çözüm `dismissTrust` (pencereyi bekle, kısıtlı modu seç, kapandığını doğrula) ve sabit `sleep` yerine sınırlı `waitFor`. Düzeltmeden sonra art arda iki tam koşu 29/29. Tuzaklar: uygulama paketsizken `localhost:5173`'e gider, açılış öncesi `recent-folders.json` yazılmalı, düz `click()` ağaç öğelerinde yetmez (gerçek fare), ikinci açılıştan önce birincinin çıkışı beklenmeli.

## e2e:live sınırı: Kaynak Denetimi (22.12.2026)
Kaynak Denetimi paneli GitHub hesabı bağlanmadan değişiklikleri göstermez ("önce GitHub hesabınızı bağlayın"); bu yüzden git paneli uçtan uca sınanamaz. Gerçek giriş gerekir (açık iş: eski-00). Denenen git senaryosu bu yüzden `e2e-live.cjs`'ten kaldırıldı (otomatik commit onu bir an main'e sokmuştu). Git işlemleri `scripts/tests/git-*.test.cjs` ile gerçek depolarda sınanır.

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

## Terminal bölme senaryosu (23.12.2026)

- Terminal bölme düğmesi artık menü açar ("Terminali böl" → "Yan yana böl" / "Bölmeyi kaldır"). `e2e-live.cjs` terminal senaryosu bu iki adıma uyarlandı; eski tek tık senaryosu 4 denetimi düşürüyordu (ürün hatası değil, senaryo eskimişti).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[qa-agile]] · [[autopilot]] · [[monitoring]] · [[testing]] · [[security-kvkk]]
- **Yazar:** [[qa-agile]] · [[SMOKE]] · [[DECISIONS]] · [[AGENT]] · [[CHANGELOG]]
- **Denetleyen testler:** `e2e-live.test.cjs`, `triage.test.cjs`, `crashlog.test.cjs`
- **İzlediği kod:** `scripts/e2e-live.cjs`, `scripts/triage.mjs`, `electron/app/crashlog.cjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[autopilot]] (test ×1) · [[monitoring]] (test ×1)
- **Açık işler:** [[20261223-181612-acik-isler-e2e-1f9c|23.12.2026 · acik-isler-e2e]]: SSH kapsamı gerçek sunucuda denenmedi (Git arayüzü e2e kısmı 23.12.2026'da E2E_ONLY=git i…
- **Son devir notları:** [[20261223-194905-e2e-terminal-bolme-menusu-723e|23.12.2026 · e2e-terminal-bolme-menusu]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#06.12.2026 — Otomatik arayüz duman testi (smoke ui)|06.12.2026 — Otomatik arayüz duman testi (smoke:ui)]]
- **Son sürümler (tahmini):** [[v1.19.2]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Canlı denetim ve erişilebilirlik taraması (17.12.2026)
- `npm run live:check` (`scripts/live-check.cjs`): gerçek Electron + CDP ile notebook, SQLite, .http ve Mermaid akışlarını sürer; ayrıntı [[testing]] ve [[notebook]].
- `npm run a11y:scan` (`scripts/a11y-scan.cjs`, `-- --warn-only` ile çıkış kodu 0): karşılama, editör, defter, SQLite, .http, komut paleti ve ayarlar ekranlarında adsız düğme, etiketsiz form alanı, alt'sız görsel, adsız iletişim kutusu, pozitif tabindex, yinelenen id ve html lang kurallarını sayar (yeni bağımlılık yok, axe değil). Son tarama: 0 bulgu (yeni defter/SQLite alanlarındaki 2 etiket eksiği aynı turda düzeltildi). Kapsam dışı: renk karşıtlığı ve ekran okuyucuyla elle deneme.
