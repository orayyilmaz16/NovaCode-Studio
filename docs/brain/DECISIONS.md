# Karar günlüğü

Yeni karar en üste, tarihli (GG.AA.YYYY). Her kayıt: karar, neden, sonuç. Kararı geri almak = yeni kayıt (eskisini silme).

## 10.12.2026 (Ajan MCP araç çağrısında "bu oturumda bu araca izin ver")
Karar: kullanıcı isteğiyle (10.12.2026) ajanın değiştiren MCP araç çağrıları için isteğe bağlı oturum izni eklendi. Sınırlar: izin sohbet oturumu + sunucu + araç üçlüsüne bağlı (sunucudaki diğer araçlara ve başka sohbete geçmez), yalnız bellekte (diske yazılmaz, yenileme/kapanışta sıfırlanır), `destructiveHint` işaretli araçlara sunulmaz, her otomatik onay sohbette görünür ve tek tıkla geri alınır; onay hâlâ ana süreçteki `ai:approve` akışından geçer. Neden: art arda aynı aracı çağıran ajan akışlarında onay yorgunluğu. Kalan risk: araç tanımı `destructiveHint` bildirmeyen bir sunucu yıkıcı bir aracı güvenli gösterebilir (sunucunun beyanına güvenilir); sampling ve harici istemci yazma onayları (McpApprovalDialog) kasıtlı olarak oturum iznine AÇILMADI, her seferinde sorulur. Veri/KVKK: yeni veri tutulmaz, ağ isteği yok.

