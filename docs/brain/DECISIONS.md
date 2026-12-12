# Karar günlüğü

Yeni karar en üste, tarihli (GG.AA.YYYY). Her kayıt: karar, neden, sonuç. Kararı geri almak = yeni kayıt (eskisini silme).

## 12.12.2026 — Obsidian kasası: büyük notlar bölündü, karar günlüğü arşivlenir, not türü ve çalışma araçları
Kurucu isteği ("önerdiklerinin hepsi"). (1) Büyük notlar: `ai-assistant` (55 KB) ve `ui-design` (40 KB) konu bölümleri `docs/brain/details/` ayrıntı notlarına taşındı (içerik aynen; kural/güvenlik üst aksiyonda). (2) Karar günlüğü 125 KB'tı: tek dosyayı aylara bölmek "günlüğe ekle" alışkanlığını ve tüm [[DECISIONS]] bağlantılarını bozardı; onun yerine günlük en yeni 30 kaydı tutar, eskiler `scripts/vault.mjs` ile aylık arşive **taşınır** (silinmez, sıra yeniden eskiye). (3) Ön yazıya `type` (aksiyon/ayrinti/karar/harita): grafik renkleri ve Bases tabloları klasör yerine türe bakar; wiki ve devir/sürüm parçalarına ön yazı eklenmez (GitHub wiki tablo gösterir, parçaları betikler okur). (4) Obsidian: desteklenmeyen dosyalar gizli (637 kod/JSON dosyası gezgini dolduruyordu), yeni not gelen kutusuna, şablonlar ve Bases tabloları çekirdek eklentiyle; topluluk eklentisi (Dataview, Obsidian Git) ve Sync/Publish önerilmez (ağ/otomatik commit çakışması, KVKK). (5) Tuval `MAP.canvas` metin düğümlü (dosya düğümü büyük notları önizler, yavaşlatır). (6) Devir notu eşleşmesi: `durum:add --area` kesin bağ; tahminde 3 harfli tetikleyici tam sözcük, kümenin %35'inden fazlasında geçen tetikleyici yok sayılır. Sonradan: kırık `reads`/`writes`/eşleme referansı hata oldu; kasa sağlığı (boyut ve 90 gün) AUDIT raporuna girdi, bölme otomatik değil uyarıdır (neyin nereye bölüneceği içerik kararı). Wiki'ye tür eklenmedi: wiki klasörü zaten tek renk grubu (`path:docs/wiki`) ve GitHub wiki ön yazıyı tablo gösterir. Yan bulgu: `ai-assistant.md` içinde `\0` yerine gerçek NUL baytı vardı, git dosyayı ikili sayıyordu; düzeltildi.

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

