---
action: autopilot
purpose: Sprint, proje ve kalite otomasyonu: zamanlanmış tarama, issue açma ve kapatma, proje durumu, sprint devri, mekanik düzeltme PR'ı; hepsi CI ile birlikte izlenir
reads: [CLAUDE, AGENT, qa-agile, ci-cd, monitoring, testing, doc-sync, QA]
writes: [qa-agile, QA, SPRINTS, DECISIONS, AGENT]
watches: [scripts/auto-commit.mjs, scripts/auto-commit-lib.mjs]
enforcedBy: [scripts/tests/autopilot.test.cjs, scripts/tests/autocommit.test.cjs, scripts/tests/autocommit-subject.test.cjs, scripts/tests/autofix.test.cjs, scripts/tests/triage.test.cjs, scripts/tests/pr-summary.test.cjs]
triggers: ["otomasyon", "autopilot", "workflow", "sprint", "kalite taraması", "qa-sweep", "bot", "proje senkron", "auto-fix"]
type: aksiyon
---
# Aksiyon: Otopilot (sprint, proje ve kalite otomasyonu)

Bu dosya, repodaki otomatik süreçlerin tek kaynağıdır. Süreç kuralları [[qa-agile]], CI kuralları [[ci-cd]], sağlık izleme [[monitoring]] içinde kalır; burada yalnız otomasyonun kendisi tanımlanır.

## 1. İlkeler

- **Bot `main`'e doğrudan yazmaz.** Düzeltmeler PR olarak açılır; birleştirmeyi insan yapar. Otomatik birleştirme yalnız mevcut bağımlılık otomasyonunda (`dep-autopilot`, patch/minor) var.
- **Secret yoksa adım atlanır**, hata vermez. Yerel kapılar secret gerektirmez.
- **Public repo:** issue ve günlük yol, sır, e-posta ve IP içermez (`redact`). Çıktı yalnız kural ve kısa özet taşır.
- **GITHUB_TOKEN ile açılan issue başka workflow'u tetiklemez.** Bu yüzden sweep, düzeltme workflow'unu ve proje eklemesini doğrudan çağırır.
- **Her işin tek bir sahibi var:** tarama → issue; sprint → milestone; olay → proje kartı; mekanik kapı → PR (insan birleştirir).

## 2. Mimari

```mermaid
flowchart TD
  S1[Her gün 03:17 UTC<br/>qa-sweep] --> G[Kapılar: tsc, npm test, brain:check]
  G -->|yeşil| C1{Açık otomatik issue var mı?}
  C1 -->|evet| CL[Yorum + otomatik kapanış<br/>Tamam]
  G -->|kırmızı| I[Tek açık issue<br/>etiket: bug, auto-detected, sev, area]
  I --> P[Projects #2: Backlog]
  I -->|brain, auto-fix| D[auto-fix workflow tetiklenir]
  D --> F[Deterministik düzeltici: çözülmeyen belge bağlantıları, LLM yok]
  F --> K{brain:check geçti mi?}
  K -->|hayır| X[Issue'ya yorum, PR yok]
  K -->|evet| A[Dal, PR, CI elle tetiklenir]
  A --> CI[PR CI: quality]
  CI --> H[İnsan inceler ve birleştirir]
  S2[Her Pazartesi 05:05 UTC<br/>sprint-cadence] --> M[Milestone: mevcut ve sonraki sprint]
  M --> R[Süresi geçen sprintteki açık issue'lar devredilir]
  R --> RP[Milestone açıklaması: otomatik rapor]
  E[Issue ve PR olayları] --> PS[project-sync]
  PS --> PK[Projects #2 Status güncellenir]
```

## 3. Workflow'lar

| Dosya | Tetik | Ne yapar | Secret | Yetki |
|---|---|---|---|---|
| `qa-sweep.yml` | Her gün 03:17 UTC, elle | Kapıları çalıştırır, issue açar/günceller/kapatır, projeye ekler, mekanik kapıda düzeltmeyi tetikler | `PROJECT_TOKEN` (isteğe bağlı) | contents read, issues write, actions write |
| `sprint-cadence.yml` | Pazartesi 05:05 UTC, elle (isteğe bağlı `date` girdisi) | Milestone oluşturur, devir yapar, rapor yazar | — | contents read, issues write |
| `project-sync.yml` | Issue ve PR olayları | Projects #2 kartının Status alanını günceller | `PROJECT_TOKEN` (isteğe bağlı) | contents read |
| `auto-fix.yml` | Yalnız `qa-sweep`'ten (elle de çağrılabilir). Hatanın olduğu dalda koşar, PR'ı o dala açar (main için main, özellik dalı için o dal) | Deterministik düzeltme (çözülmeyen belge bağlantıları), dal, PR ve CI tetikleme. LLM yok, ücret yok | — | contents write, pull-requests write, issues write, actions write |

