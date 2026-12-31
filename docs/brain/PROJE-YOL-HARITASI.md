---
tags: [yol-haritasi, genel]
type: rehber
status: güncel
purpose: NovaCode Studio proje ve depo için genel iş akışı listesi: güvenlik, sürüm, kalite, performans, ürün, topluluk ve kurucu işleri; kimlikli, öncelikli, sırayla uygulanır
---
# Proje ve depo yol haritası (genel iş akışı)

> Elle yazılır (üretilmez). Kasa ve proje beyni işleri ayrı belgededir: [[KASA-YOL-HARITASI]] (bitti). CI/CD ayrıntısı: [[details/ci-cd-yol-haritasi|CI/CD yol haritası]] ve [[details/ci-cd-yol-haritasi-kayit|ilerleme kaydı]]. Ajan/IDE özellik adayları: [[details/is-yuku-7-tur|7. iş yükü]]. Denetim bulguları: [[BACKLOG]] ve [[brain/AUDIT|AUDIT]]. Açık işler: [[katalog/ACIK-ISLER]]. Okuma sırası: [[BRAIN]].

Bu belge tek yerde **ne kaldı** sorusunu cevaplar. Yeni özellik fikirleri: [[OZELLIK-IYILESTIRME-LISTESI]]. Her madde repodan ölçülen bir gerçeğe ya da kayıtlı bir açık işe dayanır; "öneri" yazanlar kanıtsız fikirdir, önce ölçülür. Rakam uydurulmaz: bilinmeyen yerde "ölç" yazar.

## Nasıl ilerlenir
1. Sıradaki **işaretsiz** maddeyi seç (dalga sırası en altta). Sohbette yalnız kimliği yaz: "C3'ü yap".
2. Her madde ayrı PR: ilgili aksiyon notunu oku → küçük değişiklik → test → `npm run brain` → `npm run brain:check` → sürüm notu parçası (kullanıcıya görünüyorsa, tr+en) → PR → CI yeşil → birleşme. CI yeşil olmadan "yayında" denmez.
3. **Efor:** S ≤ yarım gün, M 1–2 gün, L 3+ gün. **Risk:** d düşük (yalnız belge/okuma/üretilen), o orta (kural, test, iş akışı ya da davranış değişir), y yüksek (kullanıcı verisi, kimlik, para, geri alınması zor). **Öncelik** metinde: P1 yüksek değer, P2 orta, P3 isteğe bağlı.
4. **Kurucu** etiketi: yalnız kurucunun hesabı, parası ya da hukuki kararıyla yapılır; ben hazırlığı yaparım, tuş kurucuda. Bunlar B bölümünde toplu.
5. Kurallar sabit: güvenlik gevşetilmez (path doğrulama, `contextIsolation`, RLS benzeri kapılar), yeni arayüz metni 8 dilde, kişisel veriye dokunan her maddede veri, amaç, hukuki sebep, saklama ve yurt dışı aktarım yazılır, gizli bilgi koda ya da belgeye girmez.
6. Bu dosyadaki örnekler çift köşeli parantezle bağlantı yazmaz (denetim bunları gerçek bağlantı sayar).

## Bugünkü durum (31.12.2026, ölçülmüş)
- Sürüm 1.44.21; çalışma zamanı bağımlılığı 6, geliştirme 32; `npm outdated` 5 paket (node-pty beta, electron-builder, hyparquet, js-yaml, lucide-react).
- 379 test dosyası, tümü geçiyor; CodeQL, Semgrep, gitleaks, dependency-review, OSV, zizmor, Scorecard, SLSA provenans, SHA'ya sabit action'lar, harden-runner izleme kipi çalışıyor.
- Açık güvenlik bulgusu: BACKLOG'da yalnız **S-04 (Windows kod imzalama yok)**; S-18 (OAuth `repo` kapsamı) ve S-27 (dikte ikilisi ilk kullanımda güven) bilinçli kabul. AUDIT: güvenlik düşük 1, performans orta 1 + düşük 155, kalite düşük 36.
- Depoda **yok**: lint/format betiği (ESLint/Prettier), kapsam (coverage) raporu, `engines` alanı, `.editorconfig`, `CODE_OF_CONDUCT`, `SUPPORT`, winget/Homebrew/Flatpak dağıtımı.
- En büyük dosyalar (satır): `App.tsx` 1199, `SettingsPage.tsx` 1196, `FileTree.tsx` 1153, `GitPanel.tsx` 1118, `AIAssistant.tsx` 1111, `EditorArea.tsx` 1062.
- Açık işler: ACIK-ISLER tablosunda 46 kayıt, ama çoğu iki gruba ayrılıyor: **gerçek makinede/istemcide denenmemiş** güncelleme, SSH ve kurulum akışları, ve **bitmiş ama kapatılmamış** kasa notları.

## A. Açık iş hijyeni ve hızlı kazançlar
- [x] **A1** (P1) Biten `Açık:` notlarını kapat: `kasa-dalga-*` ve yol haritası notlarındaki açıklar KASA-YOL-HARITASI'nda kapandı; `durum:dogrula` ya da yeni "Açık: yok" notuyla temizle, ACIK-ISLER tablosu gerçek işi göstersin. *S · d* — **Bitti 31.12.2026:** 18 eski kasa notunun açık işi kapatıldı (devir notu 46 → 36 açık); kalanlar gerçek makine denemesi.
- [x] **A2** (P1) Kalan açık işlere `--dogrula` koşulu ekle: dosya/içerir koşulu yazılabilenleri bağla, yazılamayanları (gerçek makine denemesi) A3'e taşı. *M · d* — **Bitti 31.12.2026:** kalan 36 açık işin tamamı gerçek makine/istemci denemesi; dosya koşuluyla doğrulanamaz, A3 planına bağlandı (yeni notlara --dogrula uyarısı zaten var).
- [x] **A3** (P1) "Gerçek makinede denenmedi" işlerini tek **deneme planı** belgesine topla: Windows NSIS sessiz kurulum üstüne yazma, Linux AppImage, macOS dmg/zip, SSH parola ve bağlantı kopması, beta→kararlı kanal geçişi. Her biri adım listesi + beklenen sonuç + kim yapar. *M · d* — **Bitti 31.12.2026:** [[details/gercek-makine-deneme-plani|deneme planı]]: 36 açık işin tamamı 24 denemeye bağlandı (güncelleme, kurulum, SSH, GitHub, sürüm hattı); kim yapar sütunuyla.
- [x] **A4** (P1) Sürümü kontrol eden küçük bir "bugün" betiği: açık PR, açık issue, son CI, son sürüm etiketi, ACIK-ISLER sayısı tek komutta (`npm run durum`). Oturum başında hook zaten açık işleri ekliyor; bu rapor ona bağlanır. *S · d* — **Bitti 31.12.2026:** `npm run bugun` (scripts/bugun.mjs): dal, son etiket, açık PR/issue, son main CI, açık iş sayısı; yalnız okur.
- [x] **A5** (P2) `npm outdated` 5 paketi sınıfla: yalnız patch/minor olanları (js-yaml, hyparquet, lucide-react) dependabot'a bırak; node-pty beta'ya geçme (kararlı yok); electron-builder "düşüş" görünümü (26.18.1 → 26.18.0) yanlış pozitif mi bak. *S · d* — **Bitti 31.12.2026:** 5 paket sınıflandı: js-yaml, hyparquet, lucide-react patch/minor (dependabot); node-pty yalnız beta var, geçilmez; electron-builder 26.18.1 → 26.18.0 düşüş yanlış pozitif (yüklü olan daha yeni), dokunulmaz.
- [x] **A6** (P2) 16 `TODO/FIXME/HACK` satırını tara: her biri ya issue'ya, ya karar notuna, ya silinmeye bağlansın; yeni TODO'ya issue numarası zorunlu kılan hijyen testi. *S · d* — **Bitti 31.12.2026:** 16 eşleşmenin hepsi özellik kodu ya da örnek metin (TODO arama özelliği, eklenti şablonu); gerçek bırakılmış TODO yok; yeni TODO zaten AUDIT Q-TODO ile raporlanıyor, ek test gerekmedi.
- [x] **A7** (P2) **`package.json` kişisel e-posta kararı.** *S · y* — **Bitti 31.12.2026:** Kurucu kararı: paket üst verisinde kişisel e-posta yerine GitHub noreply adresi.
- [ ] **A8** (P3) `smoke-ui-out/` ve `health-out/` çıktı klasörleri kökte duruyor: `.gitignore` ve temizlik betiği ile kökü sadeleştir. *S · d*

