---
type: ayrinti
parent: performance
purpose: Performans turu 30.12.2026: paketli açılış taban ölçümü, renderer açılış profili, Monaco komut sızıntısı, kapanış, arama gecikmesi, çok sekme, IPC yükü, kurulum boyutu
status: güncel
---
# Performans turu: 30.12.2026

> Üst aksiyon: [[actions/performance|performance]]. Araçlar: `scripts/perf-bench.cjs startup --runs N`, `scripts/boot-profile.cjs`, `scripts/memory-soak-desktop.cjs` (`--scenario editor|tabs`, `--quit-terminals N`, `--log-requests`), `scripts/search-lag.cjs`, `NOVA_PERF_IPC=1`. Hepsi yerel, yalıtılmış geçici profil, yalnız süre/kanal adı/sayı; kişisel veri yok.

## Paketli açılış (v1.44.14 + bu tur, `release/win-unpacked`, 10 koşu, makine boşta değil)
- Pencere hazır (`main-start` → `ready-to-show`) p50 **823 ms**, p95 896 ms; sayfa yüklendi p50 456 ms; **etkileşime hazır** (renderer `nova-interactive`, gezinme başlangıcından) p50 **614 ms**, p95 669 ms; süreç toplamı p50 1,7 sn. İlk (soğuk) koşu: 850 / 628 ms; kurulum sonrası gerçek soğuk (antivirüs taraması, boş V8 önbelleği) bu düzenekte ayrılamaz.
- Taban (`perf-baseline.json`, 16.12.2026) en iyi 499 ms'ydi; şimdi en iyi 788 ms. **A/B ile çözüldü (30.12.2026, ikinci tur):** 15.12.2026 kaynağı (e9aa9796, bugünkü bağımlılıklarla paketlendi) ile güncel sürüm aynı makinede art arda, 2 tur × 6 koşu ölçüldü. Pencere hazır en iyi: eski 723 / 845 ms, güncel 802 / 814 ms; sıcak p50: eski 770 / 957, güncel 839 / 861 ms. Fark tur-arası gürültüsünün (±100 ms) içinde: **sürümden kaynaklı gerileme yok**, 499 ms'lik taban o günkü boş makinenin ölçümüydü. Tavan (1498 ms) gevşetilmedi.
- Zaman çizelgesi (ms): main-start 49 → app-ready 185 → window-created 265 → ertelenmiş modüller 377 → did-finish-load 538 → ready-to-show 904. Renderer (gezinme başına): ana paket çalışmaya başlar ≈ 230, dil paketi hazır +1,5 ms (**dil yüklemesi açılışı bloklamıyor**), etkileşime hazır ≈ 585. Yani ilk çizimden önceki en büyük pay, betik yüklendikten sonraki React ilk render'ı (≈ 350 ms).

## Renderer açılış profili (`npx electron scripts/boot-profile.cjs`)
- V8 örnekleyici sayfa yüklenmeden çalışır. Kendi süresi: React ≈ 170 ms (render/commit), uygulama kodu ≈ 50, lucide simgeleri ≈ 40 (`buildLucideIconNode`), `editorBridge` ≈ 19, i18n ≈ 14; geri kalan (`(program)`) tarayıcının ayrıştırma/yerleşim/boyama işi. Tek bir baskın sıcak nokta yok.
- Açılışta inen betik/stil (minify kapalı derlemede 82 dosya, 2,5 MB ham): en büyükleri `index` 558 KB, `react-vendor` 534 KB, CSS 254 KB, `i18n-later` 172 KB, simgeler 121 KB, `Terminal` 120 KB, `purify` 87 KB. Küçültülmüş ve gzip'te açılış kümesi ≈ 333 KB (24.12.2026 ölçümü).
- **Karar (B1/B2/B5 yapılmadı):** FileTree (33 KB), WhatsNew/UpdateDialog/Markdown/dompurify (≈ 60 KB) tembelleştirmesi ayrıştırma süresinde birkaç ms kazandırır (küçültülmüş boyut ve tek bir ana iş parçacığı ayrıştırma hızıyla), 20+ kaynak-tarama testini ve `App.tsx` satır bütçesini etkiler: kazanç/risk oranı kötü. Yeniden bak: açılış kümesi gzip'te 400 KB'ı geçerse ya da `interactive_ms` p95 1 sn'yi aşarsa.