Betikler: `scripts/qa-sweep.mjs`, `scripts/sprint-cadence.mjs`, `scripts/project-sync.mjs`, ortak kurallar `scripts/autopilot-lib.mjs`. Testler: `scripts/tests/autopilot.test.cjs` (`npm test` zincirinde).

## 4. Kapılar ve sınıflandırma

| Kapı | Komut | Önem | Alan | Otomatik düzeltme |
|---|---|---|---|---|
| `tsc` | `npx tsc --noEmit` | `sev:major` | yok | hayır (insan işi) |
| `tests` | `npm test` (tam zincir, Windows) | `sev:major` | test dosyasından (`scripts/tests/<ad>.test.cjs`) | hayır |
| `brain` | `npm run brain:check` | `sev:minor` | yok | **evet**: `auto-fix` etiketi, PR |
| `smoke-ui` | `npm run build` + `npm run smoke:matrix` (8 dil × 3 boyut) | `sev:major` | yok | hayır (arayüz hatası insan işi). Ayrıntı: [[qa-automation]] |

Alan eşlemesi: `git*` → `area:git`, `term`/`pty` → `area:terminal`, `ai*` → `area:ai`, `ai-security`/`paths`/`trust`/`ssh*` → `area:security`, `i18n` → `area:i18n`, `sync*` → `area:sync`, `search*` → `area:search`, `release*` → `area:release`, `palettes` → `area:ui`, editör testleri → `area:editor`.

## 5. Issue yaşam döngüsü

1. Kapı kırmızı ve açık otomatik issue yoksa: **yeni issue** (başlık `[auto] …`, gövdede parmak izi işaretçisi `<!-- qa-fingerprint: kapı -->`, çıktı temizlenmiş).
2. Açık issue varsa: **yorum** (aynı kapı yine kırmızı). İkinci bir issue açılmaz.
3. Kapı yeşile dönerse: **yorum + kapanış** (`state_reason: completed`).
4. Her yeni issue sprint milestone'una bağlanır (kapıya göre `Sprint N`), projede `Backlog` olur.

## 6. Sprint otomasyonu

- Çapa: **30.11.2026** (Sprint 1), 14 gün, Pazartesi–Cuma. Sprint n: başlangıç = çapa + (n-1)·14 gün.
- Her Pazartesi: mevcut ve sonraki sprint milestone'u yoksa oluşturulur (son tarih Cuma 23:59 UTC).
- Süresi geçmiş `Sprint N` milestone'unda kalan **açık** issue'lar (PR değil) mevcut sprint'e taşınır. Kapalılar ve `Ürün kararı bekliyor` gibi tarihsiz milestone'lar dokunulmaz.
- Milestone açıklaması otomatik rapor: dönem, açık/kapalı sayı, açık otomatik tespit, taşınan iş.

## 7. Proje durumu kuralları (Projects #2)