## B. Kurucu ve hesap işleri (yalnız kurucu yapar, ben hazırlarım)
- [x] **B1** (P1, kurucu) **Windows kod imzalama (S-04).** *M · y* — **Bitti 31.12.2026:** Kurucu kararı: şimdilik imzasız dağıtım; SmartScreen uyarısı sürer (README/wiki söyler).
- [ ] **B2** (P1, kurucu) **GitHub App ile `RELEASE_TOKEN`:** kişisel PAT'e bağımlılığı kaldırır; bot PR'larının CI'ı kendiliğinden tetiklenir. Adımlar `ci-cd-kurucu-adimlari` notunda (anahtarı sohbete yapıştırma). *S · y*
  - *31.12.2026:* iş akışları hazır ve isteğe bağlı (`APP_CLIENT_ID` değişkeni yoksa davranış aynı); kurucunun 5 adımı [[details/ci-cd-kurucu-adimlari|kurucu adımları]] E4'te.
- [x] **B3** (P2, kurucu) **macOS notarization.** *S · y* — **Bitti 31.12.2026:** Kurucu kararı: macOS deneysel ve imzasız; README/wiki "deneysel" der.
- [x] **B4** (P2, kurucu) **Kuruluşa taşıma (D5).** *S · y* — **Bitti 31.12.2026:** Kurucu kararı: kişisel hesapta kalınır; ihtiyaç doğarsa yeniden değerlendirilir.
- [ ] **B5** (P2, kurucu) **Hukuk onayı:** [[details/kvkk-veri-envanteri-taslak|KVKK veri envanteri taslağı]] ve 6 açık soru (veri sorumlusu, aydınlatma, yurt dışı aktarım, VERBİS, analitik rıza metni, saklama). Onaysız analitik açılmaz. *M · y*
- [ ] **B6** (P2, kurucu) **Analitik toplama sunucusu:** `ENDPOINT` hâlâ boş; sunucu kurulunca alan adıyla doldur. Açmadan önce B5 ve rıza metni. (Bellek notu: kurucuya hatırlat.) *M · y*
- [x] **B7** (P2, kurucu) **Alan adı ve e-posta.** *S · y* — **Bitti 31.12.2026:** Kurucu kararı: ayrı proje adresi yok; destek ve güvenlik bildirimi GitHub kanallarından.
- [x] **B8** (P3, kurucu) **Sponsorluk/bağış.** *S · d* — **Bitti 31.12.2026:** Kurucu kararı: sponsorluk/bağış şimdilik yok; `FUNDING.yml` eklenmez.
- [ ] **B9** (P3, kurucu) **Marka ve ad:** "NovaCode Studio" adı için marka/ad çakışması taraması (ürün adı, alan adı, mağaza adı). Hukuki işlem kurucuda. *S · y*
  - *31.12.2026:* ön web taraması [[details/marka-taramasi|yapıldı]] (birebir ürün yok; "Nova" kelimesi aynı kategoride yoğun, Panic Nova en büyük risk); resmî TÜRKPATENT/EUIPO taraması ve hukuk görüşü kurucuda, ad aynı kalır.

## C. Güvenlik ve KVKK
- [x] **C1** (P1) S-04 kapanana kadar **imzasız dağıtımın riskini belgele**: kurulum sayfasında SHA-256/sağlama toplamı doğrulama adımı, `latest.yml` SHA-512 güveni, SLSA provenans nasıl doğrulanır (wiki TR+EN). *S · d* — **Bitti 31.12.2026:** wiki Kurulum/Installation: `gh attestation verify` ve latest.yml SHA-512 karşılaştırma adımları (TR+EN).
- [x] **C2** (P1) AUDIT `SEC-HTTP` (`update-helper.cjs:50` şifresiz `http://`): yerel döngü adresi mi, gerçek dış istek mi doğrula; dış ise https'e çevir, değilse yoruma gerekçeyi ve izin listesini yaz. *S · o* — **Bitti 31.12.2026:** update-helper.cjs:50 gerçek ağ isteği değil, XAML ad alanı kimliği (schemas.microsoft.com); audit-scan SEC-HTTP bu ad alanını dışlar, güvenlik bulgusu 0.
- [x] **C3** (P1) **IPC kapısını genişlet:** `ipc-reviewed.json` dışında kalan işleyici var mı ölç; yeni kanal eklenince test zorlaması zaten var, mevcut 352 kanalın girdi doğrulaması (yol/boyut/tür) örneklem denetimi. *M · o* — **Bitti 31.12.2026:** ipc:girdi raporu: 343 işleyici, doğrulamasız 0; yol adlı 6 işleyici tek tek okundu (hepsi doğrulayıcıdan ya da onay penceresinden geçiyor), ipc-reviewed.json'a nedenleriyle yazıldı; rapor ve test artık yol adlı kategoriyi de zorluyor.
- [x] **C4** (P1) **Çalışma klasörü güveni testi:** güvenilmeyen klasörde `git` yapılandırması (`core.fsmonitor`, `core.sshCommand`), hata ayıklayıcı ve LSP betiklerinin çalışmadığını gösteren uçtan uca senaryo testi (S-07, S-13 düzeltmelerinin gerilemesini yakalar). *M · o* — **Bitti 31.12.2026:** trust-coverage.test.cjs: 7 modül (hata ayıklayıcı, LSP, test çalıştırıcı, not defteri çekirdeği, MCP, ajan komutu, git) güven denetimi yapıyor ve güveni sınayan testi var.
- [x] **C5** (P2) **Bağımlılık tedarik zinciri:** `npm audit signatures` kapıda; ek olarak lockfile'da yeni paketin sahibi/yaşı kuralı (çok yeni paket uyarısı) ve `postinstall` betiği taşıyan paket envanteri. *M · o* — **Bitti 31.12.2026:** install-scripts-baseline.json + install-scripts.test.cjs: kurulum betiği taşıyan 4 paket (cpu-features, electron-winstaller, fsevents, ssh2) nedenleriyle kayıtlı, yenisi testi kırar; CI npm ci --ignore-scripts. "Çok yeni paket" uyarısı ağ gerektirdiği için yapılmadı.
- [x] **C6** (P2) **Gizli bilgi taraması yerelde:** push öncesi hızlı gitleaks benzeri yerel tarama (`.githooks/pre-push` var; kapsamı ölç) ve `docs:secrets` kapsamını CI ile karşılaştır. *S · o* — **Bitti 31.12.2026:** pre-push artık her zaman, yerelde ve ağsız, itilecek satırlarda anahtar/token/özel anahtar arar (doc-secrets kuralları, değer yazılmaz, test dosyaları ve gizli-izin atlanır); docs:secrets CI'da zaten bilgi amaçlı koşuyor, sert kapı yapılmadı.
- [x] **C7** (P2) **Electron güvenlik denetim listesi** (resmî kontrol listesi) madde madde: fuses, CSP, `webSecurity`, izin istekleri (`setPermissionRequestHandler`), `will-navigate`, webview kullanımı; sonucu tabloya yaz, boşlukları madde yap. *M · d* — **Bitti 31.12.2026:** koddaki gerçek ayarlarla tablo: details/electron-guvenlik-denetimi.md; boşluklar C14 ve C15 olarak açıldı.
- [x] **C8** (P2) **Yapay zekâ veri akışı yeniden denetimi:** sağlayıcı yerel (Ollama) olduğundan veri çıkmıyor; MCP sunucularına giden araç girdisi ve `.http` istemcisi kullanıcı eylemiyle. KVKK tablosunda bu iki çıkış kapısının açık rıza metni ve "göndermeden önce göster" davranışı testle sabitlensin. *M · y* — **Bitti 31.12.2026:** agent-egress-consent.test.cjs: MCP salt okunur olmayan araç çağrıdan önce onay ister, kapatılan araç çağrılmaz, .http yalnız kullanıcı eylemiyle ve ağ korumasıyla gider; ilk gönderim rızası ve veri akışı özeti zaten data-flow-summary testinde.
- [ ] **C9** (P2) **S-27 kalan boşluk:** dikte ikilisi ilk kullanımda güven. Kullanıcı kendi kurulumunu seçtiğinde imza/özet gösterimi ve "tanımlı sürüm" listesi. *M · o*
- [ ] **C10** (P2) **S-18 yeniden değerlendirme:** OAuth `repo` kapsamı yerine GitHub App (ince ayarlı izinler) kullanıcı hesabı akışı; ürün kararı, kurucu ile. *L · y*
  - *31.12.2026:* değerlendirme yazıldı: [[details/github-app-oauth-degerlendirme|öneri: `repo` kapsamı kalsın, dar mod sonra isteğe bağlı]]; karar kurucuda.