## Düzeltilenler
- **Açık temada koyu flaş (B4):** pencere her açılışta `#181818` ile başlıyordu, `ui:setTheme` ancak sayfa yüklenince zemini değiştiriyordu. Son kip (`dark`/`light`, tek sözcük) `userData/theme-mode.txt`ye yazılır ve pencere ilk karede doğru zeminle açılır. KVKK: kişisel veri yok, yerel, silinince koyu varsayılır.
- **Her açılıp kapanan editör sekmesi bellek sızdırıyordu (D3, heap snapshot ile bulundu):** Monaco bağımsız editörde `addCommand` kaydı hiç silmiyor, `addAction` kaydı da editör atılınca bırakılmıyordu. Kapanışlar global `CommandsRegistry`de kalıp editör DOM'unu tutuyordu: sekme başına ≈ 3 ayrık DOM düğümü + ≈ 40–60 KB yığın. `src/services/editorDispose.ts` (`releaseOnDispose`) eklenen komut/eylemleri izler ve editör atılınca bırakır (`addCommand` → bırakılabilir `addAction`). Önce/sonra (`--scenario editor --cycles 80`): DOM düğümü +225 → **0**, yığın +4,8 MB → +2,9 MB ve ilk ısınmadan sonra düz (40 → 80. döngü +0,3 MB). Test: `editor-dispose.test.cjs`.

## Ölçümler (sorun çıkmayanlar)
- **Kapanış (C2):** 10 terminal açıkken pencereyi kapatıp süreç çıkışına kadar **543 ms** (1 terminalle 736 ms); PTY sızıntısı düzeldiği için yol temiz. Bütçe en geç 3 sn.
- **Büyük kökte arama (D1):** 20.000 dosyalı sentetik ağaçta dosya listesi 195 ms, metin arama 4,3 sn (ana süreç dışında bekler); **ana süreç olay döngüsü en çok 44,6 ms** (p99 ≤ 5,8). Eşik 100 ms: **aramayı worker'a taşımaya gerek yok.** Betik: `node scripts/search-lag.cjs --files 20000 [--check]`.
- **Çok sekme (D2):** 106 sekme açıkken sekme geçişi p50 41 ms (iki kare ≈ 33 ms tabanı), en çok 56 ms; yığın 13 → 23 MB (sekme başına ≈ 100 KB), ana süreç RSS sabit (≈ 127 MB).
- **IPC yükü (D5, `NOVA_PERF_IPC=1`, `userData/perf-ipc.json`):** 8 terminal döngüsü + açılış: 33 kanal. Süreye göre baştakiler: `pty:start` ort. ≈ 110 ms (en çok 209), `pty:profiles` 160 ms, `git:status` 157 ms, `ai:modelContext` 147 ms, `ai:ollamaModels` 98 ms (yerel bağlantı yoklaması); hepsi eşzamansız (olay döngüsünü tutmaz). Yanıt boyutu en büyüğü bile < 1 KB: IPC yükü sorun değil.
- **Kurulum boyutu (E1):** açılmış paket 360 MB; `NovaCode Studio.exe` (Electron) 239 MB, `app.asar` 45 MB (ana JS ≈ 380 KB, `dist/vs` 18 MB: TS dil hizmeti işçisi 6,9 MB, CSS/HTML/JSON işçileri). `public/vs/nls/lang/` (13 dil, 2,6 MB) kaldırıldı: Monaco bunu yalnız `availableLanguages` ayarlanırsa ister, uygulama hiç ayarlamıyor (istek günlüğüyle doğrulandı: `--log-requests`). Monaco arayüz dili yerelleştirilecekse bu dosyalar o zaman geri getirilir.

