---
action: qa-automation
purpose: Otomatik arayüz/çökme kalite sistemi: duman testi ve dil/boyut matrisi (smoke:ui/matrix), yerel çökme günlüğü, bulgu önceliklendirme skoru (triage), günlük QA kapısı ve sınırlar
reads: [BRAIN, qa-agile, autopilot, monitoring, testing, security-kvkk]
writes: [qa-agile, SMOKE, DECISIONS, AGENT, CHANGELOG]
watches: [scripts/e2e-live.cjs, scripts/a11y-audit.cjs, scripts/lib/a11y-rules.cjs, scripts/triage.mjs, electron/app/crashlog.cjs, scripts/smoke-ui.cjs, src/components/ResizeHandle.tsx]
enforcedBy: [scripts/tests/e2e-live.test.cjs, scripts/tests/a11y-audit.test.cjs, scripts/tests/triage.test.cjs, scripts/tests/crashlog.test.cjs, scripts/tests/a11y-smoke.test.cjs]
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

## Ayrıntılar taşındı (24.12.2026)
e2e:live senaryo turları (gezgin, kopyalama, yer imi, sekme sabitleme, yeniden adlandırma, eklenti/SSH, newui). Seçici dersi: sayfada hep var olan canlı bölgeler olduğu için `[role=status]` seçicileri daraltılır. Ayrıntı: [[qa-e2e-senaryolari]].

## Terminal bölme senaryosu (23.12.2026)

- Terminal bölme düğmesi artık menü açar ("Terminali böl" → "Yan yana böl" / "Bölmeyi kaldır"). `e2e-live.cjs` terminal senaryosu bu iki adıma uyarlandı; eski tek tık senaryosu 4 denetimi düşürüyordu (ürün hatası değil, senaryo eskimişti).

