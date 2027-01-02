---
action: monitoring
purpose: Sürekli sağlık, güvenlik ve performans izleme: açık, eğilim ve servis sağlığı otomatik ölçülür, loglanır, tek issue ile bildirilir
reads: [BRAIN, AUDIT, audit, ci-cd, security-kvkk]
watches: [electron/app/env-check.cjs, src/components/EnvPanel.tsx, src/services/envReport.ts, electron/app/disk-usage.cjs, src/components/DiskPanel.tsx, electron/app/memory-metrics.cjs, src/components/MemoryPanel.tsx, electron/app/shell-ipc.cjs, electron/app/close-flow.cjs]
writes: [DECISIONS, AGENT]
enforcedBy: [scripts/tests/env-check.test.cjs, scripts/tests/disk-usage.test.cjs, scripts/tests/memory-metrics.test.cjs, scripts/tests/crashlog.test.cjs, scripts/tests/close-flow.test.cjs]
triggers: ["izleme", "monitor", "sağlık", "health", "servis çalışıyor mu", "performans metrik", "zaafiyet takibi"]
type: aksiyon
status: güncel
---
# Aksiyon: Sağlık ve güvenlik izleme

`scripts/health-monitor.mjs` (`npm run health`, CI'da `--build`) + `.github/workflows/health-monitor.yml` (her 6 saatte bir ve elle). [[actions/audit|audit]] kod içi sezgisel taramayı, [[ci-cd]] her push'taki kapıları yapar; bu aksiyon **zamana yayılan** izlemedir.

## Ne ölçer
| Alan | Ölçüm | Alarm / uyarı |
|---|---|---|
| Güvenlik | `npm audit` (tümü + yalnız çalışma zamanı), statik denetim (`audit-scan --check`) | yüksek/kritik açık veya yeni yüksek statik bulgu = **alarm**; orta = uyarı |
| Performans | Paket boyutu (JS, gzip, CSS), toplam JS büyümesi, `npm run build` süresi | bütçe aşımı veya build hatası = alarm; bütçenin %85'i, önceki ölçüme göre +%10 JS, build > 180 sn = uyarı |
| Servis | GitHub API, Open VSX (eklenti mağazası), electronjs.org dizini, isteğe bağlı senkron sunucusu (`NOVA_SYNC_HEALTH_URL`), son release'te `latest.yml` + Win/mac/Linux paketi | ilk başarısızlık uyarı, **art arda ikincisi alarm** (geçici kesinti gürültü yapmasın); eksik release varlığı = alarm; yanıt > 4 sn = uyarı |
| Senkron (metrik) | `/metrics` (token'lı): yeniden başlama, hata artışı, başarısız kimlik + engelli ≥ 50, bağlantı/oda kapasitesi %80, bellek > 400 MB | uyarı |
| Bakım | Bir major geride çalışma zamanı paketi (> 5), 60 günü aşan son sürüm | yalnız bilgi |

## Çıktı ve kayıt
- `health-out/report.json` (tam) ve `report.md` (özet): Actions özeti + `health-report` artifact'ı (30 gün). Eğilim için son 60 ölçüm `actions/cache` içinde `history.json` olarak tutulur.
- Bulgu varsa **tek** issue (`health-monitor` etiketi, "Sağlık izleme: açık bulgular"). Bulgu kümesi (parmak izi) değişmedikçe yorum eklenmez; değişince güncellenir; hepsi düzelince kendiliğinden kapanır. Kırık CI için ayrı mekanizma: `ci-failure-issue.yml`.
- Dış bildirim (e-posta/Slack) yok: GitHub issue bildirimi yeterli; ek kanal eklenirse KVKK etkisi [[security-kvkk]]'ya yazılır.

## Açık vermeme kuralları (repo public)
- Issue ve günlükte zaafiyet ayrıntısı yok: statik bulguda dosya:satır yazılmaz, yalnız "yeni yüksek bulgu" denir; ayrıntı yerelde `npm run audit` ile.
- `NOVA_SYNC_HEALTH_URL` adresi hiçbir çıktıya yazılmaz. Sır, token, kullanıcı verisi toplanmaz; yalnız yanıt süresi ve durum.
- Workflow izinleri en az: `contents: read`, `issues: write`; üçüncü parti action'lar SHA ile sabit.
- Gerçek bir açık görülürse issue'da tartışılmaz; `SECURITY.md` kanalı kullanılır.

## KVKK
Kişisel veri işlenmez. Giden istekler yalnız public uç noktalara gider (GitHub, Open VSX, electronjs.org; sunucu GitHub Actions'ta, ABD). İsteğe bağlı senkron sunucusu kendi sunucundadır. Saklama: artifact 30 gün, cache geçmişi en çok 60 ölçüm.

## Ayarlar ve eşikler
**Bütçe değişikliği (27.11.2026):** CSS bütçesi 120 → 150 → 180 → 220 → 260 KB (09.12.2026: GitHub depo görünümü, commit çubuğu ve Agent Window ek arayüzleri sonrası ölçüm 191 KB, %87 uyarı veriyordu (#404); 08.12.2026: Agent Window arayüz yenilemesi ~12 KB ekledi, ölçüm 188 KB; 06.12.2026, 132 KB ölçümü %88 uyarı veriyordu) (Tailwind + Monaco CSS'i ~105 KB, sürekli %85 uyarısı veriyordu; bilinçli kabul). JS giriş parçası `vite.config.ts` `manualChunks` ile bölündü (react-vendor, monaco, icons): en büyük parça 654 → 434 KB, bütçe uyarısı kalktı. Bütçe: `MAX_JS_KB`, `MAX_CSS_KB`, `MAX_GZIP_JS_KB` ([[ci-cd]] ile aynı). Diğer eşikler `scripts/health-monitor.mjs` başındaki sabitler. Kapatmak: workflow'u devre dışı bırak. Elle çalıştır: Actions → "Sağlık ve güvenlik izleme" → Run workflow, ya da `npm run health -- --build`.

## Sürekli iyileştirme döngüsü
1. Alarm/uyarı issue'su gelir → ilgili alan: güvenlik ise önce düzelt; performans ise [[actions/audit|audit]] derin tarama + paket bölme/tembel yükleme.
2. Düzeltme PR'ı birleşince sonraki ölçümde issue kapanır.
3. Bilinçli kabul edilen eşik aşımı için neden [[DECISIONS]]'a yazılır, sonra eşik güncellenir.

## Kurulum durumu (27.11.2026)
- İş akışı main'de, elle ilk koşu **başarılı** (20 sn): ölçüm, artifact, issue açma uçtan uca doğrulandı. Gerçek sinyal: JS/CSS paketleri bütçenin %85'ini geçti (uyarı issue'su "Sağlık izleme: açık bulgular").
- Gerekli ayar yok; yalnız **isteğe bağlı** `NOVA_SYNC_METRICS_TOKEN` secret'ı (sunucu token'ının aynısı; `/metrics` ölçümü için, bkz. [[sync-deploy]]) ve `NOVA_SYNC_HEALTH_URL` secret'ı (senkron sunucusunun adresi). Tanımsızsa senkron izlemesi atlanır. Secret'ı sohbete yapıştırma; terminalde `gh secret set NOVA_SYNC_HEALTH_URL` (değeri komut istemine gir) kullan.
- Uyarı kapatma: paket bölme/tembel yükleme ile boyut düşünce sonraki ölçümde issue kendiliğinden kapanır.

## Uygulama indirme metrikleri (27.11.2026)
Her ölçümde GitHub Release varlıklarının herkese açık `download_count` toplamı rapora girer (`downloadsTotal`, `downloadsWin/Mac/Linux`, `downloadsLatestRelease`, `downloadsSinceLastCheck`; güncelleme dosyaları `latest*.yml`/`.blockmap` sayılmaz). Alarm değil, yalnız eğilim metriği; alınamazsa metrik eksik kalır. Kişi/IP verisi yoktur. Kullanım analitiği (diller, paneller, giriş/çıkış sayısı): [[analytics]].

## GitHub güvenlik alert'leri (02.12.2026)
`health-monitor.mjs` 3b bölümü her 6 saatte GitHub'ın kendi alert'lerini okur: **Dependabot** (zararlı paket/malware dahil), **code scanning** (CodeQL), **secret scanning**. Yalnız sayı ve düzey rapora girer; paket adı, dosya:satır, sır değeri girmez (repo public).
| Alert | Alarm | Uyarı |
|---|---|---|
| Zararlı paket (malware) | her biri | — |
| Dependabot / code scanning | kritik veya yüksek | orta |
| Secret scanning | her açık sızıntı (anahtarı yenile, `SECURITY.md`) | — |
Yetki: `GITHUB_TOKEN` yalnız code scanning'i okur (`security-events: read`). Dependabot ve secret scanning için **isteğe bağlı** `SECURITY_ALERTS_TOKEN` secret'ı gerekir: ince ayarlı PAT, yalnız bu repo, **salt okunur** `Dependabot alerts`, `Secret scanning alerts`, `Code scanning alerts`, süresi sınırlı. Tanımsızsa ilgili alert türü "okunamadı" bilgisi olarak atlanır. Terminalde `gh secret set SECURITY_ALERTS_TOKEN` (değeri komut istemine gir; sohbete yapıştırma). Mevcut `npm audit` ve statik tarama aynen sürer; alert'ler düzelince issue kendiliğinden kapanır.

## Önceliklendirme (06.12.2026)
`health-monitor.yml` ölçümden sonra `scripts/triage.mjs` çalıştırır: sağlık bulguları ve statik denetim temel çizgisi tek sıralı, skorlu listeye girer; önceki koşuya göre yeni/kalıcı/kötüleşti/giderildi işaretlenir. Çıktı Actions özetinde ve `health-report` artifact'ındadır; issue gövdesi değişmez. Skor kuralları ve gizlilik: [[qa-automation]].

## Önce kendisi düzelt, olmazsa bildir (16.12.2026)
`health-monitor.yml` artık `main`'de `package.json`/`package-lock.json` değişince de koşar (giderilen bulgunun issue'su 6 saat beklemeden kapanır) ve bağımlılık açığı bulursa, yama PR'ı ya da "elle müdahale gerekli" issue'su yoksa `dep-advisory.yml`'i tetikler ([[updates]]). Çözemezse o akış kendi issue'sunu açar (yinelenen tetikleme yok). Böylece açık → yama PR'ı → birleşme → izleme yeşil → issue kapanır zinciri insansız işler; yalnız çözülemeyen durum (yama yok, doğrudan bağımlılık, doğrulama düştü) kurucuya iner.

## Bellek göstergesi (PF2, 01.01.2027)
Ayarlar > Hakkında'da `MemoryPanel`: ana süreç `app:memory` (yalnız ana pencere) `app.getAppMetrics()` çıktısını `memory-metrics.cjs` ile süreç türüne (Browser, Tab, GPU…) göre toplar; yalnız tür, adet ve MB döner (süreç kimliği/yol/içerik yok), 5 sn'de bir yenilenir, toplam 1.500 MB üstünde uyarı. Cihazdan çıkmaz, kişisel veri yok. Eklenti/dil sunucusu bazında ayrım yok (ayrı süreç olanlar `Utility`/`Other` altında görünür). Test: `memory-metrics.test.cjs`.

## Disk kullanımı (PF5, 01.01.2027)
Ayarlar > Hakkında: uygulama veri klasörü altında SABİT bir alt klasör listesinin (yerel geçmiş, eklentiler, başlangıç/tarayıcı/kod/grafik önbellekleri) boyutu. `app:diskUsage` yalnız ana pencereden; yanıt etiket + bayt + dosya sayısı, yol ve dosya adı yok; sembolik bağ izlenmez; en çok 20000 dosya/8 derinlik (aşılırsa `+`). **Salt okunur, silme yok**; temizlik için mevcut "Yerel verilerim" bölümü anılır. Ajan çalışma ağaçları çalışma alanında durduğu için kapsam dışı (AJ9 paneli var). Test: `disk-usage.test.cjs`.

## Ortam kontrolü (PR7, 02.01.2027)
Ayarlar > Hakkında: PATH'teki Node, Git ve Python sürümleri + kopyalanabilir tanı metni. `app:envCheck` yalnız ana pencereden; SABİT komutlar (`node|git|python(3) --version`), kabuk yok, 4 sn süre ve 16 KB çıktı sınırı, çalışma dizini uygulama veri klasörü (proje klasörü değil; PATH'e düşen yerel dosya çalışmasın). Yanıt yalnız sürüm metni, yol/kullanıcı adı yok. Kapsam dışı: eksik aracı kurma, PATH ayrıntısı. Test: `env-check.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[docs/brain/AUDIT|AUDIT]] · [[docs/brain/actions/audit|audit]] · [[ci-cd]] · [[security-kvkk]]
- **Yazar:** [[DECISIONS]] · [[AGENT]]
- **Denetleyen testler:** `env-check.test.cjs`, `disk-usage.test.cjs`, `memory-metrics.test.cjs`, `crashlog.test.cjs`, `close-flow.test.cjs`
- **İzlediği kod:** `electron/app/env-check.cjs`, `src/components/EnvPanel.tsx`, `src/services/envReport.ts`, `electron/app/disk-usage.cjs`, `src/components/DiskPanel.tsx`, `electron/app/memory-metrics.cjs`, `src/components/MemoryPanel.tsx`, `electron/app/shell-ipc.cjs`, `electron/app/close-flow.cjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[qa-automation]] (test ×1)
- **Açık işler:** [[20261231-181241-proje-g3b-857d|31.12.2026 · proje-g3b]]: G3 kalan kayıtlar (modül modül, mainWindow/workspaceRoot kapanışlarına bağlı).
- **Son devir notları:** [[20270102-054626-pr7-ortam-f832|02.01.2027 · pr7-ortam]] · [[20270101-194515-pf5-disk-ac24|01.01.2027 · pf5-disk]] · [[20270101-100014-pf2-bellek-5eb2|01.01.2027 · pf2-bellek]]
- **İlgili kararlar (tahmini):** [[DECISIONS#30.12.2026 — ci İş akışı iyileştirme B2/B3 yapılmadı, D1 yalnız izleme|30.12.2026 — [ci  İş akışı iyileştirme: B2/B3 yapılmadı…]] · [[DECISIONS#30.12.2026 — güvenlik harden-runner (izleme kipi) ve Trivy imaj taraması eklendi|30.12.2026 — [güvenlik  harden-runner (izleme kipi) ve …]] · [[karar-2026-12#23.12.2026 — test Eklenti dosya izleme, sağlık ölçümü ve işlem yalıtımı; gerçek OpenSSH e2e (yeni bağımlılık yok, veri cihazdan çıkmaz)|23.12.2026 — [test  Eklenti dosya izleme, sağlık ölçümü…]] · [[karar-2026-12#02.12.2026 — git İzleme GitHub alert'lerini de okur|02.12.2026 — [git  İzleme GitHub alert'lerini de okur]] · [[karar-2026-11#27.11.2026 (izleme kapsamı ayrıntılı değil, kimliksiz)|27.11.2026 (izleme kapsamı: ayrıntılı değil, kimliksiz)]]
- **Son sürümler (tahmini):** [[v1.44.14]] · [[v1.34.0]] · [[v1.18.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
