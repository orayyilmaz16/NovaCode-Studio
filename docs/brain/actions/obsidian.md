---
action: obsidian
purpose: Projeyi Obsidian kasası olarak açmak: kurulum adımları, hazır ayarlar, bağlantı kuralları, denetim ve güvenlik sınırları
reads: [BRAIN, PROJECT, brain-maintenance, security-kvkk]
writes: [DECISIONS, STATE]
watches: [scripts/vault.mjs, scripts/vault-lib.mjs, scripts/vault-hook.mjs, scripts/check-links.mjs, .github/workflows/link-check.yml, .obsidian/]
enforcedBy: [scripts/tests/obsidian.test.cjs, scripts/tests/vault.test.cjs, scripts/tests/draft-notes.test.cjs, scripts/tests/vault-hook.test.cjs, scripts/tests/check-links.test.cjs]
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
Amaç: kasadaki **her** not tek, bağlı bir grafikte olsun ve yeni not kendiliğinden bağlansın. Üretici `scripts/vault.mjs` (saf grafik kütüphanesi `scripts/vault-lib.mjs`; Obsidian çözümüne uyar: wikilink, markdown bağlantısı, göreli yol, uzantısız ad, `%20`; kod, satır içi kod ve HTML yorumu sayılmaz). `npm run brain` (dolayısıyla Stop hook) her turda çalıştırır; yalnız değişen dosyayı yazar, Obsidian gereksiz yeniden indekslemez (~0,5 sn).

