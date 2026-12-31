---
action: obsidian
purpose: Projeyi Obsidian kasası olarak açmak: kurulum adımları, hazır ayarlar, bağlantı kuralları, denetim ve güvenlik sınırları
reads: [BRAIN, PROJECT, brain-maintenance, security-kvkk]
writes: [DECISIONS, STATE]
watches: [src/services/brainNotes.ts, src/components/BrainExplorer.tsx, src/i18n/uiTextBrain.ts, scripts/karar.mjs, docs/brain/IPC.canvas, scripts/vault.mjs, scripts/vault-lib.mjs, scripts/vault-hook.mjs, scripts/check-links.mjs, .github/workflows/link-check.yml, .obsidian/, scripts/obsidian-live.mjs, docs/brain/AKIS.canvas, docs/brain/SURUM.canvas, docs/brain/GUVEN.canvas, docs/brain/KOD.canvas, docs/brain/MIMARI.md, docs/brain/SOZLUK.md, docs/brain/ONBOARDING.md, scripts/watch-owner-check.mjs, scripts/not-dogrula.mjs, scripts/pre-push.mjs, .githooks/pre-push, scripts/kasa-split.mjs]
enforcedBy: [scripts/tests/kasa-yol-haritasi.test.cjs, scripts/tests/brain-notes.test.cjs, scripts/tests/brain-explorer.test.cjs, scripts/tests/doc-audit.test.cjs, scripts/tests/karar.test.cjs, scripts/tests/backlog-stats.test.cjs, scripts/tests/brain-budget.test.cjs, scripts/tests/obsidian.test.cjs, scripts/tests/vault.test.cjs, scripts/tests/draft-notes.test.cjs, scripts/tests/vault-hook.test.cjs, scripts/tests/check-links.test.cjs, scripts/tests/kasa-bekci.test.cjs, scripts/tests/watch-coverage.test.cjs, scripts/tests/canvas.test.cjs, scripts/tests/not-dogrula.test.cjs, scripts/tests/pre-push.test.cjs, scripts/tests/kasa-split.test.cjs]
triggers: ["obsidian", "kasa", "vault", "grafik görünümü", "geri bağlantı", "wikilink"]
type: aksiyon
---
# Aksiyon: Obsidian kasası

Depo kökü bir **Obsidian kasası**dır. Proje beyni ve belgeler zaten wikilink ve ön yazı (frontmatter) kullanır; ek dönüşüm gerekmez. Ayarlar `.obsidian/` içinde hazırdır.

