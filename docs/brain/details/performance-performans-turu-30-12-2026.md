---
type: ayrinti
parent: performance
purpose: Performans turu (30.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Performans turu (30.12.2026)

> Üst aksiyon: [[actions/performance|performance]].

Ayrıntı ve sayılar: [[details/performance-30-12|performance-30-12]]. Kısa kurallar:
- **Açılış göstergesi:** açılış geçmişine `interactive_ms` (kabuk girdi alabilir, renderer `nova-interactive` işareti, `src/services/bootMark.tsx`) eklendi; `perf:report` ve `perf-bench.cjs startup --runs N` (sıcak p50/p95) gösterir. `NOVA_PERF=1` raporu `boot-js`, `i18n-ready`, `interactive` aralıklarını yazar. Açılış CPU profili: `npx electron scripts/boot-profile.cjs`. Paketsiz Electron dev adresine bağlanır, taban ölçümü yalnız paketli uygulamada (`release/win-unpacked`) anlamlıdır.
- **Monaco kaydı kuralı:** `ed.addCommand` hiç silinmez, `addAction` kaydı editörle bırakılmaz; yeni komut/eylem eklenen `onMount`un başında `releaseOnDispose(ed)` çağrılmış olmalı (`editorDispose.ts`). Doğrulama: `scripts/memory-soak-desktop.cjs --scenario editor --cycles 80` (DOM düğümü artmamalı).
- **Pencere zemini:** son tema kipi `userData/theme-mode.txt`de (yalnız `dark`/`light`); açık temada koyu flaş yok.
- **Ölçüm araçları (CI kapısı değil):** `--quit-terminals N` (kapanış süresi), `--scenario tabs --tabs N` (çok sekme), `--log-requests` (hangi paket dosyaları hiç istenmiyor), `scripts/search-lag.cjs` (arama sırasında ana süreç gecikmesi, eşik 100 ms), `NOVA_PERF_IPC=1` (kanal başına çağrı/süre/yanıt boyutu, `perf-ipc.json`).
- **Güvenlik fuzz'ı:** `scripts/tests/fuzz-security.test.cjs` (dış adres + yol koruması); yeni yol/adres doğrulayıcı değişmezi eklenirse buraya da eklenir. `ipc-input-report.mjs --perf perf-ipc.json` adayları çalışma zamanı kullanımıyla işaretler.
- **Önizleme:** varlık önbelleği + paralel okuma ([[actions/preview|preview]] §30.12.2026).
- **Yapılmadı (ölçüldü):** FileTree/WhatsNew tembelleştirme (ayrıştırma kazancı birkaç ms), aramayı worker'a taşıma (en çok 44,6 ms gecikme < 100 ms eşiği).
- **KVKK:** `interactive_ms` yalnız ms (geçmiş dosyası kuralları aynı: yerel, en yeni 30 kayıt, ağa gitmez); `theme-mode.txt` tek sözcük, kişisel veri yok; `perf-ipc.json` yalnız kanal adı + sayı/ms/KB (içerik ve argüman yazılmaz), yalnız `NOVA_PERF_IPC=1` ile, yerel.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[performance]]
- **Kardeş notlar:** [[performance-29-12]] · [[performance-30-12]] · [[performance-acilis-gecmisi-require-kaynak-izleme-ve-]] · [[performance-gecmis]] · [[performance-guvenlik-acik]] · [[performance-i18n-dil-parcalama-23-12-2026-olcum]] · [[performance-ilk-render]] · [[performance-masaustu-terminal-bellek-denemesi-ve-pty]] · [[performance-olcum]] · [[performance-olcumler]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