## 11.12.2026 — PR çakışmaları için `sync:main` (dosya başına otomatik çözüm)
PR'lar sık çakışıyordu: sürüm/CHANGELOG/AGENT.md/STATE.md gibi dosyalar hem dalda hem `main`'de otomatik yazılıyor. Karar: elle çözmek yerine `scripts/sync-main.mjs` (`npm run sync:main`) bilinen dosyalarda kural uygular (CHANGELOG: main'in sürüm bölümü + dalın yayımlanmamış maddeleri; sürüm/STATE/VERSIONS: main; Durum notları ve LOG: iki taraf), kodda ve bilinmeyen yerde durur. Push, rebase, `--force` yok. Kural tablosu: `docs/brain/actions/merge-conflicts.md`.
Kurucu onayıyla (11.12.2026) Stop hook'a bağlandı: `auto-commit.mjs` main birleştirmesi çakışırsa temiz ağaçta `sync-main` dener; çözülmeyeni geri alır.

## 11.12.2026 — Sürüm notları parça dosyalarına (`changelog.d/`) taşındı; PR çakışma bildirimi
Çakışmanın kökü `CHANGELOG.md` `Unreleased` ve `AGENT.md` Durum'un en üstüne eşzamanlı yazmaktı. Sürüm notu artık dal başına benzersiz bir parça dosyasıdır (`npm run changelog:add`); `release.mjs` eski biçimle birlikte okur ve sürümde tüketir. `AGENT.md` Durum notları için `sync-main` union kuralı sürüyor. `pr-conflict.yml` çakışan PR'ı etiketler ve çözüm komutunu yorumlar.

## 10.12.2026 (Ajan MCP araç çağrısında "bu oturumda bu araca izin ver")
Karar: kullanıcı isteğiyle (10.12.2026) ajanın değiştiren MCP araç çağrıları için isteğe bağlı oturum izni eklendi. Sınırlar: izin sohbet oturumu + sunucu + araç üçlüsüne bağlı (sunucudaki diğer araçlara ve başka sohbete geçmez), yalnız bellekte (diske yazılmaz, yenileme/kapanışta sıfırlanır), `destructiveHint` işaretli araçlara sunulmaz, her otomatik onay sohbette görünür ve tek tıkla geri alınır; onay hâlâ ana süreçteki `ai:approve` akışından geçer. Neden: art arda aynı aracı çağıran ajan akışlarında onay yorgunluğu. Kalan risk: araç tanımı `destructiveHint` bildirmeyen bir sunucu yıkıcı bir aracı güvenli gösterebilir (sunucunun beyanına güvenilir); sampling ve harici istemci yazma onayları (McpApprovalDialog) kasıtlı olarak oturum iznine AÇILMADI, her seferinde sorulur. Veri/KVKK: yeni veri tutulmaz, ağ isteği yok.

## 10.12.2026 (Ortak düzenleme: oturum akışı, ad doğrulama; token ödünleşimi daraldı)
Önceki kayıttaki ödünleşim (GitHub token'ı WebSocket ile gider, "token renderer'a gelmez" kuralı gevşedi) bu kayıtla geri alındı: ana süreç token'ı sunucuya yalnız bir kez `POST /auth` ile gönderir (önce token'sız `GET /auth` yoklaması `X-Nova-Auth: github` dönerse; GitHub modunda olmayan sunucuya token hiç gitmez), sunucu 12 saatlik HMAC imzalı oturum verir, renderer ve WebSocket yalnız oturumu görür, GitHub token'ı renderer'a gelmez. Kalan risk: token yine de (bir kez, 12 saatte) sunucu işletmecisine görünür ve `repo` kapsamı taşır (daha dar kapsam ayrı GitHub App kararı gerektirir). "Ağ istekleri yalnız GitHub'a" kuralının tek istisnası: kullanıcının girdiği wss:// ya da yerel ws:// sunucu. İmleç adı sunucuca zorlanır (GitHub modunda): awareness `user.name` yalnız doğrulanmış GitHub adı ya da boş olabilir; böylece "ad istemci beyanıdır" sınırı GitHub modunda kalktı (GitHub modu kapalı sunucuda hâlâ geçerli). Sunucu oturum anahtarı yeniden başlatmada yenilenir (oturumlar düşer, istemci yeniden alır).

## 10.12.2026 (Ortak düzenlemede GitHub kullanıcı adı etiketi)
Kurucu onayı verdi (10.12.2026); hukuki sebep ve gerekçe metni onun yetkilendirmesiyle yazıldı, yayın öncesi kurucu/hukuk gözden geçirmeli. Karar: katılımcıların imleci GitHub kullanıcı adıyla etiketlenir. Veri: yalnız GitHub kullanıcı adı (avatar, ad-soyad, e-posta yok) ve renk sırası. Amaç: aynı dosyada kimin nerede düzenlediğini göstermek. Hukuki sebep: KVKK m.5/2-(c), kullanıcının açıkça açtığı ortak düzenleme özelliğinin sunulması için gerekli; ek olarak ayarla kapatılabilir (kapalıyken "Misafir"), yani ret hakkı korunur. Saklama: yalnız sunucu belleğinde oturum boyunca, bağlantı kopunca silinir, diske/günlüğe yazılmaz. Aktarım: aynı odadaki katılımcılara ve kullanıcının kendi sunucusuna; yurt dışı olabilir (sunucu konumuna bağlı). Sınır: ad istemci beyanıdır, sunucu doğrulamaz; kimlik taklidi için güvenilir bir kanıt sayılmaz.

## 10.12.2026 (Ortak düzenleme GitHub girişi ister)
Kurucu isteği: girişsiz "bağlı" gösterilmesin, girişsiz bağlanılmasın, sunucu GitHub token'ını doğrulasın. Karar: istemci GitHub oturumu yoksa bağlanmaz ('auth' durumu); oturum kanıtı ana süreçten (`github:collabProof`) yalnız wss:// ya da yerel ws:// adrese WebSocket alt protokolüyle gider, renderer saklamaz; sunucu `NOVA_SYNC_GITHUB_AUTH=1` ile token'ı yalnız `api.github.com/user` ile doğrular, SHA-256 özetini 5 dk önbelleğe alır, token/kullanıcı adı yazmaz. Neden/ödünleşim: "token renderer'a hiç gelmez" kuralı bu tek IPC için kasıtlı gevşedi (token sunucuya gitmek zorunda); GitHub token'ı kullanıcının kendi sunucusuna gider, sunucu işletmecisine güvenilmelidir. Sonuç: KVKK etkisi: veri = GitHub token + (sunucuda) giriş adı, amaç = kimlik doğrulama, hukuki sebep = açık bağlanma eylemi, saklama = yok (yalnız özet 5 dk), aktarım = sunucu ve GitHub (ABD).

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

## 08.12.2026 — Agent Window'da SSH ve sohbet merkezi (kurucu isteği)
Karar: SSH bağlantısı IDE'ye yönlendirmeden Ajan penceresinde yapılır; sohbet yönetimi ve görünüm ayarları merkeze alındı. Gerekçe: pencere ayrı çalışıyor, kullanıcıyı ana pencereye atmak akışı bozuyordu. Güvenlik: yalnız ajan penceresi `ssh:*` kanallarına eklendi (ipc-guard zaten güvenilir sayıyordu), sır saklama kuralı aynı.

## 08.12.2026 — Agent Window geçişleri ve duyarlılık
Karar: terminal ve şerit bölümleri jeton tabanlı açılıp kapanır (`data-open`, grid 0fr→1fr, `inert`); düzen pencere/tablet/tam ekran için kapsayıcı sorgularıyla kademelenir. Gerekçe: dar pencerede sohbet sütunu yer kaplıyordu, ani açılış kopuk görünüyordu.

## 08.12.2026 — Sohbet sütunu yüzde tavanı, canlı şema
Karar: pencere modunda sohbet/yazma alanı piksel yerine yüzde tavanıyla daralır; karşılama şeması etkileşimli ayrı bileşen oldu. Yeni metin yok (i18n etkilenmez).

<!-- vault:archive:start -->
## Arşiv (otomatik)

En yeni 30 kayıt burada, eskiler aylık arşivde: [[karar-2026-12|Aralık 2026]] (73) · [[karar-2026-11|Kasım 2026]] (79). Yeni kaydı en üste yaz; taşıma `npm run brain` ile kendiliğinden olur.
<!-- vault:archive:end -->
