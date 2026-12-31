---
type: ayrinti
parent: qa-automation
purpose: Erişilebilirlik denetimi `npm run a11y:audit` ve e2e `features` (24.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Erişilebilirlik denetimi `npm run a11y:audit` ve e2e `features` (24.12.2026)

> Üst aksiyon: [[actions/qa-automation|qa-automation]].

- **`scripts/a11y-audit.cjs`** (yeni bağımlılık yok): derlenmiş `dist/`'i yalnız 127.0.0.1'de sunar (`A11Y_PORT`, varsayılan 5461), gerçek Electron'u ayrı profil + geçici klasörle açar, dili `nova.settings.v1` ile değiştirip yeniden yükler ve **8 dil × ana ekranlar** (karşılama, editör, ayarlar, komut paleti, sekme grupları, kısayol sayfası, yeni proje, AI paneli) gezer. Kurallar: adsız düğme/alan/pencere, `alt`, pozitif `tabindex`, yinelenen id, `html lang/dir`, **pencerelerde** `aria-modal` + ad + Tab/Shift+Tab odak tuzağı + Esc ile kapanma, Tab gezintisinde görünmeyen/takılan/geri sıçrayan odak, **metin kontrastı** (computed style'dan; CSS değişkenleri çözülür, oklch/color-mix canvas ile sRGB'ye çevrilir; AA 4.5:1, büyük metin 3:1), **RTL (ar)** yön, yatay taşma, ekran dışı öğe, ters yerleşim. Çıktı `<çıktı>/a11y-audit.json`; hata varsa çıkış 1, kontrast ve odak sıçraması **uyarıdır** (`--strict` hata sayar, `--warn-only` 0). `--langs tr,ar`, `--out dizin`.
- **Saf mantık** `scripts/lib/a11y-rules.cjs` (renk ayrıştırma, WCAG kontrast, odak sırası, RTL, özet/çıkış kodu) `scripts/tests/a11y-audit.test.cjs` ile sınanır (Electron gerekmez). Ekran metninden dosya yolu/kullanıcı klasörü rapora yazılmadan `<yol>` yapılır.
- **İlk koşuda bulunan ve düzeltilenler:** komut paletinde odak tuzağı/Esc yoktu (Tab menü çubuğuna kaçıyor, odak girişten çıkınca Esc kapatmıyordu; `aria-modal` da eksikti), yeni proje penceresinde odak tuzağı yoktu, AI yazı alanı yalnız yer tutucuyla adlıydı, sekme grupları penceresinde grup silince odak gövdeye düşüp Esc çalışmıyordu. `useFocusTrap` artık odak gövdeye düşerse de Esc/Tab'ı en üstteki pencereye bağlar. Koyu temada `zinc-500` #858585 → #8c8c8c (4.47 → 4.9:1), `.motion-hint` dinlenme opaklığı 0.7 → 1, `.cmd-kbd` metni zinc-400, FileTree Ctrl+O ipucu `bg-black/20`.
- **Kontrast (24.12.2026 kapatıldı):** seçili satır ikincil yol metni, Ayarlar sayaçları ve palet yolu AA'ya çekildi (jeton ayrıntısı: [[details/ui-onay-roving-kontrast|ui-onay-roving-kontrast]]). Denetim artık **açık temayı** da gezer (`--themes dark,light`, varsayılan ikisi; rapor anahtarı `tr` / `tr/light`) ve yeni ekranlar ekledi: Git, Eklentiler, MCP, terminal, SSH/uzak bağlantı (komut paletinden, komut adı sözlük dosyasından o dilde okunur) ve Bağlantılar penceresi. Yeni kurallar: `radio-coklu-tab-duragi` (hata), `dialog-ayni-adli-dugme` (uyarı). Monaco Tab'ı girinti için yakalar: denetim Ctrl+M ile yakalamayı kapatıp Tab gezintisini ölçer. Açık temada bulunup düzeltilenler: Bağlan/Tümü/sayaç `indigo-50..300` 1.2:1, "Kaydedilmedi" `amber-300` 1.4:1, rozet `rose-300` 1.3:1 (`style.css` açık tema eşlemesi). Bilinen uyarı: alt panel kapat → durum çubuğu geçişi `odak-geri-sicrama` (bölge değişimi sezgisi, hata değil).
- **e2e `E2E_ONLY=features`:** gezgin `ext:ts` süzgeci (+Esc odak dönüşü), sekme grupları (kaydet/odak tuzağı/geri yükle/sil, depoda içerik yok), sohbet Ctrl+F (yerel tohumlu sohbet, ağ yok; Enter/Shift+Enter/Esc), CSV ızgarası + JSON ağacı (geçici dosya, süzgeç/arama), terminal bölme ayırıcısı (ok tuşları ±2/±10, fare sürükleme, çift tık eşitleme), Ctrl+F1 ve sekme grupları Esc odak dönüşü. Bulduğu hata: sürükleme `setPointerCapture`'a bağlıydı; yakalama düşünce hareket xterm'e gidip takılıyordu, ayırıcı artık pencere düzeyinde `pointermove/up` dinler.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[qa-automation]]
- **Kardeş notlar:** [[qa-automation-e2e-e2e-only-support-sorun-bildir-ve-yen]] · [[qa-automation-e2e-e2e-only-viewers-24-12-2026]] · [[qa-automation-e2e-live-notu-27-12-2026]] · [[qa-automation-erisilebilirlik-denetimi-axe-core-30-12-]] · [[qa-e2e-senaryolari]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
