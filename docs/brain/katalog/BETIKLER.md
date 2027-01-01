---
type: katalog
purpose: npm betikleri ve scripts/ dosyalarının amacı ve sahibi aksiyon
kaynak-ozeti: 2e332a1549e4
---
# Betikler kataloğu

> Üretilir (`npm run katalog`), **elle düzenleme**. Kaynak özeti `2e332a1549e4`; kod değişip belge yenilenmezse `npm run brain:check` hata verir. Girişi: [[MAP]]. İçerikte değer, anahtar ya da e-posta yok.

## npm betikleri (82)
| Komut | Çalıştırır |
|---|---|
| `npm run a11y:audit` | `node scripts/a11y-audit.cjs` |
| `npm run a11y:scan` | `node scripts/a11y-scan.cjs` |
| `npm run analytics:report` | `node scripts/analytics-report.mjs` |
| `npm run analytics:server` | `node server/analytics-server.mjs` |
| `npm run audit` | `node scripts/audit-scan.mjs` |
| `npm run audit:check` | `node scripts/audit-scan.mjs --check` |
| `npm run beta:release` | `node scripts/beta-release.mjs` |
| `npm run beyin` | `node scripts/beyin.mjs` |
| `npm run beyin:iskele` | `node scripts/beyin-iskele.mjs` |
| `npm run boot:check` | `node scripts/boot-check.cjs` |
| `npm run brain` | `node scripts/brain.mjs` |
| `npm run brain:check` | `node scripts/brain.mjs --check` |
| `npm run bugun` | `node scripts/bugun.mjs` |
| `npm run build` | `vite build` |
| `npm run changelog:add` | `node scripts/changelog-add.mjs` |
| `npm run ci:lint` | `node scripts/ci-lint.mjs` |
| `npm run ci:report` | `node scripts/ci-report.mjs` |
| `npm run coverage` | `node scripts/coverage-report.mjs` |
| `npm run dev` | `vite` |
| `npm run docs:check` | `node scripts/top-docs.mjs lint` |
| `npm run docs:secrets` | `node scripts/doc-secrets.mjs` |
| `npm run docs:sync` | `node scripts/top-docs.mjs sync` |
| `npm run doctor` | `node scripts/doctor.mjs` |
| `npm run durum:add` | `node scripts/durum-add.mjs` |
| `npm run durum:dogrula` | `node scripts/open-items.mjs` |
| `npm run e2e:live` | `node scripts/e2e-live.cjs` |
| `npm run egress:check` | `node scripts/egress-scan.mjs` |
| `npm run electron:build` | `vite build && electron-builder --publish never` |
| `npm run electron:build:linux` | `vite build && electron-builder --linux --publish never` |
| `npm run electron:build:mac` | `vite build && electron-builder --mac --publish never` |
| `npm run electron:dev` | `concurrently -k "cross-env BROWSER=none vite" "wait-on tcp:5173 && cross-env NODE_ENV=development electron ."` |
| `npm run harden:check` | `node scripts/tests/electron-hardening.test.cjs` |
| `npm run health` | `node scripts/health-monitor.mjs` |
| `npm run hooks:install` | `git config core.hooksPath .githooks` |
| `npm run icons:gen` | `node scripts/gen-file-icons.mjs` |
| `npm run ipc:girdi` | `node scripts/ipc-input-report.mjs` |
| `npm run karar` | `node scripts/karar.mjs` |
| `npm run karar:etiket` | `node scripts/karar-etiket.mjs` |
| `npm run kasa:arsiv` | `node scripts/kasa-arsiv.mjs` |
| `npm run kasa:bekci` | `node scripts/kasa-bekci.mjs` |
| `npm run kasa:sema` | `node scripts/kasa-sema.mjs` |
| `npm run kasa:sema-ekle` | `node scripts/kasa-sema-ekle.mjs` |
| `npm run kasa:skor` | `node scripts/kasa-skor.mjs` |
| `npm run kasa:stil` | `node scripts/kasa-stil.mjs` |
| `npm run katalog` | `node scripts/katalog.mjs` |
| `npm run katalog:check` | `node scripts/katalog.mjs --check` |
| `npm run links:check` | `node scripts/check-links.mjs` |
| `npm run lint` | `biome lint` |
| `npm run live:check` | `node scripts/live-check.cjs` |
| `npm run not:dogrula` | `node scripts/not-dogrula.mjs` |
| `npm run nova-ext` | `node scripts/nova-ext.mjs` |
| `npm run obsidian:check` | `node scripts/obsidian-check.mjs` |
| `npm run obsidian:live` | `node scripts/obsidian-live.mjs` |
| `npm run perf` | `node scripts/perf-bench.cjs fs` |
| `npm run perf:check` | `node scripts/perf-bench.cjs fs --check` |
| `npm run perf:memory` | `node scripts/memory-soak.mjs --check` |
| `npm run perf:render` | `node scripts/render-bench.mjs --check` |
| `npm run perf:report` | `node scripts/perf-report.cjs` |
| `npm run perf:startup` | `node scripts/perf-bench.cjs startup --check` |
| `npm run perf:sync` | `node scripts/sync-load.mjs --check` |
| `npm run preview` | `vite preview` |
| `npm run release:draft` | `node scripts/release-draft.mjs` |
| `npm run repo:meta` | `node scripts/repo-meta.mjs` |
| `npm run repo:meta:check` | `node scripts/repo-meta.mjs --check` |
| `npm run sbom` | `npm sbom --package-lock-only --sbom-format cyclonedx --omit dev --sbom-type application > sbom.cdx.json` |
| `npm run smoke:a11y` | `electron scripts/smoke-ui.cjs --a11y` |
| `npm run smoke:matrix` | `electron scripts/smoke-ui.cjs --matrix` |
| `npm run smoke:ui` | `electron scripts/smoke-ui.cjs` |
| `npm run ssh:live` | `node scripts/ssh-live.cjs` |
| `npm run sync` | `node scripts/auto-commit.mjs` |
| `npm run sync:main` | `node scripts/sync-main.mjs` |
| `npm run sync:server` | `node server/sync-server.mjs` |
| `npm run taslak` | `node scripts/draft-notes.mjs` |
| `npm run taslak:onayla` | `node scripts/draft-notes.mjs --approve` |
| `npm run test` | `node scripts/run-tests.mjs` |
| `npm run test:changed` | `node scripts/run-tests.mjs --changed` |
| `npm run test:serial` | `node scripts/run-tests.mjs --serial` |
| `npm run triage` | `node scripts/triage.mjs` |
| `npm run vault` | `node scripts/vault.mjs` |
| `npm run vault:check` | `node scripts/vault.mjs --check` |
| `npm run version:check` | `node scripts/check-version.mjs` |
| `npm run watch:owner` | `node scripts/watch-owner-check.mjs` |