| Üretilen | Yer | İçerik |
|---|---|---|
| Kasa haritası | [[MAP]] (tümü üretilir) | Beyin, kök belgeler, wiki TR/EN, sürümler (son 3 + [[VERSIONS]]), devir ve sürüm notu dizinleri; **haritadan erişilemeyen not "Diğer notlar" altına kendiliğinden düşer** |
| Aksiyon bağlantıları | her `actions/*.md` sonunda `vault:links` | ön yazıdaki `reads`/`writes` gerçek bağlantı olur (büyük harf `AUDIT` rapor, küçük `audit` aksiyon), ilgili notlar (`ACTION_NOTES`: beceri, PR şablonu, sunucu README'leri), kullanıcı belgesi (`ACTION_WIKI`, TR+EN çiftiyle), harita |
| Devir notu dizini | `durum.d/README.md` `vault:index` | yeniden eskiye `tarih · ad` → içeriği aksiyonun `triggers` sözcükleriyle eşleşen en çok 3 aksiyon |
| Sürüm notu dizini | `changelog.d/README.md` `vault:index` | `etiket · başlık` → ilgili aksiyonlar |
| Wiki dil geçişi | her çiftli wiki sayfasının sonunda `vault:lang` | `🌐 [English](Sayfa)` / `🌐 [Türkçe](Sayfa)`; GitHub wiki biçimi, yorum işaretleri wikide görünmez (`WIKI_PAIRS`) |
| Grafik renkleri | `.obsidian/graph.json` | yalnız `colorGroups`, `search` (boş: her şey görünür), `showOrphans`, `hideUnresolved`, `showTags` yönetilir; yakınlaştırma/kuvvetler kullanıcıda kalır |
| Not türü | ön yazı `type` | `aksiyon`, `ayrinti`, `karar`, `harita`; renkler ve tablolar klasöre değil türe bakar (taşıyınca bozulmaz). Ön yazısız notlara (wiki, devir/sürüm parçaları) eklenmez |
| Ayrıntı bağları | `details/*.md` ve üst aksiyon `vault:links` | ayrıntı → üst aksiyon + kardeşler; aksiyon → ayrıntı notları |
| Karar arşivi | [[DECISIONS]] `vault:archive` + `docs/brain/decisions/karar-YYYY-MM.md` | günlükte en yeni 30 kayıt kalır (yeniden eskiye sıralı); eskiler aylık arşive **taşınır, silinmez**. Yeni karar yine günlüğe yazılır, alışkanlık değişmez |
| Tuval | `docs/brain/MAP.canvas` | katman kutuları (giriş, beyin, aksiyonlar, ayrıntı/arşiv, sürüm/devir, wiki) ve akış okları; hafif metin düğümleri. Yalnız anlam değişince yazılır; elle taşınan kutu sonraki turda yerine döner |
| Hazır grafik süzgeçleri | [[MAP]] "Grafik görünümleri" | yalnız beyin, aksiyon+ayrıntı, wiki, sürüm notları hariç, devir+aksiyon; süzgeç kutusuna yapıştırılır (kişisel yer imleri git dışı) |
| Yoksa oluşturulan | `docs/brain/bases/*.base`, `sablonlar/`, `notlar/Gelen-kutusu.md` | Bases tabloları (aksiyonlar, ayrıntılar, karar arşivi, devir notları, sürüm notu parçaları), şablonlar, gelen kutusu. **Var olan dosyaya dokunulmaz**: Obsidian'da eklenen görünüm ve sütun korunur |

Renkler (ilk eşleşen kazanır): harita beyaz · aksiyonlar mavi · ayrıntı notları açık mavi · kararlar sarı · QA pembe · beyin turuncu-sarı · wiki camgöbeği · sürüm notları gri · devir notları mor · sürüm notu parçaları turuncu · kök belgeler yeşil.

**Devir notu eşleşmesi:** `npm run durum:add -- --slug <ad> --text "..." --area mcp,ui-design` notu kesin aksiyona bağlar (görünmez `<!-- alan: … -->`; bilinmeyen ad hata). Alan yoksa içerik tetikleyicilerle eşlenir: 3 harfli tetikleyici yalnız tam sözcük (`ses` ≠ `sessiz`), kümedeki notların %35'inden fazlasında geçen tetikleyici (ör. `claude`) ayırt edici sayılmaz. Önce `ai-assistant` her nota bağlanıyordu.

**Kurallar:** `<!-- vault:* -->` bloklarına ve [[MAP]]'e elle yazma (sonraki turda ezilir); blok dışındaki metin serbest. Yeni wiki sayfası = `WIKI_PAIRS`'e TR/EN çifti; yeni aksiyonun kullanıcı sayfası varsa `ACTION_WIKI`. Durum notu metnine tarih yazma (`durum-add` ekler; yazılırsa artık ikinci kez eklenmez). Obsidian açıkken grafik ayarını kendi belleğinden geri yazabilir: renkler eski görünürse `npm run brain`, sonra Obsidian'da komut paleti → **Reload app without saving**.

**İzlenen kod (`watches`):** aksiyonun ön yazısında isteğe bağlı `watches: [yol, dizin/, ...]` (kod dosyaları/dizinleri). AUDIT "Kasa sağlığı" izlenen kod aksiyon + ayrıntı notlarından 14 günden fazla sonra commit edilmişse "kod notun önüne geçti" der (tek `git log`; kodla birlikte güncellenen not temiz sayılır). Var olmayan yol `brain:check`'te kırık referans (hata): dosya taşınınca/silinince not da güncellenir. Bağlantı bloğunda "İzlediği kod" satırı olarak görünür. İlk atama 26 aksiyona yapıldı (Stop hook'taki `areaOf` regex'i ile uyumlu seçildi); yeni aksiyonda ön yazıya ekle.

**Karar arşivi konuları:** her `karar-YYYY-MM.md` ön yazısına `tags: [...]` (en çok 8 konu; Obsidian etiket panelinden süzülür) ve kayıtlardan önce `vault:topics` konu dizini (konu başına sayı ve ilk 3 başlık) yazılır. Konu **tahmindir** (aksiyon tetikleyicileri, ortak sözcükler elenir); kayıt metnine dokunulmaz.

**Koddaki belge yolları (13.12.2026):** kodda, yorumda ya da betikte geçen `docs/brain|wiki/….md` yolu var olmalı (`brain:check`, test dışı kaynaklar; `YYYY` yer tutucusu ve `*`/`<…>` hariç). Bölme ya da taşıma sonrası kırık yolu yakalar (ilk bulgu: `palettes.ts` yorumu).

**Kural → test bağı (`enforcedBy`):** aksiyonun ön yazısında `enforcedBy: [scripts/tests/….test.cjs]` o aksiyonun kurallarını koruyan testleri sayar; var olmayan yol hata, bağlantı bloğunda "Denetleyen testler". AUDIT: kaç aksiyonda tanımlı, testsiz aksiyonlar, hiçbir aksiyonda anılmayan testler. Artık **37/37 aksiyon** bağlı ve testsiz aksiyon `brain:check` hatasıdır (yeni aksiyon eklerken ön yazıya `enforcedBy` yaz; yeni test eklerken ilgili aksiyona ekle, aksi halde AUDIT "sahipsiz test" der).

**Wiki TR↔EN kayması:** çiftin bir sayfası güncellenip karşılığı 7 günden fazla geride kalırsa AUDIT "Kasa sağlığı" söyler (çift aynı commit'te güncellenmişse temiz).

**Açık işler:** devir notunda `Açık: …` cümlesi yazılırsa [[MAP]] "Açık işler" bölümüne düşer (tüm devir notları taranır, en çok 25 madde; ilk sürüm yalnız en yeni 10 nota bakıyordu ve eski açık iş sessizce kayboldu, 13.12.2026); `Açık: yok` düşmez. Giderilince notu `Açık: yok` yap ya da yeni devir notu yaz; liste kendiliğinden temizlenmez (giderilen işi notta `Açık: yok` yap).

**Kasa hook'ları (`scripts/vault-hook.mjs`, 13.12.2026; `.claude/settings.json`):**
| Hook | Ne yapar |
|---|---|
| `SessionStart` | MAP "Açık işler" + AUDIT "Kasa sağlığı" (yalnız sorunlu satırlar) özetini bağlama ekler (≤ 15 satır / 1500 karakter) |
| `PreToolUse` (Edit/Write/MultiEdit) | Üretilen dosyaya (`LOG`, `STATE`, `MAP`, `AUDIT`, `KOD-HARITASI`, `MAP.canvas`, `graph.json`, dizin README'leri) yazmayı ve `<!-- vault:* -->` bloğunun içini düzenlemeyi **uyarır**; `NOVA_VAULTGUARD=block` ile engeller |
| `PostToolUse` (Edit/Write/MultiEdit) | Kasa belgesi yazılınca kasayı **bellekte** denetler; yalnız gerçek sorunları (kırık/belirsiz bağlantı, yetim, koddaki belge yolu, testsiz aksiyon) bildirir, aynı küme tekrar bildirilmez |
Hook'lar **hiçbir kasa dosyası yazmaz**: arka planda not yeniden yazılırsa Claude'un sonraki `Edit`'i "okunduktan sonra değişti" diye düşebilir; bağlantı blokları tur sonunda üretilir (`auto-commit` `brain` çalıştırır). Hepsi `NOVA_VAULTHOOK=off` ile kapanır. Tur sonu kapısı [[doc-sync]]'te.

**Bağlam bağlantıları (14.12.2026):** her aksiyon notunun üretilen bloğuna üç satır eklenir, hepsi **tahmini** olduğundan etiketlidir; not metnine dokunulmaz.
- **Açık işler:** devir notundaki `Açık: …` cümlesi, `alan` işaretliyse o aksiyona, işaretsizse not adı + açık cümleden eşleşen en çok 2 aksiyona bağlanır. MAP "Açık işler" satırları da ilgili aksiyona bağlı olur.
- **İlgili kararlar:** karar günlüğü ve aylık arşivlerdeki kayıtlar **yalnız başlığa** göre (tüm metin çok gürültülüydü: her kayıt birçok alandan söz eder) ve metinde `` `ad` `` ya da `actions/ad.md` diye açıkça anılan aksiyona göre eşleşir; Obsidian başlık bağlantısıyla (`[[DECISIONS#başlık|…]]`) verilir. Ters yönde `DECISIONS.md`'de `vault:topics` konu dizini aksiyona bağlanır.
- **Son sürümler:** sürüm notunun kalın başlıklarına göre (her sürümde geçen "Patch sürümü / patch release" kalıbı hariç); tüm sürümler [[SURUM-HARITASI]]'nda. Kamuya açık `release-notes/` dosyalarına **dokunulmaz** (GitHub Release gövdesi olarak yayımlanır, iç aksiyon adları sızmasın).
Eşleşme kaynağı aksiyon `triggers`'ıdır; yanlış eşleşme görürsen `triggers`'ı daralt. `[[KOD-HARITASI]]`'nda ayrıca **Test → aksiyon** tablosu vardır (yeni test hangi aksiyonun `enforcedBy`'ına yazılacak).

**Dış bağlantı denetimi (`npm run links:check`, `link-check.yml`):** belgelerdeki dış http(s) adreslerini (README, SECURITY, wiki, docs/brain; LOG/STATE/AUDIT ve karar arşivi hariç) haftada bir (Pazartesi) ve elle tetiklenince dener. 404/410/DNS yok = **kırık** (iş kırmızı, `ci-failure-issue` tek issue açar); bot engeli, 5xx ve zaman aşımı **uyarı** (iş özetinde, kırmaz); giriş gerektiren GitHub sayfalarının anonim 404'ü kırık sayılmaz. İç bağlantılar `brain:check`'te. KVKK: yalnız halka açık adreslere genel User-Agent'la HEAD/GET gider, depo içeriği ya da kişisel veri gitmez, uygulamada değil yalnız CI'da çalışır.

**Kod → aksiyon haritası ([[KOD-HARITASI]]):** `watches`/`enforcedBy`'dan üretilir; "bu dosyayı değiştirdim, hangi notu ve testi gözden geçirmeliyim" tablosu. **Tablolar (Bases):** `Test-kapsami` (aksiyon → test, izlenen kod) ve `Bakim` (boyuta göre) eklendi; `Aksiyonlar` tablosuna `watches`/`enforcedBy` sütunu. Var olan `.base` dosyasına dokunulmaz (Obsidian'da eklenen görünüm korunur): yeni sütunlar yalnız yeni kurulumda gelir. Bu depodaki `Aksiyonlar.base` elle güncellendi. Tablo sözdizimi Obsidian'da gözle denenmedi.

**Taslak (`npm run taslak`):** değişen dosya yollarından (içerik ve sohbet yok) `docs/brain/notlar/taslaklar/` altına (git dışı) devir/karar notu taslağı yazar; alanlar `watches`+`enforcedBy`'dan gelir. "Ne yapıldı / DENENMEDİ / Açık" alanları `<…>` yer tutucusudur: doldurulmadan `npm run taslak:onayla -- <dosya> --slug <ad>` reddeder; onayda `durum.d` notu (alan işaretiyle) ve doluysa karar günlüğü kaydı yazılır. Stop hook taslağı kendisi **üretmez** (yan etkisiz kalsın); eksik devir notu uyarısı komutu hatırlatır.

**Kasa sağlığı:** `npm run audit` ([[brain/AUDIT|AUDIT]] "Kasa sağlığı") aksiyon/ayrıntı notlarından ≥ 20 KB olanı "bölme zamanı", ≥ 16 KB olanı "yaklaşan" diye listeler; `vault:check` aynı bölme uyarısını verir. Ayrıca 90 günden uzun süredir dokunulmayan aksiyon/ayrıntı/wiki sayfası (kod değiştiyse içerik güncel mi?). Bölme zamanı gelince konu bölümlerini `details/` notuna taşı (yukarıdaki "Büyüyen aksiyon" kuralı).

**Denetim (`brain:check`, CI):** üretilen bloklar güncel değilse, aksiyon ön yazısındaki `reads`/`writes` ya da `ACTION_WIKI`/`ACTION_NOTES` eşlemesi var olmayan nota işaret ediyorsa (kırık referans), grafik birden çok parçaya bölünmüşse, yetim not, çözülemeyen ya da belirsiz bağlantı varsa hata; `graph.json`/tuval farkı, bekleyen karar arşivi taşıması, eksik ilk kurulum dosyası ve "Diğer notlar"daki not uyarıdır. `npm run vault -- --stats` özet verir. Test: `scripts/tests/vault.test.cjs` (sahte kasada uçtan uca, idempotentlik, CRLF, gerçek depo tek parça).

## Denetim
`npm run obsidian:check` (`scripts/obsidian-check.mjs`): çözülemeyen/belirsiz bağlantı, kapanmayan ön yazı, `.obsidian/app.json` kasa dışı listesi, `.gitignore` kişisel dosya satırları, git'te izlenen kişisel dosya. `brain:check` bağlantıları yol/takma ad biçimleriyle de doğrular. Test: `scripts/tests/obsidian.test.cjs` (geçici git deposunda bozuk durumları da dener).

## KVKK ve güvenlik
Kasa tamamen yereldir; ağa gidilmez. Belgelerde kişisel veri, anahtar, token yoktur (kural: `<API_KEY>` yer tutucu). Obsidian Sync/Publish kapalıdır; açılırsa notlar Obsidian sunucularına (yurt dışı) gider, bunu açmadan önce karar günlüğüne yaz. Topluluk eklentileri kasanın tüm içeriğini okuyabilir: yalnız güvendiklerini kur. `.env`, anahtar dosyaları `.md` değildir ve kasada görünmez; yine de gizli bilgiyi `.md` dosyasına yazma.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[PROJECT]] · [[brain-maintenance]] · [[security-kvkk]]
- **Yazar:** [[DECISIONS]] · [[STATE]]
- **Denetleyen testler:** `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`
- **İzlediği kod:** `scripts/vault.mjs`, `scripts/vault-lib.mjs`, `scripts/vault-hook.mjs`, `scripts/check-links.mjs`, `.github/workflows/link-check.yml`, `.obsidian/` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Açık işler:** [[20261213-111037-kasa-baglam-baglantilari-5bc5|13.12.2026 · kasa-baglam-baglantilari]]: link-check.yml ilk haftalık koşuda doğrulanacak; eşleşme gürültüsü görülürse ilgili aksiy… · [[20261213-102120-kasa-hook-kod-haritasi-73ea|13.12.2026 · kasa-hook-kod-haritasi]]: 10.12.2026 tarihli eski-00…03 notlarındaki 4 açık madde bayat olabilir, tek tek bakılıp A… · [[20261212-100801-kasa-bolme-mcp-duzeltme-6baf|12.12.2026 · kasa-bolme-mcp-duzeltme]]: arka plan tam koşuda yük altında zamanlama hâlâ gözlenmeli; Obsidian'da gözle denenmedi.
- **İlgili kararlar (tahmini):** [[DECISIONS#14.12.2026 — Kasa açık iş / karar / sürüm → aksiyon bağlantıları, sürüm ve test haritaları, dış bağlantı denetimi|14.12.2026 — Kasa: açık iş / karar / sürüm → aksiyon ba…]] · [[DECISIONS#13.12.2026 — Kasa hook'ları, kod→aksiyon haritası, Bases; "Açık işler" sınırı kaldırıldı|13.12.2026 — Kasa hook'ları, kod→aksiyon haritası, Base…]] · [[DECISIONS#12.12.2026 — Obsidian kasası büyük notlar bölündü, karar günlüğü arşivlenir, not türü ve çalışma araçları|12.12.2026 — Obsidian kasası: büyük notlar bölündü, kar…]] · [[DECISIONS#12.12.2026 — Obsidian kasası tek bağlı grafik ve kendi kendini bağlayan notlar|12.12.2026 — Obsidian kasası: tek bağlı grafik ve kendi…]] · [[karar-2026-12#06.12.2026 — Obsidian kasası (kurucu isteği)|06.12.2026 — Obsidian kasası (kurucu isteği)]]
- **Son sürümler (tahmini):** [[v1.26.0]] · [[v1.19.10]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