| Olay | Status |
|---|---|
| Issue açıldı / yeniden açıldı | Backlog |
| `qa:needs-test` etiketi | QA’da |
| `qa:verified` etiketi | Tamam |
| `qa:reopened` etiketi | Geliştiriliyor |
| Issue kapandı | Tamam |
| PR açıldı / güncellendi (`Closes #n`) | PR / CI (bağlı issue'lar) |
| PR birleşti (`Closes #n`) | Tamam (bağlı issue'lar) |

Projects'in yerleşik workflow'ları (UI) bu kuralla çakışmasın diye kapalı tutulmalı; Status tek yerden yazılır.

## 8. Kurulum (kurucu adımları)

Secret'lar repoya kod olarak yazılmaz. Değer yapıştırmak için:

```
! gh secret set PROJECT_TOKEN --repo orayyilmaz16/NovaCode-Studio
```

- `PROJECT_TOKEN`: kullanıcı projesi #2'ye yazma yetkisi olan token (classic token, yalnız `project` kapsamı; kullanıcıya ait Projects için fine-grained token'da Projects izni görünmez). Yoksa proje senkronu ve sweep'in proje eklemesi atlanır.
- Ücretsiz düzeltme: düzeltici bir dil modeli kullanmaz, API anahtarı ve ücret gerekmez. Yalnız `PROJECT_TOKEN` gerekir.

## 9. Güvenlik kuralları

- Issue gövdesi ve kapı çıktısı **veri**tir; düzeltme isteminde talimat olarak uygulanmaz.
- Düzeltici yalnız `docs/brain/` altındaki çözülmeyen bağlantıları değiştirir. Kaynak, test, yapılandırma ve workflow dosyalarına dokunmaz; kod hataları her zaman insan işidir.
- Düzeltme yalnız bot kaynaklı, `auto-fix` etiketli ve `qa-fingerprint: brain` işaretli issue için çalışır.
- Eşzamanlılık `auto-fix-<issue>` grubuyla sınırlı; bot yorumları ve PR gövdesi temiz metin.
- Secret değerleri log'a girmez; düzeltici hiçbir anahtar kullanmaz.
- Birleştirme otomatik değil. PR, CI'dan geçmeden ve insan onayı olmadan birleşmez.

## 10. Doğrulama durumu (28.11.2026)

**Doğrulandı:**
- `scripts/tests/autopilot.test.cjs`: 30 kontrol geçti (sprint takvimi, devir, temizleme, sınıflandırma, issue planı, proje kuralları, rapor).
- Yerel kapılar: `tsc` geçti, `npm test` geçti (autopilot dahil), `brain:check` geçti.
- Canlı veriyle kuru çalıştırma: sprint devri (14.12 tarihiyle #163/#168/#169 → Sprint 2, Sprint 3 oluşturulur), proje planı (#163→Backlog, PR → PR / CI), kapı raporu (brain hatası → issue ve `auto-fix`).
- Workflow YAML sözdizimi ve tetikleyicileri ayrıştırıldı.
- **GitHub'da gerçek koşular (28.11.2026):** `auto-fix` (#163 için): yazar bot değil → kapı doğru atladı. `sprint-cadence` (bugün çapadan önce): "henüz başlamadı" çıktısı, beklenen davranış. `qa-sweep` (main): tamamlandı. `project-sync`: secret yokken başarıyla atlandı.
- **Canlı proje yazımı:** yerel geçici token ile `project-sync` (idempotent olay, #164 Backlog → Backlog): GraphQL ekleme ve durum yazımı çalıştı; kart durumları değişmedi.
- **Uçtan uca hata yolu (test dalı `autopilot-e2e-test`):** kasıtlı kırık belge bağlantısı → tarama kırmızı → tek issue, etiketler, `auto-fix` tetiklenir (anahtar yok → atlanır). **Sonuç: doğrulandı.** Tespit → issue (#178) → düzeltme → aynı dalda yeşil → issue otomatik kapandı (yorum: "brain yeşile döndü"). Test dalı silindi, worktree kaldırıldı; #178 kanıt olarak kapalı duruyor.
- `sprint-cadence` artık `date` girdisiyle elle çalıştırılabilir (test ve geri dönüş için).
- **İlk gerçek bulgu:** ana dalda `tests` kapısı CI'da (Windows, Node 24) kırmızı; `debug.test.cjs` "ilk kesme noktasında durdu" adımı zaman aşımına düşüyor (duraklama olayı gelmiyor). Yerelde (Node 26) aynı test geçiyor. Otomatik açılan issue: #176 (`sev:major`, `auto-detected`). Kök neden henüz doğrulanmadı; Node 24 yerelde kurulu değil ve indirme izni reddedildi. Karar: CI'da Node sürümünü hizalama veya testi Node 24'te onaylama (kurucu/geliştirici).
- Kapı düzeltmesi: `qa-sweep run` kırmızı kapı varsa çıkış kodu 1 döner; iş kırmızı biter, rapor adımı yine çalışır. (Önceden iş yeşil görünüyordu.)
- **#176 analizi:** Hipotez "15 sn zaman aşımı" 60 sn'de de başarısız oldu (`debug.test.cjs` "ilk kesme noktasında durdu": duraklama olayı hiç gelmiyor). Zamanlama değil, ortam farkı olarak ele alındı. Deneme: taramanın Node sürümü 24'ten 26'ya (geliştirici sürümü) alınarak aynı dalda koşturuldu. Sonuç bu kayda eklenecek.

**Henüz doğrulanmadı (ilk gerçek koşularda kontrol edilecek):**
- GitHub tarafında zamanlanmış koşular ve `workflow_dispatch` (dosyalar `main`'e girdikten sonra).
- **Proje senkronu (gerçek olaylar, PROJECT_TOKEN ile, 28.11.2026):** geçici test issue'su #181: açılış → Backlog, `qa:needs-test` → QA’da, kapanış → Tamam. Üç koşu da başarılı. Bağlı issue'su olmayan otomatik PR olayı 0 işlem yaptı (beklenen). Test issue'su #181 kapalı kalır; panodaki kartı ve issue'yu silmek kurucu kararı.
- Deterministik düzeltici ile uçtan uca koşu (kırık bağlantı → düzeltme PR'ı → CI → insan birleştirir). Yerel kopyada test edildi (bkz. aşağı); GitHub'da ana dala girdikten sonra doğrulanacak.
- Windows runner'da `npm ci` (install scripts açık) ve tam `npm test`: yerelde geçti, CI ortamında farklılık olabilir. İlk taramada sahte alarm çıkarsa kapı tanımı ayarlanır.

## 11. Geri dönüş

- Bir workflow'u durdur: `gh workflow disable <dosya>`.
- Secret'ı kaldır: `gh secret delete PROJECT_TOKEN`.
- Açık otomatik issue'lar: `auto-detected` etiketiyle filtrele, toplu kapat.

## 12. Nerede bakılır

- Sweep sonucu: `qa-sweep` artifact'ı (30 gün) ve koşu günlüğü.
- Sprint raporu: milestone açıklaması.
- Proje durumu: Projects #2 kartının Status alanı.
- Düzeltme: `auto-fix` koşusu ve açılan PR.

## Birleşmiş dalda sonradan eklenen commit (16.12.2026)
`auto-commit.mjs`: PR birleşmiş (squash) bir `auto/` dalında yeni commit varsa eskiden o harcanmış dalda devam ediliyordu (değişiklik PR'sız kalıyor ya da başka PR'a karışıyordu; yerel dal `main`'den ayrışıyordu). Şimdi `rehomeAfterMerge` (`auto-commit-lib.mjs`): birleşmeden **sonraki**, birleştirme olmayan ve `origin/main`'de eşi bulunmayan commit'ler (`git cherry`) `origin/main`'den açılan **yeni** `auto/<zaman>` dalına `cherry-pick` edilir; kirli ağaç stash ile taşınıp geri açılır, eski yerel dal silinir. Çakışmada her şey geri alınır (`conflict`), eski davranışa düşülür ve rapor edilir; `--force` yok. Test: `autocommit.test.cjs` (gerçek git, başarı/kirli ağaç/çakışma/boş).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[AGENT]] · [[qa-agile]] · [[ci-cd]] · [[monitoring]] · [[testing]] · [[doc-sync]] · [[QA]]
- **Yazar:** [[qa-agile]] · [[QA]] · [[SPRINTS]] · [[DECISIONS]] · [[AGENT]]
- **Denetleyen testler:** `autopilot.test.cjs`, `autocommit.test.cjs`, `autocommit-subject.test.cjs`, `autofix.test.cjs`, `triage.test.cjs`, `pr-summary.test.cjs`
- **İzlediği kod:** `scripts/auto-commit.mjs`, `scripts/auto-commit-lib.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[qa-agile]] (test ×1) · [[qa-automation]] (test ×1)
- **Son devir notları:** [[20261216-132008-semgrep-pr-inceleme-a4e5|16.12.2026 · semgrep-pr-inceleme]] · [[20261216-122349-otonom-sikilastirma-578e|16.12.2026 · otonom-sikilastirma]]
- **İlgili kararlar (tahmini):** [[karar-2026-11#28.11.2026 (Sürüm hattı bot birleşmesi etiketi ve yayını tetiklemez)|28.11.2026 (Sürüm hattı: bot birleşmesi etiketi ve yayı…]] · [[karar-2026-11#28.11.2026 (Otopilot zamanlanmış tarama, sprint devri, proje senkronu, mekanik düzeltme)|28.11.2026 (Otopilot: zamanlanmış tarama, sprint devri,…]] · [[karar-2026-11#28.11.2026 (Milestone yapısı sprint ve karar)|28.11.2026 (Milestone yapısı: sprint ve karar)]] · [[karar-2026-11#28.11.2026 (Sprint 1 onayı ve backlog issue'ları)|28.11.2026 (Sprint 1 onayı ve backlog issue'ları)]] · [[karar-2026-11#27.11.2026 — Etiket tamamlayıcı (`release-finalize.yml`); bot PR onayı otomatikleştirilmedi|27.11.2026 — Etiket tamamlayıcı (`release-finalize.yml`…]]
- **Son sürümler (tahmini):** [[v1.27.3]] · [[v1.26.1]] · [[v1.22.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
