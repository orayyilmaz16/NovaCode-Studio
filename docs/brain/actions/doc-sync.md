---
action: doc-sync
purpose: Her istem ve değişiklikte proje beyninin otomatik güncel tutulması (hatırlatma, denetim, değişiklik günlüğü)
komsu-gerekce: "Belge otomasyonunun kendisi: izlediği betikler ve testler yalnız bu aksiyona aittir."
reads: [CLAUDE, AGENT, BRAIN, brain-maintenance]
writes: [DECISIONS, AGENT, LOG, PROJECT]
watches: [scripts/doc-sync.mjs, scripts/draft-notes.mjs, scripts/error-loop.mjs, .claude/settings.json, scripts/setup-signing.mjs]
enforcedBy: [scripts/tests/docsync.test.cjs, scripts/tests/open-items.test.cjs, scripts/tests/error-loop.test.cjs, scripts/tests/setup-signing.test.cjs]
triggers: ["belgele", "dökümante", "beyne kaydet", "md güncelle", "otomasyon", "kural"]
type: aksiyon
---
# Aksiyon: Belge otomasyonu

**Kural:** kod, ayar veya davranış değişen her turda, tur bitmeden beyin güncellenir. Elle hatırlamaya bırakılmaz; üç hook yapar.

## Nasıl çalışır (`scripts/doc-sync.mjs`, hook'lar `.claude/settings.json`)
| Ne zaman | Komut | Ne yapar |
|---|---|---|
| Her kullanıcı istemi (`UserPromptSubmit`) | `doc-sync.mjs prompt` | Claude'un bağlamına belgeleme kuralını ekler. İstem metni **okunmaz/saklanmaz**. |
| Her tur sonu (`Stop`) | `doc-sync.mjs stop` | 1) Commit edilmemiş değişiklikleri sınıflar. 2) Kod var, belge eksikse turu **bir kez** engeller (`decision: block`), eksikleri söyler. 3) Değilse [[LOG]]'a kayıt yazar. 4) Belge tamamsa `scripts/release.mjs prepare` ile **sürümü hazırlar** ([[versioning]]). 5) `scripts/auto-commit.mjs`'i çalıştırır (brain + commit + PR). |
| Tur sonu kapısı (`Stop`, kasa) | `brainGate` | Belge tamamsa `brain` üretir ve `brain --check` çalıştırır; hata varsa tur **bir kez** durdurulur (`reason`'da ilk 5 hata), ikinci seferde (`stop_hook_active`) durdurmaz ve commit gider, CI yakalar. Commit'i engellemez (işi yarım bırakmaz). `NOVA_BRAINGATE=off` kapatır; `scripts/brain.mjs` olmayan depoda atlanır |
| Elle | `node scripts/doc-sync.mjs check` | Yalnız denetim: eksik varsa çıkış kodu 1. |

## Ne "eksik" sayılır
- **Kod** = `src/`, `server/`, `electron-*.cjs`, `electron/`, `scripts/`, `.github/`.
- Kod değiştiyse en az biri güncellenmeli: `docs/brain/actions/*`, `DECISIONS.md`, `PROJECT.md`, `BRAIN.md`, `AGENT.md`, `CLAUDE.md`. Öneri, değişen dosyanın alanından türetilir (ör. `style.css` → [[motion]]).
- Kullanıcıya görünen kod (`src/`, `electron-*`, `server/`; test dosyaları hariç) için ayrıca `CHANGELOG.md` → `Unreleased` → `### tr` + `### en`.
- Yeni arayüz metni → 8 dil ([[i18n]]); yeni ayar → [[settings]] adımları.
- `STATE.md` ve `LOG.md` otomatiktir, sayılmaz ve elle yazılmaz.

## Devir notu parçaları (`durum.d/`, 11.12.2026)
`AGENT.md` Durum notu artık dosya başınadır: `npm run durum:add -- --slug <ad> --text "..." [--area <aksiyon,...>]` (ya da `npm run taslak` → doldur → `npm run taslak:onayla`, bkz. [[obsidian]]) → `durum.d/<zaman>-<ad>-<4hane>.md`. En yeni 10 not `AGENT.md` içindeki `<!-- durum:start/end -->` bloğuna `top-docs.mjs` ile basılır (Stop hook, `docs:sync`, `sync:main` çalıştırır; `docs:check` güncel mi denetler). Doc-sync parçayı AGENT.md notu sayar. Bloğun altındaki eski elle notlar zamanla budanır; blok elle düzenlenmez.
**Budama (14.12.2026):** `durum:add` 30 notun üstündeki en eskileri siler, ama **açık maddeli (`Açık: …`) notlar korunur** (tavan 60, `DURUM_HARD_MAX`); `Açık: yok/—` çözülmüş sayılır. Açık iş silinip kaybolmasın diye (`eski-00` böyle silinmişti). Test: `changelog-fragments.test.cjs`.

## Güvenlik ve döngü koruması
- Engelleme **tek sefer**: Claude ikinci kez bitirirse (`stop_hook_active`) engellenmez, eksik [[LOG]]'a `⚠ eksik belge` olarak yazılır. Döngü olmaz ([[AGENT]] §8).
- Engellenen turda auto-commit çalışmaz; yarım belgeli commit çıkmaz, belgeler bitince sonraki Stop'ta gider.
- Günlükte istem metni yok (gizli bilgi/KVKK); yalnız dosya yolu, alan ve belge durumu. Gizli dosya adları (`.env`, anahtar) listelenmez.
- Geçici kapatma: `NOVA_DOCSYNC=off` (yalnız auto-commit çalışır).

## Elle yapılacaklar (otomasyon yapmaz)
Neden/karar yazısı ([[DECISIONS]]), kullanıcı notunun metni ([[CHANGELOG]]), 8 dil çevirisi, [[AGENT]] **Durum**. Otomasyon yalnız unutulmayı yakalar, içeriği üretmez.

## Doğrulama
`node scripts/doc-sync.mjs check`, `npm run brain:check`. Kurallar değişirse bu dosya ve [[brain-maintenance]] birlikte güncellenir.

## Üst belgeler: README.md, SECURITY.md otonom; LICENSE onaylı (03.12.2026)
**Kural:** her istemde değişiklik `README.md` veya `SECURITY.md` içeriğini etkiliyorsa tur bitmeden güncellenir; etkilemiyorsa dokunulmaz. `LICENSE` yalnız kurucu onayıyla değişir.
- **Otomasyon (`scripts/top-docs.mjs`):** README'de `latest` (sürüm + `release-notes/vX.Y.Z.md` bağlantısı; dosya yoksa `releases/latest`, etiket adresi kullanılmaz) ve `actions` (`docs/brain/actions/*` listesi, `purpose` alanından), SECURITY'de `supported` ve `supported-en` (sürüm) bloklarını üretir; satır sonunu (CRLF/LF) korur, işaret yoksa dokunmaz. `doc-sync.mjs stop` her tur sonunda, `release.mjs prepare` her sürüm hazırlığında çalıştırır. Kipler: `sync` (`npm run docs:sync`), `check` (yazmaz, bayatsa 1), `lint` (`npm run docs:check`). Betik LICENSE'a hiç yazmaz.
- **Tutarlılık denetimi (`lint`, `brain:check` içinde, CI'da çalışır):** bloklar güncel mi; CLAUDE.md ve AGENT.md sürüm blokları `package.json` ile aynı mı; README/SECURITY yerel bağlantıları ve `npm run X` komutları gerçek mi; README dil listesi 8 dil mi; SECURITY ve README aynı depoyu mu gösteriyor; LICENSE metni `package.json` lisansıyla uyumlu mu. LICENSE değişmişse hata değil **uyarı** verir.
- **Test:** `scripts/tests/topdocs.test.cjs` (geçici git depolarında gerçek betik; `npm test` içinde).
- **İçerik güncellemesi (ajan):** özellik, komut, kurulum, gereksinim, güvenlik modeli, veri akışı/3. parti aktarım veya destek politikası değiştiyse ajan README/SECURITY metnini kendisi günceller. `UserPromptSubmit` hatırlatması bunu her istemde söyler.
- **LICENSE:** ajan değiştirmez, öneriyi kurucuya sorar. Çalışma ağacında değişmişse `auto-commit.mjs` onu commit dışı tutar ve "Onay bekliyor" yazar; kurucu elle commit eder.
- Karar gerektiren değişiklik [[DECISIONS]]'a tarihli not olur; [[LOG]] otomatik işler. Kullanıcı hafızasına yazılmaz, kural yalnız beyindedir.
- **README kapısı (`doc-sync.mjs`):** bu turda `CHANGELOG.md`'ye `[feat]`, `[breaking]` veya `[security]` maddesi eklendiyse ve `README.md` değişmediyse Stop hook turu bir kez engeller ("README.md → …"). `[fix]`, `[improve]`, `[docs]` tetiklemez (gürültü yok). README gerçekten etkilenmiyorsa ikinci bitişte geçilir. Test: `scripts/tests/docsync.test.cjs`.
- **Sürüm hazırlığında hata sessiz geçmez:** `release.mjs prepare` sonunda `top-docs.mjs`'i betiğin kendi konumundan çalıştırır; başarısız olursa `prepare` hata verir (bayat README'li sürüm PR'ı açılmaz). Test: `release.test.cjs`.

## Wiki ve AGENT.md kapıları (06.12.2026)
- **AGENT.md Durum:** `src/`, `server/`, `electron-*`, `scripts/` veya `.github/` altında kod değiştiyse ve `AGENT.md` değişmediyse Stop hook tek sefer engeller ("Durum devir notu yaz").
- **Wiki:** bu turda `CHANGELOG.md`'ye `[feat]`, `[breaking]` ya da `[security]` maddesi eklendiyse ve `docs/wiki/` altında hiçbir dosya değişmediyse tek sefer engeller. `[fix]`/`[improve]`/`[docs]` tetiklemez; wiki etkilenmiyorsa dokunma, ikinci bitirişte geçilir.
- `docs/wiki/*.md` değişiklikleri belge sayılır (günlükte "Belge" listesinde görünür).
- Yayın hook'ta değil bulutta: `.github/workflows/wiki-sync.yml` ([[wiki]]).

## Açık iş doğrulayıcı (16.12.2026)
Devir notlarındaki `Açık: …` maddeleri elle "yok"a çevriliyordu; bu yüzden eskiyen/bitmiş maddeler listede kalıyordu (bir turda 4 bayat madde kapatıldı). `scripts/open-items.mjs` (`npm run durum:dogrula`): nota gömülü koşulları (`<!-- doğrula: dosya:<yol>; içerir:<yol>=<metin>; yok:<yol> -->`, `npm run durum:add -- --dogrula "…"` ekler) değerlendirir. Tümü sağlanırsa madde **kapanabilir**; `-- --kapat` notta `Açık: yok (otomatik doğrulandı GG.AA.YYYY)` yazar (yorumlar korunur). Koşulsuz madde 14 günden eskiyse **bayat** sayılır. Yalnız depo içi göreli yollar okunur (`..`/mutlak reddedilir), ağ ve komut yok. Kasa bekçisi haftalık raporunda "Kapanabilir" ve "Bayat" açık işleri listeler (bekçi dosya değiştirmez; kapatmayı `--kapat` yapar). Test: `open-items.test.cjs`.

## Üretilen dosya listesi (22.12.2026)
`docs/brain/PANO.md` üretilen dosya sayılır (`isGenerated`, `vault-hook` GENERATED): elle yazma uyarısı verir, belge eksikliği sayılmaz.

## PR şablonu
[[.github/pull_request_template|PR şablonu]] doğrulama bölümünde yalnız `CHANGELOG` tr/en maddesini sorar; beyin notu, karar ve devir notu belgeleri ise Stop hook'un (tur başına bir kez engelleme) işidir.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[AGENT]] · [[BRAIN]] · [[brain-maintenance]]
- **Yazar:** [[DECISIONS]] · [[AGENT]] · [[LOG]] · [[PROJECT]]
- **Denetleyen testler:** `docsync.test.cjs`, `open-items.test.cjs`, `error-loop.test.cjs`, `setup-signing.test.cjs`
- **İzlediği kod:** `scripts/doc-sync.mjs`, `scripts/draft-notes.mjs`, `scripts/error-loop.mjs`, `.claude/settings.json`, `scripts/setup-signing.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Son devir notları:** [[20261230-083326-e7-imza-hazir-854f|30.12.2026 · e7-imza-hazir]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#16.12.2026 — Semgrep zorunlu kontrol; LLM yerine kural tabanlı PR özeti|16.12.2026 — Semgrep zorunlu kontrol; LLM yerine kural …]] · [[karar-2026-12#16.12.2026 — App/Landing memo, SEC-SRV-PATH kuralı, IPC girdi raporu, kararsız test geçmişi|16.12.2026 — App/Landing memo, SEC-SRV-PATH kuralı, IPC…]] · [[karar-2026-12#13.12.2026 — Kasa senkron (sync main), koddaki belge yolu denetimi, wiki kayması, açık işler, kural→test bağı, taslak|13.12.2026 — Kasa: senkron (sync:main), koddaki belge y…]] · [[karar-2026-12#03.12.2026 — Üst belgeler tutarlılık denetimiyle bağlandı|03.12.2026 — Üst belgeler tutarlılık denetimiyle bağlan…]] · [[karar-2026-11#17.11.2026 (Sürümleme otomasyonu ve main koruması)|17.11.2026 (Sürümleme otomasyonu ve main koruması)]]
- **Son sürümler (tahmini):** [[v1.44.2]] · [[v1.27.3]] · [[v1.27.1]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Agent davranışı: sahiplik, test önerisi, istem eşleştirme (21.12.2026)
- **Sahiplik `watches`'tan:** Stop hook kodun sahibini aksiyon notlarının `watches` alanından bulur (regex tahmini yalnız izlenmeyen dosya için yedek). Dokunulan bir dosyanın sahibi aksiyon notu güncellenmediyse tur bir kez durdurulur ve o not adıyla söylenir; başka alanın notunu güncellemek yetmez.
- **Test önerisi:** durdurma iletisine dokunulan alanların `enforcedBy` testleri eklenir (`check` çıktısında `onerilenTestler`); hook testleri kendisi koşmaz.
- **İzlenmeyen dosya:** `src/` ya da `electron/` altında hiçbir aksiyonda olmayan dosya `izlenmeyen` olarak bildirilir.
- **İstem → olası aksiyon (UserPromptSubmit):** aksiyonların `triggers` sözcükleri istemde geçiyorsa en çok 2 aksiyon notu bağlama eklenir ("önce oku, repoyu tarama"). Eşleştirme yalnız bellekte yapılır; istem metni hiçbir yere yazılmaz (KVKK). Test: `docsync.test.cjs`.
- **Açık iş tekilleştirme:** haritadaki "Açık işler" aynı cümleyi (`;` ile ayrılmış) yalnız en yeni notta gösterir; bitmiş maddeler eski notlarda şişmez.
- **Yapılmadı:** "aynı hata iki kez tekrarlandı" sayacı; hook'lar durumsuz çalıştığı için kalıcı sayaç ister, kuralı agent talimatında kaldı.

## Hata döngüsü bekçisi ve sahip kontrolü (21.12.2026)
- **`scripts/error-loop.mjs`** (PostToolUse, Bash): aynı komut aynı hatayla (sayı/yol/zaman atılarak kararlı imza) 20 dk içinde ikinci kez başarısız olursa bağlama "nedeni bul / raporla", üçüncüde "DUR" notu eklenir. Hiçbir şeyi engellemez. **KVKK:** komut ve hata metni diske yazılmaz; `.nova-cache/error-loop.json` yalnız kısa karma ve sayaç tutar (gitignore'da, 24 saatte süzülür). Kapatma: `NOVA_ERRORLOOP=off`. Test: `error-loop.test.cjs`.
- **`npm run watch:owner`** (`scripts/watch-owner-check.mjs`): import grafiğine bakıp dosyası başka aksiyonun dosyalarıyla belirgin daha çok bağlı olan `src/` dosyaları için taşıma önerir (bilgi raporu; `ui-design`/`i18n` hedef olmaz). İlk koşuda 3 dosya taşındı (`PtyView`→terminal, `palettes`→settings, `formatter`→text-buffer).
- **`npm run not:dogrula -- <not.md>`**: içeriği gerçekten okuyup doğruladıktan sonra nota `<!-- doğrulandı: GG.AA.YYYY -->` yazar; bekçinin bayatlık sayacı git tarihi ile bu tarihin yenisinden başlar (aksiyon/ayrıntı/wiki).