## Soğuk/sıcak, uzun oturum
- **Uzun oturum (D4):** `memory-soak-desktop.cjs --cycles 150` (≈ 5 dk, 150 PTY oturumu aç/kapat, düzeltmeler dahil): ana süreç RSS 182 → 185 MB (düz), DOM düğümü ve dinleyici sabit (773 / 287), renderer yığını 15,5 → 16,1 MB (+1,2 MB, tavan 4 MB). Tek koşu, 30 dakikalık gerçek kullanım değil; eğilim düz.
- **Soğuk/sıcak (A2):** ilk koşu (boş V8 önbelleği, boş profil) sıcağa göre ≈ %3–5 yavaş; kurulum sonrası gerçek soğuk (antivirüs taraması, disk önbelleği boş) yerel düzenekte yeniden üretilemez, `startup_ci` ve kullanıcı açılış geçmişi (`cold` işaretli ilk kayıt) bu yüzden ayrı tutulur.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[performance]]
- **Kardeş notlar:** [[performance-29-12]] · [[performance-acilis-gecmisi-require-kaynak-izleme-ve-]] · [[performance-gecmis]] · [[performance-guvenlik-acik]] · [[performance-i18n-dil-parcalama-23-12-2026-olcum]] · [[performance-ilk-render]] · [[performance-masaustu-terminal-bellek-denemesi-ve-pty]] · [[performance-olcum]] · [[performance-olcumler]] · [[performance-performans-turu-30-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Güvenlik fuzz'ı ve CI iyileştirmeleri (30.12.2026, ikinci tur)
- **`scripts/tests/fuzz-security.test.cjs`** (tohumlu, 6000 adres + 300 (Windows) / 3000 (POSIX) yol): `safeHttpsUrl` ve `createGuards`. İki gerçek bulgu: (1) `safeHttpsUrl` bazı IDN/punycode girdilerinde kendi ayrıştırıcısının yeniden ayrıştıramadığı adres döndürüyordu → çıktı yeniden ayrıştırılıp kararlı değilse `null`. (2) POSIX'te `ws/bağ/..`: `path.resolve` sözcüksel daraltır (ws), çekirdek fiziksel çözer (bağın hedefinin üstü); symlink dışarıyı gösterirse doğrulanan yol ile açılan yol ayrışırdı → `physicalNearest` ile iki çözüm karşılaştırılır, ayrışırsa ret (yalnız `..` içeren yollarda, Windows'ta gerekmez). POSIX davranışı CI'da (ubuntu/macOS) sınanır, Windows'ta sözcüksel çözüm zaten işletim sisteminin çözümüyle aynıdır.
- **`runtime-watch.yml`:** PR artık `RELEASE_TOKEN` ile açılır (varsa); PR olayı zorunlu kontrolleri kendisi başlatır, `gh workflow run` yalnız anahtar yoksa yedek. #939'da bot PR'ının kontrolleri başlamadığı için elle tetiklemek gerekmişti.
- **`.gitleaksignore`:** tüm geçmişi tarayan `workflow_dispatch` güvenlik koşusu üç sahte test değerinde (`hunter22x`, `gizli-anahtar-123`, `abcdefgh12345678`) düşüyordu; parmak izleri eklendi (gerçek sır yok).
- **CI `cizim` işine** "Editör sekmesi bellek denetimi" (`--scenario editor --check`, xvfb) eklendi; Linux'ta ilk koşu olduğundan `continue-on-error` (bilgi). İki ardışık yeşilden sonra kapıya çevrilir.
- **harden-runner engelleme denemesi (madde 7):** `ci-cd.yml` `workflow_dispatch -f egress_block=true` ile hızlı kapıyı engelleme kipinde koşturur (PR/main her zaman izleme). İlk denemede `npm audit signatures` adımı takıldı; engellenen adresler günlükte değil yalnız StepSecurity panelinde olduğundan listeyi tahminle büyütmedim. Sonraki adım: panelden hızlı kapının audit adres listesini alıp `allowed-endpoints`e eklemek.
- **`ipc-input-report.mjs --perf <perf-ipc.json>`:** adaylara çalışma zamanı kullanımını ekler. Altı "yol doğrulayıcısı görünmüyor" adayı yeniden incelendi (`git:worktreeAdd/Remove` `wt.validNewDir/removable`, `extsb:search` `NAME_RE`): doğrulama yardımcı işlevde, yanlış pozitif.
