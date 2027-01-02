---
action: debugging
purpose: Hata ayıklayıcı (Node/JavaScript): kesme noktası, adım adım, değişkenler, çağrı yığını
reads: [CLAUDE, PROJECT, security-kvkk, i18n, settings]
writes: [CHANGELOG, DECISIONS, testing]
watches: [src/services/exprHistory.ts, electron/dev/debug-bp.cjs, electron/dev/py-inspect.cjs, electron/dev/, src/services/debugStore.ts, src/components/DebugConsolePanel.tsx, src/components/DebugPanel.tsx, src/services/debugAi.ts, src/services/debugEditor.ts]
enforcedBy: [scripts/tests/expr-history.test.cjs, scripts/tests/debug-bp.test.cjs, scripts/tests/py-inspect.test.cjs, scripts/tests/agent-debug.test.cjs, scripts/tests/debug.test.cjs, scripts/tests/debug-ai.test.cjs]
triggers: ["debug", "hata ayıklama", "kesme noktası", "breakpoint", "F5", "inspector"]
type: aksiyon
status: güncel
---
# Aksiyon: Hata ayıklama

## Mimari
| Parça | Dosya | Görev |
|---|---|---|
| Ana süreç | `electron/dev/debug.cjs` | V8 Inspector'a CDP ile (`ws`) bağlanır. Programı `process.execPath` + `ELECTRON_RUN_AS_NODE=1` + `--inspect-brk=0` ile başlatır (rastgele kapı, yalnız 127.0.0.1) |
| IPC | `dbg:start|stop|setBreakpoints|resume|stepOver|stepInto|stepOut|pause|scopes|properties|evaluate` | Hepsi açık (explicit) işleyici; olay: `dbg:event` (paused, resumed, output, exit, bpVerified) |
| Durum | `src/services/debugStore.ts` | Renderer deposu; `initDebug(root)` |
| Editör | `src/services/debugEditor.ts` | Oluk (glyph) kesme noktası, F9, duraklanan satır vurgusu |
| Panel | `src/components/DebugPanel.tsx` | Değişkenler, çağrı yığını (iç çerçeveler gizli), çıktı, ifade değerlendirme |
| Kısayollar | `src/App.tsx` | F5 (başlat/devam), F10, F11, Shift+F11, Shift+F5, Çalıştır menüsü |

## Güvenlik kuralları
- Yalnız `.js/.mjs/.cjs` ve **çalışma klasörünün içindeki** dosya (realpath denetimi) başlatılır.
- Kullanıcının kendi dosyasını çalıştırır; ağdan erişilebilir kapı açılmaz (127.0.0.1 + rastgele kapı).
- Uygulama kapanırken `stopAll` çocuk süreçleri öldürür.
- Veri dışarı çıkmaz; yurt dışı aktarım yok.

## Sınırlar (bilinen)
Yalnız Node/JavaScript. TypeScript için kaynak haritası yok (derlenmiş `.js` ayıklanır). Koşullu kesme noktası yok.

## Test
`scripts/tests/debug.test.cjs` (gerçek Node süreci: duraklama, adım, değişken, ifade, çıkış, yol reddi). Arayüz: [[testing]] gizli profil + CDP.
Yeni metin [[i18n]] ile `src/i18n/uiTextDev.ts` içine (8 dil).