## Erişilebilirlik denetimi `npm run a11y:audit` ve e2e `features` (24.12.2026)
- **`scripts/a11y-audit.cjs`** (yeni bağımlılık yok): derlenmiş `dist/`'i yalnız 127.0.0.1'de sunar (`A11Y_PORT`, varsayılan 5461), gerçek Electron'u ayrı profil + geçici klasörle açar, dili `nova.settings.v1` ile değiştirip yeniden yükler ve **8 dil × ana ekranlar** (karşılama, editör, ayarlar, komut paleti, sekme grupları, kısayol sayfası, yeni proje, AI paneli) gezer. Kurallar: adsız düğme/alan/pencere, `alt`, pozitif `tabindex`, yinelenen id, `html lang/dir`, **pencerelerde** `aria-modal` + ad + Tab/Shift+Tab odak tuzağı + Esc ile kapanma, Tab gezintisinde görünmeyen/takılan/geri sıçrayan odak, **metin kontrastı** (computed style'dan; CSS değişkenleri çözülür, oklch/color-mix canvas ile sRGB'ye çevrilir; AA 4.5:1, büyük metin 3:1), **RTL (ar)** yön, yatay taşma, ekran dışı öğe, ters yerleşim. Çıktı `<çıktı>/a11y-audit.json`; hata varsa çıkış 1, kontrast ve odak sıçraması **uyarıdır** (`--strict` hata sayar, `--warn-only` 0). `--langs tr,ar`, `--out dizin`.
- **Saf mantık** `scripts/lib/a11y-rules.cjs` (renk ayrıştırma, WCAG kontrast, odak sırası, RTL, özet/çıkış kodu) `scripts/tests/a11y-audit.test.cjs` ile sınanır (Electron gerekmez). Ekran metninden dosya yolu/kullanıcı klasörü rapora yazılmadan `<yol>` yapılır.
- **İlk koşuda bulunan ve düzeltilenler:** komut paletinde odak tuzağı/Esc yoktu (Tab menü çubuğuna kaçıyor, odak girişten çıkınca Esc kapatmıyordu; `aria-modal` da eksikti), yeni proje penceresinde odak tuzağı yoktu, AI yazı alanı yalnız yer tutucuyla adlıydı, sekme grupları penceresinde grup silince odak gövdeye düşüp Esc çalışmıyordu. `useFocusTrap` artık odak gövdeye düşerse de Esc/Tab'ı en üstteki pencereye bağlar. Koyu temada `zinc-500` #858585 → #8c8c8c (4.47 → 4.9:1), `.motion-hint` dinlenme opaklığı 0.7 → 1, `.cmd-kbd` metni zinc-400, FileTree Ctrl+O ipucu `bg-black/20`.
- **Kontrast (24.12.2026 kapatıldı):** seçili satır ikincil yol metni, Ayarlar sayaçları ve palet yolu AA'ya çekildi (jeton ayrıntısı: [[details/ui-onay-roving-kontrast|ui-onay-roving-kontrast]]). Denetim artık **açık temayı** da gezer (`--themes dark,light`, varsayılan ikisi; rapor anahtarı `tr` / `tr/light`) ve yeni ekranlar ekledi: Git, Eklentiler, MCP, terminal, SSH/uzak bağlantı (komut paletinden, komut adı sözlük dosyasından o dilde okunur) ve Bağlantılar penceresi. Yeni kurallar: `radio-coklu-tab-duragi` (hata), `dialog-ayni-adli-dugme` (uyarı). Monaco Tab'ı girinti için yakalar: denetim Ctrl+M ile yakalamayı kapatıp Tab gezintisini ölçer. Açık temada bulunup düzeltilenler: Bağlan/Tümü/sayaç `indigo-50..300` 1.2:1, "Kaydedilmedi" `amber-300` 1.4:1, rozet `rose-300` 1.3:1 (`style.css` açık tema eşlemesi). Bilinen uyarı: alt panel kapat → durum çubuğu geçişi `odak-geri-sicrama` (bölge değişimi sezgisi, hata değil).
- **e2e `E2E_ONLY=features`:** gezgin `ext:ts` süzgeci (+Esc odak dönüşü), sekme grupları (kaydet/odak tuzağı/geri yükle/sil, depoda içerik yok), sohbet Ctrl+F (yerel tohumlu sohbet, ağ yok; Enter/Shift+Enter/Esc), CSV ızgarası + JSON ağacı (geçici dosya, süzgeç/arama), terminal bölme ayırıcısı (ok tuşları ±2/±10, fare sürükleme, çift tık eşitleme), Ctrl+F1 ve sekme grupları Esc odak dönüşü. Bulduğu hata: sürükleme `setPointerCapture`'a bağlıydı; yakalama düşünce hareket xterm'e gidip takılıyordu, ayırıcı artık pencere düzeyinde `pointermove/up` dinler.

## e2e `E2E_ONLY=support`: Sorun bildir ve Yenilikler rozeti (24.12.2026)
Gerçek Electron'da denendi: ana süreçte `NODE_OPTIONS=--require` ile bir saplama `shell.openExternal`'ı değiştirir (adres dosyaya yazılır, tarayıcı AÇILMAZ, dış ağa gidilmez; saplama yüklenmediyse "tarayıcıda aç" düğmesine hiç basılmaz). Doğrulananlar: sessiz rozet (ilk kurulumda yok, güncellemede görünür, pencereyi zorla açmaz, yeniden başlatmada kalır, açılınca/gizlenince silinir, ayar kapalıyken çıkmaz), Yenilikler penceresi gömülü notları gösterir; Sorun bildir penceresi yalnız sürüm + işletim sistemi ailesini gösterir, Vazgeç/Esc'de çağrı YOK, onayda tam bir çağrı ve adres yalnız `template`/`version`/`platform` taşır (dosya yolu, kullanıcı adı yok). Ayrıca gezginde Delete → ortak onay penceresi (Esc dosyayı silmez). Hata bulunmadı; test düzeni dersi: sayfa yenilenince "güveniyor musun" ve "Önceki oturum" pencereleri tıklamaları yutar (`closeTrust`), `app.call` yenilemeden sonra eski `globalThis`'i kullanır (`callFresh`).

