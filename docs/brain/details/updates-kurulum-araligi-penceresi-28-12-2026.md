---
type: ayrinti
parent: updates
purpose: Kurulum aralığı penceresi (28.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Kurulum aralığı penceresi (28.12.2026)

> Üst aksiyon: [[actions/updates|updates]].

Sessiz kurulumda editör kapanır ve yeniden açılana kadar (10-20 sn) hiçbir pencere görünmezdi. `electron/app/update-helper.cjs` editör kapanırken AYRI bir süreç olarak küçük bir "Güncelleniyor" penceresi açar; yeni editörün penceresi görününce kendiliğinden kapanır. **Windows:** PowerShell + WPF, koyu tema, logo, sürüm geçişi, tahmini yüzde, boyut, 8 dil (Arapça sağdan sola). Betik sabit metindir, dosya değil `-Command -` ile stdin'den verilir (ExecutionPolicy'ye takılmaz, diske betik yazılmaz); metinler base64, sayılar tamsayı; ağır başlatma eski editör hâlâ açıkken yapılır, eski süreç çıkınca pencere hemen belirir ve eski pencerenin merkezinde açılır. **Linux:** `zenity` kuruluysa nabız çubuklu pencere (sh betiği, değerler argüman); yoksa hiçbir şey. **macOS:** yok (Squirrel.Mac yerinde ve 1-2 sn'de değiştirir; imzasız macOS'ta zaten otomatik güncelleme yok). Yüzde TAHMİNDİR (kurulum yüzde bildirmez): son kurulum süresine (`update-install.json` → `update-timing.json`, yerel, kişisel veri yok) oturan eğri, yeni editör görününce %100. Yalnız `update:install` yolunda (kullanıcı kurulumu başlattı) açılır; çıkışta sessiz kurulum ve geliştirme (paketsiz) sürümde açılmaz. **Güvenlik/dayanıklılık:** girdiler katı doğrulanır (pid tamsayı, exe adı `[\p{L}\p{N} ._()-]`, sürüm biçimi, SystemRoot), mutlak `powershell.exe` yolu, `shell:false`, her yol zaman aşımlı (eski süreç 90 sn, pencere 10 dk), yeni editör tespiti pencere tutamacıyla (Chromium yardımcı süreçleri yanıltmaz), hata/engel olursa kurulum etkilenmez, kurulum başlamazsa pencere kapatılır. Kapatma: `NOVA_NO_UPDATE_HELPER=1`. **Gerçek makinede öğrenilen:** (1) stdin'den çok satırlı PowerShell bloğu sessizce atlanır → gövde tek satır; (2) Windows'ta `detached:true` PowerShell'i konsolsuz bırakıp stdin'i okutmaz → Windows'ta detached kapalı; (3) WPF'te pencere düzeyi RTL logoyu ve metni aynalar → RTL yalnız metin bloklarına. Testler: `update-helper.test.cjs` (plan, doğrulama, sözdizimi, sahte spawn, Linux betiği sahte zenity/pgrep ile; `NOVA_HELPER_E2E=1` ile gerçek Windows penceresi), `update.test.cjs` (sıra, hata yolları, süre ölçümü). **Açık:** macOS'ta ve gerçek Linux masaüstünde elle denenmedi; Windows'ta paketli uygulamayla uçtan uca (gerçek NSIS kurulumu) denenmedi.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[updates]]
- **Kardeş notlar:** [[gercek-makine-deneme-plani]] · [[updates-bulgular]] · [[updates-cokme-gunlugunden-sorun-bildirme-30-12-2]] · [[updates-gecmis]] · [[updates-sorun-bildir-ve-sessiz-yenilikler-rozeti]] · [[updates-surum-secici-belirli-surume-gec-eski-sur]] · [[updates-tam-pencere-guncelleme-ekrani-28-12-2026]] · [[updates-yenilikler-karsilamasi-06-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