## Kesme noktası eşleşmesi (28.11.2026)
Kesme noktası `setBreakpointByUrl` ile betik URL'sine bağlanır. V8 betik URL'sini ham yolla (Windows kısa adı `RUNNER~1` gibi) raporlar; `pathToFileURL` ise `~` karakterini `%7E` yazar. `scriptUrlRegex` ikisini de kabul eder. Kısa adlı geçici klasörde test (`TEMP` = 8.3 yolu) bu yüzden başarısız oluyordu (issue #176).

## Denetim düzeltmeleri (17.11.2026)
Debug alt süreci `safeEnv` ile başlar: hata ayıklanan programın kabuktaki özel ortam değişkenlerini görmez. Durdurma/kapanışta `killSync` (Windows `taskkill /T /F`).

## Denetim düzeltmeleri, ikinci dalga (17.11.2026)
Güvenilmeyen klasörde `dbg:start` hiç başlamaz; hata ayıklama konsoluna `trRestrictedShort` yazılır.

## Panel, izleme ve YZ açıklaması (04.12.2026)
- Bölümler `Section(id)`: CSS grid `0fr/1fr` + `inert` ile akıcı açılıp kapanır; durum `nova.debug.sections` (yalnız açık/kapalı) içinde, `src/services/panelSections.ts`.
- İzleme: `dbg:evaluate` `watch:true` ile `throwOnSideEffect` kullanır; liste `nova.debug.watches` (en çok 20 ifade, 200 karakter). Duraklayınca yenilenir.
- YZ açıklaması: `ai:explain` (yerel Ollama, loopback; bağlam `scrubSecrets`, 6000 karakter, saklanmaz, yurt dışı aktarım yok). Bağlam: `src/services/debugAi.ts`; arayüz: `AiExplain.tsx` (debug paneli + başarısız testler).
- Test: `scripts/tests/debug-ai.test.cjs`.

## Koşullu kesme noktası ve günlük noktası (HD1, 01.01.2027)
Debug panelinde kesme noktası satırındaki kalem düğmesi bir metin kutusu açar: düz metin **koşul** (ör. `i > 3`, doğruysa durur), `log: i={i}` ise **günlük noktası** (durmadan `console.log` ile yazar; `{ifade}` değerlendirilir, en çok 10). Metin `debug-bp.cjs` ile CDP `condition` ifadesine çevrilir (günlük şablonu kaçışlı; en çok 500 karakter, satır sonu yok). Yalnız kullanıcının kendi hata ayıkladığı süreçte, konsoldaki ifade değerlendirmesiyle aynı yetkiyle çalışır. Yerelde `nova.debug.conds.v1` (içerik sınıfı: ifade/dosya yolu içerebilir, ağa gitmez; "Yerel verilerim"den silinir). Renkler: koşullu sarı kare, günlük mavi eşkenar dörtgen. Test: `debug-bp.test.cjs`. Kapsam dışı: vuruş sayısı koşulu, editör kenarlığında sağ tık menüsü.

## Büyük nesne sayfalama ve ifade geçmişi (HD2, 02.01.2027)
`dbg:properties` artık `offset` alır (0-100000 tamsayı, geçersizse 0) ve 200'lük dilim + `total` döner; değişken ağacı `Kids` bileşeniyle "Daha fazla göster (N kaldı)" düğmesiyle devam eder (eskiden 200'den sonrası sessizce kesiliyordu). Konsol girişinde ↑/↓ ile önceki ifadeler gezilir (`exprHistory.ts`, en çok 50 ifade, 500 karakter). **Geçmiş yalnız bellekte**: ifadeler gizli değer içerebileceği için diske yazılmaz, oturumla gider. İzleme (watch) ifadeleri zaten kalıcı ve yan etkisiz değerlendirilir (değişmedi). Testler: `debug.test.cjs` (sayfalama, gerçek Node oturumu), `expr-history.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[security-kvkk]] · [[i18n]] · [[settings]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[testing]]
- **Kullanıcı belgesi:** [[Terminal-ve-Calistirma]] · [[Terminal-and-Run]]
- **Denetleyen testler:** `expr-history.test.cjs`, `debug-bp.test.cjs`, `py-inspect.test.cjs`, `agent-debug.test.cjs`, `debug.test.cjs`, `debug-ai.test.cjs`
- **İzlediği kod:** `src/services/exprHistory.ts`, `electron/dev/debug-bp.cjs`, `electron/dev/py-inspect.cjs`, `electron/dev/`, `src/services/debugStore.ts`, `src/components/DebugConsolePanel.tsx`, `src/components/DebugPanel.tsx`, `src/services/debugAi.ts`, `src/services/debugEditor.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[editor-tools]] (kod ×1) · [[http-client]] (kod ×1) · [[notebook]] (kod ×1) · [[testing]] (kod ×1)
- **Son devir notları:** [[20270102-184726-hd2-sayfalama-71b6|02.01.2027 · hd2-sayfalama]] · [[20270101-094410-hd1-kosullu-bp-182b|01.01.2027 · hd1-kosullu-bp]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#27.12.2026 — git Python hata ayıklama genişlemesi, komut etkilerinin geri alınması, yorum sayısı sınırı|27.12.2026 — [git  Python hata ayıklama genişlemesi, ko…]] · [[karar-2026-12#26.12.2026 — ai Python ajan hata ayıklaması (G50) ve model destekli sonraki düzenleme (G32)|26.12.2026 — [ai  Python ajan hata ayıklaması (G50) ve …]] · [[karar-2026-12#04.12.2026 — ai Hata ayıklama YZ açıklaması yalnız yerel model|04.12.2026 — [ai  Hata ayıklama YZ açıklaması yalnız ye…]] · [[karar-2026-11#12.11.2026 (metin tamponu, hata ayıklama, PTY, LSP)|12.11.2026 (metin tamponu, hata ayıklama, PTY, LSP)]]
- **Son sürümler (tahmini):** [[v1.44.76]] · [[v1.44.45]] · [[v1.43.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Hata ayıklayıcıyla ajan (G50)
- Ajan `debug_inspect` aracını görür (`electron/ai/ai-tools.cjs`; ana süreç `debug.cjs` `agentInspect`; yeni IPC kanalı yok): `file` + ≤5 kesme noktası satırı + ≤8 izleme ifadesi. Dosya **her çağrıda kullanıcı onayıyla** (risk `exec`) kesme noktalarıyla çalıştırılır, ilk durakta çağrı yığını (≤8) + yerel/kapsam değişkenleri (≤80) + izleme okunur, oturum kapatılır. Adım atma, değişken yazma yok.
- **Salt okunur garanti:** izleme ifadeleri V8 `throwOnSideEffect: true` ile çalışır (atama/çağrı yan etkisi reddedilir; test kanıtlı). Gizli görünen ad (token/secret/password/key/auth/cookie…) → değer `‹gizli›`; sonuç ayrıca `scrubSecrets`'ten geçer. Yalnız tam profilde ve komut çalıştırma açıkken; güvenilmeyen klasörde başlamaz; ortam `safeEnv` izin listesi (+ ağ yok kipinde `NO_NET_ENV`).
- Kullanıcının kendi hata ayıklama oturumu açıksa ajan girmez (`busy`); ajan oturumu süresince olaylar arayüze gitmez, kullanıcının kesme noktaları korunup geri yüklenir. Zaman aşımı 3–60 sn (varsayılan 20), sonunda süreç ağacı sonlandırılır. Kesme noktasına ulaşılmazsa program çıktısı (son 4000 karakter) döner.
- Sınır: yalnız Node/JS; koşullu kesme noktası ve adım yok; kapsayıcı açıkken bile ana makinede çalışır (onay metni belirtir). Test: `agent-debug.test.cjs` (gerçek Node oturumu).

**Python ajan hata ayıklaması (26.12.2026, G50):** `debug_inspect` `.py` dosyalarında `electron/dev/py-inspect.cjs` kullanır: yeni bağımlılık YOK (debugpy değil), geçici bir stdlib sarmalayıcı `sys.settrace` ile ilk kesme satırında yığın (yalnız kök içi çerçeveler) + yerel/genel değişken özetini yazıp süreci sonlandırır. `__repr__`/property ÇALIŞTIRILMAZ (yerleşik türler değer, diğerleri `<Tür>`); izleme ifadeleri yalnız `ad`, `.öznitelik` (`__dict__`'ten), `[sayı]`, `['anahtar']`; gizli ad maskelenir; kabuksuz spawn, güvenli env, zaman aşımında ağaç öldürülür; her çağrıda onay (exec). **Genişletme (27.12.2026):** koşullu kesme noktası (`conditions` {satır: ifade}), N. isabet (`hit_count`) ve adımlama (`steps` ≤20, `step_mode` into/over/out; her adımda değişen yerel değişkenler). İzleme/koşul ifadeleri artık hedef süreçte AST beyaz listesiyle değerlendirilir: ad, `.öznitelik` (`__dict__`), `[sabit]`, aritmetik, karşılaştırma, `and/or/not`, `in`, `len/abs/min/max/str/int/float/bool`; yalnız yerleşik basit değerler üzerinde (kullanıcı `__eq__/__bool__/__repr__` ve property ASLA çalışmaz), `_` ile başlayan öznitelik, `**`, lambda, comprehension reddedilir; gizli ad içeren koşul reddedilir (ikili aramayla sızıntı olmasın). Değer yazma yok. **Gerçek model denemesi (27.12.2026, qwen2.5-coder:7b, Ollama, uygulamanın araç yürütücüsü + metin-JSON çağrı ayrıştırıcısıyla):** model şemayı doğru kullandı; geçersiz `conditions` anahtarını (değişken adı) sessiz yok saymak modeli döngüye soktuğu için artık uyarı döner (geçerli satırlar örnekle), `name-not-found` mesajı eksik adı ve mevcut adları listeler. Test: `py-inspect.test.cjs` (gerçek python).