## e2e `E2E_ONLY=viewers` (24.12.2026)
CSV (gerçek fareyle hücre seçme/kopyalama, süzme, dosyaya aktarma: görünen/tüm satır, formül önlemi, BOM), ≥ 5 MB JSON (parça görünümü → akışlı görüntüleyici, tembel sayfa "Daha fazla yükle (500 / 40000)", `C`/`V` ana süreç panosu, dosya değişince değer kopyalama reddi), görsel (renk seçici HEX panoda, yan yana karşılaştırma, 800% eşli kaydırma, üst üste kaydırıcı), SQLite (sütun süzme, `%` düz arama, panoya/dosyaya CSV, dosya boyutu değişmez). **Kayıt diyaloğu** yerel (OS) olduğundan tıklanamaz: `launch(recent, seed, pre)` üçüncü bağımsız değişkeniyle `--inspect=<rastgele port>` verilir ve `mainCall` Node denetçisinden (yalnız bu süreç, 127.0.0.1) `dialog.showSaveDialog`'u sınama süresince yerinde değiştirir; uygulama koduna sınama kancası **eklenmez**. Panoyu `Browser.grantPermissions` + `navigator.clipboard.readText` okur. Ağaç seçicilerinde gezgin de `role=tree` olduğundan JSON ağacı `aria-label` (dosya adı) ile ayrılır.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[qa-agile]] · [[autopilot]] · [[monitoring]] · [[testing]] · [[security-kvkk]]
- **Yazar:** [[qa-agile]] · [[SMOKE]] · [[DECISIONS]] · [[AGENT]] · [[CHANGELOG]]
- **Ayrıntı notları:** [[qa-e2e-senaryolari]]
- **Denetleyen testler:** `e2e-live.test.cjs`, `a11y-audit.test.cjs`, `triage.test.cjs`, `crashlog.test.cjs`, `a11y-smoke.test.cjs`
- **İzlediği kod:** `scripts/e2e-live.cjs`, `scripts/a11y-audit.cjs`, `scripts/lib/a11y-rules.cjs`, `scripts/triage.mjs`, `electron/app/crashlog.cjs`, `scripts/smoke-ui.cjs`, `src/components/ResizeHandle.tsx` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[autopilot]] (test ×1) · [[monitoring]] (test ×1) · [[ui-design]] (kod ×1)
- **Açık işler:** [[20261227-082701-is-yuku-7-dilim-89-f82b|27.12.2026 · is-yuku-7-dilim-89]]: ajan penceresinin (ayrı BrowserWindow) arayüzü elle/DOM ile gezilmedi; model komutu bozar…
- **Son devir notları:** [[20261230-100221-a11y-durumlar-c81f|30.12.2026 · a11y-durumlar]] · [[20261230-092611-a11y-denetim-bb58|30.12.2026 · a11y-denetim]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#06.12.2026 — Otomatik arayüz duman testi (smoke ui)|06.12.2026 — Otomatik arayüz duman testi (smoke:ui)]]
- **Son sürümler (tahmini):** [[v1.19.2]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Canlı denetim ve erişilebilirlik taraması (17.12.2026)
- `npm run live:check` (`scripts/live-check.cjs`): gerçek Electron + CDP ile notebook, SQLite, .http ve Mermaid akışlarını sürer; ayrıntı [[testing]] ve [[notebook]].
- `npm run a11y:scan` (`scripts/a11y-scan.cjs`, `-- --warn-only` ile çıkış kodu 0): karşılama, editör, defter, SQLite, .http, komut paleti ve ayarlar ekranlarında adsız düğme, etiketsiz form alanı, alt'sız görsel, adsız iletişim kutusu, pozitif tabindex, yinelenen id ve html lang kurallarını sayar (yeni bağımlılık yok, axe değil). Son tarama: 0 bulgu (yeni defter/SQLite alanlarındaki 2 etiket eksiği aynı turda düzeltildi). Kapsam dışı: renk karşıtlığı ve ekran okuyucuyla elle deneme.

## e2e-live notu (27.12.2026)
`e2e-live.cjs`: `realClick` fare hareketinden sonra 150 ms bekler (hover ile açılan eylem düğmeleri) ve `click` öğeyi tıklamadan önce `scrollIntoView` ile görünür alana getirir. **Kök neden (27.12.2026):** "Dal karşılaştır" bölümündeki 10 denetim, Git paneli listesi kaydırılmış olduğu için düğme kırpılmışken tıklandığından (nokta GitHub hesap kartına düşüyordu) başarısızdı; ürün hatası değil, test eksiğiydi (#798 öncesinde de vardı). Tam e2e 317/317, `E2E_ONLY=git` 59/59.

**Gerçek modelle ajan e2e (27.12.2026):** `E2E_ONLY=agentreal node scripts/e2e-live.cjs` gerçek Electron'da ana süreçteki ajan döngüsünü (`ai:run`, gerçek onay IPC'si) yerel `qwen2.5-coder:7b` ile sınar (Ollama ve model yoksa atlanır; `E2E_MODEL` ile değişir; varsayılan paketin parçası DEĞİL, çünkü model çıktısı deterministik değil ve yavaş). Sözleşme denetlenir, model kalitesi değil: komut onay ister, dosya etkisi kontrol noktasında listelenir ve geri alma depoyu komut öncesi temiz duruma döndürür, reddedilen komut dosyayı değiştirmez, `debug_inspect` onay ister ve depoyu değiştirmez. Ajan kipi çalışma klasörü ister: harness klasörü `openRecentFolder` ile açar (açılmazsa model araçsız düz sohbet eder). Komut istemde birebir verilir; model iki denemede de yapamazsa komut denetimleri atlanır (bilgi satırı). Ajan **penceresinin** (ayrı BrowserWindow) DOM'u bu bölümde gezilmez.

## Erişilebilirlik denetimi (axe-core, 30.12.2026)
`npm run smoke:a11y` (`smoke-ui.cjs --a11y`): derlenmiş arayüzün karşılama ekranında axe-core ile WCAG 2.x A/AA (`wcag2a/2aa/21a/21aa`) kuralları koşar; sonuç `smoke-ui-out/result.json` içinde `a11y` (kural, etki, öğe sayısı, örnek seçici/HTML). `--a11y-strict` (CI `cizim` işi): kritik/ciddi **yeni** ihlal hatadır. Yeni bağımlılık `axe-core@4.14.1` (yalnız `devDependencies`, MPL-2.0, pakete girmez; neden: kontrast/ARIA kurallarını elle yazmak çok eksik kalırdı); ağ yok, veri toplanmaz.
- İlk koşu 3 ihlal buldu, 2'si düzeltildi: `ResizeHandle` (odaklanabilir `separator` → `aria-valuenow/min/max`, kapsayıcıdaki pay %) ve `FileTree` (öğesiz iken `role="tree"` geçersizdi, boşken kaldırıldı).
- **Bilinen istisna:** `label-content-name-mismatch` (komut paleti düğmesi, durum çubuğu Sorunlar düğmesi): görünür metin bitişik düğümlerle birleşiyor, axe adı eşleştiremiyor; adlar zaten anlamlı. Iki denemede (etikete metin eklemek) çözülmedi, geri alındı; `KNOWN` listesinde gerekçeli.
- **Kapsam (30.12.2026 genişletildi):** karşılama → yeni dosya (editör) → komut paleti → ayarlar (klavye kısayoluyla). Terminal paneli web derlemesinde açılmadığı için kapsam dışı (masaüstü gerekir).
- **İkinci bilinen istisna:** `nested-interactive` (editör sekmesi içinde sabitle/kapat düğmeleri; gezgin bölüm başlığında eylem düğmeleri). `tabIndex=-1` denendi, axe yine bildirdi ve klavye erişimini azalttığı için geri alındı. Gerçek çözüm: düğmeleri sekme/başlığın kardeşi yapmak (sekme çubuğu yeniden yapılandırması, görsel doğrulama ister), açık iş. Kazanım: sekme `Delete` ile kapanır (WAI-ARIA sekme deseni).