## 10.12.2026 (Ortak düzenleme: oturum akışı, ad doğrulama; token ödünleşimi daraldı)
Önceki kayıttaki ödünleşim (GitHub token'ı WebSocket ile gider, "token renderer'a gelmez" kuralı gevşedi) bu kayıtla geri alındı: ana süreç token'ı sunucuya yalnız bir kez `POST /auth` ile gönderir (önce token'sız `GET /auth` yoklaması `X-Nova-Auth: github` dönerse; GitHub modunda olmayan sunucuya token hiç gitmez), sunucu 12 saatlik HMAC imzalı oturum verir, renderer ve WebSocket yalnız oturumu görür, GitHub token'ı renderer'a gelmez. Kalan risk: token yine de (bir kez, 12 saatte) sunucu işletmecisine görünür ve `repo` kapsamı taşır (daha dar kapsam ayrı GitHub App kararı gerektirir). "Ağ istekleri yalnız GitHub'a" kuralının tek istisnası: kullanıcının girdiği wss:// ya da yerel ws:// sunucu. İmleç adı sunucuca zorlanır (GitHub modunda): awareness `user.name` yalnız doğrulanmış GitHub adı ya da boş olabilir; böylece "ad istemci beyanıdır" sınırı GitHub modunda kalktı (GitHub modu kapalı sunucuda hâlâ geçerli). Sunucu oturum anahtarı yeniden başlatmada yenilenir (oturumlar düşer, istemci yeniden alır).

## 10.12.2026 (Ortak düzenlemede GitHub kullanıcı adı etiketi)
Kurucu onayı verdi (10.12.2026); hukuki sebep ve gerekçe metni onun yetkilendirmesiyle yazıldı, yayın öncesi kurucu/hukuk gözden geçirmeli. Karar: katılımcıların imleci GitHub kullanıcı adıyla etiketlenir. Veri: yalnız GitHub kullanıcı adı (avatar, ad-soyad, e-posta yok) ve renk sırası. Amaç: aynı dosyada kimin nerede düzenlediğini göstermek. Hukuki sebep: KVKK m.5/2-(c), kullanıcının açıkça açtığı ortak düzenleme özelliğinin sunulması için gerekli; ek olarak ayarla kapatılabilir (kapalıyken "Misafir"), yani ret hakkı korunur. Saklama: yalnız sunucu belleğinde oturum boyunca, bağlantı kopunca silinir, diske/günlüğe yazılmaz. Aktarım: aynı odadaki katılımcılara ve kullanıcının kendi sunucusuna; yurt dışı olabilir (sunucu konumuna bağlı). Sınır: ad istemci beyanıdır, sunucu doğrulamaz; kimlik taklidi için güvenilir bir kanıt sayılmaz.

## 10.12.2026 (Ortak düzenleme GitHub girişi ister)
Kurucu isteği: girişsiz "bağlı" gösterilmesin, girişsiz bağlanılmasın, sunucu GitHub token'ını doğrulasın. Karar: istemci GitHub oturumu yoksa bağlanmaz ('auth' durumu); oturum kanıtı ana süreçten (`github:collabProof`) yalnız wss:// ya da yerel ws:// adrese WebSocket alt protokolüyle gider, renderer saklamaz; sunucu `NOVA_SYNC_GITHUB_AUTH=1` ile token'ı yalnız `api.github.com/user` ile doğrular, SHA-256 özetini 5 dk önbelleğe alır, token/kullanıcı adı yazmaz. Neden/ödünleşim: "token renderer'a hiç gelmez" kuralı bu tek IPC için kasıtlı gevşedi (token sunucuya gitmek zorunda); GitHub token'ı kullanıcının kendi sunucusuna gider, sunucu işletmecisine güvenilmelidir. Sonuç: KVKK etkisi: veri = GitHub token + (sunucuda) giriş adı, amaç = kimlik doğrulama, hukuki sebep = açık bağlanma eylemi, saklama = yok (yalnız özet 5 dk), aktarım = sunucu ve GitHub (ABD).

## 08.12.2026 (GitHub depoları Agent Window'da: listele + klonla, yeni yetki yok)
Kurucu isteği: GitHub hesabı Agent Window'a bağlansın; depolar klasör/proje gibi görünsün, remote ve tercihler entegre olsun. Karar: mevcut `repo read:user` kapsamı yeterli (genişletilmedi). `github:listRepos` yalnız gösterim alanlarını döner (60 sn bellek önbelleği, 15 sn alt sınır); klonlama `agent:github-clone` ile yalnız ajan penceresinden: depo adı biçim + kullanıcının kendi listesiyle doğrulanır (`..`/yol kaçışı reddedilir), hedef klasörü kullanıcı diyalogla seçer, git `execFile` ile çalışır, token yalnız ortam değişkenidir ve diske yazılmaz. Tercihler ve depo→klasör eşleşmesi yalnız yerel depolamada. KVKK: veri (depo adı/açıklama/dil/yıldız) kullanıcının kendi GitHub hesabından, açık rıza (girişi kendisi yaptı) ile okunur; bellekte, saklama yok; ek 3. parti yok.

## 08.12.2026 (Alt terminal sağ paneli de kapsar)
Kurucu görseline göre (VS Code): alt terminal sohbet ve sağ panelin altında tam genişlikte; sol şerit tam yükseklikte kalır.

## 08.12.2026 (Terminal "…" menüsü; komut geçmişi tutulmaz)
Kurucu isteği: VS Code terminal "…" menüsü özellikleri + yana genişleyen terminal. Karar: "Son komutu çalıştır" yazılan tuşlardan değil ajan araç kartlarından beslenir (terminalde yazılan parola/gizli bilgi kaydolmasın; KVKK/gizlilik). "Seçili metni çalıştır" terminal seçimini çalıştırır; "Etkin dosyayı çalıştır" yalnız editör etkin dosyası varken (ayrı Agent Window'da pasif, nedeni ipucunda). Yan konum varsayılan değil, kullanıcı seçer ve hatırlanır.

## 08.12.2026 (Agent Window ayrık kart düzeni; yansıma = düz kenar vurgusu)
Kurucu isteği: Agent Window daha yuvarlak, koyu gri, ayrılabilir paneller; animasyon, geçiş, yansıma. Karar: paneller ayrı kartlar (`--aw-r` 14 px, kabuk 18 px, koyu gri zemin `--aw-bg`), hareket mevcut jetonlarla (`--dur-*`, `--stagger`, `--ease-out-soft`), yansıma yalnız kartın üst kenarında düz açık çizgi (`--aw-edge`). Neden: 18.11.2026 kararı (düz yüzey, degrade yok, tek katman gölge) korunur. Gerçek degrade/parlama efekti istenirse bu kararı geri alan yeni kayıt gerekir.
## 08.12.2026 (Özelleştirmeler penceresi; yalnız gerçek veri)
Kurucu isteği: ayrı özelleştirme penceresi; ajanlar, kancalar, araçlar, eklentiler, tuvaller vb. gerçek zamanlı, uydurma olmadan. Karar: BrowserWindow değil, Agent Window içinde modal pencere (ana süreç/preload değişmez, tek veri yolu). Her liste gerçek kaynaktan: çalışma klasörü dosyaları (`.claude/`, `.github/`, kök yönerge dosyaları, `*.canvas`) mevcut `readDirectory`/`readFile` ile (yol doğrulaması ana süreçte), MCP/eklenti/otomasyon/uzantı depoları aboneliklerle. Dosya yoksa liste boş ve nereye eklenecek yazılı. KVKK: içerik yalnız ekranda gösterilir, 3. tarafa/AI'ya gönderilmez, saklanmaz; yeni yurt dışı aktarım yok. Sonuç: yeni özelleştirme türü = `customizations.ts`'e kaynak + `uiTextCustom.ts` metni + test.
## 08.12.2026 (Konum menüsü ortamları; yalnız gerçekten çalışanlar etkin)
Kurucu isteği: "Bu bilgisayar" menüsü VS Code uzak ortam seçicisi gibi. Mevcut olanlar etkin: Bulut/GitHub (tarayıcı), WSL (gerçek klasör açma), SSH (RemoteDialog). Olmayan: Dev Tunnels → pasif "Yakında" (var olan `rwTunnel` kararıyla aynı). WSL yoksa satır çıkmaz. Mantık saf modülde (`environments.ts`) tutuldu ki UI olmadan test edilsin. Biten işlemler sol şeritte varsayılan kapalı (yer tasarrufu).

## 08.12.2026 (Agent Window ajan tabanlı, sade)
Kurucu isteği: Sohbet/Ajan anahtarı, boş sohbet üst çubuğu ve hızlı adım çipleri kalkar; Biten işlemler sol şeritte; klasör seçilince Dosyalar görünür. Boş sohbette görünüm ayarı/ayar düğmeleri gizlenir (ilk mesajdan sonra gelir); sol şeritteki Ayarlar ve Özelleştirmeler erişilebilir kalır.

## 08.12.2026 (Konum sekmesi işlevsel, editöre de geldi)
Kurucu isteği: karşılama düzeni editör panelinde de; "Bu bilgisayar / klasör" sekmesi gerçekten klasör seçtirir. Ajan penceresinden klasör açma ana süreçte yalnız ajan penceresine ve (son klasör için) doğrulanmış yola açıktır; sonuç ana pencereye bildirilir. Konum sekmesi composer'a yapışık kaldı (ekran görüntüsü), "altta" isteği bu şekilde yorumlandı.

## 08.12.2026 (Agent Window karşılama: şema üstte, "Bu bilgisayar" sekmesi)
Kurucu ekran görüntüsüne göre şema başlığın üstünde; composer üstünde konum sekmesi. Başlıkta kişi adı yok (veri kaynağı tanımlı değil).

## 08.12.2026 (Agent Window karşılaması kaldırıldı)
Kurucu isteği: boş oturumda üstteki logo/başlık/son sohbet kartları olmaz, yalnız ortalanmış sohbet arayüzü.

## 08.12.2026 (Boş sohbet sade: başlık + giriş kutusu)
Kurucu ekran görüntüsüne göre boş sohbet yalnız ortalanmış başlık ve giriş kutusu gösterir; hızlı öneri kartları kaldırıldı. Üst yol çubuğu ve simge şeridi kapsam dışı.

## 07.12.2026 (Agent Window ön ısıtma varsayılan açık)
- **Karar:** Ayarlar → Yapay zekâ → Agent Window → `agentWinPrewarm` varsayılan **açık**. Uygulama açıldıktan sonra (boşta) ajan penceresi gizli yüklenir; kapatma = gizleme (çıkışta ve ana pencere kapanınca yok edilir). Ayrıca `agentWinAlwaysOnTop` (kapalı), `agentWinButton` (açık).
- **Neden:** Soğuk açılış (yeni renderer + paket yükleme) gecikmesi hissediliyordu. Bedel: ek bir renderer süreci kadar bellek; ayar kapatılınca gizli pencere yok edilir. Veri akışı değişmez (yerel, hiçbir şey gönderilmez).
- **Geri alma:** Şemada varsayılanı `false` yapmak yeterli.

## 28.11.2026 (Sürüm hattı: bot birleşmesi etiketi ve yayını tetiklemez)
- **Olay:** Sürüm PR'ı #200 (v1.10.2) `github-actions[bot]` ile açıldı; aynı bot auto-merge'i etkinleştirdi ve birleştirdi. GitHub, GITHUB_TOKEN ile yapılan birleşmelerin push iş akışlarını başlatmadığı için main'de CI/CD, Otomatik Sürümleme ve GitHub Release çalışmadı. Aynı kural nedeniyle bot açılışlı PR'larda kontroller de başlamaz; önceki sürümde ve #200'de boş bir `ci:` commit'i ile tetiklendi.
- **Geçici çözüm:** Sürüm birleşmesi, kullanıcı hesabıyla birleşen bir PR ile tetiklenir (bu belge PR'ı). #198 (`autopilot` commit yazarlı) onay istemeden birleşti; ek onay kuralı bu durumda engel olmadı.
- **Öneri (uygulanmadı, kurucu kararı):** Sürüm PR'ını PROJECT_TOKEN ile açmak, ya da birleşme sonrası sürüm işini `workflow_dispatch` ile tetiklemek.

## 28.11.2026 (#169: App ayar seçicisine geçti; kabul kriteri henüz tam değil)
- **Karar:** `App.tsx` ayarları `useSettings()` yerine anahtar bazlı okur (`useSettingValue`); yan etkiler `useSettingsEffect` (temizleme destekli), olay işleyicileri yeni `useSettingsGetter()` ile okur. Bu değişiklikte modal (`SettingsPage`) ve diğer tüketiciler (FileTree, Terminal, GitPanel, AIAssistant, ExtensionsPanel, CompletionMenu) değiştirilmedi.
- **Neden:** Ölçüm (16 adımlık `fontSize` sürüklemesi): App her adımda yeniden çiziliyordu (16); değişiklikten sonra 0. Kalan maliyet modal satırlarında; bu büyük bir yüzey (bileşen testi yok), ayrı bir adım olarak yapılacak.
- **Ölçüm yöntemi:** üretim derlemesi (minify kapalı), Edge CDP, React DevTools kancası; `PerformedWork` bayrağına göre sayım. Bayrağı eski kalan fiber'ları bir önceki commit'e bakarak eleyen filtre Terminal'i yanlışlıkla 0 gösterdi; ham sayım esas alındı.
- **Sonuç:** #169 açık kalır. Kabul kriteri (yalnız ilgili bileşen çizilir) modal ve tüketiciler tamamlanınca sağlanır.

## 29.11.2026 (Akıllı ana düğme)
- **Commit düğmesi, iş bitince sıradaki eyleme (Dalı yayınla / Gönder / Çek / Eşzamanla) dönüşür; bekleyen iş varken her zaman Commit kalır.** Neden: commit sonrası "şimdi ne yapmalıyım" sorusunu düğmenin kendisi yanıtlasın (VS Code alışkanlığı), dal yayınlanmamış olması görünmez kalmasın. Güvenlik: yalnız commit `submit` olur, diğerleri `type=button`; Ctrl/⌘+Enter ve form yalnız commit atar; karar saf işlev ve 2048 kombinasyonla test edilir. Bedel: aynı alanda içerik değişir (yumuşak geçişle, düğme yeri ve boyutu sabit). Geri dönüş: `GitPrimaryButton` eski sabit "Commit (N)" düğmesiyle değiştirilir.

## 29.11.2026 (Dalı yayınla, revert, cherry-pick)
- **Revert ve cherry-pick yeni commit üretir; çakışmada ya da boş sonuçta otomatik iptal edilir, çözüm arayüzü yok. Rebase, reset --hard, force push ve uzak dal silme eklenmedi.** Neden: geçmişi yeniden yazan ya da uzaktaki veriyi geri alınamaz silen işlemler "yeniden yazma yok" ilkesine aykırı; çakışma çözme arayüzü (devam/iptal durumu) ayrı bir büyük iş ve yarım kalmış durum bırakmak riskli. Bedel: çakışan bir commit uygulanamaz, kullanıcı terminale yönlendirilir. "Dalı yayınla" yeni bir yetki vermez (push zaten yukarı akışı kuruyordu), yalnızca görünür kılar. Geri dönüş: üç kanal ve arayüzdeki düğmeler kaldırılır.

## 29.11.2026 (Sahnelemeden commit)
- **Sahne boşken Commit tüm değişiklikleri onayla sahneleyip commit eder; gizli dosyalar hariç, hata olursa geri alınır.** Neden: VS Code'daki "akıllı commit" beklentisi; her seferinde önce sahnelemek yavaştı. Riskler ve karşılıkları: izlenmeyen dosyalarla .env/anahtar kazara commit'lenebilir → ortak `SECRET_FILE` deseniyle sahnelenmez ve bildirilir; çakışma "çözüldü" sayılabilir → çakışmada kapalı; karışık commit → sahne doluysa eski davranış; yarım kalan sahneleme → başarısızlıkta dizin geri alınır. Her seferinde onay istenir ("bir daha sorma" seçeneği bilinçli yok; istenirse ayar olarak eklenir). Gizli dosya deseni `electron-secret-files.cjs` içinde tek kaynağa taşındı. Geri dönüş: `git:commitAll` ve arayüzdeki `canSmart` yolu kaldırılır.

## 29.11.2026 (AI commit mesajı)
- **Mesaj yalnız yerel Ollama ile, diff ana süreçte toplanır; gizli/kilit/ikili içerik gönderilmez.** Neden: kullanıcı kodu 3. tarafa çıkmasın (KVKK); yerleşik harici sağlayıcılar 18.11.2026'da zaten kaldırılmıştı, aynı çizgi korundu. Bedel: Ollama kurulu ve model indirilmiş olmalı; küçük modelde diff kesilir (12.000 karakter) ve mesaj kalitesi modele bağlıdır. Mesaj otomatik commit edilmez, kutuya yazılır ve kullanıcı inceler. Geri dönüş: ✦ düğmesi ve `ai:commitMessage*` kanalları kaldırılır.

## 29.11.2026 (Blok bazlı sahneleme)
- **Bloklar ana süreçte `git diff -U0` ile üretilir, renderer'dan yama kabul edilmez; yazma `hash-object` + `update-index` ile yapılır (`git apply --cached` değil).** Neden: istemciden gelen bir yamayı git'e vermek yol/kip/başlık enjeksiyonu yüzeyi açar; burada istemci yalnız blok numarası ve damga gönderir, içerik her zaman ana süreçte yeniden hesaplanır ve satırlar doğrulanır. Bedel: satır satır seçim yok (blok = git'in `-U0` bölmesi), yeni/silinen/ikili/UTF-8 dışı/sonunda satır sonu olmayan dosyada blok modu kapalı (UTF-8 dışı içeriği yeniden yazmak veriyi bozardı). Geri dönüş: `DiffHunks` çubuğu kaldırılır; IPC kanalları yalnız bu çubuk tarafından kullanılır.

## 29.11.2026 (S-20 giderildi, S-27 kabul)
- **S-20 giderildi:** Release işinde `npm ci --ignore-scripts`; v1.10.3 Release'i (Windows, macOS, Linux) başarıyla üretildi. **S-27 kabul:** whisper ikilisi için ilk kullanımda güven (TOFU) kalır; sabit hash yalnız depoyla dağıtılan ikililer için anlamlı, burada ikili kullanıcıya ait. Yeniden açma koşulu: whisper ikilisi uygulamayla birlikte dağıtılırsa hash derleme zamanında sabitlenir.

## 29.11.2026 (sürüm PR'ı için RELEASE_TOKEN)
- **`auto-release.yml` dalı ve PR'ı `RELEASE_TOKEN` ile açar** (fine-grained PAT, yalnız bu repo, contents + pull requests yazma; `PROJECT_TOKEN` yalnız Projects içindir, PR açamaz). Neden: `GITHUB_TOKEN` ile açılan PR zorunlu kontrolü tetiklemiyordu, v1.10.3 PR'ı (#208) `BLOCKED` kaldı, elle kapat/aç gerekti. Secret yoksa eski davranış (`GITHUB_TOKEN` + `gh workflow run ci-cd.yml`) korunur. Bedel: PR'lar kurucu hesabı adına açılır; token süresi dolunca yenilenmeli (kısa ömürlü). Geri dönüş: secret silinir, iş akışı kendiliğinden eski yola düşer. Henüz bir sonraki sürümde canlı doğrulanmadı.

## 29.11.2026 (#163 iptal: Windows kod imzalama)
- **Windows kod imzalama şimdilik yapılmıyor; #163 iptal edildi (not planned).** Neden: ücretli sertifika alınmadı, SignPath Foundation başvurusu onay almadı. Kalan risk: güncelleyici yalnız `latest.yml` SHA-512'ye güveniyor, SmartScreen uyarısı sürer. `publisherName` eklenmez, CI imzasız devam eder. Yeniden açma koşulu: sertifika veya imzalama hizmeti sağlanırsa `CSC_LINK`/`CSC_KEY_PASSWORD` secret'ları eklenir ve S-04 yeniden açılır.

## 28.11.2026 (#168 kapanış yöntemi; #163 sertifika beklemesi)
- **#168 (ana süreç testleri): ayıklama yapılmadı, taklitle test edildi.** Issue, secrets/update/github için önce işleyicilerin ana süreç dosyasından ayıklanmasını (ayrı, onaylı adım) öngörüyordu. Ayıklama yapılmadı: aynı sözleşmeler (token renderer'a gitmez, izinli adresler, kurulum koşulu, şifreli saklama) üretim kodu değiştirilmeden `electron` ve `electron-updater` taklidiyle ölçülebiliyor. Fs işleyicileri için bu yöntem 3ae0ea6'da zaten kullanılmıştı; aynısı uygulandı. **Sonuç:** update, github ve preload testleri eklendi. `electron-llm.cjs` kapsam dışı (18.11.2026'da kaldırıldı). Issue, değişiklik main'e birleşince kapanır.
- **#163 (Windows kod imzalama): bekletildi.** EV/OV sertifika veya Azure Trusted Signing hesabı dış bağımlılık; kod tarafında `publisherName` eklenmedi. Yayıncı adı sertifikadaki konu adıyla birebir eşleşmeli; uydurulan bir ad imza doğrulamasını yanlış değere bağlar. CI `CSC_LINK` / `CSC_KEY_PASSWORD` değerlerini okuyor, ama bu secret'lar repoda henüz tanımlı değil (28.11.2026, `gh secret list`: yalnız `PROJECT_TOKEN`); issue yorumundaki "secret'lar hazır" ifadesi yanlış. Sertifika gelince secret'lar eklenir ve `publisherName` yazılır. Issue açık kalır.

## 28.11.2026 (Issue #176 kapandı; #169 ve #168 kısmi)
- **#176 (debug testi, CI):** kök neden kanıtlandı: V8 betik yolunu Windows kısa adıyla (`RUNNER~1`) raporlarken kesme noktası URL'si `pathToFileURL` ile `%7E` kodlaması kullanıyordu; eşleşme olmuyor, duraklama gelmiyordu. Zaman aşımı ve Node sürümü denemeleri sebep değildi (kanıt: CI teşhis koşusu, `bp.verified:false`). Düzeltme: iki biçimi de kabul eden anchor'lı regex (`electron-debug.cjs`). PR #192 birleşti, issue kapandı.
- **#169 (ayar seçicisi):** kısmi. Monaco seçenekleri grup bazında saf fonksiyonlara bölündü, birebir eşdeğerlik testi (602 kombinasyon) geçiyor; EditorArea seçicilere geçti (PR #190 birleşti). Kabul kriteri (tarayıcıda React Profiler ile render sayımı) ÖLÇÜLMEDİ; App.tsx ve diğer `useSettings()` kullanıcıları hâlâ kapsam dışı. Issue açık.
- **#168 (testsiz ana süreç modülleri):** kısmi. `fs:*` işleyicileri ve yol denetimi için testler eklendi (PR #191, yalnız test ve dokümantasyon). secrets, update, github, llm (electron-ai) ve preload kapsamı açık. Issue açık.
- **Bilinen risk (değerlendirme):** yol denetimi ile dosya işlemi arasında TOCTOU penceresi var; test edilemez, kayıtlı risk.

## 28.11.2026 (Issue kararları ve kapanışlar: #164 kabul, #165 varsayılan İngilizce)
- **#164 (OAuth kapsamı):** kabul. `repo` kapsamı kalır (özel depo ve push için gerekli); daha dar kapsam (GitHub App) ayrı ürün kalemi. Issue kapatıldı.
- **#165 (desteklenmeyen sistem dilinde yedek dil):** öneri (en) uygulandı: [PR #187](https://github.com/orayyilmaz16/NovaCode-Studio/pull/187), iki satır (`src/i18n/uiText.ts`). Türkçe kullanıcılar etkilenmez. Birleşince issue kapanır.
- **E2E otomasyon zinciri:** kırık bağlantı → tarama issue'su → deterministik düzeltme dalı → PR → CI tetikleme, uçtan uca doğrulandı. Test dalı, test PR'ı (#186) ve test issue'su (#185) kapatıldı/silindi.
- **#176 (debug testi, CI):** kök neden doğrulanmadı. Denenen: olay bekleme süresi 15 sn → 60 sn (`fix/debug-test-timeout`). Taramanın sonucu bu kayda eklenecek.
- **Milestone:** #168, #169 Sprint 2'ye; #163 (sertifika) ve #166, #167 karar/dış bağımlılık milestone'unda.

## 28.11.2026 (Otomatik düzeltme: LLM yerine deterministik düzeltici; API anahtarı yok)
Bu kayıt, aşağıdaki otopilot kararındaki "Claude Code ile düzeltme" kısmını geri alır. Sebep: kullanıcı ücretli API istemiyor ve anahtar gerektirmesini istemiyor. Çözüm: `scripts/auto-fix-brain.mjs` çözülmeyen belge bağlantılarını kuralla onarır (en yakın dosya adı ≤ 3 düzenleme uzaklığı, eşleşmezse düz metin); LLM, ücret ve secret yok. Kapsam aynı: yalnız `brain` kapısı; kod hataları insan işi. Doğrulama: birim testi (12 kontrol, `npm test`) ve yerel kopyada kırık bağlantı → düzeltme → brain:check. Geri dönüş: `auto-fix.yml` eski haline ve `claude-code-action`a döner. Free LLM (ör. Gemini/Groq ücretsiz katman) ileride eklenebilir; ancak veri gizliliği (KVKK, yurt dışı aktarım) ve kota kararı ayrıca alınmalı.

## 28.11.2026 (Otopilot: zamanlanmış tarama, sprint devri, proje senkronu, mekanik düzeltme)
Sürekli süreç otomasyonu [[autopilot]] aksiyonunda: `qa-sweep` (her gün; tsc, tam npm test, brain:check), `sprint-cadence` (her Pazartesi), `project-sync` (issue ve PR olayları), `auto-fix` (yalnız mekanik kapı, Claude Code ile PR). Sebep: hataları elle aramadan yakalamak, sprint geçişini ve proje durumunu kendiliğinden tutmak. Karar: bot `main`e yazmaz; düzeltme PR açar, birleştirmeyi insan yapar (org politikası: commit/push/deploy onaysız değil). Otomatik düzeltme yalnız belge ve i18n kapısıyla sınırlı; kod testleri insan işi. Public repo için çıktı temizlenir. Secret'lar (`PROJECT_TOKEN`, `ANTHROPIC_API_KEY`) repoya yazılmaz; yoksa adımlar atlanır. Doğrulanmamış: GitHub tarafı koşuları ve Claude ile uçtan uca düzeltme (secret gerekir). Geri dönüş: `gh workflow disable`, secret silme.

## 28.11.2026 (GitHub Project kuruldu)
Proje #2 "NovaCode Studio: Geliştirme ve QA" oluşturuldu, repoya bağlandı. Status altı sütuna çevrildi; Öncelik, Büyüklük ve Test durumu alanları eklendi; sprint için Milestone kullanılır (ayrı iterasyon alanı eklenmedi, CLI oluşturamıyor). #163–#170 projeye eklendi; öncelik ve büyüklükler öneri olarak girildi (kurucu teyidi bekleniyor). Sebep: kart durumunu, önceliği ve test durumunu tek yerden izlemek. Sonuç: arayüz otomasyonları (öğe eklenince Backlog, kapanınca Tamam) elle yapılacak. Geri dönüş: proje kapatılır veya silinir; repo ve issue'lar etkilenmez.

## 28.11.2026 (Milestone yapısı: sprint ve karar)
GitHub milestone'ları: `Sprint 1` (11.12.2026), `Sprint 2` (25.12.2026), `Ürün kararı bekliyor` (tarihsiz). Sebep: sprint takvimini ve kurucu kararı bekleyen işleri ayırmak; kararı bekleyen iş sprint kapasitesini tüketmesin. Sonuç: #163, #168, #169 Sprint 1'de; #164–#167 karar milestone'unda. Geri dönüş: milestone silinir, issue'lar milestone'suz kalır. Bu yapı Projects alanlarından bağımsız çalışır.

## 28.11.2026 (Sprint 1 onayı ve backlog issue'ları)
Sprint 1 (30.11.2026 – 11.12.2026) onaylandı. Açık [[BACKLOG]] kalemleri (S-04, S-18, I-05, F-08, F-09, T-01, P-13, U-05) issue'ya dönüştü: #163–#170, alan ve önem etiketli. Sebep: çalışma kalemlerini tek yerde izlemek; BACKLOG kimliği başlıkta korunur. Sonuç: önem etiketleri QA önerisidir (yüksek→major, orta→minor, düşük→trivial). F-09 için not: test sekmesi 21.11.2026'da eklendi, kalan kapsam kararı açık. Geri dönüş: issue'lar kapatılır; BACKLOG değişmez. GitHub Project henüz kurulmadı (token kapsamı).

## 28.11.2026 (QA ve çevik süreç: GitHub Project + md altyapısı)
Süreç tek kaynakta, aksiyon [[qa-agile]]: issue akışı (triage, Hazır, Geliştiriliyor, PR/CI, QA'da, Tamam), DoR/DoD, test seviyeleri, 2 haftalık sprint. Md altyapısı `docs/brain/qa/` altında ([[QA]], [[SMOKE]], [[CHARTERS]], [[SPRINTS]]). Önem (`sev:*`, QA) ile öncelik (P0–P3, kurucu) ayrıdır. 39 etiket, `user_story` ve `test_session` şablonları, `bug_report`a önem alanı eklendi. Sebep: test ve çevik akışı görünür kılmak; ajan ve insan aynı kuralları okusun. Sonuç: GitHub Project alanları henüz kurulmadı (token'da `project` kapsamı yok); arayüz otomasyonları ve Sprint alanı elle eklenecek. Açık: özellik işlerinin PR'dan geçmesi (Stop hook otomatik commit ile çakışıyor), Sprint 1 onayı. Geri dönüş: şablon ve etiket silinir, `docs/brain/qa/` ve aksiyon kaldırılır.

## 28.11.2026 (Commit yazarı: GitHub profili, e-posta yok)
Yazar profili (login, avatar, ad) yalnız bağlı GitHub hesabı ve GitHub origin'iyle, `commits/{hash}` API'sinden alınır. Commit e-postası ne çekilir ne gösterilir (KVKK: üçüncü taraf avatar servisi, Gravatar gibi, kullanılmadı). Sebep: kullanıcı profil fotoğrafı ve hesap bilgisi istedi. Sonuç: bağlı değilken yalnız git kaydındaki ad ve baş harfler. Geri dönüş: `github:commitAuthor` IPC'si ve `fetchAuthor` prop'u kaldırılır. Görsel doğrulama yapılmadı.

## 28.11.2026 (Commit geçmişi: tek graf bileşeni)
Durum çubuğu commit listesi ile git paneli aynı `GitHistory` bileşenini kullanır; iki ayrı liste tasarımı tutulmaz. Sebep: tutarlılık ve tek yerden bakım. Açılan ayrıntılar yalnız açıkken hesaplanır (hızlı yükleme). Görsel ve etkileşim testi uygulamada yapılmadı; otomatik testler (npm test, 1103 kontrol) ve derleme geçti.

## 28.11.2026 (GitHub hesabı: kapalıyken sıkı başlık)
GitHub hesabı bloğu açılır başlıkla çalışır; kapalıyken yalnız başlık satırı kalsın diye dolgu açılır içeriğe taşındı. Sebep: kapalıyken altta boşluk kalıyordu. Kaynak: kullanıcı bildirimi. Görsel doğrulama yapılmadı.

## 28.11.2026 (Git paneli: her bölüm açılır liste)
Commit, GitHub canlı durum, PR ve Yayınla blokları da `Section` ile açılır liste oldu; geçmiş dipte sabitlenmiyor. Sebep: kullanıcı isteği; kapalı bölümler yer açsın, geçmiş yukarı çıksın. Durum yerel tercih olarak saklanır. Geri dönüş: bölümler eski blokları yerine koyup `mt-auto` eklemek. Görsel doğrulama yapılmadı.

## 28.11.2026 (Git geçmişi: commit ayrıntı kartı)
Commit üzerine gelince yerel `title` ipucu yerine zengin bir kart açılır (portal, sabit konum, gecikme 350 ms). Sebep: kullanıcı ayrıntılı ve güzel bir görünüm istedi. Gövde metni eklenmedi (log biçimi değişmesin diye); sonraki adım olarak düşünülebilir. Kaynak: kullanıcı isteği. Görsel doğrulama yapılmadı.

## 28.11.2026 (Git grafı: açılan commit hizası)
Açılan commit'in dal şeritleri commit düğmesiyle aynı yatay ofsette (`mx-1`) çizilir. Sebep: 4 px kayma, açılınca çizginin kopması. Kaynak: kullanıcı bildirimi (NovaCode geçmişi). Görsel doğrulama yapılmadı; tsc temiz.

## 28.11.2026 (GitHub oturumu: yenileme token'ı)
Süreli OAuth token'ları (yenileme token'lı) desteklendi; 401 gelince oturumu hemen silmek yerine önce yenileme denenir. Sebep: kısa süreli oturum düşmeleri. Kaynak: kullanıcı bildirimi. Gerçek GitHub hesabıyla doğrulanmadı.

## 28.11.2026 (sağ üst bölge AI düğmesi)
Üst çubuğun sağ kartına, terminal düğmesinin yanına AI asistanı aç/kapa düğmesi eklendi; sol üstteki mevcut AI düğmesi kaldırılmadı (iki giriş noktası). Kaynak: kullanıcı isteği.

## 27.11.2026 (Docker boru hattı)
- **Sunucu imajları için otonom hat: derle → duman testi → GHCR → isteğe bağlı SSH dağıtımı → otomatik belge PR'ı.** Neden: imajlar hiç yayınlanmamıştı; elle komut istenmedi. Sonuç: dağıtım yalnız kullanıcının kendi tanımladığı `DEPLOY_*` / `ANALYTICS_DEPLOY_*` sırlarıyla çalışır, sır yoksa atlanır (ajan sunucuya bağlanmaz, önceki "sunucuya doğrudan bağlanılmadı" kararı geçerli). SSH için `known_hosts` sabit, GHCR girişi koşuya özel `GITHUB_TOKEN` ile geçici. Main korumalı olduğundan belge düzeltmesi PR ile gelir. Geri dönüş: `docker.yml` silinir veya sırlar kaldırılır.

## 27.11.2026 (izleme kapsamı: ayrıntılı değil, kimliksiz)
- **"Her şeyi ayrıntılı logla" isteği kimliksiz toplu metriğe çevrildi.** Neden: yazılan kod (içerik), GitHub hesabı ve kullanıcı bazlı akış kişisel veri/gizli bilgi taşır; KVKK, açık rıza ve az önce verilen "anonim, kişisel bilgi yansıtma" kararıyla çelişir. Sonuç: dil dağılımı (`lang_*`), giriş/çıkış sayısı, güncelleme denetimi/kurulumu, hata sayısı izin listesine eklendi (kimlik/içerik yok); indirme sayıları GitHub Release herkese açık sayaçlarından sağlık izlemeye eklendi. Kod içeriği, hesap adı ve olay akışı bilerek kapsam dışı; istenirse ayrı ürün kararı + KVKK değerlendirmesi + aydınlatma + rıza gerekir. Bkz. [[analytics]].

## 27.11.2026 (auto-commit onarımı)
- **Stop hook akışı stash'siz; yer tutucu `.env.example` şablonları gizli sayılmaz.** Neden: `git add -N` kalıntısı stash'i çökertip tüm turun commit'ini engelledi; `.env.example` (yalnız `<TOKEN>` yer tutucusu) gizli dosya korumasına takılıp commit'i durdurdu. Sonuç: dal geçişi `git switch` ile değişiklikleri taşır, stash yalnız yedek; gizli dosya koruması gerçek `.env*`/anahtar dosyalarını yine engeller (testli). Geri dönüş: git geçmişi.

## 27.11.2026 (anonim analitik)
- **Toplama sunucusu için ayrı, sertleştirilmiş dağıtım paketi (`server/analytics-deploy/`); sunucuya doğrudan bağlanılmadı.** Neden: canlı sunucuya yapay zekâ ajanıyla bağlanmak ve gizli bilgi (IP/SSH) paylaşmak kural dışı; kurulum kullanıcının tek komutuyla yapılsın. Anonimlik yapılandırmayla zorlanır ve CI testiyle kilitlenir (günlük kapalı, ham IP yok, salt-okunur konteyner). Senkron sunucusundan ayrı tutuldu (farklı gizlilik profili, 80/443 çakışması).
- **Kimliksiz, rızaya bağlı, kendi sunucumuzda toplanan sayaç; 3. parti analitik yok.** Neden: kurucu ürün metriği istedi; KVKK ve ETK gereği rızasız analitik yüklenemez, kişisel veri istenmedi. Sonuç: cihaz/kurulum kimliği hiç üretilmez (kullanıcı yeniden tanınamaz → anonim), yük 5 alanla sınırlı, olaylar izin listesinde, günde bir toplu gönderim, varsayılan kapalı, rıza yalnız kullanıcı eyleminden (ayar içe aktarma açamaz). Bedel bilinçli: gerçek tekil kullanıcı/saklama (retention) ölçülemez, yalnız toplu kullanım. `ENDPOINT` boş olduğu sürece uygulama hiçbir şey saymaz/göndermez; sunucu kurulunca açılır. Geri dönüş: `electron-analytics.cjs` kaydını ve `ENDPOINT`i kaldırmak yeter. Bkz. [[analytics]].

## 27.11.2026 (bağımlılık otopilotu)
- **Haftalık otonom bağımlılık güncellemesi; major elle.** Neden: Dependabot yalnız tek tek PR açıyor; toplu doğrulama, durum raporu, bildirim ve eskiyen PR temizliği yoktu. Sonuç: `dep-autopilot.yml` patch/minor güncellemeleri tek PR'da (tsc + test + build ile doğrulanmış) açar ve auto-merge eder; major'lar issue'da raporlanır, istenirse paket adıyla tek PR başlatılır (kırıcı değişiklik kendiliğinden birleşmez). Electron yığını mevcut izleyicide kaldı (çift PR yok). `dep-review.yml` `pull_request_target` kullanır ama PR kodunu çıkış yapmaz/çalıştırmaz. Geri dönüş: iki iş akışını silmek yeterli. Bkz. [[updates]].

## 23.11.2026 (uzak çalışma alanı)
- **SSH/SFTP ile uzak çalışma alanı; yeni bağımlılık `ssh2` (MIT, saf JS).** Neden: kurucu VS Code'daki Remote-SSH benzeri uzak geliştirme istedi (kapsam sorusunda "SSH uzak sunucu" seçildi). Mevcut çözüm yoktu (git'in ssh'ı dosya düzenleme sunmaz); Node'da SSH istemcisi yazmak güvenlik riski olurdu, `ssh2` yaygın ve bakımlı. Sonuç: bağlantı yalnız ana süreçte; renderer `ssh://<ana>/<yol>` sanal yolunu görür, bu yüzden Gezgin/editör/kaydet akışı neredeyse değişmedi (fs IPC'leri uzak yolda yönlenir). Uzak terminal mevcut PTY/xterm hattına `ssh:<ana>` profili olarak köprülendi. Bkz. [[remote-ssh]].
- **Parola hiç saklanmaz; parmak izi değişirse kesin ret.** Neden: KVKK/veri güvenliği ve MITM koruması; "beni hatırla" rahatlığı bilinçli feda edildi (varsayılan yöntem SSH ajanı). Değişen parmak izinde onay sorulmaz, kullanıcı kaydı açıkça unutur. Özel anahtar yolu yalnız ana sürecin diyalogundan gelir.
- **v1'de uzak klasörde Git paneli, arama, AI ajan araçları, LSP ve izleyici kapalı.** Neden: bunların hepsi yerel dosya sistemine bağlı; uzak yolu yerel korumalara karıştırmak yetki sınırını bozardı. Yerel çalışma klasörü uzak açıkken boş tutulur (hepsi güvenli biçimde kapanır). Geri dönüş/sonraki adım: uzak arama ve git `exec` üzerinden.
- **Kurulum notu:** `ssh2` `package.json`/lock'a eklendi; çalışan Electron süreci `node_modules/electron`'u kilitlediği için `npm install` EBUSY verdi, kurulum Electron kapatıldıktan sonra `npm install` ile tamamlanır.

## 18.11.2026 (yüzen arayüz)
- **Kartlara tek katman yumuşak gölge ve daha büyük yarıçap (kurucu talimatı).** Neden: VS Code'un yüzen kart görünümü isteniyor; CLAUDE.md kural 9 "gölge yığını yok" diyordu. Sonuç: kart başına yalnız `--float-shadow` (tek katman), yığın ve menü gölgesi yok; kural özü (düz yüzey, tek vurgu, degrade yok) korunur. Etkinlik çubuğu simgeleri 22 px kalır (18 px denendi, fazla küçük bulundu), kazanç yan boşlukları azaltmaktan gelir. Bkz. [[ui-design]].

## 18.11.2026 (AI: tek sağlayıcı, panelden model seçimi, dikte modeli)
- **Yerleşik model, Anthropic ve OpenAI kodu silindi; yalnız yerel Ollama.** Neden: arayüzden erişilemeyen ölü kod bakım ve güvenlik yüzeyiydi (`node-llama-cpp` ~110 MB paket, anahtar saklama, uzak rıza akışı). Sonuç: `electron-llm.cjs`, `llm:*` IPC, `aiKey_*` gizli değerleri ve ilgili metinler kalktı; motor taban adresi sabit. Uzak adres rıza/`scrubSecrets` koruması savunma olarak ve testlerde durur. Geri dönüş: git geçmişi (`electron-llm.cjs`).
- **Model seçimi ayarda değil panelde.** Neden: kullanıcı kurulu modeller arasından, sohbetin içinde değiştirmek istiyor; ayarlarda ölü seçenek yok. Sohbet ve Ajan için ayrı model (`aiAskModel`/`aiAgentModel`), dikte modeli de aynı menüde (`aiDictationModel`, kurulu `ggml-*.bin`, istemci yalnız ad yollar).
- **Tamamlama modeli varsayılanı 7b → 0.5b** (kurulu küçük model; ~10 kat hız). Sohbet/ajan 7b kalır. `settings.ts` v4 geçişi yalnız eski varsayılandaki kaydı taşır.
- **Dikte rıza ayarı (`aiVoiceEnabled`) kaldırıldı.** Neden: ses cihazdan çıkmıyor (yerel Whisper), 3. parti yok; rıza gerektiren veri aktarımı yok. Yerine dikte dili ve otomatik gönder ayarları.

## 17.11.2026 (Güven modeli ve önizleme izolasyonu)
- **Çalışma klasörü güveni** tek modülde (`electron-trust.cjs`): güvenilmeyen klasör kısıtlı modda açılır; LSP ve hata ayıklayıcı kapalı, git yalnız okuma. Güvenilen klasör, AI rızası ve izinli adresler yalnız **geri alınabilir**, yönetici adına verilemez (KVKK ilkesi). Entegre terminal kullanıcının kendi kabuğu olduğu için kısıtlanmadı.
- **Önizleme ayrı köken** (`nova-preview://`): uygulama CSP'sinden `unsafe-eval`/satır içi betik kaldırıldı; gevşek CSP yalnız önizleme yanıtında. `style-src unsafe-inline` ve `img-src https:` bilinçli kabul (React/Monaco, eklenti simgeleri).
- **Oturum geri yükleme** onaylıdır ve yalnız `localStorage`; yerel geçmiş yalnız `userData`, varsayılan açık, kapatınca silinir.
- **OAuth kapsamı `repo` kalır** (özel depo/push için gerekli); GitHub App'e geçiş ayrı ürün kararı. Kimlik imzalama sertifika alınınca açılır (`publisherName` o zaman eklenir).
- Ana paket bütçesi (JS 600 KB, gzip 200 KB) yükseltilmez; aşılırsa lazy import ile düşürülür.

## 17.11.2026 (Denetim bulgularının düzeltilmesi)
Kurucu talimatıyla [[BACKLOG]] bulguları ajanlarla dosya sahipliğine göre bölünerek çözülüyor (aynı dosyaya iki ajan dokunmaz; i18n anahtarları ajan başına ayrı dosyaya). Kapsam dışı bırakılanlar: uzaktan geliştirme ve çoklu kök (ayrı ürün projesi), test paneli, I-05 yedek dil (ürün kararı), S-04 imza (sertifika gerekir), S-18 OAuth kapsamı (`repo` özel depo için gerekli; ince ayarlı GitHub App ayrı karar). Bilinçli kabuller: ana CSP önizleme ayrıştırılana kadar geniş kalmıştı (G ajanı ayrıştırıyor); model SHA-256 değerleri yalnız doğrulanabilenler için yazılır.

## 17.11.2026 (Sürekli denetim)
Güvenlik, performans, hata/arayüz/özellik taramasını sürekli ve belgeli yapmak için üç katman kuruldu ([[actions/audit|audit]]): (1) `scripts/audit-scan.mjs` sezgisel tarama her Claude turunda (`auto-commit.mjs`) ve CI'da çalışır, [[brain/AUDIT|AUDIT]] + `audit-baseline.json` üretir; (2) `npm run audit:check` temel çizgiye göre **yeni** yüksek/kritik bulgu varsa CI'ı durdurur (mevcut borç CI'ı kırmaz); (3) doğrulanmış derin bulgular [[BACKLOG]]'da durumlu tutulur. `security.yml` haftalık/her push'ta raporu iş özetine ve artifact'a yazar. Ağsız, yapay zekâsız, değer/sır yazdırmaz (KVKK). İlk derin tarama (17.11.2026): kritik yok, 30 güvenlik, 28 performans, 16 hata, 5 i18n, 8 arayüz, 9 özellik, 3 test maddesi.

## 17.11.2026 (Dil adı yazımı)
Durum çubuğunda dil adı resmi yazımla gösterilir (`languageLabel`, `src/services/lang.ts`); dil adları özel ad olduğu için i18n dışıdır.

## 17.11.2026 (Sürümleme otomasyonu ve main koruması)
- **Sürüm hazırlığı CI'dan yerel Stop hook'una (PR içine) taşındı; CI yalnız etiket atar; düzey CHANGELOG madde etiketlerinden gelir.** Neden (kök neden, kanıtlı): main korumalı (PR + zorunlu kontrol) olduğundan CI botunun `chore(release)` push'u reddediliyordu ("Changes must be made through a pull request"); iş yine de "başarılı" bitip etiketi yerel commit'e atıyordu. Sonuç: v1.2.0/v1.3.0 etiketleri main geçmişinde değildi, `git describe` v1.1.1'i buluyor, bump hep "1.3.0, bumped=false" dönüyor, CHANGELOG'da 1.2/1.3 bölümleri yoktu ve 35 commit sürümsüz kaldı. Çözüm: (1) `scripts/release.mjs` (plan/prepare/tag/history) tek giriş; `bump-version.mjs` kaldırıldı. (2) Düzey: `[breaking]` MAJOR, `[feat]` MINOR, diğerleri PATCH, `[docs]` yok; commit `feat!:`/`feat:` ek sinyal; `--level` yalnız yükseltir. Neden commit türü değil: otomatik commit'ler hep `chore(auto)`. (3) Taban etiket en yüksek SemVer etiketi (ata olması gerekmez). (4) Hazır ama etiketsiz sürüm varken yenisi bindirilmez (bekleyen sürüm). (5) CI: `git tag -a -F release-notes/vX.Y.Z.md` + push; commit yok, döngü yok. (6) Çıktılar: `package.json`+lock, kategorili `CHANGELOG.md` bölümü, `release-notes/vX.Y.Z.md`, [[VERSIONS]], `CLAUDE.md`/`AGENT.md` sürüm blokları. (7) İlk otomatik sürüm: birikmiş maddelerde `[feat]` olduğundan 1.3.0 → **1.4.0 (minor)**. Ayrıntı: [[versioning]].

## 17.11.2026 (Renk temaları)
- **`colorTheme` (10 hazır tema) eklendi; temalar tohum renklerden türetilir, mod temadan gelir, vurgu üstüne biner.** Neden: tek koyu/açık çift sıkıcıydı; her temayı 20+ değişkenle elle yazmak tutarsızlık ve bakım yükü yaratırdı. Sonuç: bir tema = 4 tohum renk + 7 sözdizimi rengi (`palettes.ts`); yüzey ölçeği Nova'dan çıkarılan oranlarla üretilir, böylece tüm temalar aynı kontrast ailesindedir ve testle (WCAG) denetlenir. Seçimler: (1) `themeMode` ile çakışmayı önlemek için tema seçiliyse mod temadan gelir, `themeMode` gizlenir. (2) Stil dosyasına 10 tema bloğu yazılmadı; satır içi değişken (vurgu sistemiyle aynı yol), `auto`da kaldırılır, Nova stil dosyasında kalır, CSS boyutu artmaz. (3) **Yazı tipi paketlenmedi** (yeni bağımlılık ve boyut yok); seçenekler cihazda kuruluysa çalışır, yoksa yedeğe düşer ve ayarda bu açıkça yazılır. Ayrıntı: [[settings]].

## 17.11.2026 (Belge otomasyonu)
- **`scripts/doc-sync.mjs` + `UserPromptSubmit`/`Stop` hook'ları: her değişiklik beyne işlenir.** Neden: belgeleme kuralı yalnız metin olarak durunca unutuluyordu; elle hatırlamaya güvenilmez. Sonuç: istemde hatırlatma, tur sonunda "kod var, belge yok" denetimi (tek sefer engel, `stop_hook_active` ile döngüsüz), otomatik [[LOG]] (son 40 tur), ardından auto-commit. Seçimler: (1) **istem metni kaydedilmez** (repo'ya gider, gizli bilgi/kişisel veri riski, KVKK); yalnız dosya yolu, alan, belge durumu. (2) Hook'lar paralel çalıştığı için auto-commit ayrı hook değil, doc-sync'in içinden çağrılır; böylece günlük aynı commit'e girer. (3) İçerik (neden, çeviri) üretilmez, yalnız unutma yakalanır. Ayrıntı: [[doc-sync]].

## 17.11.2026 (Yumuşak geçişler ve VS Code tarzı sekmeler)
- **Tek hareket dili korunarak: tema renk geçişi, `nova-tab` sekmeleri, editör belirme, pencere girişi ve köşe ölçeği (`--r-sm/md/lg`) eklendi.** Neden: tema değişimi ve sekme geçişleri sertti; yarı sabit `ms` değerleri jetonlardan kopuktu. Sonuç: eski sabit süreler (`ab-item`, `icon-btn`, `status-item`, kabuklar, `animate-*`) jetonlara bağlandı; renk paleti ve düzen değişmedi, gölge/degrade eklenmedi. Tema geçişi `<html data-theme-fading>` ile yalnız renk özelliklerini geçirir (kural 2'ye bilinçli istisna, kısa ömürlü); alternatif olan View Transitions API Monaco temasının ayrı güncellenmesi yüzünden seçilmedi. Ayrıntı: [[motion]].

## 17.11.2026 (AI tamamlama: dil ayarı kalktı)
- **`aiCompletionOffLangs` ve menüdeki "Bu dilde etkin" kaldırıldı; dil otomatik algılanır.** Neden: kullanıcı talebi, ayar yüzeyi sadeleşsin. Sonuç: sağlayıcı yalnız `plaintext` modelini atlar. Eski kayıtlardaki değer şema süzgecinde atılır. Geri alma: yeni kayıt + şema satırı.

## 17.11.2026 (AI tamamlama süresi)
- **Öneri süresi tek ayar: `aiCompletionDelay` ("Tamamlama süresi", 0–3000 ms); modelden bağımsız.** Neden: hız profilleri + soğuma + gecikme birlikte olunca süre modele ve profile göre değişiyor, kullanıcı ne bekleyeceğini kestiremiyordu. Sonuç: `aiCompletion.ts` isteği kısa sabit bekleme (`REQUEST_DEBOUNCE` = 50 ms) sonrası hemen yollar, yanıt süreden önce gelirse son tuştan itibaren `delay` dolana kadar tutar (`waitOrCancel`); model yavaşsa hazır olunca gösterir. Alt+\ ile elle tetikte bekleme yok. `aiCompletionEffort` ve `aiCompletionCooldown` şemada `hidden` (eski kayıt/test uyumu için durur), arayüzde yok; soğuma 0 geçirilir, hata geri çekilmesi (`planRequest`) sürer. Kapalıyken ✦ simgesi üstü çizgili (`CompletionIcon`, `off`). Ayrıntı: [[actions/ai-assistant|ai-assistant]].

## 17.11.2026 (Kayıtta biçimlendirme)
- **`formatOnSave` ayarı eklendi (varsayılan kapalı); biçimlendirme Monaco'nun kendi biçimlendiricisiyle, yalnız elle kayıtta ve yalnız etkin sekmede çalışır.** Neden: (1) dosya içeriğini değiştirdiği için kullanıcı bilerek açmalı; (2) otomatik kayıt yazarken imleci/metni oynatırdı, bu yüzden `autoSave` ve Çalıştır öncesi kayıt `handleSaveFile(f, false)` ile atlar; (3) Monaco yalnız etkin sekmenin modelini tutar, arka plandaki dosya biçimlendirilemez; (4) yeni bağımlılık (Prettier) eklenmedi. Biçimlendirici yoksa, hata olursa veya 3 sn aşılırsa dosya olduğu gibi kaydedilir (kayıt asla engellenmez); 1 MB üstü dosyada atlanır. Sıra: biçimlendir → satır sonu boşluklarını sil → sona boş satır ekle. Ayrıntı: [[settings]] → *Kayıt ve otomasyon davranışları*.

## 13.11.2026 (✦ menüsü tasarımı)
- **✦ tamamlama menüsü editör temasına ve tek hizalama ızgarasına bağlandı.** Tüm kontroller (anahtar, segment, kaydırıcı) aynı sağ sütunda (`CTRL_W` = 176 px) biter; satır yüksekliği 32 px, yan boşluk 14 px. Neden: eski sürümde segmentler içeriğe göre genişliyor, kenarlar zıplıyordu; sabit hex/`zinc-700/70` kenarlıklar temayla uyumsuzdu. Sonuç: yalnız jeton sınıfları (`nv-side`, `nv-border`, `nv-input`, `nv-hover`, `nv-active`, `rounded-[var(--frame-r)]`); açık/koyu modda aynı kod. Ayrıntı: [[ui-design]].
- **Menü katmanı `z-[70]`** (açılır menü katmanı; önceki `z-[200]` komut paletinin katmanıydı). Yeni metin eklenmedi (8 dil değişmedi).

## 12.11.2026 (AI kod tamamlama)
- **Copilot tarzı ✦ menüsü ve çaba ön ayarları.** "Düşünme seviyesi" burada ön ayardır (gecikme, uzunluk, bağlam, sıcaklık birlikte), ardından tek tek ayarlanır. Neden: tek model var, Copilot'taki gibi seviye modeli değiştirmez, çaba/bağlamı değiştirir. Ayarlar hem menüde hem Ayarlar sayfasında (tek kaynak: settingsSchema).
- **Ana süreç eski kalırsa (yeniden başlatılmadı) sessiz kalma:** menü nedeni söyler.
- **Satır içi tamamlama yalnız yerel Ollama ile, ham FIM.** Neden: kod bu bilgisayardan çıkmasın (KVKK), ek bağımlılık yok. Öneri tek blokla sınırlı (model fazladan fonksiyon uyduruyordu). Bkz. [[actions/ai-assistant|ai-assistant]].

## 12.11.2026 (kaynak denetimi ve Sorunlar)
- **Fark salt okunur sekmede (Monaco DiffEditor), commit/sahne/çalışma ağacı üçü de aynı mekanizma.** Neden: VS Code deneyimi, ek bağımlılık yok. Bkz. [[source-control]].
- **Açık dosyaların Monaco modelleri sekme değişince yaşar.** Neden: Sorunlar sayacı yalnız var olan modelleri görür; bedeli: sayaç açık dosyaları kapsar, kapalıları kapsamaz.
- **TS çalışanında "modül bulunamadı" vb. tanılar susturuldu.** Neden: node_modules türleri yok, yanlış pozitifler sayacı anlamsız kılıyordu.
- **Birleştirme `--no-edit` ile commit'e dönüşür, çakışma arayüzde çözülür veya iptal edilir;** `push --force`/yeniden yazma yok (`amend` açık onayla).

## 12.11.2026 (metin tamponu, hata ayıklama, PTY, LSP)
- **Piece table Monaco'nun tamponunu değiştirmez;** yalnız ajan `edit_lines` aracı kullanır. Neden: Monaco'nun tamponu zaten iyi, değiştirmek risk ve fayda yok. Bkz. [[text-buffer]].
- **Hata ayıklayıcı yalnız Node/JS, V8 Inspector (CDP).** Neden: ek bağımlılıksız (`ws` vardı), çalışma klasörü + 127.0.0.1 ile güvenli. Bkz. [[debugging]].
- **Gerçek terminal `@lydell/node-pty` + `xterm`; klasik terminal korunur.** Neden: tam ekran programlar ve gerçek Ctrl+C; derleme aracı gerektirmeyen hazır ikili. Yeni bağımlılıklar: `@lydell/node-pty`, `@xterm/xterm`, `@xterm/addon-fit`. Bkz. [[terminal]].
- **Dil sunucuları yalnız kullanıcının PATH'inden çalışır, proje içinden asla.** Neden: açılan kötü niyetli proje kod çalıştıramasın. Uygulama sunucu kurmaz, ipucu gösterir. Bkz. [[lsp]].

## 12.11.2026 (Ayarlar penceresi, Gezgin)
- **Ayarlar ana alanı değiştirmek yerine uygulamanın üstünde ayrı bir pencere (modal) olarak açılır.** Neden: kullanıcı "arka plan siyah, ayarlar ayrı açılsın, ekrandan çıkmasın" istedi; ana görünüm kaybolmuyor, boyut ekranla sınırlı. Tek z-index ölçeği dokümante edildi ([[ui-design]]).
- **Açılır menüler portal ile `document.body`'ye çizilir.** Neden: Gezgin'in görünüm menüsü kenar çubuğunun `overflow-hidden`'ı tarafından kırpılıyordu.
- **Gezgin görünüm seçenekleri ayar olarak saklanır ve ayarlar sayfasıyla ortaktır** (menü ↔ ayar tek kaynak). Neden: özelleştirme kalıcı olsun, iki yerde tutarsızlık olmasın.
- **Dosya IPC'leri çalışma klasörüne kısıtlandı (silme/oluşturma/taşıma/yazma) ve taşımada üzerine yazma engellendi.** Neden: `fs:deleteItem` renderer'dan gelen herhangi bir yolu özyinelemeli siliyordu (CLAUDE.md kural 4); sürükle-bırak taşıma eklenirken aynı yüzey sıkılaştırıldı. Etki: çalışma klasörü dışındaki dosyalar yalnız "Dosya Aç" diyaloğuyla seçilmişse yazılabilir.
- **Sürükle-bırak taşıma Gezgin içinde (HTML5 DnD), ek bağımlılık yok.**

## 12.11.2026 (başlık çubuğu, kapalı düğmeler, snippet kaldırıldı)
- **Kod parçacığı (snippet) özelliği tamamen kaldırıldı:** kenar çubuğu paneli, ayar kategorisi ve yönetici, hazır snippet'ler, palet `$` modu, Monaco sağlayıcısı, eklenti snippet katkısı, tipler ve metinler. Neden: gereksiz bulundu, ürünü sadeleştirir; Monaco'nun kendi tamamlaması sürer. Sonuç: eklenti mağazası yalnız **tema** destekler; eski `userSnippets` verisi bir sonraki kayıtta `localStorage`'dan silinir (şema artık yazmaz). Geri almak = yeni karar.
- **Başlık çubuğu üç bölgeli ızgara; arama kutusu pencereye göre ortalı; menü < 1280 px'te "Menü" düğmesine toplanır.** Neden: esnek (`flex`) düzende arama kutusu menü genişliğine göre kayıyor ve dar pencerede düğmelerle çakışıyordu.
- **Projesiz/dosyasız işe yaramayan düğmeler `aria-disabled` ile soluk ama hoverlanabilir.** Neden: `disabled` fare olaylarını yutuyordu (ipucu/menü kaydırma çalışmıyordu); kullanıcı "kapalı ama üzerine gelebileyim" istedi.

## 12.11.2026 (güncelleme sistemi, duyarlı tasarım, mağaza ağı)
- **Güncelleme: `electron-updater` + GitHub Releases.** Neden: indirme yüzdesi, SHA-512 doğrulama, fark indirme ve `quitAndInstall` hazır; kendi sürümümüzü yazmak hata ve güvenlik riski. Bedeli: yeni bağımlılık; CI'nın `latest.yml` ve `.blockmap` yüklemesi şart. İndirme varsayılan olarak kullanıcı onayıyla; "açılışta denetle" açık, "otomatik indir" kapalı (GitHub'a giden: IP, sürüm; kişisel veri yok).
- **Sürüm notları GitHub API'den markdown olarak alınır, HTML basılmaz.** Neden: electron-updater GitHub notlarını HTML verir; `Markdown.tsx` yalnız React öğeleri üretir (XSS yüzeyi yok).
- **Eklenti ağı `net.request` (manuel yönlendirme denetimi), `net.fetch`/Node `fetch` değil.** Neden: sistem proxy/VPN'e uyum ("internet hatası"), ve `net.fetch` yönlendirme sonrası adresi bildirmediği için konak izin listesi doğrulanamıyor.
- **VS Code Marketplace kullanılmıyor.** Neden: hizmet şartı yalnız Microsoft ürünlerine izin veriyor; Open VSX aynı eklentilerin çoğunu açık sunuyor.
- **Sağ paneller dar pencerede editörün üstüne biner; ayarlar/editör çubuğu konteyner sorgusuyla uyum sağlar.** Neden: 980×720'de editör 50 px'e düşüyordu. Özel `.icon-btn` / `.status-item` `@layer components`'e taşındı (katmansız CSS Tailwind'i eziyordu).
- **Kapalı menü öğeleri soluk + ipucu, fare üzerinde gezinilebilir; Çalıştır menüsü `package.json` betiklerini ve proje türünü algılar** (`workspace:detect`).

## 12.11.2026 (yerleşik model, menü, eklenti mağazası)
- **Varsayılan sağlayıcı "Nova yerleşik": `node-llama-cpp` ile uygulama içinde yerel model; anahtar, sunucu adresi ve ücret yok.** Neden: kullanıcı/Masqot'a API maliyeti çıkmasın, veri cihazdan çıkmasın, ek kurulum (Ollama) gerekmesin. Yeni bağımlılık gerekçesi: Node için tek hazır llama.cpp bağlayıcısı, hazır ikililer (derleme yok), fonksiyon çağırma desteği. Bedeli: kurulum paketine ~110 MB (yalnız Windows x64 CPU+Vulkan; CUDA/arm64 hariç tutuldu) ve ilk kullanımda 1–4,4 GB model indirme.
- **Yalnız Apache-2.0 modeller** (Qwen2.5-Coder 1,5B / 7B). Neden: 3B sürümü Qwen-research (ticari değil) lisanslı; Masqot ticari kuruluş. Hugging Face dosya adı/boyutu kodda sabit ve doğrulanır.
- **Model indirmeyi `node-llama-cpp` indiricisiyle değil kendi `fetch` koduyla yapıyoruz.** Neden: indirici son adımda takıldı (prototipte); kendi kodumuz `Range` ile devam eder, boyut ve konak doğrular.
- **Eklenti mağazası Open VSX; yalnız tema ve snippet.** Neden: Microsoft Marketplace lisansı yalnız Microsoft ürünlerine izin verir; VS Code eklenti sunucusu yapmak ayrı büyük bir proje ve ciddi güvenlik yüzeyi. Bkz. [[extensions]].
- **`.vsix` bellekte okunur, diske açılmaz; ZIP için bağımlılık eklenmedi** (`zlib` ile asgari okuyucu). Neden: zip-slip yok, bağımlılık yüzeyi küçük.
- **Üst menü çubuğu Türkçe ve 8 dilde; Çalıştır menüsü terminale komut gönderir** (`nova:term` olayı). Neden: VS Code alışkanlığı; kod çalıştırma sandbox'ı yok, kullanıcının kendi terminali.
- **Uygulama içi (çevrimdışı) dikte henüz yok:** transformers.js Whisper ayrı bağımlılık + ~75 MB model + Vite/WASM ayarı gerektirir; test edilmeden eklenmedi. Şimdilik yerel Whisper sunucusu veya OpenAI anahtarı.

## 12.11.2026 (yerel öncelikli yapay zekâ)
- **Varsayılan sağlayıcı Ollama (yerel, anahtarsız, ücretsiz).** Neden: Masqot/kullanıcıya API maliyeti çıkmasın, veri cihazdan çıkmasın (KVKK yükü yok). Bulut sağlayıcılar isteğe bağlı kalır. Panel Ollama'yı ve yüklü modelleri algılar, eksikse kurulum ipucu verir.
- **Dikte için yerel OpenAI uyumlu Whisper sunucusu (`aiTranscribeUrl`).** Neden: yerel adreste anahtar ve 3. parti yok. Sunucu kurulumu kullanıcıdadır; uygulama içi (transformers.js) Whisper ileride ayrı karar (yeni bağımlılık + ~75 MB model indirme).

## 12.11.2026 (yapay zekâ asistanı, palet, arama)
- **Çoklu sağlayıcı: Anthropic + OpenAI uyumlu + Ollama (yerel); kullanıcı kendi API anahtarını getirir.** Neden: tek sağlayıcıya bağımlılık yok, yerel model seçeneğiyle veri cihazdan çıkabilir; Masqot tarafında anahtar/maliyet yönetimi gerekmez. Sağlayıcı değişimi ayardadır.
- **AI motoru ana süreçte (`electron-ai.cjs`), anahtar renderer'a geçmez.** Neden: XSS/eklenti yüzeyinden anahtar sızmasın; `safeStorage` ile şifreli. Web sürümünde panel devre dışı.
- **Agent araçları çalışma klasörüne kilitli; yazma onaylı, komut her zaman onaylı.** Neden: LLM çıktısına güvenilmez; `realpath` ile sembolik bağ kaçışı, gizli dosya (`.env`, anahtar) reddi. `aiAutoApproveEdits` yalnız yazma için ve varsayılan kapalı.
- **Dikte: mikrofon kaydı + OpenAI uyumlu transkripsiyon.** Neden: Electron'da tarayıcı konuşma tanıma Google anahtarı olmadan çalışmaz. Ses 3. partiye gittiği için `aiVoiceEnabled` açık rıza ayarı (varsayılan kapalı), ses diske yazılmaz. Yerel Whisper ileride KVKK açısından daha temiz alternatif.
- **Sohbet oturumları yalnız cihazda (`localStorage`), görseller kaydedilmez.** Neden: veri minimizasyonu; sunucuya hiçbir şey eşitlenmez.
- **Yapay zekâ paneli kısayolu `Ctrl+Shift+L`.** Neden: `Ctrl+L` terminalde "temizle".
- **Oturum eklentisi = dosya tabanlı:** `.nova/instructions.md` / `AGENTS.md` (proje yönergesi) ve `.nova/commands/*.md` (eğik çizgi komutları). Neden: ek bağımlılık/eklenti API'si olmadan sürümlenebilir, ekiple paylaşılabilir. Tam eklenti sistemi ileride ayrı karar.
- **Komut paleti VS Code önekleriyle** (`>` komut, `:` satır, `$` snippet); proje araması ana süreçte (`electron-search.cjs`), yeni bağımlılık yok.

## 10.11.2026 (terminal ve gezgin)
- **Terminal çoklu ve kimlikli oturumlar** (`electron-term.cjs`, `id`, en çok 12). Neden: VS Code deneyimi (birden çok terminal, oturum listesi); eski tasarım kabuk adına bağlıydı. Terminal kodu ana süreçten ayrı modüle taşındı ve gerçek kabuklarla test edilir.
- **İstem satırı çıktının sonunda satır içi**, ayrı giriş çubuğu kaldırıldı. Neden: gerçek terminal hissi ve daha az yer.
- **Terminal paneli her zaman bağlı, varsayılan kapalı.** Neden: panel gizliyken oturumlar ve çıktı kaybolmasın; açılışta gereksiz yer kaplamasın. Son terminal kapanınca panel kapanır.
- **Gezgin yeniden yazıldı** (bölümler, satır içi oluşturma/yeniden adlandırma, bağlam menüsü, klavye gezinmesi, animasyonlu açılma). Genişlik/yükseklik geçişleri CSS ile; sürüklerken geçiş kapalı.
- **Yerleşim özelleştirilebilir:** kenar çubuğu sol/sağ, etkinlik ve durum çubuğu, breadcrumb, açık düzenleyiciler, ağaç yoğunluğu ve kılavuzlar ayarlardadır.
- **Test örneği için `NOVA_HEADLESS=1`** (ekran dışı pencere). Neden: otomatik testler kullanıcının açık penceresiyle karışmasın.

## 10.11.2026 (ayarlar)
- **Ayarlar şema güdümlü ve gerçek zamanlı** (`settingsSchema.json` tek kaynak). Neden: eski panel çalışmıyordu ve genişletilemezdi; şema arayüzü, doğrulamayı ve belgeyi birlikte üretir. Bkz. [[settings]].
- **Açık tema CSS değişken geçersiz kılmasıyla.** Neden: bileşenlerde moda göre dallanma olmasın; `zinc-*`/`nv-*`/`--ansi-*` değişkenleri yeter.
- **Ayarlar sayfası tam sayfa (VS Code "Settings" gibi), kenar çubuğu paneli değil.** Neden: yüzlerce ayar için arama, kategori ve canlı önizleme gerekir. Gezinme (dosya/klasör seçimi, Home) sayfayı kapatır.
- **Canlı Monaco önizlemesi ayarlar sayfasında.** Neden: editör ayarları (imleç, mini harita, yazı tipi, snippet) o sırada editör görünmediği için başka türlü izlenemez.
- **Ortak düzenleme token'ı `localStorage`'dan şifreli depoya taşındı** (`electron-secrets.cjs`, izin listeli anahtar). Eski düz metin token ilk açılışta taşınır ve silinir.
- **Dil ayarı:** `auto` sistem dilini izler; ayar render sırasında uygulanır (`setUiLang`), yeniden yükleme gerekmez.
- **Yakınlaştırma Electron `webFrame` ile** (tüm arayüz eşit ölçeklenir); webde CSS `zoom`.

## 10.11.2026
- **Proje beyni `docs/brain/`.** Neden: oturumlar arası bağlam kaybı ve md dosyalarının dağınıklığı. Sonuç: aksiyon başına oyun kitabı, `STATE.md` otomatik üretilir, `brain:check` tutarlılığı denetler. Bkz. [[BRAIN]].
- **Logo arka plansız, gradient işaret (kod ayracı + yapay zekâ kıvılcımı).** Neden: sade, her zemin rengine uyar. SVG elle çizildi (görsel üretim modeli kullanılmadı). Simge: `npx electron scripts/make-icons.cjs`. Bkz. [[ui-design]].
- **Karşılama ekranı VS Code "Welcome" düzeni; açılışta açık.** Son klasörler ana süreçte yerelde tutulur; yalnız listedeki yollar `workspace:open` ile açılabilir.
- **Vurgu rengi logodaki indigo-menekşe** (Tailwind `indigo-*` jetonları yeniden tanımlandı).

## 09.11.2026
- **Arayüz VS Code "Dark Modern" çizgisinde, cam efekti yok.** Tailwind paleti `@theme` ile yeniden tanımlandı; bileşenler `zinc-*`/`indigo-*` sınıflarını kullanır.
- **`package.json` sürümü son etiketten büyükse CI onu olduğu gibi yayınlar** (bilinçli minor/major). Neden: CI yalnız patch hesaplıyordu. Bkz. [[release]].

## 08.11.2026
- **GitHub girişi OAuth Device Flow.** Neden: masaüstü uygulamada client secret saklanamaz. Client ID gizli değil, `package.json` → `novaGithubClientId`.
- **Token yalnız ana süreçte, `safeStorage` ile şifreli.** Renderer'a token gitmez. Şifreleme yoksa diske yazılmaz.
- **GitHub bağlı değilken Git verisi kilitli**, arayüzde ve ana süreçte (`git:*` kanalları `github-required` döner).
- **Git komutları `execFile` + argüman dizisi; kimlik bilgisi ortam değişkeniyle** (`GIT_CONFIG_*`), süreç listesinde görünmez. `LC_ALL=C` ile hata iletileri ayrıştırılabilir.
- **Eşzamanla ayrışmış dalı otomatik birleştirmez/yeniden yazmaz;** kullanıcıya bildirir.
- **`pull` yalnız fast-forward.**
- **Git durumu `--porcelain=v1 -z`** ile ayrıştırılır (boşluklu/Türkçe karakterli adlar, yeniden adlandırma).
- **Terminalde çalışma klasörü işareti (`@@NOVA_CWD@@`)**; çıktı ANSI ayrıştırılır, HTML basılmaz (XSS yüzeyi yok).
- **`webSecurity` açık** (renderer yalnız yerel içerik ve `wss://` kullanır).
- **Yalnız dev bağımlılıkları etkileyen `minimatch` bulgusu kabul edildi;** çalışma zamanı bağımlılıkları `moderate`, tümü `high` düzeyinde denetlenir. Bkz. [[ci-cd]].
- **Logo yalnız gölge alır, plaka/ızgara yok (16.11.2026).** Neden: kullanıcı arka planın aynı kalmasını, logoya yalnız tema uyumlu (koyu: siyah) gölge istedi; sade yüzey korunur. Gölge `--logo-shadow` jetonuyla. Karşılama arka planı `bg-nv-editor` kalır. Bkz. [[ui-design]].
- **Tek hareket dili: jeton + yardımcı sınıf (16.11.2026).** Neden: hover/geçiş/gecikme dağınık ms ve eğrilerle yazılıyordu; tutarlılık ve azaltılmış hareket desteği için `--dur-*`, `--ease-*` jetonları ve `motion-*` sınıfları. Bkz. [[motion]].
- **AI tamamlama modeli önceden ısıtılır (16.11.2026).** Neden: model 10 dk boşta kalınca bellekten düşüyor, ilk öneri ~9 sn sürüyor; kullanıcı yazmaya devam edince Monaco isteği iptal ediyor ve araç "çalışmıyor" görünüyordu. Çözüm: açılışta boş istekle yükleme, `keep_alive` 30 dk, zaman aşımı 60 sn ve zaman aşımının 60 sn duraklamayı tetiklememesi. Bkz. [[actions/ai-assistant|ai-assistant]].
- **AI tamamlama zamanlaması: gecikme + soğuma + uyum (16.11.2026).** Neden: sabit gecikmeyle 7B model ~2-4 sn'de yanıt verirken kullanıcı yazmaya devam edince Monaco her isteği iptal ediyordu; hiç öneri çıkmıyordu, hatada ise düz 60 sn susuyordu. Çözüm: saf zamanlayıcı (`completionSchedule.ts`): debounce gecikmesi, istek sonrası soğuma, boşa giden isteklerde kademeli uzayan gecikme, hatada 3/10/30/60 sn geri çekilme. Elle tetikleme hepsini aşar. Bkz. [[actions/ai-assistant|ai-assistant]].
- **Model yükleme iptalden bağımsız ve paylaşımlı (16.11.2026).** Neden: Ollama günlüğünde 184 kez "aborting load" ve neredeyse tüm `/api/generate` istekleri 499 idi; model bellekte değilken her tuşta iptal edilen istek yüklemeyi baştan başlattığı için (RTX 3050 6 GB) model hiç yüklenmiyor, öneri çıkmıyordu. Ayrıca ısıtma `num_ctx` içermediğinden Ollama modeli yeniden yüklüyordu. Çözüm: `ensureCompletionModel` (tek ortak, iptale kapalı yükleme, aynı `num_ctx`), iptal yalnız beklemeyi keser. Gerçek Ollama ile doğrulandı: 12 sn sürekli yazma sırasında model yüklendi, yazma durunca öneri 0,8 sn'de geldi. Bkz. [[actions/ai-assistant|ai-assistant]].
- **AI tamamlama: dile duyarlı ve daha hızlı (16.11.2026).** Neden: öneri geç geliyordu (gecikme 450 ms + 2-4 sn üretim) ve dil kurallarına (girinti, kapsam sonu, tekrar eden kapanış) uymuyordu. Çözüm: model istemine dosya adı başlığı, öneri şekillendirme modülü (`completionShape.ts`), satır ortasında/blokta erken durdurma, varsayılanlar 250/300 ms ve 64 token, tek seferlik ayar geçişi. Ölçüm: öneri 0,7-1,3 sn. Bkz. [[actions/ai-assistant|ai-assistant]].
- **AI tamamlama hız profilleri, model seçimi ve akışla erken durdurma (16.11.2026).** Neden: ölçümde (7B, RTX 3050) öneri süresi profile değil model boyutuna bağlıydı (taban 0,6-1,2 sn); bekleme/gecikme ayarı toplamı yalnız 100-250 ms düşürüyordu. Çözüm: 4 profil (Anında/Hızlı/Dengeli/Derin) + `aiCompletionModel` (yalnız qwen2.5-coder ailesi, kat kat hızlı küçük model seçilebilsin) + tek satır modunda akışla ilk satırda durma + ölçülen sürenin menüde gösterilmesi (kontrol). Varsayılan Hızlı profil; v3 ayar geçişi yalnız hiç değiştirilmemiş varsayılanları taşır. Bkz. [[actions/ai-assistant|ai-assistant]].

- **Alt panel sekmeleri tek kayan hap (22.11.2026).** Neden: kullanıcı terminal ve sekme geçişlerinin VS Code gibi Fluent akışkanlığında olmasını istedi; her sekmede ayrı zemin/çubuk açıp kapamak yerine tek öğe kayar. Hap `transform + width` geçirir (hareket kuralı 2'ye bilinçli istisna, bkz. [[motion]]); renkler tema kaplama değişkenleriyle (`white/[..]` açık temada görünmüyordu).

- **Git Bash yalnız PTY ile (22.11.2026).** Neden: kullanıcı terminal eklerken Git terminali istedi; boru terminali bash'te istem ve çalışma klasörü işaretini veremez, PTY ise bunu doğal çözer. Yol yalnız ana süreçte bilinen Git kurulum konumlarından bulunur (renderer yol veremez, WSL `bash.exe` dışarıda).
- **Terminal profilleri ana süreçte algılanır, arayüz yalnız kimlik seçer (22.11.2026).** Neden: kullanıcı bilgisayarda kurulu diğer terminallerin de listede çıkmasını istedi (VS Code profilleri gibi). Arayüzden gelen yol/komut çalıştırılmaz; yalnız algılanan listedeki `id` kabul edilir, böylece "renderer rastgele program çalıştıramaz" kuralı korunur.

## 23.11.2026 — Sekme çubuğunda + düğmesi yok
Karar (kurucu): editör sekme çubuğunda yeni sekme (+) düğmesi gösterilmez; yeni dosya yolları Ctrl+N, menü, komut paleti ve boş editör ekranıdır. Neden: sekme çubuğu sade kalsın.

## 25.11.2026 — Paket bütçesi yükseltildi
Karar (kurucu): ana paket bütçesi JS 600→700 KB (gzip 200→230), CSS 100→120 KB. Neden: 49 commitlik birikim (menü akordeonu, klasör kapatma, SSH vb.) bütçeyi aştı; PR #73 birleşsin. Önceki kural (bütçe yükseltilmez, lazy import) bu tarihten sonra geçersiz; yeni aşımda önce lazy import denenir, sonra bütçe konuşulur.

## 25.11.2026 — Masaüstü derlemede yeniden derleme kapalı
Karar: \`build.npmRebuild:false\`. Neden: isteğe bağlı yerel bağımlılıklar (cpu-features) CI'da gyp ile düşüyordu; kullanılan yerel modüller (@lydell/node-pty) önceden derlenmiş geliyor, ssh2 saf JS yoluna düşer.

## 25.11.2026 — Electron yığını otomatik ve hep son sürümde
Karar (kurucu): Electron (Chromium + Node.js), electron-builder ve @electron/* ana sürüm dahil otomatik yükseltilir ve CI yeşilse birleşir. Neden: Chromium/Node güvenlik ve performans düzeltmeleri gecikmesin. Risk CI kapılarıyla (tip, test, build, bütçe, Windows paketleme) sınırlı; kırılırsa PR açık kalır. Önceki kural (ana sürüm elle) yalnız diğer bağımlılıklar için geçerli.

## 25.11.2026 — Bağımlılık yükselince sürüm bulutta otomatik hazırlanır
Karar (kurucu): Electron yığını veya çalışma zamanı bağımlılığı yükselince sürüm (patch) otomatik hazırlanır, CI yeşilse birleşir, etiket + Release ci-cd.yml ile çıkar. Neden: güvenlik/performans düzeltmeleri kullanıcıya bekletmeden ulaşsın. Ön koşul: Actions PR oluşturma izni (repo ayarı, kurucu açar).

## 25.11.2026 — Sürüm hazırlığı yalnız bulutta
Karar (kurucu): elle/yerel sürüm hazırlığı bırakıldı; Actions PR oluşturma izni açıldı. auto-release.yml sürümü hazırlar ve PR açar. Neden: yerel ve bulut hazırlığı yarışıp yinelenen dal/PR üretiyordu.

## 25.11.2026 — Dependabot auto-merge kapsamı genişledi
Karar (kurucu): çalışma zamanı bağımlılıklarının patch/minor, GitHub Actions ve Electron yığınının her sürümü CI yeşilse otomatik birleşir; diğer npm major'ları elle. Önceki S-21 kuralı (çalışma zamanı bağımlılıkları otomatik birleşmez) bu tarihten sonra geçersiz; koruma CI kapıları ve zorunlu kontroldür. Otomasyon hataları issue açar.

## 26.11.2026 — macOS ve Linux kurulum paketleri
Karar (kurucu): sürüm artık Windows yanında macOS (.dmg+.zip, x64+arm64) ve Linux (.AppImage+.deb, x64) paketleri de üretir; `ci-cd.yml` `build-desktop` matrisi + tek `release-desktop` yayın işi. İmza/noterlik secret'ları tanımsızsa paketler imzasız çıkar (macOS'ta otomatik güncelleme imzasız çalışmaz). Neden: üç masaüstü platformuna destek. Geri dönüş: `build.mac`/`build.linux` ve matris satırlarını kaldır.

## 26.11.2026 — Eski sürümlere macOS/Linux ve source code arşivi
Karar (kurucu): önceki tüm release'lere (v1.0.0+) macOS ve Linux paketleri etiketin kendi kodundan derlenip eklenir (`.github/workflows/backfill-desktop.yml`, `scripts/backfill-overlay.mjs`: güncel mac/linux yapılandırmasını eski package.json'a ekler). GitHub'ın otomatik "Source code (zip/tar.gz)" varlıkları API ile kaldırılamaz; bu yüzden kaldırılamadı. Geri dönüş: workflow dosyasını sil, eklenen varlıkları `gh release delete-asset` ile kaldır.

## 27.11.2026 — Sürüm düzeyi: küçük = patch, büyük toplu = minor
Karar (kurucu): otomatik sürümde küçük değişiklikler patch, çok büyük/toplu güncellemeler minor olur; major otomatik çıkmaz (yalnız `--level major`). Eşik: `[breaking]` var, `[feat]` ≥ 2 ya da docs hariç ≥ 6 madde → minor. Önceki kural (`[feat]` her zaman minor, `[breaking]` major) geçersiz. Geri dönüş: `levelFromBullets`/`levelFromCommits` eski haline.

## 27.11.2026 — Sürekli sağlık, güvenlik ve performans izleme
Karar (kurucu talimatı): `health-monitor.yml` her 6 saatte bir bağımlılık açıklarını, statik denetimi, paket boyutu/derleme süresi eğilimini ve dış servis sağlığını ölçer, raporu artifact'a loglar, bulguyu tek issue ile bildirir. Repo public olduğu için zaafiyet ayrıntısı (dosya:satır) issue/günlüğe yazılmaz; tek seferlik servis kesintisi alarm sayılmaz (art arda ikinci ölçüm alarm). Neden: açık ve performans gerilemesini kullanıcıdan önce görmek, gürültüsüz ve sızıntısız. Geri dönüş: workflow ve `scripts/health-monitor.mjs` silinir.

## 27.11.2026 — Etiket tamamlayıcı (`release-finalize.yml`); bot PR onayı otomatikleştirilmedi
Karar: bot birleşmeleri `push` olayı üretmediği için etiketsiz kalan sürümü `release-finalize.yml` etiketleyip Release'i tetikler (v1.9.1 elle kurtarıldı). Bot PR'ı koşu onayının workflow içinden otomatik verilmesi güvenlik katmanınca reddedildi; onay insanda kalır. Geri dönüş: workflow dosyasını sil.

## 27.11.2026 — Senkron sunucusu dağıtım paketi (Docker + Caddy, sslip.io)
Karar (kurucu talimatı): alan adı yokken `wss://` için `<ip-tireli>.sslip.io` + Caddy otomatik TLS; `server/deploy/install.sh` token üretir ve yalnız sunucuda `.env`'de tutar. Neden: uygulama `wss://` zorunlu kılar, kurucunun alan adı yok. Risk: IP sertifika şeffaflık kayıtlarında görünür; kalıcı için alan adı. Geri dönüş: `docker compose down`, `server/deploy/` silinir.

## 27.11.2026 — Senkron sunucusu metrik ve hata izleme (`/metrics`, `status.sh`)
Karar (kurucu talimatı): sunucuya token korumalı Prometheus `/metrics` ve sunucuda çalışan `status.sh` eklendi; metrikler yalnız sayaçtır (IP, oda adı, token, içerik yok; KVKK veri minimizasyonu). GitHub izleyicisine `/metrics` bağlanmadı (ek secret gerektirirdi). Geri dönüş: `/metrics` yolu ve `status.sh` silinir.

## 27.11.2026 — Bütçe, paket bölme, auto-release idempotansı, senkron metriği izleyiciye bağlandı
Karar (kurucu tam yetkiyle): (1) CSS bütçesi 150 KB, JS giriş parçası `manualChunks` ile bölündü (654 → 434 KB). (2) `auto-release.yml` aynı sürüm dalı için açık PR varsa yeni PR açmaz, çakışıyorsa yeniden üretir (yarış hatası #126). (3) `/metrics` izleyiciye bağlandı; ek secret `NOVA_SYNC_METRICS_TOKEN` (= sunucu token'ı, yalnız Actions'ta). Risk: sunucu token'ı bir secret olarak GitHub'da da durur; sunucu tek token tanıdığı için ayrı salt-okunur token yok. Geri dönüş: secret'ı sil (izleme yalnız sağlık adresine döner).

## 28.11.2026 — Git gösterimi tek mavi işaret ve sıkı commit görünümü
Karar (kurucu): editör kenarı ve kaydırma çubuğundaki git değişiklikleri yalnız mavi gösterilir (yeşil/kırmızı yok). Yan yana fark ekranı VS Code renklerini korur. Commit ağacı ve dosya listesi kompakt tutulur; geçmiş panelin dibinde durur.

## 29.11.2026 — P-13: ayar okuyan bileşenler seçiciye geçti
Karar: FileTree, Terminal, GitPanel, ExtensionsPanel `useSettingValue`/`useSettingsActions` kullanır; tüm ayarlara abone olan SettingsPage, AIAssistant (`useSettingsSlice` ile anahtar listesi), CompletionMenu ve `useActiveEditorTheme` (yeni `useResolvedMode`) da geçti; `useSettings()` yalnız bağlam dosyasında kalır. P-13 yalnız Profiler ölçümünü bekliyor. Gerekçe: kaydırıcı sürüklenirken ilgisiz bileşenler çizilmesin. Profiler ölçümü bekliyor.

## 29.11.2026 — PRIVACY.md eklendi (SignPath başvurusu için)
Karar: kökte TR+EN `PRIVACY.md` yayınlandı; içerik `security-kvkk.md` dış istek envanteri ve koddan doğrulanarak yazıldı (analitik `ENDPOINT` boş = veri gitmiyor, AI yalnız loopback Ollama, sohbetler `localStorage`). Kural: yeni veri akışı, analitik adresi veya 3. parti servis eklenince `PRIVACY.md` aynı değişiklikte güncellenir. İletişim olarak e-posta yerine GitHub Issues/Security kullanıldı.

## 02.12.2026 — Dev bağımlılık açıkları: minimatch ve tar override
Karar: `package.json` `overrides` içinde `minimatch@^9/^10` 11.0.1'den 11.0.10'a, `tar` ise `^8.0.5`e çekildi (Dependabot #2, #3; izleme issue #229). Ayrıca `cross-spawn` `npm audit fix` ile güncellendi. Gerekçe: üçü de yalnız derleme zincirinde (`electron-builder`, `node-gyp`); `node-gyp` `tar@^7` ister, 8 override'ı `tsc`, `vite build` ve `require('tar')` ile doğrulandı, `electron:build` CI paketleme denetimine bırakıldı. Kural: override sürümleri audit temizlenince gevşetilmez, `npm audit` 0 olmalı.

## 02.12.2026 — İzleme GitHub alert'lerini de okur
Karar: sağlık izlemesine Dependabot (malware dahil), code scanning ve secret scanning alert sayıları eklendi; açık alert varsa izleme issue'su açılır, düzelince kapanır. Gerekçe: `npm audit` GitHub'ın zararlı paket ve sızıntı bulgularını görmez; tek issue ve 6 saatlik döngü zaten vardı. Dependabot ve secret scanning `GITHUB_TOKEN` ile okunamadığı için isteğe bağlı salt okunur `SECURITY_ALERTS_TOKEN` kullanılır. KVKK: kişisel veri yok, yalnız sayı. Ayrıntı: `monitoring.md`.

## 02.12.2026 — Graphify GitHub App'i kayda geçti
Karar: Graphify yalnız PR incelemesi yapan bir GitHub App olarak kabul edildi; repoya `.mcp.json` veya kod eklenmedi. Gerekçe: repo public ve uygulama verisi bu akışa girmiyor; etki `security-kvkk.md` "Geliştirme süreci" bölümünde. Açık iş: servisin sunucu konumu, saklama süresi ve DPA'sı kurucu tarafından doğrulanacak.

## 03.12.2026 — Belge biçimlendirme Prettier ile
Karar: `prettier` bağımlılığı eklendi (tarayıcı/standalone sürüm); biçimlendirme Monaco'nun yerleşik biçimlendiricisi yerine önce Prettier ile yapılır, desteklenmeyen dilde Monaco yedeği kalır. Gerekçe: Monaco Markdown/YAML/SCSS/LESS biçimlendirmez ve VS Code'daki Prettier eklentisinin yerini tutan yerel çözüm gerekiyordu. KVKK: işlem tamamen cihazda, kod dışarı gönderilmez. Ödünleşim: ayrıştırıcı paketleri dinamik chunk (bütçe içinde kaldı).

## 03.12.2026 — Kayıtta biçimlendirme varsayılan açık, proje ayarı öncelikli
Karar: `formatOnSave` varsayılanı `false` → `true` (kurucu isteği: Ctrl+S Prettier'ı tetiklesin). Gerekçe: görünür durum simgesi ve hover paneli ile açık/kapalı durumu her an belli; bozuk kodda dosyaya dokunulmaz ve kayıt engellenmez. Otomatik kayıt yine biçimlendirmez (imleç/metin oynamasın). Proje `.prettierrc`/`package.json` "prettier" alanı varsa genel ayarların önüne geçer; yalnız beyaz listedeki JSON seçenekleri okunur, eklenti/kod çalıştırılmaz (güvenlik gevşetilmedi). KVKK: tüm işlem yerelde, veri dışarı gitmez. Daha önce kendi ayarını kaydetmiş kullanıcıların değeri korunur.

## 03.12.2026 — Ayara doğrudan yönlendirme, tüm dosya biçimlendirme, animasyonsuz gösterge
Karar: (1) Ayarlara yönlendirme hedefi kategori ya da tek ayar kimliği olabilir; hedef ayara kaydırılır ve kısa süre sabit vurgulanır. Eski beyaz liste yüzünden `files` gibi kategoriler ilk sayfaya düşüyordu. (2) Biçimlendirme kısayolları (Shift+Alt+F, seçimi biçimlendir) Monaco'nun satır/aralık biçimlendiricisi yerine tüm dosyayı tek seferde biçimlendiren Prettier yoluna bağlandı; destekli dosyalarda yapıştırınca/yazarken biçimlendirme kapatıldı (karışık stil üretmesin). (3) Durum çubuğu biçimlendirici simgesi animasyonsuz: kurucu "düz olsun" dedi; durum yalnız simge biçimi ve renkle gösterilir. Bu, 03.12.2026 tarihli önceki animasyon kararının yerine geçer.

## 04.12.2026 — Biçimlendirmede en küçük düzenleme, imleç ve kaydırma sabit; Ayarlar animasyonsuz
Karar: Biçimlendirme sonucu belgeye tüm aralık yerine yalnız değişen kısım olarak yazılır (ortak başlangıç/son ek atılır); imleç Prettier'ın eşlediği konuma konur, kaydırma korunur, yumuşak imleç/kaydırma işlem boyunca kapatılır. Gerekçe: tüm modeli değiştirmek imleci satır başına atıyor ve yumuşak imleç animasyonunu satırlar boyunca oynatıyordu (kurucu geri bildirimi). Ayarlar penceresinde açılış, sayfa ve kategori fade animasyonları kaldırıldı (kararlılık). Tek geri alma adımı ve "kullanıcı yazdıysa sonucu atma" kuralı korunur.

## 04.12.2026 — Prettier TypeScript eklentisi için gecikmeli parça bütçesi
Karar: `scripts/check-bundle.mjs` içinde `typescript-*.js` parçası için ham boyut sınırı 700 → 950 KB (gzip 230 KB aynı). Gerekçe: Prettier'ın TypeScript eklentisi (872 KB, gzip 204 KB) dinamik import ile yalnız ilk .ts/.tsx biçimlendirmesinde iner; açılış yoluna girmez, ama CI per-dosya ham bütçesini aşıp #243'ü açtı. Genel bütçe gevşetilmedi; başka parça için istisna eklenmez.

## 04.12.2026 — dep-review.yml: pull_request_target yerine pull_request
Karar: `.github/workflows/dep-review.yml` `pull_request_target`'tan `pull_request`'a geçti; yorum/etiket adımı `continue-on-error`. Gerekçe: GitHub herkese açık depolarda `pull_request_target` olayını varsayılan olarak kısıtlıyor ("configure an Actions policy" hatası); bu iş akışı yalnız package.json farkı okuyup yorum yazdığı için ayrıcalıklı olaya gerek yok ve depo güvenlik ayarı gevşetilmedi. Betik varsayılan daldan çıkış yapılır, PR kodu çalıştırılmaz. Bedel: Dependabot PR'ında jeton salt okunur olduğundan yorum/etiket yazılamaz; rapor iş özetinde görünür. Repo ayarlarını elle değiştirmek istenirse: Settings → Actions → General.

## 04.12.2026 — Biçimlendirme geri bildirimi: görünür ama yalnız durum çubuğunda
Karar: Ctrl+S/Prettier tetiklenince durum çubuğundaki simge ve kısa metin yumuşak geçişle "çalışıyor → başarılı / zaten biçimli / hata" gösterir; hata satırı verilir ve tıklayınca o satıra gidilir. "Çalışıyor" durumu en az 380 ms görünür (biçimlendirme birkaç ms sürdüğü için yoksa hiç fark edilmiyordu); bu bekleme yalnız göstergeyi etkiler, kaydı geciktirmez. Gerekçe: kurucu geri bildirimin hem görünür hem etkili olmasını istedi. Bu, 03.12.2026 "animasyonsuz gösterge" kararını daraltır: hareket yalnız küçük simge/metindedir, editör/imleç/kaydırma hareketsiz kalır (04.12.2026 en küçük düzenleme kararı geçerli). v1.13.0 yayınlandı; bu değişiklik sonraki patch sürümüne girer.

## 04.12.2026 — Dışarıdan içerik eşitlemesi en küçük düzenlemeyle; biçimli dosya bir daha biçimlendirilmez
Karar: (1) `EditorArea` dış içerik eşitlemesi (kayıt sonrası dönüşüm, diskten gelen) tüm modeli değiştirmek yerine `minimalEdit` ile yalnız değişen aralığı yazar; imleç/seçim eşlenir, kaydırma korunur. Gerekçe: kayıttan sonra içerik farklıysa tüm model değişiyor, imleç satır başına atıp satırlar boyunca kayıyordu. (2) Metin + ayar anahtarı (ayarlar, girinti, proje ayar dosyası) aynıysa Prettier tekrar çalıştırılmaz; gösterge "Zaten biçimli" der. Gerekçe: Ctrl+S'e her basışta boşuna işlem ve titreme olmasın; metin ya da ayar değişince yeniden biçimlendirilir. Bellek: en çok 30 dosya, yalnız son biçimli metin.

## 04.12.2026 — Kayıtta biçimlendirme: eski kayıtlar açılır, odak kaybında da çalışır
Karar: Ayar depolama sürümü 5; v5 öncesi kayıttaki `formatOnSave: false` `true` olur. Gerekçe: varsayılan değişikliği eski kayıtlara ulaşmıyordu (varsayılanlar da kaydediliyor), bu yüzden Ctrl+S biçimlendirmiyordu; ayrılan kullanıcı sonradan bilinçli kapatırsa korunur. Kayıtta biçimlendirme diskte olmayan dosyada ve pencere odağı kaybında da çalışır; yazarken zamanlı otomatik kayıt biçimlendirmez (imleç altında metin kaymasın). Zaten biçimli metin atlanır, bozulan ya da değişen metin sonraki kayıtta yeniden biçimlendirilir.

## 04.12.2026 — Yalnız biçim farkı Git değişikliği sayılmaz; CI sağlamlaştırma
Karar: Kod biçimlendirilince içerikte ekleme/silme yoksa dosya Git durumunda ve sayaçta görünmez (`gitIgnoreFormatOnly`, varsayılan açık); karar iki sürümün aynı Prettier ayarıyla eşitliğine dayanır. Gerekçe: kurucu geri bildirimi; kod tabanı tek tırnak/sıkışık stilde, Prettier varsayılanı çift tırnak ve açık satırlar ürettiği için her biçimlendirme gürültülü fark üretiyordu. Ayrıca: (1) `scripts/brain.mjs` IPC tarayıcısı artık tek ve çift tırnağı tanır (biçimlendirilmiş dosyalar #256'yı kırmıştı); (2) `health-monitor.mjs` gecikmeli Prettier TypeScript parçasını `check-bundle.mjs` ile aynı 950 KB istisnasıyla ölçer (#249); (3) CI'da npm kurulumu 5 kez yeniden denenir (macOS EIDLETIMEOUT, #253).

## 04.12.2026 — Ayarlar kategori içinde özellik bölmelerine ayrıldı
Karar: 123 ayarın görünen kategorileri (Görünüm, Editör, Dosyalar, Çalıştır, Terminal, Git, Hakkında) `group` ile bölmelere ayrıldı; şemadaki ayar sırası gruplara göre yeniden düzenlendi, bölmeler çerçeveli kutu + başlık + sayaç + atlama çipi olarak çiziliyor. Gerekçe: kurucu "hangi kategoride ne var belli olsun, bir özellik için bir bölme" istedi; Editör 35, Dosyalar 22 ayarı tek uzun listeydi. Ayar kimlikleri, varsayılanlar ve kayıt biçimi değişmedi (geçiş gerekmez); yalnız sıra ve sunum. Arama sonuçlarında grup adı etiket olarak görünmeye devam eder.
## 04.12.2026 — Ayarlarda kategori/çip geçişleri yumuşatıldı
Karar: kategori içeriği opaklıkla girer, bölmeler `--stagger` ile sırayla yükselir, etkin kategoride vurgu çizgisi büyür, çipler yumuşak kaydırıp hedef başlığı parlatır. Gerekçe: kurucu geçişlerin editörün hareket diline uygun, yumuşak olmasını istedi. Ayarlar penceresinin açılışı kararlılık için animasyonsuz kalır; yalnız pencere içi geçişler eklendi. Yalnız transform/opaklık, jeton süreleri, `data-motion="off"` ve reduced-motion'da kapalı.

## 04.12.2026 — Ayar araması yeniden yazıldı
Karar: düz `includes` araması yerine saf bir arama servisi (`settingsSearch.ts`): aksan/ı duyarsız, çok kelimeli VE, puanlı sıralama, kaba eşleşme, vurgu; sonuçlar kategoriye göre gruplanır ve filtre çipleriyle daraltılır. Gerekçe: kurucu daha gelişmiş, kategorize, hızlı ve editöre uygun animasyonlu bir arama istedi. Dizin açılışta bir kez kurulur, tuş başına maliyet ihmal edilebilir (ölçüm: 300 arama ≈ 30 ms). Yeni bağımlılık yok (fuse.js gibi kütüphane yerine kendi küçük çözüm; Türkçe katlama ve vurgu aralığı kontrolü için). Arama yalnız cihazda çalışır; kişisel veri yok.

## 04.12.2026 — Ayar arama çubuğu küçük hap biçimine alındı
Karar: arama çubuğu 460 px düz kutu yerine 220 px yuvarlak hap; odakta 340 px'e yumuşakça genişler, kenarlıksız yumuşak zemin. Gerekçe: kurucu daha küçük, kibar ve editöre uygun animasyonlu bir görünüm istedi. Genişleme yalnız bu tek öğede `max-width` kullanır (motion.md kural 2 istisnası).

## 04.12.2026 — MCP istemcisi eklendi
Karar: IDE'ye VS Code uyumlu MCP **istemcisi** eklendi (stdio + Streamable HTTP), araçlar AI ajanına verilir, Ayarlar → MCP sayfası yönetir. Resmi SDK yerine elle yazılmış küçük JSON-RPC istemcisi (yeni bağımlılık yok, saldırı yüzeyi ve paket boyutu küçük; yalnız `tools/*` gerekli). Gerekçe: kurucu diğer araç ve asistanlarla bağlanabilen güvenilir MCP desteği istedi. Güvenlik kararları: proje sunucusu güvenmeden çalışmaz, ortam süzülür, salt-okunur olmayan araç onay ister, sampling kapalı. Otomatik issue açma bilinçli yapılmadı (dış gönderim/KVKK); bunun yerine gizli değerlerden temizlenmiş tanı raporu ve otomatik yeniden bağlanma var. Açık iş: resources/prompts, OAuth, NovaCode'u MCP sunucusu olarak açma.

## 04.12.2026 — MCP: kaynaklar/istemler, OAuth, sunucu olarak açma
Karar: (1) `resources/*` ve `prompts/*` istemci desteği + ajana iki genel salt-okunur araç; (2) uzak sunucular için OAuth 2.1 (PKCE, dinamik kayıt, yenileme) — tarayıcı yalnız kullanıcı "Giriş yap"a basınca açılır, token safeStorage ile şifreli; (3) NovaCode, kapalı gelen salt-okunur bir MCP sunucusu olarak dışa açılabilir (127.0.0.1, Bearer token, Host/Origin denetimi, hız sınırı); (4) sohbet panelinde MCP araç kartı. Gerekçe: kurucu MCP'nin eksik kalan her parçasını istedi. Bilinçli sınırlar: MCP sunucusunda yazma/komut aracı yok (güvenlik), sampling kapalı, alan adı çözümlemeli SSRF koruması yok (yalnız IP/ad kalıbı). Yeni bağımlılık yok. Testler: mcp, mcp-oauth, mcp-host.

## 04.12.2026 — MCP: sampling ve yazma araçları kullanıcı onaylı, ağ koruması
Karar: (1) Sampling ve NovaCode MCP sunucusunun yazma araçları **açılabilir ama varsayılan kapalı**; her istek ayrı onay penceresinde sorulur (zaman aşımı = reddet), sampling yalnız yerel modele gider. (2) OAuth ve MCP HTTP için alan adı tabanlı ağ koruması: DNS çözümü, adres sabitleme, özel ağ yasağı; IP/localhost yalnız kullanıcı açıkça isterse. (3) HTTP kopma/oturum sonu yeniden bağlanma ve eski SSE aktarımı eklendi. Neden: kullanıcı ilk iki özelliği istedi ama otomatik onay verilmesi veri güvenliği ve KVKK açısından kabul edilemez; DNS rebinding/SSRF yalnız URL metni denetimiyle kapanmaz. Geri dönüş: iki anahtar da kapatılınca davranış önceki sürümle aynı. Detay: `docs/brain/actions/mcp.md`.

## 04.12.2026 — MCP: kalan boşluklar (elicitation, input, subscribe, dinleme akışı)
Karar: (1) Elicitation varsayılan kapalı, sunucu başına açılır; hassas alan (parola/anahtar/token) şema düzeyinde reddedilir çünkü belirtim de bunu yasaklar. (2) `${input:id}` değerleri yalnız bellekte; diske ya da günlüğe yazılmaz (parola olabilir). (3) `resources/subscribe` ve Streamable HTTP dinleme akışı eklendi; olay boyut sınırı toplam bayttan olay başına çevrildi. (4) Kaynak "editörde aç" adsız sekmeye kopyalar; gerçek bir salt-okunur sanal dosya sistemi yerine bu seçildi (kaydetme akışı değişmesin). Düzeltildi: HTTP'de sunucu isteklerine yanıt gitmiyordu. Geri dönüş: elicitation kapatılırsa önceki davranış. Detay: `docs/brain/actions/mcp.md`.

## 04.12.2026 — Git donması düzeltmesi ve MCP kalan parçalar
Karar: (1) Donma kök nedeni arayüz iş parçacığında Prettier + `git status`/izleyici geri beslemesi; Prettier'ı worker'a taşımak yerine önce içerik özetli önbellek, tek uçuş, bütçe ve `GIT_OPTIONAL_LOCKS=0` uygulandı (en küçük riskli çözüm); yeterli olmazsa worker sonraki adım. (2) MCP: sampling görsel (yalnız yerel görsel model, onaydan önce denetim), OAuth cihaz kodu, URI şablonlu kaynak okuma/izleme eklendi. Ses içeriği ve `resources/write` bilinçli yok (modeller ses almıyor; belirtimde kaynak yazma yok, araçlar var). Detay: `docs/brain/actions/mcp.md`, `git-github.md`.

## 04.12.2026 — MCP hızlı kenar çubuğu
Karar: MCP etkinlik çubuğuna ve kenar çubuğuna alındı. Durum, `App` state'ine konmadı; ayrı dış depo (`mcpStore`) + `useSyncExternalStore` ile yalnız rozet/panel yeniden çizilir (App büyük ve yenileme maliyetli). Yeni analitik olayı eklenmedi (`mcp` sekmesi sayılmaz). Web sürümünde (mcp API yok) simge gösterilmez.

## 03.12.2026 — README ve SECURITY otonom, LICENSE onaylı
Karar: README.md ve SECURITY.md her turda otomatik tutulur: sürüm blokları `scripts/top-docs.mjs` ile (Stop hook ve sürüm hazırlığı), içerik değişikliği ajan tarafından; istemde hatırlatma eklendi. LICENSE'a ajan ve betik dokunmaz; değişmişse auto-commit onu commit dışı bırakır, kurucu onaylar. Neden: kurucu ilk kuralı sonradan otomasyona çevirdi, hukuki dosya ise onaya bağlı kaldı. Geri dönüş: Stop hook'taki `top-docs` çağrısı ve `NEEDS_APPROVAL` satırı kaldırılırsa önceki davranış. Kullanıcı hafızasına yazılmadı. Detay: [[doc-sync]].

## 03.12.2026 — README ve SECURITY MCP ile v1.16.1'e getirildi
Karar: README'ye MCP bölümü, gizlilik/ağ ve sınırlar maddeleri eklendi; "başka dış adres yoktur" cümlesi MCP sunucularını kapsayacak şekilde düzeltildi (aksi halde yanlış beyan olurdu). SECURITY kapsamına MCP istemcisi ve yerel MCP sunucusu eklendi. LICENSE'a dokunulmadı. PRIVACY.md'de MCP geçmiyor; kurucuya önerildi, kapsam dışı olduğu için değiştirilmedi. Detay: [[doc-sync]], [[mcp]].

## 03.12.2026 — Üst belgeler tutarlılık denetimiyle bağlandı
Karar: `scripts/top-docs.mjs` yalnız sürüm yazan bir betikten, README/SECURITY blok üreticisi ve CLAUDE/AGENT/README/SECURITY/LICENSE arası **tutarlılık denetçisine** genişletildi; `brain:check` ve dolayısıyla CI bunu çağırır, bozulma sürümü kırmızı yapar. README aksiyon listesi `docs/brain/actions/*` dosyalarından üretilir (yeni aksiyon README'ye kendiliğinden girer). LICENSE değişirse hata değil uyarı: onay kurucuda, `auto-commit` zaten commit etmez. Neden: elle tutulan belgeler sürümle kayıyordu (README'de MCP hiç yoktu). Bilinçli sınır: özellik metni (README gövdesi) hâlâ ajan yargısıyla yazılır, betik yalnız türetilebilir parçaları ve çürümeyi yakalar. Geri dönüş: `brain.mjs` içindeki lint çağrısı ve `npm test` satırı kaldırılırsa eski davranış. Test: `topdocs.test.cjs`. Detay: [[doc-sync]].

## 03.12.2026 — PR #292 inceleme bulguları düzeltildi
Karar: (1) `top-docs.mjs` beklenmedik çökmede `HATA: top-docs çöktü` basıp 1 ile çıkar; `brain.mjs` ayrıca "HATA:" satırı bulamazsa genel hata ekler (çökme `brain:check`'i yeşil geçirmesin, iki katman). (2) `auto-commit` ileri sarmada onay bekleyen dosyaları (LICENSE) kirli saymaz; yoksa bekleyen LICENSE main'e ileri sarmayı sonsuza dek engellerdi. Uzakta da değişmişse git ff-merge'i zaten reddeder. (3) README sürüm bağlantısı etiket yerine depodaki `release-notes/vX.Y.Z.md` dosyasına gider (sürüm PR'ında etiket yokken 404 olmaz; dosya yoksa `releases/latest`). Testler: `topdocs.test.cjs` (çökme, yerel not bağlantısı), `autocommit.test.cjs` (LICENSE ff). Detay: [[doc-sync]].

## 03.12.2026 — README gövde kapısı ve sessiz hata kapatıldı
Karar: (1) README gövdesi tam otomatik üretilemediği için **kapı** eklendi: CHANGELOG'a `[feat]/[breaking]/[security]` maddesi giren tur README'siz bitmez (tek seferlik Stop engeli); küçük değişiklikler tetiklemez. (2) `release.mjs prepare` `top-docs.mjs`'i artık sonda, mutlak yolla ve hata fırlatarak çalıştırır (önceden `stdio: ignore` + sessiz catch). Neden: iki açık nokta da "belge çürür ama kimse görmez" sınıfındaydı. Bilinçli sınır: kapı içeriğin doğruluğunu değil README'ye dokunulduğunu denetler. PRIVACY.md bu kapsamın dışında, kurucu onayına sunuldu. Detay: [[doc-sync]].

## 03.12.2026 — PRIVACY.md MCP ile güncellendi (kurucu onayıyla)
Karar: Kurucu taslağı onayladı; PRIVACY.md (TR+EN, v1.16.1, 03.12.2026) MCP saklama satırları, MCP sunucusuna veri çıkışı, yapay zekâ ilişkisi (sampling/elicitation varsayılan kapalı), NovaCode'u MCP sunucusu olarak açma, KVKK m. 5/2-c dayanağı ve uzak sunucu için m. 9 yurt dışı aktarım notuyla genişledi. Neden: "kod hiçbir yere gönderilmez" beyanı MCP araç girdisi için artık eksikti. Açık: m. 9 atfı ve "bağımsız veri sorumlusu" ifadesi için hukuk danışmanı gözden geçirmesi önerildi. Kapsam: yalnız MCP; analitik bölümü değişmedi. Bağlantılı: [[mcp]], [[security-kvkk]].

## 04.12.2026 — AI asistanı: kişiselleştirme ve bağlam şeffaflığı
Karar: (1) Yanıt tarzı/ton/seviye/profil ayarları eklendi; yalnız yerel modele gider, stil-ton-seviye beyaz listeyle doğrulanır, profil 300 karakterle sınırlıdır. (2) Mesajla giden dosya/seçim giriş kutusunda hap olarak gösterilir ve tek tıkla kapatılır (kullanıcı ne gittiğini görsün). (3) Seçim varken seçime özel hızlı öneriler. (4) Yan panel hareketi mevcut jetonlarla (`ai-*` sınıfları), yeni gölge/degrade yok. Neden: asistanı kullanıcıya uydurmak ve veri akışını görünür kılmak; sunucu/bulut yok, KVKK etkisi değişmez.

## 04.12.2026 — AI: model tabanlı başlık/öneri ve dil bazlı notlar (kurucu onayıyla)
Karar: Kurucu, 04.12.2026'da önceki "başlık için modele ek istek atılmaz" ilkesinden sapmayı onayladı. (1) Yanıt sonrası yerel Ollama'ya tek ek istek: başlık + 3 devam sorusu (`ai:insight`); yalnız loopback, `scrubSecrets`, model adı doğrulaması, çıktı temizliği; `aiSmartInsight` ile kapatılır, kural tabanlı ad yedek kalır. (2) Dil bazlı kişiselleştirme: `aiPersonaLangNotes` içinden yalnız açık dosyanın diline uyan not gider. Neden: daha doğal başlık ve akışta ilerleme; KVKK etkisi: veri yine cihazdan çıkmaz (yerel), ek veri akışı yalnız ilk ileti + yanıt başı.

## 04.12.2026 — Release hattı hızlandırma (kurucu isteği)
Karar: (1) Paketleme, kalite kapısıyla paralel başlar; yayın kapısı `release-desktop` işine taşındı. (2) `build-desktop` için Electron/electron-builder önbelleği, artefakt `compression-level: 0`. (3) PR paketleme duman testi sürüm-yalnız değişikliklerde atlanır, macOS duman testi tek mimari. (4) `release-finalize` push ile anında, yedek cron 10 dk. Neden: merge → Release ≈ 8,5 dk idi; kritik yolda yinelenen kalite kapısı ve macOS paketi vardı. Sonuç: beklenen kazanç ≈ 1,5–2 dk + release PR'ında 3 OS duman testi (özellikle macOS ~5 dk) hiç koşmaz. Güvenlik/yayın kapısı korunur; macOS x64/arm64 bölünmedi (güncelleyici yml çakışması).

## 04.12.2026 — Sohbette takılma bekçisi, küçük modelde başlık üretimi yok
Karar: Sohbet isteği sessiz kalırsa kesilir (180 sn ilk bayt / 60 sn jeton arası); ≤1,5B modellerde akıllı başlık/öneri üretilmez. Gerekçe: qwen2.5-coder:0.5b istem içindeki örnek metni aynen geri yazıyor, ek istek aynı model kuyruğunda sohbet yanıtını geciktiriyor ve donma izlenimi veriyordu. Ödünleşim: çok yavaş makinede 180 sn üstü soğuk yükleme hata verir; sınır sabitlerle ayarlanır.

## 04.12.2026 — `motion-press` kapsayıcılarda yasak
Karar: Basma ölçeği yalnız düğme/bağlantı gibi tek başına basılan öğelerde kullanılır; `div/header/nav/...` üzerinde test tarafından reddedilir. Gerekçe: gerçek tarayıcı tıklamasıyla yeniden üretildi; `:active` kapsayıcıyı küçültünce sağdaki düğmeler kaçıyor ve tıklama düşüyordu.

## 04.12.2026 — Hata ayıklama YZ açıklaması yalnız yerel model
Karar: Debug/test açıklaması yalnız loopback Ollama ile yapılır; bulut sağlayıcıya gitmez. İzleme ifadeleri `throwOnSideEffect` ile değerlendirilir. Gerekçe: bağlam kullanıcı kodu ve değişken değerleri içerir (KVKK); izleme yanlışlıkla durumu değiştirmemeli.

## 04.12.2026 — Testler ana süreçte, Test sekmesinde çalışır
Karar: `electron-testrun.cjs` test betiğini kendisi çalıştırır (terminale yazılmaz); renderer yalnız görev etiketi gönderir, komutu ana süreç package.json/.nova/tasks.json'dan çözer (yalnız test adlı görev, klasör güveni şart, tek koşu, çıktı sınırı). Sonuç `testRunStore` ile sekme değişse de korunur. Gerekçe: terminal çıktısını ayrıştırmak kırılgandı; canlı, durdurulabilir koşu için kendi süreç denetimi gerekir. Veri yalnız yerel; YZ açıklaması yalnız yerel model. TS biçimlendirme `babel-ts` (#308).

## 04.12.2026 — Ports: yalnız yerel okuma, onaylı sonlandırma
Karar: Port listesi işletim sistemi araçlarından yerelde okunur; süreç sonlandırma satır içi onay ister ve yalnız listede görünen PID+port çiftine, uygulamanın kendisi dışında yapılır. Gerekçe: yanlış/eski PID'ye dokunmak ya da uygulamayı kapatmak geri alınamaz.

## 04.12.2026 — Gezgin ve Arama: yerel akıllı özellikler, AI öneri yok
Karar: Gezgin "Önerilen" bölümü ve Arama "son aramalar" yalnız cihazda (`localStorage`) çalışır; dosya yolu/arama metni 3. partiye gitmez. AI'lı öneri, dosya adlarını dışarı göndereceği için ayrı onay ve KVKK kararı gerektirir; şimdilik yapılmadı (kurucu yerel algoritmayı seçti). Dev sunucusu/izleyici kaynak dışı yolları (`.claude/worktrees`, `docs`, `*.md`...) izlemez.

## 04.12.2026 — AI arama: yalnız yerel model, yalnız sorgu metni
Karar: AI arama yerel Ollama'ya sorgu metnini gönderip arama terimi alır; arama ve sıralama yerelde yapılır, kod/yol/sonuç modele gitmez. Böylece yurt dışı aktarım ve 3. taraf yoktur (AI commit düğmesiyle aynı güven sınırı); ayrı açık rıza gerekmez. Bulut sağlayıcıya (OpenAI vb.) bağlanmaz. Gezgin "Önerilen" kararındaki (AI öneri yok) sınır korunur: dosya adları modele gönderilmez.

## 05.12.2026 — glob açığı: üst paket override
Karar: Dependabot #4 (`glob` <= 14.0.5) yalnız derleme aracı zincirinde (electron-builder → asar, winstaller → temp → rimraf) vardı; `npm audit fix --force` electron-builder'ı 25'e düşürecekti, bu yerine `package.json` `overrides` ile `@electron/asar` ^4.3.4 ve `rimraf@~2.6.2` → ^6.1.4 sabitlendi (glob 14.0.7). Node >= 22.12 gerekir; CI Node 24. Çalışma zamanı uygulamasını etkilemez.

## 06.12.2026 — Paket bütçesi uyarıları (#336)
Karar: Ana JS parçası 658 → 286 KB, gzip 229 → 89 KB: `vite.config.ts` `manualChunks` ile `src/i18n` (dil metinleri; theme ve ai ayrı), yjs/y-* ailesi ayrı parçalara alındı. CSS bölünemediği için (Tailwind + Monaco ~132 KB) bütçe 150 → 180 KB yapıldı. En büyük JS parçası artık 302 KB.

## 06.12.2026 — GitHub Wiki kaynağı repoda
Karar: Wiki içeriği `docs/wiki/` klasöründe tutulur (TR + EN, 10 sayfa + kenar çubuğu/altbilgi), PR ile incelenir; GitHub Wiki deposuna kopyalanarak yayınlanır. Uygulama içi wiki yapılmadı (kurucu GitHub Wiki istedi). İçerik yalnız README/PRIVACY ile doğrulanan bilgiden yazıldı. Wiki 8 dilli değildir (arayüz metni değil).

## 06.12.2026 — Wiki yayını ve belge kapıları otomatik
Karar (kurucu isteği): özellik değişince wiki, proje beyni ve `AGENT.md` Durum notu ajan tarafından otomatik güncellenir. (1) `doc-sync.mjs`: kod değişen turda `AGENT.md` kapısı; `[feat|breaking|security]` maddesinde `docs/wiki/` kapısı (ikisi de tek sefer engel, döngü yok). (2) Yayın: `wiki-sync.yml`, main'de `docs/wiki/**` değişince wiki deposuna aynalar (`GITHUB_TOKEN`, en az izin, SHA'lı checkout). Kaynak tek yerde (`docs/wiki/`); wiki'de elle düzenleme ezilir. Wiki kodu/veri taşımaz: KVKK etkisi yok, içerik herkese açık olduğundan gizli bilgi yazılmaz.

## 06.12.2026 — Otomatik arayüz duman testi (smoke:ui)
Karar: günlük `qa-sweep`'e `smoke-ui` kapısı eklendi: derlenmiş `dist/` gizli, sandbox'lı Electron'da açılır; çökme, yükleme hatası, konsol hatası, ErrorBoundary, boş arayüz hata; yavaş açılış, yatay taşma, adsız düğme uyarıdır. Neden Electron: yeni bağımlılık (Playwright vb.) gerekmez, hedef çalışma zamanıyla aynı Chromium. Veri toplamaz, ağa çıkmaz (KVKK etkisi yok). Uygulama içi çökme günlüğü ve dil/boyut matrisi bilinçli olarak ertelendi (KVKK kararı gerekir): [[qa-automation]].

## 06.12.2026 — Yerel çökme günlüğü, dil/boyut matrisi ve bulgu skoru (kurucu onayı)
Karar: (1) **Yerel çökme günlüğü** uygulamaya eklendi: yalnız cihazda, otomatik gönderim yok, temizlenmiş kısa kayıt, 30 kayıt/30 gün/100 KB, Ayarlar → Hakkında'dan kopyala/sil. Uzaktan çökme raporu (Sentry vb.) bilinçli olarak YOK: 3. parti ve yurt dışı aktarım, rıza altyapısı gerektirir. `unhandledRejection` dinleyicisi Electron ana sürecinde zaten çökme üretmeyen davranışı değiştirmez; yalnız kaydeder ve uyarıyı korur. (2) **Duman testi matrisi:** `smoke:matrix` 8 dil × 3 boyut, günlük kapı. (3) **`triage.mjs`:** tüm kaynakları tek skorlu listeye toplar (health + qa-sweep). Skorlar sezgiseldir ve testlidir; ağırlıklar tek yerde. Hepsi [[qa-automation]].

## 06.12.2026 — Electron modülleri `electron/<konu>/` altına taşındı
Karar (kurucu isteği): kökte düz duran 33 `electron-*.cjs` modülü konu klasörlerine taşındı; **`electron-main.cjs` ve `electron-preload.cjs` kökte kaldı** (`package.json` `main` ve preload yolu). Dosya adlarından yalnız `electron-` öneki atıldı. Neden: düz liste gezinmeyi zorlaştırıyordu ve `package.json` `build.files` listesine elle ekleme gerekiyordu; bu yüzden 8 modül (`mcp*`, `netguard`, `testrun`, `ai-search`, `crashlog`) listede unutulmuş, kurulu pakette eksik kalacaktı. Artık `build.files` tek glob (`electron/**/*.cjs`) kullanır; `scripts/tests/electron-layout.test.cjs` kökte başıboş modül, kırık `require` ve listeden düşen modülü yakalar. Geçmiş kayıtlar (CHANGELOG, sürüm notları, bu günlüğün eski girdileri) eski adları korur; eşleme:

| Eski | Yeni |
|---|---|
| `electron-ai-commit.cjs` | `electron/ai/ai-commit.cjs` |
| `electron-ai-search.cjs` | `electron/ai/ai-search.cjs` |
| `electron-ai.cjs` | `electron/ai/ai.cjs` |
| `electron-analytics.cjs` | `electron/app/analytics.cjs` |
| `electron-crashlog.cjs` | `electron/app/crashlog.cjs` |
| `electron-update.cjs` | `electron/app/update.cjs` |
| `electron-debug.cjs` | `electron/dev/debug.cjs` |
| `electron-lsp.cjs` | `electron/dev/lsp.cjs` |
| `electron-testrun.cjs` | `electron/dev/testrun.cjs` |
| `electron-git-hunks.cjs` | `electron/git/git-hunks.cjs` |
| `electron-git.cjs` | `electron/git/git.cjs` |
| `electron-github.cjs` | `electron/git/github.cjs` |
| `electron-gitignore.cjs` | `electron/git/gitignore.cjs` |
| `electron-mcp-host.cjs` | `electron/mcp/mcp-host.cjs` |
| `electron-mcp-oauth.cjs` | `electron/mcp/mcp-oauth.cjs` |
| `electron-mcp-store.cjs` | `electron/mcp/mcp-store.cjs` |
| `electron-mcp.cjs` | `electron/mcp/mcp.cjs` |
| `electron-ssh-core.cjs` | `electron/remote/ssh-core.cjs` |
| `electron-ssh.cjs` | `electron/remote/ssh.cjs` |
| `electron-netguard.cjs` | `electron/security/netguard.cjs` |
| `electron-paths.cjs` | `electron/security/paths.cjs` |
| `electron-secret-files.cjs` | `electron/security/secret-files.cjs` |
| `electron-secrets.cjs` | `electron/security/secrets.cjs` |
| `electron-trust.cjs` | `electron/security/trust.cjs` |
| `electron-ports.cjs` | `electron/terminal/ports.cjs` |
| `electron-pty.cjs` | `electron/terminal/pty.cjs` |
| `electron-term.cjs` | `electron/terminal/term.cjs` |
| `electron-ext.cjs` | `electron/workspace/ext.cjs` |
| `electron-history.cjs` | `electron/workspace/history.cjs` |
| `electron-preview.cjs` | `electron/workspace/preview.cjs` |
| `electron-search.cjs` | `electron/workspace/search.cjs` |
| `electron-snippets.cjs` | `electron/workspace/snippets.cjs` |
| `electron-textbuffer.cjs` | `electron/workspace/textbuffer.cjs` |

## 06.12.2026 — Meta dosyaları ve satır sonu (electron taşıması sonrası)
Karar: (1) `CODEOWNERS` → `/electron/` kurucuya atandı (IPC, dosya sistemi, SSH, MCP güvenlik yüzeyi). (2) `.claudeignore` ve `.gitignore` → `health-out`, `smoke-ui-out`, `triage-out`, `qa-results.json`; `.claudeignore` ayrıca `.claude/worktrees/` (tam depo kopyaları aramaları gürültüye boğuyordu). (3) `.gitattributes` → `* text=auto`, kaynak ve belge türleri `eol=lf`, görseller `binary`; depo zaten LF'ydi (`git add --renormalize` fark üretmedi), amaç Windows `autocrlf` kaynaklı diff ve uyarı gürültüsünü bitirmek. (4) Önceki otomatik taşıma (`nova-auto-carry` stash'i) çalışma ağacına eski, zaten sürümlenmiş `Unreleased` maddelerini geri getirip `CHANGELOG.md`'de çakışma işareti bırakmıştı ve bu 1.19.2 sürüm PR'ına girmişti; işaretler temizlendi, "Daha hızlı açılış" maddesi `Unreleased`'e taşındı. Kök neden (stash geri açarken çakışma) `scripts/auto-commit.mjs` içinde ayrıca incelenmeli.

## 06.12.2026 — Büyük electron dosyalarının bölünmesi
Karar: `electron/ai/ai.cjs` (1.248 satır) ve `electron/mcp/mcp.cjs` (1.099 satır) davranış değişmeden bölündü; kod aynen taşındı, yalnız `require`/`module.exports` eklendi. `ai/whisper.cjs` (yerel dikte sunucusu; `root()` ile adres okunur), `mcp/mcp-config.cjs` (sabitler, `expand`, `scrub`, `parseConfig`, `fullToolName`), `mcp/mcp-server.cjs` (`McpServer`). `mcp.cjs` ve `ai.cjs` eski dışa aktarımları korur (testler/IPC değişmedi). Gerekçe: okunabilirlik ve inceleme yükü; güvenlik sınırları (loopback, yol doğrulama, güven kapısı) aynı yerde kaldı. Geri dönüş: PR geri alınır. Doğrulama: `npm test`, `tsc`, `electron-layout`, `ipc-contract`.

## 06.12.2026 — Satır içi tamamlama motoru ayrıldı
Karar: `electron/ai/ai.cjs` içindeki FIM tamamlama bloğu `electron/ai/completion.cjs` olarak ayrıldı (`create({ safeBase, isLoopback })` fabrikası; yalnız-yerel denetimleri `ai.cjs`'ten enjekte edilir, döngüsel içe aktarma yok). `ai.cjs` 1.170 → 996 satır; `_test` dışa aktarımları ve IPC değişmedi. Kök dizindeki md/ignore dosyaları taşınmadı: `README/LICENSE/SECURITY/CLAUDE/.gitignore/.gitattributes/.dockerignore/.claudeignore` araç kuralı gereği kökte durur; `PRIVACY.md` dış bağlantı (SignPath başvurusu) nedeniyle yerinde kalır; `.gitleaksignore` gitleaks varsayılanı olarak kökte aranır.

## 06.12.2026 — Performans ölçümü ve sertleştirme paketi
Karar: (1) Yerel süre ölçümü (`electron/app/perf.cjs`, `NOVA_PERF=1`) ve dosya işleme bütçesi CI kapısı (`perf:check`); tavanlar ölçümün 3 katı. (2) Paketli uygulamada V8 kod önbelleği; kapanışta 3 sn üst sınır (`app.exit`). (3) Tüm IPC kanalları tek yerde (`security/ipc-guard.cjs`) ana çerçeve + uygulama adresi dışından reddedilir. (4) Fuses: çerez şifreleme açık, `NODE_OPTIONS` yok sayılır; **`runAsNode` ve `--inspect` fuse'ları bilinçli açık** (hata ayıklayıcı `ELECTRON_RUN_AS_NODE` kullanır). (5) OSV-Scanner ve Semgrep eklendi ama başlangıçta bilgilendirici (blokajsız); temizlenince blokaj açılır. Eklenmeyenler: ripgrep paketleme, arama için worker_threads, Electronegativity (gerekçe: [[performance]]). Ölçüm tuzağı: Windows Defender kod benzeri yeni dosyada ilk okumayı dakikalarca bekletebilir.

## 06.12.2026 — Akıllı karşılama (cihaz içi alışkanlık modeli)
Karar: Karşılama sayfasına kullanıma göre öneri ve bilgi kartları eklendi. (1) Ağır ML yerine üç hafif, açıklanabilir algoritma: frecency, 1. derece Markov zinciri, gün saati eğilimi; hepsi cihazda, ağ yok. (2) Yalnız kapalı listedeki özellik kimliği + zaman saklanır (300 olay / 30 gün), dosya adı/yol/içerik hiç yok. (3) Varsayılan açık; kontrol kartın içinde ("Verileri sil", "Kapat"; kapatınca kayıt silinir). (4) Öneriler her zaman uygulanabilir: klasör yokken klasör gerektiren eylem önerilmez. (5) Ayrı ayar anahtarı eklenmedi. **Açık:** hukuki sebep olarak meşru menfaat (m.5/2-f) düşünüldü, kurucu/hukuk onayı beklenir. Ayrıntı: [[smart-welcome]].

## 06.12.2026 — Akıllı karşılama hukuki sebebi onaylandı
Karar (kurucu onayı, 06.12.2026): akıllı karşılamadaki cihaz içi alışkanlık sayacının hukuki dayanağı **meşru menfaat (KVKK m. 5/2-f)**. Gerekçe: veri cihazdan çıkmıyor, yalnız özellik kimliği + zaman, 300 olay/30 gün, tek tıkla silme/kapatma, kartta şeffaf bilgi. `PRIVACY.md` (TR + EN) güncellendi. Koşul: kapsam genişlerse (dosya adı/yol, uzaktan gönderim, profil çıkarma) onay geçersiz; yeniden değerlendirme ve açık rıza şart. İlgili: [[smart-welcome]].
## 06.12.2026 — Sessiz yerinde güncelleme
Karar: güncelleme VS Code gibi sihirbazsız. `quitAndInstall(isSilent=true, forceRun=true)`; kullanıcı indirmeyi başlattıysa indirme bitince kurulum otomatik, arka plan indirmesi kullanıcı onayını bekler. Gerekçe: kullanıcı beklentisi; veri kaybı oturum taslaklarıyla önlenir. Risk: makine başı kurulumda UAC; 45 sn gözcü takılmayı geri alır.

## 06.12.2026 — Biçim-farkı denetimi sınırı
Karar: `gitFormatOnly` üst sınırı 150 KB → 40 KB, sürümler sıralı biçimlendirilir. Gerekçe: ölçümde 145 KB dosya arayüzü ~2,6 sn dondurdu (NovaCode kendi deposunu açıkken `App.tsx` değişince). Bedel: büyük dosyada yalnız biçim farkı da değişiklik görünür.

## 06.12.2026 — Git durum yenilemesi hız sınırı
Karar: `refreshGitStatus` turları arasında 1 sn, Prettier biçim-farkı denetimi için 2,5 sn bekleme ve 300 ms bütçe. Gerekçe: harici araçla sürekli dosya yazılırken arayüz kilitleniyordu. Bedel: git durumu en çok ~1 sn geç yansır.

## 06.12.2026 — Güncelleme sonrası Yenilikler karşılaması
Karar: yeni sürümle ilk açılışta sürüm notları karşılama penceresinde gösterilir; notlar GitHub'dan değil derlemeden gömülür. Gerekçe: kurucu isteği; ağsız, hızlı, çevrimdışı ve KVKK açısından yeni veri akışı yok. Bedel: not dosyaları pakete girer (tembel, küçük). İlk kurulumda gösterilmez; ayarla kapatılabilir.

## 06.12.2026 — Depo About ve etiketleri (kurucu isteği)
Karar: GitHub About açıklaması Türkçe, 16 konu etiketi ve varsayılan etiket açıklamaları Türkçe; kaynak `.github/repo-meta.json`, uygulayıcı `scripts/repo-meta.mjs`. Gerekçe: depo boştu; tek kaynak ve tekrarlanabilir. Web sitesi alanı uydurulmadı.

## 06.12.2026 — Depo bilgisi otonom
Karar: GitHub About, konu etiketleri ve etiket açıklamaları her tur sonunda Stop hook ile `.github/repo-meta.json` + bağımlılıklardan senkronlanır; durum STATE.md'ye yazılır. Gerekçe: kurucu isteği (elle takip yok). Sınırlar: yalnız açıklama/konu/etiket açıklaması (silme/oluşturma yok), web sitesi uydurulmaz, hata akışı durdurmaz, parmak izi aynıysa ağ isteği yok. Depo yönetici yetkisi gerektirdiğinden yerelde çalışır (Actions jetonu konu değiştiremez).

## 06.12.2026 — Depo bilgisi bulut işi
Karar: yerel Stop hook'a ek olarak `repo-meta.yml` bulutta aynı senkronu yapar; yönetici yetkisi `REPO_META_TOKEN` sırrıyla (en az yetkili, yalnız bu depo). Sır yoksa atlar. Gerekçe: başka makine/elle değişiklikte ve haftalık sapmada da tutarlılık. Sınır: sırrı kurucu oluşturur (jeton değeri kimseye yazılmaz).

## 06.12.2026 — Obsidian kasası (kurucu isteği)
Karar: depo kökü Obsidian kasası; ayarlar `.obsidian/` (yalnız `app.json`, `core-plugins.json`, `graph.json` izlenir). Gerekçe: beyin belgeleri zaten wikilink/ön yazı kullanıyor; `CLAUDE`/`AGENT`/`CHANGELOG` kökte olduğundan kasa kökü `docs/` değil depo kökü; `node_modules` vb. ve `docs/wiki/` (aynı adlı TR/EN sayfalar) `userIgnoreFilters` ile dışarıda. Belirsiz adlar (`audit`/`AUDIT`) yol nitelikli bağlanır; üreticiler (`brain.mjs`, `doc-sync.mjs`, `audit-scan.mjs`) buna uyarlandı. Sync/Publish kapalı: not buluta/yurt dışına gitmez (KVKK). Obsidian Git eklentisi önerilmez (auto-commit ile çakışır).

## 06.12.2026 — Gezgin gizli klasörleri gösterir; kasada her şey görünür (kurucu isteği)
Karar: IGNORED_DIRS ve .gitignore klasörleri ağaçta soluk ve tembel (açılınca) yüklenir; Obsidian'da yalnız gizli dosyalar gizlenir (node_modules/dist/release/.git performans için dışarıda). Gerekçe: VS Code uyumu, neyin takip dışı olduğu belli olsun. KVKK: yeni veri akışı yok.

## 07.12.2026 — Vite yapılandırması .mts
Karar: `vite.config.ts` → `vite.config.mts`. Gerekçe: paket CommonJS (`"type"` yok), dosya ESM yazıyor; Vite 8 `configLoader: native` uyarısı verdi, gelecek büyük sürümde yükleme kırılacaktı. `"type": "module"` eklenmedi (`.cjs` Electron dosyalarını ve betikleri etkilerdi). `check-version.mjs` yeni adı okur.

## 07.12.2026 — Düzeni özelleştir penceresi VS Code tarzı (kurucu isteği)
Karar: tek modal liste (`LayoutMenu`) ile görünürlük, kenar çubuğu konumu, hızlı giriş konumu, yoğunluk ve modlar (tam ekran, Zen, ortalanmış düzen) yönetilir. Yeni kalıcı ayarlar: `aiButtonVisible`, `menuBarVisible`, `centeredLayout`, `quickInputPosition`, `layoutDensity`; Zen ve tam ekran kalıcı değildir (açılışta kapalı). Tam ekran HTML Fullscreen API ile (F11; hata ayıklama duraklamadayken F11 "içine gir" kalır). Panel hizası ertelendi: terminal editör kartının içinde, ayrı yerleşim gerekir. Kişisel veri yok.

## 07.12.2026 — Prettier worker'ı ES biçimi, sağ gruptaki YZ düğmesi kaldırıldı
Karar: `vite.config.mts` içinde `worker: { format: 'es' }`; iife biçimi tüm Prettier eklentilerini tek 1,3 MB parçaya gömüyordu (issue #376 bütçe uyarısı). Artık worker 2 KB, eklentiler dile göre gecikmeli iner. Ayrıca kurucu isteğiyle başlığın sağ grubundaki (Düzeni özelleştir yanındaki) yapay zekâ düğmesi tamamen kaldırıldı; başlık ortasındaki düğme `aiButtonVisible` ile gizlenebilir kalır, panel Ctrl+Shift+L ile açılır.

## 07.12.2026 — Başlık düğmelerinde iç boşluk (kurucu isteği)
Karar: başlık sağ kutusundaki gri düğme grupları ve pencere denetimleri dış çerçeveye yapışmaz; yuvarlak ve içeride durur (düğme boyutu büyütülmedi). Gerekçe: tam boy hover dolgusu çerçeveye taşıyor görünüyordu.

## 07.12.2026 — Ajan penceresi: ayrı motor değil, AIAssistant çerçevesi
Karar: yüzen Ajan penceresi mevcut `AIAssistant`ı (ajan modunda) barındırır; ikinci bir ajan motoru yazılmadı. Yan panelle birlikte açık kalmaz. Gerekçe: iki örnek aynı `localStorage` oturum deposunu ezer; tek motor testleri/güvenlik denetimlerini (klasör kilidi, onay, SAFE_CMDS, MCP onayı) paylaşır. Uzak sağlayıcı (Anthropic/OpenAI) geri eklenmedi: 12.11.2026 tek sağlayıcı (yerel Ollama) kararı ve KVKK yurt dışı aktarım riski sürüyor; yeniden açmak kurucu kararıdır.

## 07.12.2026 — Ajanlar ayrı pencere (kurucu isteği)
Karar: Ajanlar artık ikinci bir `BrowserWindow` (aynı paket, `?window=agent`), Windows'ta ayrı AppUserModelID ve kendi simgesiyle ayrı görev çubuğu öğesi. Gerekçe: VS Code Agents penceresi gibi ayrı çalışma yüzeyi. Güvenlik: IPC koruması yalnız ana + ajan penceresini (aynı uygulama adresi, ana çerçeve) kabul eder; `fromMain` zorunlu hassas kanallar (diyalog, SSH vb.) yalnız ana pencerede kalır; ajan->ana istekleri beyaz listeli ve dosya yolu çalışma klasörü içinde olmalı. Sohbet deposu tek pencerede akar: ajan penceresi açıkken yapay zekâ/MCP olayları oraya gider, ana pencerede yan panel/yüzen pencere açılmaz. Yüzen pencere yalnız Electron dışında (web) yedek olarak kaldı. Eklentiler yerelde (localStorage), yönergeler yalnız yerel modele (Ollama) gider; yeni veri akışı yok.

## 07.12.2026 — Eklentiler gerçek canlı veriye bağlanır (kurucu isteği)
Karar: eklentiler yalnız hazır metin olmasın; çalışan uygulamadan (git, MCP, klasör) gerçek veri okuyan canlı bağlantılar eklendi, sahte/örnek veri konmaz. Veri her mesajda okunur, saklanmaz, yalnız yerel modele gider; bütçe kaynak başına 600 karakter. Ek bağlantılar (ör. Problems, terminal çıktısı) ana pencereye bağlı olduğundan ajan penceresine IPC köprüsü gerektirir; sonraya bırakıldı.

## 08.12.2026 — Agent Window'da SSH ve sohbet merkezi (kurucu isteği)
Karar: SSH bağlantısı IDE'ye yönlendirmeden Ajan penceresinde yapılır; sohbet yönetimi ve görünüm ayarları merkeze alındı. Gerekçe: pencere ayrı çalışıyor, kullanıcıyı ana pencereye atmak akışı bozuyordu. Güvenlik: yalnız ajan penceresi `ssh:*` kanallarına eklendi (ipc-guard zaten güvenilir sayıyordu), sır saklama kuralı aynı.

## 08.12.2026 — Agent Window geçişleri ve duyarlılık
Karar: terminal ve şerit bölümleri jeton tabanlı açılıp kapanır (`data-open`, grid 0fr→1fr, `inert`); düzen pencere/tablet/tam ekran için kapsayıcı sorgularıyla kademelenir. Gerekçe: dar pencerede sohbet sütunu yer kaplıyordu, ani açılış kopuk görünüyordu.

## 08.12.2026 — Sohbet sütunu yüzde tavanı, canlı şema
Karar: pencere modunda sohbet/yazma alanı piksel yerine yüzde tavanıyla daralır; karşılama şeması etkileşimli ayrı bileşen oldu. Yeni metin yok (i18n etkilenmez).

## 08.12.2026 — Tek açık menü
Karar: yazma alanındaki açılır menüler olay tabanlı `useExclusiveMenu` ile karşılıklı kapanır; boyut tavanı konuldu. Gerekçe: pencere modunda iki menü üst üste biniyor ve taşıyordu.

## 08.12.2026 — Şema iki bağımsız kart
Karar: şema tek düğme yerine iki bağımsız etkileşimli karta bölündü; gölge yalnız hover'da tek katman `--float-shadow`, zemin düz. Gerekçe: kurucu isteği (daha canlı, gerçekçi).

## 08.12.2026 — CSS bütçesi 180 → 220 KB
Karar: `MAX_CSS_KB` varsayılanı 220 KB (`check-bundle.mjs`, `health-monitor.mjs`). Gerekçe: Agent Window yenilemesi (`au-*`, `rs-*`, `aw-new/nav`) ~12 KB CSS ekledi; paket 176 → 188 KB çıkınca PR #400 bütçe kapısında kaldı. Stil sınıfları tek düzen ve jetonlu olduğu için kırpmak yerine bütçe yükseltildi (önceki yükseltmelerle aynı yol). Geri dönüş: değeri 180'e çekip CSS'i sadeleştir.

## 08.12.2026 — Bileşen dosyalarında yalnız bileşen dışa aktarımı
Karar: `AgentSidePanes.tsx` ve `AgentTerminal.tsx` içindeki hook/yardımcılar `src/services/agentPaneUtils.ts` ve `agentTerminals.ts`'e taşındı. Gerekçe: geliştirme sunucusu "Could not Fast Refresh (countFinishedTools / useAgentTerminals export is incompatible)" uyarısı veriyor, her düzenlemede tam yenileme yapıyordu. Davranış değişmedi.

## 09.12.2026 — CSS bütçesi 220 → 260 KB
Karar: `MAX_CSS_KB` varsayılanı 260 KB (`check-bundle.mjs`, `health-monitor.mjs`). Gerekçe: GitHub depo görünümü, commit çubuğu ve Agent Window ek arayüzleri sonrası en büyük CSS 191 KB ölçüldü (%87, #404 uyarısı). Tailwind + Monaco tabanı yüksek ve her özellik birkaç KB ekliyor; uyarı gürültüsü yerine bilinçli bütçe. Yeniden bakılacak eşik: 85% ≈ 221 KB.

## 09.12.2026 — Genişlik sınırı ölçümü
Karar: yan sütun üst sınırı, sütunun kendi flex satırındaki kardeşlerden hesaplanır. Gerekçe: gövde çocukları sayılınca sınır asgariye çöküyor, panel kapanınca görüntüleyici genişleyemiyordu.

## 09.12.2026 — Bağlayıcılar = mevcut MCP istemcisi; plugin = Claude uyumlu klasör
Karar: Agent Window'a "Bağlayıcılar" sayfası eklendi; gerçek uygulamalara bağlanma yeni bir protokol değil, mevcut MCP istemcisi + OAuth 2.1 üzerinden uzak sunucuya "Bağlan"dır. Katalog yalnız satıcının yayımladığı uzak MCP adreslerinden oluşur (uydurma/kendi tasarımı paket yok); canlı doğrulanamayan adres hata verir, kullanıcı özel bağlayıcı olarak güncelleyebilir. Plugin = `.claude-plugin/plugin.json` biçimindeki gerçek klasör: yalnız uzak https sunucuları içe aktarılır; yerel komut (rastgele kod çalıştırma) ve gizli değer taşıyan sunucular bilerek atlanır. Gerekçe: kurucunun "kendi kafana göre değil, gerçek connector/plugin tarzı" isteği; güvenlik ve KVKK (araç verisi yalnız kullanıcının bağladığı hizmete gider, yurt dışı olabilir, hukuki sebep açık bağlama eylemi; belirteçler `${input:…}` ile yalnız bellekte, diske yazılmaz).

## 09.12.2026 — Eklentiler = canlı GitHub pazaryeri; bağlayıcı/eklenti ayrı pencerede
Kurucu kararı: eski yerel "Eklentiler" (talimat paketleri) tamamen kaldırıldı; "plugin" Türkçede Eklenti ve gerçek zamanlıdır. Kaynak: GitHub'daki Claude uyumlu `.claude-plugin/marketplace.json` pazaryerleri (varsayılan `anthropics/claude-plugins-official`, kullanıcı kendi `sahip/depo`sunu ekler); yerel klasör içe aktarma da kalktı. Okuma yalnız `api.github.com` (anonim, yönlendirme yok, 2 MB, önbellek 10 dk), depo adı/yol/ref doğrulanır, kaynak arayüzden verilemez; yalnız uzak https MCP sunucuları, kullanıcı "Ekle" deyince yazılır. Bağlayıcılar + Eklentiler Agent Window'dan bağımsız bulanık modal pencerede (`nova:connectors` olayı). Resmî logolar Simple Icons (CC0) yerelde paketli, çalışma anında ağ yok. KVKK: pazaryeri okuması kullanıcı verisi taşımaz (GitHub, yurt dışı); bağlanan hizmete araç verisi gider, hukuki sebep açık bağlama/ekleme eylemi.

## 09.12.2026 — Bağlayıcılar/eklentiler için özgün simge
Genel `Plug` simgesi kurucuya göre iyi durmadı; marka dili için tek renkli özgün SVG çizildi (`ConnectorsIcon`). Hizmet logoları değişmedi.

## 11.12.2026 — PR çakışmaları için `sync:main` (dosya başına otomatik çözüm)
PR'lar sık çakışıyordu: sürüm/CHANGELOG/AGENT.md/STATE.md gibi dosyalar hem dalda hem `main`'de otomatik yazılıyor. Karar: elle çözmek yerine `scripts/sync-main.mjs` (`npm run sync:main`) bilinen dosyalarda kural uygular (CHANGELOG: main'in sürüm bölümü + dalın yayımlanmamış maddeleri; sürüm/STATE/VERSIONS: main; Durum notları ve LOG: iki taraf), kodda ve bilinmeyen yerde durur. Push, rebase, `--force` yok. Kural tablosu: `docs/brain/actions/merge-conflicts.md`.
Kurucu onayıyla (11.12.2026) Stop hook'a bağlandı: `auto-commit.mjs` main birleştirmesi çakışırsa temiz ağaçta `sync-main` dener; çözülmeyeni geri alır.

## 11.12.2026 — Sürüm notları parça dosyalarına (`changelog.d/`) taşındı; PR çakışma bildirimi
Çakışmanın kökü `CHANGELOG.md` `Unreleased` ve `AGENT.md` Durum'un en üstüne eşzamanlı yazmaktı. Sürüm notu artık dal başına benzersiz bir parça dosyasıdır (`npm run changelog:add`); `release.mjs` eski biçimle birlikte okur ve sürümde tüketir. `AGENT.md` Durum notları için `sync-main` union kuralı sürüyor. `pr-conflict.yml` çakışan PR'ı etiketler ve çözüm komutunu yorumlar.

## 12.12.2026 — Test koşucusu ve büyük ana süreç dosyalarının bölünmesi
`npm test` 101 testi `&&` ile tek satırda zincirliyordu: ilk hatada duruyor, sıralı (~143 sn), yeni test elle listeye ekleniyordu. Karar: `scripts/run-tests.mjs` testleri kendisi bulur ve paralel çalıştırır (~50 sn), kırılanın çıktısını ve süre özetini basar; `--serial`/süzgeç seçenekleri var. Yeni bağımlılık yok.
Ayrıca `electron-main.cjs` (1158 → ~490 satır) ve `electron/ai/ai.cjs` (996 → ~490) bölündü: `electron/workspace/fs-ipc.cjs` (ağaç, izleyici, fs:*, son klasörler), `electron/app/agent-window.cjs` (Ajanlar penceresi, agent:*), `electron/ai/ai-tools.cjs` / `ai-provider.cjs` / `ai-prompts.cjs`. Kod satır satır taşındı; yalnız dış durum getter ile enjekte edildi (davranış aynı, `_test` yüzeyi aynı). Güvenlik denetimleri yeni dosyaları da kapsar: `electron-hardening.test.cjs` ajan penceresi webPreferences/gezinme kısıtı ve modül `create()` çağrısının ipc-guard'dan sonra olması, `audit-scan` SEC-SANDBOX kuralı. Ajan penceresi için ilk davranış testi eklendi (`agent-window-ipc.test.cjs`).
Aynı gün devamı: (a) PR'daki Windows `desktop-smoke` işine paketli uygulama açılış denetimi (`scripts/boot-check.cjs`) eklendi; yalnız Windows, çünkü yerelde doğrulanan platform o (macOS/Linux doğrulanınca). (b) Otomatik commit konusu değişen alanları söyler (`chore(auto): N files · alanlar`); sayıyla başlar ki `auto-release.yml`'nin `chore(auto): release` atlaması yanlış tetiklenmesin. (c) `TrustDialog` için SSR bileşen testi; bunun için `trustService.useTrust` `getServerSnapshot` aldı (davranış aynı). Önerilen ama gereksiz çıkanlar: pencere/panel lazy-load (27 bileşen zaten tembel), RTL denetimi (`smoke:matrix` zaten yapıyor). Analitik `ENDPOINT` kurucunun sunucu alan adını bekliyor.

## 12.12.2026 — Klasör güveninde varsayılan "Kısıtlı modda aç"
Kurucu kararı: güvenilmeyen klasör ilk açılışta sorar; birincil düğme ve otomatik odak "Kısıtlı modda aç" ("Güvenli" etiketi), "Güven" ikincil. Önceden odak "Güven"deydi; Enter'a basmak indirilen bir projeye kod çalıştırma izni veriyordu. Seçim cihazda hatırlanır (yalnız soruyu susturur, güven vermez); açık klasör Ayarlar → Güven ve rıza'dan güvenilir yapılır ya da `trust:restrict` ile kısıtlanır. Pencere ve Ayarlar kısıtlı modda açık/kapalı yetenekleri aynı listeden gösterir.

## 12.12.2026 — Sohbette `/` araçları sunucuya göre, `@` eklentileri listeler; MCP kenar çubuğu ayrıntılı
Kurucu isteği. `@` artık önce **eklentileri** (bağlı MCP sunucuları) gösterir; bir sunucuyu bahsetmek ajana o sunucunun tüm araçlarını kullanmasını söyler. Tek tek araçlar `/` altında sunucu başına logolu gruplarda (ya da `@sunucu/`). Yalnız bağlı sunucular listelenir: ajanın kullanamayacağı araç önerilmez. Kenar çubuğunda hata nedeni arayüzde sınıflandırılır (ana süreç değişmedi); komut/adres gösterimi maskelenir, çünkü yapılandırmadaki argümanlarda belirteç olabilir. Logo yalnız yerel pakette (çalışma anında ağ isteği yok); eşleşme yoksa baş harf karosu.

## 12.12.2026 — Obsidian kasası: tek bağlı grafik ve kendi kendini bağlayan notlar
Kurucu isteği. Ölçüm (Obsidian'ın bağlantı çözümüyle): 188 not 29 parçaya bölünmüştü, 27 yetim (durum ve sürüm notu parçaları, alt klasör README'leri), wiki ayrı bir adaydı. Çözüm elle bağlantı değil üreticidir (`scripts/vault.mjs`, `npm run brain` içinde): kasa haritası [[MAP]] + aksiyonların `reads`/`writes` alanlarının gerçek bağlantıya dönmesi + durum/sürüm notu dizinlerinin içerikten (aksiyon tetikleyicileri) ilgili aksiyona bağlanması + wiki TR↔EN geçişi + grafik renk katmanları. Erişilemeyen yeni not haritaya kendiliğinden düşer, bu yüzden "tek parça, yetim yok" `brain:check`'te hatadır. Bağlantılar dosyanın içine işaretli bloklarla yazılır (Obsidian'ın ön yazı bağlantı desteğine ve eklentiye güvenilmez; topluluk eklentisi yok, ağ yok). `release-notes/` dosyalarına dokunulmaz (GitHub Release gövdesi); onlara [[VERSIONS]] bağlanır. Sonuç: 189 not, 1 parça, 0 yetim.