## scripts/ dosyaları (100)
| Dosya | Amaç (ilk yorum satırı) | Sahibi aksiyon (`watches`) |
|---|---|---|
| `scripts/a11y-audit.cjs` | Erişilebilirlik denetimi: GERÇEK Electron'u (derlenmiş dist/, ayrı profil, geçici klasör) 8 dilde açar, ana ekranları gezer ve | [[actions/qa-automation|qa-automation]] |
| `scripts/a11y-scan.cjs` | Erişilebilirlik taraması: GERÇEK Electron'u (ayrı profil, geçici klasör, ekran dışı) açar, birkaç ekranı gezer ve DOM'da kural ihlallerini s | — |
| `scripts/analytics-report.mjs` | Anonim analitik raporu: toplama sunucusundan toplam sayıları okuyup okunur tablo olarak yazar (kişi/IP yok, zaten toplanmıyor). | — |
| `scripts/audit-scan.mjs` | Sürekli denetim: güvenlik, performans, kalite sezgisel taraması → docs/brain/AUDIT.md (otomatik). | [[actions/audit|audit]] |
| `scripts/auto-commit-lib.mjs` | auto-commit.mjs saf yardımcıları (testli: scripts/tests/autocommit-subject.test.cjs). | [[actions/autopilot|autopilot]] |
| `scripts/auto-commit.mjs` | Stop hook: her Claude turu bitince OTONOM git akışı — senkronla, commit et, push et, PR aç/koru, auto-merge aç. | [[actions/autopilot|autopilot]] |
| `scripts/auto-fix-brain.mjs` | Deterministik düzeltici (LLM yok, anahtar yok, ücret yok): proje beynindeki ÇÖZÜLMEYEN [ [bağlantılar] ]ı onarır. | — |
| `scripts/autopilot-lib.mjs` | Otopilot yardımcıları (sprint takvimi, kalite kapıları, issue planı, proje durumu). | [[actions/qa-agile|qa-agile]] |
| `scripts/backfill-overlay.mjs` | Backfill helper: puts the current mac/linux electron-builder config onto an old tag's package.json | — |
| `scripts/beta-release.mjs` | Beta (ön sürüm) yayınını baştan sona otomatik yapar: taze `beta/otomatik-<zaman>` dalı (origin/main'den, birleştirme çakışması yok) | [[actions/versioning|versioning]] |
| `scripts/beyin-iskele.mjs` | Yeni bir projeye `docs/brain` iskeleti kurar (KASA-YOL-HARITASI E8; kurucu onayı 31.12.2026). | [[actions/obsidian|obsidian]] |
| `scripts/beyin.mjs` | Bir iş alanı için okunacak her şeyi sırayla basar (KASA-YOL-HARITASI P4): aksiyon amacı, önce oku/bitince yaz, izlenen kod, koruyan testler, | [[actions/obsidian|obsidian]] |
| `scripts/boot-check.cjs` | Paketli uygulama açılış denetimi: gerçek ana süreci (sahte electron yok) ayrı, geçici bir profille gizli pencerede açar ve | — |
| `scripts/boot-profile.cjs` | Açılış CPU profili (renderer): gerçek ana süreç + derlenmiş arayüz, YALITILMIŞ geçici profil, 127.0.0.1 statik sunucu. Sayfa yüklenirken V8  | [[actions/performance|performance]] |
| `scripts/brain.mjs` | Proje beyni: docs/brain/STATE.md dosyasını koddan üretir ve beynin tutarlılığını denetler. | [[actions/brain-maintenance|brain-maintenance]] |
| `scripts/bugun.mjs` | `npm run bugun`: tek komutta proje durumu (yalnız okur): dal, açık PR/issue, son CI koşusu, son etiket, açık iş sayısı. | — |
| `scripts/changelog-add.mjs` | Sürüm notu parçası ekler: changelog.d/<zaman>-<ad>.md (CHANGELOG.md'ye dokunmaz, çakışma çıkarmaz). | — |
| `scripts/changelog-gate.mjs` | Sürüm notu denetimi (bilgi): kullanıcıya görünen koda dokunan PR'da `changelog.d/` parçası ya da CHANGELOG.md değişikliği yoksa uyarır. | [[actions/ci-cd|ci-cd]] |
| `scripts/changelog-lib.mjs` | Sürüm notu parçaları (changelog.d/*.md): her değişiklik kendi dosyasına yazar, böylece PR'lar CHANGELOG.md'nin aynı satırlarında çakışmaz. | — |
| `scripts/check-bundle.mjs` | Performans bütçesi: dist/assets içindeki JS/CSS boyutları. Aşılırsa süreç 1 ile çıkar. | [[actions/performance|performance]] |
| `scripts/check-hygiene.mjs` | .gitignore bakımı + takip edilen ama ignore'lu dosyalar + sır taraması. | — |
| `scripts/check-links.mjs` | Dış bağlantı denetimi: belgelerdeki (README, SECURITY, docs/wiki, docs/brain, CLAUDE, AGENT) http(s) adreslerinin yaşadığını doğrular. | [[actions/obsidian|obsidian]] |
| `scripts/check-version.mjs` | Sürüm denetimi: package.json (tek kaynak) ↔ package-lock ↔ son etiket ↔ CHANGELOG ↔ uygulamadaki sürüm göstergesi. | — |
| `scripts/ci-lint.mjs` | Yerelde iş akışı denetimi: actionlint (sözdizimi/ifade) ve zizmor (güvenlik) PATH'te varsa .github/workflows'a çalıştırır; yoksa nereden | [[actions/ci-cd|ci-cd]] |
| `scripts/ci-report.mjs` | CI/CD sağlık raporu (tek komut): son koşuların süresi, açık CI/kararsız test issue'ları ve son kararlı Release'in zorunlu dosyaları. | [[actions/ci-cd|ci-cd]] |
| `scripts/ci-timing.mjs` | CI süre özeti: koşunun iş ve adım sürelerini GitHub API'sinden okuyup iş özetine tablo yazar (bilgi; hiçbir şeyi engellemez). | [[actions/ci-cd|ci-cd]] |
| `scripts/ci-trend.mjs` | CI süre trendi: son N günün BAŞARILI ci-cd koşularının duvar saati (PR / main push ayrı) ve en yavaş işlerin ortancası. | [[actions/ci-cd|ci-cd]] |
| `scripts/coverage-report.mjs` | Bağımlılıksız test kapsamı (PROJE-YOL-HARITASI E4): Node'un yerleşik V8 kapsamıyla (NODE_V8_COVERAGE) testleri koşar, ana süreç ve betik dos | — |
| `scripts/dep-changelog.mjs` | Bağımlılık değişikliğinden otomatik CHANGELOG maddesi (tr+en) üretir; sürümü release.mjs hazırlar. | — |
| `scripts/dep-review.mjs` | Bağımlılık PR incelemesi: iki package.json (taban, PR) arasındaki bağımlılık farkını Markdown yorum olarak yazar (stdout). | — |
| `scripts/dep-update.mjs` | Bağımlılık otopilotu (kural ve akış: docs/brain/actions/updates.md → "Bağımlılık otopilotu"). | — |
| `scripts/doc-secrets.mjs` | Belge gizli bilgi taraması: belgelere (README, SECURITY, docs/, durum.d/, changelog.d/, release-notes/) yanlışlıkla yazılmış | [[actions/security-kvkk|security-kvkk]] |
| `scripts/doc-sync.mjs` | Belge otomasyonu: her istemde hatırlatır, her tur sonunda "kod değişti ama beyin güncellenmedi" durumunu yakalar, | [[actions/doc-sync|doc-sync]] |
| `scripts/docker-docs.mjs` | Docker belgesi: docs/brain/DOCKER.md dosyasını Dockerfile ve compose dosyalarından üretir (elle yazılmaz). | — |
| `scripts/doctor.mjs` | Geliştirme ortamı denetimi (GD2): Node sürümü, bağımlılıklar, Electron ikilisi, Git, boş port, izlenen gizli dosya. | [[actions/audit|audit]] |
| `scripts/draft-notes.mjs` | Devir/karar notu TASLAĞI: değişen dosya yollarından üretilir, onaylanmadan commit'e girmez. | [[actions/doc-sync|doc-sync]] |
| `scripts/durum-add.mjs` | AGENT.md Durum notu ekler: durum.d/<zaman>-<ad>-<4hane>.md (AGENT.md'ye elle yazılmaz; blok `npm run docs:sync` ile güncellenir). | — |
| `scripts/e2e-live.cjs` | Gerçek uygulamayla uçtan uca sınama: gerçek ana süreç + gerçek preload, derlenmiş arayüz (dist/), Chrome DevTools Protokolü ile sürülür. | [[actions/qa-automation|qa-automation]] |
| `scripts/egress-scan.mjs` | Dış istek (KVKK) envanteri bekçisi: koddaki `https?://konak` değişmezlerini `docs/brain/details/security-dis-istekler.md` | [[actions/security-kvkk|security-kvkk]] |
| `scripts/error-loop.mjs` | Hata döngüsü bekçisi (PostToolUse, Bash): aynı komut aynı hatayla ikinci kez başarısız olursa Claude'a "dur, nedenini bul, raporla" der. | [[actions/doc-sync|doc-sync]] |
| `scripts/fake-ssh-server.cjs` | Sahte SSH/SFTP sunucusu: saf Node, mevcut `ssh2` paketi, bellek içi dosya sistemi, YALNIZ 127.0.0.1 (rastgele port). Yeni bağımlılık yok. | [[actions/remote-ssh|remote-ssh]] |
| `scripts/gen-file-icons.mjs` | material-icon-theme (MIT) manifestinden küçük bir eşleme üretir: src/data/fileIcons.json | — |
| `scripts/health-monitor.mjs` | Sağlık ve güvenlik izleyici: bağımlılık açıkları, statik denetim, paket boyutu/derleme süresi eğilimi, dış servis sağlığı. | — |
| `scripts/heap-detached.cjs` | V8 yığın görüntüsü çözümleyici (sızıntı kök nedeni): iki görüntüde (ısınma, son) belgeden AYRILMIŞ (detached) DOM düğümlerini ada göre sayar | [[actions/performance|performance]] |
| `scripts/ipc-input-report.mjs` | IPC girdi doğrulama raporu (yalnız RAPOR, hiçbir dosyayı değiştirmez, çıkış kodu hep 0). | — |
| `scripts/karar-etiket.mjs` | Karar başlıklarına konu etiketi ekler (KASA-YOL-HARITASI P7): "## 31.12.2026 — [kasa] Başlık". Varsayılan DENEME (yazmaz); --apply yazar. | [[actions/obsidian|obsidian]] |
| `scripts/karar.mjs` | Karar günlüğünde ara (DECISIONS.md + decisions/ arşivi) ve bir dosya yolunu etkileyen kararları/aksiyonları göster. Yalnız okur, ağa gitmez. | [[actions/obsidian|obsidian]] |
| `scripts/kasa-arsiv.mjs` | Yıllık arşiv kuralı (KASA-YOL-HARITASI S2; kurucu onayı 31.12.2026): 12 aydan eski aylık karar arşivleri `docs/brain/arsiv/` altına taşınır. | [[actions/obsidian|obsidian]] |
| `scripts/kasa-bekci.mjs` | Kasa bekçisi (haftalık, otonom): bayat belge, kod kayması, wiki kayması, boyut bütçesi (+ bölme taslağı), karar yaşlanması, | — |
| `scripts/kasa-sema-ekle.mjs` | Toplu ön yazı ekleme (F3). VARSAYILAN DENEME: hangi notlara dokunulacağını listeler, dosya yazmaz. | [[actions/obsidian|obsidian]] |
| `scripts/kasa-sema.mjs` | Kasa ön yazı şeması (KASA-YOL-HARITASI F1, F2, F3). Saf doğrulama + toplu ekleme aracı (varsayılan DENEME: dosya yazmaz). | [[actions/obsidian|obsidian]] |
| `scripts/kasa-skor.mjs` | Kasa sağlık skoru zaman serisi (KASA-YOL-HARITASI S1): skoru hesaplar; --kaydet haftada bir satır ekler (aynı ISO haftaya ikinci satır yazıl | — |
| `scripts/kasa-split.mjs` | Kasa bekçisinin bölme taslağını UYGULAR (dosya yazar): aksiyon notundaki büyük `##` bölümlerini docs/brain/details/ altına taşır, ana nota k | [[actions/obsidian|obsidian]] |
| `scripts/kasa-stil.mjs` | Kasa yazım ve tutarlılık denetimleri (KASA-YOL-HARITASI P3, P8, P11): salt okunur, bilgi/çıta amaçlı; dosya yazmaz, ağa çıkmaz. | [[actions/obsidian|obsidian]] |
| `scripts/katalog.mjs` | Üretilen katalog belgeleri (KASA-YOL-HARITASI Dalga 6): docs/brain/katalog/*.md. KODDAN üretilir, elle yazılmaz; değer/anahtar/e-posta içerm | [[actions/obsidian|obsidian]] |
| `scripts/lib/a11y-rules.cjs` | Erişilebilirlik denetiminin saf mantığı (scripts/a11y-audit.cjs kullanır; Electron/DOM gerekmez, scripts/tests/a11y-audit.test.cjs sınar). | [[actions/qa-automation|qa-automation]] |
| `scripts/live-check.cjs` | Canlı özellik denetimi: GERÇEK Electron'u ayrı profil ve geçici çalışma klasörüyle, ekran dışı pencerede açar (NOVA_HEADLESS=1) ve CDP ile | — |
| `scripts/make-icons.cjs` | Uygulama simgesini public/logo.svg'den üretir: public/icon.png (512x512, şeffaf köşeli). | — |
| `scripts/memory-soak-desktop.cjs` | Masaüstü (Electron) bellek denemesi: gerçek ana süreç + gerçek PTY terminali, YALITILMIŞ geçici profille. Terminal paneli (Ctrl+`) aç/kapa d | [[actions/performance|performance]] |
| `scripts/memory-soak.mjs` | Bellek sızıntısı denetimi (uzun oturum taklidi): üretim derlemesini headless Chrome/Edge'de açar, aynı işlemleri CYCLES kez tekrarlar | [[actions/performance|performance]] |
| `scripts/merge-weights.mjs` | Test ağırlıklarını (scripts/test-weights.json) birkaç koşunun EN DÜŞÜĞÜ olarak birleştirir ve mevcut parça dengesini ölçer. | [[actions/ci-cd|ci-cd]] |
| `scripts/not-dogrula.mjs` | "Bu not hâlâ doğru" işareti: aksiyon/ayrıntı/wiki notunun sonuna `<!-- doğrulandı: GG.AA.YYYY -->` yazar (varsa günceller). | [[actions/obsidian|obsidian]] |
| `scripts/nova-ext.mjs` | nova-ext: eklenti imzalama aracı (ÇEVRİMDIŞI, yerel). Ağ isteği yapmaz, hiçbir şey göndermez. | [[actions/extensions|extensions]] |
| `scripts/obsidian-check.mjs` | Obsidian kasası denetimi: depo kökü kasa olarak açılır (.obsidian/). [ [wikilink] ] bağlantıları Obsidian kurallarıyla çözülür | — |
| `scripts/obsidian-lib.mjs` | Obsidian "Excluded files" (.obsidian/app.json → userIgnoreFilters) eşleştirici. Obsidian kuralı: "/.../bayrak" biçimi düzenli ifade, | — |
| `scripts/obsidian-live.mjs` | Gerçek Obsidian ile tuval doğrulaması (yerel; CI'da koşmaz). Kasanın GEÇİCİ kopyasını ayrı profille ikinci bir Obsidian'da açar, | [[actions/obsidian|obsidian]], [[actions/obsidian|obsidian]] |
| `scripts/open-items.mjs` | Açık iş doğrulayıcı: durum.d/ devir notlarındaki `Açık: …` maddeleri, nota gömülü koşullarla kendiliğinden doğrulanır. | — |
| `scripts/perf-bench.cjs` | Performans ölçümü. Kural: docs/brain/actions/performance.md | — |
| `scripts/perf-report.cjs` | Açılış geçmişi özeti: son açılışların ve kapanışların süre dağılımı (yerel `perf-history.json`; yalnız ms, kişisel veri yok). | [[actions/performance|performance]] |
| `scripts/pr-summary.mjs` | PR özeti (anahtarsız, ücretsiz, ağsız): PR farkını KURALLARLA inceler, projeye özgü riskleri PR yorumuna yazar. ENGELLEMEZ (çıkış hep 0). | [[actions/obsidian|obsidian]] |
| `scripts/pre-push.mjs` | Push öncesi isteğe bağlı gerçek Obsidian denetimi. KAPALI gelir: yalnız `NOVA_PREPUSH_LIVE=1` iken çalışır (her push'u ~30 sn | [[actions/obsidian|obsidian]] |
| `scripts/project-sync.mjs` | Proje senkronizasyonu: issue/PR olaylarını GitHub Projects (#2) kartlarına ve Status alanına yansıtır. | [[actions/qa-agile|qa-agile]] |
| `scripts/qa-sweep.mjs` | Kalite taraması (zamanlanmış): kapıları çalıştırır ve sonucu GitHub'a yansıtır. | — |
| `scripts/release-draft.mjs` | Sürüm notu taslağı (G57): iki etiket/ref arası EKLENEN changelog.d parçalarından TR+EN taslak üretir (release-notes biçimi). Yalnız stdout'a | [[actions/versioning|versioning]] |
| `scripts/release-verify.mjs` | Yayın imzası doğrulama: bir GitHub Release'in imzalı dosyalarını (.exe .dmg .zip .AppImage .deb, sbom.cdx.json) indirir ve | [[actions/audit|audit]] |
| `scripts/release.mjs` | Sürüm otomasyonu (tek giriş): sürüm düzeyini belirler, sürüm dosyalarını yazar, etiket kararını verir. | [[actions/release|release]], [[actions/versioning|versioning]] |
| `scripts/render-bench.mjs` | Renderer ölçümü: üretim derlemesini (minify kapalı: bileşen adları korunur) statik sunar, headless Chrome/Edge'i CDP ile sürer, | [[actions/performance|performance]] |
| `scripts/repo-meta-lib.mjs` | GitHub depo bilgisi (About) için saf mantık: ağ/gh çağrısı yok, test edilebilir. Kullanan: repo-meta.mjs, brain.mjs. | — |
| `scripts/repo-meta.mjs` | GitHub deposunun "About" bölümünü (açıklama, konu etiketleri) ve varsayılan etiket açıklamalarını .github/repo-meta.json'dan uygular. | — |
| `scripts/rollout-yml.mjs` | Kademeli yayın (B1): electron-updater güncelleme bildirimine (latest*.yml / beta*.yml) en üst düzey `stagingPercentage: N` yazar ya da kaldı | [[actions/ci-cd|ci-cd]] |
| `scripts/run-tests.mjs` | Test koşucusu: scripts/tests/*.test.{cjs,mjs} dosyalarını kendisi bulur, paralel çalıştırır, | [[actions/testing|testing]] |
| `scripts/runtime-watch.mjs` | Electron'un son kararlı sürümünü (onunla gelen Chromium ve Node.js dahil) resmî dizinden okur, package.json ile karşılaştırır. | — |
| `scripts/search-lag.cjs` | Büyük kökte ana süreç olay döngüsü gecikmesi: dosya listesi + metin araması + dosya adı araması sırasında ana süreç ne kadar tıkanıyor? | [[actions/performance|performance]] |
| `scripts/setup-signing.mjs` | Commit imzalama kurulumu (E7 hazırlığı): bu depo için ÖZEL, parolasız bir SSH imza anahtarı üretir ve yalnız BU deponun git ayarına yazar | [[actions/doc-sync|doc-sync]] |
| `scripts/size-report.mjs` | Boyut raporu (bilgi): bir klasörün toplam boyutunu iş özetine yazar; taban (scripts/size-baseline.json) varsa ve %5'ten fazla büyüdüyse uyar | [[actions/ci-cd|ci-cd]] |
| `scripts/smoke-ui.cjs` | Arayüz duman testi: derlenmiş uygulamayı (dist/) gizli bir Electron penceresinde açar ve çökme, yükleme hatası, | [[actions/qa-automation|qa-automation]] |
| `scripts/sprint-cadence.mjs` | Sprint otomasyonu (her Pazartesi): mevcut ve sonraki sprint milestone'larını oluşturur, süresi geçen | — |
| `scripts/ssh-live.cjs` | Gerçek OpenSSH'e karşı uzak çalışma alanı denetimi (yerel; CI'da koşmaz). Docker açıksa tek kullanımlık bir OpenSSH kapsayıcısı | [[actions/remote-ssh|remote-ssh]] |
| `scripts/ssh-testserver.cjs` | Yerel, tek kullanımlık OpenSSH test sunucusu (ssh-live.cjs ve e2e-live.cjs `E2E_ONLY=ssh` ortak kullanır). | [[actions/remote-ssh|remote-ssh]] |
| `scripts/sync-load.mjs` | Senkron sunucusu yük testi (D1): server/sync-server.mjs'i YEREL, rastgele portta başlatır (üretim sunucusuna bağlanmaz), N eşzamanlı istemci | [[actions/sync-deploy|sync-deploy]] |
| `scripts/sync-main.mjs` | main ile birleştirme ve bilinen çakışmaları otomatik çözme (kural ve gerekçe: docs/brain/actions/merge-conflicts.md) | [[actions/merge-conflicts|merge-conflicts]] |
| `scripts/template-fresh.mjs` | Şablon güncelliği: React/Flask şablonlarının bağımlılık aralıkları hâlâ yayımlanmış bir sürümle karşılanıyor mu? | — |
| `scripts/top-docs.mjs` | Üst belge senkronu: README.md ve SECURITY.md'deki türetilebilir bilgileri işaretli bloklarda günceller, | — |
| `scripts/triage.mjs` | Bulgu önceliklendirme: sağlık izleme, arayüz duman testi, QA kapıları ve statik denetim temel çizgisini TEK sıralı listede birleştirir. | [[actions/qa-automation|qa-automation]] |
| `scripts/ui-smoke.cjs` | Arayüz duman testi: Electron'u ayrı profille, ekran dışı pencerede açar (NOVA_HEADLESS=1) ve CDP ile Ajan Penceresi + Bağlayıcılar penceresi | — |
| `scripts/vault-hook.mjs` | Kasa (Obsidian) hook'ları: tur ortasında kasayı korur ve oturum başında açık işleri bağlama taşır. Kural: docs/brain/actions/obsidian.md | [[actions/obsidian|obsidian]] |
| `scripts/vault-lib.mjs` | Obsidian kasası bağlantı grafiği (saf, ağsız; test: scripts/tests/vault.test.cjs). | [[actions/brain-maintenance|brain-maintenance]], [[actions/obsidian|obsidian]] |
| `scripts/vault.mjs` | Obsidian kasası bağlantı sistemi: tüm md notlarını tek, bağlı bir grafikte tutar ve her turda kendini günceller. | [[actions/brain-maintenance|brain-maintenance]], [[actions/obsidian|obsidian]] |
| `scripts/vite-i18n-split.mjs` | Dil başına i18n parçalama (Vite eklentisi, build + dev). Kaynak biçimi değişmez: src/i18n/uiText*.ts içinde her anahtar { tr, en, de, ru, ar | [[actions/i18n|i18n]], [[actions/performance|performance]] |
| `scripts/watch-owner-check.mjs` | Sahip kontrolü (bilgi raporu, hiçbir şeyi değiştirmez): src/ dosyalarının aksiyon sahipliği dosya adına göre sezgiyle dağıtıldı. | [[actions/obsidian|obsidian]] |