## Kullanıcı kurulumu (bir kez)
1. https://obsidian.md adresinden Obsidian'ı kur (ücretsiz, hesap gerekmez).
2. Obsidian → **Open folder as vault** → bu deponun kök klasörünü seç (ör. `NovaCode-Studio`). Kasa adı serbest.
3. İlk açılışta "Trust author and enable plugins" sorusuna **gerek yok**: yalnız çekirdek eklentiler kullanılır; topluluk eklentisi kurma (kurarsan `.obsidian/plugins/` git'e girmez ama eklenti dışarıya veri gönderebilir).
4. Başlangıç notu: `docs/brain/BRAIN.md` (okuma sırası + aksiyon haritası). Sol şeritten **Graph view** ile bilgi haritası, sağ panelden **Backlinks** ve **Properties** (ön yazı: `reads`, `writes`, `triggers`) görülür.
5. Ayarlar → *Files and links* içinde "Excluded files" listesinin dolu olduğunu gör (`node_modules/`, `dist/`, `release/`, `.git/` …): bu yüzden Obsidian yavaşlamaz. Wiki, sunucu ve diğer her şey kasada görünür; yalnız gizli dosyalar (`.env*`, anahtar/sertifika, `secrets.*`, `github-token.bin`) regex filtreyle gizlenir. Kod ve JSON dosyaları gezgini doldurmaz (`showUnsupportedFiles` kapalı, 12.12.2026); notlardaki bağlantıları yine açılır.

## Hazır ayarlar (`.obsidian/`, git'te)
| Dosya | İçerik |
|---|---|
| `app.json` | çift köşeli parantezli bağlantı (wikilink) biçimi, en kısa yol, bağlantı güncelleme, kasa dışı klasörler (`userIgnoreFilters`), desteklenmeyen dosyalar gizli, yeni not `docs/brain/notlar/` (gelen kutusu), ekler `docs/brain/ekler/` |
| `templates.json` | Şablon klasörü `docs/brain/sablonlar/` (aksiyon, ayrıntı, karar şablonları), tarih biçimi GG.AA.YYYY |
| `core-plugins.json` | Dosya gezgini, arama, geri bağlantı, giden bağlantı, grafik, özellikler, anahat, yer imi açık; **Sync ve Publish kapalı** (veri buluta gitmez) |
| `graph.json` | Filtresiz tam görünüm ve renk grupları (`scripts/vault.mjs` yönetir, aşağıda) |
Git'e girmeyenler (`.gitignore`): `workspace*.json` (pencere düzeni), `cache`, `plugins/`, `themes/`, `hotkeys.json`, `appearance.json`, `bookmarks.json`, `.trash/`.

## Kurallar
- **Üretilen dosyalara elle yazma:** `STATE`, `LOG`, `AUDIT`, `VERSIONS`, `DOCKER` otomatik üretilir; Obsidian'da düzenlenirse sonraki turda ezilir. Elle yazılanlar: `PROJECT`, `DECISIONS`, `BACKLOG`, `actions/*`, `AGENT`, `CLAUDE`.
- **Bağlantı biçimi:** çift köşeli parantez içinde dosya adı. Aynı ada (büyük/küçük harf yok sayılarak) sahip iki dosya varsa Obsidian hangisini açacağını bilemez; bu durumda **yol nitelikli** yaz: `[[actions/audit|audit]]` (aksiyon) ve `[[brain/AUDIT|AUDIT]]` (rapor). Üreticiler (`brain.mjs`, `doc-sync.mjs`) bunu kendileri yapar.
- **Yeni not:** Obsidian yeni notu [[Gelen-kutusu|gelen kutusuna]] (`docs/brain/notlar/`) açar; olgunlaşınca taşı. Aksiyon için şablon `sablon-aksiyon` (ön yazı: `action`, `purpose`, `reads`, `writes`) ve [[BRAIN]] tablosuna satır. Taşınmamış not haritada "Diğer notlar" altında görünür.
- **Büyüyen aksiyon:** ~20 KB'ı aşan aksiyonun konu bölümleri `docs/brain/details/<ad>.md` ayrıntı notuna taşınır (ön yazı `parent: <aksiyon>`, şablon `sablon-ayrinti`); kural ve güvenlik sınırı üst aksiyonda kalır, bağlantıları üretici kurar. İlk bölme 12.12.2026: `ai-assistant` 55→19 KB, `ui-design` 40→12 KB; ikinci tur: `git-github` 25→2, `mcp` 23→4, `settings` 20→6 KB, `ai-agent-window` ayrıntısı ikiye.
- **Obsidian Git eklentisini kurma:** commit/push zaten Stop hook'u (`scripts/auto-commit.mjs`) ile otomatiktir; ikisi çakışır. Obsidian'da yaptığın `.md` değişikliği bir sonraki Claude turu sonunda otomatik commit'e girer (belge kuralları aynı).
- **Wiki** (`docs/wiki/`) kasadadır; TR/EN çift sayfa aynı adlı olduğundan bağlantılar yol nitelikli wikilink olarak yazılır.

## Bağlantı sistemi (12.12.2026, kurucu isteği)
Amaç: kasadaki **her** not tek, bağlı bir grafikte olsun ve yeni not kendiliğinden bağlansın; üretici `scripts/vault.mjs` (`npm run brain`, denetim `brain:check`). Üretilen bloklar `<!-- vault:* -->` içindedir, elle yazılmaz. **Ayrıntı (bloklar, eşleşme kuralları, açık iş/karar/sürüm bağlantıları, dış bağlantı denetimi, kod ve sürüm haritaları, test→aksiyon tablosu):** [[obsidian-baglanti-sistemi]]. Haftalık otonom bakım: [[obsidian-bekci]].

## Kasa ve beyin iyileştirme akışı (30.12.2026, 1. dilim)
- `performance` (21,8 → 13,9 KB) ve `qa-automation` (19,7 → 10,9 KB) `kasa-split.mjs` ile `details/` altına bölündü; 5 sahipsiz test ilgili aksiyonun `enforcedBy` listesine bağlandı. Kural testi: `brain-budget.test.cjs` (sahipsiz test yok, 20 KB üstü not yok).
- `.obsidian/graph.json`'daki `scale` farkı Obsidian'ın kendi otomatik kaydıdır (kayan nokta); `auto-commit` zaten yalnız görünüm farkını commit etmez (`graphViewOnly`), ek düzeltme gerekmedi.
- **2. dilim (C1, C2, C3, F3):** `STATE.md` 111 → 68 KB: "Dosya haritası" artık klasör başına özet (dosya sayısı, toplam satır, en büyük 3); dosya başına ayrıntı [[KOD-HARITASI]]'nda. Her kod değişikliğinde STATE'in satır sayısı yüzünden değişmesi de bitti. `npm run karar -- "metin"` karar günlüğünü (+ arşiv) arar; `npm run karar -- --yol <dosya>` o dosyayı anan kararları ve onu izleyen aksiyonları gösterir (`scripts/karar.mjs`, yalnız okur). BACKLOG kayıtları durum sözlüğüne bağlandı (`backlogStats`, test) ve sayı PANO'da görünür.
- **3. dilim (B3, B4, E1, E2):** `doc-audit.test.cjs` yalnız okur: notlarda anılan kod yolları ve `npm run` adları var mı (bilinçli örnek yollar testte gerekçeli listede), tuvallerde var olmayan dosya düğümü yok, zayıf bağlı (≤ 2 bağlantı) not sayısı ≤ 24 (şimdi 14; çoğu şablon ve wiki girişi). Belge gizli bilgi taraması (E2) zaten kasa bekçisinde (`doc-secrets.mjs`), tekrar yazılmadı.
- **4. dilim (D1, F1) ve zaten var olanlar:** `npm run karar -- --ekle "Başlık" "Karar: … Neden: … Sonuç: …"` günlüğün en üstüne bugünün tarihiyle kayıt ekler (`insertEntry`, CRLF korunur, `##` içeren gövde reddedilir). Kasa bekçisi raporuna "Haftanın özeti" eklendi (yeni/değişen not, yeni karar başlıkları, sağlık skoru; bilgi, issue sayısına girmez). **Yeniden yazılmadı çünkü zaten var:** B2 ters dizin = [[KOD-HARITASI]] (kod yolu → aksiyon → test), C2 konu dizini = `DECISIONS.md` `vault:topics` bloğu, C4 karar yaşlanması + bayat açık iş = bekçi bölümleri, C5 açık iş özeti = oturum başı hook'u (`vault-hook.mjs`).
- **5. dilim (D3, D4, B1):** [[ONBOARDING]]'a "İlk gün: 5 not" yolu eklendi. B1 zaten var: `graph.json` 15 renk grubu (tür ve klasör katmanları: harita, aksiyon, ayrıntı, rehber, karar, qa, notlar, sunucu/ajan, şablon, wiki, sürüm, devir, parça). **Mobil okuma (D4):** kasa telefonda yalnız salt okunur gezilmeli; Obsidian Sync/Publish kapalı kalır (not içeriği Obsidian sunucularına, yurt dışına gider; KVKK). Güvenli yol: depoyu cihaza git ile çekip Obsidian mobilde klasör olarak açmak, yazma yapmamak (otomatik commit akışı masaüstündedir).
- **Sıradaki işler (31.12.2026):** tek yerde, kimlikli ve dalga dalga: [[KASA-YOL-HARITASI]] (grafik, tuval, Base, ön yazı şeması, üretilen kataloglar, proje beyni, gezgin v2, wiki, süreç).
- **6. dilim (D2, F4, 30.12.2026):** D2 yapıldı: `Kasa.base`'e "Bu hafta değişenler (son 7 gün)" görünümü (`file.mtime > now() - "7d"`), gerçek Obsidian'da (`npm run obsidian:live`, ayrı profil) 11 görünümün hepsi satır çizdi, hata yok. F4 yapıldı: **Proje beyni not gezgini** (`BrainExplorer.tsx`, palet komutu "Proje beyni", `devDlg: 'brain'`): `docs/brain` (kök, actions, details, decisions, qa) notlarını uygulama içinde SALT OKUNUR gezer. Güvenlik: yalnız `readDirectory`/`readFile` IPC'si (çalışma klasörü doğrulaması ana süreçte), not başına 256 KB, HTML basılmaz (`Markdown` bileşeni, ön yazı ve çift köşeli parantez söz dizimi `brainNotes.ts` ile temizlenir), wikilink yalnız dizindeki notlara çözülür (yol kaçışı null), ağ/analitik/yapay zekâ yok, yazma/silme/komut yok. Gerçek Electron'da (yalıtılmış profil) denendi: pencere açıldı, bağlantıyla gezildi, nottaki `<img onerror>` metin olarak göründü. Testler: `brain-notes.test.cjs`, `brain-explorer.test.cjs`, `i18n.test.cjs` (8 dil).

## Denetim
`npm run obsidian:check` (`scripts/obsidian-check.mjs`): çözülemeyen/belirsiz bağlantı, kapanmayan ön yazı, `.obsidian/app.json` kasa dışı listesi, `.gitignore` kişisel dosya satırları, git'te izlenen kişisel dosya. `brain:check` bağlantıları yol/takma ad biçimleriyle de doğrular. Test: `scripts/tests/obsidian.test.cjs` (geçici git deposunda bozuk durumları da dener).

## KVKK ve güvenlik
Kasa tamamen yereldir; ağa gidilmez. Belgelerde kişisel veri, anahtar, token yoktur (kural: `<API_KEY>` yer tutucu). Obsidian Sync/Publish kapalıdır; açılırsa notlar Obsidian sunucularına (yurt dışı) gider, bunu açmadan önce karar günlüğüne yaz. Topluluk eklentileri kasanın tüm içeriğini okuyabilir: yalnız güvendiklerini kur. `.env`, anahtar dosyaları `.md` değildir ve kasada görünmez; yine de gizli bilgiyi `.md` dosyasına yazma.

## Ayrıntılar (22.12.2026)
Tuvaller (TEST, IPC, RAPOR), Kasa.base ve PANO, rapor merkezi, sağlık skoru, özellik şeması, grafik tohumu, canlı Obsidian denetimi ve md koruma ayrıntıları: [[details/obsidian-gorunum-ve-dogrulama|obsidian-gorunum-ve-dogrulama]]. Şablonlar, tuval gezintisi kutusu ve yeni grafik görünümleri de orada (22.12.2026).

## Güncel akış: değişiklikten kasaya (27.12.2026, v1.43 hazırlığı)
Bir iş bitince kasa şu sırayla kendiliğinden güncel kalır; elle yalnız ilk iki adım yazılır.
1. **Aksiyon notu** (`docs/brain/actions/<alan>.md`): davranış/kural; yeni kod dosyası aksiyonun `watches:` alanına girer (watch-coverage testi), notun boyutu < 19,5 KB (büyüyenin ayrıntısı `details/`). **Karar** `DECISIONS.md` en üste (tarihli), **devir notu** `npm run durum:add` (açık iş `Açık: …` ile haritaya düşer), **sürüm notu** `npm run changelog:add` (tr+en).
2. **Üretilenler** (`npm run brain`): `STATE`, `MAP`(+canvas'lar), `AUDIT`, `vault:*` blokları, "Açık işler" ve "İlgili kararlar" bağlantıları, wiki aynası. Denetim: `brain:check`, `obsidian:check`, `docs:check`, `docs:secrets`.
3. **Sürüm** (`release.mjs prepare`, günlük `auto-release.yml` ya da elle *Run workflow*): `changelog.d/` parçaları → `CHANGELOG.md` + `release-notes/vX.Y.Z.md` + [[VERSIONS]] + `MAP`'in "Sürümler" satırı + `CLAUDE.md`/`AGENT.md` sürüm blokları; PR birleşince CI etiket + GitHub Release.
4. **Haftalık bekçi** ([[obsidian-bekci]]): bayat belge, kod kayması, boyut bütçesi, wiki kayması; tek issue.

Son turun (v1.43.0 adayı) kasadaki izleri: ortak düzenlemede sohbet/yorum ([[collab-invite]]), sunucu oda sınırları (`NOVA_SYNC_MAX_DOC_BYTES`, `NOVA_SYNC_MAX_COMMENTS`; [[sync-deploy]]), Python ajan hata ayıklama + koşullu/adım/ifade ([[debugging]]), `run_command` etkilerinin kontrol noktasıyla geri alınması ve döngü bekçisi ([[agent-board]], [[ai-ajan-akis]]), G32 tutarlılık denetimi ([[editor-tools]]), büyük dosya bölmeleri ve App.tsx bölmesi ([[ui-design]], [[actions/audit|audit]]). Gerçek yerel modelle (qwen2.5-coder:7b) deneme sonuçları ilgili aksiyon notlarında. Obsidian'da bunları görmek için **Graph view**'de bu notlardan birini aç → *Local graph* derinlik 2.

## Bölme ve bağ bakımı (23.12.2026)
Aksiyon notu 14 KB'ı geçmeden tarihli bölümlerini `docs/brain/details/` altındaki ilgili ayrıntı notuna taşı (ön yazı `type: ayrinti`, `parent: <aksiyon>`); aksiyon notunda yalnız kural ve kısa özet kalır. Taşırken bir bölümün sonu bir sonraki `##` başlığı ya da `<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[PROJECT]] · [[brain-maintenance]] · [[security-kvkk]]
- **Yazar:** [[DECISIONS]] · [[STATE]]
- **Ayrıntı notları:** [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[obsidian-gecmis]] · [[obsidian-gorunum-ve-dogrulama]]
- **Denetleyen testler:** `kasa-yol-haritasi.test.cjs`, `brain-notes.test.cjs`, `brain-explorer.test.cjs`, `doc-audit.test.cjs`, `karar.test.cjs`, `backlog-stats.test.cjs`, `brain-budget.test.cjs`, `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs`, `kasa-split.test.cjs`
- **İzlediği kod:** `src/services/brainNotes.ts`, `src/components/BrainExplorer.tsx`, `src/i18n/uiTextBrain.ts`, `scripts/karar.mjs`, `docs/brain/IPC.canvas`, `scripts/vault.mjs`, `scripts/vault-lib.mjs`, `scripts/vault-hook.mjs`, `scripts/check-links.mjs`, `.github/workflows/link-check.yml`, `.obsidian/`, `scripts/obsidian-live.mjs`, `docs/brain/AKIS.canvas`, `docs/brain/SURUM.canvas`, `docs/brain/GUVEN.canvas`, `docs/brain/KOD.canvas`, `docs/brain/MIMARI.md`, `docs/brain/SOZLUK.md`, `docs/brain/ONBOARDING.md`, `scripts/watch-owner-check.mjs`, `scripts/not-dogrula.mjs`, `scripts/pre-push.mjs`, `.githooks/pre-push`, `scripts/kasa-split.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[docs/brain/actions/audit|audit]] (test ×1) · [[brain-maintenance]] (kod ×2) · [[wiki]] (test ×1) · [[ci-cd]] (kod ×1)
- **Açık işler:** [[20261231-033104-kasa-yol-haritasi-bc7c|31.12.2026 · kasa-yol-haritasi]]: yol haritasındaki maddeler sırayla. · [[20261230-193743-kasa-dilim-5-9c06|30.12.2026 · kasa-dilim-5]]: D2 Base bu hafta görünümü (Obsidian'da canlı doğrulama), F4 uygulama içi beyin gezgini (a… · [[20261230-193054-kasa-dilim-4-82fa|30.12.2026 · kasa-dilim-4]]: B1 grafik renk katmanları, D2 Base bu hafta görünümü (Obsidian'da canlı deneme), F4 uygul… · [[20261230-192151-kasa-dilim-3-1f7c|30.12.2026 · kasa-dilim-3]]: B1/B2/D1/D2, F1/C4/C5; F4 ayrı karar. · [[20261230-190541-kasa-dilim-2-9f08|30.12.2026 · kasa-dilim-2]]: B3/B4/E1/E2 denetimleri, B1/B2/D1/D2, F1/C4/C5
- **Son devir notları:** [[20261230-195806-kasa-dilim-6-e860|30.12.2026 · kasa-dilim-6]]
- **İlgili kararlar (tahmini):** [[DECISIONS#30.12.2026 — Kasa iyileştirme C4/C5/B2/C2 yeniden yazılmadı|30.12.2026 — Kasa iyileştirme: C4/C5/B2/C2 yeniden yazı…]] · [[DECISIONS#30.12.2026 — Kasa ve beyin iyileştirme akışı (kurucu onayı)|30.12.2026 — Kasa ve beyin iyileştirme akışı (kurucu on…]] · [[karar-2026-12#22.12.2026 — Kasa panosu (PANO.md) ve çok görünümlü Kasa.base|22.12.2026 — Kasa panosu (PANO.md) ve çok görünümlü Kas…]] · [[karar-2026-12#22.12.2026 — Grafik görünümü bir kerelik okunabilirlik tohumu|22.12.2026 — Grafik görünümü: bir kerelik okunabilirlik…]] · [[karar-2026-12#21.12.2026 — Formüllü Obsidian Base eklenmedi|21.12.2026 — Formüllü Obsidian Base eklenmedi]]
- **Son sürümler (tahmini):** [[v1.42.0]] · [[v1.26.0]] · [[v1.19.10]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Bölme uygulayıcısı (30.12.2026)
`node scripts/kasa-split.mjs <aksiyon> [--min-kb 18] [--apply]`: kasa bekçisinin bölme taslağını uygular (büyük `##` bölümlerini `docs/brain/details/` altına `parent` ön yazısıyla taşır, ana notta başlık + işaretçi bırakır). Sonra `npm run brain` ve `npm run brain:check`. 30.12.2026'da 8 aksiyon notuna uygulandı (≥ 18 KB → 10–16 KB); yol haritası ilerleme kaydı ayrı nota taşındı.