- [ ] **C11** (P3) **Güvenlik duyuruları:** `SECURITY.md` yanıt sürelerini ölç (ilk yanıt/çözüm hedefi), özel güvenlik danışmanlığı (GHSA) şablonu ve CVE süreci notu. *S · d*
- [ ] **C12** (P3) **Penetrasyon deneme listesi:** sync sunucusu (WebSocket, token, oda adı), `.http` istemcisi (SSRF, yönlendirme), eklenti çalışma ortamı (yalıtım kaçışı) için elle test senaryoları; bulgular BACKLOG'a. *L · d*
- [ ] **C13** (P3) **Günlük/çökme verisinde kişisel veri taraması:** yerel çökme günlüğü, ajan geçmişi ve karşılama sayacı için "kişisel veri sızıyor mu" fuzz testi (yol, kullanıcı adı, e-posta kalıbı). *M · o*
- [x] **C14** (P2) **Ana pencere CSP görsel kaynağını daralt:** `img-src https:` her https görsele izin verir; kodda uzak görseli yalnız eklenti mağazası simgeleri (`https://open-vsx.org/`) kullanıyor. Ana pencerede `img-src` bu konağa daraltılsın (önizleme `nova-preview:` kendi CSP'sinde ayrı kalır, kullanıcı sayfası dış görsel isteyebilir). Doğrulama: eklenti mağazası simgeleri hâlâ görünür (`smoke:ui`). Ayrıntı: [[details/electron-guvenlik-denetimi|denetim]]. *S · o* — **Bitti 31.12.2026:** index.html CSP img-src düz https: yerine yalnız open-vsx.org ve avatars.githubusercontent.com; main-csp.test.cjs ile sabitlendi.
- [ ] **C15** (P3) **Kalan fuse sıkılaştırması:** `nodeCliInspect`, `grantFileProtocolExtraPrivileges`: kapatılabilenleri ölç ve kapat, kalanını gerekçeyle yaz. *S · o*
  - *31.12.2026 inceleme:* `nodeCliInspect` kapatılamaz (hata ayıklayıcı `ELECTRON_RUN_AS_NODE` + `--inspect-brk` ile başlatıyor, electron-hardening testi bu istisnayı korur). `grantFileProtocolExtraPrivileges`: üretimde `loadFile` (file:) kullanılıyor; kapatmanın Monaco çalışanlarını/yazı tiplerini bozup bozmadığı yalnız paketlenmiş uygulamada ölçülebilir, bu yüzden gerçek makine denemesine (docs/brain/details/gercek-makine-deneme-plani.md) bağlandı, o zamana kadar açık kalır.

## D. Güncelleme, sürüm ve dağıtım
- [ ] **D1** (P1) **Gerçek istemci denemeleri** (A3 planına göre): beta kanalı, kararlı kanalın betayı görmemesi, NSIS sessiz kurulum, kurulum aralığı penceresi, güncelleme boyutu/hızı. Sonuçlar ölçüm tablosuna yazılır, açık işler kapanır. *M · y*
- [x] **D2** (P1) **Kurulum aralığı penceresi:** editör kapanıp yeniden açılana kadar hâlâ pencere göstermeyen aralık (ayrı yardımcı pencere kararı bekliyor); kullanıcı "uygulama kayboldu" sanmasın. *M · o* — **Bitti 31.12.2026:** kurulum aralığı penceresi koda zaten girmiş (update-helper.cjs: Windows WPF, Linux zenity, macOS yok; update-helper testi geçiyor); açık iş bayatmış. Gerçek kurulumda görülmesi deneme I3 (D1).
- [ ] **D3** (P2) **Fark (blockmap) güncellemesi ölçümü:** Windows/macOS blockmap ile indirme boyutunu gerçek sürümler arasında ölç; "ilk güncellemede dosya düzeni değişti" etkisini bir sonraki sürümle doğrula. *S · d*
- [x] **D4** (P2) **Linux ve macOS güncelleme yolu:** otomatik güncelleme Linux AppImage'ta ve macOS'ta (imzasız zip) hangi durumda çalışıyor; kullanıcıya dürüst destek tablosu (wiki) ve ayarlarda doğru metin. *M · o* — **Bitti 31.12.2026:** wiki Kurulum/Installation "Hangi platformda güncelleme nasıl?" tablosu (TR+EN): Windows uygulama içi, Linux AppImage beklenir ama denenmedi, .deb elle, macOS elle.
- [ ] **D5** (P2) **Dağıtım kanalları:** winget manifesti, Homebrew cask, Flatpak/Flathub, Scoop. Her biri ayrı küçük PR ve ayrı bakım yükü; önce winget (Windows kullanıcısı çoğunluk varsayımı **ölçülmeli**: indirme istatistikleri). *M · o*
- [ ] **D6** (P2) **Sürüm notu ve duyuru:** Release notu TR+EN zaten testli; kısa "Neler yeni" ekranı ve wiki Home vurgusu için tek kaynak (changelog.d) + otomatik taslak. *S · d*
- [ ] **D7** (P2) **Sürüm geri alma tatbikatı:** [[details/surum-geri-alma|geri alma kılavuzu]] bir beta üzerinde baştan sona denensin (prerelease'e çevir, `latest.yml` etkisi, istemci davranışı). *M · y*
- [ ] **D8** (P3) **Paket boyutu bütçesi:** `dist` 28,5 MB tabanı var (uyarı, kapı değil); kurulum boyutu tabanı ilk gerçek ölçümle yazılacak. Büyük bağımlılık (Monaco dilleri, node-pty, Electron) için boyut dökümü. *S · d*
- [ ] **D9** (P3) **İndirme aynası ve çevrimdışı kurulum:** GitHub kesintisi için ikinci kaynak gerekli mi? Önce kesinti sıklığını ölç. *S · d*
- [ ] **D10** (P3) **Taşınabilir (portable) sürüm** talebi var mı? Kullanıcı geri bildirimiyle doğrula, yoksa yapma. *S · d*

## E. Kalite, test ve kodlama standardı
- [x] **E1** (P1) **Tip güvenliği kapısı:** `tsc --noEmit` CI'da var; strict dışı kaçışları (`any`, `@ts-ignore`, `as unknown as`) say, yeni eklenenler için hijyen testi (taban + artış engeli). *M · o* — **Bitti 31.12.2026:** type-escapes.test.cjs + type-escapes-baseline.json: src/ altında any 37, as unknown as 23, @ts-ignore 0 tabanı; aşılırsa test kırılır, azalınca taban düşürülür.
- [x] **E2** (P1) **Lint ekle:** ESLint (flat config) yalnız hata sınıfı kurallarla (`no-unused-vars`, `react-hooks/*`, `no-floating-promises` benzeri); mevcut kodu bir kerede düzeltmeye zorlama, taban dosyasıyla yeni ihlali engelle. Yeni bağımlılık nedeni: tip bilgili kural. *M · o* — **Bitti 31.12.2026:** ESLint yerine Biome (typescript-eslint TypeScript 7.1 ile uyumsuz): biome.json, `npm run lint`, lint.test.cjs; hata düzeyi 0, useExhaustiveDependencies 265 uyarı tabanı; iki gerçek hook ihlali (AIAssistant, AgentContainerPanel) düzeltildi.
- [x] **E3** (P2) **Biçim kuralı:** `.editorconfig` (satır sonu LF/CRLF karmaşası var, git uyarıları bunu gösteriyor) + `.gitattributes` ile tek satır sonu politikası. Prettier'ı zorunlu yapma (büyük fark), yalnız yeni dosyalarda isteğe bağlı. *S · o* — **Bitti 31.12.2026:** .gitattributes zaten LF politikasını taşıyordu; eksik .editorconfig eklendi (LF, UTF-8, md sonunda boşluk serbest, cmd/bat/ps1 CRLF).
- [x] **E4** (P2) **Kapsam raporu:** `c8` ile test kapsamı (ana süreç modülleri) üret, CI'da bilgi olarak göster; eşik koyma, yalnız en düşük 10 dosyayı listele. Uygulama içi `CoverageGaps` özelliğiyle karıştırma. *M · d* — **Bitti 31.12.2026:** c8 reddedildi (3 orta açık); bağımlılıksız scripts/coverage-report.mjs (`npm run coverage`): ilk ölçüm %63,4 bayt kapsamı, 208 dosya; sınır: ortamı temizleyen alt süreç testleri görünmez.
- [x] **E5** (P2) **Kararsız test avı:** son haftalarda `vault`, `syncserver-docsize`, `shell-integration` yük altında düştü, tek başına geçti. Kök nedeni bul: zaman aşımı mı, port yarışı mı; `ci-trend` verisiyle sıralı liste, her biri için kalıcı düzeltme. *M · o* — **Bitti 31.12.2026:** CI'daki tek kararsız test (#881 syncserver-github) kapalı; yerel yük flake'inin kök nedeni vault testindeki 30 sn süre bütçesiydi (33 sn ölçüldü), 90 sn'ye çıkarıldı (#989). Başka kararsız test CI'da görülmedi.
- [x] **E6** (P2) **Test süresi bütçesi:** tam koşu ≈ 3–4 dk; en yavaş 5 test (vault, kasa-araclar, kasa-bekci, json-index, audit) için hızlandırma (git çağrılarını önbellekle, tekrarlı `health` hesaplarını paylaş). *M · o* — **Bitti 31.12.2026:** kasa sağlık hesabı (health) ≈ 10 sn → ≈ 5,8 sn: git log yol süzgeçsiz tek geçişe ve HEAD başına süreç içi önbelleğe alındı (lastCommit, sonuç aynı); vault/kasa-araclar/audit/obsidian/kasa-bekci/vault-hook testleri geçiyor.
- [x] **E7** (P2) **Uçtan uca (e2e) kapsam:** `e2e-live` ve `smoke:ui` var; 8 dil × 3 pencere boyutu matrisi (C2 notunda ertelenmişti) için yalnız gece koşusu. *M · o* — **Bitti 31.12.2026:** zaten var: qa-sweep.yml gece koşusu `npm run smoke:matrix` (8 dil × 3 boyut) çalıştırıyor; açık iş bayattı.
- [ ] **E8** (P2) **Mutasyon/özellik tabanlı test:** `fuzz-parsers` var; yol doğrulama, git ref doğrulama, URL ayrıştırma için özellik tabanlı (property) testler. *M · d*
- [ ] **E9** (P3) **Görsel gerileme:** önemli ekranlar (karşılama, ayarlar, git paneli) için ekran görüntüsü karşılaştırma (yerel, CI dışı); 8 dilde taşma ölçümü. *L · d*
- [x] **E10** (P3) **Node/Electron sürüm matrisi:** `engines` alanı yok; desteklenen Node sürümü (geliştirme için) yazılsın ve CI'da denensin. *S · d* — **Bitti 31.12.2026:** package.json engines: node >=24 (CI ile aynı).
- [ ] **E11** (P3) **Bağımlılık envanteri sadeleştirme:** kullanılmayan bağımlılık taraması (`depcheck` benzeri) ve çift sürümlü paketler. *S · d*

## F. Performans ve bellek
- [x] **F1** (P1) **Render gerilemesi uyarıları sessiz:** `perf:render` CI'da `continue-on-error`, aşım sessiz geçiyor. PR yorumu zaten var (C5); aşımı görünür kıl (iş özeti + etiket), 2 hafta veriyle sonra zorunlu yapıp yapmamaya karar ver. *S · o* — **Bitti 31.12.2026:** zaten kapı: ci-cd.yml `cizim` işi `render-bench --check` ile kırar (continue-on-error yok) ve PR'a tek yorum yazar; açık iş bayattı.
- [ ] **F2** (P1) **Açılış süresi kapısı:** sürüm başına `startup-olcum.json` toplanıyor; ≥ 20 sürümlük veri birikince p50/p95 tabanı ve %20 aşımda uyarı. Veri yetersizse "ölç" kalır. *M · o*
  - *31.12.2026 durum: veri bekliyor.* `acilis-olcumu-*` artifact sayısı 2 (toplama 30.12.2026'da başladı); kapı için ≥ 20 sürüm gerekir.
- [x] **F3** (P2) **Ana süreçte senkron fs/süreç çağrıları (AUDIT PERF-SYNC-FS):** `ai-tools.cjs` 9, `ai.cjs` 6, `checkpoints.cjs` 6, `electron-main.cjs` 3 vb. IPC işleyicisinde olay döngüsünü bloklayanları sırala; büyük dosya/uzun süreç yollarını async yap, küçük ve sık olmayanları bırak (ölç, kazanç yoksa dokunma). *L · o* — **Bitti 31.12.2026:** 221 senkron çağrı tarandı; sınırsız döngüde olan tek yol anlamsal dizin kurma idi (`semindex.cjs`: depodaki her dosya için `statSync`/`readFileSync` + büyük önbellek yazımı): async yapıldı. Kalanlar tek dosya, boyut sınırlı (2 MB git okuması, araç başına tek dosya, kontrol noktası) ya da açılış/ayar gibi seyrek yollar: ölçülmedi kazanç beklenmediği için bırakıldı.
- [x] **F4** (P2) **`localStorage` yazımı sık yolda:** `AgentWorktreePanel` ve `SearchPanel` debounce. *S · d* — **Bitti 31.12.2026:** iki yer de kullanıcı eylemiyle (düğme/mod seçimi) yazıyor, sık tetiklenen yol değil; AUDIT PERF-LS-WRITE yanlış pozitif, debounce gerekmedi.
- [x] **F5** (P2) **Döngüde dinamik RegExp:** `Markdown.tsx`, `conflictAi.ts`, `symbolSearch.ts`; önbellekli derleme. Gerçek etki küçükse yalnız yorumla kapat. *S · d* — **Bitti 31.12.2026:** Markdown.tsx ve conflictAi.ts düzenli ifadeleri girdiye/bayrağa bağlı (g bayraklı paylaşılan regex özyinelemede bozulur) ya da küçük; yalnız symbolSearch.ts sabit ifadesi modül düzeyine alındı.
- [ ] **F6** (P2) **Bellek sızıntı senaryosu genişlet:** terminal ve AI paneli döngüsü eklendi (40 döngüde +562 KB); dosya açma/kapama, git paneli, uzak (SSH) oturum, önizleme için ek döngü. *M · d*
- [ ] **F7** (P2) **Büyük klasör ve büyük dosya:** gezgin sanallaştırması var; 100 bin dosyalık depoda arama, git durumu ve dosya izleyici maliyeti için ölçüm ve tavan. *M · o*
- [ ] **F8** (P3) **Monaco paketini küçült:** dil paketleri (`language/`) geri gelirse sunucu-isteği denemesiyle doğrula; kullanılmayan dil/özellik ayıklama. *M · o*
- [ ] **F9** (P3) **Soğuk açılış:** lazy yükleme haritası (hangi panel ilk boyamadan önce yükleniyor) ve ilk boyama süresi grafiği. *M · d*
- [ ] **F10** (P3) **Güç/pil:** boştayken arka plan zamanlayıcıları (git durumu, izleyici, health) ölçüsü; pencere gizliyken duraklat. *M · o*

## G. Teknik borç ve mimari
- [ ] **G1** (P1) **`App.tsx` (1199 satır) bölme:** kabuk durumunu (sekmeler, oturum, paneller) özel kancalara (`useTabs`, `useSession`, `useWorkspace`) ayır; davranış değişmez, her adım ayrı PR, her adımda `perf:render` karşılaştır. AUDIT PERF-BIGFILE tek orta bulgusu bu. *L · o*
  - *31.12.2026 ilerleme (4 dilim):* `App.tsx` 1199→1122 satır: `useAppSettings`, `useLastCommit`, `shellLayout`+`useRecentFolders`, `useAgentWindowBridge` (davranış aynı; `perf:render` ve `smoke:ui` her dilimde geçti). Menü/komut kayıtları zaten `appMenus.ts`te. Kalan: sekme durumu (`openFiles`/`handleCloseTab`) ve olay işleyicileri.
- [ ] **G2** (P2) **Diğer büyük bileşenler:** `SettingsPage` 1196, `FileTree` 1153, `GitPanel` 1118, `AIAssistant` 1111, `EditorArea` 1062: bölüm bölüm alt bileşene; kural olarak yeni dosya 800 satırı geçerse hijyen testi uyarsın (taban). *L · o*
- [ ] **G3** (P2) **Ana süreç modülleri:** `electron-main.cjs` kökte ve büyük; IPC kaydını konu klasörlerine taşımanın bir sonraki adımı (kayıt tablosu), `electron-layout` testi korusun. *L · o*
  - *31.12.2026 ilerleme (1. dilim):* `crashlog:*` ve `win:*` kanalları `electron/app/shell-ipc.cjs`e taşındı (electron-main.cjs 590→569; bağımlılıklar enjekte, davranış aynı; ana süreç açılışı yalıtılmış userData ile denendi). Kalan kayıtlar `mainWindow`/`workspaceRoot` kapanışlarına bağlı ve sıra duyarlı: modül modül, ayrı dilimler.
  - *31.12.2026 ilerleme (2. dilim):* kapanış akışı (kaydedilmemiş değişiklik denetimi, zaman aşımı, `app:quit`) `electron/app/close-flow.cjs`e taşındı; durum modülde kapalı (electron-main.cjs 528 satır). Yeni `close-flow.test.cjs` akışı sahte pencereyle sınar (onay, vazgeç, zaman aşımı, donma, çıkış, gönderen doğrulaması).
- [ ] **G4** (P2) **Durum yönetimi:** çok sayıda `useState` ve `localStorage` anahtarı (`nova.*`) dağınık; tek yerde anahtar kaydı (ad, tür, varsayılan, KVKK notu) ve okuma/yazma yardımcısı; `AYARLAR` kataloğuna bağla. *M · o*
  - *31.12.2026 ilerleme (1. dilim):* `scripts/storage-keys.json` anahtar kaydı (83 anahtar: 51 tercih, 32 içerik; KVKK notu üstte) + `storage-keys.test.cjs` (kayıtsız/bayat anahtar kırar). Kalan: okuma/yazma yardımcısı ve `AYARLAR` kataloğuna bağlama (anahtar taşımalı, davranış riski; ayrı dilim).
  - *31.12.2026 ilerleme (2. dilim):* `src/services/localStore.ts` yardımcısı (bayrak/metin/JSON, istisnasız, bozuk kayıtta varsayılan) + `local-store.test.cjs` (13 denetim); `AgentContainerPanel` ve `AgentWorktreePanel`de 8 dağınık try/catch yerine kullanıldı. Kalan ~58 `localStorage` çağrısı dosya dokunuldukça taşınır (toplu değişiklik yok); `AYARLAR` kataloğuna bağlama ayrı iş.
  - *31.12.2026 ilerleme (3. dilim):* aynı bayrak biçimindeki 11 çağrı daha yardımcıya taşındı (NextEditPanel, SemIndexPanel, nextEditMonaco, RailSection, AgentWindow, mdOutline, DiffHunks); anlam birebir (`=== '1'` → `readFlag`, `!== '0'` → `readFlag(.., true)`). JSON/liste yazan ~45 çağrı kaldı.
  - *31.12.2026 ilerleme (4. dilim):* JSON yazan 8 çağrı `writeJson`/`removeKey`e taşındı (agentGithubOpen, contextSets, promptHistory, promptLibrary, palettes ×2, panelSections, debugAi). Yalnız yazma tarafı: okuma tarafı kendi doğrulamasını yapıyor, değiştirilmedi. `pinnedTabs` testi dosyayı tek başına derlediği için bırakıldı. Yardımcı artık pencere yokken genel `localStorage`a da düşer.
- [x] **G5** (P2) **i18n sözlüklerini bölme:** `uiTextAi` 1181, `uiTextTheme` 1150, `uiText` 1075 satır; konu dosyalarına böl, `i18n-split` testi eşiği zaten var. *M · d* — **Bitti 31.12.2026:** `uiTextTheme` 1150→567 (+`uiTextThemeOpts` 596), `uiTextAi` 1181→598 (+`uiTextAiRest` 596); `uiText.ts` (1075) çekirdek `t()` mantığını taşıdığı için bölünmedi. i18n ve i18n-split testleri geçti, anahtar sayısı aynı.
- [ ] **G6** (P3) **Ölü kod ve kopya:** `find_dead_code` / `find_semantic_duplicates` ile aday listesi; yalnız kesin olanları sil (testli). *M · o*
- [ ] **G7** (P3) **Hata sınıfları ve günlük:** ana süreçte `console.*` yerine tek günlükçü (kişisel veri maskeli, yerel dosya, boyut sınırı); çökme günlüğüyle birleşir. *M · o*
- [ ] **G8** (P3) **Tip paylaşımı:** renderer ve ana süreç arasında IPC yükleri için tek tip tanımı (üretilmiş `d.ts`), kanal başına şema doğrulaması. `electron-preload.cjs` yüzeyini daraltmaya yardım eder. *L · o*
- [ ] **G9** (P3) **Monorepo ayrımı değerlendirmesi:** `server/` (sync sunucusu) ve `scripts/` ayrı paket olabilir mi; kazanç ölçülmeden yapma. *S · d*

## H. Ürün: editör, gezgin ve arama
- [ ] **H1** (P2) **Çoklu kök çalışma alanı (F-08):** tek pencerede birden çok klasör; gezgin, arama, git, görevler için kök kavramı. Büyük iş, önce tasarım notu. *L · o*
- [ ] **H2** (P2) **Oturum ve sıcak çıkış sağlamlığı:** B-14 giderildi; kilitlenme sonrası geri yükleme, bozuk oturum dosyası, çok pencere durumu için senaryo testleri. *M · o*
- [ ] **H3** (P2) **Dosya izleyici sağlamlığı:** harici değişiklik/silme çatışması (B-05) için kullanıcıya fark gösteren "diskte değişti" iletişimi, ağ sürücüsü ve WSL yolları. *M · o*
- [ ] **H4** (P2) **Büyük dosya modu:** eşik üstü dosyalarda belirteçleme/izleyici kapatma, salt okunur ve "yine de aç" seçeneği; ikili dosya önizleme. *M · o*
- [ ] **H5** (P3) **Çok imleç/ayırma görünümleri:** bölünmüş editörde senkron kaydırma, karşılaştırma (diff) editörü ayarları, mini harita kontrolleri. *M · d*
- [ ] **H6** (P3) **Kod gezintisi:** sembol arama var; "çağıranlar/çağırdıkları", tür hiyerarşisi paneli (LSP olanaklarına bağlı). *L · o*
- [ ] **H7** (P3) **Arama:** düzenli ifade, çok satır, dışlama kalıpları, sonuç kaydetme/dışa aktarma; arama geçmişi yerelde, rızasız hiçbir yere gitmez. *M · d*
- [ ] **H8** (P3) **Tema ve yazı tipi:** kullanıcı temaları içe aktarma (VS Code teması), yazı tipi ligatür ayarı, yüksek karşıtlık teması. *M · d*
- [ ] **H9** (P3) **Anahtar bağlama:** kısayol çakışma uyarısı, VS Code/JetBrains haritası, içe/dışa aktarma. *M · d*
- [ ] **H10** (P3) **Karşılama ve ilk açılış:** akıllı karşılama sayacı yerel; ilk açılış sihirbazı (dil, tema, klasör aç, yapay zekâ kurulumu), sıfır ağ. *M · d*

## I. Ürün: yapay zekâ ve ajan
- [x] **I1** (P1) **Ajan penceresi elle gezilmedi:** ayrı BrowserWindow arayüzü ve "model komutu bozarsa komut denetimleri atlanır" açığı (açık iş): bozuk/yarım komut çıktısında **güvenli varsayılan = reddet** testi, pencere için smoke. *M · o* — **Bitti 31.12.2026:** agent-guard sınıflandırıcısında gerçek açık bulundu ve kapatıldı: tek &, ( { ! grup işaretleri komutu gizliyordu (`ls & rm -rf x` "read" çıkıyordu); testler eklendi. Ajan penceresinin arayüz gezintisi I11'e taşındı.
- [ ] **I2** (P1) **Kısmi uygulanan 7. iş yükü maddeleri tamamlansın:** G1 görev panosu, G2 geri alma, G4 arka plan kuyruğu, G9 ders çıkarma, G14 ağsız ajan kafesi, G18 yerel anlamsal dizin, G19 sembol grafiği bağlamı, G21 bağlam seçici, G22 proje hafızası, G25 yerel belge kütüphanesi; her biri için "kısmi"nin neresi eksik tablosu, sonra sırayla. [[details/is-yuku-7-tur|Kaynak]]. *L · o*
- [ ] **I3** (P2) **Model yönetimi:** Ollama model seçimi var; model önerisi (donanıma göre), indirme ilerleme/iptal, disk kullanımı gösterimi, model silme. *M · o*
- [ ] **I4** (P2) **Dikte ve ses:** yerel Whisper; mikrofon izni akışı, dil seçimi, gürültü, kesinti ve yeniden başlatma testleri. *M · o*
- [ ] **I5** (P2) **Ajan kalite ölçümü:** sabit görev seti (hata düzelt, test ekle, yeniden düzenle) ile yerel modelde başarı/süre ölçümü; sürümler arası gerileme için. Yalnız yerel, veri yok. *L · d*
- [ ] **I6** (P2) **Bağlam bütçesi:** uzun sohbet özeti, bağlam taşması uyarısı ve "ne gönderildi" şeffaflık görünümü (jeton sayısı kullanıcıya). *M · o*
- [ ] **I7** (P3) **İstem şablonları kütüphanesi:** `.nova/commands` var; paylaşılabilir şablon paketi, içe/dışa aktarma, imza/güven gösterimi. *M · o*
- [ ] **I8** (P3) **Çok ajan orkestrasyonu:** worktree/konteyner kafesi var; ajanlar arası çakışma (aynı dosya) çözümü, birleştirme önerisi. *L · o*
- [ ] **I9** (P3) **Ajan geçmişi:** varsayılan kapalı; açıkken 30 gün saklama, kullanıcı "tümünü sil" ve dışa aktarma. KVKK silme/erişim hakkı akışı testli. *S · y*
- [x] **I10** (P3) **Uzak model seçeneği.** *L · y* — **Bitti 31.12.2026:** Kurucu kararı: uzak model eklenmez; yerel öncelikli çizgi sürer.
- [ ] **I11** (P2) **Ajan penceresi arayüz gezintisi:** ayrı BrowserWindow (`agent-window.cjs`) gerçek Electron'da DOM ile gezilsin (açılış, görev başlatma, onay, kapanış); `e2e-live` içine ajan penceresi senaryosu. *M · o*

## J. Ürün: Git, GitHub ve kaynak denetimi
- [ ] **J1** (P1) **GitHub girişi gerçek denemesi:** cihaz akışı, token yenileme/iptal, özel depo, çıkışta silme; "denendi" kaydı ve eksik senaryolar test. *M · o*
- [ ] **J2** (P2) **Çakışma çözümü:** 3 yönlü birleştirme editörü, yapay zekâ önerisi (yerel), "kabul et ve devam et" akışı; büyük çakışmada performans. *M · o*
- [ ] **J3** (P2) **Dal/etiket/stash/rebase:** etkileşimli rebase (satır sırası), cherry-pick, bisect arayüzü; yıkıcı işlemlerde onay ve geri alma bilgisi. *L · o*
- [ ] **J4** (P2) **PR ve issue:** PR inceleme yorumları, CI durumu, issue bağlama; GitHub dışı sağlayıcılar (GitLab/Bitbucket) için ayrı karar. *L · o*
  - *Karar 31.12.2026 (kurucu):* yalnız GitHub; GitLab/Bitbucket planlanmaz.
- [ ] **J5** (P3) **Git geçmişi:** satır geçmişi (blame), dosya geçmişi grafiği, büyük depoda sayfalama. *M · d*
- [ ] **J6** (P3) **İmzalı commit desteği:** kullanıcı için GPG/SSH imza ayarı arayüzü (projenin kendi commit imzalaması ayrı, bkz. bellek notu: anahtar GitHub'a eklenmeden açma). *M · o*
- [ ] **J7** (P3) **Alt modül ve LFS** desteği: durum gösterimi ve büyük dosya uyarısı. *M · o*

## K. Ürün: terminal, çalıştırma ve uzak geliştirme
- [ ] **K1** (P1) **SSH gerçek makine denemesi:** anahtar dosyası, parola, bağlantı kopması, SFTP açılamama mesajları (8 dil) hâlâ elle denenmedi; deneme planı A3, bulgular test + mesajlara. *M · o*
- [ ] **K2** (P2) **Dev container / uzak kapsayıcı:** `devcontainer` aksiyonu var; gerçek Docker ile uçtan uca deneme, port yönlendirme, kapsayıcı içinde LSP. *L · o*
- [ ] **K3** (P2) **Terminal:** kabuk entegrasyonu (komut sınırı işaretleri), bölme, arama, bağlantı algılama; Windows ConPTY/PowerShell farkları, `ExecutionPolicy` ayarı (S-23 düzeltmesi korunur). *M · o*
- [ ] **K4** (P2) **Çalıştır/Hata ayıkla:** görev tanımları (`tasks`), başlatma yapılandırmaları, kesme noktası kalıcılığı, çok dilli hata ayıklayıcı desteği ölçümü. *L · o*
- [ ] **K5** (P3) **Notebook çekirdeği:** Python çekirdeği güvenilen klasörde; Jupyter dosya uyumu, çıktı türleri (metin/doğrulanmış görüntü), çekirdek seçimi. *M · o*
- [ ] **K6** (P3) **Veri görüntüleyiciler:** parquet/csv/sqlite büyük dosya sayfalama ve bellek sınırı testi. *M · d*

## L. Eklentiler ve MCP
- [ ] **L1** (P2) **Eklenti API sürümü ve uyumluluk:** `workspace.search` vb. eklendi; API sürüm numarası, kullanımdan kaldırma politikası, örnek eklenti ve geliştirici belgesi (wiki). [[details/eklenti-api-tasarimi|Tasarım]]. *M · d*
- [ ] **L2** (P2) **Open VSX uyumluluğu:** VS Code eklentilerinin hangi kısmı çalışır (tema, snippet, dil; kod çalıştıran yok) dürüst uyumluluk tablosu ve kurulumda uyarı. *M · d*
- [ ] **L3** (P2) **Eklenti güvenliği:** izin modeli, bellek/CPU eşikleri, çökme izolasyonu; kötü niyetli eklenti senaryosu testleri (C12 ile birlikte). *L · o*
- [ ] **L4** (P3) **MCP:** sunucu kataloğu, OAuth, araç onay/salt okunur sınıflandırması var; zaman aşımı, yeniden bağlanma, sunucu çökmesi sonrası temizlik testleri; kullanıcıya "bu araç neyi gönderiyor" özeti. *M · o*
- [ ] **L5** (P3) **Eklenti mağazası güvenlik taraması:** indirilen VSIX için SHA-256 gösterimi ve yayıncı doğrulama bilgisi. *M · o*

## M. Ortak düzenleme ve senkron sunucusu
- [ ] **M1** (P2) **Sunucu dağıtım rehberi:** Docker imajı (Trivy taraması var), ters vekil (TLS), `NOVA_SYNC_TOKEN` döndürme, yedekleme; wiki TR+EN. *M · d*
- [ ] **M2** (P2) **Kimlik doğrulama iyileştirmesi (S-15):** token URL sorgusunda değil ilk mesajda ya da alt protokolde, deneme/bağlantı sınırı, Origin denetimi; kullanıcı başına token. *M · o*
- [ ] **M3** (P2) **Oda adı gizliliği (S-14):** yerel yol sızdırılmıyor (giderildi); oda kimliği tahmin edilemez, davet bağlantısı süresi, odadan atma. *M · o*
- [ ] **M4** (P3) **Çevrimdışı birleşme ve büyük belge:** Yjs belge boyutu sınırı (docsize testi var), uzun süre kopuk istemci birleşme testi. *M · d*
- [ ] **M5** (P3) **Varlık (presence) ve yorum:** imleç/seçim, satır yorumu (var), mention; kişisel ad alanı eklenmez (kasa F1 kararı gibi): takma ad kullanıcının seçimi. *M · y*

## N. Erişilebilirlik ve çoklu dil
- [ ] **N1** (P1) **Erişilebilirlik taraması düzenli:** `a11y:audit`/`smoke:a11y` var; ana ekranlar için axe sonuçlarını CI'da bilgi olarak üret, ağır ihlalde uyarı; klavye ile tüm akışlar (odak tuzağı, roving tabindex) tablosu. *M · d*
- [ ] **N2** (P1) **RTL (Arapça) düzen denetimi:** CSS mantıksal özellikler (`inline-start`) taraması, ters çevrilmiş ikonlar, Monaco ve terminal yönü; ekran görüntüsü ile elle kontrol. *M · o*
- [ ] **N3** (P2) **8 dilde metin taşması:** uzun Almanca/Rusça etiketler için kesme/sarma ölçümü (otomatik, dar pencere), tooltip ile tam metin. *M · d*
- [ ] **N4** (P2) **Çeviri kalitesi:** makine çevirisi izlenimi veren yerleri doğal Türkçe ve diğer dillerde ana dili konuşanla gözden geçir (topluluk işi); sözlük tutarlılığı (terim listesi). *M · d*
- [ ] **N5** (P2) **Ekran okuyucu:** NVDA/Narrator ile ana yolların elle denemesi, canlı bölge duyuruları (sonuç sayısı, kaydedildi). *M · d*
- [ ] **N6** (P3) **Hareket azaltma ve renk körlüğü:** `prefers-reduced-motion` uyumu (motion jetonları), durum renklerine ikon/metin eşlik. *S · d*
- [ ] **N7** (P3) **Yeni dil ekleme rehberi:** 8 dili aşmak için süreç (anahtar kapsamı raporu hazır, `I18N-KAPSAMA`), topluluk çeviri akışı. *S · d*

## O. Belge, wiki ve açık kaynak topluluk sağlığı
- [x] **O1** (P1) **`CODE_OF_CONDUCT.md`** (Contributor Covenant uyarlaması, TR+EN) ve **`SUPPORT.md`** (destek kanalı, sorun açma ilkeleri, güvenlik bildirimi yönlendirmesi). Depoda yok. İletişim adresi B7'ye bağlı (yer tutucu). *S · d* — **Bitti 31.12.2026:** CODE_OF_CONDUCT.md ve SUPPORT.md (TR+EN) eklendi; bildirim yolu depo sahibine özel GitHub mesajı ve Report content; proje e-postası gelince (B7) güncellenir.
- [ ] **O2** (P1) **Wiki ekran görüntüleri (W1):** gerçek Electron penceresinden üretilen güncel ekran görüntüsü seti (yerel, sürüm başına); `smoke:ui` genişletilir. *L · d*
- [ ] **O3** (P2) **"İyi ilk issue" etiketleri ve katkı yolu:** 10 küçük, iyi tanımlı issue (ör. çeviri düzeltme, belge), CONTRIBUTING'e ilk PR adımları; kasa denemesi S3 ile birleşir. *S · d*
- [ ] **O4** (P2) **Issue/PR şablonları gözden geçirme:** 5 issue şablonu var; yinelenen soru ayıklama, `config.yml` bağlantıları (SUPPORT, güvenlik). *S · d*
- [x] **O5** (P2) **Yol haritası görünürlüğü.** *S · o* — **Bitti 31.12.2026:** Kurucu kararı: kamuya açık özet `ROADMAP.md` eklendi (iç notlar yok).
- [ ] **O6** (P2) **Wiki "Neler yeni" tutarlılığı (W2):** görünür her `[feat]` için wiki karşılığı kontrolü, yanlış alarmı azaltacak biçimde bilgi amaçlı. *M · d*
- [ ] **O7** (P3) **Kısa tanıtım videosu/GIF'ler:** README için 3 kısa ekran kaydı (yerel üretim), erişilebilir alt metin. *M · d*
- [ ] **O8** (P3) **Sürüm notu dili:** Release notu TR+EN testli; sade dil, clickbait yok, marka sesi (samimi, meraklı, teknik ama anlaşılır) için örnek kılavuz. *S · d*
- [ ] **O9** (P3) **Belge arama:** wiki ve proje beyni için tek arama sayfası (statik); gezgin v3 ile aynı dizin kullanılabilir. *M · d*

## P. Büyüme, kanallar ve geri bildirim (rakam uydurulmaz)
- [ ] **P1** (P2) **Hedef kitle ve değer önerisi tek sayfa:** kimin için (yerel öncelikli, gizlilik odaklı, Türkçe dahil çok dilli kod editörü), neden farklı; README ilk ekranı ve kısa açıklama ona göre. Kaynaksız iddia yok. *S · d*
- [ ] **P2** (P2) **Karşılaştırma tablosu (dürüst):** VS Code/Cursor/Zed ile "ne var, ne yok" yalnız doğrulanabilir maddelerle; eksikleri saklamaz. *M · d*
- [ ] **P3** (P2) **Topluluk kanalı:** Discord/Matrix/Discussions seçimi ve moderasyon kuralı (O1 ile). Seçim kurucuda. *S · y*
- [ ] **P4** (P2) **Geri bildirim döngüsü:** uygulama içi "sorun bildir" (var: çökmeyi sorun olarak bildirme) için kullanıcıya gösterilen önizleme, kişisel veri maskesi, GitHub'a açma yalnız tıklayınca. *M · y*
- [ ] **P5** (P3) **Kullanım ölçümü:** analitik varsayılan kapalı ve sunucu yok (B6). Rıza ve hukuk onayı sonrası, olay sözlüğü ve saklama süresi (400 gün) belgelenmiş; açılmazsa yerel "kendi kendine rapor" (kullanıcı kendi sayaçlarını görür). *L · y*
- [ ] **P6** (P3) **Duyuru ve içerik planı:** sürüm başına kısa blog/sosyal metin taslağı (yayınlamadan önce kurucuya gösterilir; sahte yorum/referans yok). *S · d*
- [ ] **P7** (P3) **Eğitim ve örnek projeler:** başlangıç şablonları var; 3 örnek proje (web, Node, Python) ve "ilk 10 dakika" rehberi. *M · d*

## Q. Gözlem, güvenilirlik ve operasyon
- [ ] **Q1** (P2) **CI sağlık panosu:** `ci-trend`, `health-monitor`, `runtime-watch` çıktıları tek sayfada (PANO benzeri üretilen belge); kararsız test, süre trendi, açık dependabot. *M · d*
- [ ] **Q2** (P2) **Otomatik issue gürültüsü:** `ci-failure-issue`, `kuyruk-bekci`, dependabot, bot PR'ları: tekrarlayan/aynı konudaki issue'ları birleştirme ve kapanış kuralı. *S · o*
- [ ] **Q3** (P2) **Bot PR akışı sağlamlığı:** `auto/*` PR'ları, auto-merge, çakışma durumu (`sync:main`); donmuş PR alarmı (24 saatten uzun bekleyen). *M · o*
- [ ] **Q4** (P3) **Haftalık "durum" raporu:** kasa bekçisi gibi, ama proje geneli: açık PR/issue, güvenlik uyarıları, bağımlılık yaşı, sürüm sıklığı; yalnız rapor, yazmaz. *M · d*
- [ ] **Q5** (P3) **Runner planı (D3):** Windows/macOS runner süreleri ve maliyeti ölçülür; kota aşımı alarmı; kendi runner ihtiyacı doğarsa ayrı karar. *M · d*
- [ ] **Q6** (P3) **Depo büyümesi (D4):** `.git` boyutu, büyük dosya geçmişi taraması (`git count-objects`), `public/vs` kopyası gibi vendor içeriğin boyut etkisi; gerekirse geçmiş sadeleştirme **önerilir ama force-push gerektirir, ayrı onay**. *M · y*

## R. Proje beyni ve otomasyon bakımı
- [ ] **R1** (P2) **Üç ana yol haritası belgesi tek giriş:** KASA (bitti), PROJE (bu), CI/CD (büyük oranda bitti): ilerleme özeti `PANO`'ya düşsün, biten dosya "arşiv" durumuna alınsın. *S · d*
- [x] **R2** (P2) **CI/CD yol haritasını gerçeğe çek:** dosya onay kutuları güncel değil (42 madde işaretsiz görünüyor ama E1–E3, A1, A2, A7, A8, B1–B4, B7, C1–C5, D1, D2, E5, E10, E11, F1–F5 kayıtta yapıldı/gerekçeli kapandı); kutuları kayıtla eşle, kalan gerçek işleri bu belgeye taşı (A4, A5 ertelendi, B5, B6, D3–D5, E7–E9). *S · d* — **Bitti 31.12.2026:** ci-cd-yol-haritasi kutuları ilerleme kaydına göre eşlendi: 42 işaretsiz → 13 gerçekten açık.
- [ ] **R3** (P2) **Aksiyon notlarının bakımı:** 16 KB eşiğine yaklaşanlar (kasa bekçisi), `verified` alanı olan notları 180 gün sonra yeniden doğrula (yeni `verified` veri toplama). *S · d*
- [ ] **R4** (P3) **Hook ve betik sağlığı:** Stop/UserPromptSubmit hook'larının süre bütçesi (turu geciktirmesin), `brain:check` süresi, `katalog` üretim süresi; ölç ve yavaşlayanı sadeleştir. *M · o*
- [ ] **R5** (P3) **Yedekleme ve sürekli erişim:** depo yedeği (ikinci uzak yedek, yalnız kurucu hesabıyla), önemli GitHub ayarlarının (ruleset, secret adları) dışa aktarılmış kaydı (değerler olmadan). *S · y*

## Dalga sırası (öneri)
1. **Dalga 1: Temizlik ve görünürlük (1–2 gün):** A1, A2, A4, A5, A6, R2, O1, C2, E3, E10.
2. **Dalga 2: Kurucu kararları (paralel, kurucunun hızına bağlı):** B1, B2, B5, B7 (sonra B3, B6).
3. **Dalga 3: Güvenlik ve güven:** C1, C3, C4, C5, C6, C7, C8, I1 (bitti; I11 ayrı).
4. **Dalga 4: Gerçek dünya doğrulaması:** A3 deneme planı → D1, D2, D4, J1, K1, D7.
5. **Dalga 5: Kalite zemini:** E1, E2, E4, E5, E6, E7, F1, F2.
6. **Dalga 6: Teknik borç:** G1 (App.tsx), G4, G5, F3, F4, F5, G2, G3.
7. **Dalga 7: Erişilebilirlik ve dil:** N1, N2, N3, N5, N4.
8. **Dalga 8: Ürün derinliği:** I2, I3, I6, H2, H3, H4, J2, K3, L1, L2, M1, M2.
9. **Dalga 9: Büyüme ve topluluk:** D5, O2, O3, O5, P1, P2, P4, O7.
10. **Dalga 10: Uzun vadeli ve büyük işler:** H1, I8, J3, J4, K2, K4, L3, G8, C10, E9, P5.

## Kurucu kararı gerektirenler (özet)
Açık kalanlar (kurucu işi): B2 GitHub App, B5 hukuk onayı, B6 analitik sunucusu (B5'ten sonra), B9 marka taraması, C10 OAuth kapsamı. Karar verilenler: B1, B3, B4, B7/A7, B8, I10, J4, O5.

## Bilerek yapılmayacaklar (gerekçeli)
- **Yerleşik bulut yapay zekâ sağlayıcısı** (ürün çizgisi: yerel öncelikli): KVKK ve yurt dışı aktarım yükü; I10 ancak ayrı kararla.
- **GitLab/Bitbucket, `FUNDING.yml`, kuruluşa taşıma** (31.12.2026 kurucu kararı): şimdilik yok.
- **Zorunlu telemetri:** analitik rıza olmadan yüklenmez; varsayılan kapalı kalır.
- **Prettier'ı tüm koda zorlama:** devasa fark, blame bozulur; yalnız yeni dosya ve E3 satır sonu politikası.
- **Kapsam eşiği ile PR bloklama:** sayı oyununa döner; E4 yalnız bilgi.
- **Composite action/workflow_call ile 25 iş akışını yeniden yazma (A4/A5 ertelendi):** hız/güvenlik kazancı yok, okunabilirlik için risk yüksek; yalnız yeni iş akışlarında kullan.
- **README'ye rozet kalabalığı:** üst belge bloklarını etkiler, değer düşük.

## Günlük
| Tarih | Ne | Not |
|---|---|---|
| 31.12.2026 | Dalga 1 yapıldı: A1, A2, A4, A5, A6, C2, E3, E10, O1, R2 | PR bu belgeyle birlikte |
| 31.12.2026 | Dalga 6, 1. dilim: G1 (useAppSettings), F4, F5 | G1 sürüyor (L) |
| 31.12.2026 | E2 (Biome) ve E4 (kendi kapsam betiği) | Kurucu onayıyla; c8 ve ESLint gerekçeyle elendi, DECISIONS kaydı var |
| 31.12.2026 | Dalga 5: E1, E5, E6, E7, F1 | E2, E4 kurucu kararı (bağımlılık), F2 veri bekliyor |
| 31.12.2026 | Dalga 4, 1. dilim: A3 deneme planı, D2, D4 | D1, D7, J1, K1 kurucunun gerçek makine denemesini bekliyor |
| 31.12.2026 | Dalga 3, 2. dilim: C3, C4, C5, C6, C8, I1 | I11 yeni açık madde (pencere gezintisi) |
| 31.12.2026 | Dalga 3, 1. dilim: C1, C7, C14 | CSP daraltma, Electron denetim tablosu, indirme doğrulama rehberi |
| 31.12.2026 | Belge oluşturuldu | Repo, BACKLOG, AUDIT, ACIK-ISLER ve ci-cd kaydından türetildi; hiçbir madde henüz uygulanmadı |
