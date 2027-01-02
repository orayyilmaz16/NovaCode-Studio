# Changelog

## Unreleased

### tr

### en

## 1.44.78 - 02.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Git:** alt modül durumu ve LFS kalıpları salt okunur görünür; Git LFS kurulu değilse uyarı.

### English
#### New features
- **Git:** read-only view of submodule status and LFS patterns; warns if Git LFS is not installed.

## 1.44.77 - 02.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Ortak düzenleme:** "Yönetici" rolüyle davet edilen kişi katılımcıyı odadan atabilir (sunucuda denetlenir); katılımcı listesinde rol rozetleri.

### English
#### New features
- **Collaboration:** an invitee with the "Admin" role can remove participants (enforced on the server); role badges in the participant list.

## 1.44.76 - 02.01.2027
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Hata ayıklama:** büyük dizi/nesneler 200'lük sayfalarla açılır; konsolda ↑/↓ ile ifade geçmişi (yalnız bellekte).

### English
#### Improvements
- **Debugging:** large arrays/objects open in pages of 200; ↑/↓ expression history in the console (memory only).

## 1.44.75 - 02.01.2027
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Sembol arama:** `#` kipinde `t:class`, `d:ts` gibi tür ve uzantı süzgeçleri; sonuçlarda tür simgesi.

### English
#### Improvements
- **Symbol search:** filters like `t:class` and `d:ts` in `#` mode; results show a kind icon.

## 1.44.74 - 02.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Ortak düzenleme:** Ayarlar'dan rol (salt okunur / düzenleyebilir) ve süre seçerek süreli davet bağlantısı oluştur; salt-okunur katılımcının editörü kapanır ve sunucu yazmasını reddeder.

### English
#### New features
- **Collaboration:** create timed invite links from Settings with a role (read-only / can edit) and lifetime; read-only participants get a locked editor and the server rejects their writes.

## 1.44.73 - 02.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Ortak düzenleme:** sunucu süreli ve salt-okunur davet belgesi (HMAC imzalı, `POST /invite`) destekliyor; salt-okunur katılımcı yazamaz. İstemci arayüzü sonraki sürümde.

### English
#### New features
- **Collaboration:** the sync server supports time-limited and read-only invites (HMAC-signed, `POST /invite`); read-only participants cannot write. Client UI comes next.

## 1.44.72 - 02.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Git:** açık issue'ları listele, issue'dan `123-kisa-ad` dalı aç; PR gövdesine otomatik `Refs #123` eklenir.

### English
#### New features
- **Git:** list open issues, create a `123-short-name` branch from one; PRs automatically get `Refs #123` in the body.

## 1.44.71 - 02.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Git:** son etiketten beri commitlerden gruplanmış sürüm notu taslağı panoya kopyalanır.

### English
#### New features
- **Git:** copy a grouped release notes draft built from commits since the last tag.

## 1.44.70 - 02.01.2027
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **.editorconfig:** girinti (indent_style/size, tab_width) açılışta, satır sonu (end_of_line) kaydederken uygulanır.

### English
#### Improvements
- **.editorconfig:** indent settings apply on open and end_of_line applies on save.

## 1.44.69 - 02.01.2027
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Kısayollar:** kısayol haritası dosyaya aktarılabilir ve dosyadan içe alınabilir.

### English
#### Improvements
- **Shortcuts:** the shortcut map can be exported to and imported from a file.

## 1.44.68 - 02.01.2027
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Editör:** imleç, kaydırma ve katlama durumu dosya başına bu cihazda hatırlanır.

### English
#### Improvements
- **Editor:** cursor, scroll and fold state are remembered per file on this device.

## 1.44.67 - 02.01.2027
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Ortam kontrolü:** Ayarlar > Hakkında bölümünde Node, Git ve Python sürümleri görünür; tanı kopyalanabilir.

### English
#### Improvements
- **Environment check:** Settings > About shows Node, Git and Python versions; diagnostics can be copied.

## 1.44.66 - 02.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Markdown:** içindekiler ekleme ve tablo hizalama eylemleri eklendi.

### English
#### New features
- **Markdown:** added insert-table-of-contents and align-table actions.

## 1.44.65 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Hex görünümü:** komut paletinden etkin dosyanın ham baytları salt okunur görüntülenir.

### English
#### New features
- **Hex view:** the command palette shows the active file's raw bytes, read-only.

## 1.44.64 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Git:** değişiklikler listesinde tek bir dosyayı stash'e alabilirsin.

### English
#### Improvements
- **Git:** you can stash a single file from the changes list.

## 1.44.63 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Disk kullanımı:** Ayarlar > Hakkında bölümünde uygulama verisinin boyutu görünür (salt okunur).

### English
#### Improvements
- **Disk usage:** Settings > About shows the size of app data (read-only).

## 1.44.62 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Katlama:** komut paletine tümünü katla/aç, yorum bloklarını katla ve seviye 1-3 komutları eklendi.

### English
#### Improvements
- **Folding:** the command palette gained fold/unfold all, fold block comments and fold level 1-3.

## 1.44.61 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Sözdizimi:** TOML, Zig ve KDL dosyaları renklendirilir.

### English
#### Improvements
- **Syntax:** TOML, Zig and KDL files are highlighted.

## 1.44.60 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Pull request:** PR ayrıntısında değişen dosyalar ve +/- sayıları listelenir (salt okunur).

### English
#### Improvements
- **Pull requests:** PR details now list changed files with +/- counts (read-only).

## 1.44.59 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Günlük dosyaları:** .log dosyaları zaman damgası, seviye ve yığın izine göre renklenir.

### English
#### Improvements
- **Log files:** .log files are highlighted by timestamp, level and stack trace.

## 1.44.58 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Git kancaları:** Git panelinde depodaki kancalar salt okunur listelenir; güvenilmeyen klasörde çalışmadıkları belirtilir.

### English
#### New features
- **Git hooks:** the Git panel lists repository hooks read-only and notes that they do not run in untrusted folders.

## 1.44.57 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Son projeler:** karşılama ekranında klasörleri listenin başına sabitleyebilirsin.

### English
#### Improvements
- **Recent projects:** you can pin folders to the top of the recent list on the welcome screen.

## 1.44.56 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Yardım menüsü:** Wiki ve Sık sorulan sorular kısayolları eklendi; Türkçe/Azerice arayüzde Türkçe, diğer dillerde İngilizce sayfa açılır.

### English
#### Improvements
- **Help menu:** added Wiki and FAQ shortcuts; Turkish and Azerbaijani UI open Turkish pages, other languages open English pages.

## 1.44.55 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Kayıtlı aramalar:** arama panelinde sorgu, seçenekler ve kapsam adla kaydedilip tek tıkla uygulanır.

### English
#### New features
- **Saved searches:** the search panel can save a query with its options and scope under a name and re-apply it in one click.

## 1.44.54 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Güç tasarrufu:** pildeyken (ya da elle açınca) animasyon ve geçişler kapanır; Ayarlar > Görünüm.

### English
#### New features
- **Power saving:** animations and transitions turn off on battery (or when enabled manually); Settings > Appearance.

## 1.44.53 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Durum çubuğu:** son commit, girinti, kodlama, satır yazarı ve satır sonu öğeleri Ayarlar'dan tek tek gizlenebilir.

### English
#### Improvements
- **Status bar:** the last commit, indentation, encoding, line author and line ending items can be hidden individually in Settings.

## 1.44.52 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Güvenlik tanı raporu:** Ayarlar > Hakkında'dan sürümler, pencere güvenlik ayarları ve CSP özeti kopyalanabilir rapor olarak alınır; yol ve kişisel veri yok.

### English
#### New features
- **Security diagnostics report:** Settings > About produces a copyable report of versions, window security settings and a CSP summary; no paths or personal data.

## 1.44.51 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Metin araçları:** seçimi URL, JSON kaçışı ve Base64 olarak kodla/çöz (sağ tık ya da F1).

### English
#### New features
- **Text tools:** encode/decode the selection as URL, JSON escape or Base64 (right-click or F1).

## 1.44.50 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Biçimlendirici seçimi:** Ayarlar'dan Prettier, Biome ya da Black seçilebilir; harici araçlar yalnız PATH'ten ve güvenilen klasörde çalışır.

### English
#### New features
- **Formatter choice:** pick Prettier, Biome or Black in Settings; external tools run only from PATH and in trusted folders.

## 1.44.49 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Ağ etkinliği:** Ayarlar > Hakkında, pencerenin bu oturumda hangi ana bilgisayarlara kaç istek gönderdiğini gösterir; yol/içerik yok, arka plan istekleri kapsam dışıdır.

### English
#### New features
- **Network activity:** Settings > About lists which hosts the app window contacted this session and how often; no paths or content, background requests are out of scope.

## 1.44.48 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Görev ortam değişkenleri:** tasks.json görevlerine env alanı eklendi; yalnız güvenli değerler, gizli adlar reddedilir.

### English
#### New features
- **Task environment variables:** tasks.json tasks accept an env field; only safe values, secret-looking names are rejected.

## 1.44.47 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Eklenti güven özeti:** yüklü eklenti kartında kaynak, yayıncı, yükleme tarihi ve kod çalıştırmadığı bilgisi görünür.
- **Silinen dal:** dal silinince son commit kodu gösterilir; o commit'ten yeni dal açarak geri getirebilirsin.

### English
#### Improvements
- **Extension trust summary:** installed extension cards show the source, publisher, install date and that no code runs.
- **Deleted branch:** deleting a branch now shows its last commit id so you can restore it from that commit.

## 1.44.46 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Bellek göstergesi:** Ayarlar > Hakkında uygulamanın bellek kullanımını süreç türüne göre gösterir, yüksekse uyarır.

### English
#### New features
- **Memory indicator:** Settings > About shows the app's memory use by process type and warns when it is high.

## 1.44.45 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Hata ayıklama:** kesme noktalarına koşul (i > 3) ve günlük noktası (log: i={i}) eklenebilir; günlük noktası durmadan konsola yazar.

### English
#### New features
- **Debugging:** breakpoints now support conditions (i > 3) and logpoints (log: i={i}); a logpoint prints to the console without pausing.

## 1.44.44 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Gizli bilgi uyarısı:** commit öncesi eklenen satırlarda anahtar, token ya da parola kalıbı bulunursa dosya/satır/kural listelenir ve onay istenir. Değer gösterilmez, tarama yerelde çalışır.

### English
#### New features
- **Secret warning:** before commit, added lines are scanned for key, token or password patterns; matches are listed by file/line/rule and need confirmation. Values are never shown; the scan runs locally.

## 1.44.43 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Ayar araması:** eşanlamlılar ve çapraz dil: "font" yazı tipi ayarlarını, "autosave" otomatik kaydı, "prettier" biçimlendirmeyi bulur.

#### Belgeler
- **Geliştirici aracı:** npm run doctor ortam denetimi (Node, git, bağımlılık, Electron, port, izlenen gizli dosya adı).

### English
#### Improvements
- **Settings search:** synonyms and cross-language terms: "font" finds typeface settings, "autosave" finds auto save, "prettier" finds formatting.

#### Documentation
- **Developer tool:** npm run doctor environment check (Node, git, dependencies, Electron, port, tracked secret file names).

## 1.44.42 - 01.01.2027
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Yerel verilerim:** Ayarlar > Hakkında'da cihazdaki yerel kayıtların özeti, dışa aktarma (varsayılan yalnız tercihler) ve silme (içerik ya da hepsi). Veri yalnız cihazda kalır.

### English
#### New features
- **My local data:** Settings > About now shows a summary of local entries on this device, lets you export (preferences only by default) and delete them (content or everything). Data stays on the device.

## 1.44.41 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Test paneli:** başarısız test varken "Yalnız başarısızları çalıştır" düğmesi (jest, vitest, node test, pytest). Komutu ana süreç kurar, test adları temizlenir.

### English
#### New features
- **Test panel:** a "Run failed only" button appears when tests fail (jest, vitest, node test, pytest). The main process builds the command and test names are sanitized.

## 1.44.40 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Güvenli push:** ana dala (main/master ya da deponun varsayılan dalı) doğrudan göndermeden önce onay sorulur; diğer dallar etkilenmez.

### English
#### Improvements
- **Safer push:** pushing directly to the main branch (main/master or the repo's default) now asks for confirmation first; other branches are unaffected.

## 1.44.39 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Sekme menüsü:** sağ tık menüsüne "Gezginde göster" eklendi.

### English
#### Improvements
- **Tab menu:** added "Show in file manager" to the right-click menu.

## 1.44.38 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **.editorconfig desteği:** kaydederken satır sonu boşluklarını kırpma ve son satır sonu ekleme, projedeki .editorconfig dosyasına uyar (varsa ayarın önüne geçer).

### English
#### Improvements
- **.editorconfig support:** trimming trailing whitespace and adding a final newline on save now follow the project's .editorconfig (it overrides the setting when present).

## 1.44.37 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Sürüm otomasyonu:** otomatik sürüm/ağırlık/çalışma zamanı PR'ları için isteğe bağlı GitHub App belirteci desteği eklendi (tanımlanmazsa davranış aynı).

### English
#### Improvements
- **Release automation:** added optional GitHub App token support for the automated release/weights/runtime PRs (unchanged unless configured).

## 1.44.36 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Dağıtım ve yol haritası:** macOS desteği "deneysel" olarak belirtildi, kamuya açık `ROADMAP.md` eklendi, paket üst verisinde kişisel e-posta yerine GitHub noreply adresi kullanılıyor.

### English
#### Improvements
- **Distribution and roadmap:** macOS support is now labelled experimental, a public `ROADMAP.md` was added, and package metadata uses a GitHub noreply address instead of a personal email.

## 1.44.35 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Yerel depo:** liste/JSON kayıtları ortak yazma yardımcısına taşındı (davranış aynı).

### English
#### Improvements
- **Local storage:** list/JSON saves moved to the shared write helper (same behavior).

## 1.44.34 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Yerel depo:** panel/tercih bayrakları ortak yardımcıya taşındı (davranış aynı).

### English
#### Improvements
- **Local storage:** panel/preference flags moved to the shared helper (same behavior).

## 1.44.33 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Yerel depo:** tercih okuma/yazma için ortak, hata vermeyen yardımcı eklendi; ajan panellerinde kullanıldı (davranış aynı).

### English
#### Improvements
- **Local storage:** added a shared, never-throwing helper for reading/writing preferences; used in the agent panels (same behavior).

## 1.44.32 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Kapanış akışı:** kaydedilmemiş değişiklik denetimi ayrı bir modüle taşındı ve testlendi (davranış aynı).

### English
#### Improvements
- **Close flow:** the unsaved-changes close check moved into its own tested module (same behavior).

## 1.44.31 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Ana süreç yapısı:** çökme günlüğü ve pencere düğmeleri kanalları ayrı bir modüle taşındı (davranış aynı).

### English
#### Improvements
- **Main process structure:** the crash-log and window-button channels moved into their own module (same behavior).

## 1.44.30 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Anlamsal dizin:** büyük depolarda dizin kurulurken dosya okuma ve önbellek yazımı artık uygulamayı dondurmuyor.

### English
#### Improvements
- **Semantic index:** building the index on large repositories no longer freezes the app (file reads and cache write are now async).

## 1.44.29 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Kabuk düzeni:** Ajanlar penceresi köprüsü `App.tsx`ten ayrı bir kancaya taşındı (davranış aynı).

### English
#### Improvements
- **Shell structure:** the Agent window bridge moved out of `App.tsx` into its own hook (same behavior).

## 1.44.28 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Kabuk düzeni:** yerleşim hesabı ve son açılan klasörler `App.tsx`ten ayrıldı (davranış aynı).

### English
#### Improvements
- **Shell structure:** layout math and recent folders split out of `App.tsx` (same behavior).

## 1.44.27 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Kabuk düzeni:** durum çubuğundaki son commit özeti ayrı bir kancaya taşındı (davranış aynı).

### English
#### Improvements
- **Shell structure:** the status bar's last-commit summary moved into its own hook (same behavior).

## 1.44.26 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Kabuk düzeni:** ana pencerenin ayar okumaları ayrı bir kancaya taşındı (davranış aynı, `App.tsx` küçüldü).

### English
#### Improvements
- **Shell structure:** the main window's setting reads moved into a separate hook (same behavior, smaller `App.tsx`).

## 1.44.25 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Kod kalitesi araçları:** `npm run lint` (Biome) ve `npm run coverage` (bağımlılıksız test kapsamı raporu) eklendi; yapay zekâ panelinde ve kapsayıcı panelinde erken dönüşten sonra çağrılan iki React kancası düzeltildi.

### English
#### Improvements
- **Code quality tools:** added `npm run lint` (Biome) and `npm run coverage` (dependency-free test coverage report); fixed two React hooks called after an early return in the AI panel and the container panel.

## 1.44.24 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Ajan komut riski doğru gösteriliyor:** tek `&` ile arka plana atılan komutlar, parantez/süslü parantez ve `!` ile sarılan komutlar artık gerçek riskiyle (yıkıcı vb.) sınıflanıyor; önceden `ls & rm -rf x` "salt okunur" görünüyordu (komut yine onaya düşüyordu).

### English
#### Fixes
- **Agent command risk shown correctly:** commands sent to the background with a single `&`, or wrapped in parentheses, braces or `!`, are now classified by their real risk (destructive etc.); previously `ls & rm -rf x` was labelled read-only (the command still required approval).

## 1.44.23 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Daha dar görsel kaynağı:** ana pencerenin içerik güvenlik politikası artık her https görsele değil yalnız eklenti mağazası simgelerine ve GitHub avatarlarına izin verir; indirme doğrulama adımları wiki'ye eklendi.

### English
#### Improvements
- **Narrower image sources:** the main window's content security policy now allows images only from the extension store and GitHub avatars instead of any https host; download verification steps were added to the wiki.

## 1.44.22 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Proje beyni gezgini:** notun bağlantı grafiği, açık dosyayı izleyen notlar ve uzun listelerde akıcı kaydırma eklendi.

### English
#### New features
- **Project brain browser:** a link graph for the note, notes that watch the open file, and smooth scrolling for long lists.

## 1.44.21 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Gizlilik sayfası:** uygulamanın bağlandığı adresler listesine Electron sürüm bilgisi ve Open VSX indirme ağı eklendi; liste artık kodun dış istek envanteriyle testle eşleniyor.

### English
#### Improvements
- **Privacy page:** the list of addresses the app connects to now includes the Electron version info and the Open VSX download network; it is now tested against the code's outbound-request inventory.

## 1.44.20 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Proje beyni gezgini:** notların içinde tam metin arama, "bu notu anan notlar", içindekiler ve son açılan/sabitlenen notlar eklendi. Listeler yalnız bu bilgisayarda tutulur.

### English
#### New features
- **Project brain browser:** full-text search inside notes, backlinks, a table of contents and recent/pinned notes. The lists stay on this computer only.

## 1.44.19 - 31.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Bağımlılık güvenliği:** derleme aracı zincirindeki `glob` paketi için yayımlanan orta düzey uyarılar giderildi (sürüm 15.0.20'ye sabitlendi); uygulama davranışı değişmedi.

### English
#### Fixes
- **Dependency security:** fixed the moderate advisories for the `glob` package in the build tooling chain (pinned to 15.0.20); app behavior is unchanged.

## 1.44.18 - 30.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Proje beyni not gezgini:** komut paletinde "Proje beyni" yazınca projenin `docs/brain` notlarını uygulama içinde salt okunur gezebilirsin (arama, çift köşeli bağlantı ile geçiş, Editörde aç). Notlar yalnız bu bilgisayarda okunur, hiçbir yere gönderilmez.

### English
#### New features
- **Project brain note browser:** type "Project brain" in the command palette to browse the project's `docs/brain` notes inside the app, read-only (search, jump through double-bracket links, Open in editor). Notes are read on this computer only and never sent anywhere.

## 1.44.17 - 30.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Önizleme daha hızlı yenileniyor:** HTML önizlemede görseller, yazı tipleri, stil ve betikler artık her tuş vuruşundan sonra diskten yeniden okunup gömülmüyor; bir kez okunur, dosya değişince tazelenir ve okumalar paralel yapılır.
- **Önizleme ve pencere izinleri sıkılaştı:** önizlenen sayfa kamera, mikrofon, konum, USB gibi donanım özelliklerini isteyemiyor; uygulama penceresi izin yoklamalarını ve USB/HID/seri cihaz erişimini de reddediyor (yalnız tam ekran ve dikte için mikrofon açık). Önizleme adres doğrulaması da sertleştirildi.

### English
#### Improvements
- **Faster preview refresh:** in HTML preview, images, fonts, styles and scripts are no longer re-read and re-embedded after every keystroke; they are read once, refreshed when a file changes, and loaded in parallel.
- **Tighter preview and window permissions:** previewed pages can no longer request hardware features such as camera, microphone, location or USB; the app window also denies permission checks and USB/HID/serial device access (only fullscreen and microphone for dictation stay on). Preview URL validation was hardened too.

## 1.44.16 - 30.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Güvenlik: bağ/.. yol çözümü sertleştirildi:** macOS ve Linux'ta çalışma klasöründeki bir symlink dışarıyı gösteriyorsa 'bağ/..' içeren yol, doğrulanan yoldan farklı bir yeri açabiliyordu; koruma artık sözcüksel ve fiziksel çözümün ayrıştığı yolları reddediyor.
- **Güvenlik: dış bağlantı doğrulaması sıkılaştı:** bazı bozuk adres biçimleri (IDN/punycode uç durumları) normalleşirken kendi çıktısını geçersiz kılan bir adres üretebiliyordu; artık normalleşmiş adres yeniden ayrıştırılıp kararlı değilse tarayıcıya verilmiyor.

#### Güvenlik
- **Electron 45.8.2 → 45.8.3:** Uygulamanın Chromium ve Node.js sürümü güncellendi (güvenlik ve performans düzeltmeleri).

### English
#### Fixes
- **Security: hardened link/.. path resolution:** on macOS and Linux a path containing 'link/..' could open a different location than the one validated when a workspace symlink pointed outside; the guard now rejects paths whose lexical and physical resolution differ.
- **Security: stricter external link validation:** some malformed address forms (IDN/punycode edge cases) could normalize into an address the parser itself rejects; the normalized address is now re-parsed and not opened unless it is stable.

#### Security
- **Electron 45.8.2 → 45.8.3:** The app's Chromium and Node.js versions are updated (security and performance fixes).

## 1.44.15 - 30.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Sekme kapatınca bellek sızıntısı giderildi:** her açılıp kapanan editör sekmesi, Monaco'nun komut kayıtları yüzünden bellekte birkaç ayrık öğe bırakıyordu; kayıtlar artık editörle birlikte bırakılıyor.
- **Açık temada açılış flaşı giderildi:** pencere artık son kullandığınız temanın zemin rengiyle açılıyor, koyu bir kare görünmüyor.

#### İyileştirmeler
- **Kurulum paketi küçüldü:** kullanılmayan Monaco dil paketleri (≈ 2,6 MB) çıkarıldı; yerel açılış ölçümüne etkileşime hazır süresi eklendi.

### English
#### Fixes
- **Fixed memory leak when closing tabs:** every opened and closed editor tab left a few detached items in memory because of Monaco command registrations; they are now released together with the editor.
- **Fixed dark flash on startup in light theme:** the window now opens with the background of your last used theme, so no dark frame shows up.

#### Improvements
- **Smaller install package:** unused Monaco language packs (about 2.6 MB) were removed; time-to-interactive was added to local startup measurements.

## 1.44.14 - 30.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **macOS eklenti izleme:** Eklenti klasöründe bir dosya değişince macOS'ta eklenti olmayan gürültü olayı da bildiriliyordu; artık yalnızca gerçek eklenti adı bildirilir.

### English
#### Fixes
- **macOS extension watching:** On macOS a change inside the extensions folder also reported a spurious non-extension event; only the real extension name is reported now.

## 1.44.13 - 30.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Sekmeyi klavyeyle kapat:** Odaktaki editör sekmesi artık Delete tuşuyla kapanıyor (sabitlenmiş sekmeler hariç). Erişilebilirlik denetimi editör, komut paleti ve ayarlar ekranlarını da kapsıyor.

### English
#### Improvements
- **Close tabs from the keyboard:** The focused editor tab now closes with the Delete key (pinned tabs excepted). The accessibility check now also covers the editor, command palette and settings screens.

## 1.44.12 - 30.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Terminal belleği:** Windows'ta kapattığın her terminal oturumu yaklaşık 11 MB bellek bırakıyordu; çok terminal açıp kapatınca uygulama giderek şişiyordu. Oturum kapanınca ilgili kaynak artık serbest bırakılıyor.

### English
#### Fixes
- **Terminal memory:** On Windows every terminal session you closed left about 11 MB behind, so opening and closing many terminals made the app grow. The session's resources are now released when it ends.

## 1.44.11 - 30.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Çökmeyi sorun olarak bildir:** Ayarlar → Hakkında → çökme günlüğünde yeni bir düğme, en yeni çökme kaydının özetini sana gösterip onaylarsan hazır bir GitHub sorun taslağı açıyor. Hiçbir şey kendiliğinden gönderilmez; yollar, e-posta ve kullanıcı adı cihazında silinir. GitHub sorunları herkese açıktır.

### English
#### New features
- **Report a crash as an issue:** A new button in Settings → About → crash log shows you a summary of the newest crash and, if you confirm, opens a ready-made GitHub issue draft. Nothing is sent automatically; paths, emails and your user name are removed on your device. GitHub issues are public.

## 1.44.10 - 30.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Erişilebilirlik:** Bölme çubukları (kenar çubuğu, AI ve önizleme paneli) artık ekran okuyuculara konumunu bildiriyor; dosya listesi boşken geçersiz ağaç rolü taşımıyor. Arayüz her değişiklikte axe-core ile otomatik denetleniyor.

### English
#### Improvements
- **Accessibility:** Panel dividers (sidebar, AI and preview panels) now report their position to screen readers, and an empty file list no longer carries an invalid tree role. The UI is now checked with axe-core on every change.

## 1.44.9 - 30.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Açılış hızı sayacı:** Anonim kullanım istatistiği açıksa açılış hızı yalnız üç kovadan biri olarak (hızlı / orta / yavaş) sayılır; süre, cihaz ya da kimlik gönderilmez. İstatistik kapalıysa hiçbir şey değişmez.

### English
#### Improvements
- **Startup speed counter:** When anonymous usage stats are on, startup speed is counted only as one of three buckets (fast / medium / slow); no duration, device or identity is sent. Nothing changes when stats are off.

## 1.44.8 - 30.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Test kararlılığı:** Senkron sunucusu GitHub girişi testi bazen CI'da kırılıyordu (günlük borusu gecikmesi); sayımdan önce bekleme eklendi.

#### Güvenlik
- **Bağımlılık güvenliği:** Derleme araçlarındaki minimatch (11.0.31) ve tar (8.2.3) yeni güvenlik uyarıları için güncellendi; uygulama davranışı değişmedi.
- **Sunucu imajı sabitlendi:** Senkron ve analitik sunucu imajlarının temel imajı digest ile, bağımlılıkları kilit dosyasıyla sabitlendi; kurulum betiği artık indirip çalıştırma (curl | sh) yapmıyor, Docker'ı kendin kurarsın.

### English
#### Fixes
- **Test stability:** The sync server GitHub login test sometimes failed in CI (log pipe delay); a settle wait was added before counting.

#### Security
- **Dependency security:** minimatch (11.0.31) and tar (8.2.3) in build tooling were updated for new security advisories; app behavior is unchanged.
- **Server images pinned:** The sync and analytics server images now pin the base image by digest and the dependencies by lockfile; the install script no longer pipes a download into a shell (curl | sh), you install Docker yourself.

## 1.44.7 - 29.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **macOS Intel paketi:** v1.44.6'da eksik çıkan Intel (x64) .dmg dosyası geri geldi; macOS için iki mimari de yeniden üretiliyor.

### English
#### Fixes
- **macOS Intel package:** the Intel (x64) .dmg that was missing from v1.44.6 is back; both macOS architectures are built again.

## 1.44.6 - 29.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **macOS paketi:** imzasız sürümlerde yalnız .dmg üretilir (.zip yalnız otomatik güncelleme içindi ve imza olmadan çalışmıyordu); sürüm hattı yaklaşık 1 dk kısaldı.

### English
#### Improvements
- **macOS package:** unsigned releases now ship only the .dmg (the .zip existed only for auto-update, which does not work without code signing); the release pipeline is about 1 min shorter.

## 1.44.5 - 29.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Daha hızlı sürüm hattı:** kalite denetimi paralel işlere bölündü (PR denetimi ≈ 3,5 dk → ≈ 1,5 dk) ve macOS paketi iki mimari için ayrı derleniyor; yeni sürümler daha kısa sürede çıkıyor.

### English
#### Improvements
- **Faster release pipeline:** quality checks now run as parallel jobs (PR checks ≈ 3.5 min → ≈ 1.5 min) and the macOS package builds each architecture separately; new versions ship sooner.

## 1.44.4 - 29.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Daha küçük kurulum:** editör paketindeki kullanılmayan yinelenen dil hizmeti dosyaları (yaklaşık 8 MB) kaldırıldı; kurulum ve güncelleme biraz daha hızlı. TypeScript, CSS, JSON ve HTML desteği değişmedi.

### English
#### Improvements
- **Smaller install:** removed unused duplicate language-service files (about 8 MB) from the editor bundle; install and update are slightly faster. TypeScript, CSS, JSON and HTML support is unchanged.

## 1.44.3 - 29.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Güncelleme penceresi:** Beta kanalındayken yeni beta sürümü yoksa pencere artık "Beta kanalındasın: yeni beta sürümü yok" yazıyor (8 dil).
- **Daha akıcı arayüz:** karşılama ekranı her işlemde gereksiz yere yeniden çiziliyordu, artık çizilmiyor; kenar çubuğu açma, panel boyutlandırma ve sürüklemede arayüz yaklaşık yarı yarıya az çizim yapıyor.

### English
#### Improvements
- **Update window:** on the Beta channel with no newer beta, the window now says "You are on the Beta channel: no newer beta version" (8 languages).
- **Smoother UI:** the welcome screen is no longer redrawn on every action; opening the sidebar, resizing and dragging panels now do about half the rendering work.

## 1.44.2 - 28.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Sürümler listesi:** Beta kanalında yalnız beta sürümleri, Kararlı kanalda yalnız kararlı sürümler listelenir. Öbür tarafa geçmek için Ayarlar'dan kanalı değiştirirsin.

#### Belgeler
- **Sürüm otomasyonu:** Beta yayını tek komutla (`npm run beta:release`) baştan sona otomatik.

### English
#### Improvements
- **Versions list:** the Beta channel lists only beta versions and the Stable channel only stable ones. To go to the other side, change the channel in Settings.

#### Documentation
- **Release automation:** beta releases now run end to end with one command (`npm run beta:release`).

## 1.44.1 - 28.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Güncelleme kanalı:** Beta kanalındayken Güncelle artık kararlı sürümü önermiyor; yalnız yeni beta sürümlerini gösterir. Kararlıya geçmek için kanalı değiştir ya da Sürümler sekmesinden seç.
- **Güncelleme kanalı:** Ayarlardaki kanal açıklaması beta kanalının yalnız beta sürümleri önerdiğini ve kararlıya nasıl geçileceğini anlatıyor (8 dil).
- **Güncelleme hızı:** Kurulum paketi 160,7 MB'tan 118,5 MB'a, kurulu uygulama 600 MB'tan 368 MB'a indi (tekrar paketlenen arayüz kütüphaneleri ve kullanılmayan diller çıkarıldı). Güncelleme sonrası editörün yeniden açılması ve indirme daha kısa sürer.

### English
#### Improvements
- **Update channel:** on the beta channel, Update no longer offers a stable version; it only shows new beta versions. To move to stable, change the channel or pick it in the Versions tab.
- **Update channel:** the channel description in Settings now explains that beta only offers beta versions and how to move to stable (8 languages).
- **Update speed:** the installer shrank from 160.7 MB to 118.5 MB and the installed app from 600 MB to 368 MB (duplicated UI libraries and unused languages removed). The editor reopens faster after an update and downloads are shorter.

## 1.44.0 - 28.12.2026
<!-- level: minor -->
### Türkçe
#### Düzeltmeler
- **Sürüm seçici:** Eski ya da belirli bir sürümü seçtikten sonra arka plandaki otomatik denetim seçimini silip başka bir sürümü indirmeye başlayabiliyordu; seçim onayını beklerken artık araya girmiyor. Güncelleme ekranındaki bir Türkçe yazım hatası da düzeltildi.
- **Güncelleme indirmesi:** Eski sürüme dönerken (ve seçilen sürüme geçerken) fark indirme GitHub'da çöküp tam paketi (153 MB) indiriyordu; artık yalnız değişen kısım iner (~34 MB) ve hız düşük görünmez. Kurulmamış bir indirmeden kalan önbellek de bir sonraki indirmeyi bozmuyor.
- **Yenilikler (beta):** Beta sürümüne güncelleyince açılışta sürüm notları çıkmıyordu; beta sürümleri artık tanınıyor ve beta notları gösteriliyor.
- **Güncelleme ekranı:** Güncelleme arka planda inmişse "Yeniden başlat ve güncelle"ye basınca tam pencere güncelleme ekranı açılmıyordu; artık her durumda açılıyor.

#### İyileştirmeler
- **Güncelleme ekranı:** İndir ve güncelle'ye basınca editörün içinde tam pencere, animasyonlu bir güncelleme ekranı açılır: adımlar, yüzde, indirilen boyut, hız ve kalan süre görünür. Arka planda sürdürebilirsin.
- **Kurulum penceresi:** Güncelleme kurulurken editör kapanınca artık küçük, koyu temalı bir "Güncelleniyor" penceresi görünür (sürüm geçişi, tahmini yüzde, boyut); yeni editör açılınca kendiliğinden kapanır. Windows'ta ve (zenity kuruluysa) Linux'ta çalışır; macOS'ta güncelleme zaten birkaç saniyede biter.
- **Yenilikler:** Güncellemeden sonraki ilk açılışta sürüm notları penceresi artık kendiliğinden bir kez açılıyor. Ayarlardan kapatılabilir.

### English
#### Fixes
- **Version picker:** after choosing an older or specific version, the background update check could replace your choice and start downloading a different one; it no longer interferes while your choice awaits confirmation. A Turkish typo on the update screen was also fixed.
- **Update download:** when going back to an older version (or switching to a chosen one) the differential download failed on GitHub and fell back to the full package (153 MB); now only the changed part downloads (~34 MB) and speed no longer looks low. A leftover cache from an uninstalled download no longer breaks the next download.
- **What's new (beta):** after updating to a beta, the release notes did not appear on launch; beta versions are now recognized and their notes are shown.
- **Update screen:** when the update had downloaded in the background, pressing "Restart and update" did not open the full-window update screen; it now opens in every case.

#### Improvements
- **Update screen:** pressing Download and update now opens a full-window animated update screen inside the editor: steps, percentage, downloaded size, speed and time left. You can continue in the background.
- **Install window:** while an update installs and the editor is closed, a small dark "Updating" window now shows (version change, estimated percentage, size) and closes by itself when the new editor opens. Works on Windows and on Linux (if zenity is installed); on macOS the update finishes within seconds anyway.
- **What's new:** the release notes window now opens once by itself on the first launch after an update. It can be turned off in Settings.

## 1.43.2 - 28.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Sürüm seçici:** Güncelleme penceresindeki yeni Sürümler sekmesinden istediğin sürüme geçebilir, eski bir sürüme geri dönebilirsin (kararlı ve beta kanalında). Beta'dan kararlıya inmek için de bu yol kullanılır; dosyaların ve ayarların silinmez.

### English
#### New features
- **Version picker:** the new Versions tab in the update window lets you switch to any version or roll back to an older one (on both Stable and Beta). It is also how you go from Beta back to Stable; your files and settings are not deleted.

## 1.43.1 - 28.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Uzak klasör ağacı daha hızlı açılır:** tarama bütçesi (1500 öğe) bittikten sonra kalan alt klasörler artık gereksiz yere okunmuyor; gerçek makine denemesinde büyük bir klasör 8,9 sn'den 0,6 sn'ye indi, ağaç aynı kaldı.
- **SSH ajanı kapalıyken doğru hata:** ajan çalışmıyorsa artık genel "bağlanılamadı, bilgileri kontrol et" yerine "SSH ajanı bulunamadı. Ajanı başlat ya da başka bir yöntem seç." gösterilir (gerçek makine denemesinde bulundu).
- **SFTP kapalıyken açık mesaj:** sunucuya giriş yapılıp SFTP açılamazsa artık "bilgileri kontrol et" yerine "Sunucuya girildi ama SFTP kapalı; `Subsystem sftp` satırını kontrol et" gösterilir (8 dil); yeniden bağlanma bu durumda boşuna denemez.
- **Beta güncelleme kanalı çalışıyor:** Ayarlar'da Beta seçili olsa bile uygulama kararlı kanalı denetliyordu; kanal ayarı yanlış yerden okunuyordu. Artık beta ön sürümleri de önerilir (gerçek makine denemesinde bulundu).

### English
#### Fixes
- **Remote folder tree opens faster:** once the scan budget (1,500 entries) is used up, the remaining subfolders are no longer read for nothing; in a real-machine trial a large folder dropped from 8.9 s to 0.6 s with the same tree.
- **Correct error when the SSH agent is stopped:** if the agent is not running, you now see "No SSH agent found. Start the agent or choose another method." instead of the generic "could not connect, check your details" (found in a real-machine trial).
- **Clear message when SFTP is off:** if sign-in works but SFTP cannot start, you now see "Signed in, but SFTP is disabled on the server; check the `Subsystem sftp` line" instead of "check your details" (8 languages); auto-reconnect no longer retries in this case.
- **Beta update channel works:** even with Beta selected in Settings the app checked the stable channel because the channel setting was read from the wrong place. Beta pre-releases are now offered too (found in a real-machine trial).

## 1.43.0 - 27.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Bağımlılık güvenlik taraması:** Ayarlar'dan onayla npm audit çalıştır; yerel model bulguları açıklar ve güvenli yükseltme planı çıkarır. Ajana devir yalnız tıklayınca.
- **Yerel MCP sunucusu:** NovaCode'u Ayarlar'dan MCP sunucusu olarak sun; bilgisayarındaki başka araçlar çalışma klasörünü salt okunur görür (yalnız 127.0.0.1, belirteçli, varsayılan kapalı, yazma/komut yok).
- **Eklenti ajan araçları:** eklentiler `agent.tool` izniyle ajana araç ekleyebilir; her çağrıda onayın istenir, giriş/çıktı yalnız düz metin, çıktı güvenilmeyen içerik sayılır.
- **Kontrol noktaları:** ajanın yazma adımlarını "bu adımdan öncesine dön" ile geri al; fark gösterilir, senin sonradan yaptığın değişiklik varsayılan ezilmez, geri alma onaylıdır ve geri alınabilir.
- **Yeniden düzenleme tarifleri:** arama panelinde hazır ve kendi (`.nova/recipes`) tariflerinle bul-değiştir alanlarını doldur; uygulama hep satır satır önizlemeden geçer. Model gerektirenler tıklayınca ajana gider.
- **Anlamsal kod dizini:** Ayarlar'dan yerel Ollama gömme modeliyle dizin kur; sohbette @code yazınca sorunla en ilgili kod parçaları eklenir. Veri cihazdan çıkmaz, önbellekte kod metni yok.
- **Arka plan ajan görevleri:** aynı klasörde aynı anda tek ajan yazar (ikincisi sırasını bekler); görev bitince etiket ve sayılarla masaüstü bildirimi gelir; pano komut sayısını da gösterir.
- **Paralel ajan oturumları:** Ayarlar'da açılırsa her ajan görevi projenin dışında kendi git çalışma ağacında çalışır; bitince farkı görür, birleştirir, geri alır ya da atarsın (hepsi onaylı).
- **Alt görev devri:** Ayarlar'dan açılırsa ajan büyük işi en çok 4 alt göreve böler; planı onaylarsın, her biri ayrı ajan oturumunda (mümkünse ayrı çalışma ağacında) koşar ve sonuçlar ana sohbette özetlenir.
- **Sonraki düzenleme tahmini:** Ayarlar'dan açılırsa bir parçayı değiştirdiğinde aynı parçanın sonraki yeri altı çizilir; Tab ile atla/uygula, Esc ile vazgeç (model yok, veri çıkmaz).
- **Ajan komutları kapsayıcıda:** Docker'lı geliştirme kapsayıcısı başlatılırsa ajanın komutları ayrıcalıksız, yalnız klasörün bağlı olduğu kapsayıcıda koşar; isteğe bağlı ağ kapatma (--network none).
- **Ağ yok kipi (kısmi):** açıkken ajan komutlarına proxy/çevrimdışı ortam değişkenleri konur, ağ komutları uyarıyla onaya düşer. Tam yalıtım değildir; gerçek yalıtım için kapsayıcıda ağı kapat.
- **Ajanla hata ayıklama:** ajan onayınla bir Node/JS dosyasını kesme noktalarıyla çalıştırıp ilk durakta yığını, değişkenleri ve izleme ifadelerini okuyabilir (salt okunur, adım/yazma yok).
- **Yapısal arama/değiştirme:** Arama panelinde kodu sözdizimi ağacına göre bul ve değiştir (`console.log($$$ARGS)`, boş catch…); önizleme + onaylı uygulama, geçersiz sonuç yazılmaz. JS/TS, yerel.
- **Çoklu klasör çalışma alanı (kısmi):** Ayarlar > Güven'den en çok 8 ek klasör ekle; arama, Git ve dosya açma/kaydetme bu klasörlerde de çalışır. Yalnız klasör seçme penceresiyle, onayla ve güvenilir klasörle; .nova-workspace.json dışa/içe aktarma.
- **Tarama ve IDE MCP:** bağımlılık taraması requirements.txt için pip-audit'i de destekler; yerel IDE MCP sunucusu salt okunur kaynaklar (resources) sunar ve stdio istemcileri için loopback köprüsü eklendi.
- **Eklenti araçları:** eklentiler ajan araçlarının parametrelerini şemayla (tür, zorunlu, seçenek listesi) tanımlayabilir; geçersiz girdi onay sorulmadan reddedilir.
- **Ajan hata ayıklama ve düzenleme tahmini:** ajan artık Python (.py) dosyalarında da salt okunur hata ayıklayabilir (ek kurulum yok); sonraki düzenleme tahmini isteğe bağlı olarak yerel modelden öneri alabilir.
- **Ortak düzenleme:** imleç sohbeti ve satır yorumu eklendi. Mesajlar geçicidir (diske yazılmaz, son katılımcı çıkınca silinir); sunucu Türkiye dışında olabiliyorsa yalnız senin açık rızanla açılır, istediğin an geri alabilirsin.
- **Python hata ayıklama:** ajan artık koşullu kesme noktası, N. isabette durma, adım adım ilerleme (into/over/out) ve güvenli ifade yürütme kullanabilir; kullanıcı kodu ifadelerde çalışmaz.
- **Ajan komutları geri alınabilir:** ajanın çalıştırdığı komutun değiştirdiği, oluşturduğu ve sildiği dosyalar (git deposunda) kontrol noktasına yazılır; 'bu adımdan öncesine dön' bunları da geri alır. Git commit/dal değişimi raporlanır, otomatik geri alınmaz.

#### Düzeltmeler
- **Yerel MCP araması:** arama metni sunucu tarafında kaçışlanır (düz metin aranır); CodeQL regex-injection uyarısı giderildi.
- **Ajan temizliği:** kapsayıcıda zaman aşımına uğrayan komutun süreci artık kapsayıcı içinde de öldürülür; yarım kalan ajan çalışma ağaçları açılışta otomatik temizlenir (hazır/birleşmiş olanlara dokunulmaz).
- **Güvenlik:** eşzamanlama sunucusu oda başına toplam veri miktarını sınırlıyor; tek katılımcı sunucu belleğini şişiremez.

#### İyileştirmeler
- **Alt görevler:** devredilen alt ajanlar artık ana görevin kısa özetini ve ortak bağlamı alır (sır maskeli; sohbetin geri kalanı aktarılmaz).
- **Ajan:** klasör kilidini bekleyen ajan panoda 'Sırada' görünür; kapsayıcıda komut/çıktı yolları otomatik eşlenir; 'Katı ağ yok' seçeneği ağsız kapsayıcı yoksa komut çalıştırmaz (tam yalıtım).
- **Ajan ve arama:** ajan kontrol noktaları yeniden başlatmadan sonra da geri alınabilir (7 gün, yalnız bu cihazda); tarifler yapısal aramayı doldurabilir; anlamsal dizin için isteğe bağlı otomatik tazeleme.
- **Bakım:** gezgin, Git paneli, yapay zekâ paneli ve iki sözlük dosyası daha küçük parçalara ayrıldı; davranış aynı, kod daha kolay bakılır.
- **Bakım:** ana uygulama kabuğu (App.tsx) daha küçük bileşenlere ayrıldı; davranış aynı, kod daha kolay bakılır.
- **Eşzamanlama sunucusu:** oda başına yorum sayısı sınırı (NOVA_SYNC_MAX_COMMENTS, varsayılan 250); aşan bağlantı kapatılır.
- **Python hata ayıklama:** geçersiz koşul anahtarı artık modele bildirilir; bulunamayan değişken hatası mevcut adları listeler (gerçek yerel modelle denemede ortaya çıktı).
- **Ajan döngü bekçisi:** model aynı aracı aynı girdiyle çağırıp hep aynı sonucu alıyorsa üçüncü çağrı çalıştırılmaz (onay da sorulmaz); tekrar sürerse ajan durur (gerçek yerel modelle denemede görüldü).

#### Belgeler
- **Belgeler:** wiki (Python hata ayıklama, komut geri alma, sunucu sınırları, döngü bekçisi), SECURITY ve Obsidian akış notu güncellendi.

### English
#### New features
- **Dependency security scan:** run npm audit from Settings after confirming; the local model explains the findings and drafts a safe upgrade plan. Handing it to the agent only happens on click.
- **Local MCP server:** serve NovaCode as an MCP server from Settings; other tools on your computer see the workspace read-only (127.0.0.1 only, token, off by default, no write/command).
- **Extension agent tools:** extensions can add tools for the agent with the `agent.tool` permission; every call asks for your approval, input/output is plain text only, output is treated as untrusted content.
- **Checkpoints:** undo the agent's write steps with "go back to before this step"; a preview is shown, your later changes are not overwritten by default, and the restore is confirmed and itself undoable.
- **Refactoring recipes:** fill the search/replace fields from built-in or your own (`.nova/recipes`) recipes in the Search panel; applying always goes through the line-by-line preview. Model-based ones go to the agent on click.
- **Semantic code index:** build an index with a local Ollama embedding model from Settings; typing @code in chat adds the code pieces most relevant to your question. Nothing leaves the device, no code text is cached.
- **Background agent tasks:** only one agent writes in a folder at a time (a second waits its turn); a desktop notification with the label and counts arrives when a task finishes; the board also shows the command count.
- **Parallel agent sessions:** when enabled in Settings, each agent task runs in its own git worktree outside the project; when done you view the diff, merge, undo or discard it (all confirmed).
- **Subtask delegation:** when enabled in Settings, the agent splits a big job into up to 4 subtasks; you approve the plan, each runs in its own agent session (in a separate worktree when possible) and results are summarized in the main chat.
- **Next edit suggestion:** when enabled in Settings, after you change a piece of code the next place with the same piece is underlined; Tab jumps/applies, Esc dismisses (no model, no data leaves).
- **Agent commands in a container:** when a Docker dev container is started, the agent's commands run in an unprivileged container with only your folder mounted; optional network off (--network none).
- **No-network mode (partial):** when on, agent commands get proxy/offline environment variables and network commands ask for approval with a warning. Not full isolation; use the container's network-off for real isolation.
- **Agent debugging:** with your approval the agent can run a Node/JS file with breakpoints and read the stack, variables and watch expressions at the first stop (read-only, no stepping/writes).
- **Structural search/replace:** find and replace code by syntax tree in the Search panel (`console.log($$$ARGS)`, empty catch…); preview + confirmed apply, invalid results are not written. JS/TS, local.
- **Multi-root workspace (partial):** add up to 8 extra folders under Settings > Trust; search, Git and file open/save work in them. Only via the folder picker, with confirmation and for trusted folders; .nova-workspace.json export/import.
- **Audit and IDE MCP:** dependency audit also supports pip-audit for requirements.txt; the local IDE MCP server exposes read-only resources and a loopback bridge for stdio clients.
- **Extension tools:** extensions can declare agent tool parameters with a schema (type, required, enum); invalid input is rejected before any prompt.
- **Agent debugging and edit prediction:** the agent can now inspect Python (.py) files read-only (nothing to install); next-edit prediction can optionally ask the local model.
- **Collaboration:** cursor chat and line comments added. Messages are temporary (never written to disk, deleted when the last participant leaves); if the server may be abroad they turn on only with your explicit consent, withdrawable anytime.
- **Python debugging:** the agent can now use conditional breakpoints, stop on the Nth hit, step (into/over/out) and evaluate safe expressions; user code never runs inside expressions.
- **Agent commands are undoable:** files a command run by the agent changed, created or deleted (in a git repo) are written to the checkpoint; 'go back before this step' reverts them too. Git commits/branch changes are reported, not undone automatically.

#### Fixes
- **Local MCP search:** the query is escaped server-side (plain text search); fixes the CodeQL regex-injection alert.
- **Agent cleanup:** a timed-out command is now also killed inside the container; abandoned agent worktrees are swept at startup (ready/merged ones are kept).
- **Security:** the sync server now caps total data per room; a single participant can no longer exhaust server memory.

#### Improvements
- **Sub-tasks:** delegated sub-agents now get a short summary of the main goal and shared context (secrets scrubbed; the rest of the chat is not passed).
- **Agent:** an agent waiting for the folder lock shows as 'Queued' on the board; container command/output paths are mapped automatically; 'Strict no-network' refuses commands unless a network-less container runs (full isolation).
- **Agent and search:** agent checkpoints survive a restart (7 days, this device only); recipes can fill the structural search; optional auto-refresh for the semantic index.
- **Maintenance:** the explorer, Git panel, AI panel and two dictionary files were split into smaller parts; behavior is unchanged and the code is easier to maintain.
- **Maintenance:** the main app shell (App.tsx) was split into smaller components; behavior is unchanged and the code is easier to maintain.
- **Sync server:** per-room comment count limit (NOVA_SYNC_MAX_COMMENTS, default 250); connections exceeding it are closed.
- **Python debugging:** an invalid condition key is now reported to the model; unknown-variable errors list the names in scope (found while testing with a real local model).
- **Agent loop guard:** when the model keeps calling the same tool with the same input and getting the same result, the third call is not run (no approval prompt); if it keeps repeating the agent stops (seen with a real local model).

#### Documentation
- **Docs:** wiki (Python debugging, command undo, server limits, loop guard), SECURITY and the Obsidian flow note updated.

## 1.42.1 - 26.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Test düzeltmesi:** git-worktree testi Windows CI'daki kısa yol adında (RUNNER~1) kırılmıyor (katkı: @ysfce, PR #687).

#### İyileştirmeler
- **Bağımlılık güncellemesi:** vite 8.4.6, @vitejs/plugin-react 6.4.0 ve lucide-react 1.96.0; açık npm audit uyarısı yok.

### English
#### Fixes
- **Test fix:** the git-worktree test no longer breaks on Windows CI short path names (RUNNER~1) (thanks @ysfce, PR #687).

#### Improvements
- **Dependency update:** vite 8.4.6, @vitejs/plugin-react 6.4.0 and lucide-react 1.96.0; no open npm audit advisories.

## 1.42.0 - 26.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Referans kitaplık:** kendi belge klasörünü (md, txt, html) seç; sohbette @library yazınca iletin bu belgelerde aranır ve ilgili parçalar modele eklenir (yerel, internet yok).
- **Sembol bağlamı (@refs):** sohbette @refs yazınca imlecin altındaki adın tanımı, içe aktaranlar ve kullanımları bağlama eklenir (yerel metin araması).
- **Ajanın değişikliklerini incele:** Git panelinde ajanın dokunduğu dosyalar yalnız onlarla sınırlı olarak yerel modelle gözden geçirilir; bulgu ajana geri verilebilir.
- **Ajan değerlendirmeleri:** .nova/evals içinde görev + beklenen doğrulama tanımla; ajan bitince Doğrula ile geçti/kaldı gör (komut kontrolleri yalnız onayla).

#### İyileştirmeler
- **Bağımlılıklar güncellendi:** js-yaml 4.3.3 → 5.6.1.

#### Belgeler
- **Kasa notları bölündü (2):** ai-ajan-akis ve is-yuku-7-tur notları ayrıntı notlarına taşındı; kasa sağlık skoru 90/100.

### English
#### New features
- **Reference library:** pick your own document folder (md, txt, html); type @library in chat to search it and add matching passages for the model (local, no internet).
- **Symbol context (@refs):** type @refs in chat to add the definition, importers and usages of the name under the cursor (local text search).
- **Review the agent's changes:** the Git panel can review only the files the agent touched with the local model; a finding can be handed back to the agent.
- **Agent evaluations:** define a task plus expected checks in .nova/evals; after the agent finishes, Verify shows pass/fail (command checks only with your confirmation).

#### Improvements
- **Dependencies updated:** js-yaml 4.3.3 → 5.6.1.

#### Documentation
- **Vault notes split (2):** the ai-ajan-akis and is-yuku-7-tur notes were split into detail notes; vault health score is 90/100.

## 1.41.0 - 26.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **CPU profil yorumlayıcı:** .cpuprofile dosyasında en pahalı işlevler, dosya/satır ve sade ipuçları; salt okunur, cihazda kalır.
- **Uzun sohbet özeti:** bağlam bütçesi aşılınca atılan eski iletiler yerel modelle özetlenir (ayar, kapalı varsayılan); özet sohbette görünür ve düzenlenir.
- **Satırın geçmişi:** sağ tık ile 'bu satırı kim, neden değiştirdi?'; blame, commit iletisi ve farktan yerel model açıklar.
- **Kapsam boşluğu avcısı:** Test sekmesi lcov/istanbul raporundan kapsanmayan satır ve dalları listeler; 'Test öner' ajanı tam o satırlar için başlatır.
- **Akıllı bağlam seçici:** soru yazarken içe aktarılan, adı eşleşen ve son açılan dosyalar çip olarak önerilir; basınca @dosya eklenir, otomatik ekleme yok.
- **Hafıza katmanları:** genel hafıza (~/.nova/NOVA.md) ve klasör hafızaları (alt klasörde NOVA.md/AGENTS.md, ajan o klasörde çalışırken yüklenir); bağlam satırı sayıları gösterir.
- **Çalışma alanında sembol ara:** Ctrl+T (ya da paletten #) ile tüm dosyalarda sınıf/işlev/tür tanımını ada göre bul, satırda aç.
- **MCP aracını ajana kapat:** MCP ayrıntısında her aracı tek tıkla ajandan gizle; kapalı araç çağrılsa da çalışmaz.
- **Paletten yapay zekâ komutları:** satır içi düzenle, açıkla, basitleştir, performans/güvenlik, belge yorumu ve yorumdan kod artık komut paletinde ('Yapay zekâ: …').
- **Geçmişte değişikliği kim yaptı:** zaman çizelgesinde sürümler Kullanıcı/Ajan/Silme diye etiketlenir ve süzülür; ajan düzenlemeleri artık yerel geçmişe de alınır (geri yüklenebilir).
- **Klavyeyle onay ve ekran okuyucu:** Alt+Y onayla, Alt+N reddet (riskli eylemler hariç); akan yanıt okutulmaz, yalnız 'onay bekliyor' ve 'yanıt tamamlandı' duyurulur.
- **Açıklama ve özet için ayrı model:** Ayarlar'dan kod açıklama, hata analizi ve sohbet özeti için küçük bir yerel model seç; boşsa otomatik.
- **Adlandırılmış düzenler:** komut paletinden Odak, İnceleme ve Hata ayıklama düzenlerine geç; mevcut panel düzenini kaydedip sonra geri çağır.
- **.env değerleri maskeli:** .env dosyalarında değerler gri çubukla kapanır (ekran paylaşımı için); palette 'göster/gizle' ile oturumluk açılır.
- **Yapay zekâ ile kod inceleme:** Git panelinde değişikliklerin satır yorumlarını (hata/stil/güvenlik) yerel modelle al; yorumu tek tıkla düzeltme görevine çevir.
- **Çakışmada yapay zekâ önerisi:** çakışma çözücüde her blok için iki tarafın amacı özetlenir ve Bizimki/Onlarınki/İkisi önerilir; sen seçip onaylarsın.
- **Commit bölme önerisi:** çok dosyalı değişikliği mantıksal commit gruplarına ayırmayı yerel modelden iste; grubu tek tıkla sahnele ve mesajını doldur (yalnız yollar gider).
- **Önerilen yerel modeller:** Ollama yöneticisinde modeller rolü, boyutu ve belleğine uygunluğuyla listelenir; seçince adı kutuya yazılır, indirme yine onayla başlar.
- **Model karşılaştırma:** aynı soruyu iki kurulu yerel modele sor, yanıtları yan yana ve satır benzerliğiyle gör (Ayarlar > Yapay zekâ).
- **Ajan panosu görünümü:** Ajanlar penceresinde Liste/Pano geçişi; çalıştırmalar Sürüyor, İnceleme ve Bitti sütunlarında görünür.
- **Oturumdan ders çıkarma:** hatalı ajan/sohbet oturumundan yerel modelle kısa dersler çıkarılır; düzenleyip onaylarsan proje hafızasına (NOVA.md) eklenir.

#### Belgeler
- **Kasa notları bölündü:** git-github ve terminal aksiyon notları ayrıntı notlarına taşındı; kasa sağlığı iyileşti.

### English
#### New features
- **CPU profile viewer:** a .cpuprofile file shows the most expensive functions with file/line and plain hints; read-only, stays on device.
- **Long chat summary:** when the context budget is exceeded, trimmed older messages are summarized by the local model (setting, off by default); the summary is visible and editable.
- **Line history:** right-click 'who changed this line, and why?'; the local model explains it from blame, the commit message and the diff.
- **Coverage gap hunter:** the Test tab lists uncovered lines and branches from an lcov/istanbul report; 'Suggest tests' starts the agent on exactly those lines.
- **Smart context picker:** while you type, imported, name-matching and recently opened files are suggested as chips; click adds @file, nothing is added automatically.
- **Memory layers:** global memory (~/.nova/NOVA.md) and folder memories (NOVA.md/AGENTS.md in a subfolder, loaded when the agent works there); the context line shows the counts.
- **Go to symbol in workspace:** Ctrl+T (or # in the palette) finds class/function/type definitions by name across all files and opens them at the line.
- **Block an MCP tool for the agent:** hide any tool from the agent in MCP details; a blocked tool will not run even if called.
- **AI commands in the palette:** inline edit, explain, simplify, performance/security, doc comment and code-from-comment are now in the command palette ('AI: …').
- **Who made the change:** Timeline versions are labelled You/Agent/Deletion and filterable; agent edits are now also saved to local history (restorable).
- **Keyboard approval and screen reader:** Alt+Y approve, Alt+N deny (risky actions excluded); streaming text is not read, only 'approval needed' and 'response finished' are announced.
- **Separate model for explanations and summaries:** pick a small local model in Settings for code explanations, error analysis and chat summaries; automatic when empty.
- **Named layouts:** switch to Focus, Review and Debugging layouts from the command palette; save your current panel layout and recall it later.
- **Masked .env values:** values in .env files are covered by a grey bar (for screen sharing); reveal per session from the palette.
- **AI code review:** get line comments (bug/style/security) on your changes from the local model in the Git panel; turn a comment into a fix task in one click.
- **AI hint for merge conflicts:** the conflict resolver summarises each side's intent per block and suggests Ours/Theirs/Both; you select and confirm.
- **Commit split suggestion:** ask the local model to group a many-file change into logical commits; stage a group in one click and fill its message (only paths are sent).
- **Recommended local models:** the Ollama manager lists models with their role, size and memory fit; selecting fills the name box and the download still needs your confirmation.
- **Model comparison:** ask the same question to two installed local models and see answers side by side with a line-similarity summary (Settings > AI).
- **Agent board view:** List/Board switch in the Agents window; runs appear in In progress, Review and Done columns.
- **Lessons from a session:** the local model drafts short lessons from a failed agent/chat session; edit and confirm to append them to project memory (NOVA.md).

#### Documentation
- **Vault notes split:** the git-github and terminal action notes were split into detail notes, improving vault health.

## 1.40.0 - 25.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Pull request paneli:** Git panelinde açık PR'lar, kontrol durumu, açıklama ve son yorumlar (salt okunur, GitHub oturumuyla).
- **Etkileşimli rebase:** Git panelinde son commit'leri sırala, birleştir, iletisini değiştir ya da sil; işlemden önce otomatik yedek dal açılır.
- **Önizlemeli yeniden adlandırma:** dil sunucusu olan dillerde simgeyi tüm projede yeniden adlandırmadan önce dosya dosya değişiklikleri gör, seçerek uygula.
- **Şablon paketi:** Yeni proje penceresinde kendi .json şablon paketini aç, dosya listesini gör ve projeye dönüştür (komut çalıştırılmaz, ağ yok).
- **Üç iyileştirme:** büyük JSON'da anahtar/değer araması, isteğe bağlı otomatik bağlam kısaltma (ayar, varsayılan kapalı) ve .cast terminal kayıtları için uygulama içi oynatıcı.
- **Ajan güvenliği:** onay kartında risk etiketi, Danış (salt okunur) / tek klasör / yalnız test profilleri, gizli bilgi bekçisi, tekrar eden hatada durma ve "Ajan ne yaptı?" eylem günlüğü.
- **Ajan akışı:** tek adım kipi, bitirmeden önce otomatik doğrulama (isteğe bağlı), düzenleme araçları için oturum izinleri ve tekrar eden okumalarda önbellek.
- **@ bağlam anmaları:** sohbette @diff, @errors, @selection ve @klasör/ ile değişiklikleri, hataları, seçimi ve klasör içeriğini (yerelde, sırlar maskeli) bağlama ekle.
- **Sorunlar panelinde yapay zekâ:** hata ya da uyarıyı tek tıkla yerel modele açıklat veya ajana düzelttir (gizli dosyalar okunmaz, sırlar maskelenir).
- **Sürükle-bırak:** gezgindeki dosya/klasörü ya da sekmeyi sohbet kutusuna bırak, @anma olarak eklensin.
- **Gerekçeli ret:** ajanın düzenlemesini 'Reddet + neden' ile reddet; notun ajana döner.
- **TODO panosu:** TODO aramasında etiket/sahip süzgeci ve her satırda 'Ajanla çöz'.
- **Ajan değişiklik rozetleri:** son ajan turunda değişen dosyalar gezginde işaretlenir; 'sıradakini incele' çubuğu hepsini sırayla açar.
- **Hataları kopyala:** başarısız komutun çıktısından yalnız hata satırlarını ayıklayıp panoya alır (yerelde).
- **Doğal dilden komut:** terminalde '# istek' yaz, yerel model tek komut önersin; satıra yazılır, risk etiketlenir, Enter'a basmadıkça çalışmaz (ayar, varsayılan kapalı).
- **Seçili kod için yapay zekâ kartı:** sağ tıkla açıkla, basitleştir, performansı yorumla, güvenlik açığı sor; yanıt küçük kartta (yerel model, gizli dosyalar gönderilmez).
- **PR taslağı:** dalın commit edilmiş farkından yerel modelle PR başlığı ve açıklaması yaz, düzenle, kopyala (yayınlama sende, gizli dosyalar gönderilmez).
- **Görev şablonları:** /task-fix, /task-test, /task-refactor, /task-docs, /task-deps ile hazır ajan görevleri (doğrulama adımlı; /task-deps yalnız inceler).
- **Ajan görev panosu:** /plan adımlarını ekle, sil, sırala; ajan çalışırken her adım yapılacak/sürüyor/bitti/engelli görünür.
- **Satır içi düzenleme:** kodu seç, Ctrl+K Ctrl+I ile talimat yaz; fark olarak gör, kabul et/reddet/yeniden dene (Ctrl+Z geri alır).
- **Prompt-enjeksiyon uyarısı:** ajanın okuduğu içerikte modele yönelik talimat kalıbı varsa uyarı çıkar ve o çalıştırmada otomatik onay kapanır.
- **Sohbet JSON dışa/içe aktarma:** sohbeti JSON olarak dışa aktar (sırlar maskeli), doğrulanmış JSON dosyasını yeni sohbet olarak içe aktar.
- **Bağlam setleri:** /ctx-save ad ile dosya anmaları + talimatı kaydet, başka sohbette /ctx ad ile yükle.
- **Görev geçmişi:** Görevi Çalıştır penceresinde son çalıştırılan görevler listelenir; tek tıkla yeniden çalışır.
- **Sesli yanıt okuma:** biten yanıtı cihazın yerel ses sentezi ile oku/durdur; yerel ses yoksa okumaz, kod blokları atlanır.
- **İletiyi düzenle:** kullanıcı iletisini düzenleyip oradan yeniden üret; eski sohbet ayrı kayıt olarak saklanır.
- **Sohbet yer imleri:** önemli iletiyi işaretle, başlıktaki listeden ona atla.
- **İstem sürümleme:** istem şablonunu güncelleyince eski metin saklanır; önceki sürümleri düzenleme kutusuna geri yükleyebilirsin.
- **Yerel kullanım istatistikleri:** Ayarlar'da ajan çalıştırma sayısı, ortalama süre, token ve kabul oranları; yalnız sayaç, cihazda kalır, sıfırlanabilir.
- **Çökme günlüğü analizi:** Hakkında'da yerel modelle 'ne olmuş olabilir?' analizi; sırlar ve kullanıcı adı yolları önce gizlenir.
- **Belge yorumu üretici:** seçili işlev/sınıflara eksikse yapay zekâyla belge yorumu ekle; fark onayıyla uygulanır.
- **Yorumdan kod üret:** yorum satırından yerel modelle uygulama üretir; yorum korunur, fark onayıyla eklenir.
- **Sohbet dalları:** yanıttan dal oluştur, dal çubuğuyla ana sohbet ve dallar arasında geç.
- **Sürüm notu taslağı:** `npm run release:draft` iki etiket arası TR+EN taslağı üretir; dosya yazmaz, onay sende.

#### İyileştirmeler
- **Bağımlılıklar güncellendi:** lucide-react 1.94.0 → 1.95.0.
- **Bağlam göstergesi:** sohbette son istemin token sayısı / modelin en büyük bağlamı; %80'den sonra uyarır.
- **Test kurtarma döngüsü:** 'Yapay zekâ ile düzelt' ilgili test dosyalarını ve yeniden çalıştırma komutunu verir; aynı testler 3 denemede düzelmezse durur.
- **Düşünme izi:** akıl yürüten modellerin düşünme bloğu katlı ve soluk gösterilir; kopyalama, dışa aktarma ve model geçmişinde yer almaz.

#### Belgeler
- **CodeQL:** sohbete giren maskeli metin için yansız adlı maskeleme işlevi (redactText); ad tabanlı yanlış uyarı giderildi.

### English
#### New features
- **Pull request panel:** open PRs, check status, description and latest comments in the Git panel (read-only, with your GitHub session).
- **Interactive rebase:** reorder, squash, reword or drop recent commits from the Git panel; a backup branch is created automatically first.
- **Rename with preview:** for languages with a language server, review every file's changes before renaming a symbol across the project and apply only what you select.
- **Template packs:** open your own .json template pack from the new-project dialog, review its file list and turn it into a project (no commands run, no network).
- **Three improvements:** key/value search in huge JSON, optional automatic context trimming (setting, off by default) and an in-app player for .cast terminal recordings.
- **Agent safety:** risk labels on approval cards, Consult (read-only) / one-folder / tests-only profiles, a secret guard, stop on repeated failures and a "What did the agent do?" action log.
- **Agent flow:** step-by-step mode, optional automatic verification before finishing, per-session permissions for edit tools and a cache for repeated reads.
- **@ context mentions:** add changes, errors, the selection and folder contents (local, secrets masked) to the chat context with @diff, @errors, @selection and @folder/.
- **AI in the Problems panel:** explain an error or warning with one click or have the agent fix it (secret files are not read, secrets are masked).
- **Drag and drop:** drop a file, folder or tab from the explorer onto the chat box to add it as an @ mention.
- **Deny with a reason:** reject an agent edit with 'Deny + reason'; your note goes back to the agent.
- **TODO board:** tag/owner filters on TODO search and a 'Solve with agent' action on each line.
- **Agent change badges:** files changed in the last agent run are marked in the explorer; a 'review next' bar opens them one by one.
- **Copy errors:** extracts only the error lines from a failed command's output to the clipboard (local).
- **Commands from plain language:** type '# request' in the terminal and a local model suggests one command; it is typed on the line, risk-labelled and never runs until you press Enter (setting, off by default).
- **AI card for selected code:** right-click to explain, simplify, review performance or check security; the answer shows in a small card (local model, secret files never sent).
- **PR draft:** write a PR title and description from your branch's committed diff with the local model, edit and copy it (publishing is up to you, secret files never sent).
- **Task templates:** ready-made agent tasks with /task-fix, /task-test, /task-refactor, /task-docs, /task-deps (with a verify step; /task-deps only reviews).
- **Agent task board:** add, remove and reorder /plan steps; each step shows to do/in progress/done/blocked while the agent works.
- **Inline edit:** select code, press Ctrl+K Ctrl+I and describe the change; review the diff, accept/reject/retry (Ctrl+Z undoes).
- **Prompt-injection warning:** if content the agent reads contains instructions aimed at the model, a warning is shown and auto-approval is turned off for that run.
- **Chat JSON export/import:** export a chat as JSON (secrets masked) and import a validated JSON file as a new chat.
- **Context sets:** save file mentions + instruction with /ctx-save name and load them in another chat with /ctx name.
- **Task history:** the Run Task window lists recently run tasks; one click runs them again.
- **Read replies aloud:** read/stop a finished reply with the device's local speech voices; nothing is read if there is no local voice, code blocks are skipped.
- **Edit a message:** edit a user message and regenerate from there; the old chat is kept as a separate entry.
- **Chat bookmarks:** mark an important message and jump to it from the header list.
- **Prompt versioning:** updating a prompt template keeps the old text; restore previous versions into the editor.
- **Local usage statistics:** Settings shows agent run count, average time, tokens and acceptance rates; counters only, kept on device, resettable.
- **Crash log analysis:** a local-model 'what may have happened?' analysis in About; secrets and user-name paths are hidden first.
- **Doc comment generator:** add missing doc comments to selected functions/classes with AI; applied after you review the diff.
- **Generate code from comment:** a local model writes the implementation below a comment; the comment stays, applied after you review the diff.
- **Chat branches:** branch from a reply and switch between the main chat and branches with the branch bar.
- **Release notes draft:** `npm run release:draft` builds a TR+EN draft between two tags; it writes no files, you approve it.

#### Improvements
- **Dependencies updated:** lucide-react 1.94.0 → 1.95.0.
- **Context meter:** last prompt tokens / the model's maximum context in chat; warns above 80%.
- **Test recovery loop:** 'Fix with AI' passes related test files and the re-run command; it stops when the same tests still fail after 3 attempts.
- **Reasoning trace:** a thinking model's reasoning block is shown folded and dimmed; excluded from copy, export and the history sent to the model.

#### Documentation
- **CodeQL:** neutral-named redaction function (redactText) for masked text entering chats; name-based false alert removed.

## 1.39.0 - 25.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Tema düzenleyici:** Ayarlar > Görünüm'de etkin temanın renklerini tek tek değiştir; önizleme ve kontrast oranı anında güncellenir, düşük kontrast kaydı engeller.
- **Gezinti izi menüsü:** yol çubuğundaki klasöre tıklayınca içeriği açılır (dosya aç, alt klasöre gir); dosya adına tıklayınca simgeye git menüsü çıkar.
- **Porttan önizlemeye:** Portlar panelindeki düğme bulunan yerel portu uygulama içi önizlemede açar (yalnız localhost).
- **Komutu yeniden çalıştır:** terminal blok menüsünden son ya da görünümdeki komut tek tıkla yeniden çalıştırılır (yalnız tek satırlı komutlar).
- **Büyük JSON'da yola git:** akışlı JSON görünümünde `$.a.b[3]` yazıp doğrudan düğüme atla (dosya tümüyle yüklenmez).
- **Ajan planı ve test üretme:** `/plan` önce adım adım plan yazdırır, onayladığın adımlar uygulanır; `/tests` seçili kod için test yazıp çalıştırır ve düzeltir.
- **Terminal oturum kaydı:** blok menüsünden başlat/durdur; yalnız çıktı, sırlar maskeli, `.cast` olarak seçtiğin yere kaydedilir.
- **Parquet önizleme:** `.parquet` dosyaları salt okunur açılır (şema + ilk 200 satır); veri cihazdan çıkmaz.

#### İyileştirmeler
- **Yenilikler'de deneme bağlantıları:** sürüm notlarındaki `nova-try:` bağlantıları (komut paleti, ayarlar, snippet'ler...) tıklanınca ilgili eylemi başlatır; yalnız sabit eylem listesi çalışır.

### English
#### New features
- **Theme editor:** in Settings > Appearance, change the active theme's colors one by one; the preview and contrast ratios update instantly, and low contrast blocks saving.
- **Breadcrumb menu:** click a folder in the path bar to list its contents (open a file, step into a subfolder); click the file name for go-to-symbol.
- **Port to preview:** a button in the Ports panel opens a detected local port in the in-app preview (localhost only).
- **Re-run a command:** the terminal block menu re-runs the last or in-view command in one click (single-line commands only).
- **Go to path in large JSON:** type `$.a.b[3]` in the streaming JSON view to jump to a node (the file is not fully loaded).
- **Agent plan and test generation:** `/plan` writes a step-by-step plan first and only approved steps run; `/tests` writes, runs and fixes tests for the selected code.
- **Terminal session recording:** start/stop from the block menu; output only, secrets masked, saved as `.cast` where you choose.
- **Parquet preview:** `.parquet` files open read-only (schema + first 200 rows); data never leaves the device.

#### Improvements
- **Try links in What's new:** `nova-try:` links in release notes (command palette, settings, snippets...) start the matching action when clicked; only a fixed action list works.

## 1.38.0 - 24.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Commit mesajı ipuçları:** tür öneki eksikse, konu noktayla bitiyorsa ya da konu ile gövde arasında boş satır yoksa commit kutusunun altında tek satırlık ipucu çıkar; commit engellenmez.
- **Diyagramı SVG/PNG kaydet:** Mermaid diyagramının üzerine gelince (ya da klavyeyle odaklanınca) SVG ve PNG düğmeleri çıkar; her şey cihazda kalır.
- **Eklenti şablon türleri:** eklenti şablonu penceresinde Merhaba, Açık dosya (satır/sözcük sayar) ve Arama (TODO sayar) türleri seçilebilir; her biri en az yetkiyle gelir.
- **Seçimi snippet'e dönüştür:** kod seçip sağ tık menüsünden snippet taslağı oluştur; taslak Snippet penceresinde mevcut parçalara eklenir, sen Kaydet'e basana dek yazılmaz.
- **Klavye ön ayarları:** kısayol düzenleyicide Varsayılan (VS Code), JetBrains ve Sublime Text ön ayarları; uygulayınca "Geri al" ile önceki atamalarına dönebilirsin.
- **Oturum token toplamı:** sohbet kutusunun üstünde oturumun toplam giriş/çıkış token sayısı görünür (yalnız sayı, içerik okunmaz).
- **Çalışma ağaçları (git worktree):** Git panelinden çalışma ağacı listele, ekle ve kaldır; kaldırma onaylıdır, zorlamaz, ana ve kilitli ağaçlar korunur.
- **Kaydırmayı eşitle:** bölünmüş editörde iki grubun kaydırması isteğe bağlı olarak birlikte hareket eder (varsayılan kapalı).
- **Eklenti araması:** `nova.workspace.search` artık regex, büyük/küçük harf, tam kelime ve dosya adı kipini destekler (aynı izin ve sınırlar; riskli regex reddedilir).
- **Proje hafıza dosyası:** `NOVA.md` çalışma klasöründeki yapay zekâ isteklerine eklenir; hangi dosyanın gittiği sohbet kutusunun üstünde görünür. Sembolik bağ olan yönerge dosyaları artık yok sayılır.
- **OpenAPI önizleme:** `openapi.yaml` / `swagger.json` dosyaları işlem listesi olarak açılır; istekler `.http` (REST Client) olarak kopyalanır ya da indirilir. Ağ isteği yapılmaz.

#### Düzeltmeler
- **Sohbet dışa aktarmada sır maskeleme:** dışa aktarılan Markdown dosyasındaki API anahtarı, belirteç, parola ve özel anahtar benzeri değerler «gizli» olarak değiştirilir.

#### İyileştirmeler
- **Test sonucu duyurusu:** test koşusu başlayınca ve bitince (geçti / kaç test kırıldı / durduruldu) ekran okuyucuya kısa duyuru yapılır.
- **Eklenti durumu:** durum bildirimi artık her eklentinin çalışma süresini, reddedilen çağrı sayısını ve izinlerini de gösterir.

### English
#### New features
- **Commit message hints:** a one-line hint appears under the commit box when the type prefix is missing, the subject ends with a period or there is no blank line before the body; committing is never blocked.
- **Save diagrams as SVG/PNG:** hover (or keyboard-focus) a Mermaid diagram to get SVG and PNG buttons; everything stays on your device.
- **Extension template types:** the template dialog now offers Hello, Active file (counts lines/words) and Search (counts TODO) types, each with least privilege.
- **Turn selection into snippet:** select code and use the right-click menu to draft a snippet; the draft is added to your existing snippets in the Snippets dialog and is not written until you press Save.
- **Keyboard presets:** the shortcut editor now has Default (VS Code), JetBrains and Sublime Text presets; use "Undo" right after applying to restore your previous shortcuts.
- **Session token total:** the chat box now shows the session's total input/output tokens (numbers only; no content is read).
- **Worktrees (git worktree):** list, add and remove worktrees from the Git panel; removal is confirmed, never forced, and the main and locked worktrees are protected.
- **Sync scrolling:** in the split editor the two groups can optionally scroll together (off by default).
- **Extension search:** `nova.workspace.search` now supports regex, case-sensitive, whole-word and file-name modes (same permission and limits; risky regexes are rejected).
- **Project memory file:** `NOVA.md` in the workspace is added to AI requests, and the file in use is shown above the chat box. Symlinked instruction files are now ignored.
- **OpenAPI preview:** `openapi.yaml` / `swagger.json` open as an operation list; requests can be copied or downloaded as `.http` (REST Client). No network requests are made.

#### Fixes
- **Secret masking in chat export:** API-key, token, password and private-key-like values in the exported Markdown file are replaced with «gizli».

#### Improvements
- **Test result announcements:** screen readers are now told when a test run starts and how it ends (passed / how many failed / stopped).
- **Extension status:** the status notice now also shows each extension's uptime, refused-call count and permissions.

## 1.37.1 - 24.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Açılış geçmişi ve performans raporu:** son 30 açılış/kapanışın süreleri yalnızca bu cihazda tutulur; `npm run perf:report` ortanca ve p95 değerlerini gösterir. `NOVA_PERF=1` artık yavaş modül ve kaynakları da adıyla listeler.

#### İyileştirmeler
- **Geliştirme açılışı hızlandı:** Tailwind sınıf taraması yalnız arayüz kaynağına sınırlandı; `npm run electron:dev` pencere hazır süresi yaklaşık %12 kısaldı.

### English
#### New features
- **Startup history and performance report:** the timings of the last 30 starts and quits are kept on this device only; `npm run perf:report` shows median and p95. `NOVA_PERF=1` now also lists slow modules and resources by name.

#### Improvements
- **Faster dev startup:** Tailwind class scanning is limited to the UI sources; `npm run electron:dev` time-to-window dropped by about 12%.

## 1.37.0 - 24.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Eklenti imzası ve yazar onayı:** imzalı yerel eklentiler (SIGNATURE.json, Ed25519) doğrulanır; ilk kurulumda yazar parmak izi gösterilip onaylanır, anahtar değişirse uyarı çıkar, sürüm düşürme ve değişmiş dosya engellenir. İmzasız eklenti "geliştirici modu" rozetiyle eskisi gibi çalışır; imza zararsızlık garantisi vermez, izinler yine senden onay ister.
- **nova-ext aracı:** `npm run nova-ext -- keygen|sign|verify` ile eklenti anahtarı üretir, klasörü çevrimdışı imzalar ve doğrularsın. Özel anahtar yalnız seçtiğin dosyaya yazılır, hiçbir yere gönderilmez.
- **Eklenti bellek eşikleri ayarlanabilir:** Ayarlar → Eklentiler'den uyarı (128-512 MB) ve sonlandırma (384-1536 MB) eşiğini değiştirebilirsin; uyarı her zaman sonlandırmadan küçüktür. Varsayılanlar aynı (256/768 MB).
- **"Yavaş" eklenti uyarısını eklenti bazında kapat:** bildirimdeki düğmeyle ya da Ayarlar → Eklentiler'den. Yalnız bildirim susar; ölçüm ve sonlandırma sınırı sürer, bellek uyarısı susturulamaz.
- **Eklenti şablonu oluştur:** komut paletinden ad verip onaylayınca `.nova/extensions/<ad>/` altına izinsiz örnek eklenti (extension.json + main.js) yazılır; var olan klasörün üzerine asla yazılmaz.
- **Eklenti API'sine `workspace.search`:** okuma yetkili, manifestte açıkça istenen yeni izin. Düz metin arar; gizli dosyalar, `.nova` ve çalışma klasörü dışı hariç; sorgu, sonuç sayısı ve hız sınırlı; her çağrıda ana süreçte yeniden denetlenir.
- **Büyük JSON akışla açılır:** 5 MB üstü (en çok 64 MB) JSON dosyası ana süreçte parça parça taranır, yalnız açtığın düğümler yüklenir; yol ve değer kopyalanır, bozuk JSON'da güvenli hata verir.
- **SQLite sütun süzme:** tabloda sütun seçip "içerir" ile süzersin; değer sorguya parametre olarak bağlanır (enjeksiyon yok), sayfalama, sıralama ve CSV/JSON dışa aktarmayla birlikte çalışır.
- **Görsel karşılaştırma:** iki görseli yan yana (kaydırma ve yakınlaştırma eşli) ya da üst üste (kaydırıcı) karşılaştırırsın; görseller yalnız resim olarak gösterilir.
- **CSV dosyaya aktarma:** CSV görüntüleyicide görünen (süzülmüş/sıralı) ya da tüm satırları dosyaya kaydedersin; formül enjeksiyonuna karşı = + - @ ile başlayan metin hücrelerinin başına ' eklenir.
- **Ortak düzenlemede "bu dosyada" rozeti:** gezginde bir dosyada kimin olduğu renkli noktalarla, katılımcı listesinde dosya adıyla görünür; yalnız bu oturumda, zaten paylaşılan durumdan (yeni veri gitmez).
- **Çakışma çözücü:** merge, cherry-pick, revert, rebase ve stash çakışmalarında dosya listesi, blok başına bizimki/onlarınki/ikisi, üç yönlü görünüm, otomatik sahneleme, yedek ve "tümünü geri al"; çakışma işareti kalan dosya sahnelenmez.
- **Fark editöründe satır seçimi:** kenar çubuğundaki onay kutuları (fare, Shift ile aralık, Boşluk/Ctrl+Enter/Esc) ile satırları seç, seçili satırları sahnele ya da geri al; ekran okuyucuya duyurulur.
- **Geçmişte arama ve süzgeç:** commit mesajı, yazar ve karma araması; dal/etiket süzgeci; 300+ commit'te sanallaştırılmış liste (en çok 20.000 commit).
- **İki sürüm karşılaştırma:** dosya geçmişinde iki sürümü işaretle, birbiriyle karşılaştır.
- **Stash yönetimi:** mesajlı oluştur (izlenmeyenler dahil), uygula, uygula+sil, yeniden adlandır, uygulama içi onayla sil; stash'teki izlenmeyen dosya farkı.
- **Bisect rehberi:** hatayı getiren commit'i iyi/kötü/atla adımlarıyla bul; kirli çalışma ağacında başlamaz.

#### Düzeltmeler
- **Ajan satır düzenleme:** dosyanın son satırı `edit_lines` ile değişince sondaki satır sonu artık düşmüyor (LF, CRLF ve satır sonsuz dosyalarda).
- **Kontrast:** seçili satırlardaki ikincil yol metni, Ayarlar sayaçları ve komut paleti yolu ile açık temadaki vurgu renkleri (Bağlan düğmesi, "Kaydedilmedi", rozetler) AA düzeyine çekildi.

#### İyileştirmeler
- **Büyük blok sayfalama ve yürütme biti:** 400 satırdan büyük yeni dosya/blokta satırlar sayfa sayfa seçilir; yeni betik dosyası 100755 kipiyle sahnelenir; Git panelindeki onaylar ortak onay penceresine taşındı.
- **Onay pencereleri:** commit, dal silme, görev/test/Dev Container komutları, dosya silme ve toplu değiştir artık tarayıcı penceresi yerine uygulamanın kendi onay penceresini kullanıyor; yıkıcı hiçbir işlem onaysız yapılmaz.
- **Ajanlar penceresi terminali:** başarısız komutta "Hatayı yapay zekâya sor" düğmesi; ana terminaldeki açık onay penceresiyle (gidecek metin, alıcı, sır uyarısı) ve yalnız onaydan sonra sohbete gider.
- **Klavye:** seçenek grupları (yeni proje şablonları, tema ve vurgu rengi, bölmeli seçiciler) tek Tab durağı oldu, Ok tuşları ve Home/End ile gezilir; Yeni proje penceresinde başlıktaki X artık "Kapat" adını taşıyor.
- **Erişilebilirlik denetimi:** `a11y:audit` açık temayı ve Git, Eklentiler, MCP, terminal, SSH ile Bağlantılar ekranlarını da geziyor; aynı adlı düğmeleri ve çoklu Tab durağı olan seçenek gruplarını yakalıyor.

### English
#### New features
- **Extension signatures and author approval:** signed local extensions (SIGNATURE.json, Ed25519) are verified; on first install the author fingerprint is shown for your approval, a changed key raises a warning, and downgrades or modified files are blocked. Unsigned extensions keep working in a visible "developer mode"; a signature is not a safety guarantee and permissions still need your approval.
- **nova-ext tool:** generate an extension key, sign a folder and verify it offline with `npm run nova-ext -- keygen|sign|verify`. The private key is written only to the file you choose and is never sent anywhere.
- **Extension memory thresholds are adjustable:** change the warning (128-512 MB) and stop (384-1536 MB) thresholds in Settings → Extensions; the warning is always below the stop. Defaults are unchanged (256/768 MB).
- **Mute the "slow" extension warning per extension:** via the button in the notice or Settings → Extensions. Only the notice is silenced; measuring and the stop limit continue, and the memory warning cannot be muted.
- **Create extension template:** from the command palette, give a name and confirm to write a permission-free sample extension (extension.json + main.js) under `.nova/extensions/<name>/`; an existing folder is never overwritten.
- **`workspace.search` in the extension API:** a new read permission that must be requested in the manifest. Searches plain text; secret files, `.nova` and anything outside the workspace are excluded; query, result count and rate are limited; re-checked in the main process on every call.
- **Large JSON opens as a stream:** JSON files over 5 MB (up to 64 MB) are scanned in pieces in the main process and only the nodes you open are loaded; copy a path or value; broken JSON fails safely.
- **SQLite column filter:** pick a column and filter by "contains"; the value is bound as a query parameter (no injection) and works with paging, sorting and CSV/JSON export.
- **Image comparison:** compare two images side by side (scrolling and zoom linked) or as an overlay with a slider; images are only ever shown as pictures.
- **CSV export to file:** in the CSV viewer save the visible (filtered/sorted) or all rows to a file; text cells starting with = + - @ get a leading ' to prevent formula injection.
- **"In this file" badge in collaboration:** the Explorer shows who is in a file with colored dots and the participant list shows the file name; this session only, from state already shared (no new data is sent).
- **Conflict resolver:** file list, per-block ours/theirs/both, three-way view, automatic staging, backup and "undo all" for merge, cherry-pick, revert, rebase and stash conflicts; a file that still has conflict markers is never staged.
- **Line selection in the diff editor:** pick lines with gutter checkboxes (mouse, Shift for ranges, Space/Ctrl+Enter/Esc), then stage or discard the selected lines; announced to screen readers.
- **History search and filter:** search commit message, author and hash; branch/tag filter; virtualized list above 300 commits (up to 20,000 commits).
- **Compare two versions:** tick two versions in file history and diff them against each other.
- **Stash management:** create with a message (including untracked), apply, pop, rename, delete with in-app confirmation; diffs for untracked files in a stash.
- **Bisect guide:** find the commit that introduced a bug with good/bad/skip steps; refuses to start on a dirty working tree.

#### Fixes
- **Agent line editing:** changing the last line of a file with `edit_lines` no longer drops the trailing line break (LF, CRLF and files without one).
- **Contrast:** secondary path text on selected rows, Settings counters, the command palette path and light-theme accent colours (Connect button, "Unsaved", badges) now meet WCAG AA.

#### Improvements
- **Large-block paging and exec bit:** lines of new files/blocks over 400 lines are picked page by page; new script files are staged with mode 100755; Git panel confirmations now use the shared confirm dialog.
- **Confirmations:** commit, branch delete, task/test/Dev Container commands, file delete and bulk replace now use the app's own confirmation dialog instead of the browser one; no destructive action runs without confirmation.
- **Agents window terminal:** an "Ask AI about the error" button on failed commands, with the same explicit confirmation dialog as the main terminal (text, recipient, secret warning); it goes to the chat only after you confirm.
- **Keyboard:** option groups (new project templates, theme and accent colour, segmented pickers) are now a single Tab stop navigated with the Arrow keys and Home/End; the X in the New project header is now named "Close".
- **Accessibility audit:** `a11y:audit` now also walks the light theme and the Git, Extensions, MCP, terminal, SSH and Connections screens, and flags identically named buttons and option groups with several Tab stops.

## 1.36.0 - 24.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Gezgin:** .nova/tasks.json görevine "explorer": "file" ekleyince görev sağ tık menüsünde çıkar; komutta ${file}, ${rel}, ${dir}, ${name} kullanılır. Kabuk özel karakterli yolda görev çalışmaz.
- **Sürüm:** Beta (ön sürüm) kanalı için yayın hattı hazır: vX.Y.Z-beta.N etiketi, ön sürüm olarak işaretlenen GitHub Release ve beta güncelleme dosyaları. Kararlı sürümler etkilenmez.
- **Eklentiler:** Çalışma klasöründeki .nova/extensions/<ad>/ yerel eklentileri artık yalıtılmış ortamda çalışabilir (Ayarlar → Eklentiler → "Yerel eklentileri çalıştır", varsayılan kapalı). Eklenti ağa çıkamaz, dosya yazamaz; komutları komut paletinde görünür, izin verirsen etkin dosyanın metnini okuyabilir. Güvenilmeyen klasörde ve uzak (SSH) çalışma alanında çalışmaz; her eklenti için kod özetine bağlı açık onayın istenir.
- **Aramada dosya kapsamı:** Arama panelinde dahil/hariç glob alanları (ör. src/**, *.ts; **/*.test.ts); bul-değiştir önizlemesi de aynı kapsama uyar.
- **Dosya:satır ile hızlı aç:** Ctrl+P'ye app.tsx:42 yazınca dosya o satırda açılır.
- **Son klasörleri yönet:** Karşılama ve boş Gezgin'de son klasörler tek tek kaldırılabilir ya da liste temizlenebilir (yalnız cihazdaki kayıt silinir).
- **Sekme menüsü:** sekmeye sağ tık (Menü tuşu / Shift+F10) ile diğerlerini, sağdakileri, kaydedilenleri kapat, yolu kopyala, sabitle, sağa böl. Toplu kapatma sabitlenmiş ve kaydedilmemiş sekmeleri atlar.
- **Girinti menüsü:** durum çubuğu belgenin gerçek girintisini gösterir; tıklayınca boşluk/sekme, genişlik, girintiyi çevirme ve dosyadan algılama.
- **Satır ve metin komutları:** komut paletinde satırları sırala, yinelenenleri ve boş satırları sil, ters çevir; BÜYÜK/küçük harf, camelCase, snake_case, kebab-case, PascalCase, CONSTANT_CASE.
- **Kısayol hızlı başvurusu:** Ctrl+F1 ile tüm kısayolları (sabit tuşlar dahil) gruplu ve aranabilir gösteren pencere; Komut Paleti ve Yardım menüsünden de açılır. Karşılama ipuçları artık senin değiştirdiğin tuşları gösterir.
- **Başlarken listesi:** Karşılama sayfasında 6 adımlık ilk kullanım rehberi (klasör, dosya, yapay zekâ, Git, terminal, kısayollar). İlerleme yalnız bu cihazda tutulur, istediğinde gizlersin.
- **Erişilebilirlik:** Ekran okuyucu etkin sekme değişince ve kayıtta duyuru yapar; Windows Yüksek Karşıtlık ve sistemin yüksek kontrast ayarı otomatik desteklenir (odak halkası, kenarlıklar, ilerleme göstergeleri).
- **Dal karşılaştırma:** Git panelinde iki dalı (uzak dal ve etiket de olur) karşılaştır: kaç commit önde/geride, yalnız karşılaştırılan dalda olan commit'ler ve ortak atadan beri değişen dosyalar; dosyaya tıklayınca fark açılır. Salt okunur, veri cihazdan çıkmaz.
- **Commit türü ve şablon:** Commit kutusundaki yeni menü Conventional Commits türünü (feat, fix, docs…) mesajın başına yazar ya da değiştirir; `commit.template` ayarındaki proje şablonunu ekler. Yazdığın metin silinmez.
- **Terminalde arama:** Terminal odaktayken Ctrl+F çıktıda arar (Enter/Shift+Enter ile gezin, büyük/küçük harf ve düzenli ifade seçenekleri, Esc kapatır). Ek bağımlılık yok, tampon yalnız bellekte okunur.
- **SQLite:** sorgu sonucunu CSV olarak kaydet veya panoya kopyala (en çok 50.000 satır) ve bu oturumdaki sorgu geçmişi; geçmiş yalnız bellekte tutulur
- **Defter:** hücre başına çıktıyı temizle, hücreyi çoğalt ve buradan sona kadar çalıştır
- **Diskle karşılaştır:** sekme menüsünden ya da komut paletinden, kaydedilmemiş içeriği diskteki dosyayla yan yana karşılaştır.
- **Yalnız değişen dosyalar:** gezgin görünüm menüsünden ağacı Git'te değişen dosyalarla sınırla.
- **Terminal çıktısını kaydet:** terminal başlığındaki düğmeyle çıktıyı düz metin dosyası olarak dışa aktar.
- **İstem şablonları:** sohbet başlığındaki düğmeden sık kullandığın istemleri kaydet, giriş kutusunda /ad ile çağır; {{args}}, {{selection}}, {{file}} değişkenleri, JSON dışa/içe aktarma. Yalnız bu cihazda tutulur.
- **Ayarlar - Değiştirilenler:** yalnız varsayılandan farklı ayarları tek listede gör, aramayla daralt ve onayla toplu varsayılana döndür.
- **Markdown önizleme:** içindekiler listesi ve editörle birlikte kaydırma (varsayılan açık, düğmeyle kapatılır).
- **Terminali yan yana böl:** başlıktaki düğmeyle iki terminal yarı yarıya görünür. Terminal aramasında sarılmış uzun satırlar artık tek satır gibi aranır.
- **Gezgin tür süzgeci:** filtre kutusuna ext:ts, ext:ts,tsx ya da .md yazarak dosyaları türüne göre süz; ad parçasıyla birleştirebilirsin (ext:ts auth).
- **Sekme grupları:** açık sekmelerini adla kaydet, tek tıkla geri yükle, sil ya da tümünü unut (komut paleti → Sekme grupları). Yalnız dosya yolları bu cihazda saklanır.
- **Arama hızlı kapsamı:** Dosya kapsamında 'Yalnız açık sekmeler' ve 'Git ile değişenler' önayarları. Git oturumu yoksa ikincisi gri kalır ve nedenini yazar.
- **Değişen dosyalar:** 'Yalnız değişen dosyalar' görünümü artık kalıcı bir ayar (Ayarlar → Dosyalar); komut paletinde 'Sonraki/Önceki değişen dosya' komutları eklendi.
- **Terminal komut çıktısı:** başlıktaki Komut çıktısı menüsüyle son komutun (ya da Ctrl+↑/↓ ile gittiğin komutun) çıktısını tek tıkla kopyala veya dosyaya kaydet. Kaydetme penceresini ana süreç açar; çıktıda olası parola/anahtar varsa kısa uyarı görünür.
- **Terminal bölme düzeni:** Terminali böl menüsüyle yan yana ya da alt alta böl, bölmeye en çok 4 terminal ekle; aradaki ayırıcıyı fareyle sürükleyerek ya da ok tuşlarıyla boyutlandır (çift tık eşitler). Boyutlar bu bilgisayarda hatırlanır.
- **Sohbet içinde arama:** Açık sohbette Ctrl+F ile mesaj ara; eşleşmeler vurgulanır, Enter/Shift+Enter ile sonraki/önceki eşleşmeye geçersin (büyük/küçük harf ve Türkçe i/ı farkı yok sayılır).
- **Parametreli şablonlar:** İstem şablonunda {{ad:varsayılan}} yazarsan şablonu çağırdığında bu alanlar sorulur; boş bırakırsan varsayılan kullanılır. Eski şablonlar aynen çalışır.
- **Mesajdan şablon:** Kullanıcı mesajının yanındaki düğmeyle mesajı şablon olarak kaydet. Metinde anahtar, parola ya da belirteç izi varsa uyarır ve ikinci onay ister.
- **Şablonu klasöre yaz:** Şablonu çalışma klasörüne .nova/commands/<ad>.md olarak yazabilirsin. Yol ve ad doğrulanır, klasöre güvenmen gerekir, var olan dosyanın üzerine yalnız onayınla yazılır; gizli değer içeren şablon yazılmaz.
- **Tema dışa/içe aktarma:** Renk temanı JSON dosyasına yaz ya da bir tema dosyası aç. İçe aktarılan tema uygulanmadan önce Ayarlar'da canlı önizlenir; renk biçimi ve kontrast denetlenir, bozuk dosya güvenle reddedilir.
- **Yalnız değişen ayarları dışa aktar:** Hakkında sayfasından yalnız varsayılandan farklı ayarları dosyaya yaz; içe aktarınca mevcut ayarların üzerine uygulanır. Kimlik, rıza, sunucu adresi ve anahtar ayarları hiçbir zaman yazılmaz.
- **Markdown önizleme:** Tablolar (hizalı), görev listeleri (salt okunur onay kutusu) ve kod bloklarında Kopyala düğmesi eklendi. HTML dışa aktarma temizliği korunur; onay kutuları ☑/☐ olarak yazılır.
- **Önizlemeden editöre kaydırma:** Markdown önizlemesini kaydırınca editör de ilgili satıra gelir (eşzamanlı kaydırma açıkken). Döngü önleyici bayrak sayesinde iki taraf birbirini tetiklemez.
- **Eklenti sağlık ölçümü:** çalışan yerel eklentinin yanıt süresi, CPU ve belleği ölçülür; yavaşlarsa ya da çok bellek kullanırsa uyarılır, aşımda durdurulur. Paletten "Eklenti durumunu göster". Her eklenti artık kendi işleminde çalışır. (Chromium sert bellek sınırı vermez: aşım ölçümle ve sonradan yakalanır.)
- **SFTP aktarma:** uzak sunucuya dosya yükle, indir; ilerleme çubuğu ve iptal. Yerel yolu yalnız sistem penceresi verir.
- **SSH yeniden bağlanma:** bağlantı kopunca üstel beklemeyle yeniden dener. Parola saklanmaz; ajan dışında sorulur, parmak izi değişirse hiç bağlanmaz.
- **CSV/TSV ızgarası:** sıralama, süzme, sanal kaydırma ile salt okunur tablo görünümü.
- **JSON ağacı:** katla/aç, arama, $.a.b[0] yol kopyalama.
- **Görsel görüntüleyici:** png, jpg, gif, webp, svg; yakınlaştırma, boyut bilgisi, şeffaflık zemini. SVG yalnız img ile.
- **SQLite gezinme:** sayfalama, sütun sıralama, şema (CREATE) görünümü, CSV ayırıcı seçimi, JSON olarak kopyala.
- **Defter:** .py betiği olarak dışa aktar, hücre çalışma süresi göstergesi.
- **Ortak düzenleme:** katılımcının imlecine git/takip et; takma ad ve renk yalnız bu cihazda.
- **Yerel Git hesapsız çalışır:** durum, sahneleme, commit, dal, fark, geçmiş, stash ve karşılaştırma artık GitHub hesabı bağlamadan kullanılır. Yalnız gönder, çek, getir, eşzamanla ve dalı yayınla işlemleri hesap ister; panel bunu bir ipucuyla söyler.
- **Satır satır sahneleme:** fark sekmesindeki blok çubuğunda bir bloğun satırlarını seçip yalnız onları sahneleyebilir, sahneden çıkarabilir ya da (onayla) çalışma ağacından geri alabilirsin. Boşluk seçer, oklar gezer, Ctrl+Enter uygular. Yama uygulanmadan önce git ile doğrulanır.
- **Geçmişte daha fazla commit:** commit grafiğinin altındaki "Daha fazla yükle" düğmesi eski commit'leri 100'er 100'er ekler (salt okunur); dal ve birleştirme çizgileri sürer.
- **Git HEAD ile karşılaştır:** gezginde dosyaya sağ tıkla, HEAD sürümüyle güncel dosyayı karşılaştır. Dosya geçmişi listesinde de seçtiğin sürümü güncel dosyayla karşılaştırabilirsin.
- **Yeni/silinen/izlenmeyen dosyada satır seçimi:** Fark sekmesinde bu dosyaların satırlarını tek tek sahneleyebilir ya da sahneden çıkarabilirsin; gizli dosyalar sahnelenmez, geri al yoktur.
- **Büyük dosyalar (5 MB ve üstü) artık açılıyor:** editör donmadan, salt okunur ve parça parça gösterilir (başa, önceki, sonraki, sona, yüzdeye atla); düzenleme ve kaydetme kapalı, pencerede açıkça yazar.
- **Sekme gruplarında klasör kapsamı:** grup 'yalnız bu klasörde' görünebilir; geri yüklerken 'grup dışındaki sekmeleri kapat' seçilebilir (kaydedilmemiş sekme varsa sorulur, vazgeçersen hiçbir şey değişmez).
- **Aramada 'Son değişenler' kapsamı:** son 5 dk, 15 dk, 1 saat, 4 saat ya da 1 günde değişen dosyalarda ara (yalnız yerel dosya zamanları okunur, 5000 dosyada durur ve söyler).
- **CSV görüntüleyici:** sütun genişliği ayarı, ilk sütunu sabitleme ve seçili hücreyi, sütunu ya da görünen satırları (CSV olarak) panoya kopyalama.
- **JSON görüntüleyici:** değer kopyalama (V tuşu) ve basit JSONPath süzme ($.liste[*].ad, ..anahtar, [?(@.x<5)]); sonuçlar yol ve değerle listelenir.
- **Defter:** .ipynb dosyasını Markdown ya da HTML olarak dışa aktarma (HTML kaçışlanır ve temizlenir) ve bir hücrenin metin çıktısını ayrı dosyaya kaydetme.
- **Görsel görüntüleyici:** sürükleyerek kaydırma, pikselden renk seçici (HEX panoya) ve JPEG EXIF özeti; fotoğrafta konum (GPS) varsa uyarı verilir ve konum varsayılan gizlidir. Her şey cihazda okunur.
- **Ajan düzenlemelerinde satır satır kabul:** onay kartındaki 'Satırları seç' ile değişen satırları tek tek kabul/ret edebilirsin; yalnız seçtiklerin dosyaya yazılır (hiçbiri seçili değilse ret).
- **Ollama model yöneticisi:** Ayarlar > Yapay zekâ'da yerel modelleri listele, ilerleme çubuğuyla indir, sil. Yalnız bu bilgisayardaki Ollama (127.0.0.1); indirme ve silme onayla.
- **Çalışma alanı ayarı:** değiştirdiğin ayarları klasöre .nova/settings.json olarak yaz, klasördeki dosyayı onayla uygula. Yalnız güvenilen klasör; rıza, kimlik, sunucu, anahtar ve komut çalıştıran ayarlar hiç yazılmaz ya da uygulanmaz.
- **Komut yöneticisi ve oturumlar arası arama:** şablon penceresinde .nova/commands komutlarını listele, düzenle, sil; sohbet listesinde arama tüm oturumlarda alıntı gösterir ve eşleşen iletiye götürür.
- **Tema galerisi:** en çok 5 özel tema yuvası; geçerli temayı yuvaya kaydet, tek tıkla uygula, sil. İçe aktarılan tema ilk boş yuvaya gider. Temalar cihazdan çıkmaz.
- **Markdown önizleme:** dipnotlar ([^1] + tanım) ve tablo başlığına tıklayınca sütun sıralama (sayısal sütunlar sayısal sıralanır). Kaynak dosya değişmez.
- **SFTP klasör aktarımı ve sürükle-bırak:** Uzak sunucuya klasör yükleyebilir, uzak klasörü indirebilirsin; dosya ve klasörleri SFTP penceresine sürükleyip bırakabilirsin (göndermeden önce onay sorulur). Sembolik bağlar ve gizli dosyalar atlanır, kota (5000 dosya, 2 GB) aşılırsa hiçbir şey aktarılmaz.
- **Kesilen aktarımı sürdürme:** Bağlantı koparsa dosya aktarımı "Kesildi" olur; bağlantı gelince Sürdür kaldığı yerden devam eder. Yalnız sunucu parmak izi aynıysa ve yarım dosya kaynakla eşleşiyorsa sürdürülür.
- **Uzak görseller açılır:** Uzak sunucudaki PNG/JPG/GIF/WebP/SVG görselleri (16 MB'a kadar) görüntüleyicide açılır; içerik yalnız bellekte tutulur, diske yazılmaz. SVG yalnız görsel olarak gösterilir.
- **Sorun bildir:** Yardım menüsü ve palet, sürüm, işletim sistemi ailesi ve kanalı hazır bir GitHub hata bildirimi taslağına yazar; tarayıcıda yalnız onaylayınca açılır, hiçbir şey otomatik gönderilmez, yol/kod/hesap eklenmez.
- **Terminalde kabuk entegrasyonu (isteğe bağlı):** Ayarlar > Terminal'den açarsan komut sınırı ve çıkış kodu doğrudan kabuktan (OSC 133) gelir; başarısız komut işaretlenir, Ctrl+Yukarı/Aşağı ile komutlar arasında gezinirsin. PowerShell, bash ve zsh desteklenir; profil dosyalarına yazılmaz, varsayılan kapalıdır.
- **Başarısız komutun çıktısını yapay zekâya sor:** çıkış kodu 0 olmayan komutta düğme çıkar. Göndermeden önce neyin ve hangi sağlayıcıya gideceğini gösteren onay penceresi açılır; olası parola/anahtar varsa ek uyarı verir. Yalnız son 200 satır gider, onay vermeden hiçbir şey gönderilmez.
- **Bölme düzeni klasöre göre saklanır, Alt+Ok ile bölmeler arası geçiş:** terminal bölmelerin yönü ve boyutu çalışma klasörün için hatırlanır. Alt+Ok tuşları komşu terminale geçer (kabuğun kendi Alt+Ok kullanımı bozulmaz).
- **Komut çıktısını renkli HTML kopyala:** komut bloğunu ANSI renkleriyle HTML olarak panoya kopyalar (belge, e-posta, wiki için); içerik temizlenir, yalnız panoya gider.

#### Düzeltmeler
- **Kaydedilmedi işareti:** yazdıklarını geri alıp kayıtlı içeriğe dönünce sekmedeki nokta artık kalkıyor.
- **Girinti geri alma:** girintiyi sekmeye/boşluğa çevirip Ctrl+Z ile geri alınca girinti ayarı da eski haline dönüyor; Ctrl+S artık metni sessizce yeniden çevirmiyor.
- **Terminal bağlantıları ve seçim:** satıra sığmayıp bölünen yol:satır bağlantıları artık Ctrl+Tık ile açılır; geniş (Çince, Japonca, emoji) karakterlerden sonra gelen bağlantı, arama sonucu ve seçim doğru yere oturur.
- **Satır işlemi mesajı kalıcı:** "n satır uygulandı" mesajı blok listesi yenilenince artık silinmiyor.
- **Değişen dosya gezintisi tamamlandı:** Git'in tek satıra daralttığı yeni klasörlerin içindeki dosyalar da gezintiye girer; çalışma klasörün Git deposunun alt klasörüyse yollar doğru eşleşir ve klasör dışı değişiklikler görünmez.
- **Uzak bağlantı pencereleri düzeltildi:** Zaten bağlı bir sunucuya tıklayınca klasör görünümü boş kalıyordu; tünel penceresindeki "SSH" düğmesi ana pencerede işe yaramıyordu. İkisi de çalışıyor.
- **Komut bloğu işaretleri:** boş Enter ya da Ctrl+C sonrası boş istem artık ayrı komut sayılmıyor; yapıştırılan çok satırlı komutun devam satırları önceki komutun çıktısına karışmıyor.
- **Ekran okuyucu:** "Kaydedildi" duyurusu yalnız dosya gerçekten kaydedilince söyleniyor; Ctrl+Z ile kayıtlı içeriğe dönmek artık yanlış duyuru çıkarmıyor.
- **Klavye:** komut paleti ve yeni proje penceresinde Tab artık pencere içinde dönüyor, Esc odak nerede olursa olsun kapatıyor; sekme gruplarında grup silince odak kaybolmuyor. AI yazı alanı ekran okuyucuya adıyla okunuyor.
- **Terminal:** bölünmüş terminallerde ayırıcıyı fareyle sürüklemek, işaretçi yakalama düşse de takılmıyor.

#### İyileştirmeler
- **Performans:** gezgin 400'den çok satırda yalnız ekrandaki satırları çizer (3000 dosyalı klasörde DOM'da onlarca satır); kaydırma, Home/End ve otomatik göster çalışmaya devam eder.
- **Performans:** Arayüz metinleri dil başına parçalandı; açılışta yalnız seçili dilin (ve yedek olarak Türkçenin) metinleri iniyor, diğer diller seçilince yükleniyor. Açılış sözlük parçası 305 kB'tan 51 kB'a (gzip 108 kB'tan 18 kB'a) düştü.
- **Uzak sunucu:** sunucular son kullanıma göre sıralanır, son açılan klasör gösterilir ve klasör seçici orada başlar; kayıtlı sunucu kopyalanabilir
- **Arama kapsamı her kipte:** dahil/hariç dosya süzgeci artık Akıllı/AI aramada ve uzak (SSH) çalışma alanı aramasında da çalışıyor.
- **Eklenti kodu değişirse durur:** çalışan yerel eklentinin dosyası değişirse pencere odağa dönünce algılanır, eklenti durdurulur ve yeniden onay istenir.
- **Eklenti dosyası değişince anında durur:** çalışan yerel eklentinin klasörü artık dar bir dosya izleyiciyle izlenir; kod değişirse eklenti hemen durur ve yeniden onay istenir (pencere odağı gerekmez).
- **Satır sonu uyarısı:** satır sahnelemede indeks ve çalışma ağacının satır sonları (LF/CRLF) farklıysa ya da karışıksa uyarı gösterilir.
- **Gezgin süzgecinde dışlama ve klasörler:** '-ext:map' o türü gizler, 'is:folder' yalnız klasörleri gösterir; ad parçası ve ext: ile birleşir.
- **Değişen dosya gezintisine kısayol:** Ctrl+Alt+PageDown (sonraki) ve Ctrl+Alt+PageUp (önceki); Kısayollar düzenleyicisinde değiştirilebilir, çakışma denetlenir.
- **Snippet dışa/içe aktarmada gizli değer uyarısı:** metinde anahtar, parola ya da jeton izi varsa uyarır; dışa aktarmak için ikinci kez onaylarsın.
- **Daha hafif açılış:** not defteri, SQLite ve fark satırları görünümleri yalnız ilgili sekme açılınca yüklenir (açılışta inen paket yaklaşık 28 KB küçüldü).
- **Şablon türleri ve onay penceresi:** şablonlarda {{ad:uzun}} çok satırlı alan ve {{ad:seç(a|b|c)}} seçim listesi; sohbet aramasında kalın/kod/bağlantı sınırını aşan eşleşmeler bulunur; ayarlardaki onaylar uygulama içi pencereyle (klavye ve ekran okuyucu uyumlu).
- **Ağ dönünce hemen yeniden bağlanma:** Ağ geri gelince (ajan yönteminde) beklemeden yeniden bağlanılır. Bağlantı koptuğunda açık uzak terminal varsa "Terminalleri yeniden aç" teklifi çıkar.
- **Yenilikler:** Güncellemeden sonra pencere zorla açılmaz; durum çubuğunda sessiz bir Yenilikler rozeti çıkar. Pencereye Yardım menüsü ve paletten de ulaşılır.
- **Ortak düzenleme:** Sekme şeridindeki katılımcı noktaları ve sayısı kaldırıldı; sayı katılımcı listesi düğmesinde zaten görünüyor.
- **Ajanlar penceresi terminali:** komut çıktısını kopyalama, renkli HTML olarak kopyalama ve dosyaya kaydetme menüsü eklendi.
- **Kontrast:** koyu temada ikincil metin ve kısayol ipuçları WCAG AA (4.5:1) sınırının üstüne çıkarıldı.

#### Belgeler
- **Kasa:** büyüyen aksiyon notları (security-kvkk, ai-assistant, ui-design, explorer, remote-ssh) ayrıntı notlarına bölündü, komşu aksiyonlar arası bağlar sıklaştırıldı; sağlık skoru 94 → 100.
- **Performans notları:** paket boyutu ve test süresi ölçümleri, yapılmayan i18n dil parçalama işinin gerekçesi belgelendi.
- **Eklentiler:** Kod çalıştıran eklenti API'si için güvenli tasarım notu ve saldırı testli doğrulama katmanı eklendi. Henüz eklenti kodu çalıştırılmıyor; ayar ve arayüz değişmedi.
- **Sürüm:** release-beta.yml içindeki geçersiz YAML satırı düzeltildi; iş akışlarında satır içi run komutunda ': ' yasaklayan test eklendi.
- **Kasa:** beta sürüm notları (vX.Y.Z-beta.N.md) kasa grafiğine alınmaz; ilk beta denemesinde CI bu yüzden kırmızıydı.
- **Sürüm:** ön sürüm Release'lerinde latest*.yml dosyaları kanal adıyla (beta*.yml) kopyalanır; beta kanalı güncelleme bulabilsin.
- **Gerçek SSH uçtan uca sınama:** yerel OpenSSH sunucusuna karşı gerçek Electron'da bağlanma, dosya işlemleri ve kapsamlı (dahil/hariç) arama denetlenir (geliştirici aracı).

### English
#### New features
- **Explorer:** add "explorer": "file" to a .nova/tasks.json task and it appears in the right-click menu; commands can use ${file}, ${rel}, ${dir}, ${name}. Tasks never run on paths with shell-special characters.
- **Release:** The release pipeline now supports the beta (pre-release) channel: vX.Y.Z-beta.N tags, GitHub Releases marked as pre-release, and beta update files. Stable releases are unaffected.
- **Extensions:** Local extensions in the workspace's .nova/extensions/<name>/ can now run in an isolated environment (Settings → Extensions → "Run local extensions", off by default). An extension cannot reach the network or write files; its commands appear in the command palette and, if you allow it, it can read the active file's text. It does not run in untrusted folders or remote (SSH) workspaces; each extension needs your explicit approval bound to its code digest.
- **Search file scope:** include/exclude glob fields in the Search panel (e.g. src/**, *.ts; **/*.test.ts); the replace preview follows the same scope.
- **Open at file:line:** type app.tsx:42 in Ctrl+P to open the file at that line.
- **Manage recent folders:** remove recent folders one by one or clear the list on the Welcome page and empty Explorer (only the on-device record is deleted).
- **Tab menu:** right-click a tab (Menu key / Shift+F10) to close others, to the right or saved, copy path, pin, split right. Bulk close skips pinned and unsaved tabs.
- **Indentation menu:** the status bar shows the document's real indentation; click for spaces/tabs, width, convert indentation and detect from file.
- **Line and text commands:** the command palette can sort lines, remove duplicate and blank lines, reverse; UPPER/lower case, camelCase, snake_case, kebab-case, PascalCase, CONSTANT_CASE.
- **Shortcut quick reference:** Ctrl+F1 opens a searchable, grouped window of every shortcut (fixed keys included); also in the Command Palette and Help menu. Welcome tips now show the keys you customized.
- **Getting started list:** A 6-step first-use guide on the welcome page (folder, file, AI, Git, terminal, shortcuts). Progress stays on this device only and you can hide it.
- **Accessibility:** Screen readers announce active tab changes and saves; Windows High Contrast and the system higher-contrast setting are supported automatically (focus ring, borders, progress indicators).
- **Branch comparison:** Compare two branches (remote branches and tags too) in the Git panel: commits ahead/behind, commits only in the compared branch and files changed since the common ancestor; click a file to open its diff. Read-only, data never leaves the device.
- **Commit type and template:** A new menu in the commit box writes or swaps the Conventional Commits type (feat, fix, docs...) at the start of the message and inserts the project template from `commit.template`. Your text is never removed.
- **Terminal search:** With the terminal focused, Ctrl+F searches the output (Enter/Shift+Enter to step, match-case and regular-expression options, Esc closes). No new dependency, the buffer is only read in memory.
- **SQLite:** save or copy a query result as CSV (up to 50,000 rows) and a query history for this session; history is kept in memory only
- **Notebook:** per-cell clear output, duplicate cell and run from here to the end
- **Compare with saved file:** from the tab menu or command palette, compare unsaved content side by side with the file on disk.
- **Changed files only:** limit the explorer tree to Git-changed files from the view menu.
- **Save terminal output:** export the terminal output as a plain text file with the header button.
- **Prompt templates:** save prompts you use often from the chat header button and call them with /name in the input; {{args}}, {{selection}}, {{file}} variables, JSON export/import. Stored on this device only.
- **Settings - Modified:** see only settings that differ from the default in one list, narrow it with search and reset them in bulk after confirmation.
- **Markdown preview:** table of contents and scroll sync with the editor (on by default, toggle with a button).
- **Split terminal side by side:** a header button shows two terminals sharing the width. Terminal search now treats wrapped long lines as one line.
- **Explorer file-type filter:** type ext:ts, ext:ts,tsx or .md in the filter box to filter files by type; combine it with a name part (ext:ts auth).
- **Tab groups:** save your open tabs under a name, restore them with one click, delete them or forget all (command palette → Tab groups). Only file paths are stored on this device.
- **Search quick scope:** 'Open tabs only' and 'Changed in Git' presets in the file scope. Without a Git session the second one stays greyed out and says why.
- **Changed files:** the 'Changed files only' view is now a persistent setting (Settings → Files); 'Next/Previous changed file' commands were added to the command palette.
- **Terminal command output:** use the Command output menu in the header to copy or save the output of the last command (or the one you jumped to with Ctrl+↑/↓). The main process opens the save dialog; a short warning appears if the output may contain a password or key.
- **Terminal split layout:** use the Split terminal menu to split side by side or stacked and add up to 4 terminals; resize the divider by dragging or with the arrow keys (double-click equalizes). Sizes are remembered on this computer.
- **Search in chat:** Press Ctrl+F in an open chat to search messages; matches are highlighted and Enter/Shift+Enter jump to the next/previous match (case and Turkish i/ı differences are ignored).
- **Parameterized templates:** Write {{name:default}} in a prompt template and those fields are asked when you run it; leave one empty to use the default. Existing templates keep working.
- **Template from a message:** Save a message as a template with the button next to it. If the text looks like it holds a key, password or token, you get a warning and a second confirmation.
- **Write template to folder:** You can write a template into the workspace as .nova/commands/<name>.md. The path and name are validated, the folder must be trusted, an existing file is overwritten only with your confirmation, and templates containing secrets are never written.
- **Theme export/import:** Save your color theme to a JSON file or open a theme file. An imported theme is previewed live in Settings before it is applied; color format and contrast are checked, and a bad file is safely rejected.
- **Export only changed settings:** From the About page, write only the settings that differ from the default; importing applies them over your current settings. Identity, consent, server address and key settings are never written.
- **Markdown preview:** Added tables (with alignment), task lists (read-only checkboxes) and a Copy button on code blocks. HTML export sanitizing is unchanged; checkboxes are written as ☑/☐.
- **Preview to editor scrolling:** Scrolling the Markdown preview now moves the editor to the matching line (when synced scrolling is on). A loop-guard flag keeps the two sides from triggering each other.
- **Extension health monitoring:** a running local extension's response time, CPU and memory are measured; it warns when slow or memory-hungry and is stopped on sustained overuse. Palette: "Show extension status". Each extension now runs in its own process. (Chromium has no hard memory limit: overuse is caught by measurement, after the fact.)
- **SFTP transfers:** upload and download files with a progress bar and cancel. The local path only comes from the system dialog.
- **SSH reconnect:** retries with exponential backoff after a drop. Passwords are never stored; asked unless using the agent, and never connects if the fingerprint changed.
- **CSV/TSV grid:** read-only table view with sorting, filtering and virtual scrolling.
- **JSON tree:** collapse/expand, search, copy $.a.b[0] paths.
- **Image viewer:** png, jpg, gif, webp, svg; zoom, size info, transparency background. SVG only via img.
- **SQLite browsing:** paging, column sorting, schema (CREATE) view, CSV delimiter choice, copy as JSON.
- **Notebook:** export as a .py script, per-cell execution time.
- **Collaboration:** go to / follow a participant's cursor; nickname and color stay on this device.
- **Local Git works without an account:** status, staging, commit, branches, diff, history, stash and compare no longer need a connected GitHub account. Only push, pull, fetch, sync and publish branch ask for one, and the panel says so.
- **Line-by-line staging:** in the diff tab's block bar you can pick lines of a block and stage, unstage or (after confirming) discard just those. Space selects, arrows move, Ctrl+Enter applies. The patch is verified with git before it is applied.
- **More commits in history:** the "Load more" button under the commit graph adds older commits 100 at a time (read-only); branch and merge lines continue.
- **Compare with Git HEAD:** right-click a file in the explorer to compare its HEAD version with the current file. In the file history list you can also compare any version with the current file.
- **Line selection for new/deleted/untracked files:** stage or unstage single lines of these files in the diff tab; secret files are never staged and there is no discard.
- **Large files (5 MB and up) now open:** shown read-only and piece by piece without freezing the editor (start, previous, next, end, jump to a percentage); editing and saving are off and the view says so.
- **Folder scope for tab groups:** a group can be shown 'only in this folder'; when restoring you can choose 'close tabs outside the group' (you are asked about unsaved tabs, and cancelling changes nothing).
- **'Recently modified' search scope:** search only files changed in the last 5 min, 15 min, 1 hour, 4 hours or 1 day (only local file times are read; it stops at 5000 files and says so).
- **CSV viewer:** column width control, freeze the first column, and copy the selected cell, column or visible rows (as CSV) to the clipboard.
- **JSON viewer:** copy a value (V key) and simple JSONPath filtering ($.items[*].name, ..key, [?(@.x<5)]); results list the path and value.
- **Notebook:** export an .ipynb as Markdown or HTML (HTML is escaped and sanitized) and save a cell's text output to a separate file.
- **Image viewer:** drag to pan, a pixel color picker (HEX to clipboard) and a JPEG EXIF summary; if the photo has location (GPS) data a warning is shown and the location is hidden by default. Everything is read on device.
- **Line-by-line acceptance for agent edits:** use 'Choose lines' on the approval card to accept or reject each changed line; only the ones you pick are written (none picked means reject).
- **Ollama model manager:** list, download (with progress) and delete local models in Settings > AI. Only the Ollama on this computer (127.0.0.1); downloads and deletes ask for confirmation.
- **Workspace settings:** write your changed settings to .nova/settings.json in the folder and apply a folder's file after confirming. Trusted folders only; consent, identity, server, key and command-running settings are never written or applied.
- **Command manager and cross-session search:** list, edit and delete .nova/commands in the template window; chat list search now shows snippets across all sessions and jumps to the matching message.
- **Theme gallery:** up to 5 custom theme slots; save the current theme to a slot, apply with one click, delete. Imported themes go to the first free slot. Themes never leave the device.
- **Markdown preview:** footnotes ([^1] plus definition) and click-to-sort table columns (numeric columns sort numerically). The source file is unchanged.
- **SFTP folder transfer and drag-and-drop:** Upload a folder to the server or download a remote folder; drag and drop files and folders onto the SFTP window (you are asked to confirm before sending). Symbolic links and secret files are skipped, and nothing is transferred if the quota (5000 files, 2 GB) is exceeded.
- **Resume interrupted transfers:** If the connection drops, a file transfer becomes "Interrupted"; Resume continues where it stopped once you are back. It only resumes when the server fingerprint is unchanged and the partial file matches the source.
- **Remote images open:** PNG/JPG/GIF/WebP/SVG images on the remote server (up to 16 MB) open in the viewer; the content is held in memory only and never written to disk. SVG is shown only as an image.
- **Report an issue:** the Help menu and palette write version, OS family and channel into a ready GitHub bug report draft; it opens in the browser only after you confirm, nothing is sent automatically, no paths/code/accounts are added.
- **Optional shell integration in the terminal:** turn it on in Settings > Terminal and command boundaries and exit codes come straight from the shell (OSC 133); failed commands are marked and you can jump between commands with Ctrl+Up/Down. PowerShell, bash and zsh are supported; your profile files are never written, off by default.
- **Ask AI about a failed command's output:** a button appears for commands with a non-zero exit code. A confirmation dialog shows what is sent and to which provider before anything leaves; possible secrets trigger an extra warning. Only the last 200 lines are sent, and nothing is sent without your consent.
- **Split layout is saved per folder, Alt+Arrow moves between panes:** the direction and sizes of terminal splits are remembered for your workspace folder. Alt+Arrow keys move to the neighbouring terminal (the shell's own Alt+Arrow use keeps working).
- **Copy command output as colored HTML:** copies a command block with its ANSI colors as HTML to the clipboard (for docs, email, wiki); content is sanitized and goes to the clipboard only.

#### Fixes
- **Unsaved marker:** after undoing back to the saved content, the dot on the tab now goes away.
- **Indent undo:** after converting indentation and undoing with Ctrl+Z, the indentation setting returns too; Ctrl+S no longer silently converts the text again.
- **Terminal links and selection:** path:line links that wrap across terminal lines now open with Ctrl+Click; links, search matches and selections after wide characters (CJK, emoji) now land on the right cells.
- **Line action message persists:** the "n lines applied" message no longer disappears when the hunk list refreshes.
- **Changed-file walk completed:** files inside new folders that Git collapses into one line are walked too; when your workspace is a subfolder of the Git repository, paths map correctly and changes outside the folder stay hidden.
- **Remote connection dialogs fixed:** Clicking an already connected server showed an empty folder view, and the "SSH" button in the tunnel dialog did nothing in the main window. Both work now.
- **Command block markers:** an empty Enter or the empty prompt after Ctrl+C no longer counts as a separate command, and continuation lines of a pasted multi-line command no longer leak into the previous output.
- **Screen reader:** the "saved" announcement is only made when the file is actually saved; undoing back to the saved content no longer announces it by mistake.
- **Keyboard:** in the command palette and new project window Tab now cycles inside the window and Esc closes it wherever focus is; deleting a tab group no longer loses focus. The AI input box now has an accessible name.
- **Terminal:** dragging the divider between split terminals with the mouse no longer gets stuck when pointer capture is lost.

#### Improvements
- **Performance:** the explorer renders only on-screen rows beyond 400 rows (tens of rows in the DOM for a 3000-file folder); scrolling, Home/End and auto-reveal keep working.
- **Performance:** UI texts are now split per language; startup downloads only the selected language (with Turkish as fallback) and other languages load when selected. The startup dictionary chunk dropped from 305 kB to 51 kB (gzip 108 kB to 18 kB).
- **Remote server:** servers are sorted by last use, the last opened folder is shown and the folder picker starts there; saved servers can be duplicated
- **Search scope in every mode:** the include/exclude file filter now also works in Smart/AI search and in remote (SSH) workspace search.
- **Extensions stop when their code changes:** if a running local extension's files change, it is detected when the window regains focus, the extension is stopped and approval is requested again.
- **Extensions stop instantly when files change:** the running local extension's folder is now watched with a narrow file watcher; if its code changes the extension stops at once and asks for approval again (no window focus needed).
- **Line-ending warning:** line staging warns when the index and working tree line endings (LF/CRLF) differ or are mixed.
- **Exclusion and folders in the explorer filter:** '-ext:map' hides that type and 'is:folder' shows only folders; both combine with a name part and ext:.
- **Shortcuts for the changed-file walk:** Ctrl+Alt+PageDown (next) and Ctrl+Alt+PageUp (previous); changeable in the Keyboard Shortcuts editor with conflict checking.
- **Secret warning on snippet export/import:** warns when the text looks like it contains a key, password or token; you confirm a second time to export.
- **Lighter startup:** the notebook, SQLite and diff-hunk views load only when such a tab is opened (the startup download shrank by about 28 KB).
- **Template types and confirm dialog:** {{name:long}} multi-line fields and {{name:select(a|b|c)}} choice lists in templates; chat search finds matches across bold/code/link boundaries; confirmations in settings use an in-app dialog (keyboard and screen-reader friendly).
- **Reconnect right away when the network returns:** When the network is back (agent method) the app reconnects without waiting. If remote terminals were open when the connection dropped, a "Reopen terminals" offer appears.
- **What's new:** the window no longer opens by force after an update; a quiet What's new badge appears in the status bar. The window is also reachable from the Help menu and palette.
- **Collaboration:** removed the participant dots and count from the editor tab strip; the participant list button already shows the count.
- **Agent window terminal:** added a menu to copy a command's output, copy it as colored HTML and save it to a file.
- **Contrast:** secondary text and shortcut hints in the dark theme now meet the WCAG AA (4.5:1) threshold.

#### Documentation
- **Vault:** oversized action notes were split into detail notes and links between neighboring actions were densified; health score 94 → 100.
- **Performance notes:** bundle size and test-time measurements documented, including why per-language i18n splitting was not done.
- **Extensions:** Added a secure design note and an attack-tested validation layer for a future code-running extension API. No extension code runs yet; settings and UI are unchanged.
- **Release:** fixed an invalid YAML line in release-beta.yml; added a test forbidding ': ' in inline run commands.
- **Vault:** beta release notes (vX.Y.Z-beta.N.md) are left out of the vault graph; that made CI red on the first beta attempt.
- **Release:** pre-release Releases now copy latest*.yml to the channel name (beta*.yml) so the beta channel can find updates.
- **Real SSH end-to-end test:** connecting, file operations and scoped (include/exclude) search are verified in real Electron against a local OpenSSH server (developer tooling).

## 1.35.0 - 23.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Editör:** Ctrl+Alt+K ile yer imi, Ctrl+Alt+L/J ile yer imleri arasında gezinme (yalnız cihazda saklanır); durum çubuğundan LF/CRLF satır sonu çevirme.
- **Gezgin:** iki dosyayı seçip sağ tık → Seçilenleri karşılaştır; git gerekmeden yan yana fark sekmesi açılır (kaydedilmemiş düzenlemeler dahil).
- **Git:** durum çubuğunda imlecin satırı için blame (ad, zaman, commit özeti); tıklayınca karma kopyalanır. Yerel veridir, dışarı gönderilmez.
- **Editör:** sekmeyi iğneyle sabitle: başa gelir, Ctrl+W, orta tık ya da X ile kapanmaz (yalnız cihazda saklanır).
- **Git:** gezgin sağ tık → Dosya geçmişini göster (dosyanın commit'leri, tıklayınca fark); stash satırına tıklayınca içindeki dosyalar ve farkları görünür.
- **Gezgin:** aynı klasörden birkaç öğeyi seçip toplu yeniden adlandır: {ad}, {ext}, {n} desenleri, canlı önizleme, çakışmada uygulanmaz.
- **Gezgin:** sağ tık → İçeri aktar…: yerel seçiciyle dosya/klasörleri çalışma klasörüne kopyala (var olanı ezmez, gizli dosyaları ve sembolik bağları almaz, Geri al ile geri alınır).
- **Gezgin:** sağ tık → Zip'le / Zip'i çıkar. Bağımlılıksız; gizli dosya ve sembolik bağ arşive girmez, zip-slip/bomba/şifreli arşivler tümden reddedilir, var olan ezilmez, Geri al ile geri alınır.
- **Editör ve gezgin:** Git menüsü → Yer imleri… tüm dosyalardaki yer imlerini listeler (palette * da çalışır); gezgin son değiştirilene ve boyuta göre sıralanabilir.
- **Uzak çalışma alanı (SSH):** gezginde kopyala/yapıştır/çoğalt ve Özellikler uzak sunucuda da çalışır (sembolik bağ kopyalanmaz, var olan ezilmez, sınırlı boyut).
- **Güncelleme ve ortak düzenleme:** Ayarlar'da güncelleme kanalı (kararlı/beta; beta ön sürüm yayınlanınca etkili olur). Ortak düzenleme rozeti odadaki kişi sayısını ve renklerini, ipucunda adlarını gösterir.

#### Düzeltmeler
- **Yapay zekâ:** etkin dosya .env, anahtar ya da kimlik bilgisi dosyasıysa içeriği sohbet bağlamına hiç eklenmez; bağlam çipi gönderilecek boyutu (ya da "gizli dosya, gönderilmez") gösterir.

#### İyileştirmeler
- **Performans:** büyük klasörlerde gezgin satırları ekran dışındayken çizilmez (3000 dosyada yeniden yerleşim 156 ms → 67 ms); genel kısayol işleyicisi App.tsx'ten ayrıldı.

#### Belgeler
- **Kasa:** büyüyen aksiyon notları (explorer, performance, testing, ui-design) eski tarihli bölümlerini `details/` altına taşıdı.

### English
#### New features
- **Editor:** Ctrl+Alt+K bookmarks, Ctrl+Alt+L/J to jump between them (stored on-device only); convert LF/CRLF line endings from the status bar.
- **Explorer:** select two files and right-click → Compare selected; opens a side-by-side diff tab without git (unsaved edits included).
- **Git:** the status bar shows blame for the cursor line (author, time, commit subject); click copies the hash. Local data, never sent anywhere.
- **Editor:** pin a tab: it moves to the front and will not close with Ctrl+W, middle-click or the X (stored on-device only).
- **Git:** explorer right-click → Show file history (the file's commits, click for the diff); click a stash row to see its files and diffs.
- **Explorer:** bulk-rename several items from one folder: {ad}, {ext}, {n} patterns, live preview, blocked on collisions.
- **Explorer:** right-click → Import…: copy files/folders into the workspace via the native picker (never overwrites, skips secret files and symlinks, undoable).
- **Explorer:** right-click → Compress to ZIP / Extract ZIP. Dependency-free; secret files and symlinks stay out, path-traversal/zip-bomb/encrypted archives are rejected, never overwrites, undoable.
- **Editor and explorer:** Go menu → Bookmarks… lists bookmarks across files (also * in the palette); the explorer can sort by last modified or size.
- **Remote workspace (SSH):** copy/paste/duplicate and Properties now work on the remote server too (symlinks are not copied, nothing is overwritten, size-limited).
- **Updates and collaboration:** update channel setting (stable/beta; beta takes effect once a pre-release is published). The collaboration badge shows how many people are in the room, their colors, and names in the tooltip.

#### Fixes
- **AI:** if the active file is an .env, key or credentials file, its content is never added to the chat context; the context chip shows the size that will be sent (or "secret file, not sent").

#### Improvements
- **Performance:** explorer rows outside the viewport are no longer laid out or painted in big folders (relayout with 3000 files 156 ms → 67 ms); the global shortcut handler moved out of App.tsx.

#### Documentation
- **Vault:** growing action notes (explorer, performance, testing, ui-design) moved older dated sections into `details/`.

## 1.34.0 - 22.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Gezgin: Çoğalt:** sağ tık menüsünden dosya ya da klasör aynı yerde "ad copy.uzantı" olarak kopyalanır (var olan ezilmez, yalnız çalışma klasörü içinde).
- **Gezgin: Kopyala, Kes, Yapıştır:** sağ tık menüsü ve Ctrl+C / Ctrl+X / Ctrl+V ile dosya ve klasörleri kopyala ya da taşı (uygulama içi pano, çalışma klasörü içinde, var olanı ezmez).
- **Gezgin: Ctrl ile sürükle kopyala:** Ctrl (macOS'ta Option) basılıyken sürükleyip bırakmak dosya ya da klasörü taşımak yerine kopyalar.
- **Gezgin: Geri al:** Ctrl+Z ya da menüden son taşıma, yeniden adlandırma ve kopyalama geri alınır (kopya çöp kutusuna gider, kalıcı silme yok).
- **Gezgin: çoklu seçim:** Ctrl+tık, Shift+tık ve Ctrl+A ile birden fazla öğe seç; kopyala, kes, yapıştır, sürükle ve sil toplu çalışır (silme tek onayla çöp kutusuna).
- **Gezgin:** sağ tık menüsünde Özellikler (boyut, tarih, öğe sayısı), Adı kopyala ve çoklu seçimde Yolları kopyala; Alt+Enter ve Shift+Alt+C kısayolları.

#### İyileştirmeler
- **Gezgin:** Geri al artık yeni dosya/klasör oluşturmayı da kapsar (var olan dosya asla çöpe gitmez); Shift+ok ve Ctrl+Boşluk ile klavyeyle çoklu seçim, seçim sayısı ekran okuyucuya duyurulur.

#### Belgeler
- **Uçtan uca sınama:** e2e:live artık çalışma alanı araması ve düzenle/kaydet akışını da sürüyor (29 denetim); güven penceresi zamanlaması kaynaklı kararsızlık giderildi.
- **Proje beyni:** aksiyon-test kapsamını gösteren TEST tuvali, grafik okunabilirlik ayarları (bir kerelik), yeni renk grupları ve görünümler.
- **Proje beyni panosu:** Obsidian'da tüm tablolar (aksiyonlar, test kapsamı, bakım, karar arşivi vb.) tek `PANO` notunda canlı gömülü; tek dosyada 10 görünümlü `Kasa.base` ve ajan okuma sırası eklendi.
- **Rapor merkezi:** rapor üreten 6 araç tek notta (`RAPORLAR`) ve grafik tuvalinde (`RAPOR.canvas`) bağlandı.
- **Kasa sağlık skoru ve özellik şeması:** AUDIT'te 0-100 sağlık skoru, Obsidian Özellikler türleri ve okunabilirlik CSS parçası eklendi; denetim kabul listesi kurucu onayına geçti.
- **Yayın imzası doğrulama:** yayın sonrası imzaları sınayan iş eklendi (sürümü engellemez).
- **Kod düzeni:** App.tsx'ten kabuk dinleyicileri (Zen, tam ekran, yoğunluk, Esc) ayrı modüle taşındı; davranış değişmedi.
- **Kasa düzeni:** Obsidian aksiyon notu ayrıntı notuna bölündü, PR şablonu aksiyonlara bağlandı, tamamlanan açık işler kapatıldı.
- **Kasa şablonları ve tuvaller:** şablonlar tamamlandı (devir notu, sürüm parçası), tuvallere gezinti kutusu ve kenar renkleri, grafik görünümlerine yeni süzgeçler eklendi; etkinlik çubuğu ayrı bileşene taşındı.
- **App.tsx bölmesi:** panel eylemleri ayrı kancaya taşındı, App.tsx için boyut bütçesi testi eklendi.
- **App.tsx bölmesi:** dosya işlemleri ayrı kancaya taşındı, bütçe 2300 satıra çekildi.
- **App.tsx bölmesi:** çalışma alanı açma ayrı kancaya taşındı, bütçe 2200 satıra çekildi.
- **e2e:** gezgin Kopyala/Kes/Yapıştır/Çoğalt ve Ctrl+sürükle için gerçek arayüz senaryosu eklendi.
- **App.tsx bölmesi tamamlandı:** kaydetme ve otomatik kayıt ayrı kancaya taşındı; App.tsx 2511 satırdan ~2100'e indi.
- **Testler:** vault hız eşiği yük dalgalanmasına dayanır, e2e gezgin senaryosu menü animasyonuna karşı sağlamlaştırıldı (4 ardışık koşu 28/28).
- **App.tsx bölmesi:** bölme ve sekme grubu eylemleri ayrı kancaya taşındı; App.tsx ~2050 satıra indi.

### English
#### New features
- **Explorer: Duplicate:** right-click to copy a file or folder next to the original as "name copy.ext" (never overwrites, workspace only).
- **Explorer: Copy, Cut, Paste:** copy or move files and folders from the context menu or Ctrl+C / Ctrl+X / Ctrl+V (in-app clipboard, workspace only, never overwrites).
- **Explorer: Ctrl-drag to copy:** holding Ctrl (Option on macOS) while dragging copies the file or folder instead of moving it.
- **Explorer: Undo:** Ctrl+Z or the menu undoes the last move, rename and copy (a copy goes to the trash, never permanently deleted).
- **Explorer: multi-select:** pick several items with Ctrl+click, Shift+click and Ctrl+A; copy, cut, paste, drag and delete work in bulk (delete asks once and uses the trash).
- **Explorer:** context menu gains Properties (size, date, item count), Copy name and, for multi-select, Copy paths; Alt+Enter and Shift+Alt+C shortcuts.

#### Improvements
- **Explorer:** Undo now also covers creating new files/folders (an existing file never goes to the trash); keyboard multi-select with Shift+arrows and Ctrl+Space, selection count announced to screen readers.

#### Documentation
- **End-to-end check:** e2e:live now also drives workspace search and the edit/save flow (29 checks); a trust-dialog timing flake is fixed.
- **Project brain:** a TEST canvas showing action-to-test coverage, one-time graph readability settings, new colour groups and views.
- **Project brain dashboard:** all Obsidian tables (actions, test coverage, upkeep, decision archive, etc.) are embedded live in one `PANO` note; added a 10-view `Kasa.base` and an agent reading order.
- **Report hub:** the 6 report-producing tools are linked in one note (`RAPORLAR`) and a graph canvas (`RAPOR.canvas`).
- **Vault health score and property schema:** a 0-100 health score in AUDIT, Obsidian property types and a readability CSS snippet were added; the audit accept list moved to founder approval.
- **Release signature check:** a post-release signature verification job was added (never blocks a release).
- **Code layout:** shell listeners (Zen, fullscreen, density, Esc) moved out of App.tsx into their own module; behavior is unchanged.
- **Vault layout:** the Obsidian action note was split into a detail note, the PR template was linked from actions, and completed open items were closed.
- **Vault templates and canvases:** templates completed (handoff note, release fragment), canvases got a navigation box and edge colors, the graph got new filters; the activity bar moved to its own component.
- **App.tsx split:** panel actions moved into their own hook; added a size-budget test for App.tsx.
- **App.tsx split:** file operations moved into their own hook; budget lowered to 2300 lines.
- **App.tsx split:** workspace opening moved into its own hook; budget lowered to 2200 lines.
- **e2e:** added a real-UI scenario for explorer copy/cut/paste/duplicate and Ctrl-drag.
- **App.tsx split complete:** saving and auto-save moved into their own hook; App.tsx went from 2511 to about 2100 lines.
- **Tests:** vault speed threshold tolerates load spikes; the explorer e2e scenario is hardened against menu animation (4 consecutive runs 28/28).
- **App.tsx split:** split-view and tab-group actions moved into their own hook; App.tsx is down to about 2050 lines.

## 1.33.3 - 22.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Güvenlik:** derleme zincirindeki plist bağımlılığı (GHSA-rwwr-mcmf-whxp, yüksek: ikili plist ayrıştırıcıda sınırsız özyineleme) yamalı 5.2.2 sürümüne yükseltildi; npm audit 0 açık.

### English
#### Fixes
- **Security:** the build-chain plist dependency (GHSA-rwwr-mcmf-whxp, high: unbounded recursion in the binary plist parser) is upgraded to the patched 5.2.2; npm audit reports 0 vulnerabilities.

## 1.33.2 - 21.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Ajan adım çizelgesi:** Ajanlar geçmişinde (ayar açıksa) her çalıştırmanın araç çağrıları süreleriyle çubuk olarak görünür. Yalnız araç adı, süre ve sonuç saklanır; girdi, çıktı ve dosya içeriği saklanmaz.

#### Düzeltmeler
- **Ajan çizelgesi:** zaman ekseninin sonundaki kısa çalıştırmaların çubuğu fazla daralıyordu; artık en az %2 genişlikte görünür.
- **Markdown önizleme:** başlıklar artık anlamsal başlık (h1-h6) olarak çiziliyor; ekran okuyucuyla gezinme ve dışa aktarılan HTML'deki başlık biçimi düzeldi.

#### İyileştirmeler
- **Release doğrulaması:** kurulum dosyaları ve SBOM artık yapı sağlayıcı imzası (SLSA provenans) taşır; `gh attestation verify` ile bu depodan üretildiği doğrulanır. Ayrıca gerçek OpenSSH'e karşı `npm run ssh:live` denetimi eklendi.

#### Belgeler
- **Uçtan uca sınama:** npm run e2e:live gerçek uygulamada Markdown HTML dışa aktarma ve snippet içe/dışa aktarmayı sürer (20 denetim).

### English
#### New features
- **Agent step timeline:** with history enabled, each run in the agent history shows its tool calls as bars with durations. Only tool name, duration and result are stored; never input, output or file content.

#### Fixes
- **Agent timeline:** bars for short runs at the end of the time axis were rendered too thin; they now keep a minimum 2% width.
- **Markdown preview:** headings are now rendered as semantic headings (h1-h6); screen reader navigation and heading styles in exported HTML are fixed.

#### Improvements
- **Release verification:** installers and the SBOM now carry a build provenance attestation (SLSA); verify with `gh attestation verify`. Also added a real-OpenSSH check, `npm run ssh:live`.

#### Documentation
- **End-to-end check:** npm run e2e:live drives Markdown HTML export and snippet import/export in the real app (20 checks).

## 1.33.1 - 21.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Uzak klasörde arama:** SSH ile açılan klasörde Ctrl+Shift+F artık çalışır (yalnız düz metin; dosya, boyut ve süre sınırlarıyla, büyük klasörlerde sonuç kısmi olabilir ve panel bunu belirtir).

#### İyileştirmeler
- **Ajan çalışma çizelgesi:** Ajanlar geçmişi, son çalıştırmaları zaman ekseninde çubuklarla gösterir (renk durumu, ipucu başlık ve süreyi söyler). Yeni veri toplanmaz.

#### Belgeler
- **Elle test rehberi ve gerçek SSH denetimi:** adım adım deneme listesi eklendi; Docker açıkken `npm run ssh:live` gerçek OpenSSH'e karşı uzak çalışma alanını sınar.

### English
#### New features
- **Search in remote folders:** Ctrl+Shift+F now works in a folder opened over SSH (plain text only; within file, size and time limits, results may be partial in large folders and the panel says so).

#### Improvements
- **Agent run timeline:** the agent history now shows recent runs as bars on a time axis (colour = status, tooltip = title and duration). No new data is collected.

#### Documentation
- **Manual test guide and real-SSH check:** added a step-by-step checklist; with Docker running, `npm run ssh:live` exercises the remote workspace against a real OpenSSH server.

## 1.33.0 - 21.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Markdown'ı HTML olarak dışa aktar:** Markdown önizlemesindeki indir düğmesi, belgeyi betiksiz ve tek dosyalık bir HTML sayfası olarak kaydeder (Mermaid şemaları dahil).
- **Snippet dışa ve içe aktarma:** Snippet düzenleyicisinde snippet'lerini JSON dosyası olarak yedekleyebilir ya da başka bilgisayardan yükleyebilirsin (en çok 256 KB; kaydetmeden önce doğrulanır).

#### İyileştirmeler
- **SBOM her sürümde:** GitHub Release artık üretim bağımlılıklarının CycloneDX listesini (`sbom.cdx.json`) ek dosya olarak içerir.

### English
#### New features
- **Export Markdown as HTML:** the download button in the Markdown preview saves the document as a single script-free HTML page (Mermaid diagrams included).
- **Snippet export and import:** in the snippets editor you can back up your snippets as a JSON file or load them from another computer (256 KB at most; validated before saving).

#### Improvements
- **SBOM with every release:** each GitHub Release now includes a CycloneDX bill of materials (`sbom.cdx.json`) for production dependencies.

## 1.32.0 - 21.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **TODO ve FIXME ara:** Komut paletinde "TODO ve FIXME ara" komutu projedeki TODO, FIXME, HACK ve XXX satırlarını mevcut arama panelinde listeler.
- **Çoklu imleç tuşu ve bağlı düzenleme:** Ayarlar → Düzenleyici → İmleç bölümünden çoklu imleç tuşunu (Alt ya da Ctrl/Cmd) seçebilir, HTML/JSX'te eşleşen etiketlerin birlikte yeniden adlandırılmasını açabilirsin.

#### İyileştirmeler
- **Komut paleti son komutları öne alır:** Boş sorguda en son çalıştırdığın 8 komut en üstte görünür. Yalnız komut adı bu bilgisayarda saklanır.
- **Veri akışı özeti:** Ayarlar → Güven sayfasının üstünde, açık ayarlarına göre verinin nereye gidebileceği (anonim sayaç, ortak düzenleme, güncelleme denetimi, yerel geçmiş, yapay zekâ) listelenir.
- **Ajan geçmişinde arama:** Geçmişte 6'dan fazla kayıt olunca arama kutusu çıkar; başlık ve duruma göre süzer. Arama metni saklanmaz.

#### Belgeler
- **SBOM betiği:** `npm run sbom` üretim bağımlılıklarının CycloneDX yazılım malzeme listesini üretir.

### English
#### New features
- **Find TODO and FIXME:** the command palette has a new "Find TODO and FIXME" command that lists TODO, FIXME, HACK and XXX lines in the existing search panel.
- **Multi-cursor key and linked editing:** in Settings → Editor → Cursor you can choose the multi-cursor key (Alt or Ctrl/Cmd) and turn on renaming matching HTML/JSX tags together.

#### Improvements
- **Command palette shows recent commands first:** on an empty query your last 8 commands appear on top. Only the command id is stored, on this computer.
- **Data flow summary:** the top of Settings → Trust now lists where data can go based on your settings (anonymous counter, shared editing, update check, local history, AI).
- **Search in agent history:** with 6 or more saved runs a search box appears and filters by title and status. The search text is not stored.

#### Documentation
- **SBOM script:** `npm run sbom` generates a CycloneDX bill of materials for production dependencies.

## 1.31.1 - 21.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Dockerfile'lı Dev Container başlangıcı:** Komut paletinde "Dev Container yapılandırması oluştur (Dockerfile ile)". Tür tabanlı bir Dockerfile ve ona bağlı yapılandırma yazar; var olan dosyaların üzerine yazmaz.

#### İyileştirmeler
- **Bağımlılıklar güncellendi:** ssh2 1.17.0 → 2.0.0, ws 8.23.3 → 8.23.4.
- **SSH kütüphanesi güncellendi:** uzak bağlantılar için kullanılan ssh2 2.0.0 sürümüne geçildi (yerel SSH/SFTP testleri geçti).

### English
#### New features
- **Dev Container starter with a Dockerfile:** the command palette now has "Create Dev Container configuration (with Dockerfile)". It writes a kind-based Dockerfile and a matching configuration, and never overwrites existing files.

#### Improvements
- **Dependencies updated:** ssh2 1.17.0 → 2.0.0, ws 8.23.3 → 8.23.4.
- **SSH library updated:** remote connections now use ssh2 2.0.0 (local SSH/SFTP tests pass).

## 1.31.0 - 21.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Dev Container Dockerfile desteği:** `.devcontainer` içindeki Dockerfile artık "Dev Container imajını derle" komutuyla derlenebilir. Yol ve FROM imajı doğrulanır, derleme tam komut ve Dockerfile özetiyle ayrı onay ister; derlenen imaj yerel adla çalışır.
- **İsteğe bağlı ajan geçmişi:** Ajan panosunda "Geçmiş" bölümü. Varsayılan kapalı; açarsan biten ajanların başlığı, durumu, süresi ve dosya yolları yalnız bu bilgisayarda 30 gün saklanır. Kapatmak ya da "Geçmişi sil" kayıtları siler.

### English
#### New features
- **Dev Container Dockerfile support:** a Dockerfile in `.devcontainer` can now be built with "Build Dev Container image". The path and FROM image are validated, the build asks for its own confirmation with the full command and a Dockerfile summary, and the built image runs under a local name.
- **Optional agent history:** a "History" section on the agent board. Off by default; if you turn it on, the title, status, duration and file paths of finished agents are kept only on this computer for 30 days. Turning it off or "Delete history" removes the records.

## 1.30.4 - 21.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Proje beyni:** agent hook'ları kodun sahibini aksiyon izleme listesinden bulur, test önerir ve istemle eşleşen aksiyonu hatırlatır; src dosyalarının hepsi bir aksiyona bağlandı; yeni Onboarding rehberi ve grafik renk grubu.
- **Komut paleti:** boş sorguda son açtığın dosyalar en üstte çıkar (yalnız bu bilgisayarda, en çok 30 yol saklanır).

### English
#### Improvements
- **Project brain:** agent hooks find a file's owning action from the watch list, suggest tests and surface the matching action for a prompt; every src file is now tied to an action; new Onboarding guide and graph colour group.
- **Command palette:** with an empty query, the files you opened most recently come first (stored only on this computer, at most 30 paths).

## 1.30.3 - 20.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Pencere bölme:** Windows'ta pencereyi ekranın yarısına alınca komşu pencereyle çakışma giderildi (en küçük genişlik 980 → 640 px).

#### İyileştirmeler
- **Proje beyni:** gerçek Obsidian'da tuval doğrulaması (npm run obsidian:live), yeni AKIS, SURUM ve GUVEN tuvalleri, KOD tuvalinde katman grupları ve okunur oklar.

#### Belgeler
- **Proje beyni:** kod katmanlarını ve aksiyonları gösteren yeni tuval (KOD.canvas), her electron modülünü bir aksiyona bağlayan kapsam testi, Mimari ve Sözlük rehber notları.
- **Proje beyni:** harita tuvallerinde kırpılan kutular düzeltildi (yükseklik metne göre hesaplanır), KOD.canvas okları sadeleşti, tuval/Bases/Obsidian ayarı için yeni biçim testi.

### English
#### Fixes
- **Window snapping:** fixed overlap with the neighbouring window when snapping to half the screen on Windows (minimum width 980 → 640 px).

#### Improvements
- **Project brain:** real-Obsidian canvas verification (npm run obsidian:live), new AKIS, SURUM and GUVEN canvases, layer groups and readable arrows on the code canvas.

#### Documentation
- **Project brain:** new canvas showing code layers and actions (KOD.canvas), a coverage test tying every electron module to an action, and Architecture and Glossary guide notes.
- **Project brain:** fixed clipped boxes on the map canvases (height now derived from text), simplified KOD.canvas arrows, added a format test for canvases, Bases and Obsidian settings.

## 1.30.2 - 19.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Denetim:** kabul edilmiş güvenlik kayıtları 180 günde bir yeniden incelenmeye düşer; yeni proje şablonlarının bağımlılık aralıkları haftalık doğrulanır.
- **Dev Container:** Node ve Python imajlarıyla gerçek Docker'da doğrulandı (klasör bağlama, ayrıcalık yükseltme kapalı, Docker soketi yok, port yalnız yerel adreste); notebook grafik çıktısı için test eklendi.

#### Belgeler
- **Performans notu:** render ölçümünün makine yüküne bağlı olmadığı doğrulandı; ölçüm tekrarlandı, taban değişmedi.

### English
#### Improvements
- **Audit:** accepted security records come up for re-review every 180 days; dependency ranges of the new project templates are verified weekly.
- **Dev Container:** verified on real Docker with Node and Python images (folder mount, no privilege escalation, no Docker socket, port on localhost only); added a test for notebook plot output.

#### Documentation
- **Performance note:** verified that render measurement does not depend on machine load; re-measured, baseline unchanged.

## 1.30.1 - 18.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Kararlılık:** kenar çubuğu, Zen modu ve YZ paneli yerleşim kararları ayrı, testli bir servise taşındı; davranış değişmedi.

### English
#### Improvements
- **Stability:** sidebar, Zen mode and AI panel layout decisions moved into a separate, tested service; behavior unchanged.

## 1.30.0 - 18.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Şablondan yeni proje:** Dosya menüsü/komut paletinden web, Node.js, Python, REST (.http) ve Python defteri şablonlarıyla yeni proje oluştur; var olan klasörün üzerine yazılmaz.
- **Ajan panosu:** Ajanlar penceresinde aynı anda çalışan ajanların durumu, adımı, süresi ve değiştirdiği dosyalar görünür; iki ajan aynı dosyaya dokununca çakışma uyarısı çıkar.
- **Dev Container:** devcontainer.json üret ve terminali ayrıcalıksız bir Docker kapsayıcısında aç (yalnız image ve portlar okunur, güvenilen klasör ve onay gerekir).
- **Yeni şablonlar:** React + Vite ve Flask başlangıç projeleri (Dosya → Şablondan yeni proje). Oluştururken hiçbir şey kurulmaz; sunucular yalnız yerel adreste çalışır.

#### Düzeltmeler
- **SSH güvenliği:** geçersiz uzak klasör yolu artık sessizce profil köküne düşmüyor, hata veriyor.

#### Güvenlik
- **Electron 45.8.1 → 45.8.2:** Uygulamanın Chromium ve Node.js sürümü güncellendi (güvenlik ve performans düzeltmeleri).

#### İyileştirmeler
- **Testleri YZ ile onar:** "YZ ile düzelt"e basınca izleme kipi de açılır; ajan dosyaları değiştirdikçe testler kendiliğinden yeniden çalışır.
- **Ortak çalışma daveti:** oda ve sunucu adresini tek satırlık davetle paylaş (belirteç davete girmez); davet yapıştırınca sunucu adı gösterilip onay istenir.
- **Ajan yazma kilidi:** bir ajan bir dosyayı değiştirirken başka bir ajanın o dosyaya yazması reddedilir; ajan bitince kilit kalkar.
- **Yeni şablonlar:** bağımlılıksız Node.js API (yalnız yerel adreste dinler) ve Mermaid örnekli Markdown notları.
- **Kod düzeni:** Gezgin'de yeniden adlandırma ve taşıma App.tsx'ten ayrı modüle alındı (davranış aynı).
- **IPC güvenliği:** doğrulaması görünmeyen her işleyici artık nedenle incelenip kayda alınmak zorunda; 24 işleyici elle gözden geçirildi (açık bulunmadı).
- **Kararlılık:** dosya oluşturma/silme kodu ayrı bir servise taşındı ve davranış testi eklendi; Electron 45.8.2 yaması alındı.

#### Belgeler
- **Dev Container:** komutun gerçek Docker'da çalıştığı doğrulandı (belge notu).

### English
#### New features
- **New project from template:** create a project from web, Node.js, Python, REST (.http) or Python notebook templates via the File menu/command palette; existing folders are never overwritten.
- **Agent board:** the Agents window shows status, step, time and changed files of agents running at once, and warns when two agents touch the same file.
- **Dev Container:** generate devcontainer.json and open the terminal in an unprivileged Docker container (only image and ports are read; trusted folder and confirmation required).
- **New templates:** React + Vite and Flask starter projects (File → New project from template). Nothing is installed on creation; servers run on localhost only.

#### Fixes
- **SSH hardening:** an invalid remote folder path no longer silently falls back to the profile root; it now returns an error.

#### Security
- **Electron 45.8.1 → 45.8.2:** The app's Chromium and Node.js versions are updated (security and performance fixes).

#### Improvements
- **Fix tests with AI:** pressing "Fix with AI" now also turns on watch mode, so tests re-run automatically as the agent changes files.
- **Collaboration invite:** share room and server address as a one-line invite (the token is never included); pasting an invite shows the server name and asks for confirmation.
- **Agent write lock:** while one agent is changing a file, another agent's write to it is refused; the lock is released when the agent finishes.
- **New templates:** a dependency-free Node.js API (listens on localhost only) and Markdown notes with a Mermaid example.
- **Code structure:** Explorer rename and move moved out of App.tsx into their own module (behaviour unchanged).
- **IPC hardening:** every handler without a visible validation marker must now be reviewed and recorded with a reason; 24 handlers were reviewed by hand (no gap found).
- **Stability:** file create/delete logic moved to its own service with behavior tests; Electron 45.8.2 patch applied.

#### Documentation
- **Dev Container:** the command was verified in real Docker (documentation note).

## 1.29.1 - 17.12.2026
<!-- level: patch -->
### Türkçe
#### Güvenlik
- **Electron 45.7.0 → 45.8.1:** Uygulamanın Chromium ve Node.js sürümü güncellendi (güvenlik ve performans düzeltmeleri).

#### İyileştirmeler
- **Bağımlılıklar güncellendi:** lucide-react 1.91.0 → 1.94.0, ws 8.23.2 → 8.23.3.
- **Bağımlılıklar:** vite 8.4.4, lucide-react 1.94.0 ve ws 8.23.3 sürümlerine güncellendi (tip kontrolü, 129 test ve build geçti).

### English
#### Security
- **Electron 45.7.0 → 45.8.1:** The app's Chromium and Node.js versions are updated (security and performance fixes).

#### Improvements
- **Dependencies updated:** lucide-react 1.91.0 → 1.94.0, ws 8.23.2 → 8.23.3.
- **Dependencies:** updated vite 8.4.4, lucide-react 1.94.0 and ws 8.23.3 (type check, 129 tests and build pass).

## 1.29.0 - 17.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Jupyter defteri:** `.ipynb` dosyaları hücre görünümüyle açılır; Python hücreleri bu bilgisayarda (Jupyter kurmadan) çalışır, çıktılar metin ve görsel olarak gösterilir.
- **SQLite görüntüleyici:** `.db`, `.sqlite`, `.sqlite3` dosyaları tablo listesi ve salt okunur sorguyla açılır (veritabanı değiştirilemez, hiçbir yere gönderilmez).

#### İyileştirmeler
- **Daha akıcı yeniden boyutlama:** pencereyi sürükleyerek boyutlandırırken arayüz yaklaşık %85 daha az çizim yapıyor; kenar çubuğu ve paneller aynı görünür.
- **Erişilebilirlik:** defter ve SQLite alanlarına ekran okuyucu etiketleri eklendi; görsel çıktılara açıklama (alt) eklendi.

#### Belgeler
- **Test betikleri:** CDP betiklerinde koda gömülen değerler kaçırılıyor (CodeQL uyarısı giderildi).

### English
#### New features
- **Jupyter notebooks:** `.ipynb` files open in a cell view; Python cells run on this computer (no Jupyter install) and outputs are shown as text and images.
- **SQLite viewer:** `.db`, `.sqlite` and `.sqlite3` files open with a table list and read-only queries (the database cannot be changed and nothing is sent anywhere).

#### Improvements
- **Smoother resizing:** dragging the window edge now triggers about 85% fewer renders; the sidebar and panels look the same.
- **Accessibility:** notebook and SQLite fields now have screen-reader labels, and image outputs have descriptions (alt).

#### Documentation
- **Test scripts:** values embedded in CDP script code are now escaped (CodeQL alert fixed).

## 1.28.0 - 17.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **REST istemcisi:** `.http` ve `.rest` dosyalarında her isteğin üstünde "İsteği gönder" çıkar; değişkenler (`@ad = değer`, `{{ad}}`) desteklenir, yanıt yeni sekmede açılır.
- **Mermaid diyagramları:** Markdown önizlemesinde `mermaid` kod blokları diyagram olarak çizilir (cihazında, ağ isteği olmadan).

#### İyileştirmeler
- **Altyapı:** Dosya ağacı eşitleme App.tsx'ten ayrı bir modüle taşındı; davranış aynı, kod daha bakımı kolay.

### English
#### New features
- **REST client:** `.http` and `.rest` files show a "Send request" line above each request; variables (`@name = value`, `{{name}}`) are supported and the response opens in a new tab.
- **Mermaid diagrams:** `mermaid` code blocks in the Markdown preview are drawn as diagrams (on your device, no network requests).

#### Improvements
- **Internal:** File tree syncing moved out of App.tsx into its own module; behaviour unchanged, easier to maintain.

## 1.27.3 - 16.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Otomasyon:** Semgrep taraması birleşme için zorunlu kontrol oldu; iş akışlarının açtığı PR'larda da tetikleniyor. PR'lara kural tabanlı, anahtarsız ve ücretsiz bir "PR özeti" yorumu eklendi (sabitlenmemiş action, genişleyen izin, yeni bağımlılık, testsiz kod vb.; birleşmeyi engellemez, dışarı veri göndermez).

### English
#### Improvements
- **Automation:** Semgrep is now a required check for merging, also triggered on workflow-opened PRs. Added a rule-based, keyless and free "PR summary" comment (unpinned actions, widened permissions, new dependencies, untested code, etc.; never blocks merging and sends no data out).

## 1.27.2 - 16.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Performans ve güvenlik:** Karşılama sayfası ilgisiz durum değişimlerinde yeniden çizilmiyor (yeniden boyutlamada çizim yaklaşık yarıya indi). Denetime yerel sunucu path-injection kuralı, IPC girdi doğrulama raporu ve kararsız test geçmişi eklendi.

### English
#### Improvements
- **Performance and security:** The welcome page no longer re-renders on unrelated state changes (resize rendering roughly halved). Added a local-server path-injection audit rule, an IPC input-validation report and flaky-test history.

## 1.27.1 - 16.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Performans:** Gizli terminal paneli, palet açma ve yeniden boyutlama gibi ilgisiz durum değişimlerinde artık yeniden çizilmiyor. Renderer çizim sayımı ölçümü (`npm run perf:render`) ve açılış süresi CI tabanı eklendi.

#### Belgeler
- **Denetim ve belgeler:** Denetimdeki yanlış alarmlar gerekçeyle işaretlendi, `ci-cd` notu bölündü, dosya seçici tipi düzeltildi.
- **Otonom sistem:** Bağımlılık açığı otomatik yama akışı, PR'da Semgrep/OSV taraması, birleşmiş dalda sonradan eklenen commit'lerin yeni dala taşınması, açık iş doğrulayıcı, CI açılış ölçümü ve `npm run test:changed` eklendi.

### English
#### Improvements
- **Performance:** The hidden terminal panel no longer re-renders on unrelated state changes such as opening the palette or resizing. Added renderer render-count measurement (`npm run perf:render`) and a CI startup baseline.

#### Documentation
- **Audit and docs:** Audit false positives were marked with reasons, the `ci-cd` note was split, and the file picker typing was fixed.
- **Automation:** Added an automatic dependency-advisory fix flow, Semgrep/OSV scans on PRs, rehoming of commits added after a merged branch, an open-item verifier, CI startup measurement and `npm run test:changed`.

## 1.27.0 - 16.12.2026
<!-- level: minor -->
### Türkçe
#### Düzeltmeler
- **Dış bağlantılar:** Tarayıcıda açılan adresler tek yerde ayrıştırılıp doğrulanıyor (yalnız https, kimlik bilgisi yok); GitHub bağlantıları artık ham metinle değil normalleştirilmiş adresle açılıyor.
- **Güvenlik:** Güncelleme bileşenindeki `semver` bağımlılığının hizmet reddi (ReDoS) açığı yamalı sürüme (7.8.6) sabitlendi.

#### İyileştirmeler
- **Bağımlılıklar güncellendi:** @types/react 19.3.3 → 19.3.4, lib0 0.2.120 → 0.2.121, lucide-react 1.90.0 → 1.91.0, prettier 3.10.2 → 3.10.3.
- **Daha hızlı açılış:** Açılışta indirilen dil metinleri yarıya yakın küçüldü (gzip 194 KB → 102 KB); Agent Window, MCP ve bağlayıcı metinleri yalnız ilgili ekran açılınca yüklenir.
- **Daha akıcı panel boyutlandırma:** Kenar çubuğu, terminal ve yan panel genişliği sürüklenirken tarayıcı depolamasına her karede yazılmıyor; değer bırakınca bir kez kaydediliyor.
- **Menü kodu ayrıldı:** Üst menü tanımı App.tsx'ten ayrı modüle taşındı (davranış aynı, ana dosya 116 satır küçüldü).
- **Oturum ve komut paleti kodu ayrıldı:** Oturum geri yükleme ve komut paleti tanımı App.tsx'ten ayrı modüllere taşındı (davranış aynı, ana dosya 2722 satıra indi); açılış ölçümü açık uygulamayla çakışmadan çalışır.

### English
#### Fixes
- **External links:** Addresses opened in the browser are parsed and validated in one place (https only, no credentials); GitHub links now open with a normalized address instead of the raw text.
- **Security:** The `semver` dependency used by the updater was pinned to the patched release (7.8.6), fixing a ReDoS vulnerability.

#### Improvements
- **Dependencies updated:** @types/react 19.3.3 → 19.3.4, lib0 0.2.120 → 0.2.121, lucide-react 1.90.0 → 1.91.0, prettier 3.10.2 → 3.10.3.
- **Faster startup:** The language text downloaded at startup is almost halved (gzip 194 KB → 102 KB); Agent Window, MCP and connector texts load only when that screen opens.
- **Smoother panel resizing:** Dragging the sidebar, terminal or side panel width no longer writes to browser storage on every frame; the value is saved once when you let go.
- **Menu code split out:** The top menu definition moved out of App.tsx into its own module (same behavior, main file 116 lines smaller).
- **Session and command palette code split out:** Session restore and the command palette definition moved out of App.tsx into their own modules (same behavior, main file down to 2722 lines); startup measurement no longer clashes with a running app.

## 1.26.2 - 14.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **MCP bağlı hesap:** Bir sunucu salt okunur "ben kimim" aracı (get_me, whoami) sunuyorsa, ayrıntı panelinde hangi hesapla bağlı olduğun görünür. Yalnız kullanıcı adı okunur, bellekte kalır, kaydedilmez.

#### Düzeltmeler
- **Otomatik commit:** Obsidian grafiğinde yalnız yakınlaştırma/kuvvet değişince artık boş PR açılmıyor.

#### İyileştirmeler
- **Bağımlılıklar güncellendi:** lucide-react 1.88.0 → 1.90.0, ws 8.23.1 → 8.23.2.

### English
#### New features
- **MCP connected account:** If a server offers a read-only "who am I" tool (get_me, whoami), the detail panel shows which account you are connected with. Only the username is read, kept in memory and never saved.

#### Fixes
- **Auto-commit:** Obsidian graph zoom/force-only changes no longer open empty PRs.

#### Improvements
- **Dependencies updated:** lucide-react 1.88.0 → 1.90.0, ws 8.23.1 → 8.23.2.

## 1.26.1 - 13.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **MCP:** Yıkıcılığını bildirmeyen araçlara oturum izni önerilmez, sohbet silinince izinler temizlenir; tarayıcıyla giriş hataları (zaman aşımı, tarayıcı açılamadı, istemci kaydı yok) anlaşılır mesaj gösterir.

#### Belgeler
- **Belge akışı:** Açık işler, kararlar ve sürümler ilgili aksiyon notuna bağlanıyor; sürüm ve test haritaları ile haftalık dış bağlantı denetimi eklendi.
- **Belge bakımı:** Haftalık kasa bekçisi (bayat belge, boyut bütçesi, karar yaşlanması, gizli bilgi şüphesi) ve dış istek envanteri denetimi eklendi; yeni dış adres envantere yazılmadan CI geçmez.

### English
#### Fixes
- **MCP:** Session approval is no longer offered for tools that do not declare whether they are destructive, approvals are cleared when a chat is deleted, and browser sign-in errors (timeout, browser failed to open, no client registration) show clear messages.

#### Documentation
- **Docs workflow:** Open items, decisions and releases are now linked to the relevant action note; release and test maps and a weekly external link check were added.
- **Docs maintenance:** Added a weekly vault watcher (stale docs, size budget, decision aging, secret suspicion) and an external-request inventory check; a new external host cannot pass CI until it is listed.

## 1.26.0 - 13.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Sohbette / ve @ seçici:** Giriş kutusuna / yazınca komutlar, @ yazınca çalışma klasörü dosyaları ve bağlı MCP araçları listelenir; ↑↓ ile gez, Enter/Tab ile ekle, Esc ile kapat. @ ile anılan dosya/araç modele ipucu olarak gider (dosya içeriği gönderilmez).
- **MCP araçları ve eklentileri sohbette:** `/` yazınca komutların altında bağlı MCP sunucularının tüm araçları sunucu logosu ve adıyla gruplu listelenir (`/github/` o sunucuya daraltır). `@` eklentileri (MCP sunucuları) ve dosyaları listeler; `@github` seçince ajan o sunucunun araçlarını kullanır. **MCP kenar çubuğu ayrıntılı:** her sunucu logosuyla; açınca sorunun nedeni ve tek tıkla çözümü (komut bulunamadı, belirteç reddedildi, özel ağ engeli, zaman aşımı…), sunucu sürümü, bağlantı türü, maskelenmiş komut/adres, araç/kaynak/istem sayıları, günlük ve bağlantı testi.

#### Düzeltmeler
- **MCP sunucusu durdurma:** Bağlanırken durdurulan sunucu artık hata göstermiyor; çöken bir sunucu durdurulduktan sonra kendi kendine yeniden başlamıyor.
- **Açılış denetimi:** Ölçüm turu artık ilk kare çizilmeden kapanmıyor; yavaş sanal ekranlarda (Linux CI) yanlış 'eksik aşama' hatası giderildi.

#### Güvenlik
- **Klasör güveni varsayılanı güvenli:** Bir klasör ilk açılınca sorar ve varsayılan seçim artık "Kısıtlı modda aç (Güvenli)" (Enter güven vermez). Pencere kısıtlı modda nelerin açık, nelerin kapalı olduğunu gösterir; seçim hatırlanır. Açık klasör Ayarlar → Güven ve rıza'dan güvenilir yapılabilir ya da kısıtlı moda alınabilir.

#### İyileştirmeler
- **İç yapı ve güvenilirlik:** Ana süreç ve yapay zekâ motoru daha küçük modüllere bölündü (davranış aynı). Her PR'da paketli uygulama gerçekten açılıp kapatılarak açılış hataları sürümden önce yakalanıyor; testler paralel çalışıyor.

#### Belgeler
- **Wiki'de dil geçişi:** Her wiki sayfasının sonunda Türkçe ↔ İngilizce karşılık sayfaya bağlantı var.
- **Belgeler Obsidian'da daha düzenli:** Büyük notlar konu notlarına bölündü, karar günlüğü aylık arşivleniyor; kasa tuvali, hazır tablolar, şablonlar ve gelen kutusu eklendi.
- **Kasa sağlığı raporu:** Denetim raporu büyüyen ve uzun süredir güncellenmeyen notları listeliyor; bozuk not bağlantıları artık hata veriyor.
- **Belgeler:** Büyük aksiyon notları konu notlarına bölündü; denetim raporu kodu notun önüne geçen aksiyonları gösteriyor; karar arşivleri konuya göre etiketli.
- **Belge akışı:** Birleştirmede kasa dosyaları kendiliğinden çözülüyor; devir/karar notu için taslak komutu (npm run taslak) ve haritada açık işler listesi eklendi.
- **Kalite:** Eklentiler, wiki, denetim ve kaynak denetimi için testler eklendi; macOS/Linux paket açılış denetimi CI'a bilgilendirici adım olarak eklendi.
- **Geliştirici deneyimi:** Testler en yavaştan başlıyor (koşu kısalır); paket açılış denetimi macOS ve Linux'ta da zorunlu; terminal ve güvenlik notları bölündü.
- **Belge akışı:** Oturum başında açık işler bağlama ekleniyor, üretilen dosyaya elle yazma uyarılıyor, belge düzenlemesinde kırık bağlantı bildiriliyor; kod→aksiyon haritası ve Test kapsamı / Bakım tabloları eklendi. Açık işler listesi eski notları artık kaybetmiyor.

### English
#### New features
- **/ and @ picker in chat:** Typing / lists commands, typing @ lists workspace files and connected MCP tools; use ↑↓, Enter/Tab, Esc. Mentioned files/tools are passed to the model as a hint (file contents are not sent).
- **MCP tools and plugins in chat:** typing `/` lists, below the commands, every tool of your connected MCP servers grouped under each server's logo and name (`/github/` narrows to that server). `@` lists plugins (MCP servers) and files; pick `@github` and the agent uses that server's tools. **Detailed MCP sidebar:** each server shows its logo; expanding it explains what went wrong with a one-click fix (command not found, token rejected, private network blocked, timeout…), plus server version, connection type, masked command/address, tool/resource/prompt counts, log and connection test.

#### Fixes
- **Stopping MCP servers:** A server stopped while connecting no longer shows an error, and a crashed server no longer restarts itself after you stop it.
- **Boot check:** The measurement run no longer quits before the first frame is painted; fixes a false 'missing stage' failure on slow virtual displays (Linux CI).

#### Security
- **Safe default for folder trust:** The first time a folder opens the app asks, and the default is now "Open in restricted mode (Safe)" (Enter no longer grants trust). The dialog shows what is available and what is off in restricted mode; the choice is remembered. The open folder can be trusted or switched to restricted mode from Settings → Trust and consent.

#### Improvements
- **Internals and reliability:** The main process and AI engine were split into smaller modules (same behaviour). Every PR now actually launches and closes the packaged app so startup errors are caught before release; tests run in parallel.

#### Documentation
- **Language switch in the wiki:** Every wiki page now ends with a link to its Turkish ↔ English counterpart.
- **Tidier docs in Obsidian:** Large notes are split into topic notes and the decision log is archived monthly; a vault canvas, ready-made tables, templates and an inbox were added.
- **Vault health report:** The audit report lists growing and long-untouched notes; broken note references are now errors.
- **Docs:** Large action notes were split into topic notes; the audit report lists actions whose code outran the note; decision archives are tagged by topic.
- **Docs workflow:** Vault files are resolved automatically when merging; a draft command (npm run taslak) for handover/decision notes and an open-items list on the map were added.
- **Quality:** Added tests for extensions, wiki, audit and source control; a macOS/Linux packaged-app boot check was added to CI as an informational step.
- **Developer experience:** Tests start slowest-first (shorter runs); the packaged-app boot check is now required on macOS and Linux too; terminal and security notes were split.
- **Docs workflow:** Open items are added to context at session start, hand-editing generated files is warned about, broken links are reported on doc edits; a code-to-action map and Test coverage / Maintenance tables were added. The open-items list no longer drops older notes.

## 1.25.1 - 11.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Sohbette / ve @ seçici:** Giriş kutusuna / yazınca komutlar, @ yazınca çalışma klasörü dosyaları ve bağlı MCP araçları listelenir; ↑↓ ile gez, Enter/Tab ile ekle, Esc ile kapat. @ ile anılan dosya/araç modele ipucu olarak gider (dosya içeriği gönderilmez).

#### Düzeltmeler
- **MCP oturumu kalıcı:** Ağ kesintisi veya geçici sunucu hatası artık MCP oturumunu silmiyor; yalnız sunucu yenileme anahtarını açıkça reddederse yeniden giriş istenir. Oturum süresini sunucu belirler.
- **MCP oturumu ertesi gün silinmiyor:** Şifreli oturum dosyası geçici olarak okunamazsa artık boş kayıtla ezilmiyor; bozuksa yedeği alınıyor.

### English
#### New features
- **/ and @ picker in chat:** Typing / lists commands, typing @ lists workspace files and connected MCP tools; use ↑↓, Enter/Tab, Esc. Mentioned files/tools are passed to the model as a hint (file contents are not sent).

#### Fixes
- **Persistent MCP session:** A network drop or transient server error no longer deletes the MCP session; re-login is only required when the server explicitly rejects the refresh token. Session lifetime is set by the server.
- **MCP session survives restarts:** A temporarily unreadable encrypted session file is no longer overwritten with an empty one; a corrupt file is backed up.

## 1.25.0 - 10.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Özelleştirmeler > MCP sunucuları: ayrıntı ekranı:** Bir sunucuya basınca sağda üstte logo, ad, durum ve sunucunun bildirdiği ad/sürümle ayrıntı açılır; altında Genel bakış, Araçlar, Kaynaklar, İstemler, Güvenlik ve Günlük sekmeleri vardır. Dar pencerede liste ve ayrıntı sırayla görünür, geri okuyla dönülür. "MCP sunucularını yönet" düğmesi ayrıntı başlığında da var.
- **MCP sunucu ayrıntı paneli:** Ayarlar → MCP'de sunucu satırındaki oku açınca sekmeli, animasyonlu bir panel kayarak açılır: Genel (durum, bağlantı türü, tanımlandığı yer, sürüm, protokol, sunucu talimatı, sayaç kartları), Araçlar (arama, salt okunur / onay ister / geri alınamaz rozeti ve her aracın ne yaptığının açıklaması), Kaynaklar, İstemler (argüman açıklamalarıyla), Güvenlik (güven, kimlik doğrulama, model yanıtı, sunucu soruları, yerel ağ anahtarları ve verinin nereye gittiği) ve Günlük. Her satırın altında ne anlama geldiği yazar. 8 dilde.
- **Ajan araç çağrısında "bu oturumda bu araca izin ver":** Ajanın MCP araç onayı kartında yeni düğme var. İzin yalnız o sohbet oturumu, o sunucu ve o araç için geçerli; bellekte tutulur (diske yazılmaz), uygulama yenilenince ya da kapanınca sıfırlanır ve sunucunun diğer araçlarına geçmez. Yıkıcı (destructive) işaretli araçlarda düğme çıkmaz. Otomatik onaylanan çağrıda "Oturum izniyle otomatik onaylandı · İzni kaldır" yazar. 8 dilde.
- **Bağlanmayı iptal et ve aşamaları gör:** Bağlayıcı kartında "Bağlanıyor…" yerine "Anahtar bekleniyor / Sunucuya bağlanılıyor / Araçlar alınıyor" yazar ve yanında İptal düğmesi çıkar; iptal bekleyen anahtar sorusunu da kapatır, 5 dakika beklemezsin.
- **Kaldırmayı geri al:** Sunucu kaldırınca (tek, toplu ya da bağlantıyı kesme) 8 saniyelik "Geri al" bildirimi çıkar; geri alınca kayıt yapılandırmaya döner ve başlatılır. Çıkış yapılan hesaplara yeniden girmen gerekebilir (not olarak yazılır). Sonradan yaptığın değişikliklerin üstüne yazılmaz.
- **Bağlantıyı test et:** Bağlı bir bağlayıcının ayrıntı sayfasında tek tuşla yanıt süresi ve araç sayısı ölçülür; 2 saniyeden yavaşsa uyarır. Sunucunun bildirdiği ad/sürüm de görünür. Hiçbir veri değiştirilmez.
- **Belirteç (token) rehberi:** GitHub gibi anahtar isteyen bağlayıcılarda hangi anahtarın istendiği, nereden ve nasıl alınacağı adım adım, önerilen izinlerle ve "bu değil" uyarısıyla (client secret, SSH anahtarı vb. karışmasın) gösterilir. GitHub için ayrıntılı 5 adım (ince ayarlı `github_pat_…` ya da klasik `ghp_…`), Supabase, Notion, Linear, Sentry, Vercel, Figma, Cloudflare ve Asana için ürüne özel sayfa ve yol; bilinmeyen sunucuda genel adımlar. "Sayfayı aç" düğmesi yalnız sabit izin listesindeki adresleri tarayıcıda açar. Rehber hem anahtar penceresinde hem Bağlayıcılar penceresindeki ayrıntı sayfasında var, 8 dilde.
- **MCP listesinden sunucu kaldırma:** Sol MCP listesinde her kendi eklediğin sunucunun yanında çöp kutusu düğmesi var (ilk tık "Kaldırmak için tekrar bas" der, ikinci tık siler). Listenin altındaki "Bağlı olmayanları kaldır" hata veren, girişi bekleyen ve duran sunucuları tek seferde, onay sorarak siler. Ayarlar > MCP'de her sunucu kartında "Listeden kaldır" ve bölüm başında aynı toplu düğme de var. Sunucu durdurulur, oturumu kapatılır ve `mcp.json`'dan çıkarılır; çalışma alanı sunucularına dokunulmaz.
- **Ortak düzenlemede imleç etiketleri:** Diğer katılımcıların imleci ve seçimi renkli, GitHub kullanıcı adı etiketiyle görünür. Yalnız kullanıcı adı paylaşılır (avatar ve e-posta yok), oturum boyunca bellekte kalır. Ayarlar > Ortak düzenleme > "Adımı ortak düzenlemede göster" kapatılırsa "Misafir" görünürsün. Ad kullanıcının kendi beyanıdır, doğrulanmış kimlik sayılmaz.
- **Ortak düzenleme GitHub girişi ister:** GitHub hesabına giriş yapmadan ortak düzenleme bağlanmaz ve "Bağlı" yazmaz; editör çubuğunda "GitHub girişi gerekli" çıkar, tıklayınca giriş başlar (kod panoya kopyalanır). Senkron sunucusu `NOVA_SYNC_GITHUB_AUTH=1` ile GitHub kimliğini doğrular (isteğe bağlı `NOVA_SYNC_GITHUB_USERS` izin listesi). Veri: GitHub erişim token'ı yalnız senin ayarladığın wss:// sunucuya gider; sunucu token'ı yalnız GitHub'a doğrulatır, saklamaz.
- **Bağlayıcılar ve Eklentiler penceresi:** Agent Window'dan bağımsız, arka planı bulanık ayrı bir pencere: solda kategoriler, sağda aramalı animasyonlu kartlar. Bağlayıcılar resmi logo ve 8 dilde ayrıntılı açıklamayla gelir, bağlanınca ajanın araçları listelenir. Eklentiler eski yerel sistemin yerine geçti: GitHub'daki Claude uyumlu pazaryerlerinden (varsayılan `anthropics/claude-plugins-official`, kendi `sahip/depo` pazaryerini de ekleyebilirsin) gerçek zamanlı okunur; eklentinin uzak MCP sunucuları tek tıkla eklenir. Eski yerel "Eklentiler" sayfası ve klasör içe aktarma kaldırıldı. Pencere ve yan gezinme için özgün çizilmiş yeni simge. Oturum açılmadıkça "Bağlandı" denmez, "Giriş yap" görünür. Logolar artık resmi renkleriyle görünür; eklentilerde deponun GitHub sahibinin gerçek avatarı gösterilir.
- **SSH port tüneli:** Konum menüsündeki "Tünel" artık çalışıyor (eskiden "Yakında"). Bağlı SSH sunucundaki bir portu bu bilgisayarda yalnız 127.0.0.1 üzerinden aç, açık tünelleri gör, adresi kopyala, kapat. En çok 8 tünel; trafik kaydedilmez.

#### Düzeltmeler
- **Supabase girişi belirteçle:** Tarayıcıdaki OAuth izni "Giriş tamamlanamadı" ile bitiyordu (hesapta organizasyon yoksa Supabase izin ekranı açılmıyor). Supabase artık kişisel erişim belirteciyle (sbp_…) bağlanıyor; adım adım rehber ve "Sayfayı aç" düğmesi çıkar. Mevcut Supabase kaydın varsa önce Kaldır, sonra yeniden Bağla.
- **Yanlış belirteç bir daha denenebilir:** Belirteç 401/403 ile reddedilince eski değer bellekte kalıp her denemede tekrar gönderiliyordu ve yanlışlıkla OAuth girişi öneriliyordu. Artık değer silinir, "belirteç reddedildi: yeni belirteç gir" çıkar, yeniden denerken yenisi sorulur.
- **GitHub bağlayıcısı "Bağlanıyor…"da takılmaz:** Belirteç (PAT) isteyen pencere Agent Window'da hiç açılmıyordu ve Bağlayıcılar penceresinin arkasında kalıyordu; cevap gelmediği için bağlantı 5 dakika bekliyordu. Soru penceresi artık Agent Window'da da var ve en üstte açılır.
- **Ortak düzenleme sunucu adresi daha sıkı doğrulanır:** `kullanici:parola@sunucu` biçimli adresler artık reddedilir; oturum kanıtı yalnız `wss://` ya da yerel `ws://` adreslerine ve yalnız GitHub modundaki sunucuya istenir.
- **Giriş hatası artık görünür:** Sol MCP listesinde ya da Bağlayıcılar penceresinde "Giriş yap" başarısız olursa (tarayıcı kapatıldı, izin verilmedi) satırda açıklayıcı hata çıkar, tekrar deneyebilirsin.
- **"Başlarken" adımı girişsiz sunucuyu saymaz:** "MCP sunucusu bağla" adımı yalnız gerçekten bağlı (girişi yapılmış) bir sunucu varken tamamlanır. Sol listede sunucu adı katalogdaki gibi görünür (Supabase).
- **Girişsiz MCP "bağlı" görünmez:** Sol listedeki MCP satırları ve etiketler artık yalnızca gerçekten bağlıysa (OAuth girişi yapılmış ya da belirteçle) yeşil gösterir; girişsiz Supabase gibi sunucular sarı "giriş bekliyor" olur ve Bağlayıcılar penceresiyle aynı sonucu verir. Katalogdaki bağlayıcıların satırlarında resmi logo da görünür.
- **github.dev artık seçili depoyla açılır:** Agent Window'da bir GitHub deposu seçiliyken "GitHub" ortamı pasif ("bağlı depo yok") kalıyordu; seçili depo artık kullanılır (editörün Uzak menüsünde de).
- **Depo klasör gibi kalır:** Açtığın GitHub deposu, kenar çubuğunda başka eylem ya da sekmeye tıklayınca artık kaybolmaz; Dosyalar sekmesinde durur ve tıpkı normal klasör gibi hatırlanır.
- **Dosya görünümü genişlerken sıçramaz:** Panel açılıp kapanırken ara genişlikler "taban" sanılıp bir sonraki geçişi bozuyordu, iç içerik de anında son genişliğe atlıyordu. Ölçüm artık animasyon bitince yapılır, içerik dış kartı kare kare izler; geçiş akıcıdır.
- **Sağ panel kapanınca dosya görünümü gerçekten genişler:** Genişlik üst sınırı yanlış ölçülüyordu (tüm satır "başka sütun" sayılıp sınır asgariye düşüyordu), bu yüzden hem sürükleme hem panel kapanınca genişleme kısıtlanıyordu. Artık sınır kardeş sütunlara göre doğru hesaplanır.

#### İyileştirmeler
- **Anahtar reddedilince açıklayıcı mesaj:** "Süresi dolmuş, silinmiş ya da izni yetmiyor olabilir" diye 8 dilde söylenir.
- **Onay penceresi yenilendi:** Sunucunun logosu ve adı, bulanık arka plan, dar ekranda alt alta düğmeler. Varsayılan odak "Reddet"te; "bu oturumda hep izin ver" bilerek eklenmedi.
- **Veri notu ve Supabase uyarısı:** Her bağlayıcının ayrıntı sayfasında verinin o servise gittiği (yurt dışı olabilir) 8 dilde yazar. Supabase kartında self-hosted sunucunun bu bağlayıcıyla bağlanmadığı, "Özel bağlayıcı ekle" ile kendi adresin yazılacağı belirtilir.
- **Yeni yetkilendirme/anahtar penceresi:** Bulanık arka plan, bağlayıcının logosu ve adı, animasyonlu adımlar, anahtarı göster/gizle, beklenen önek uyarısı (yanlış türü yapıştırırsan haber verir), gizlilik notu ve 5 dakikalık zaman aşımı bilgisi. Dar pencerede düğmeler alt alta iner, uzun metin taşmaz.
- **Kaldırma ve onay düğmeleri duyarlı:** Sol listede, Ayarlar > MCP'de ve Bağlayıcılar penceresinde "emin misin" artık satırın altında kendi kutusunda açılır (Kaldır / Vazgeç), dar genişlikte sıkışmaz ya da taşmaz. Eski tarayıcı onay penceresi kalktı. Bağlantıyı kesmek de artık onay ister.
- **Daha hızlı bağlanma:** Sunucunun araç listesi ile kaynak/istem listesi artık art arda değil paralel çekilir; bağlanma bu kadar kısalır.
- **Ortak düzenleme GitHub token'ını artık WebSocket'e koymaz:** Ana süreç token'ı sunucuya yalnız bir kez gönderir, sunucu 12 saatlik imzalı oturum verir; renderer ve WebSocket yalnız bu oturumu görür. Sunucu GitHub modunda değilse token hiç gönderilmez. Sunucu ayrıca imleçteki adı doğrular: başkasının adıyla görünemezsin, adını gizleyebilirsin.
- **Ortak düzenleme durumları:** "Erişim yok", "Çevrimdışı" ve "Bağlantı hatası" ayrı gösterilir; hata ve çevrimdışıyken çipe tıklayıp yeniden denersin, ağ gelince kendiliğinden dener.
- **Atlassian ve Asana bağlayıcıları:** Jira/Confluence (`mcp.atlassian.com/v1/mcp`) ve Asana (`mcp.asana.com/v2/mcp`) kataloğa eklendi, resmi logolarıyla ve 8 dilde açıklamayla. Adresler yanıt veriyor (OAuth ister); giriş akışı gerçek hesapla denenmedi.
- **Sunucu kurulum paketinde GitHub girişi varsayılan:** `server/deploy` artık `NOVA_SYNC_GITHUB_AUTH=1` ile gelir; isteğe bağlı `NOVA_SYNC_GITHUB_USERS` ile yalnız belirli GitHub kullanıcılarına izin verilir. Mevcut kurulumlar güncellenince GitHub girişi zorunlu olur; kapatmak için `NOVA_SYNC_GITHUB_AUTH=0`.
- **Sol MCP listesinde "Giriş yap":** Girişi bekleyen OAuth'lu MCP satırında artık doğrudan "Giriş yap" düğmesi var; tarayıcıda hesabınla oturum açınca satır bağlı olur.
- **"Agent Window" artık 8 dilde:** Pencere adı seçtiğin dile çevrilir (Ajan Penceresi, Agent-Fenster, Окно агента, نافذة الوكيل, Ventana del agente, Fenêtre d'agent, Agent Pəncərəsi); başlık düğmesi, pencere başlığı, komut paleti ve ayarlar dahil.

### English
#### New features
- **Customizations > MCP servers: detail view:** clicking a server opens a detail pane with logo, name, status and the name/version the server reports, plus Overview, Tools, Resources, Prompts, Security and Log tabs. On narrow windows the list and detail show one at a time with a back arrow. "Manage MCP servers" is also in the detail header.
- **MCP server detail panel:** In Settings → MCP, the arrow on a server row now slides open an animated tabbed panel: Overview (status, connection type, where it is defined, version, protocol, server instructions, count cards), Tools (search, read-only / asks first / destructive badges and an explanation of what each tool does), Resources, Prompts (with argument descriptions), Security (trust, authentication, model replies, server questions, local network switches and where data goes) and Log. Every row explains what it means. In 8 languages.
- **"Allow this tool for this session" on agent tool calls:** the agent's MCP tool approval card has a new button. The permission applies only to that chat session, that server and that tool; it is kept in memory (never written to disk), reset when the app reloads or closes, and does not extend to the server's other tools. The button is not shown for tools marked destructive. An automatically approved call reads "Approved automatically by the session permission · Revoke permission". In 8 languages.
- **Cancel connecting and see the stages:** the connector card now says "Waiting for key / Connecting to server / Loading tools" instead of just "Connecting…" and shows a Cancel button; cancelling also closes the pending key prompt so you do not wait 5 minutes.
- **Undo removal:** removing a server (single, bulk or disconnect) shows an 8-second "Undo" notice; undoing restores the entry to the configuration and starts it. You may need to sign in again to accounts that were signed out (stated in the notice). Changes you made afterwards are not overwritten.
- **Test connection:** on a connected connector's detail page one click measures response time and tool count and warns if it takes over 2 seconds. The name/version the server reports is shown too. No data is changed.
- **Token guide:** for connectors that ask for a key (like GitHub), the app now shows which key is requested and where and how to get it, step by step, with recommended permissions and a "not this" warning (so a client secret, SSH key and the like don't get mixed up). GitHub has a detailed 5-step guide (fine-grained `github_pat_…` or classic `ghp_…`); Supabase, Notion, Linear, Sentry, Vercel, Figma, Cloudflare and Asana get the product's own page and path; unknown servers get generic steps. The "Open page" button opens only addresses from a fixed allowlist in the browser. The guide is in both the key dialog and the Connectors window's detail page, in 8 languages.
- **Remove servers from the MCP list:** every server you added in the left MCP list now has a trash button (the first click says "Click again to remove", the second deletes). "Remove unconnected" under the list deletes failing, sign-in-pending and stopped servers in one go, after a confirmation. Settings > MCP has a "Remove from list" button on each server card and the same bulk button at the top of the section. The server is stopped, signed out and removed from `mcp.json`; workspace servers are left alone.
- **Cursor labels in collaborative editing:** Other participants' cursors and selections show in color with a GitHub username label. Only the username is shared (no avatar or email) and it stays in memory for the session. Turn off Settings > Collaboration > "Show my name in collaboration" to appear as "Guest". The name is self-declared, not a verified identity.
- **Collaborative editing requires GitHub sign-in:** Without a GitHub sign-in, collaboration does not connect and never says "Connected"; the editor bar shows "GitHub sign-in required" and clicking it starts sign-in (the code is copied). The sync server verifies the GitHub identity with `NOVA_SYNC_GITHUB_AUTH=1` (optional `NOVA_SYNC_GITHUB_USERS` allowlist). Data: the GitHub access token goes only to the wss:// server you configured; the server only has GitHub verify it and never stores it.
- **Connectors & Plugins window:** A separate window independent of the Agent Window, with a blurred backdrop: categories on the left, searchable animated cards on the right. Connectors come with official logos and detailed 8-language descriptions, and list the agent's tools once connected. Plugins replace the old local system: they are read live from Claude-compatible marketplaces on GitHub (default `anthropics/claude-plugins-official`, and you can add your own `owner/repo` marketplace); a plugin's remote MCP servers are added in one click. The old local "Plugins" page and folder import were removed. New original icon for the window and side nav. "Connected" is no longer shown until you are signed in; a "Sign in" button appears instead. Logos now show in their official colors; plugins show the real avatar of the repo's GitHub owner.
- **SSH port tunnel:** The "Tunnel" row in the location menu now works (it used to say "Soon"). Open a port of a connected SSH server on this computer, on 127.0.0.1 only; see open tunnels, copy the address, close them. Up to 8 tunnels; traffic is not stored.

#### Fixes
- **Supabase sign-in with a token:** the browser OAuth consent ended in "Sign-in did not finish" (Supabase does not open the consent screen when the account has no organization). Supabase now connects with a personal access token (sbp_…), with the step-by-step guide and "Open page" button. If you already have a Supabase entry, Remove it first, then Connect again.
- **A wrong token can be retried:** when a token was rejected with 401/403 the old value stayed in memory and was resent on every attempt, and OAuth sign-in was offered by mistake. The value is now cleared, "token rejected: enter a new token" is shown, and a retry asks for a new one.
- **GitHub connector no longer hangs on "Connecting…":** the token (PAT) prompt never opened in the Agent Window and stayed behind the Connectors window, so the connection waited 5 minutes for an answer. The prompt now exists in the Agent Window too and opens on top.
- **Collaboration server address is validated more strictly:** addresses of the form `user:password@server` are now rejected; the session proof is requested only for `wss://` or local `ws://` addresses and only from a server in GitHub mode.
- **Sign-in failures are now visible:** If "Sign in" fails in the side MCP list or the Connectors window (browser closed, access not granted) the row shows a clear error and you can try again.
- **"Getting started" ignores signed-out servers:** The "Connect an MCP server" step completes only when a server is truly connected (signed in). The side list shows the catalog name (Supabase).
- **Signed-out MCP no longer shows as connected:** MCP rows and counters in the side list are green only when truly connected (OAuth signed in or token), so a signed-out server such as Supabase shows amber "waiting for sign-in", matching the Connectors window. Catalog connectors also show their official logo in those rows.
- **github.dev now opens with the selected repo:** With a GitHub repo selected in the Agent Window, the "GitHub" environment stayed disabled ("no connected repo"); the selected repo is now used (also in the editor's Remote menu).
- **Repo stays like a folder:** A GitHub repo you open no longer disappears when you click other sidebar actions or tabs; it shows in the Files tab and is remembered, just like a regular folder.
- **File view no longer jumps while widening:** Intermediate widths during panel open/close were taken as the base and broke the next transition, and the inner content jumped to the final width. Measuring now waits for the animation to finish and the content follows the card frame by frame.
- **The file view now really widens when the right panel closes:** The width cap was mis-measured (the whole row counted as "another column" so the cap collapsed to the minimum), limiting both dragging and growth on panel close. The cap is now computed from sibling columns correctly.

#### Improvements
- **Clear message when a key is rejected:** it says in 8 languages that it may have expired, been deleted or lack permission.
- **Approval dialog redesigned:** the server's logo and name, blurred backdrop, stacked buttons on narrow screens. Default focus stays on "Deny"; "always allow this session" was deliberately not added.
- **Data note and Supabase warning:** every connector's detail page states, in 8 languages, that data goes to that service (possibly abroad). The Supabase card says a self-hosted server does not connect through this connector and to use "Add custom connector" with your own address.
- **New sign-in/key dialog:** blurred backdrop, the connector's logo and name, animated steps, show/hide for the key, an expected-prefix warning (tells you if you paste the wrong type), a privacy note and the 5-minute timeout info. On narrow windows buttons stack and long text no longer overflows.
- **Responsive remove and confirm buttons:** in the left list, Settings > MCP and the Connectors window, "are you sure" now opens in its own box under the row (Remove / Cancel) and no longer gets squeezed or overflows on narrow widths. The old browser confirm dialog is gone. Disconnecting now asks for confirmation too.
- **Faster connecting:** the server's tool list and its resource/prompt lists are now fetched in parallel instead of one after the other, which shortens connecting by that much.
- **Collaboration no longer puts the GitHub token on the WebSocket:** The main process sends the token to the server once, the server returns a 12-hour signed session, and only that session reaches the renderer and the WebSocket. If the server is not in GitHub mode the token is never sent. The server also verifies the cursor name: you cannot appear under someone else's name, but you can hide yours.
- **Collaboration states:** "No access", "Offline" and "Connection error" are shown separately; click the chip to retry on error or offline, and it retries by itself when the network returns.
- **Atlassian and Asana connectors:** Jira/Confluence (`mcp.atlassian.com/v1/mcp`) and Asana (`mcp.asana.com/v2/mcp`) were added to the catalog with official logos and descriptions in 8 languages. The endpoints respond (they require OAuth); sign-in was not tried with a real account.
- **GitHub sign-in is the default in the server deploy kit:** `server/deploy` now ships with `NOVA_SYNC_GITHUB_AUTH=1`; the optional `NOVA_SYNC_GITHUB_USERS` allows only specific GitHub users. Existing installs require GitHub sign-in after updating; set `NOVA_SYNC_GITHUB_AUTH=0` to turn it off.
- **"Sign in" in the side MCP list:** An OAuth MCP row that is waiting for sign-in now has a direct "Sign in" button; after you sign in with your account in the browser the row turns connected.
- **"Agent Window" in 8 languages:** The window name is now translated to your language (Ajan Penceresi, Agent-Fenster, Окно агента, نافذة الوكيل, Ventana del agente, Fenêtre d'agent, Agent Pəncərəsi), including the title button, window title, command palette and settings.

## 1.24.0 - 10.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Ortak düzenlemede imleç etiketleri:** Diğer katılımcıların imleci ve seçimi renkli, GitHub kullanıcı adı etiketiyle görünür. Yalnız kullanıcı adı paylaşılır (avatar ve e-posta yok), oturum boyunca bellekte kalır. Ayarlar > Ortak düzenleme > "Adımı ortak düzenlemede göster" kapatılırsa "Misafir" görünürsün. Ad kullanıcının kendi beyanıdır, doğrulanmış kimlik sayılmaz.
- **Ortak düzenleme GitHub girişi ister:** GitHub hesabına giriş yapmadan ortak düzenleme bağlanmaz ve "Bağlı" yazmaz; editör çubuğunda "GitHub girişi gerekli" çıkar, tıklayınca giriş başlar (kod panoya kopyalanır). Senkron sunucusu `NOVA_SYNC_GITHUB_AUTH=1` ile GitHub kimliğini doğrular (isteğe bağlı `NOVA_SYNC_GITHUB_USERS` izin listesi). Veri: GitHub erişim token'ı yalnız senin ayarladığın wss:// sunucuya gider; sunucu token'ı yalnız GitHub'a doğrulatır, saklamaz.
- **Bağlayıcılar ve Eklentiler penceresi:** Agent Window'dan bağımsız, arka planı bulanık ayrı bir pencere: solda kategoriler, sağda aramalı animasyonlu kartlar. Bağlayıcılar resmi logo ve 8 dilde ayrıntılı açıklamayla gelir, bağlanınca ajanın araçları listelenir. Eklentiler eski yerel sistemin yerine geçti: GitHub'daki Claude uyumlu pazaryerlerinden (varsayılan `anthropics/claude-plugins-official`, kendi `sahip/depo` pazaryerini de ekleyebilirsin) gerçek zamanlı okunur; eklentinin uzak MCP sunucuları tek tıkla eklenir. Eski yerel "Eklentiler" sayfası ve klasör içe aktarma kaldırıldı. Pencere ve yan gezinme için özgün çizilmiş yeni simge. Oturum açılmadıkça "Bağlandı" denmez, "Giriş yap" görünür. Logolar artık resmi renkleriyle görünür; eklentilerde deponun GitHub sahibinin gerçek avatarı gösterilir.
- **SSH port tüneli:** Konum menüsündeki "Tünel" artık çalışıyor (eskiden "Yakında"). Bağlı SSH sunucundaki bir portu bu bilgisayarda yalnız 127.0.0.1 üzerinden aç, açık tünelleri gör, adresi kopyala, kapat. En çok 8 tünel; trafik kaydedilmez.

#### Düzeltmeler
- **Ortak düzenleme sunucu adresi daha sıkı doğrulanır:** `kullanici:parola@sunucu` biçimli adresler artık reddedilir; oturum kanıtı yalnız `wss://` ya da yerel `ws://` adreslerine ve yalnız GitHub modundaki sunucuya istenir.
- **Giriş hatası artık görünür:** Sol MCP listesinde ya da Bağlayıcılar penceresinde "Giriş yap" başarısız olursa (tarayıcı kapatıldı, izin verilmedi) satırda açıklayıcı hata çıkar, tekrar deneyebilirsin.
- **"Başlarken" adımı girişsiz sunucuyu saymaz:** "MCP sunucusu bağla" adımı yalnız gerçekten bağlı (girişi yapılmış) bir sunucu varken tamamlanır. Sol listede sunucu adı katalogdaki gibi görünür (Supabase).
- **Girişsiz MCP "bağlı" görünmez:** Sol listedeki MCP satırları ve etiketler artık yalnızca gerçekten bağlıysa (OAuth girişi yapılmış ya da belirteçle) yeşil gösterir; girişsiz Supabase gibi sunucular sarı "giriş bekliyor" olur ve Bağlayıcılar penceresiyle aynı sonucu verir. Katalogdaki bağlayıcıların satırlarında resmi logo da görünür.
- **github.dev artık seçili depoyla açılır:** Agent Window'da bir GitHub deposu seçiliyken "GitHub" ortamı pasif ("bağlı depo yok") kalıyordu; seçili depo artık kullanılır (editörün Uzak menüsünde de).
- **Depo klasör gibi kalır:** Açtığın GitHub deposu, kenar çubuğunda başka eylem ya da sekmeye tıklayınca artık kaybolmaz; Dosyalar sekmesinde durur ve tıpkı normal klasör gibi hatırlanır.
- **Dosya görünümü genişlerken sıçramaz:** Panel açılıp kapanırken ara genişlikler "taban" sanılıp bir sonraki geçişi bozuyordu, iç içerik de anında son genişliğe atlıyordu. Ölçüm artık animasyon bitince yapılır, içerik dış kartı kare kare izler; geçiş akıcıdır.
- **Sağ panel kapanınca dosya görünümü gerçekten genişler:** Genişlik üst sınırı yanlış ölçülüyordu (tüm satır "başka sütun" sayılıp sınır asgariye düşüyordu), bu yüzden hem sürükleme hem panel kapanınca genişleme kısıtlanıyordu. Artık sınır kardeş sütunlara göre doğru hesaplanır.

#### İyileştirmeler
- **Ortak düzenleme GitHub token'ını artık WebSocket'e koymaz:** Ana süreç token'ı sunucuya yalnız bir kez gönderir, sunucu 12 saatlik imzalı oturum verir; renderer ve WebSocket yalnız bu oturumu görür. Sunucu GitHub modunda değilse token hiç gönderilmez. Sunucu ayrıca imleçteki adı doğrular: başkasının adıyla görünemezsin, adını gizleyebilirsin.
- **Ortak düzenleme durumları:** "Erişim yok", "Çevrimdışı" ve "Bağlantı hatası" ayrı gösterilir; hata ve çevrimdışıyken çipe tıklayıp yeniden denersin, ağ gelince kendiliğinden dener.
- **Atlassian ve Asana bağlayıcıları:** Jira/Confluence (`mcp.atlassian.com/v1/mcp`) ve Asana (`mcp.asana.com/v2/mcp`) kataloğa eklendi, resmi logolarıyla ve 8 dilde açıklamayla. Adresler yanıt veriyor (OAuth ister); giriş akışı gerçek hesapla denenmedi.
- **Sunucu kurulum paketinde GitHub girişi varsayılan:** `server/deploy` artık `NOVA_SYNC_GITHUB_AUTH=1` ile gelir; isteğe bağlı `NOVA_SYNC_GITHUB_USERS` ile yalnız belirli GitHub kullanıcılarına izin verilir. Mevcut kurulumlar güncellenince GitHub girişi zorunlu olur; kapatmak için `NOVA_SYNC_GITHUB_AUTH=0`.
- **Sol MCP listesinde "Giriş yap":** Girişi bekleyen OAuth'lu MCP satırında artık doğrudan "Giriş yap" düğmesi var; tarayıcıda hesabınla oturum açınca satır bağlı olur.
- **"Agent Window" artık 8 dilde:** Pencere adı seçtiğin dile çevrilir (Ajan Penceresi, Agent-Fenster, Окно агента, نافذة الوكيل, Ventana del agente, Fenêtre d'agent, Agent Pəncərəsi); başlık düğmesi, pencere başlığı, komut paleti ve ayarlar dahil.

### English
#### New features
- **Cursor labels in collaborative editing:** Other participants' cursors and selections show in color with a GitHub username label. Only the username is shared (no avatar or email) and it stays in memory for the session. Turn off Settings > Collaboration > "Show my name in collaboration" to appear as "Guest". The name is self-declared, not a verified identity.
- **Collaborative editing requires GitHub sign-in:** Without a GitHub sign-in, collaboration does not connect and never says "Connected"; the editor bar shows "GitHub sign-in required" and clicking it starts sign-in (the code is copied). The sync server verifies the GitHub identity with `NOVA_SYNC_GITHUB_AUTH=1` (optional `NOVA_SYNC_GITHUB_USERS` allowlist). Data: the GitHub access token goes only to the wss:// server you configured; the server only has GitHub verify it and never stores it.
- **Connectors & Plugins window:** A separate window independent of the Agent Window, with a blurred backdrop: categories on the left, searchable animated cards on the right. Connectors come with official logos and detailed 8-language descriptions, and list the agent's tools once connected. Plugins replace the old local system: they are read live from Claude-compatible marketplaces on GitHub (default `anthropics/claude-plugins-official`, and you can add your own `owner/repo` marketplace); a plugin's remote MCP servers are added in one click. The old local "Plugins" page and folder import were removed. New original icon for the window and side nav. "Connected" is no longer shown until you are signed in; a "Sign in" button appears instead. Logos now show in their official colors; plugins show the real avatar of the repo's GitHub owner.
- **SSH port tunnel:** The "Tunnel" row in the location menu now works (it used to say "Soon"). Open a port of a connected SSH server on this computer, on 127.0.0.1 only; see open tunnels, copy the address, close them. Up to 8 tunnels; traffic is not stored.

#### Fixes
- **Collaboration server address is validated more strictly:** addresses of the form `user:password@server` are now rejected; the session proof is requested only for `wss://` or local `ws://` addresses and only from a server in GitHub mode.
- **Sign-in failures are now visible:** If "Sign in" fails in the side MCP list or the Connectors window (browser closed, access not granted) the row shows a clear error and you can try again.
- **"Getting started" ignores signed-out servers:** The "Connect an MCP server" step completes only when a server is truly connected (signed in). The side list shows the catalog name (Supabase).
- **Signed-out MCP no longer shows as connected:** MCP rows and counters in the side list are green only when truly connected (OAuth signed in or token), so a signed-out server such as Supabase shows amber "waiting for sign-in", matching the Connectors window. Catalog connectors also show their official logo in those rows.
- **github.dev now opens with the selected repo:** With a GitHub repo selected in the Agent Window, the "GitHub" environment stayed disabled ("no connected repo"); the selected repo is now used (also in the editor's Remote menu).
- **Repo stays like a folder:** A GitHub repo you open no longer disappears when you click other sidebar actions or tabs; it shows in the Files tab and is remembered, just like a regular folder.
- **File view no longer jumps while widening:** Intermediate widths during panel open/close were taken as the base and broke the next transition, and the inner content jumped to the final width. Measuring now waits for the animation to finish and the content follows the card frame by frame.
- **The file view now really widens when the right panel closes:** The width cap was mis-measured (the whole row counted as "another column" so the cap collapsed to the minimum), limiting both dragging and growth on panel close. The cap is now computed from sibling columns correctly.

#### Improvements
- **Collaboration no longer puts the GitHub token on the WebSocket:** The main process sends the token to the server once, the server returns a 12-hour signed session, and only that session reaches the renderer and the WebSocket. If the server is not in GitHub mode the token is never sent. The server also verifies the cursor name: you cannot appear under someone else's name, but you can hide yours.
- **Collaboration states:** "No access", "Offline" and "Connection error" are shown separately; click the chip to retry on error or offline, and it retries by itself when the network returns.
- **Atlassian and Asana connectors:** Jira/Confluence (`mcp.atlassian.com/v1/mcp`) and Asana (`mcp.asana.com/v2/mcp`) were added to the catalog with official logos and descriptions in 8 languages. The endpoints respond (they require OAuth); sign-in was not tried with a real account.
- **GitHub sign-in is the default in the server deploy kit:** `server/deploy` now ships with `NOVA_SYNC_GITHUB_AUTH=1`; the optional `NOVA_SYNC_GITHUB_USERS` allows only specific GitHub users. Existing installs require GitHub sign-in after updating; set `NOVA_SYNC_GITHUB_AUTH=0` to turn it off.
- **"Sign in" in the side MCP list:** An OAuth MCP row that is waiting for sign-in now has a direct "Sign in" button; after you sign in with your account in the browser the row turns connected.
- **"Agent Window" in 8 languages:** The window name is now translated to your language (Ajan Penceresi, Agent-Fenster, Окно агента, نافذة الوكيل, Ventana del agente, Fenêtre d'agent, Agent Pəncərəsi), including the title button, window title, command palette and settings.

## 1.23.5 - 10.12.2026
<!-- level: patch -->
### Türkçe
#### Güvenlik
- **Electron 45.6.2 → 45.7.0:** Uygulamanın Chromium ve Node.js sürümü güncellendi (güvenlik ve performans düzeltmeleri).

### English
#### Security
- **Electron 45.6.2 → 45.7.0:** The app's Chromium and Node.js versions are updated (security and performance fixes).

## 1.23.4 - 09.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Klasörler ve GitHub tek menüde:** Sohbetteki ayrı GitHub sekmesi kalktı; depoların klasör menüsünde, klasörlerin altında listelenir.
- **Kategorili, aranabilir menü:** Klasörler ile GitHub depoları (özel, herkese açık, fork) açılır-kapanır kategorilerde, kademeli giriş animasyonuyla gelir. Üstteki sabit arama kutusu hem klasörlerde hem depolarda arar.

### English
#### Improvements
- **Folders and GitHub in one menu:** The separate GitHub tab in chat is gone; your repos now sit under your folders in the folder menu.
- **Categorized, searchable menu:** Folders and GitHub repos (private, public, forks) appear in collapsible categories with a staggered entrance. A fixed search box at the top searches both folders and repos.

## 1.23.3 - 09.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Depo klasörleri açık kalır:** Agent Window açık kaldıkça, kenar çubuğunda görevlere geçip dönsen de GitHub deposunda açtığın klasörler ve sekme kapanmaz.

### English
#### Fixes
- **Repo folders stay open:** While the Agent Window stays open, folders and the tab you opened in a GitHub repo no longer collapse when you switch sidebars.

## 1.23.2 - 09.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Sağ panel kapanınca dosya görünümü genişler:** Sol şerit kapalıyken görüntüleyicinin taban genişliği hiç ölçülmediği için panel kapanınca genişleme olmuyordu; artık panel kadar genişler, açılınca eski genişliğine döner.

#### İyileştirmeler
- **Ortadaki dosya görünümü daha çok genişler:** Sohbet sütununun en az genişliği 360 px'ten 300 px'e indi, görünümün üst sınırı 1100 px'ten 1400 px'e çıktı; sürükleyerek ya da panel kapanınca daha geniş olabilir.
- **Dosya/fark görünümü ve sohbet:** Sol gezinme kapanınca dosya görüntüleyici boşalan yeri devralır; sohbet sütunu ortalı okunaklı genişlikte kalır; kod/fark satırlarında üzerine gelince vurgu ve yumuşak giriş animasyonu eklendi.
- **Seçilen GitHub deposu açık proje gibi görünür:** Depo seçilince klasör düğmesinde ve sol şeritte klasörün yerinde depo adı gösterilir.

### English
#### Fixes
- **File view widens when the right panel closes:** With the left rail closed the viewer's base width was never measured, so closing the panel did not widen it; it now grows by the panel width and returns when it reopens.

#### Improvements
- **The middle file view can grow wider:** The chat column minimum dropped from 360 px to 300 px and the view cap rose from 1100 px to 1400 px; it can be wider by dragging or when the panel closes.
- **File/diff view and chat:** The file viewer takes over the space when the left rail closes; the chat column stays centered at a readable width; code/diff rows get a hover highlight and a soft entrance animation.
- **Selected GitHub repo shows as the open project:** Picking a repo shows its name in place of the folder on the folder button and the left rail.

## 1.23.1 - 09.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Daha sade sol şerit:** Agent Window'da "Özelleştirmeler"in üstündeki GitHub depo listesi kaldırıldı; depolara üstteki GitHub menüsünden ulaşılır.

### English
#### Improvements
- **Simpler left rail:** The GitHub repo list above "Customizations" in the Agent Window was removed; repos are reached from the GitHub menu at the top.

## 1.23.0 - 09.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Depo dosyaları Agent Window içinde açılır:** Depo görünümünde bir dosyaya tıklayınca GitHub'a yönlendirmez; dosya sağdaki görüntüleyicide sekme olarak açılır (renkli kod, satır kaydırma, bölme, sürükleyerek genişletme/daraltma). Klonlamaya gerek yok; salt okunur, en çok 1 MB, ikili dosya gösterilmez.
- **Agent Window'da commit ve push:** "Değişiklikler" sekmesinde dosya kutularıyla neyin commit'e gireceğini seçersin (sahneleme), mesajı elle ya da yerel yapay zekâyla yazar, "Commit" veya "Commit ve push" ile GitHub'a ya da editöre gitmeden gönderirsin; bekleyen commit varsa tek düğmeyle push edersin. Hem ayrı pencerede hem editördeki Agent Window'da çalışır.
- **Editördeki Agent Window'da GitHub depoları:** Sohbet kutusundaki GitHub düğmesi ve depo görünümü artık editörün içindeki Agent Window'da da var. Depo görünümünde dosya ve klasörler tür simgeleriyle gösterilir (commit'teki değişen dosyalar da).
- **Depoya tıkla, kodu yan panelde gör:** Agent Window'da bir GitHub deposuna tıklayınca klonlamadan sağ panel depo görünümüne geçer: son commit'ler (tıklayınca değişen dosyalar ve +/− satır sayıları) ve dosya boyutlarıyla klasör yapısı. Dosyaya tıklayınca GitHub'da açılır. İstersen "Klonla ve aç" ile yerel klasör olarak açarsın. Veri kendi token'ınla GitHub'dan okunur, yalnız bellekte tutulur.
- **Klasör seçiminin yanında GitHub düğmesi:** Agent Window'da sohbet kutusunun üstünde, klasör düğmesinin yanında yeni "GitHub" düğmesi: hesabındaki depolar (özel dahil) listelenir; ara, tıkla, seçtiğin klasöre klonlanıp proje olarak açılır (daha önce klonladıysan doğrudan açılır). GitHub bağlı değilse "GitHub'a bağlan" ile profil penceresi açılır.
- **GitHub depoların Agent Window'da:** Sol şeritte yeni "GitHub" bölümü: bağlı hesabındaki depolar (özel dahil) klasör/proje gibi listelenir, tıklayınca seçtiğin klasöre klonlanıp proje olarak açılır (daha önce klonladıysan doğrudan açılır). Açık projenin uzak deposu (dal, yıldız, açık sorun/PR) üstte görünür. Tercihler: özel/fork/arşivlenmiş göster, sıralama. Bağlı değilsen bölümden GitHub'a bağlanırsın. Yeni izin istenmez.
- **Karşılama adınla:** Boş sohbetteki "Hadi üretelim" başlığı "Hadi üretelim, <adın>" olur (GitHub'daki ilk adın). Profil penceresinde ad, kullanıcı adı, herkese açık e-posta, şirket, konum, web sitesi, depo/takipçi/takip sayıları gösterilir.
- **GitHub profili üst çubukta:** Agent Window'un üst çubuğunda GitHub profil fotoğrafın ve yalnız adın (soyad ve kullanıcı adı yok) görünür; tıklayınca ayrı bir profil penceresi açılır (biyografi, depo/takipçi sayıları, konum, şirket, GitHub'a git, çıkış). Bağlı değilsen aynı pencereden GitHub ile giriş yapılır. Giriş/çıkış artık ana pencere ile Agent Window'a birlikte yansır.
- **Belge önizlemesi yeniden boyutlandırılır:** Agent Window'daki dosya/fark görüntüleyicinin sol kenarındaki tutamakla genişliği sürükleyerek (ya da ←/→ tuşlarıyla) ayarlayabilirsin; çift tıklama varsayılana döner, seçim hatırlanır.

#### Düzeltmeler
- **Depo araması listenin dışında sabit:** Arama kutusu artık kaydırılan alanın içinde değil, üstünde sabit durur; yalnız depo listesi kayar, iç içe geçme olmaz.
- **Depo arama kutusu listeyle karışmaz:** Arama sabit, düz zeminli bir şerit içinde durur; kaydırırken depo adları kutunun çevresinden görünmez.
- **GitHub listesi kartın üstünden taşmaz:** Menü yüksekliği artık pencere yerine menüyü kırpan kartın üst kenarına göre hesaplanır; arama kutusu ve ilk depolar kırpılmaz.
- **GitHub depo listesi ve konum menüleri pencereye sığar:** Menü yüksekliği düğmelerin üstündeki görünür alana göre hesaplanır, pencere değişince yeniden sığar; uzun depo listesi üstten taşmaz, içeride kayar.
- **MCP yönetimi Agent Window içinde:** Özelleştirmeler'deki MCP sekmesi artık yalnız durumu gösterir; "MCP'yi yönet" düğmesi editöre gitmeden aynı pencerenin üstünde ayrı bir MCP ayar ekranı açar (sunucu ekle/düzenle, güven, giriş).
- **Ayrı Agent Window'da "Yan panele al" kaldırıldı:** Düğme pencereyi kapattığı için kafa karıştırıyordu; ayrı pencerede yalnız sağ yan çubuğu aç/kapat düğmesi kalır. Yan panele alma, ana penceredeki yüzen Agent Window'da sürer.

#### İyileştirmeler
- **GitHub listesinde tüm depolar:** Sohbetteki GitHub menüsü artık ilk 6 depoyla sınırlı değil; hepsi (en çok 500) listelenir, liste kaydırılır, arama kutusu yukarıda sabit kalır.
- **Profil sayıları canlı:** Profil penceresindeki takipçi, takip ve genel depo sayıları ile e-posta, pencere açılınca, odaklanınca ve açıkken dakikada bir GitHub'dan yeniden okunur (ana süreçte 15 sn sınırı); eski oturumda eksik kalan bilgi de tamamlanır.
- **Önizleme boşalan yeri devralır:** Sağdaki panel kapanınca belge önizlemesi otomatik genişler (üst sınıra kadar), panel açılınca eski genişliğine döner.
- **Yan paneller duyarlı ve sınırlı:** Sağ panel de sürüklenerek boyutlandırılır; iki panelin de üst sınırı vardır (önizleme 1100 px, panel 640 px, sohbete en az 360 px kalır). Önizlemenin araç çubuğu ve sekmeleri dar genişlikte sadeleşir, bölünmüş görünüm dar alanda alt alta dizilir.
- **MCP Sunucuları açılır liste:** Soldaki "MCP Sunucuları" başlığı açılıp kapanır (seçim hatırlanır); ayar simgesi başlığın yanında, ayrı "MCP'yi yönet" satırı kalktı.
- **Geliştirme sırasında sıcak yenileme:** Agent Window dosyaları düzenlenirken "Could not Fast Refresh" uyarısı ve tam yenileme kalktı; hook ve yardımcılar ayrı dosyalara taşındı (davranış aynı).

### English
#### New features
- **Repo files open inside the Agent Window:** Clicking a file in the repo view no longer redirects to GitHub; it opens as a tab in the right-hand viewer (syntax colors, wrapping, split view, drag to widen/narrow). No clone needed; read-only, up to 1 MB, binary files are not shown.
- **Commit and push in the Agent Window:** In the "Changes" tab, tick files to choose what goes into the commit (staging), write the message by hand or with the local AI, then "Commit" or "Commit and push" without going to GitHub or the editor; with pending commits, push with one button. Works in both the standalone window and the Agent Window inside the editor.
- **GitHub repos in the editor's Agent Window:** The GitHub button in the chat box and the repo view are now in the Agent Window inside the editor too. The repo view shows files and folders with file-type icons (also for changed files in a commit).
- **Click a repo, see its code in the side panel:** Clicking a GitHub repo in the Agent Window no longer clones it: the right panel switches to a repo view with the latest commits (click one for changed files and +/− line counts) and the folder structure with file sizes. Clicking a file opens it on GitHub. Use "Clone and open" to open it as a local folder. Data is read from GitHub with your own token and kept in memory only.
- **GitHub button next to the folder picker:** In the Agent Window, above the chat box, a new "GitHub" button sits beside the folder button: it lists the repos of your account (private included); search, click, and it is cloned into a folder you choose and opened as a project (already cloned repos open directly). If GitHub is not connected, "Connect GitHub" opens the profile window.
- **Your GitHub repos in the Agent Window:** A new "GitHub" section in the left rail lists the repos of your connected account (private included) like projects; click to clone into a folder you pick and open it as a project (already cloned repos open directly). The open project's remote (branch, stars, open issues/PRs) shows on top. Preferences: show private/forks/archived, sort order. If not connected, connect from the section. No new permission is requested.
- **Greeting with your name:** The empty-chat "Let’s cook" heading becomes "Let’s cook, <name>" (your GitHub first name). The profile window shows name, username, public email, company, location, website and repo/follower/following counts.
- **GitHub profile in the top bar:** The Agent Window top bar shows your GitHub avatar and first name only (no surname or username); clicking opens a separate profile window (bio, repo/follower counts, location, company, open on GitHub, sign out). If you are not connected, you sign in from the same window. Sign-in/out now propagates to both the main window and the Agent Window.
- **Resizable document preview:** Drag the handle on the left edge of the Agent Window file/diff viewer (or use ←/→) to set its width; double-click resets it and the choice is remembered.

#### Fixes
- **Repo search is fixed outside the scroll area:** The search box no longer lives inside the scrolling area; it stays fixed on top and only the repo list scrolls, so nothing overlaps.
- **Repo search no longer blends with the list:** The search box sits in a fixed solid strip, so repo names no longer show around it while scrolling.
- **GitHub list no longer overflows the card top:** Menu height is now measured to the top of the nearest clipping card instead of the window; the search box and first repos are no longer cut off.
- **GitHub repo list and location menus fit the window:** Menu height follows the visible space above the buttons and refits on resize; a long repo list no longer overflows the top and scrolls internally.
- **MCP management inside the Agent Window:** The MCP tab in Customizations is now status-only; "Manage MCP" opens a separate MCP settings screen on top of the same window instead of jumping to the editor (add/edit servers, trust, sign-in).
- **Removed "Dock to side panel" in the standalone Agent Window:** The button closed the window, which was confusing; the standalone window now has only the right sidebar toggle. Docking still works in the floating Agent Window of the main window.

#### Improvements
- **All repos in the GitHub list:** The chat GitHub menu is no longer capped at 6 repos; all of them (up to 500) are listed, the list scrolls and the search box stays pinned on top.
- **Live profile counts:** Followers, following and public repo counts plus email in the profile window are re-read from GitHub when the window opens, on focus and every minute while open (15 s limit in the main process); info missing from an older session is filled in too.
- **Preview takes the freed space:** When the right panel closes, the document preview widens automatically (up to its cap) and returns to its previous width when the panel reopens.
- **Responsive, capped side panes:** The right panel is now resizable too; both panes have a maximum (preview 1100 px, panel 640 px, chat keeps at least 360 px). The preview toolbar and tabs simplify at narrow widths and split view stacks vertically in tight space.
- **Collapsible MCP Servers list:** The "MCP Servers" heading in the left rail now expands/collapses (remembered); the settings icon sits beside it and the separate "Manage MCP" row is gone.
- **Hot refresh during development:** Editing Agent Window files no longer triggers the "Could not Fast Refresh" warning and full reload; hooks and helpers moved to separate files (behavior unchanged).

## 1.22.0 - 08.12.2026
<!-- level: minor -->
### Türkçe
#### Düzeltmeler
- **Sohbetler ve Biten işlemler hover boşluğu:** Satırın üzerine gelince kenarda kalan boş şerit kaldırıldı; hover zemini kartın tamamını doldurur.
- **Bölümler açılırken kaydırma çubuğu titremesi:** Sohbetler ve Biten işlemler açılırken çubuk artık yanıp sönmez; kaydırma animasyon bitince açılır, çubuk yeri önceden ayrılır.

#### İyileştirmeler
- **Otomasyonlar ekranı yenilendi:** Kart listesi, kaydıraçlı açma/kapama, çalıştırınca onay işareti, silerken yumuşak çıkış, kayarak açılan yeni otomasyon formu (karakter sayacı, sıklık seçimi çipleri, Esc ile kapanır) ve simgeli şablon kartları. Hareket azaltma ve açık tema desteklenir.
- **Sohbetler ve Biten işlemler bölümleri:** Kenarlıklı kategori kartları, simge kutusu, sayı rozeti ve açılınca vurgu kenarı; sohbetler Bugün / Dün / Bu hafta / Daha eski gruplarına ayrılır, satırlar kademeli belirir, üzerine gelince durum renginde şerit çıkar.
- **Yeni oturum ve Otomasyonlar düğmeleri:** Vurgulu simge kutusu, üzerine gelince dönen simge, basma geri bildirimi ve etkin Otomasyonlar için yan şerit.
- **Terminal ve Çıktı sekmeleri ayrıldı:** Agent Window alt panelinde iki sekmenin arasına belirgin dikey çizgi eklendi.

### English
#### Fixes
- **Chats and Finished actions hover gap:** Removed the empty strip left at the edge when hovering a row; the hover fill now spans the full card.
- **Scrollbar flicker when sections open:** Chats and Finished actions no longer flash a scrollbar while opening; scrolling turns on after the animation and the bar space is reserved.

#### Improvements
- **Automations screen redesigned:** Card list, animated on/off switch, check mark after running, soft exit on delete, a sliding new-automation form (character counters, frequency chips, closes with Esc) and icon template cards. Reduced motion and light theme supported.
- **Chats and Finished actions sections:** Bordered category cards with an icon tile, count badge and an accent edge when open; chats are grouped into Today / Yesterday / This week / Older, rows fade in one by one and a status-colored bar appears on hover.
- **New session and Automations buttons:** Accent icon tile, icon that turns on hover, press feedback and a side bar for the active Automations view.
- **Terminal and Output tabs separated:** A clear vertical divider now sits between the two tabs in the Agent Window bottom panel.

## 1.21.0 - 08.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Agent Window'da editör gibi dosya görüntüleyici:** Sohbetteki dosya bağlantıları, Plan, Biten işlemler, Dosyalar ve Değişiklikler artık editöre göndermez; sohbet ile sağ panelin arasında ayrı bir bölmede açılır. Birden çok dosya açınca editör gibi sekme şeridi (animasyonlu açılış), yan yana bölme ve sekme geçiş efekti gelir. Değişen dosyada kodun tamamı görünür; eklenen satırlar yeşil, silinenler kırmızı, sol kenarda renkli çubuk ve sağ kenarda değişiklik cetveli (tıklayınca oraya kayar). "Değişiklikler" görünümü yalnız farkları gösterir. "Editörde aç" eski davranışı verir.
- **Agent Window terminali: "…" menüsü ve yana genişleme:** Terminal araç çubuğuna VS Code'daki gibi "…" menüsü eklendi: Önceki/Sonraki komuta kaydır (Ctrl+↑/↓), Terminali temizle, Etkin dosyayı çalıştır, Seçili metni çalıştır, Dikteyi başlat (yerel whisper; yazar, Enter basmaz), Son klasöre git (Ctrl+G) ve Son komutu çalıştır (Ctrl+Alt+R; ajanın çalıştırdığı komutlardan). Yeni düğmeyle terminal alttan sağ yan sütuna alınır ve yana genişler; konum hatırlanır. Pasif satırların nedeni ipucunda yazar.
- **Agent Window terminali VS Code paneli gibi:** Alt terminal artık Terminal ve Çıktı sekmeli bir panel. Birden çok terminal açılır (+), yan yana bölünür (en çok 4), tek tek kapatılır; birden fazla oturum varsa sağda oturum listesi çıkar. Açılır menüden kurulu kabuk profili seçilir (PowerShell, CMD, Git Bash, WSL…) ve varsayılan profil belirlenir. Çıktı sekmesi ajanın araç çağrılarını ve sonuçlarını gösterir. Panel büyütülüp küçültülebilir; kapanan oturum yeniden başlatılır.
- **Özelleştirmeler penceresi:** Ajanlar penceresinde "Özelleştirmeleri aç" ile ayrı bir pencere açılır: Genel bakış, Ajanlar, Beceriler, Komutlar, Yönergeler, Kancalar, Araçlar, MCP sunucuları, Ajan eklentileri, Editör eklentileri, Tuvaller ve Otomasyonlar. Hepsi gerçek kaynaktan canlı okunur (`.claude/`, `.github/`, `CLAUDE.md`, `AGENTS.md`, `*.canvas`, MCP, eklenti ve otomasyon depoları); dosya eklenince, değişince ya da silinince ve pencereye dönünce kendiliğinden güncellenir. Arama, ayrıntı önizlemesi, "Editörde aç", MCP başlat/yeniden başlat ve eklenti/otomasyon aç-kapa vardır.
- **Konum menüsü: ortamlar:** "Bu bilgisayar" sekmesi artık VS Code gibi ortam menüsü açar: açık klasör, son klasörler, klasör seç; ardından Bulut (Codespaces), GitHub ortamı (github.dev), Tünel (yakında), WSL dağıtımları (Windows'ta kuruluysa, WSL içinden klasör açılır), SSH ve uzak ortamları yönet. Yalnız mevcut olanlar etkin, olmayan platform satırı hiç çıkmaz; ok tuşlarıyla gezilir.
- **Konum sekmesi: Bu bilgisayar / klasör:** Boş sohbette giriş kutusunun üstündeki sekmeden klasör seçilir, son klasörler açılır ve SSH ile uzak sunucuya bağlanılır. Hem editördeki YZ panelinde hem Agent Window'da çalışır; Agent Window'da seçilen klasör ana pencerede de açılır. "Editör penceresi → Agent Window" şeması editör panelinde de görünür (dar panelde gizlenir).
- **Agent Window: SSH bağlantısı pencerenin içinde, sohbet merkezde ve özelleştirilebilir:** Uzak (SSH) bağlantı ekleme, bağlanma, parmak izi onayı ve klasör seçme artık IDE'ye yönlendirmeden Agent Window'un içinde yapılır; klasör açılınca ana pencere de aynı uzak çalışma alanına geçer. Sohbet arayüzü yenilendi: karşılamada son sohbetler kart olarak ortada (sabitlenenler önde), üstte sohbet yöneticisi (ara, ad ver, sabitle, sil, dışa aktar) ortalanmış sütunda. Yeni **Sohbeti özelleştir** paneli: genişlik (dar/geniş/tam), yazı boyutu, aralık, ileti biçimi (balon/düz) ve 6 vurgu rengi; tercihler yalnız bu cihazda saklanır. Mesaj, giriş kutusu, panel ve görünüm geçişlerine yaylanan animasyonlar eklendi (hareket azaltma tercihine uyar).
- **Agent Window: Otomasyonlar sekmesi, git durumu ve uzak bağlantılar:** Otomasyonlar sol şeritte ayrı bir görünüm düğmesidir (basınca ortada açılır). Değişiklikler sekmesi dal, push/pull farkı, "commit edilmedi/temiz" özetini, dosyaların eklendi/silindi/değişti/yeniden adlandırıldı/çakışma durumunu, hazırlandı–hazırlanmadı ayrımını ve son 5 commit'i gösterir. Üst çubuğa Uzak bağlantılar düğmesi geldi: kayıtlı SSH sunucularının ve etkin bağlantının durumunu (yalnız okunur; adres/kullanıcı/anahtar gösterilmez) listeler, "Bağlantıları yönet" ana pencerede Uzak Sunucu penceresini açar (parola ve parmak izi onayı orada kalır).
- **Agent Window sağ panel: Plan, Tarayıcı, Terminal, Biten işlemler, Otomasyonlar:** Sağ panel (yanında ayrı dikey simge listesiyle) Plan (en son ajan görevinin canlı adımları, onay bekleyenler), Değişiklikler, Dosyalar, Tarayıcı (yalnız localhost/127.0.0.1, korumalı çerçeve; terminalde bulunan adres önerilir), Terminal (çalışma klasöründe kendi yerel terminali), Biten işlemler (tamamlanan araç çağrıları + otomasyon günlüğü) ve sekmelerini içerir. Otomasyonlar sol kenar çubuğundadır: kayıtlı ajan istemleri; elle, pencere açılınca, 15 dk, saatlik ya da günlük çalışır; normal ajan sohbeti açar, onay kuralları aynen geçerlidir. Veri yalnız bu cihazda.
- **Agent Window hızlı açılış ve ayarlar:** Pencere uygulama açıldıktan sonra gizli olarak hazırlanır, düğmeye basınca anında açılır ve kapatınca gizlenir. Yeni Ayarlar → Yapay zekâ → Agent Window grubu: arka planda hazır tut, her zaman üstte, başlıkta düğmeyi göster. İlk çizim dosya ağacını ve git durumunu beklemez.
- **Canlı eklenti bağlantıları:** Eklentiler artık yalnız hazır yönerge değil; 3 canlı bağlantı çalışan uygulamadan her mesajda gerçek veri okur: Canlı Git (dal ve değişen dosyalar), Canlı MCP araçları (şu an hazır sunucular ve araçlar), Canlı klasör haritası. Kartta ve ayrıntıda gerçek durum (yeşil/gri nokta, sayılar, modele giden veri, Yenile) görünür; veri kaydedilmez ve yalnız yerel modele gider.
- **Ajanlar ayrı pencerede + Eklentiler:** Başlıktaki robot düğmesi artık "Agent Window" adlı ayrı bir pencere açar; Windows görev çubuğunda kendi simgesi (yeni Ajan logosu) ve ayrı öğesiyle durur, açılışta aynı yaylanma animasyonunu kullanır. Üst çubuğun ortasında Sohbet / Ajan anahtarı, ortada sohbet uygulaması gibi ortalanmış okuma sütunu bulunur. Dosya açma, ayarlar ve "yan panele al" istekleri ana pencereye iletilir. Yeni **Eklentiler** görünümü: 7 yerleşik eklenti (kod gözden geçirici, test yazarı, belge yazarı, güvenlik denetçisi, sadeleştirici, commit yardımcısı, öğretmen) ve 12'ye kadar özel eklenti; her biri için açma/kapama, kapsam (sohbet/ajan/ikisi), ayrıntı düzeyi, dil, dosya deseni ve modele giden yönerge önizlemesi. Yönergeler yalnız yerel modele gider (880 karakter bütçesi).
- **Ajan penceresi:** Başlıktaki yapay zekâ düğmesinin yanındaki yeni düğmeyle (ya da komut paletinden) yaylanarak açılan yüzen Ajan penceresi. Ajan modunda sohbet, oturumlar, araçlar ve MCP aynı motorla çalışır; yan şerit modeli, otonomiyi ve MCP sunucularını (başlat/yeniden başlat) gösterir. Büyüt/küçült, yan panele al, kapat (X/Esc). Dar ekranda tam ekran kâğıt, şerit çekmece olur. Yan panelle aynı sohbet deposunu paylaştığı için ikisi birlikte açık kalmaz.

#### Düzeltmeler
- **Git sayıları, SSH ve yapay zekâ olayları:** `__proto__` ya da `..not.txt` gibi adlı dosyalar artık satır sayımından düşmez; ilk commit öncesi depoda sahnelenmemiş düzenlemeler de sayılır. İki pencere aynı anda SSH bağlandığında parmak izi sorusu bağlantıyı başlatan pencereye gider. Ön ısıtılmış gizli Agent Window ana penceredeki yapay zekâ yanıtlarını artık yutmaz.
- **Karşılama şeması kısa pencerede sığar:** Şema artık bulunduğu alanın yüksekliğine göre küçülür (270 px altı %82, 210 px altı %66) ve çok kısa alanda gizlenir; üstten kırpılma ve yazma alanıyla çakışma giderildi. Başlık her zaman görünür.
- **Terminal açılır listeleri ekrana sığar:** Profil ve "…" menüleri giriş animasyonu yüzünden eksik ölçülüp alt kenardan taşıyordu; artık gerçek yükseklikle konumlanır, pencere küçülünce yeniden yerleşir ve ekrana sığmayan kısım içeride kayar.
- **Menüler kısa pencerede sıkışmaz:** Düşünme ve model menüleri en çok %42 yükseklikte kalır; pencere 760 px'ten kısaysa açıklama satırları gizlenip satırlar sıkılaşır.
- **Açılır menüler üst üste binmez:** Düşünme, model ve konum menüleri aynı anda yalnız biri açık kalır; model menüsü tam genişlik yerine en çok 340 px, tüm menüler en çok %45 yükseklikte kayar (pencere modunda taşma giderildi).
- **Klasör geçişi anında:** Son klasörlerden birine geçince üst başlık, sağ yapay zekâ paneli ve dosya ağacı hemen yeni klasöre döner; ağaç arkadan yüklenir, hata olursa eski klasöre geri dönülür.
- **github.dev adresi yol kaçışı:** `..` gibi parçalar içeren depo adı artık reddedilir. Yapay zekâ düğmesi CSS testi, sonradan eklenen bölümleri yanlış saymıyordu; sınırı düzeltildi.
- **Agent Window: görünürlük ve satır sayıları:** Otomasyonlar düğmesi sol şeritte "Yeni oturum"un hemen altına alındı. Uzak bağlantılar düğmesi, yeniden başlatılmamış uygulamada bile üst çubukta görünür (durum alınamazsa uyarı çıkar). Değişiklikler sekmesi her dosyada eklenen/silinen satırı (+12 −3), toplamı ve commitlerdeki satır sayısını gösterir; yeni `git:numstat` kanalı yalnız sayı döner (gizli ve ikili dosyalar sayılmaz).
- **Kenar çubuğu açılış animasyonu:** İçerik artık açılışta aynı karede bağlanır (bir kare gecikme ve çift hareket yok), kapanışta genişlik animasyonu bitmeden kalkmaz; açılışta kart kısa gecikmeyle gelir, kabuk komşu yerleşimi yeniden hesaplatmaz.
- **Klasör yokken Agent Window düğmesi:** Klasör açık değilken (karşılama ekranı) üst çubukta Agent Window düğmesi artık görünmez.
- **Agent Window dosya ağacında gizli klasörler:** `.git`, `.claude`, `node_modules`, `@` ile başlayanlar gibi gizli/izlenmeyen klasörler artık açılınca içi okunup gösterilir (soluk renkte, yüklenirken döner simge, boşsa "Boş klasör"). Ok simgesi açılırken yumuşakça döner.
- **Agent Window yerleşimi ve duyarlılık:** Üst çubuk üç sütunlu ızgaraya geçti, yalnız boş dolgular sürüklenir (kenar çubuğu düğmeleri tıklanabilir); dosya ağacı gerçek dosya türü simgeleri gösterir, uzun adlarda uzantı korunarak kısaltılır, sağ panel taşmaz; dar pencerede çekmeceler seçimden sonra kapanır, biri açılınca öbürü kapanır; Windows yollarında klasör adı doğru bulunur.
- **Ajan dosya yolu denetimi:** `..a.txt` gibi `..` ile başlayan geçerli dosya adları artık yanlışlıkla "klasör dışı" sayılmaz; `../x` kaçışları yine engellenir.
- **Palet X düğmesi başlık üstünde basılıyor:** Palet ya da Düzeni özelleştir açıkken başlığın sürükleme bölgesi kapatılır; üstüne binen X ve tüm düğmeler tam ekran ve tarayıcıda da tıklanır.
- **Arama paletinde X basılmıyordu:** Tam ekran ve tarayıcı görünümünde başlık çubuğunun sürükleme alanı palet düğmelerini yutuyordu; palet ve perdesi artık sürüklemeden muaf, X ve tüm tıklamalar çalışır.
- **Ayarlar dar pencerede:** Tema kartları ve satırlar içerik genişliğine göre alta iner, sıkışma ve taşma giderildi (320–1100 px, tüm kategoriler denendi); kapat düğmesi her genişlikte sağ üstte.
- **Dar pencerede sağ panel:** Yapay zekâ/önizleme paneli editöre yer kalıyorsa yanına dizilir, kalmıyorsa üstüne biner; biner modda arka perde eklendi (dışına tıklayınca kapanır), kenar çizgisi taşması giderildi.
- **Başlık ölçüleri her modda aynı:** Tam ekran ve tarayıcıda başlık düğmeleri, menü ve pencere düğmeleri pencere modundaki ince ölçülerle gösterilir; küçült/büyüt/kapat düğmeleri arasına ekran genişliğine göre değişen boşluk eklendi.
- **Başlık düğmeleri tam ekranda küçüldü:** Tam ekran ve tarayıcıda sağ üstteki düğmeler ve pencere düğmeleri daha küçük; üst, alt ve yanlarda eşit boşluk kalır.
- **Başlık düğme grubu taşması:** Sağdaki gri düğme grupları ve pencere düğmeleri (küçült/büyüt/kapat) yuvarlak ve dış çerçeveden içeride durur; tam ekrandan çıkınca kompakt boyut doğru algılanır.
- **Başlık sağ kapsülü taşmıyor:** Tam ekranda ve tarayıcıda sağ üstteki düğme kapsülünün kenarlığı ve pencere denetimlerinin vurgusu dışarı taşıyordu; kapsül artık içeriği yuvarlak köşelerinde keser ve dar alanda başlıktan taşmaz.

#### İyileştirmeler
- **Dosya görüntüleyicide sözdizimi renkleri:** Açılan kod artık dile göre renklenir (anahtar sözcük, metin, sayı, tür, fonksiyon, etiket, yorum); renkler tema değişkenlerinden geldiği için koyu/açık temayla birlikte değişir. Girinti kılavuzları dosyanın girinti adımına göre çizilir, sekmeler hizalanır; satır kaydırma düğmesi ve dil etiketi eklendi. Değişen dosyada silinen satırlar da eski sürümün sözdizimiyle renklenir.
- **Karşılama şeması iki bağımsız canlı kart oldu:** Editör penceresinde kod satırları sırayla yazılır, imleç yanıp söner, dosyalar tıklanır; Agent Window'da istek, plan adımları sırayla tamamlanır, ilerleme çubuğu dolar. Kartlar fareyle 3B eğilir, tıklayınca aradaki ok boyunca veri akışı gider; her biri kendi hızında döner.
- **Sağ panel başlığı açılır liste oldu:** Başlığa basınca Plan, Değişiklikler, Dosyalar ve Tarayıcı listesi açılır, etkin olan işaretlidir; sağdaki ✕ "Kapat" ile paneli kapatır.
- **"Daha fazla" anında açılır, terminal listeleri sığar:** Özelleştirmelerde "Daha fazla" üzerine gelince tarama önceden başlar, satırlar sırayla süzülerek açılır. Terminal ve diğer açılır menüler kısa pencerede sıkılaşıp ekrana sığar. Sağ panel başlığındaki kapatma çarpısı kaldırıldı (panel etkinlik çubuğundan kapanır).
- **Daha dar sohbet sütunu ve canlı karşılama şeması:** Pencere modunda sohbet ve yazma alanı artık en çok %82–88 genişlikte kalır. Editör penceresi → Agent Window şeması büyüdü, içi dolu (Sohbet/Dosyalar/Terminal bölmeleri); üzerine gelince büyür, tıklayınca bölmeler sırayla vurgulanır, kendi kendine de döner.
- **Terminal ve liste geçişleri, daha duyarlı pencere:** Alt/yan terminal açılırken kapanırken solup kayar; sol şeritteki Konuşmalar ve Biten işler listesi yumuşakça açılıp kapanır. Sohbet sütunu pencere modunda daralır, şeritler kapsayıcı genişliğine göre kademeli boyutlanır (azaltılmış hareket desteklenir).
- **Alt terminal sağ panelin altına da uzanır:** Terminal açılınca sohbet ve sağ panelin (Dosyalar/Değişiklikler) ALTINDA tam genişlikte açılır (VS Code gibi); sağ panel kısalır ve içeriği kendi içinde kayar.
- **Agent Window: kenar çubuğu simgesi ve alt terminal:** Üst çubukta sağ panel düğmesi artık kenar çubuğu simgesi taşır. Yanına Terminal düğmesi eklendi: sohbetin altında aşağı doğru yumuşakça açılır, oturum kapatılıp açılsa da sürer. Terminal sağ panel sekmelerinden çıktı.
- **Agent Window düğmesi her zaman görünür:** Üst çubuktaki Agent Window düğmesi için klasör açma şartı kalktı; klasör açılmadan da görünür ve açılır. Düğme yine ayarlardan gizlenebilir.
- **Agent Window yan çubuğu editör tarzı:** Sağdaki simge listesi VS Code etkinlik çubuğu gibi oldu: daha büyük ve belirgin simgeler, etkin sekmede yan gösterge çizgisi ve vurgulu simge, Tarayıcı/Terminal öncesinde ayraç, değişiklik sayısı rozeti. Panel başlığı editör kenar çubuğu başlığı gibi (simge, büyük harfli başlık, sayı, kapat düğmesi); sekme değişince içerik yumuşakça belirir.
- **Agent Window: üst çubuk ve sol şerit birleşik:** Sol şerit artık ayrı kart değil, üst çubukla aynı koyu gri zeminde (L biçiminde tek yüzey). Şerit açılıp kapanırken orta sohbet kartı yerini genişleyerek kaplar. Dar pencerede şerit yine kart görünümlü çekmece olur.
- **Agent Window ayrık kart düzeni:** Pencere koyu gri zemin üstünde ayrı, yuvarlak kartlara bölündü (sol şerit, sohbet, sağ panel, simge listesi); köşeler büyüdü (kart 14 px, pencere 18 px), düğmeler daha yuvarlak. Kartların üst kenarı hafif vurgulu (düz "yansıma", degrade yok), üzerine gelince kenar belirginleşir; sohbet ve simge kartı kademeli süzülerek girer, şeritler kapanınca boşlukları da kapanır. Açık temada da uyumlu; hareket azaltma ayarına uyar.
- **Özelleştirmeler: "Daha fazla" listesi:** Sol şeritte Ayarlar'ın altında açılır/kapanır "Daha fazla" bölümü tüm özelleştirme türlerini (ajanlar, beceriler, komutlar, yönergeler, kancalar, araçlar, MCP, eklentiler, tuvaller, otomasyonlar) gösterir; en çok olan üstte, sayısı yanda silik yazılır. Satıra tıklayınca pencere o türde açılır. Durum hatırlanır; liste kapalıyken dosya okunmaz.
- **Sol şerit başlıkları belirgin:** Sohbetler ve Biten işlemler başlıkları artık simgeli (vurgu renginde), daha büyük ve kalın; sayı rozeti vurgu renginde, ok sağda, üzerine gelince zemin açılır.
- **Konum sekmesi iki düğme:** "Bu bilgisayar" (ortamlar: WSL, SSH, bulut) ve klasör düğmesi (açık klasör, son klasörler, klasör seç) artık ayrı düğmeler ve ayrı menüler.
- **Sol şeritte açılır/kapanır Sohbetler ve Biten işlemler:** Başlığa tıklayınca kapanır, sayı rozeti gösterir, durum hatırlanır; Biten işlemler varsayılan kapalıdır (daha az yer kaplar).
- **Agent Window sadeleşti, ajan tabanlı:** Üstteki Sohbet/Ajan anahtarı kalktı; boş sohbette "Yeni sohbet" üst çubuğu gizlenir; "Derle ve düzelt" gibi hızlı adım çipleri kaldırıldı. Biten işlemler sağ sekmeden sol kenar çubuğuna taşındı. Klasör seçince (ya da başka yerden değişince) sağ panel Dosyalar sekmesine geçer ve yeni projenin dosyaları görünür.
- **Agent Window karşılama düzeni:** Boş sohbette üstte "Editör penceresi → Agent Window" şeması, altında "Hadi üretelim" başlığı; giriş kutusunun üstünde "Bu bilgisayar / klasör" sekmesi görünür.
- **Agent Window: "Editör penceresi → Agent Window" örneği:** Boş sohbette giriş kutusunun altında küçük, sade bir şema gösterilir (üstte değil).
- **Agent Window: üstteki karşılama kaldırıldı:** "Hadi üretelim" başlığı, logo ve son sohbetler kartları gitti; sohbet arayüzü ortada tek başına durur.
- **Sohbet boş ekranı sade:** Oturum boşken ortada "Sıradaki hamle ne?" başlığı ve altında giriş kutusu görünür; hızlı öneri kartları kaldırıldı.
- **Yan şerit açılıp kapanma animasyonu:** Agent Window'daki sol ve sağ şeritler geniş pencerede genişlik + soluklaşma + hafif kayma ile kapanır, içerik sıkışmaz; açılırken satırlar sırayla süzülür. Dar pencerede kenardan çekmece gibi kayar, arka perde yumuşakça belirir. Basılı düğme belirgin.
- **Ajan penceresi VS Code Agents düzenine geçti:** Tam alan, üç sütun: solda Yeni oturum, Sohbetler (seçilince açılır), Başlarken adım listesi ve Özelleştirmeler (genel bakış, MCP sunucuları, ayarlar); ortada "Hadi üretelim" karşılaması (Editör → Ajan penceresi şeması, hareketli kesikli ok) ve sohbet kutusu; sağda Değişiklikler (git) ve Dosyalar sekmeleri, dosyaya tıklayınca editörde açılır. Paneller animasyonla açılıp kapanır, dar ekranda çekmece olur.
- **Yapay zekâ ve ajan düğmeleri arama hapından ayrıldı:** Başlıkta arama hapının yanında, hapa bağlı olmayan iki ayrı kapsül olarak durur (VS Code gibi). Üzerine gelince ya da odaklanınca etiketi ("Ajanlarda aç" vb.) yaylanarak açılır, simge döner; "Yapay zekâ düğmesi" ayarıyla birlikte animasyonlu gizlenir.
- **Arama paleti ve düzen menüsü dar ekranda:** Ctrl+P paleti ve Düzeni özelleştir penceresi tablet/mobil genişlikte kenarlara yaslanır, satırlar dokunmaya uygun yükselir, kısayol ve ayrıntı sütunları en darda gizlenir. Palete kapatma (X) düğmesi eklendi.

### English
#### New features
- **Editor-style file viewer in the Agent Window:** File links in chat, Plan, Completed actions, Files and Changes no longer send you to the editor; they open in a separate pane between the chat and the right panel. Opening several files gives an editor-style tab strip (animated open), side-by-side split and a tab switch effect. A changed file shows the whole code; added lines are green, removed red, with a colored bar on the left and a change ruler on the right (click to jump). The "Changes" view shows only the differences. "Open in editor" keeps the old behavior.
- **Agent Window terminal: "…" menu and side docking:** The terminal toolbar gets a VS Code-style "…" menu: Scroll to Previous/Next Command (Ctrl+↑/↓), Clear Terminal, Run Active File, Run Selected Text, Start Dictation (local whisper; types only, never presses Enter), Go to Recent Directory (Ctrl+G) and Run Recent Command (Ctrl+Alt+R; from commands the agent ran). A new button moves the terminal from the bottom to a right side column that expands sideways; the position is remembered. Disabled rows explain why in a tooltip.
- **Agent Window terminal works like the VS Code panel:** The bottom terminal is now a panel with Terminal and Output tabs. Open several terminals (+), split them side by side (up to 4) and close them one by one; with more than one session a session list appears on the right. A dropdown picks an installed shell profile (PowerShell, CMD, Git Bash, WSL…) and sets the default profile. The Output tab shows the agent's tool calls and results. The panel can be maximized and restored; an exited session can be restarted.
- **Customizations window:** "Open customizations" in the Agents window opens a separate window: Overview, Agents, Skills, Commands, Instructions, Hooks, Tools, MCP servers, Agent plugins, Editor extensions, Canvases and Automations. Everything is read live from real sources (`.claude/`, `.github/`, `CLAUDE.md`, `AGENTS.md`, `*.canvas`, the MCP, plugin and automation stores) and updates by itself when files are added, changed or removed and when you return to the window. It has search, a detail preview, "Open in editor", MCP start/restart and enable/disable switches for plugins and automations.
- **Location menu: environments:** The "This Computer" tab now opens a VS Code-style environment menu: current folder, recent folders, choose folder; then Cloud (Codespaces), GitHub environment (github.dev), Tunnel (soon), WSL distributions (when installed on Windows; opens a folder from inside WSL), SSH and manage remote environments. Only available entries are enabled, platform-specific rows are omitted, and arrow keys navigate.
- **Location tab: This Computer / folder:** In an empty chat, the tab above the input box lets you choose a folder, reopen a recent one, or connect to a remote over SSH. It works in the editor AI panel and in the Agent Window; a folder chosen in the Agent Window also opens in the main window. The "Editor window → Agent Window" sketch now shows in the editor panel too (hidden in narrow panels).
- **Agent Window: SSH inside the window, chat in the center and customizable:** Adding a remote (SSH) connection, connecting, fingerprint approval and folder picking now happen inside the Agent Window instead of redirecting to the IDE; once a folder opens, the main window switches to the same remote workspace. The chat UI was refreshed: the welcome screen shows recent chats as centered cards (pinned first) and the chat manager (search, rename, pin, delete, export) sits in a centered column on top. New **Customize chat** panel: width (narrow/wide/full), text size, spacing, message style (bubble/flat) and 6 accent colors; preferences stay on this device only. Messages, the composer, panels and view switches got springy animations (respecting reduced motion).
- **Agent Window: Automations tab, git status and remote connections:** Automations is now its own view button in the left rail (opens in the center). The Changes tab shows the branch, push/pull gap, a "uncommitted / clean" summary, per-file added/deleted/modified/renamed/conflict state, staged vs not staged, and the last 5 commits. A Remote connections button joined the top bar: it lists saved SSH servers and the active connection (read-only; no address/user/key shown), and "Manage connections" opens the Remote Server dialog in the main window (password and fingerprint approval stay there).
- **Agent Window right panel: Plan, Browser, Terminal, Completed, Automations:** The right panel now has Plan (live steps of the latest agent task, pending approvals), Changes, Files, Browser (localhost/127.0.0.1 only, sandboxed frame; an address found in the terminal is suggested), Terminal (its own local terminal in the workspace), Completed (finished tool calls + automation log) tabs, switched from a separate vertical icon list beside it. Automations live in the left sidebar and are saved agent prompts that run manually, on window open, every 15 min, hourly or daily; they open a normal agent chat and your approval rules apply unchanged. Data stays on this device.
- **Agent Window fast open and settings:** The window is prepared hidden after startup, opens instantly from the button and is hidden when closed. New Settings → AI → Agent Window group: keep ready in the background, always on top, show the title bar button. The first paint no longer waits for the file tree and git status.
- **Live plugin connections:** Plugins are no longer just canned instructions; 3 live connections read real data from the running app on every message: Live Git (branch and changed files), Live MCP tools (servers and tools that are ready now) and a Live folder map. Cards and details show the real status (green/grey dot, counts, the data sent to the model, Refresh); nothing is stored and it only goes to the local model.
- **Agents in a separate window + Plugins:** The robot button in the title bar now opens a separate "Agent Window" window with its own taskbar entry and icon (new Agents logo) on Windows, using the same spring-in animation. A Chat / Agent switch sits in the middle of the top bar and the conversation uses a centered, chat-app style reading column. Open-file, settings and "dock to side panel" requests are forwarded to the main window. New **Plugins** view: 7 built-in plugins (code reviewer, test writer, docs writer, security auditor, simplifier, commit helper, teacher) and up to 12 custom ones; each has on/off, scope (chat/agent/both), level of detail, language, a file pattern and a preview of the instruction sent to the model. Instructions only go to the local model (880-character budget).
- **Agent window:** A floating Agent window opens with a spring animation from the new button next to the AI button (or the command palette). Chat, sessions, tools and MCP run on the same agent engine; a side rail shows the model, autonomy and MCP servers (start/restart). Maximize/restore, dock to side panel, close (X/Esc). On narrow screens it becomes a full-screen sheet and the rail a drawer. It shares the chat store with the side panel, so they never stay open together.

#### Fixes
- **Git counts, SSH and AI events:** Files named like `__proto__` or `..notes.txt` no longer drop out of line counts; unstaged edits in a repo before its first commit are counted too. When both windows connect over SSH at once, the fingerprint prompt goes to the window that started the connection. A prewarmed, hidden Agent Window no longer swallows AI replies from the main window.
- **Welcome diagram fits short windows:** The diagram now scales with the height of its area (82% under 270 px, 66% under 210 px) and hides when very short; top clipping and overlap with the composer are gone. The title always stays visible.
- **Terminal dropdowns now fit the screen:** The profile and "…" menus were mis-measured during their entry animation and overflowed the bottom edge; they now position by real height, re-place on resize and scroll internally when taller than the window.
- **Menus no longer get cramped in short windows:** Thinking and model menus cap at 42% height; below 760 px window height descriptions hide and rows tighten.
- **Dropdown menus no longer overlap:** Only one of the thinking, model and location menus stays open; the model menu is capped at 340 px instead of full width and all menus scroll within 45% height (windowed overflow fixed).
- **Instant folder switching:** Switching to a recent folder now updates the header, the AI panel on the right and the file tree immediately; the tree loads in the background and a failure rolls back to the previous folder.
- **github.dev URL path escape:** repo names with parts like `..` are now rejected. The AI-button CSS test counted later sections by mistake; its bounds were fixed.
- **Sidebar open animation:** Content now mounts in the same frame on open (no one-frame delay or double motion) and stays until the width animation ends on close; the card fades in with a short delay and the shell no longer forces neighbouring layout.
- **Agent Window button without a folder:** The Agent Window button in the title bar is now hidden while no folder is open (welcome screen).
- **Hidden folders in the Agent Window file tree:** Hidden/untracked folders such as `.git`, `.claude`, `node_modules` and those starting with `@` now load and show their contents when opened (dimmed, spinner while loading, "Empty folder" when empty). The chevron rotates smoothly.
- **Agent Window layout and responsiveness:** The top bar is now a three-column grid and only empty filler is draggable (sidebar buttons are clickable); the file tree shows real file-type icons, long names are shortened keeping the extension and the right panel no longer overflows; on narrow windows drawers close after a choice and opening one closes the other; folder names are found correctly on Windows paths.
- **Agent file path check:** Valid file names starting with `..` such as `..a.txt` are no longer wrongly treated as outside the folder; `../x` escapes are still blocked.
- **Palette X clickable over the title bar:** While the palette or Customize Layout is open the title bar drag region is disabled, so the X and all buttons overlapping it are clickable in fullscreen and browser views too.
- **Search palette X was not clickable:** In fullscreen and browser views the title bar drag region swallowed clicks on the palette; the palette and its backdrop are now no-drag, so X and all clicks work.
- **Settings in narrow windows:** Theme cards and rows stack based on the content width, fixing the squeeze and overflow (320–1100 px, all categories tested); the close button is always at the top right.
- **Right panel in narrow windows:** The AI/preview panel docks beside the editor when there is room and overlays it otherwise; overlay mode gets a backdrop (click outside to close) and the edge-line overflow is gone.
- **Same title-bar sizing in every mode:** In full screen and the browser the title-bar buttons, menu and window buttons use the slim windowed sizing; the minimize/maximize/close buttons get width-responsive spacing.
- **Title-bar buttons smaller in full screen:** In full screen and the browser the top-right buttons and window buttons are smaller, with equal spacing above, below and at the sides.
- **Title-bar button group overflow:** Added spacing between the gray button groups and the inset, rounded window buttons and the outer frame; spacing between the gray button group and the outer frame; compact size is now detected correctly when leaving full screen.
- **Title bar right group alignment:** The Open folder button sat flush against the left edge of the top-right frame; padding was added to the group.

#### Improvements
- **Syntax colors in the file viewer:** Opened code is now colored by language (keywords, strings, numbers, types, functions, tags, comments); colors come from theme variables, so they follow the dark/light theme. Indent guides follow the file's indent step and tabs line up; a wrap-lines button and a language label were added. In a changed file, removed lines are colored with the old version's syntax too.
- **Welcome diagram is now two independent live cards:** In the Editor window code lines get typed and the caret blinks, files are clickable; in the Agent Window the request and plan steps complete in turn and the progress bar fills. Cards tilt in 3D on hover and a data pulse travels along the arrow on click; each runs on its own timer.
- **Right panel header is now a dropdown:** Click it to open the Plan, Changes, Files and Browser list with the active one checked; the ✕ on the right ("Close") closes the panel.
- **"More" opens instantly, terminal lists fit:** Hovering "More" in Customizations pre-starts the scan and rows slide in sequentially. Terminal and other dropdown menus tighten to fit short windows. The close ✕ in the right panel header was removed (close the panel from the activity bar).
- **Narrower chat column and a live welcome diagram:** In windowed mode the chat and composer stay within 82–88% width. The Editor window → Agent Window diagram is larger and richer (Chat/Files/Terminal panes); it grows on hover, highlights panes on click, and cycles by itself.
- **Terminal and list transitions, more responsive window:** The bottom/side terminal fades and slides when opening or closing; the Chats and Done lists in the left rail expand and collapse smoothly. The chat column narrows in windowed mode and rails size progressively by container width (reduced motion respected).
- **Bottom terminal spans under the right panel too:** When opened, the terminal now spans the full width BELOW both the chat and the right panel (Files/Changes), like VS Code; the right panel gets shorter and scrolls inside.
- **Agent Window: sidebar icon and bottom terminal:** The right panel button in the top bar now uses a sidebar icon. A new Terminal button next to it opens a terminal that slides down below the chat; the session survives closing and reopening. Terminal is no longer a right panel tab.
- **Agent Window button always visible:** The Agent Window button in the title bar no longer requires an open folder; it shows and opens without one. It can still be hidden in settings.
- **Agent Window side bar, editor style:** The icon list on the right now works like the VS Code activity bar: larger, clearer icons, a side indicator and accent icon on the active tab, a divider before Browser/Terminal and a changes badge. The panel header looks like an editor side bar title (icon, uppercase title, count, close button), and content fades in when you switch tabs.
- **Agent Window: top bar and left rail merged:** The left rail is no longer a separate card; it shares the top bar's dark gray surface (one L-shaped surface). When the rail opens or closes, the chat card grows to take its place. In narrow windows the rail is still a card-style drawer.
- **Agent Window detached-card layout:** The window is now split into separate rounded cards on a dark gray backdrop (left rail, chat, right panel, icon list); corners are larger (cards 14 px, window 18 px) and buttons rounder. Each card has a faintly lit top edge (a flat "reflection", no gradient) that strengthens on hover; the chat and icon cards glide in one after another, and rail gaps close with the rail. Works in the light theme too and respects reduced motion.
- **Customizations: "More" list:** Under Settings in the left rail, a collapsible "More" section lists every customization type (agents, skills, commands, instructions, hooks, tools, MCP, extensions, canvases, automations), most items first, with the count shown faintly beside each. Clicking a row opens the window on that type. The state is remembered; no files are read while the list is closed.
- **More prominent sidebar headers:** The Chats and Finished actions headers now have accent-colored icons, larger medium-weight text, an accent count badge, the chevron on the right and a hover background.
- **Location tab split into two buttons:** "This Computer" (environments: WSL, SSH, cloud) and the folder button (open folder, recent folders, pick folder) are now separate buttons with separate menus.
- **Collapsible Chats and Completed actions in the left rail:** Click the header to collapse; a count badge shows; the state is remembered. Completed actions start collapsed (less space).
- **Simpler, agent-based Agent Window:** The Chat/Agent switch is gone; the "New chat" top bar is hidden in an empty chat; quick-step chips such as "Build and fix" were removed. Completed actions moved from the right tab to the left sidebar. When the folder changes, the right panel switches to the Files tab and shows the new project's files.
- **Agent Window welcome layout:** An empty chat shows the "Editor window → Agent Window" sketch on top, the "Let’s cook" title below it, and a "This Computer / folder" tab above the input box.
- **Agent Window: "Editor window → Agent Window" sketch:** An empty chat shows a small, plain diagram below the input box (not above it).
- **Agent Window: top welcome removed:** The "Let’s cook" title, logo and recent-chat cards are gone; the chat sits alone in the center.
- **Simpler empty chat:** An empty session shows a centered "What’s the move?" title with the input box below it; quick-suggestion cards were removed.
- **Sidebar open/close animation:** The left and right strips in the Agent Window close with width + fade + a slight slide on wide windows without squashing content, and rows float in one by one when it opens. On narrow windows they slide in like drawers with a softly fading backdrop. Pressed buttons are highlighted.
- **Agent window moved to the VS Code Agents layout:** Full-area, three columns: New session, Chats (click to open), a Get started checklist and Customizations (overview, MCP servers, settings) on the left; a "Let's cook" welcome (Editor → Agents window diagram with an animated dashed arrow) above the chat box in the middle; Changes (git) and Files tabs on the right, where a click opens the file in the editor. Panels animate in and out and become drawers on narrow screens.
- **AI and agent buttons split from the search pill:** In the title bar they now sit next to the search pill as two separate capsules, not attached to it (like VS Code). On hover or focus the label ("Open in Agents", etc.) springs open and the icon turns; they hide with animation together with the "AI button" setting.
- **Search palette and layout menu on narrow screens:** The Ctrl+P palette and Customize Layout window hug the edges at tablet/mobile widths, rows grow to touch size, and shortcut/detail columns hide at the narrowest. The palette gets a close (X) button.

## 1.20.1 - 07.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Bağımlılıklar güncellendi:** lucide-react 1.85.0 → 1.87.0, material-icon-theme 5.40.0 → 5.41.0.

### English
#### Improvements
- **Dependencies updated:** lucide-react 1.85.0 → 1.87.0, material-icon-theme 5.40.0 → 5.41.0.

## 1.20.0 - 07.12.2026
<!-- level: minor -->
### Türkçe
#### Düzeltmeler
- **Başlık sağ grubu hizası:** Klasör aç düğmesi sağ üstteki çerçevenin sol kenarına yapışıyordu; gruba iç boşluk eklendi.

#### İyileştirmeler
- **Düzeni özelleştir penceresi daha canlı:** Pencere yaylanarak açılıp yumuşakça kapanır, satırlar sırayla belirir, seçili satırda vurgu şeridi ve tik işaretinde pop animasyonu var; "azaltılmış hareket" ayarına uyar.
- **Pasif satırlar koyu, YZ düğmesi yumuşak kapanır:** Düzeni özelleştir'de erişime kapalı satırlar artık koyu ve vurgusuz görünür. Başlıktaki yapay zekâ düğmesi kapatılırken genişliği, belirginliği ve simgesiyle birlikte küçülerek kaybolur, açılırken geri gelir.
- **Arama kutusu ve YZ düğmesi yenilendi:** Başlıktaki hap üzerine gelince kenarlığı vurgu rengine döner, odakta halka çıkar, basınca hafifçe çöker. Arama simgesi yaylanarak büyür, geniş pencerede Ctrl P ipucu görünür. YZ düğmesi hover/basma/açık durumlarında yumuşak mavi dolgu ve simge hareketi alır.
- **Arama hapı inceldi, panel ve palet animasyonlu:** Başlıktaki arama kutusu ve YZ düğmesi normal yüksekliğe indi. Arama kutusuna basınca komut paleti hapın bulunduğu yerden yanlara ve aşağı genişleyerek açılır, kenarlığı belirgindir. YZ ve önizleme paneli sağ kenardan kayarak girer.
- **Boş ekran geçişi:** Proje açık değilken ortadaki logo ve düğmeler, yapay zekâ ya da önizleme paneli açılıp kapanınca yeni ortaya süzülür; açılışta öğeler sırayla belirir.
- **Düzeni özelleştir arka planı açık:** Pencere açıkken arka plan bulanıklaşmaz ve karartılmaz; arkadaki uygulamaya tıklayabilirsin. Kapatmak için Esc ya da X.

### English
#### Fixes
- **Title bar right group alignment:** The Open folder button sat flush against the left edge of the top-right frame; padding was added to the group.

#### Improvements
- **Livelier Customize layout dialog:** It springs open and fades out smoothly, rows appear in sequence, the selected row gets an accent bar and checkmarks pop in; respects "reduce motion".
- **Dark disabled rows, smoother AI button hide:** Unavailable rows in Customize layout now look dark and without highlight. The title bar AI button shrinks, fades and spins its icon away when turned off, and returns the same way.
- **Refreshed search box and AI button:** The title bar pill's border turns to the accent on hover, shows a ring on focus and dips slightly on press. The search icon springs larger, and a Ctrl P hint shows on wide windows. The AI button gets a soft blue fill and icon motion on hover, press and active.
- **Slimmer search pill, animated panel and palette:** The title bar search box and AI button are back to a normal height. Clicking search expands the command palette from the pill sideways and down with a clear border. The AI and preview panels slide in from the right edge.
- **Empty screen transition:** With no project open, the centered logo and buttons glide to the new center when the AI or preview panel opens or closes, and items fade in one after another.
- **Customize layout keeps the background clear:** The background is no longer blurred or dimmed while the dialog is open, and you can click the app behind it. Close with Esc or X.

## 1.19.13 - 07.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Biçimlendirme daha hafif yüklenir:** Prettier iş parçacığı tek 1,3 MB dosya yerine dil başına küçük parçalara bölündü; ilk biçimlendirme daha az veri indirir.
- **Başlık sadeleşti:** Düzeni özelleştir düğmesinin yanındaki yapay zekâ düğmesi kaldırıldı; panel Ctrl+Shift+L ile açılır.

### English
#### Improvements
- **Formatting loads lighter:** The Prettier worker is split into small per-language chunks instead of one 1.3 MB file, so the first format downloads less.
- **Simpler title bar:** The AI button next to Customize layout was removed; the panel still opens with Ctrl+Shift+L.

## 1.19.12 - 07.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Tam ekran çalışır:** Masaüstü uygulamada F11 ve Düzen menüsündeki Tam ekran, ana süreçte reddedilen `fullscreen` izni yüzünden açılmıyordu; izin yalnız uygulamanın kendi penceresi için verildi.

### English
#### Fixes
- **Full screen works:** In the desktop app, F11 and the Layout menu Full screen did not open because the main process denied the `fullscreen` permission; it is now granted to the app window only.

## 1.19.11 - 07.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Düzeni özelleştir:** Başlık çubuğundaki yeni düğme (ve Görünüm menüsü/komut paleti) VS Code gibi çalışma alanını tek yerden ayarlar: kenar çubuğu konumu, kenar çubuğu, etkinlik çubuğu, durum çubuğu, terminal ve yapay zekâ paneli, varsayılana dön.

#### İyileştirmeler
- **Yapay zekâ düğmesi gizlenebilir:** Başlıktaki yapay zekâ düğmeleri Düzeni özelleştir menüsünden veya Ayarlar > Görünüm'den kapatılabilir; panel Ctrl+Shift+L ile yine açılır.

### English
#### New features
- **Customize layout:** A new title-bar button (also in the View menu and command palette) tunes the workspace in one place like VS Code: sidebar position, sidebar, activity bar, status bar, terminal and AI panel, reset to default.

#### Improvements
- **AI button can be hidden:** The AI buttons in the title bar can be turned off from Customize layout or Settings > Appearance; the panel still opens with Ctrl+Shift+L.

## 1.19.10 - 06.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Gezgin gizli klasörleri gösterir:** `node_modules`, `.git`, `.venv`, `dist` gibi klasörler ve `.gitignore` ile takip dışı kalanlar artık ağaçta soluk görünür; içine bakınca (`@types`, `@scope` dahil) yüklenir.

#### Belgeler
- **Obsidian kasası:** Depo kökü Obsidian'da kasa olarak açılabilir: hazır ayarlar (`.obsidian/`), grafik renkleri, gizli dosyalar hariç her şey görünür ve `npm run obsidian:check` denetimi.

### English
#### Fixes
- **Explorer shows hidden folders:** folders such as `node_modules`, `.git`, `.venv`, `dist` and anything ignored by `.gitignore` now appear dimmed in the tree; opening them (including `@types`, `@scope`) loads their contents.

#### Documentation
- **Obsidian vault:** The repo root can be opened as an Obsidian vault: ready-made settings (`.obsidian/`), graph colors, excluded folders and the `npm run obsidian:check` check.

## 1.19.9 - 06.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Yenilikler karşılaması:** Uygulama güncellendikten sonra ilk açılışta "Yenilikler" penceresi açılır: yeni sürüm, atladığın sürümlerin notları ve kısayollar. Notlar uygulamanın içinde gelir (ağ isteği yok); Ayarlar → Hakkında'dan kapatılabilir.

### English
#### New features
- **What's new welcome:** After an update, the first launch opens a "What's new" window with the new version and the notes of any versions you skipped. Notes ship inside the app (no network request); it can be turned off in Settings → About.

## 1.19.8 - 06.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **CI kararlılığı:** SSH/SFTP testi, ssh2'nin nadiren ürettiği geçersiz anahtar yüzünden zaman zaman kırılıyordu; geçerli anahtar çıkana dek yeniden denenir.
- **Donma ve sahte hata sayısı:** Prettier artık ayrı bir Web Worker'da çalışır; büyük dosyada arayüz kilitlenmez. Monaco'nun proje türlerini göremeyen anlamsal denetimi kapatıldı: VS Code'da olmayan 48 sahte hata (App.tsx, gitFormatOnly.ts) sayaçta görünmez, sözdizimi hataları görünmeye devam eder.
- **Dışarıdan düzenlemede donma:** Başka bir araç (ör. Claude) dosyaları sürekli değiştirirken editörün bir süre sonra kilitlenmesi giderildi; Git durumu yenilemesi saniyede en çok bir kez çalışır ve "yalnız biçim farkı" Prettier denetimi 2,5 sn'de bir, en çok 5 dosya ve 0,3 sn bütçeyle yapılır.
- **Donma giderildi:** Büyük bir dosya (ör. `App.tsx`) değişince arayüzün birkaç saniye donması düzeltildi; "yalnız biçim farkı" denetimi artık 40 KB üstü dosyalara uygulanmıyor ve iki sürüm arka arkaya, arayüze nefes vererek biçimlendiriliyor.

### English
#### Fixes
- **CI stability:** The SSH/SFTP test occasionally broke on an invalid key generated by ssh2; it now retries until the key is valid.
- **Freeze and fake error count:** Prettier now runs in a separate Web Worker, so large files no longer lock the UI. Monaco's semantic check, which cannot see project types, is off: the 48 fake errors (App.tsx, gitFormatOnly.ts) that VS Code does not show are gone from the counter; syntax errors still show.
- **Freeze during external edits:** The editor locking up after a while when another tool (e.g. Claude) keeps changing files is fixed; Git status refresh runs at most once a second and the "format-only" Prettier check runs once per 2.5 s with at most 5 files and a 0.3 s budget.
- **Freeze fixed:** The UI no longer freezes for a few seconds when a large file (e.g. `App.tsx`) changes; the "format-only change" check now skips files over 40 KB and formats the two versions one after the other, yielding to the UI.

## 1.19.7 - 06.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Sessiz güncelleme:** "İndir ve güncelle" artık VS Code gibi çalışır: ilerleme çubuğu dolunca kurulum sihirbazı açılmadan arka planda tamamlanır ve editör yeni sürümle kendiliğinden açılır. Kaydedilmemiş değişiklikler taslak olarak geri yüklenir.

#### Belgeler
- **Gizlilik:** Akıllı karşılamanın hukuki dayanağı (meşru menfaat, KVKK m. 5/2-f) gizlilik bildirimine yazıldı.

### English
#### Improvements
- **Silent update:** "Download and update" now works like VS Code: when the progress bar fills, the install finishes in the background without the installer wizard and the editor reopens on the new version by itself. Unsaved changes are restored from drafts.

#### Documentation
- **Privacy:** The legal basis of the smart welcome (legitimate interest, KVKK Art. 5/2-f) was added to the privacy notice.

## 1.19.6 - 06.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Akıllı karşılama:** Karşılama sayfasında kullanımına göre sıralanan öneri kartları, "Fark ettiklerim" bilgi satırları ve algoritmaların (sık-yakın, sıradaki adım tahmini, günün saati) canlı durumu. Tamamen bu cihazda çalışır, yalnız özellik adı ve zaman saklanır; tek tıkla silebilir ya da kapatabilirsin.

### English
#### New features
- **Smart welcome:** The welcome page now shows suggestion cards ranked by your usage, "What I noticed" insights and the live state of the algorithms (frequent and recent, next-step prediction, time of day). It runs entirely on this device and stores only the feature name and time; you can delete it or turn it off in one click.

## 1.19.5 - 06.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Açılış ölçümü:** Ölçüm bayrağı Chromium'un iz kaydı bayrağıyla çakışıp `chrome.pftrace` dosyası üretiyordu; bayrak `--nova-perf` oldu. Sertleştirme testindeki etkisiz denetimler düzeltildi.

### English
#### Fixes
- **Startup timing:** The timing flag clashed with Chromium's tracing flag and produced a `chrome.pftrace` file; it is now `--nova-perf`. Ineffective checks in the hardening test were fixed.

## 1.19.4 - 06.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Hız ve güvenlik:** Arama klasör gezintisi eşzamanlı; kapanış en geç 3 sn'de biter; paketli uygulamada kod önbelleği açılışı hızlandırır; her IPC kanalı yalnız ana pencereden kabul edilir; çerez şifreleme açıldı. Yerel açılış süresi ölçümü (`NOVA_PERF=1`) ve performans bütçesi eklendi.

#### Belgeler
- **Kod düzeni:** AI ve MCP motorları davranış değişmeden alt modüllere bölündü; satır içi tamamlama motoru ayrı modüle alındı.

### English
#### Improvements
- **Speed and security:** Search folder walking is now concurrent; shutdown finishes within 3 s; a code cache speeds up startup in the packaged app; every IPC channel is accepted only from the main window; cookie encryption is on. Added local startup timing (`NOVA_PERF=1`) and a performance budget.

#### Documentation
- **Code layout:** The AI and MCP engines were split into submodules with no behaviour change; the inline completion engine moved to its own module.

## 1.19.3 - 06.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Paketleme:** MCP, ağ koruması, test çalıştırma, AI arama ve çökme günlüğü modülleri kurulum paketine girmiyordu; paket dosya listesi tek kurala bağlandı, eksik modül kalmıyor.
- **Çökme günlüğü:** Uygulama kapanırken ya da dışarıdan sonlandırılırken (görev yöneticisi, oturum kapatma) yanlışlıkla "çökme" kaydı yazılmıyor.

#### İyileştirmeler
- **Daha hızlı açılış:** Ana JS paketi 658 KB'tan 286 KB'a indi; dil metinleri ve eşzamanlı çalışma kitaplıkları ayrı parçalara bölündü, önbellek ömrü uzadı.

#### Belgeler
- **Kod düzeni:** Electron modülleri `electron/<konu>/` klasörlerine taşındı.

### English
#### Fixes
- **Packaging:** The MCP, network guard, test runner, AI search and crash log modules were missing from the installer package; the packaged file list now follows a single rule so no module is left out.
- **Crash log:** No false "crash" entry is written when the app is closing or is terminated externally (task manager, logoff).

#### Improvements
- **Faster startup:** The main JS bundle shrank from 658 KB to 286 KB; UI texts and collaboration libraries are split into separate chunks, so caching lasts longer.

#### Documentation
- **Code layout:** Electron modules moved into `electron/<topic>/` folders.

## 1.19.2 - 06.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Çökme günlüğü:** Uygulama çökerse veya beklenmedik hata verirse kısa bir kayıt yalnız bu cihazda tutulur; Ayarlar → Hakkında'dan kopyalayabilir ya da silebilirsin. Hiçbir yere gönderilmez, kişisel veri içermez.

#### Belgeler
- **Kalite otomasyonu:** Duman testi 8 dil ve 3 pencere boyutunda koşuyor; sağlık izleme ve kalite taraması bulguları skorlu tek öncelik listesinde topluyor.
- **Arayüz duman testi:** `npm run smoke:ui` derlenmiş uygulamayı gizli bir pencerede açıp çökme, konsol hatası ve boş arayüz arar; günlük kalite taramasına bağlandı.
- **Wiki ve belge otomasyonu:** Özellik değişince `docs/wiki/` ve `AGENT.md` Durum notu otomatik istenir; `docs/wiki/` main'e girince GitHub Wiki'ye otomatik yayınlanır.
- **Wiki kaynağı:** `docs/wiki/` altında kurulum, yerel yapay zekâ, editör, terminal, Git, asistan, kısayollar, gizlilik ve SSS sayfaları (TR + EN) eklendi.

### English
#### New features
- **Crash log:** If the app crashes or hits an unexpected error, a short record is kept on this device only; copy or delete it in Settings → About. It is never sent anywhere and contains no personal data.

#### Documentation
- **Quality automation:** The smoke test now runs across 8 languages and 3 window sizes; health monitoring and the quality sweep collect findings into one scored priority list.
- **UI smoke test:** `npm run smoke:ui` opens the built app in a hidden window and checks for crashes, console errors and an empty UI; it is part of the daily quality sweep.
- **Wiki and docs automation:** Feature changes now prompt for `docs/wiki/` and an `AGENT.md` status note; `docs/wiki/` is published to the GitHub Wiki automatically when it lands on main.
- **Wiki source:** added installation, local AI, editor, terminal, Git, assistant, shortcuts, privacy and FAQ pages (TR + EN) under `docs/wiki/`.

## 1.19.1 - 05.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Bağımlılık güvenliği:** Derleme araçlarındaki `glob` açığı (Dependabot #4) giderildi; `@electron/asar` ve `rimraf` güncel sürüme sabitlendi, `npm audit` 0 açık gösteriyor.

### English
#### Fixes
- **Dependency security:** Fixed the `glob` vulnerability in build tooling (Dependabot #4); `@electron/asar` and `rimraf` are pinned to current releases, `npm audit` reports 0 issues.

## 1.19.0 - 05.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Akıllı ve AI arama:** Arama sekmesine Tam / Akıllı / AI modları eklendi (kayan seçici). Akıllı mod sorguyu terimlere böler (camelCase/snake, Türkçe→İngilizce, eş anlamlılar), tek geçişte arar ve dosyaları ilgi sırasına dizer (idf, kapsam, satır yakınlığı, dosya adı, sık açılan dosyalar; kilit/dist/belge cezalı). AI modu doğal dil sorusunu **yerel Ollama** ile arama terimlerine çevirir (Enter); yalnız sorgu metni bu bilgisayardaki modele gider, kod/yol gitmez. Terimler tek dokunuşla açılıp kapanır, sorgu türüne göre ipuçları (regex, tam sözcük, AI) ve son aramalardan bulanık öneri çıkar, sonuçlarda ilgi göstergesi, dosya adı eşleşmeleri ve "+n satır daha" vardır.
- **Akıllı Gezgin:** Gezginde yeni "Önerilen" bölümü: sık ve yakın açtığın, birlikte açtığın ve Git'te değişen dosyalar her çalışma alanı için yerel olarak puanlanıp önerilir (veri cihazdan çıkmaz). Filtre artık bulanık eşleşir (örn. `ftree` → FileTree) ve eşleşen harfleri vurgular.
- **Bağlantı noktaları (Ports) sekmesi:** Terminal panelinde bu bilgisayarda dinleyen portlar süreç adı ve "yalnız bu bilgisayar / ağa açık" bilgisiyle listelenir; ara, tarayıcıda aç, adresi kopyala, onaylı süreç sonlandır

#### Düzeltmeler
- **Geliştirme konsolu hataları:** Arama bileşeni yalnız bileşen dışa aktarıyor (Hızlı Yenileme tam geçersiz kılma uyarısı bitti); AI iptal çağrısı artık her tuş vuruşunda değil yalnız çalışan AI isteği varken yapılır ve eski ana süreçte hata vermez.
- **Geliştirme modunda donma:** `npm run electron:dev` sırasında dosyalar değişince (otomatik commit, ajan çalışma ağaçları, belge güncellemeleri) arayüz takılıyordu; dev sunucusu ve dosya izleyici artık `.claude/worktrees`, `dist`, `docs`, `.md` gibi kaynak dışı yolları izlemiyor.
- **Gezgin menüsü:** Üç nokta düğmesine menü açıkken tekrar basınca menü kapanıyor (önceden kapanıp yeniden açılıyordu).
- **Gereksiz hata günlüğü:** `.nova/tasks.json` yoksa ana süreç artık "Dosya okunamadı" hatası basmıyor (isteğe bağlı dosya okuma)

#### İyileştirmeler
- **Kenar çubuğu bölümleri:** Ortak açılır bölüm bileşeni (`SidebarSection`) eklendi: yumuşak açılıp kapanır, durumu hatırlar, eylemleri klavye odağında da görünür. MCP sunucuları, Arama'daki son aramalar ve dosya eşleşmeleri bunu kullanır. Git'te bölüm eylemleri odakta görünür ve commit alanı genişliğe göre büyür; Eklentiler ayrıntı tablosu dar genişlikte tek sütuna, Hata Ayıklama araç çubuğu satır sarmaya geçer.
- **Duyarlı kenar çubuğu:** Tüm paneller (Gezgin, Arama, Git, Eklentiler, MCP) kenar çubuğunun genişliğine (180–560 px) göre uyum sağlar: dar genişlikte başlıklar ve araç düğmeleri küçülür, Arama'nın mod seçici yalnız simge gösterir ve klasör yolları gizlenir; genişleyince etiketler, klasör yolları ve iki satıra kadar sarılan sonuç satırları görünür. Kenar çubuğu tutamacı çift tıkla varsayılan genişliğe döner ve ok tuşlarıyla (Shift: hızlı) boyutlandırılır.
- **Arama sekmesi:** Yeniden tasarlandı: seçenekler girişin altına alındı (dar kenar çubuğunda taşma ve sıkışma giderildi), yuvarlatılmış alanlar, kademeli giriş ve yumuşak geçişler, eşleşen metin vurgusu, daraltılabilir dosya grupları ve sayaçlar, ok tuşlarıyla sonuçlar arasında gezinme, boş aramada son aramalar (yalnız bu cihazda saklanır).
- **Panel sekmeleri:** Ok tuşları, Home ve End ile sekmeler arası gezinme; dar panelde etkin sekme görünür alana kayar
- **Test paneli geçişleri:** Görünüm değişimi, yeni koşu ve test satırları yumuşak belirir; hover geçişleri sade

### English
#### New features
- **Smart and AI search:** The Search tab gets Exact / Smart / AI modes (sliding switch). Smart mode splits the query into terms (camelCase/snake, Turkish→English, synonyms), searches in one pass and ranks files by relevance (idf, coverage, line proximity, file name, frequently opened files; lock/dist/docs penalised). AI mode turns a plain-language question into search terms with **local Ollama** (Enter); only the query text goes to the model on this computer, never code or paths. Terms can be toggled with one tap, hints appear by query type (regex, whole word, AI), recent searches are suggested fuzzily, and results show a relevance indicator, file-name matches and "+n more lines".
- **Smart Explorer:** New "Suggested" section in the Explorer: files you open often or recently, open together, or changed in Git are scored locally per workspace and suggested (data never leaves the device). The filter is now fuzzy (e.g. `ftree` → FileTree) and highlights matched letters.
- **Ports tab:** The terminal panel lists ports listening on this computer with process name and "this computer only / exposed to the network"; filter, open in browser, copy address, stop process with confirmation

#### Fixes
- **Dev console errors:** The Search component now exports only components (no more Fast Refresh invalidation warning); the AI cancel call is made only while an AI request is running, not on every keystroke, and no longer errors against an older main process.
- **Freeze in dev mode:** During `npm run electron:dev` the UI could stall when files changed (auto-commit, agent worktrees, doc updates); the dev server and file watcher now skip non-source paths such as `.claude/worktrees`, `dist`, `docs` and `.md` files.
- **Explorer menu:** Pressing the three-dots button while its menu is open now closes it (it used to close and reopen).
- **Needless error log:** a missing `.nova/tasks.json` no longer prints a "Dosya okunamadı" error in the main process (optional file read)

#### Improvements
- **Sidebar sections:** Added a shared collapsible section component (`SidebarSection`): smooth open/close, remembers its state, actions also appear on keyboard focus. MCP servers and Search's recent searches and file matches use it. In Git, section actions show on focus and the commit box grows with the width; the Extensions detail table becomes one column when narrow, and the Debug toolbar wraps.
- **Responsive sidebar:** All panels (Explorer, Search, Git, Extensions, MCP) adapt to the sidebar width (180–560 px): at narrow widths headers and toolbar buttons shrink, Search's mode switch shows icons only and folder paths are hidden; when widened, labels, folder paths and result lines wrapping up to two lines appear. The sidebar handle resets to the default width on double-click and can be resized with the arrow keys (Shift: faster).
- **Search tab:** Redesigned: options moved below the input (fixes overflow and cramping in a narrow sidebar), rounded fields, staggered entrance and smooth transitions, match highlighting, collapsible file groups with counts, arrow-key navigation between results, and recent searches on an empty query (stored on this device only).
- **Panel tabs:** Arrow keys, Home and End move between tabs; the active tab scrolls into view in a narrow panel
- **Test panel transitions:** view switches, new runs and test rows fade in softly; hover transitions stay minimal

## 1.18.6 - 04.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Terminal paneli:** Panel artık editör kartının kenarlarına yapışık; yalnız üst köşeleri yuvarlatılmış, alt köşeleri editör kartının yarıçapını izliyor. Etkin sekme kutusu dikeyde tam ortalandı.

### English
#### Improvements
- **Terminal panel:** The panel is now flush with the editor card's edges; only its top corners are rounded, and its bottom corners follow the editor card's radius. The active tab box is now vertically centered.

## 1.18.5 - 04.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Terminal paneli:** Sekme çubuğu koyulaştı, panel yuvarlatılmış bir çerçeve içine alındı; etkin sekme yuvarlatılmış bir zeminle vurgulanır.
- **Terminal sekmesi:** Etkin sekmenin köşe yarıçapı çerçeveyle iç içe uyumlu hale getirildi, sıkışma giderildi.
- **Terminal sekmesi:** Üzerine gelince oluşan çift zemin kaldırıldı; sekme geçişinde görüntü bozulmuyor. Terminal çerçevesinin üst çizgisi kaldırıldı, panel editörden yuvarlatılmış bir çerçeveyle ayrılıyor.

### English
#### Improvements
- **Terminal panel:** The tab bar is darker, the panel sits inside a rounded frame, and the active tab is highlighted with a rounded background.
- **Terminal tab:** The active tab's corner radius now nests evenly inside the frame, with no cramping.
- **Terminal tab:** Removed the double background that appeared on hover, so tab switching no longer looks broken. The panel's top border is gone; the rounded frame now separates it from the editor.

## 1.18.4 - 04.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Panel sekmeleri VS Code gibi:** Düz metin sekmeler, aralarında ince ayraç, etkin sekmenin altında sekmeler arasında kayan vurgu çizgisi; simgeler yalnız dar panelde görünür

### English
#### Improvements
- **VS Code-style panel tabs:** Flat text tabs with thin separators and a sliding accent underline under the active tab; icons only show in a narrow panel

## 1.18.3 - 04.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Gereksiz hata günlüğü:** `.nova/tasks.json` yoksa ana süreç artık "Dosya okunamadı" hatası basmıyor (isteğe bağlı dosya okuma)

#### İyileştirmeler
- **Test paneli geçişleri:** Görünüm değişimi, yeni koşu ve test satırları yumuşak belirir; hover geçişleri sade

### English
#### Fixes
- **Needless error log:** a missing `.nova/tasks.json` no longer prints a "Dosya okunamadı" error in the main process (optional file read)

#### Improvements
- **Test panel transitions:** view switches, new runs and test rows fade in softly; hover transitions stay minimal

## 1.18.2 - 04.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Testi yapay zekâ ile düzelt:** Test sekmesinde başarısız test varsa "Yapay zekâ ile düzelt" düğmesi hatayı asistana (klasör açıksa Ajan modunda) gönderir; `/test` komutu testleri Test sekmesinde çalıştırır

### English
#### New features
- **Fix tests with AI:** when a test fails, the Test tab's "Fix with AI" button sends the failure to the assistant (Agent mode when a folder is open); the `/test` command runs tests in the Test tab

## 1.18.1 - 04.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Test sekmesinde canlı sonuçlar:** "Testleri çalıştır" (palet ve Çalıştır menüsü) artık terminale yazmaz; alttaki Test sekmesinde test satırları, sayaçlar, ilerleme ve süre gerçek zamanlı akar. Durdur, yeniden çalıştır, kaydedince yeniden çalıştır, başarısız testin ayrıntısı ve çıktı görünümü var

#### Düzeltmeler
- **Paket uyarıları (#308):** TS/TSX biçimlendirme `babel-ts` ile yapılır; 2 MB'lık Prettier TypeScript eklentisi artık yüklenmez

### English
#### New features
- **Live results in the Test tab:** "Run tests" (palette and Run menu) no longer types into the terminal; the bottom Test tab streams test lines, counters, progress and time in real time. Includes stop, run again, re-run on save, failure details and an output view

#### Fixes
- **Bundle warnings (#308):** TS/TSX formatting uses `babel-ts`; the 2 MB Prettier TypeScript plugin is no longer loaded

## 1.18.0 - 04.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Hata ayıklama paneli yenilendi:** Bölümler akıcı açılıp kapanır, durumları sonraki açılışta korunur; "Tümünü aç/kapat" eklendi
- **İzleme (watch) listesi:** İfadeler duraklayınca otomatik güncellenir; değerlendirme yan etkisizdir (değişken atayamaz, fonksiyon çağıramaz)
- **Yapay zekâ ile açıkla:** Hata ayıklamada ve başarısız testlerde yerel modelle kısa neden/çözüm analizi; bağlam bu bilgisayardan çıkmaz, gizli değerler maskelenir

#### Düzeltmeler
- **Sohbet listesindeki düğmeler çalışıyor:** Sabitle, kategori, yeniden adlandır, dışa aktar ve sil düğmelerine basınca tıklama kayboluyordu (başlık çubuğu basma anında küçülüp düğmeleri kaçırıyordu). Aynı hata AI yazı kutusunda ve üst çubuktaki arama/AI grubunda da giderildi; yeniden olmasın diye koruma testi eklendi.

### English
#### New features
- **Debug panel redesigned:** Sections expand and collapse smoothly and remember their state; "Expand/Collapse all" added
- **Watch list:** Expressions refresh automatically on pause; evaluation is side-effect free (no assignments or function calls)
- **Explain with AI:** Short cause/fix analysis with a local model for debugging and failing tests; context never leaves this computer and secrets are masked

#### Fixes
- **Chat list buttons work again:** Pin, category, rename, export and delete lost the click (the header shrank while pressed and the buttons slipped away). The same bug is fixed in the AI composer and the title-bar search/AI group; a guard test prevents a repeat.

## 1.17.3 - 04.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Sohbet silme onayı netleşti:** Çöp kutusuna basınca satır "Silinsin mi? · Sohbeti sil · Vazgeç" onay çubuğuna dönüşür; küçük simge düğmeleri kalktı, dar panelde de görünür.

### English
#### Improvements
- **Clearer chat delete confirmation:** The trash button turns the row into a "Delete? · Delete chat · Cancel" bar; the tiny icon buttons are gone and it stays visible in a narrow panel.

## 1.17.2 - 04.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Geçmiş sohbetlerde işlem engeli kalktı:** Yanıt sürerken ya da takılı kalmışken sohbet seçme, silme ve "sabitlenmemişleri sil" artık çalışır. Akan sohbeti silersen yanıt önce durdurulur.

### English
#### Fixes
- **Chat history actions no longer blocked:** Selecting, deleting and "clear unpinned" now work while a reply is running or stuck. Deleting the streaming chat stops the reply first.

## 1.17.1 - 04.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Yapay zekâ sohbeti artık donmuyor:** Model uzun süre sessiz kalırsa (ilk yanıt 3 dk, jetonlar arası 1 dk) istek durdurulur ve nedeni anlatan bir hata gösterilir; sonsuz "düşünüyor" kalmaz. Başlık ve öneri üretimi küçük modellerde (≤1,5B) atlanır, yeni mesaj gelince iptal edilir ve sohbetle aynı bağlam ayarını kullanır; böylece "en çok 6 sözcüklük sohbet başlığı" gibi yankılar çıkmaz ve model yeniden yüklenmez.

#### İyileştirmeler
- **Akıcı gerçek zamanlı yanıt:** Akan metin ~30 ms'de bir toplu çizilir; her jetonda tüm sohbet listesi yeniden çizilmez.

### English
#### Fixes
- **AI chat no longer freezes:** If the model stays silent for too long (first reply 3 min, 1 min between tokens) the request is stopped and a clear error explains why; it no longer thinks forever. Title and suggestion generation is skipped for small models (≤1.5B), cancelled when a new message arrives, and uses the same context setting as chat; so echoes like "chat title of at most 6 words" no longer appear and the model is not reloaded.

#### Improvements
- **Smoother real-time replies:** Streaming text is drawn in batches every ~30 ms instead of re-rendering the whole chat list per token.

## 1.17.0 - 04.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Asistanı kendine göre ayarla:** Ayarlar → Yapay Zekâ → Kişiselleştirme'den yanıt tarzı (kısa/dengeli/ayrıntılı), ton, deneyim seviyesi ve kısa bir profil notu seç. Yalnız yerel modele gider.
- **Gönderilecek bağlam önizlemesi ve seçime özel öneriler:** Giriş kutusunun üstündeki hap mesajla gidecek dosyayı veya seçimi gösterir, tıklayınca bağlamı kapatır. Kod seçiliyken açıkla, hata bul, sadeleştir, yorum ekle önerileri çıkar.
- **Akıllı başlık ve devam önerileri:** Her yanıttan sonra yerel model sohbete başlık ve 3 devam sorusu önerir; tıklayınca gönderilir. Ayarlar → Yapay Zekâ → Kişiselleştirme'den kapatılır, veri cihazdan çıkmaz.
- **Dile özel notlar:** "python: tip ipuçları kullan; ts: strict" gibi notlardan yalnız açık dosyanın diline uyanı modele gider.

#### İyileştirmeler
- **Daha akıcı yan panel:** Sohbet/Ajan seçicisinde kayan hap, mesaj girişi animasyonu, hızlı öneri kartlarında hover çizgisi ve kademeli giriş.

### English
#### New features
- **Tune the assistant to you:** In Settings → AI → Personalization pick response style (concise/balanced/detailed), tone, experience level and a short profile note. It only goes to the local model.
- **Context preview and selection-aware suggestions:** The pill above the input shows the file or selection that goes with your message and turns context off on click. With code selected, explain, find bugs, simplify and document suggestions appear.
- **Smart title and follow-up suggestions:** After each reply the local model suggests a chat title and 3 follow-up questions; click one to send it. Turn it off in Settings → AI → Personalization; data never leaves your device.
- **Per-language notes:** From notes like "python: use type hints; ts: strict", only the one matching the open file's language goes to the model.

#### Improvements
- **Smoother side panel:** Sliding Chat/Agent pill, message entry animation, hover underline and staggered entry on quick suggestion cards.

## 1.16.1 - 03.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **MCP hızlı kenar çubuğu:** Etkinlik çubuğuna MCP simgesi ve paneli eklendi: sunucu durumu, tek tıkla başlat/durdur/güven/giriş, araç listesi, ayarlara kısayol. Rozet çalışan ya da ilgi bekleyen sunucu sayısını gösterir. Görünüm menüsü ve komut paletinde de var.

### English
#### New features
- **MCP quick sidebar:** The activity bar now has an MCP icon and panel: server status, one-click start/stop/trust/sign-in, tool list, and a shortcut to settings. The badge shows running servers or those needing attention. Also available in the View menu and command palette.

## 1.16.0 - 03.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **MCP: görsel ve cihaz kodu:** MCP sunucuları yerel görsel modelinden görsel içerikli yanıt isteyebilir (yine her istek onaylı). Tarayıcısız ortamlar için OAuth cihaz koduyla giriş eklendi.
- **MCP: kaynak şablonları:** Şablonlu kaynaklar değişkenler doldurularak okunur ve canlı izlenir.

#### Düzeltmeler
- **Büyük depoda donma giderildi:** Git durumu yenilenirken (özellikle NovaCode gibi çok dosyalı depolarda) arayüz takılıyordu. Biçim farkı denetimi artık içerik değişmedikçe yeniden çalışmıyor, aynı anda tek tur yapılıyor ve arayüzü bloklamıyor; `git status` kendi izleyicisini tetiklemiyor.

### English
#### New features
- **MCP: images and device code:** MCP servers can ask your local vision model for replies with image content (every request still approved). OAuth device-code sign-in was added for environments without a browser.
- **MCP: resource templates:** Templated resources can be read and watched live by filling in their variables.

#### Fixes
- **Freeze in large repositories fixed:** The UI could hang while refreshing Git status (especially in repos with many files like NovaCode). The format-only check no longer reruns unless content changes, runs one round at a time without blocking the UI, and `git status` no longer triggers its own watcher.

## 1.15.0 - 03.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **MCP: sunucu sana soru sorabilir:** MCP sunucuları form/soru penceresi açabilir (sunucu başına açılır, varsayılan kapalı). Parola ve anahtar istenemez; yanıtın yalnız o sunucuya gider.
- **MCP: `${input:…}` değerleri:** `mcp.json` içindeki `inputs` tanımları sunucu başlarken sorulur; parola alanları gizli kalır, değer yalnız bellekte tutulur.
- **MCP: kaynakları canlı izle ve editörde aç:** Abonelik destekleyen sunucuların kaynakları değiştikçe otomatik yenilenir; kaynak içeriği editörde sekme olarak açılabilir.

#### Düzeltmeler
- **MCP: HTTP sunucu istekleri:** Uzak MCP sunucularının ping/model yanıtı gibi istekleri artık cevaplanıyor; sunucudan gelen uzun ömürlü bildirim akışı desteklenir.

### English
#### New features
- **MCP: server can ask you questions:** MCP servers can open a form or question dialog (enabled per server, off by default). Passwords and keys cannot be requested; your answer goes only to that server.
- **MCP: `${input:…}` values:** `inputs` definitions in `mcp.json` are asked when a server starts; password fields stay hidden and values are kept in memory only.
- **MCP: watch resources live and open in editor:** Resources of servers that support subscriptions refresh automatically; resource content can be opened as an editor tab.

#### Fixes
- **MCP: HTTP server requests:** Requests from remote MCP servers such as ping or model replies are now answered; the long-lived notification stream from the server is supported.

## 1.14.0 - 03.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **MCP: model yanıtı ve dosya yazma onayı:** MCP sunucuları yerel modelinden yanıt isteyebilir (sunucu başına açılır) ve NovaCode'u MCP sunucusu olarak kullanan harici araçlar dosya yazabilir (ayrı anahtar). İkisi de varsayılan kapalıdır ve her istek için sana onay penceresi çıkar.
- **MCP ağ koruması:** OAuth ve uzak MCP bağlantıları alan adını çözer, adrese sabitlenir ve özel/yerel ağ adreslerini reddeder. Güvendiğin sunucu için sunucu başına "Yerel ağa izin ver" seçeneği var.

#### İyileştirmeler
- **MCP bağlantı dayanıklılığı:** Kopan HTTP bağlantısı ve süresi dolan oturum otomatik yeniden bağlanır; eski SSE tabanlı sunucular da desteklenir.

### English
#### New features
- **MCP: model replies and file-write approval:** MCP servers can ask your local model for replies (enabled per server) and external tools using NovaCode as an MCP server can write files (separate switch). Both are off by default and every request opens an approval dialog for you.
- **MCP network protection:** OAuth and remote MCP connections resolve the hostname, pin to the address and reject private/local network addresses. A per-server "Allow local network" option exists for servers you trust.

#### Improvements
- **MCP connection resilience:** Dropped HTTP connections and expired sessions reconnect automatically; legacy SSE-based servers are supported too.

## 1.13.10 - 03.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **MCP: kaynaklar, istemler, OAuth ve sunucu modu:** MCP sunucularının kaynakları ve hazır istemleri ayarlardan görülüp açılır, ajan da okuyabilir. Oturum isteyen uzak sunucularda tarayıcıyla güvenli giriş (PKCE) yapılır, token şifreli saklanır. NovaCode istersen salt okunur bir MCP sunucusu olarak açılır (yalnız bu bilgisayar, token ile) ve diğer araçlar projeni okuyabilir. Sohbette MCP araçları kendi etiketiyle görünür.

### English
#### New features
- **MCP: resources, prompts, OAuth and server mode:** Resources and ready-made prompts of MCP servers can be browsed and opened in settings, and the agent can read them. Remote servers that need sign-in use a secure browser login (PKCE) with the token stored encrypted. NovaCode can optionally run as a read-only MCP server (this computer only, with a token) so other tools can read your project. MCP tools show with their own label in chat.

## 1.13.9 - 03.12.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **MCP desteği:** Ayarlar → MCP sayfasından MCP sunucularını (yerel komut ya da uzak adres, VS Code ile aynı `mcp.json` biçimi) ekle, başlat, durdur ve günlüğünü izle. Sunucuların araçları yapay zekâ ajanına verilir; salt okunur olmayan araçlar onay ister. Proje klasöründeki sunucular sen güvenmeden çalışmaz; bağlantı koparsa otomatik yeniden bağlanır, sorun olursa gizli değerlerden temizlenmiş tanı raporunu kopyalayabilirsin.

### English
#### New features
- **MCP support:** Add, start, stop and watch the log of MCP servers (local command or remote URL, same `mcp.json` format as VS Code) from Settings → MCP. Server tools are handed to the AI agent; tools that are not read-only ask for approval. Servers from the project folder do not run until you trust them; dropped connections reconnect automatically, and if something breaks you can copy a diagnostic report scrubbed of secrets.

## 1.13.8 - 03.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Ayar arama çubuğu küçüldü:** Yuvarlak, yumuşak zeminli küçük bir hap olarak durur; odaklanınca akıcı biçimde genişler.

### English
#### Improvements
- **Smaller settings search bar:** It now rests as a small, soft rounded pill and expands smoothly on focus.

## 1.13.7 - 03.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Daha akıllı ayar araması:** Aksan ve ı/İ fark etmez, birden çok kelime birlikte aranır, en uygun sonuç üstte çıkar, eşleşen kelimeler vurgulanır. Sonuçlar kategoriye göre kutulanır ve çiplerle daraltılır; `/` aramaya odaklanır, `Esc` temizler, `Enter` ilk sonuca götürür.

### English
#### Improvements
- **Smarter settings search:** Accents and dotted/dotless i no longer matter, several words are searched together, the best match comes first and matched words are highlighted. Results are grouped by category and can be narrowed with chips; `/` focuses search, `Esc` clears it, `Enter` jumps to the first result.

## 1.13.6 - 03.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Ayarlarda yumuşak geçişler:** Kategori değişince içerik solarak gelir, bölmeler sırayla yükselir, etkin kategoride vurgu çizgisi çıkar; hızlı ayar çipleri bölmeye yumuşakça kaydırır ve başlığı kısa süre parlatır.

### English
#### Improvements
- **Smooth transitions in settings:** Switching categories fades the content in, sections rise in sequence and the active category shows an accent bar; quick-setting chips scroll smoothly to a section and briefly highlight its heading.

## 1.13.5 - 03.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Ayarlar bölmelere ayrıldı:** Her kategori içinde ilgili ayarlar kendi başlığı ve kutusuyla toplandı (ör. Dosyalar → Kaydetme, Kod biçimlendirme, Dosya ağacı; Editör → Yazı tipi, İmleç, Yazma yardımı). Üstteki çiplerle bölmeye atlanır.

### English
#### Improvements
- **Settings split into sections:** Inside each category, related settings are now grouped under their own heading and box (e.g. Files → Saving, Code formatting, File tree; Editor → Font, Cursor, Writing assistance). Chips at the top jump to a section.

## 1.13.4 - 03.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Yalnız biçim farkı Git değişikliği sayılmaz:** Kodu biçimlendirdiğinde içerikte bir şey eklenmediyse ya da silinmediyse (tırnak, boşluk, satır bölme) dosya Git değişiklikleri listesinde ve sayaçta görünmez. Ayarlar → Git → "Yalnız biçim farkını değişiklik sayma" ile kapatılabilir.

### English
#### Improvements
- **Format-only changes no longer count as Git changes:** If formatting your code did not add or remove anything (quotes, spaces, line breaks), the file does not show in the Git changes list or counter. Turn it off in Settings → Git → "Ignore format-only changes".

## 1.13.3 - 03.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Ctrl+S yine biçimlendiriyor:** Eski ayar kayıtları nedeniyle kayıtta biçimlendirme kapalı kalıyordu; artık açılıyor. Kaydedince (ve pencere odağı değişince, "odak değişince kaydet" açıksa) açık dosya otomatik biçimlendirilir. Zaten biçimli dosya tekrar işlenmez, bozulursa bir sonraki kayıtta yeniden biçimlendirilir.

### English
#### Fixes
- **Ctrl+S formats again:** Old settings records kept format on save off; it is now turned on. Saving (and window focus change when "save on focus change" is on) formats the active file automatically. An already formatted file is not processed again; if it is broken or changed it is formatted again on the next save.

## 1.13.2 - 03.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Kayıtta imleç satır satır atlamıyor:** Kaydederken ya da biçimlendirirken imleç satır başına gitmez, satırlar boyunca kaymaz; yalnız değişen kısım güncellenir. Zaten biçimli bir dosyada Ctrl+S Prettier'ı tekrar çalıştırmaz ve "Zaten biçimli" gösterir.

### English
#### Fixes
- **Cursor no longer hops line by line on save:** Saving or formatting no longer sends the cursor to the line start or sweeps it across lines; only the changed part is updated. On an already formatted file, Ctrl+S does not run Prettier again and shows "Already formatted".

## 1.13.1 - 03.12.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Biçimlendirme geri bildirimi:** Ctrl+S ya da Prettier çalışınca durum çubuğunda "Biçimlendiriliyor…" görünür, bitince "Biçimlendirildi · N satır" ya da "Zaten biçimli" yazar. Sözdizimi hatasında hatalı satır gösterilir ve tıklayınca o satıra gidilir.

### English
#### Improvements
- **Format feedback:** When Ctrl+S or Prettier runs, the status bar shows "Formatting…" and then "Formatted · N lines" or "Already formatted". On a syntax error it shows the failing line, and clicking jumps to it.

## 1.13.0 - 03.12.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Kayıtta Prettier ve canlı durum simgesi:** Ctrl+S artık varsayılan olarak kodu biçimlendirir. Durum çubuğundaki Prettier simgesi kapalıyken çizgili görünür, biçimlendirirken hareket eder, bitince onay, hata olunca uyarı gösterir; üzerine gelince kayıtta biçimlendirmeyi açıp kapatabilir, şimdi biçimlendirebilir ve ayarlara gidebilirsin.
- **Prettier ile biçimlendirme:** Belge biçimlendirme (Shift+Alt+F, menü, palet, kayıtta biçimlendir) artık Prettier kullanır: TS/JS/JSON/CSS/SCSS/LESS/HTML/Markdown/YAML. İmleç yerinde kalır, tek adımda geri alınır; sözdizimi hatasında dosyaya dokunulmaz. Durum çubuğunda "Prettier" göstergesi var, tıklayınca biçimlendirir. Her şey yerelde çalışır, kod dışarı gönderilmez.

#### Düzeltmeler
- **Biçimlendirirken imleç kaymıyor:** Ctrl+S ya da Prettier çalışınca imleç satır başına atlamaz, satırlar boyunca kayma animasyonu oynamaz; yalnız değişen kısım güncellenir, imleç ve kaydırma yerinde kalır.
- **Ayarlara doğru yönlendirme:** Bir yerden "Ayarlar"a gittiğinde artık ilgili kategori açılıyor (daha önce bazı yerlerde hep ilk sayfa açılıyordu); tek bir ayara yönlendirilince satıra kaydırılıp kısa süre vurgulanıyor.

#### İyileştirmeler
- **Daha sabit Ayarlar penceresi:** Açılışta ve kategori değiştirirken solma animasyonları kaldırıldı.
- **Tüm dosyayı tek seferde biçimlendir:** Shift+Alt+F ve "seçimi biçimlendir" artık satır bazlı değil, dosyanın tamamını Prettier ile biçimlendirir; biçimlendirme göstergesi animasyonsuz ve sade.
- **Hassas biçimlendirme ayarları:** satır genişliği, noktalı virgül, tek tırnak ve sondaki virgül ayarlanabilir; projede .prettierrc ya da package.json içinde "prettier" ayarı varsa o önceliklidir (yalnız güvenli seçenekler okunur).

### English
#### New features
- **Prettier on save and a live status icon:** Ctrl+S now formats your code by default. The Prettier icon in the status bar is struck through when off, animates while formatting, shows a check when done and a warning on errors; hover it to toggle format on save, format now or open the settings.
- **Formatting with Prettier:** Format document (Shift+Alt+F, menu, palette, format on save) now uses Prettier: TS/JS/JSON/CSS/SCSS/LESS/HTML/Markdown/YAML. The cursor stays in place, it undoes in one step, and a file with a syntax error is left untouched. A "Prettier" indicator in the status bar formats on click. It all runs locally; no code leaves the app.

#### Fixes
- **Cursor no longer jumps while formatting:** When Ctrl+S or Prettier runs, the cursor does not jump to the line start or glide across lines; only the changed part is updated and the cursor and scroll position stay put.
- **Settings links go to the right place:** Opening Settings from somewhere now lands on the relevant category (some entry points always opened the first page); linking to a single setting scrolls to it and highlights it briefly.

#### Improvements
- **More stable Settings window:** Fade animations on open and when switching categories were removed.
- **Format the whole file at once:** Shift+Alt+F and "format selection" now format the entire file with Prettier instead of line by line; the format indicator is plain, with no animation.
- **Fine-grained format settings:** line width, semicolons, single quotes and trailing commas are configurable; a project .prettierrc or a "prettier" field in package.json takes priority (only safe options are read).

## 1.12.4 - 03.12.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Durum çubuğu geçmişinde dallar:** Commit geçmişi menüsü artık tüm dalları gösterir; dal ayrılma ve birleşme çizgileri grafikte görünür (Git paneli tercihiyle aynı).

### English
#### Fixes
- **Branches in status-bar history:** The commit history menu now shows all branches, so branch and merge lines appear in the graph (same preference as the Git panel).

## 1.12.3 - 03.12.2026
<!-- level: patch -->
### Türkçe
#### Güvenlik
- **Electron 45.5.0 → 45.6.0:** Uygulamanın Chromium ve Node.js sürümü güncellendi (güvenlik ve performans düzeltmeleri).

### English
#### Security
- **Electron 45.5.0 → 45.6.0:** The app's Chromium and Node.js versions are updated (security and performance fixes).

## 1.12.2 - 30.11.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Bağımlılıklar güncellendi:** lucide-react 1.82.0 → 1.84.0, ws 8.23.0 → 8.23.1.

### English
#### Improvements
- **Dependencies updated:** lucide-react 1.82.0 → 1.84.0, ws 8.23.0 → 8.23.1.

## 1.12.1 - 29.11.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Akıllı ana düğme:** Commit düğmesi duruma göre sıradaki eyleme dönüşür: değişiklik varken Commit, commit sonrası dal yayınlanmamışsa "Dalı yayınla", önde commit varsa "Gönder ↑N", geride ise "Çek ↓N", ikisi de varsa "Eşzamanla ↑N ↓M". Dönüşüm yumuşak bir geçişle olur; Ctrl/⌘+Enter yine yalnız commit atar.

### English
#### New features
- **Smart main button:** The commit button turns into the next action: Commit while there are changes, then "Publish branch" if the branch is not published, "Push ↑N" when commits are ahead, "Pull ↓N" when behind, and "Sync ↑N ↓M" when both. It changes with a smooth transition; Ctrl/⌘+Enter still only commits.

## 1.12.0 - 29.11.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Dalı yayınla:** Dal uzak depoda yokken dal bölümünde "Dalı yayınla" düğmesi çıkar (⋯ menüsünde de var); yayınlanınca kaybolur ve ↑/↓ sayacı görünür.
- **Revert ve cherry-pick:** Geçmişte bir commit'i açınca "Geri al (revert)" ve "Bu dala al (cherry-pick)" düğmeleri çıkar. İkisi de yeni commit oluşturur, geçmişi yeniden yazmaz; çakışma çıkarsa işlem otomatik iptal edilir ve hiçbir şey değişmez.

#### İyileştirmeler
- **Merge düğmesi:** Birleştirme artık yalnız ⋯ menüsünde değil, dal bölümünde görünür bir simgeyle de açılır.

### English
#### New features
- **Publish branch:** A "Publish branch" button shows in the branch section when the branch is not on the remote (also in the ⋯ menu); once published it disappears and the ↑/↓ counter appears.
- **Revert and cherry-pick:** Opening a commit in the history shows "Revert" and "Apply to this branch (cherry-pick)" buttons. Both create a new commit and never rewrite history; on a conflict the operation is aborted automatically and nothing changes.

#### Improvements
- **Merge button:** Merge now opens from a visible icon in the branch section, not only from the ⋯ menu.

## 1.11.1 - 29.11.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Yapay zekâ düğmesi:** ✦ simgesi değişiklik varken aktif olur ve yumuşakça belirir; üretirken parıltı atar, mesaj kutusu "Mesaj yazılıyor…" ile sönükleşir ve üzerine gelince durdurma simgesi çıkar; bitince kısa bir onay işareti gösterir. Açık temada kontrast düzeltildi; "Animasyonlar kapalı" ve azaltılmış hareket ayarlarına uyar.

### English
#### Improvements
- **AI button:** The ✦ icon becomes active with a smooth transition when there are changes; while generating it pulses, the message box dims with "Writing the message…" and a stop icon appears on hover; a brief check mark shows when done. Light-theme contrast was fixed; it honors the "Animations off" and reduced-motion settings.

## 1.11.0 - 29.11.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Yapay zekâ ile commit mesajı:** Commit kutusundaki ✦ simgesi sahnelenen değişiklikleri algılayıp Conventional Commits biçiminde mesaj yazar. Yalnız bu bilgisayardaki Ollama kullanılır, veri dışarı çıkmaz; model, sohbet ayarından bağımsız olarak kurulu modellerden otomatik seçilir ve kullanılan model gösterilir; gizli dosyalar, kilit dosyaları ve ikili içerik hiç gönderilmez. Üretirken aynı simge durdurur; yazdığın mesajın üzerine yazmadan önce sorar.
- **Sahnelemeden commit:** Sahnelenmiş değişiklik yokken Commit düğmesi (ve Ctrl/⌘+Enter) tüm değişiklikleri, yeni dosyalar dahil, onayınla sahneleyip commit eder. Gizli dosyalar (.env, anahtarlar) hiç sahnelenmez ve atlananlar bildirilir; çözülmemiş çakışma varsa kapalıdır; commit başarısız olursa sahneleme geri alınır. Yapay zekâ mesaj düğmesi de sahne boşken tüm değişikliklerden mesaj yazar.

#### İyileştirmeler
- **Commit menüsü:** Açılır listeye "Commit ve eşzamanla" ve "Eşzamanla" eklendi.

### English
#### New features
- **AI commit message:** The ✦ icon in the commit box detects the staged changes and writes a Conventional Commits message. It only uses Ollama on this computer, so data never leaves it; the model is picked automatically from the installed ones, independent of the chat setting, and the model used is shown; secret files, lock files and binary content are never sent. The same icon stops generation, and it asks before overwriting a message you typed.
- **Commit without staging:** When nothing is staged, the Commit button (and Ctrl/⌘+Enter) stages all changes, new files included, and commits them after your confirmation. Secret files (.env, keys) are never staged and skipped ones are reported; it is disabled while conflicts are unresolved; if the commit fails the staging is rolled back. The AI message button also writes a message from all changes when nothing is staged.

#### Improvements
- **Commit menu:** "Commit & Sync" and "Sync" were added to the dropdown.

## 1.10.4 - 29.11.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Blok bazlı sahneleme:** Fark sekmesinin altındaki "Değişiklik blokları" çubuğundan dosyanın tamamını değil yalnız seçtiğin bloğu sahneleyebilir ya da sahneden çıkarabilirsin; satıra gitme ve tüm blokları tek tıkla işleme dahil. Dosya arada değişirse işlem yapılmaz ve bloklar yenilenir. Yeni/silinen, ikili, UTF-8 dışı ve sonunda satır sonu olmayan dosyalarda blok modu kapalıdır, dosyanın tamamı yine sahnelenebilir.

#### İyileştirmeler
- **Commit kutusu:** Ctrl/⌘+Enter ile commit, ilk satır 72 karakteri aşınca uyarı ve yazılan mesaj taslağı depo başına bu cihazda saklanır (commit sonrası silinir).

### English
#### New features
- **Block-level staging:** From the "Change blocks" bar under a diff tab you can stage or unstage just the block you pick instead of the whole file, with go-to-line and a one-click all-blocks action. If the file changes in between, nothing is applied and the blocks refresh. Block mode is off for new/deleted, binary, non-UTF-8 files and files without a trailing newline; you can still stage the whole file.

#### Improvements
- **Commit box:** Commit with Ctrl/⌘+Enter, a warning when the first line exceeds 72 characters, and the message draft is kept per repository on this device (cleared after commit).

## 1.10.3 - 29.11.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Ayarlar:** Ayarlar sayfası satırları, dosya ağacı, terminal, Git paneli, eklentiler paneli, AI paneli ve tamamlama menüsü artık yalnız kendi ayarı değişince yeniden çiziliyor; kaydırıcı sürüklerken takılma azaldı.

### English
#### Improvements
- **Settings:** Settings rows, the file tree, terminal, Git panel, extensions panel, AI panel and completion menu now re-render only when their own setting changes, so dragging a slider is smoother.

## 1.10.2 - 28.11.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Ayarlar:** Yazı boyutu gibi bir kaydırıcı sürüklenirken uygulamanın ana bileşeni artık gereksiz yere yeniden çizilmiyor.

### English
#### Improvements
- **Settings:** While a slider such as font size is dragged, the app's main component no longer re-renders unnecessarily.

## 1.10.1 - 28.11.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Kesme noktası:** Windows kısa yollu (örn. `RUNNER~1`) geçici klasörlerde kesme noktası bağlanmıyor ve program duraklamıyordu; artık eşleşiyor.

### English
#### Fixes
- **Breakpoints:** On Windows paths with 8.3 short names (e.g. `RUNNER~1`), breakpoints were not bound and the program did not pause; they now bind correctly.

## 1.10.0 - 28.11.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Commit ayrıntı kartı:** Geçmişte bir commit'in üzerine gelince konu, tam karma (kopyala düğmesiyle), yazar, tarih, üst commit'ler (birleştirmeyse ayrıca belirtilir), +/− satır ve dosya sayısı, dallar ve etiketler bir kartta açılır.
- **Commit yazarı kartta:** Ayrıntı kartında yazarın adı, GitHub kullanıcı adı ve profil fotoğrafı (GitHub hesabı bağlıysa) ile tarih ve "şu kadar önce" bilgisi görünür. Bağlı değilse baş harflerle yerel bir avatar gösterilir.
- **Editörde Git satır işaretleri:** Açık bir dosyada HEAD'e göre eklenen satırlar yeşil, değişenler mavi, silinen yerler kırmızı üçgen olarak kenarda görünür; kaydırma çubuğunda da işaretlenir. Git paneli: "±2 Değişiklikler" yerine sayı rozeti + "Değişiklikler"; geçmiş açılıp kapanırken yumuşak bir geçişle açılır ve kapalıyken listeyi yukarı alıp boşluk bırakmaz.
- **Git dal grafı ve yeniden boyutlanan bölümler:** Git paneli geçmişi artık dal topolojisini çizer: renkli şeritler, dalın ayrıldığı ve birleştiği noktalar, geçerli dal hedef simgesiyle işaretli; dal rozetleri (yerel dal dolgulu, uzak dal bulut simgeli) satır sonunda. "Tüm dallar / Geçerli dal" seçeneği var. Geçmiş, Hazırlanan, Değişiklikler, Birleştirme ve Stash bölümleri hem açılır/kapanır hem de alt kenardan sürüklenerek (ya da ↑/↓ tuşlarıyla) boyutlandırılır; yükseklik hatırlanır, çift tıklama otomatiğe döndürür. 8 dilde.

#### Düzeltmeler
- **Commit açılınca grafik kopması:** Açılan commit'in dosya listesinin altından geçen dal çizgisi artık sonraki commit'e kesintisiz bağlanır.
- **Graf sol kenar taşması:** Dal grafındaki düğümler ve halkalar sol kenarda kesilmiyor.
- **Commit geçmişi taşması:** Commit geçmişi menüsünde satırlar ve dosya listesi kendi genişliğinde kalır; taşma ve kesilme yok.
- **GitHub hesabı kapalıyken boşluk:** Kapalı GitHub hesabı başlığının altında kalan boşluk azaltıldı.
- **Geçmiş altındaki boşluk:** Geçmiş bölümü sabit yükseklikte değil; içeriği kadar uzar ve panel kaydırmasıyla gezilir, altında boş alan kalmaz.
- **Karmayı kopyala çalışıyor:** Commit kartındaki kopyala düğmesi karmayı panoya yazar (önce ana süreç üzerinden, tarayıcı pano izni gerekmez; o da olmazsa tarayıcı panosu). Başarısızsa düğmede "Kopyalanamadı" görünür.
- **Açılan commit'te çizgi kayması:** Açılan commit'in dal çizgileri 4 piksel sola kayıp kopmuyordu; artık commit satırıyla aynı hizada.
- **Commit dosya listesi düzeltildi:** Açılan commit'in dosyaları dar panelde sıkışmıyor; yalnız ad ve sayılar görünür, tam yol üzerine gelince çıkar. Dal etiketleri en fazla ikisi gösterilir.
- **Editör git işaretleri netleştirildi:** Eklenen satırlar yeşil dolu çubuk, değişen satırlar mavi çubuk, silinen yerler kırmızı üçgen olarak kenarda ayrı ayrı çizilir (önceki hali birbirine karışıyordu).
- **Git geçmişi kopukluğu ve çift kaydırma çubuğu:** Dal çizgisi satırlar arasında kopmuyor (satırlar sabit yükseklikte); geçmiş açıkken iki kaydırma çubuğu yerine yalnızca geçmişin kendi çubuğu görünür.
- **Git paneli bölme düzeni:** Bölümlerin yüksekliği artık içeriğini aşmaz, aralarında boş alan kalmaz. Alt kenar tutamacı VS Code gibi bağlı çalışır: bir bölüm büyürken altındaki açık bölüm küçülür, toplam sabit kalır; içeriğin sonuna ya da alt sınıra gelince sürükleme durur, boşluğa sürüklenmez. Geçmiş grafında satırlar arası şerit kesintisiz çizilir; üst commit bilgisi yoksa (eski süreç) liste doğrusal çizilir ve yeniden başlatma uyarısı çıkar.
- **GitHub oturumu:** Süreli GitHub token'ları artık yenileme token'ıyla otomatik yenilenir; süresi dolan erişim token'ı sessizce yenilenir, böylece oturum her seferinde erken düşmez.

#### İyileştirmeler
- **Git paneli açılır bölümler:** Commit, GitHub'da canlı durum, Pull request ve Yayınla alanları da diğer bölümler gibi açılır listedir; açık/kapalı durumu hatırlanır. Geçmiş kapalı bölümlerin ardından akışta yukarı çıkar, dipte sabitlenmez.
- **Kendi commit'lerinde fotoğrafın:** Oturum açık GitHub hesabının commit'lerinde kendi profil fotoğrafın görünür.
- **Commit ayrıntısı düzeni:** Açılan commit'te karma, tarih, yazar ve dosyalar ayrı bölümlerde; "Değişen dosyalar" başlığı ve dosya sayısı var.
- **Commit satırlarında profil fotoğrafı:** Her commit'in yazarının GitHub fotoğrafı (bağlıysa) ya da baş harfleri gösterilir; profiller satır ekrana gelince yüklenir.
- **Dosya listesinde dil simgesi:** Commit'te değişen dosyaların başında dil simgesi, sonunda değişiklik harfi (A/M/D) görünür.
- **Commit geçmişi menüsünde graf:** Durum çubuğundaki commit geçmişi, git paneliyle aynı dal grafı ve ayrıntılarla gösterilir; simgenin arka planı kaldırıldı (şeffaf).
- **Git geçmişi daha hızlı:** Commit ayrıntıları yalnız açıldığında hazırlanır.
- **Commit geçmişi menüsü git paneliyle uyumlu:** Durum çubuğundaki commit geçmişi açılınca commit'in tam karması kopyalanabilir, tam tarih, GitHub yazarı (avatar ve kullanıcı adı, bağlıysa) ve birleştirme commit'lerinin üst commit'leri görünür.
- **GitHub hesabı başlığı:** Başlık büyük harfe çevrilmez; yalnız ilk harfler büyük yazılır.
- **GitHub hesabı açılır:** GitHub hesabı bölümü de diğer bölümler gibi açılır kapanır; durumu hatırlanır.
- **Daha sıkı dal grafı:** Dal şeritleri birbirine çok yakın çizilir, tek dal görünümündeki gibi az yer kaplar; dal çizgileri yumuşak eğrilerle çizilir; birleştirme commit'leri içi boş halka olarak gösterilir, panelde daha az yer kaplar.
- **Dal bölümü açılır:** Dal ve eşzamanlama bölümü diğer bölümler gibi açılır başlıkla görünür; dal seçici ve eşzamanla düğmeleri açılır kısımdadır.
- **Commit ve PR alanları:** Mesaj ve açıklama kutularında karakter sayacı var; GitHub canlı durum kartı tek bölümde toplandı.
- **Commit kartı daha hızlı:** Yazar profili satıra gelince hemen istenir, profil fotoğrafı önceden indirilir; kart bilgisi anında açılır.
- **Commit kartı etkileşimli:** Kart, fare satırdan karta geçerken açık kalır; kopyala ve "Profili aç" düğmeleri tıklanır. Liste kayınca kart kapanır. Profil fotoğrafı küçük boyutta indirilir, daha hızlı yüklenir.
- **Commit satırları daha kısa:** Geçmişteki commit satırlarının yüksekliği azaltıldı; dal çizgisi yine satırlar arasında kesintisiz.
- **Commit üzerine gelme alanı daraltıldı:** Commit satırının üzerine gelince çıkan şeffaf zemin artık panelin kenarına kadar uzanmaz, içeriğe göre daralır.
- **Commit dosya listesi sıkılaştırıldı:** Açılan commit'in dosya listesinin çevresindeki boşluklar azaltıldı; dosya satırları daha kompakt.
- **Commit açılış animasyonu ve liste tasarımı:** Bir commit'in dosya listesi artık yumuşakça açılıp kapanır (diğer bölümlerle aynı süre ve eğri). Dosya satırları daha net: durum harfi küçük bir etiket, ad ve klasör ayrı, eklenen/silinen sayıları sağda.
- **Editör git işaretleri tek renk:** Editör kenarı ve kaydırma çubuğunda git değişiklikleri (eklenen, değişen, silinen) yalnızca mavi ile gösterilir; yeşil ve kırmızı kullanılmaz.
- **Fark görünümü VS Code renkleri:** Yan yana fark ekranında eklenen satırlar yeşil, silinenler kırmızı zeminle ve metnin değişen kısmı daha koyu vurguyla gösterilir; kenar ve kaydırma çubuğu işaretleri de aynı renklerdedir (koyu ve açık tema).
- **Git geçmişi görünümü:** Geçmiş bölümü kapalıyken panelin en altında durur, açılınca görünüme kaydırılır. Graf çizgileri daha net, dal etiketleri (yerel dal renkli, uzak dal çerçeveli) ve +/− sayıları daha okunur.
- **Git paneli geçmişi ve durum özeti:** Geçmiş listesindeki taşma giderildi (konu ve yazar satırı kırpılır, dal/etiket rozetleri kendi satırında sarılır). Her commit'te zaman arayüz dilinde, eklenen/silinen satır sayısı ve dal/etiket rozetleri görünür; açılınca dosya başına +/− sayıları listelenir. Dal satırının altına durum özeti eklendi: birleştirme sürüyor, çakışma sayısı, ayrık HEAD, hazırlanan ve değişen dosya sayıları (ya da "temiz"). 8 dilde.
- **Yapay zekâ düğmesi:** Üst çubukta terminal aç/kapa düğmesinin yanına yapay zekâ asistanını aç/kapa düğmesi eklendi.

### English
#### New features
- **Commit details card:** Hovering a commit in the history opens a card with its subject, full hash (with copy button), author, date, parent commits (marked as merge when there are several), +/− line and file counts, and branches and tags.
- **Commit author on the card:** The details card shows the author's name, GitHub username and profile photo (when a GitHub account is connected), plus the date and a relative time. Without a connection, initials are shown as the avatar.
- **Git line markers in the editor:** For an open file, lines added versus HEAD show green, changed lines blue, and deleted spots a red triangle in the gutter, also marked on the scrollbar. Git panel: "±2 Changes" became a count badge plus "Changes"; the history opens and closes with a smooth transition and leaves no gap when collapsed.
- **Git branch graph and resizable sections:** The Git panel history now draws branch topology: colored lanes, fork and merge points, the current branch marked with a target icon; branch badges (local filled, remote with a cloud icon) at the end of each row. There is an "All branches / Current branch" switch. The History, Staged, Changes, Merge and Stash sections are collapsible and can be resized by dragging the bottom edge (or with the up/down keys); the height is remembered and double-click resets it to auto. In 8 languages.

#### Fixes
- **Graph break when a commit is expanded:** The branch line below an expanded commit's file list now connects continuously to the next commit.
- **Graph left edge:** Nodes and rings on the left of the branch graph are no longer cut off.
- **Commit history overflow:** Rows and the file list in the commit history menu stay inside its width; nothing overflows or is cut off.
- **Less space under collapsed GitHub account:** The gap below the collapsed GitHub account header is reduced.
- **No gap below history:** The history section grows with its content and is scrolled with the panel, so no empty space remains below it.
- **Copy hash works:** The copy button on the commit card now writes the hash to the clipboard through the main process, so it no longer depends on the browser clipboard permission. If that fails it falls back to the browser clipboard, and shows "Copy failed" when both fail.
- **Lane offset on expanded commit:** Branch lines under an expanded commit were shifted 4px left and broke the line; they now align with the commit row.
- **Commit file list fixed:** Files of an expanded commit no longer crowd the narrow panel; only name and counts show, the full path appears on hover. At most two branch labels are shown.
- **Clearer editor git markers:** Added lines show a solid green bar, changed lines a blue bar, and deleted spots a red triangle, each drawn distinctly in the gutter (they previously blended together).
- **Git history gaps and double scrollbar:** The branch line no longer breaks between rows (rows have a fixed height); with history open only the history's own scrollbar shows, not two.
- **Git panel pane layout:** Section heights no longer exceed their content, so no blank space is left between them. The bottom-edge handle now works coupled like VS Code: when one section grows, the open section below it shrinks and the total stays constant; dragging stops at the end of the content or at the minimum height, never into empty space. Lanes in the history graph connect continuously between rows; when parent info is missing (old process) the list is drawn linearly and a restart hint appears.
- **GitHub session:** Expiring GitHub tokens are now renewed automatically with the refresh token, so an expired access token is renewed silently and the session no longer drops early.

#### Improvements
- **Git panel dropdown sections:** Commit, live GitHub status, Pull request and Publish are now collapsible sections like the rest; open or closed state is remembered. When sections are collapsed, the history moves up instead of staying pinned to the bottom.
- **Your own photo on your commits:** Commits by the signed-in GitHub account show your profile photo.
- **Commit details layout:** An opened commit shows the hash, date, author and files in separate sections, with a "Changed files" heading and count.
- **Author photo on commit rows:** Each commit shows its author's GitHub photo (when connected) or initials; profiles load when the row scrolls into view.
- **Language icons in file list:** Changed files in a commit show their language icon, with the change letter (A/M/D) at the end.
- **Commit history menu with graph:** The status bar commit history shows the same branch graph and details as the git panel; the icon has a transparent background.
- **Faster git history:** Commit details are built only when a commit is opened.
- **Commit history menu matches git panel:** Opening the commit history from the status bar shows the full hash with a copy button, the full date, the GitHub author (avatar and username when connected) and parent commits for merges.
- **GitHub account header:** The header is no longer uppercase; only the first letters are capitalized.
- **GitHub account collapsible:** The GitHub account block opens and closes like the other sections, and remembers its state.
- **Narrower branch graph:** Branch lines in the history use narrower lanes with smoother curves; merge commits are drawn as hollow rings, so the graph takes less room.
- **Collapsible branch section:** "Branch and sync" uses the same collapsible header as the other sections; the branch picker and sync buttons sit inside it.
- **Commit and PR fields:** Message and description boxes show a character counter; the live GitHub status is grouped into one section.
- **Faster commit card:** The author profile is requested as soon as the pointer reaches a row, and the profile photo is preloaded, so the card fills in immediately.
- **Interactive commit card:** The card stays open while the pointer moves from the row onto it; the copy and "Open profile" buttons are clickable. The card closes when the list scrolls. The profile photo is loaded at a smaller size for faster display.
- **Shorter commit rows:** Commit rows in the history are shorter; the branch line still connects continuously between rows.
- **Narrower commit hover area:** The translucent hover background on a commit row no longer spans to the panel edge; it fits the content.
- **Tighter commit file list:** Reduced the spacing around a expanded commit's file list; file rows are more compact.
- **Commit expand animation and list design:** A commit's file list now opens and closes smoothly, with the same timing as the other sections. File rows are clearer: the status letter is a small tag, name and folder are separated, and added/deleted counts sit on the right.
- **Single-color editor git markers:** Git changes in the editor gutter and scrollbar (added, changed, deleted) are shown only in blue; green and red are no longer used.
- **VS Code diff colors:** In the side-by-side diff, added lines are green and removed lines red, with the changed text highlighted more strongly; the gutter and overview ruler use the same colors (dark and light themes).
- **Git history view:** The history section sits at the bottom of the panel when collapsed and scrolls into view when opened. Graph lines are crisper, branch labels (local branches colored, remote ones outlined) and +/− counts are easier to read.
- **Git panel history and status summary:** Fixed the overflow in the history list (subject and author lines are truncated, branch/tag badges wrap on their own line). Each commit shows time in the UI language, lines added/deleted and branch/tag badges; expanding it lists per-file +/- counts. A status summary was added under the branch row: merge in progress, conflict count, detached HEAD, staged and changed file counts (or "clean"). In 8 languages.
- **AI button:** Added a toggle for the AI assistant next to the terminal toggle in the top bar.

## 1.9.4 - 27.11.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Anonim kullanım istatistiği (isteğe bağlı):** İstersen hangi bölümlerin kaç kez kullanıldığına dair toplu sayılar paylaşabilirsin. Varsayılan kapalıdır; kimlik, IP, dosya adı, yol veya kod asla gönderilmez, istediğin an Ayarlar → Hakkında bölümünden kapatabilirsin.

#### İyileştirmeler
- **Sunucu imajları otomatik yayınlanıyor:** Senkron ve analitik sunucu imajları artık her değişiklikte kendiliğinden derlenir, ayağa kaldırılıp sağlık testinden geçirilir ve GHCR'a yayınlanır; Docker belgesi koddan otomatik güncellenir.
- **Daha güçlü anonimlik:** Anonim istatistik sunucusu için günlüksüz, sertleştirilmiş kurulum paketi eklendi; hız sınırı artık IP adresini bellekte bile ham tutmuyor. İstatistikleri okumak için rapor aracı geldi.
- **Daha kapsamlı anonim istatistik ve indirme takibi:** İstersen artık hangi programlama dillerinin açıldığı, GitHub giriş/çıkış, güncelleme ve hata sayıları da (yalnız sayı olarak) paylaşılabilir; kod, dosya adı veya hesap adı asla gönderilmez. Uygulama indirme sayıları sürüm başına izlenir.

### English
#### New features
- **Anonymous usage statistics (optional):** You can choose to share aggregate counts of which areas are used. Off by default; identity, IP, file names, paths or code are never sent, and you can turn it off any time in Settings → About.

#### Improvements
- **Server images publish automatically:** The sync and analytics server images are now built, started and health-checked on every change, then published to GHCR; the Docker documentation is regenerated from the code automatically.
- **Stronger anonymity:** Added a log-free, hardened setup package for the anonymous statistics server; rate limiting no longer keeps the IP address raw even in memory. A report tool was added to read the statistics.
- **Broader anonymous statistics and download tracking:** If you opt in, counts of opened programming languages, GitHub sign-in/sign-out, updates and errors can now be shared (as numbers only); code, file names or account names are never sent. App download counts are tracked per release.

## 1.9.3 - 27.11.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Bağımlılıklar güncellendi:** lucide-react 1.78.0 → 1.79.0, monaco-editor 0.57.0 → 0.58.0.

### English
#### Improvements
- **Dependencies updated:** lucide-react 1.78.0 → 1.79.0, monaco-editor 0.57.0 → 0.58.0.

## 1.9.2 - 27.11.2026
<!-- level: patch -->
### Türkçe
#### Yeni özellikler
- **Kendi senkron sunucun:** Ortak düzenleme sunucusunu tek komutla (Docker + otomatik TLS/wss, alan adı gerekmez) kurabileceğin bir paket eklendi; sunucu sağlığı otomatik izlenir.

#### Düzeltmeler
- **Sürüm hazırlığı çakışması:** İki otomatik koşu aynı sürüm dalını açmaya çalışınca sürüm hazırlığı hata veriyordu; artık çakışma kendiliğinden çözülüyor.
- **Otomatik sürüm yayını:** Otomatik hazırlanan sürüm PR'ı birleşince etiket ve GitHub Release üretilmiyordu; eksik etiket artık otomatik tamamlanıyor.

#### İyileştirmeler
- **Daha küçük ana paket:** Uygulamanın ana JavaScript parçası bölündü (654 → 434 KB); açılış ve önbellek daha verimli.
- **Senkron sunucusu izleme:** Sunucu artık token korumalı metrikler sunuyor (bağlantı, oda, hata, reddedilen istek) ve tek komutla durum raporu (`status.sh`) veriyor; açılacak portlar kılavuzda.

### English
#### New features
- **Your own sync server:** Added a package to set up the collaborative editing server with one command (Docker + automatic TLS/wss, no domain needed); server health is monitored automatically.

#### Fixes
- **Release preparation clash:** Release preparation failed when two automatic runs tried to open the same version branch; the clash is now resolved automatically.
- **Automatic release publishing:** After the auto-prepared release PR merged, the tag and GitHub Release were not produced; a missing tag is now completed automatically.

#### Improvements
- **Smaller main bundle:** The app's main JavaScript chunk was split (654 → 434 KB); startup and caching are more efficient.
- **Sync server monitoring:** The server now serves token-protected metrics (connections, rooms, errors, rejected requests) and a one-command status report (`status.sh`); ports to open are listed in the guide.

## 1.9.1 - 27.11.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Sürekli izleme:** Güvenlik açıkları, paket boyutu, derleme süresi ve dış servisler (güncelleme, eklenti mağazası, senkron) her 6 saatte otomatik ölçülür; sorun olursa tek bir issue açılır, düzelince kapanır.
- **Sürüm düzeyi:** Otomatik sürümde küçük değişiklikler patch, büyük toplu güncellemeler minor olarak yükselir.
- **Eski sürümlere macOS ve Linux:** Önceki tüm sürümlere (v1.0.0 ve sonrası) macOS ve Linux paketleri geriye dönük eklenir (backfill-desktop.yml); README'ye üç işletim sistemi için indirme tablosu eklendi.

### English
#### Improvements
- **Continuous monitoring:** Security vulnerabilities, bundle size, build time and external services (updates, extension store, sync) are measured automatically every 6 hours; one issue is opened when something is wrong and closed once fixed.
- **Version level:** Automatic releases now bump patch for small changes and minor for large batch updates.
- **macOS and Linux for older releases:** macOS and Linux packages are added retroactively to all earlier releases (v1.0.0 onward) (backfill-desktop.yml); the README now has a download table for all three operating systems.

## 1.9.0 - 26.11.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **macOS ve Linux kurulum paketleri:** Sürüm artık Windows (.exe) yanında macOS (.dmg, .zip; Intel ve Apple Silicon) ve Linux (.AppImage, .deb) paketlerini de üretir ve GitHub Release'e ekler.

#### Düzeltmeler
- **Hakkında son sürümler her yerde:** Hakkında sayfasındaki son Electron, Chromium ve Node.js bilgisi artık kaynak koddan çalışırken de gösteriliyor (önceden yalnız kurulu uygulamada çalışıyordu).

#### İyileştirmeler
- **Otomatik Electron izleyici:** Günde iki kez çalışan iş akışı son kararlı Electron sürümünü (Chromium ve Node.js ile birlikte) kontrol eder, yükseltir, PR açar, CI ve güvenlik taramasını çalıştırır; yeşil olunca otomatik birleştirir.

### English
#### New features
- **macOS and Linux installers:** Each release now also builds macOS (.dmg, .zip; Intel and Apple Silicon) and Linux (.AppImage, .deb) packages alongside Windows (.exe) and attaches them to the GitHub Release.

#### Fixes
- **Latest versions in About everywhere:** The latest Electron, Chromium and Node.js info in About now also shows when running from source (it previously worked only in the installed app).

#### Improvements
- **Automatic Electron watcher:** A twice-daily workflow checks the latest stable Electron (with its Chromium and Node.js), upgrades it, opens a PR, runs CI and the security scan, and auto-merges when green.

## 1.8.0 - 25.11.2026
<!-- level: minor -->
### Türkçe
#### İyileştirmeler
- **Hakkında'da son Electron, Chromium ve Node.js:** Kurulu uygulamada Hakkında sayfası çalışan Electron, Chromium ve Node.js sürümlerinin yanına daha yeni sürüm varsa "son: …" bilgisini resmî Electron sürüm dizininden dinamik gösterir (6 saat önbellek). Kaynak koddan çalışırken ağ isteği yapılmaz.

### English
#### Improvements
- **Latest Electron, Chromium and Node.js in About:** In the installed app, About shows "latest: …" next to the running Electron, Chromium and Node.js versions when a newer one exists, fetched dynamically from the official Electron release index (cached 6 h). No network request when running from source.

## 1.7.2 - 25.11.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Bağımlılıklar güncellendi:** lucide-react 1.74.0 → 1.77.0.

### English
#### Improvements
- **Dependencies updated:** lucide-react 1.74.0 → 1.77.0.

## 1.7.1 - 25.11.2026
<!-- level: patch -->
### Türkçe
#### Güvenlik
- **Electron 45.5.0:** Uygulamanın Chromium ve Node.js sürümü güncellendi; bundan sonra Electron çıktıkça otomatik yükseltilecek (güvenlik ve performans).

### English
#### Security
- **Electron 45.5.0:** The app's Chromium and Node.js versions are updated; from now on Electron is upgraded automatically as it is released (security and performance).

## 1.7.0 - 25.11.2026
<!-- level: minor -->
### Türkçe
#### İyileştirmeler
- **Güncelleme denetimi yalnız kurulu uygulamada:** Kaynak koddan çalışırken (geliştirme) güncelleme denetimi ve internet isteği artık yok; güncellemeyi git ile alırsın. Setup (.exe) ile kurulan uygulama yeni sürüm varsa denetler ve indirir, yoksa "güncelsin" der.

### English
#### Improvements
- **Update checks only in the installed app:** Running from source (development) no longer checks for updates or makes any network request; pull updates with git. The app installed with the setup (.exe) checks and downloads a newer version, or says you are up to date.

## 1.6.1 - 25.11.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Menü klavye ve boyut düzeltmeleri:** Açık menüde ok/Enter/Boşluk tuşları artık arkadaki editöre geçmiyor; pencere boyutu değişip menü modu geçince açık menü kapanıyor; tamamı kapalı menüde ok tuşları takılmıyor.

### English
#### Fixes
- **Menu keyboard and resize fixes:** Arrow/Enter/Space keys in an open menu no longer leak to the editor behind it; the open menu closes when a window resize switches menu mode; arrow keys no longer break in a fully disabled menu.

## 1.6.0 - 25.11.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Klasörü kapat ve ana sayfaya dön:** Gezgin başlığına ev düğmesi, Dosya menüsüne ve komut paletine "Klasörü kapat ve ana sayfaya dön" eklendi. Kaydedilmemiş dosya varsa önce sorar; sonra sekmeleri ve ağacı temizleyip karşılama sayfasını açar (uzak bağlantı varsa keser).
- **Uzak pencere seçici:** Durum çubuğunun sol alt düğmesi (veya komut paleti → "Uzak pencere aç") VS Code'daki gibi bir seçici açar: github.dev'de devam et, Tünel (yakında), SSH (Uzak Sunucu penceresini açar), Dev Container (yakında), WSL (Windows'ta terminalde), GitHub Codespace ve Uzak Depo (GitHub'da açar). Çalışmayan seçenekler pasif görünür. 8 dilde.
- **Uzak sunucu (SSH):** VS Code Remote-SSH gibi uzak sunucuya bağlanıp klasörünü Gezgin'de açabilir, dosyaları düzenleyip kaydedebilir ve uzak terminal kullanabilirsin (Dosya menüsü, komut paleti, karşılama ekranı ve durum çubuğunun solundaki düğme). Parola kaydedilmez; sunucunun parmak izi ilk bağlantıda onay ister, değişirse bağlantı kesilir. SSH ajanı, özel anahtar ve parola desteklenir. İlk sürümde uzak klasörde Git paneli, arama ve yapay zekâ araçları yoktur.
- **Yenilenen alt panel:** Sekmeler simgeli ve sayaçlı: Sorunlar, Çıktı, Hata ayıklama konsolu, Terminal ve Test. Çıktı sekmesinde düzey süzgeci (hata/uyarı/bilgi), arama, kopyalama ve otomatik kaydırma var. Hata ayıklama konsolu oturum çıktısını gösterir ve ifade çalıştırır (↑/↓ geçmiş). Test sekmesi projedeki test betiklerini bulur, terminalde çalıştırır ve Jest, Vitest, Node test runner ve pytest çıktısından başarılı/başarısız/atlanan sayısını, süreyi ve başarısız test adlarını özetler. Terminalin üstünde kabuk, klasör ve dal bilgisi şeridi eklendi. Görünüm Fluent diliyle yumuşatıldı: dolgulu hap sekmeler, yuvarlak süzgeç rozetleri, alt çizgili arama ve ifade alanları, yuvarlatılmış satır/kart yüzeyleri. 8 dilde.
- **Durum çubuğunda commit geçmişi:** Depo açıksa satır/sütunun yanında commit simgesi ve son commit'in hesabı/zamanı (ör. "Oray · 2 dk önce") görünür; tıklayınca son commit'ler (mesaj, yazar, zaman, kısa karma, dal/etiket rozetleri, her commit'in başlık satırında eklenen/silinen satır sayısı rozeti: +247 −9), geçerli dal, ileri/geri sayısı ve uzak depo listelenir. Her commit satırı açılıp kapanır: açınca değişen dosyalar ve dosya başına eklenen/silinen satır sayısı listelenir. Alt düğme Git panelini açar, açıkken "Git panelini kapat" olur. Zamanlar arayüz dilinde. 8 dilde.
- **Panelden model seçimi:** Yapay zekâ panelinde giriş kutusunun altındaki model menüsünden Sohbet ve Ajan için ayrı model seçilir (yerel Ollama'da kurulu modeller, Hızlı/Güçlü ipucuyla). Aynı menüde dikte (Whisper) modeli de seçilir; dikte modeli değişince sunucu yeni modelle başlar. Ayarlar'da model seçimi yoktur.
- **Dikte ayarları:** Ayarlar → Yapay Zekâ → Ses'te dikte dili (arayüz dili / otomatik) ve "Dikteden sonra otomatik gönder" eklendi. Dikte tamamen yerelde çalıştığı için rıza anahtarı kalktı; mikrofona basmak yeterli.
- **Git Bash terminali:** Terminal çubuğundaki + yanında Git simgeli hızlı düğme ve açılır listede "Git Bash · tam" var (düğme Git for Windows kuruluysa görünür; kurulu değilse listede soluk durur ve nedenini ipucuyla söyler); gerçek terminal olarak çalışma klasöründe açılır. Ayarlar → Terminal → Varsayılan kabuk'ta da seçilebilir; Git Bash yoksa PowerShell kullanılır.
- **Kurulu terminaller listede:** Terminal ekleme listesi (+ yanındaki ok) artık bilgisayarda kurulu kabukları kendisi bulup gösterir: PowerShell 7, Windows PowerShell, CMD, Git Bash, WSL dağıtımları (Ubuntu vb.), Cygwin, MSYS2 ve Nushell. Hepsi gerçek terminal olarak çalışma klasöründe açılır; liste her açılışta yeniden taranır, yeni kurulan hemen görünür.

#### Düzeltmeler
- **Windows kurulum derlemesi:** SSH eklendikten sonra CI'daki masaüstü derlemesi isteğe bağlı yerel bir pakette (cpu-features) düşüyordu; yeniden derleme kapatıldı, kurulum yeniden üretilebiliyor. PR'larda paketleme denetimi ve elle yeniden deneme eklendi.
- **Editör sağındaki beyaz alan:** Minimap kaydırıcısı ve kaydırma çubuğu gölgesi koyu/açık temaya uygun, yumuşak renklere çekildi.
- **Üst çubuk taşması:** Pencere tam ekran değilken üst çubuktaki arama kutusu çok yer kaplayıp sağdaki düğmeleri ve pencere denetimlerini taşırıyordu; arama kutusu daraldı ve gerekirse küçülüyor, sağ bölge her zaman tam görünüyor.
- **Duyarlı üst çubuk:** Dar pencerede (telefon/tablet) sağdaki düğmeler kırpılıp kayboluyordu. Başlık çubuğu artık genişliğine göre uyum sağlar: önce klasör/önizleme/ayarlar grubu, sonra arama yazısı ve yapay zekâ bölmesi gizlenir (arama yalnız simge olur); kenar çubuğu ve alt panel düğmeleri her genişlikte görünür. 360, 520, 640, 900 ve 1500 px'te doğrulandı.
- **GitHub giriş kodu kopyalama:** Kod yanındaki kopyala düğmesi bazı durumlarda çalışmıyordu; artık kopyalama ana süreçten yapılıyor (yalnız bekleyen giriş kodu kopyalanır).
- **Dar pencerede sekme çubuğu kırpılması:** Editör sütununda sekme çubuğu ve yol çubuğu yükseklik baskısıyla ezilip kırpılıyordu; artık sabit yükseklikte kalıyor (telefon/tablet genişliklerinde doğrulandı).
- **Etkinlik çubuğu taşması:** Seçili etkinlik düğmesi ve sol göstergesi çubuk kartının kenarına taşıyordu; düğme 40 px'e indi ve sol gösterge çizgisi tamamen düğmenin içine, yuvarlak köşeli olarak alındı. Asıl neden: çubuk kartı 39 px'e daralıyordu, artık sabit 48 px.
- **Dar editörde sekmeler görünür:** Yapay zekâ, önizleme veya kenar çubuğu açıkken editör daraldığında sekmeler eylem düğmelerinin altında kayboluyordu. Sekme listesi artık en az bir sekme gösterir; dar editörde bölme, kaydet, kopyala, indir ve önizleme düğmeleri "⋯" menüsünde toplanır. Koyu temalarda pasif sekmeler zeminden daha net ayrışır.
- **Telefon ve tablet düzeni:** 760 px altında kenar çubuğu editörü ezmeden üstüne biner (dışına dokunmak veya dosya seçmek kapatır, telefonda kapalı başlar); eskiden ~160 px'e sıkışan editör ve üst üste binen sekme düğmeleri düzeldi. Mobil tarayıcı adres çubuğunda yükseklik doğru hesaplanır, sayfa sıçraması engellendi. Etkinlik çubuğundaki aktif gösterge çizgisi kart dışına taşmıyor.
- **Yapay zekâ paneli taşmaları ve hatalar:** Model ve düşünme menüleri artık giriş kartına göre açılır (dar panelde yana taşıp kesilmez); durum şeridi ve kaydırıcı düğmeleri dar genişlikte taşmaz, kaydırıcı okları RTL'de doğru kenarda; ajan durum şeridindeki etiket kısalır. Panel açılışında dikte modelleri listesi yüklenmiyordu, düzeltildi.
- **Gerçek terminal başlatma hatası görünür:** Gerçek terminal (PTY) oturumu başlatılamazsa (ör. Git Bash bulunamadı) panel boş kalıyordu; artık nedeni panelin üstünde kırmızı bir uyarıyla gösteriliyor.

#### Güvenlik
- **Terminal oturum kimlikleri:** Kimlik sonekleri artık kripto rastgelelikten üretiliyor (CodeQL "insecure randomness" uyarısı giderildi).

#### İyileştirmeler
- **Ana sayfada Gezgin açık kalır:** Ana sayfaya geçince (ev düğmesi ya da klasörü kapatma) kenar çubuğu artık kapanmıyor; yalnız sen kapatınca kapanır.
- **Tamamı kapalı menü kategorileri etkileşimsiz:** İçindeki tüm öğeler kullanılamayan kategoriler (ör. klasör açık değilken Düzenle, Seçim, Terminal) artık tıklanmaz, açılmaz, klavyeyle gezilmez ve üzerine gelince menü geçişi yapmaz; hem kompakt "Menü" açılırında hem üst menü çubuğunda. Kapalı tekil öğeler de basılmaz kalır, nedenini söyleyen ipucu durur.
- **Kullanılmayan menü öğeleri koyu:** Menülerde kapalı (kullanılamayan) öğeler, kısayolları ve tamamı kapalı kategori başlıkları soluk griye değil koyu (neredeyse siyah) tona çekildi; kompakt "Menü" açılırında ve üst menü çubuğunda aynıdır.
- **Üst menü başlıkları net ve yumuşak:** Tam ekranda Dosya, Düzenle, Terminal… başlıkları kullanılabilirse beyaz, dosya/klasör açık değilken hiçbir öğesi kullanılamayanlar koyu görünür (Menü açılırında da aynı). Açık başlık vurgulu ve altında animasyonlu çizgiyle belli oluyor; geçişler ortak hareket jetonlarıyla yumuşak.
- **Menü açılırı akordeon oldu:** Pencereli görünümdeki "Menü" düğmesi artık grupları (Dosya, Düzenle…) aynı listede açılır-kapanır başlıklar olarak gösteriyor; ok simgesi döner, açık grup vurgulanır, alt öğeler girintili çizgiyle ayrılır. Klavye: ↑ ↓ gezinir, → açar, ← kapatır, Enter çalıştırır.
- **Pencereli görünümde küçük üst çubuk:** Pencere tam ekran/büyütülmüş değilken menü ("Menü" tek düğmede toplanır), hızlı düğmeler ve pencere denetimleri daha küçük ve sıkı; üst çubuk daha az yer kaplıyor.
- **Arama çubuğu tam ortada:** Üst çubuk üç sütunlu ızgaraya geçti; arama kartı pencere genişliği ne olursa olsun tam ortada kalıyor, sol ve sağ kartlar kendi kenarlarına hizalı ve içeriği kadar.
- **Üst çubuk kartları içeriği kadar:** Sol (menü) ve sağ (düğmeler) kartlar artık boşluğa uzamıyor, içindekiler kadar yer kaplıyor; aradaki boşluk pencereyi sürüklemeye yarıyor.
- **Üst çubukta ayrı kartlar:** Logo+menü, arama ve sağdaki düğmeler/pencere denetimleri artık her biri kendi kenarlığı olan ayrı kart.
- **Fluent başlık çubuğu:** Üst çubuk bölümlere ayrıldı: logo ve menü başlıkları ince bir ayırıcıyla ayrılır, menü öğeleri yumuşak köşeli ve dolgulu hover alır; arama/komut alanı dolgulu hap oldu; sağdaki düğmeler iki gruba (klasör/önizleme/ayarlar ve kenar çubuğu/alt panel) bölündü ve etkin düğmeler vurgulu görünür; pencere denetimleri ayrı bir ayırıcının ardında, kapat düğmesi çerçevenin köşesine uyar.
- **Sekme çubuğunda + düğmesi kalktı:** Sekmelerin yanındaki yeni sekme (+) düğmesi kaldırıldı; yeni dosya Ctrl+N, menü veya karşılama ekranından açılır.
- **Kenar çubuğu boşlukları dengelendi:** Kenar çubuğu kapalıyken etkinlik çubuğu ile editör arasındaki boşluk artırıldı (2 → 10 px); açıkken kenar çubuğu ile editör arası 12 px'ten 8 px'e düşürüldü.
- **Kenar çubuğu ile editör arası boşluk biraz daha açıldı** (8 → 12 px); sürükleme çizgisi boşluğun ortasında.
- **Etkinlik çubuğu ölçeği geri geldi:** Soldaki çubuğun simgeleri eski boyutuna (24 px) döndü ve düğmeler büyüdü; yalnız simge ile kenarlık arasındaki boşluk azaldı (şerit 50 → 48 px).
- **Sekme editöre akarak bağlanır:** Seçili sekmenin alt köşelerinde, sekme ile editör birleştiği yerde hissedilmeyecek kadar ince içe dönük yuvarlama var.
- **Daha sade, yumuşak sekmeler:** Seçili sekmenin üstündeki vurgu çizgisi kaldırıldı; seçili sekme kenarlıksız olarak editör zeminiyle yumuşakça birleşiyor. Sekmelerin solundaki gereksiz boşluk kalktı, ilk sekme karta bitişik başlıyor.
- **Editöre bitişik sekmeler:** Etkin sekme editör zeminiyle birleşir (alt çizgi onun altında kesilir), üstte vurgu çizgisi ortadan açılır; geçişler yumuşaktır.
- **Kenar çubuğu geçişi ve boşluğu:** Kenar çubuğu ile editör arasındaki boşluk biraz arttı; kenar çubuğu açılıp kapanırken genişlik, boşluk ve kart birlikte akıcı biçimde kayıp solar (eski zıplama giderildi). Yeniden boyutlandırma çizgisi hover'da gecikmeyle yumuşakça belirir.
- **Sekme ipucu editör temasında:** Sekmenin üzerine gelince çıkan dosya yolu kutusu artık sistem kutusu yerine temaya uyumlu, kısa gecikmeyle yumuşakça beliren bir ipucu (dosya adı + klasör yolu).
- **Yüzen, VS Code havalı arayüz:** Başlık, etkinlik şeridi, kenar çubuğu, editör, önizleme, AI paneli ve durum çubuğu daha yuvarlak (10 px) ve aralarında daha geniş boşlukla yüzen kartlar oldu; her kartta tek, yumuşak bir gölge var. Sekmelerin üst köşeleri daha yuvarlak, aralarında küçük boşluk var. Etkinlik çubuğu simgeleri normal boyuta (22 px) döndü; yalnız yan boşluklar azaldı (şerit 50 → 44 px). Hover, geçiş ve gecikmeli ipucu efektleri korundu.
- **Daha canlı etkinlik çubuğu:** Hover'da yumuşak zemin kapsülü ve hafif yukarı kalkan simge, etkin öğede ortadan açılan gösterge çizgisi; öğe adı ve kısayolu kısa bir gecikmeden sonra yana kayarak beliren ipucuyla gösterilir.
- **AI düğmesi arama çubuğunun içinde:** Yapay zekâ paneli düğmesi, VS Code'daki gibi üst çubuktaki arama alanının içine, en sağa ayrı bir bölme olarak yerleşti; panel açıkken vurgulu görünür.
- **Tip denetimi sıkılaştı:** TypeScript `strict` ve kullanılmayan değişken denetimi açıldı; kalan tip hataları, kullanılmayan içe aktarmalar ve ölü kod temizlendi. Tailwind 4 önerilerine uyum: `size-*`, sonek `!` ve `wrap-*` sınıfları.
- **Tamamlama modeli varsayılanı küçüldü:** Kurulu küçük modele (`qwen2.5-coder:0.5b`) geçildi; satır içi öneriler çok daha hızlı. Eski varsayılanda kalmış kayıtlar otomatik taşınır, özel seçim korunur; sohbet ve ajan modeli 7b kalır.
- **Eski AI sağlayıcı kodu temizlendi:** Arayüzden erişilemeyen yerleşik model, Anthropic ve OpenAI desteği ile API anahtarı alanları kaldırıldı (uygulama paketi ~110 MB küçülür). Yapay zekâ yalnız yerel Ollama ile çalışır.
- **Terminal paneli Fluent geçişleri:** Alt paneldeki sekmeler artık tek bir yumuşak "hap" ile birbirine kayarak geçiyor (alttaki kısa vurgu çubuğu hapla birlikte hareket eder); sekme içeriği sekme sırasına göre yandan hafifçe kayarak belirir, terminal ve oturum değişiminde yumuşak solma var. Yeni terminal düğmesi bölünmüş düğme oldu, sağdaki oturum listesi yuvarlak kart satırlarına döndü. Koyu/açık temada doğru görünür; "Animasyonlar" kapalıyken ve azaltılmış harekette hareket durur.

### English
#### New features
- **Close folder and go home:** Added a home button in the Explorer header plus "Close folder and go home" in the File menu and command palette. It asks about unsaved files first, then clears tabs and the tree and opens the welcome page (and disconnects a remote session if any).
- **Remote window picker:** The bottom-left status bar button (or Command Palette → "Open a remote window") opens a VS Code-style picker: continue on github.dev, Tunnel (soon), SSH (opens the Remote Server dialog), Dev Container (soon), WSL (in the terminal on Windows), GitHub Codespace and Remote Repository (opens on GitHub). Unavailable options appear disabled. In 8 languages.
- **Remote server (SSH):** Like VS Code Remote-SSH, you can connect to a remote server, open its folder in the Explorer, edit and save files, and use a remote terminal (File menu, command palette, welcome screen and the button at the left of the status bar). Passwords are never saved; the server fingerprint asks for confirmation on first connect and the connection is refused if it changes. SSH agent, private key and password are supported. In this first version the Git panel, search and AI tools are not available in a remote folder.
- **Redesigned bottom panel:** Tabs now have icons and counters: Problems, Output, Debug console, Terminal and Tests. Output has a level filter (error/warning/info), search, copy and auto-scroll. The debug console shows session output and evaluates expressions (↑/↓ history). The Tests tab finds the project's test scripts, runs them in the terminal and summarizes passed/failed/skipped counts, duration and failed test names from Jest, Vitest, Node test runner and pytest output. A shell/folder/branch strip was added above the terminal. The look follows Fluent: filled pill tabs, rounded filter badges, underline-focus search and expression fields, rounded row/card surfaces. In 8 languages.
- **Commit history in the status bar:** When a repository is open, a commit icon with the last commit's account and time (e.g. "Oray · 2 min ago") appears next to line/column; clicking it lists the latest commits (message, author, time, short hash, branch/tag badges, a lines added/deleted badge on each commit's title line: +247 −9), the current branch, ahead/behind counts and the remote. Each commit row expands and collapses to list the changed files with lines added/deleted per file. The bottom button opens the Git panel and becomes "Close Git panel" while it is open. Times follow the UI language. In 8 languages.
- **Model picker in the panel:** The model menu under the AI input box picks a separate model for Chat and Agent (models installed in local Ollama, with a Fast/Strong hint). The same menu picks the dictation (Whisper) model; the server restarts with the new model. Settings no longer has a model selector.
- **Dictation settings:** Settings > AI > Voice gains dictation language (interface language / automatic) and "Send automatically after dictation". Because dictation runs fully on this computer, the consent switch is gone; just press the microphone.
- **Git Bash terminal:** The terminal bar gets a Git-icon quick button next to + and a "Git Bash · full" entry in the dropdown (the button shows when Git for Windows is installed; otherwise the entry is dimmed and a tooltip explains why); it opens as a real terminal in the workspace folder. It can also be picked in Settings > Terminal > Default shell; PowerShell is used when Git Bash is missing.
- **Installed terminals in the list:** The add-terminal list (the arrow next to +) now detects the shells installed on the computer: PowerShell 7, Windows PowerShell, CMD, Git Bash, WSL distributions (Ubuntu etc.), Cygwin, MSYS2 and Nushell. All open as real terminals in the workspace folder; the list is rescanned each time it opens, so newly installed shells appear right away.

#### Fixes
- **Windows installer build:** After SSH landed, the desktop build in CI failed on an optional native package (cpu-features); native rebuild is now off so the installer builds again. PRs get a packaging check and releases can be re-run by hand.
- **White area at the editor's right edge:** The minimap slider and scrollbar shadow now use soft colors matching the dark/light theme.
- **Top bar overflow:** When the window was not maximized, the search box in the top bar took too much space and pushed the right-side buttons and window controls out; the search box is narrower and shrinks when needed, and the right zone always stays fully visible.
- **Responsive title bar:** In narrow windows (phone/tablet) the buttons on the right were clipped and disappeared. The title bar now adapts to its width: the folder/preview/settings group hides first, then the search label and the AI split (search becomes icon-only); the sidebar and bottom-panel buttons stay visible at every width. Verified at 360, 520, 640, 900 and 1500 px.
- **GitHub sign-in code copy:** The copy button next to the code sometimes did nothing; copying now goes through the main process (only the pending sign-in code can be copied).
- **Tab bar clipping in narrow windows:** The tab bar and breadcrumb row in the editor column were squashed and clipped under height pressure; they now keep their fixed height (verified at phone and tablet widths).
- **Activity bar overflow:** The selected activity button and its left indicator spilled to the bar card's edge; the button is now 40 px and the left indicator line now sits fully inside the button with rounded ends. Root cause: the bar card shrank to 39 px; it is now a fixed 48 px.
- **Tabs stay visible in a narrow editor:** When the AI, preview or sidebar panel narrowed the editor, tabs vanished under the action buttons. The tab list now always shows at least one tab; in a narrow editor the split, save, copy, download and preview buttons collapse into a "⋯" menu. Inactive tabs stand out more from the background in dark themes.
- **Phone and tablet layout:** Below 760 px the sidebar now overlays the editor instead of squeezing it (tap outside or pick a file to close; it starts closed on phones); the editor that used to be squeezed to ~160 px and the overlapping tab buttons are fixed. Height is computed correctly with mobile browser address bars and page bounce is prevented. The active indicator in the activity bar no longer sticks out of its card.
- **AI panel overflows and bugs:** The model and thinking menus now open relative to the input card (no more clipping sideways in a narrow panel); the status bar and slider buttons no longer overflow at narrow widths, slider arrows sit on the correct edge in RTL, and the agent status label truncates. The dictation model list was not loaded when the panel opened; fixed.
- **Real terminal start errors are visible:** When a real terminal (PTY) session failed to start (e.g. Git Bash not found) the panel stayed blank; the reason now appears as a red notice at the top of the panel.

#### Security
- **Terminal session IDs:** ID suffixes now come from cryptographic randomness (fixes the CodeQL "insecure randomness" alert).

#### Improvements
- **Explorer stays open on the home page:** Going home (home button or closing a folder) no longer hides the sidebar; it closes only when you close it.
- **Fully disabled menu categories are inert:** Categories whose items are all unavailable (e.g. Edit, Selection, Terminal when no folder is open) can no longer be clicked, opened, reached with the keyboard, or switched to by hovering, in both the compact "Menu" dropdown and the top menu bar. Individual disabled items stay unclickable and keep their explanatory hint.
- **Unavailable menu items are darker:** Disabled menu items, their shortcuts and category titles whose items are all disabled now use a dark (near-black) tone instead of faded gray, in both the compact "Menu" dropdown and the top menu bar.
- **Clearer, smoother top menu titles:** In full screen, File, Edit, Terminal… titles are white when usable and dark when none of their items are available (no file/folder open); the Menu dropdown does the same. The open title gets a highlight and an animated underline, with transitions on the shared motion tokens.
- **Menu dropdown is now an accordion:** In windowed mode the "Menu" button shows groups (File, Edit…) as expandable headings in the same list; the chevron rotates, the open group is highlighted and its items are indented with a guide line. Keyboard: ↑ ↓ move, → opens, ← closes, Enter runs.
- **Smaller top bar when windowed:** Whenever the window is not maximized/full screen, the menu (collapsed into one button), quick buttons and window controls are smaller and tighter, so the top bar takes less room.
- **Search bar exactly centered:** The top bar now uses a three-column grid; the search card stays exactly centered at any window width, while the left and right cards align to their edges and fit their content.
- **Top bar cards fit their content:** The left (menu) and right (buttons) cards no longer stretch into the free space; they take only as much room as their content, and the gap between them drags the window.
- **Separate cards in the top bar:** Logo+menu, search and the right-side buttons/window controls are now each their own bordered card.
- **Fluent title bar:** The top bar is split into sections: the logo and menu titles are separated by a thin divider and menu items get soft rounded hover fills; the search/command field is a filled pill; the buttons on the right are split into two groups (folder/preview/settings and sidebar/bottom panel) with highlighted active buttons; window controls sit behind their own divider and the close button follows the frame corner.
- **Removed the + button from the tab bar:** The new-tab (+) button next to the tabs is gone; open a new file with Ctrl+N, the menu or the welcome screen.
- **Sidebar spacing balanced:** With the sidebar closed, the gap between the activity bar and the editor increased (2 → 10 px); with it open, the gap between the sidebar and the editor was reduced from 12 px to 8 px.
- **Slightly wider gap between the sidebar and the editor** (8 → 12 px); the resize line sits in the middle of the gap.
- **Activity bar scale restored:** Icons on the left bar are back to the original 24 px and buttons are larger; only the spacing between icon and border shrank (strip 50 → 48 px).
- **Tab flows into the editor:** The selected tab has a subtle inward curve at its bottom corners where it joins the editor surface.
- **Simpler, softer tabs:** The accent line on top of the selected tab is gone; the selected tab blends softly into the editor surface without a border. The needless gap before the first tab is removed so tabs start flush with the card.
- **Tabs joined to the editor:** The active tab merges with the editor surface (the bottom line is cut beneath it) and an accent line opens from the center on top; transitions are smooth.
- **Sidebar transition and spacing:** The gap between the sidebar and the editor grew slightly; when the sidebar opens or closes, its width, the gap and the card now slide and fade together smoothly (the old jump is gone). The resize line fades in softly after a short hover delay.
- **Tab tooltip matches the editor theme:** The file-path box shown when hovering a tab is now a theme-matched tooltip (file name + folder path) that fades in after a short delay instead of the system box.
- **Floating, VS Code-style UI:** The title bar, activity bar, sidebar, editor, preview, AI panel and status bar are now rounder (10 px) floating cards with wider gaps and a single soft shadow each. Tab top corners are rounder with a small gap between tabs. Activity bar icons are back to normal size (22 px); only the side spacing shrank (strip 50 → 44 px). Hover, transition and delayed tooltip effects stay.
- **Livelier activity bar:** Hover shows a soft background capsule and a slightly lifted icon, the active item has an indicator that opens from the center, and item name plus shortcut appear in a tooltip that slides in after a short delay.
- **AI button inside the search bar:** The AI panel button now sits inside the top search field as a separate segment at the far right, like in VS Code, and is highlighted while the panel is open.
- **Stricter type checking:** TypeScript `strict` and unused-variable checks are on; remaining type errors, unused imports and dead code were cleaned up. Aligned with Tailwind 4 suggestions: `size-*`, suffix `!` and `wrap-*` classes.
- **Smaller default completion model:** Inline suggestions now default to the installed small model (`qwen2.5-coder:0.5b`) and are much faster. Records still on the old default migrate automatically, custom choices are kept; chat and agent stay on 7b.
- **Legacy AI provider code removed:** The unreachable built-in model, Anthropic and OpenAI support and API key fields were removed (the app package shrinks by ~110 MB). AI works only with local Ollama.
- **Fluent transitions for the terminal panel:** Tabs in the bottom panel now slide between each other with a single soft pill (the short accent bar moves with it); tab content eases in from the side according to tab order, and switching terminals or sessions fades smoothly. The new-terminal button became a split button and the session list on the right turned into rounded card rows. Looks right in dark and light themes; motion stops when "Animations" is off or reduced motion is set.

## 1.5.1 - 18.11.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Ajan ekranı sadeleşti ve netleşti:** Ajan modunda ikinci vurgu rengi (violet) kalktı, panel tek vurguyla (indigo) çalışıyor; gölgeler kaldırıldı. Durum şeridi adımı üst sınırla gösterir (ör. "Adım 3 / 20"). Düzenleme onaylarında eklenen satırlar yeşil, silinenler kırmızı görünür; klasör güveni ve dış sağlayıcı rıza kartları kalkan simgesi taşır; `edit_lines` aracı dosya simgesiyle gösterilir.

### English
#### Improvements
- **Agent screen simplified and clearer:** Agent mode no longer uses a second accent color (violet); the panel uses a single accent (indigo) and shadows are gone. The status bar shows the step against its limit (e.g. "Step 3 / 20"). In edit approvals, added lines are green and removed lines red; folder-trust and external-provider consent cards carry a shield icon; the `edit_lines` tool shows a file icon.

## 1.5.0 - 17.11.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Bölünmüş editör:** Editörü sağa veya alta böl (Ctrl+\ / Ctrl+Alt+\), sekmeyi sürükleyerek gruplar arası taşı. Aynı dosya iki grupta açılabilir, içerik ortaktır, bölme oturumla geri yüklenir.
- **Kısayol özelleştirme:** Komut paletinden "Klavye kısayollarını aç" ile kısayolları değiştir, kaldır, sıfırla. Çakışmalar uyarılır, atamalar yalnız bu bilgisayarda saklanır.
- **Çalışma alanında bul-değiştir:** Arama panelinde değiştirme alanı ve tam kelime seçeneği; değişiklikler önce dosya ve satır bazında önizlenir, istediğin satırı hariç tutup onaylayarak uygularsın.
- **Görev çalıştırıcı:** `.nova/tasks.json` ve `package.json` scriptleri komut paletinden ve Çalıştır menüsünden terminalde çalışır. "Tüm eşleşmeleri seç" ve çoklu imleç komutları palete eklendi.
- **Yerel geçmiş ve zaman çizelgesi:** Her kayıtta eski sürüm yalnız bu bilgisayarda saklanır (dosya başına 30 sürüm, ayardan kapatılabilir); sürümleri karşılaştırıp geri yükleyebilir, silinen dosyaları kurtarabilirsin.
- **Kullanıcı snippet'leri:** `.nova/snippets.json` ve genel dosyadan editörde tamamlama olarak gelir; paletten düzenlenir.
- **Oturum geri yükleme:** Açık sekmeler ve kaydedilmemiş taslaklar açılışta (onayınla) geri yüklenir; Ctrl+Shift+T kapatılan sekmeyi geri açar. Veriler yalnız bu bilgisayarda tutulur.

#### Düzeltmeler
- **Veri kaybı önlemleri:** Kaydedilmemiş sekme kapatılırken veya pencere kapanırken Kaydet/Kaydetme/İptal sorulur; silme başarısızsa sekme kapanmaz, klasör silinince içindeki sekmeler de kapanır; diskte silinen ya da değişen dosya sekmede uyarı olarak görünür ve otomatik kayıt onu ezmez; yazarken kayıt tamamlanırsa yeni yazılanlar kaybolmaz.
- **Beyaz ekran yerine hata ekranı:** Bir bileşen hatasında "Yeniden yükle" gösterilir. Silinen dosyalar önce çöp kutusuna gider.
- **Kapanış ve terminal:** Kaydet penceresinde karar verirken uygulama artık 5 sn sonra kapanmıyor; terminalde `cd` ve komut sırası bozulmuyor, özel karakterli klasör yollarına `cd` çalışıyor; ön sürümlü eklenti güncellemesi doğru karşılaştırılıyor.

#### Güvenlik
- **Çalışma klasörü güveni:** Güvenilmeyen klasör kısıtlı modda açılır (dil sunucuları ve hata ayıklayıcı kapalı, git yalnız okuma). Ayarlar > Güven ve rıza'dan güvenilen klasörleri ve yapay zekâ rızalarını geri alır, ortak düzenleme oda kimliğini ayarlarsın.
- **Önizleme ayrı köken ve sıkı CSP:** Kod önizlemesi ayrı bir şemadan (nova-preview) kendi ilkesiyle çalışır; uygulamanın içerik güvenlik ilkesinde eval ve satır içi betik yok, ağ erişimi daraltıldı. Yerel model indirmeleri SHA-256 ile doğrulanır. Harici sağlayıcıya giden ajan araç sonuçları da anahtar kalıplarından temizlenir.
- **Arama ve görev güveni:** Regex aramasında iç içe nicelikli desenler ve çok uzun satırlar sınırlandı, aramaya 8 sn süre bütçesi getirildi; görev çalıştırma klasör güvenine bağlandı.

#### İyileştirmeler
- **Daha az gecikme:** Yazarken içerik dosya ağacına kopyalanmıyor, sekme geçişinde editör yeniden kurulmuyor, imleç hareketi tüm uygulamayı çizmiyor; ağaç yenilemesi yalnız değişen klasörleri okur ve `.gitignore` klasörlerinin derinine inmez.
- **Kısayollar ve paket boyutu:** Ayarlar > Kısayollar artık düzenlenebilir; ana paket küçüldü, ayar ve Git metinleri paneller açılınca yükleniyor.

### English
#### New features
- **Split editor:** Split the editor right or down (Ctrl+\ / Ctrl+Alt+\) and drag tabs between groups. The same file can be open in both groups with shared content, and the split is restored with the session.
- **Customizable shortcuts:** Use "Open keyboard shortcuts" in the command palette to change, remove or reset shortcuts. Conflicts are flagged and assignments are stored only on this computer.
- **Workspace find and replace:** The search panel has a replace field and a whole-word option; changes are previewed per file and line, and you can exclude lines and apply after confirming.
- **Task runner:** Tasks from `.nova/tasks.json` and `package.json` scripts run in the terminal from the command palette and the Run menu. "Select all occurrences" and multi-cursor commands were added to the palette.
- **Local history and timeline:** On every save the previous version is kept only on this computer (30 versions per file, can be turned off); compare versions, restore them and recover deleted files.
- **User snippets:** Snippets from `.nova/snippets.json` and a global file appear as editor completions and are edited from the palette.
- **Session restore:** Open tabs and unsaved drafts are restored on launch (with your confirmation); Ctrl+Shift+T reopens the last closed tab. Data stays on this computer.

#### Fixes
- **Data-loss protections:** Closing an unsaved tab or the window asks Save/Don't save/Cancel; a failed delete keeps the tab, deleting a folder closes its tabs; files deleted or changed on disk show a warning on the tab and auto-save will not overwrite them; typing while a save completes no longer loses new text.
- **Error screen instead of a white screen:** A component error shows "Reload". Deleted files go to the recycle bin first.
- **Quit and terminal:** The app no longer closes after 5 s while you decide in the Save dialog; terminal `cd` and the command keep their order and `cd` works for folder paths with special characters; pre-release extension updates compare correctly.

#### Security
- **Workspace trust:** Untrusted folders open in restricted mode (language servers and debugger off, git read-only). Settings > Trust and consent lets you revoke trusted folders and AI consents and set the collaboration room ID.
- **Isolated preview origin and strict CSP:** Code preview runs from a separate scheme (nova-preview) with its own policy; the app's content security policy has no eval or inline scripts and narrower network access. Local model downloads are verified with SHA-256. Agent tool results sent to external providers are also scrubbed of key patterns.
- **Search and task trust:** Regex search limits nested quantifiers and very long lines and has an 8 s time budget; running tasks now depends on folder trust.

#### Improvements
- **Less lag:** Typing no longer copies content into the file tree, switching tabs no longer rebuilds the editor, cursor moves no longer redraw the whole app; tree refresh reads only changed folders and does not descend into `.gitignore` folders.
- **Shortcuts and bundle size:** Settings > Shortcuts is now editable; the main bundle shrank and settings and Git texts load when their panels open.

## 1.4.2 - 17.11.2026
<!-- level: patch -->
### Türkçe
#### Düzeltmeler
- **Dosya yazma ve kapanış:** Dosya yazma atomik ve eşzamansız; 5 MB üstü ve ikili dosyalar uyarıyla ele alınır; UTF-8 BOM korunur; kapanışta dil sunucuları, terminal, hata ayıklayıcı ve ajan komutları süreç ağacıyla sonlandırılır (yetim süreç kalmaz).

#### Güvenlik
- **Pencere ve alt süreç sertleştirmesi:** Pencere sandbox'ı açıldı; gezinme ve dış bağlantılar kısıtlandı (yalnız https). Dosya erişimi symlink/junction kaçışına karşı korunuyor. Git güvenilmeyen depolara karşı sertleştirildi; hata ayıklayıcı ve dil sunucuları yalnız izin verilen ortam değişkenleriyle başlıyor (hata ayıklanan program kabuktaki özel ortam değişkenlerini artık görmez). PowerShell oturumu `Bypass` yerine `RemoteSigned` çalışıyor.
- **Yapay zekâ ajanı için güven ve rıza:** Ajan komutları güvenilmeyen klasörde onay ister; `.git` altına yazma ve ek gizli dosyaların okunması engellendi; dış sağlayıcıya ilk gönderimde açık rıza alınır ve anahtar kalıpları temizlenir; API anahtarları arayüze geçmez; özel API adresi ilk kullanımda onaylanır.
- **Ortak düzenleme sunucusu:** Token artık URL yerine WebSocket alt protokolüyle gider; oda adında yerel yol yok (rastgele oda kimliği); bozuk istek sunucuyu düşürmez; başarısız deneme sınırı, Origin denetimi, bağlantı/oda üst sınırı ve boş odaların temizlenmesi eklendi. Eski istemciler için sunucuda `NOVA_SYNC_ALLOW_QUERY_TOKEN=1` gerekir.
- **Önizleme sandbox'ı:** Yerel sunucu kipinde `allow-same-origin` kaldırıldı; bağlantı açma yalnız gerçek tıklamayla ve hız sınırlı.
- **Paket ve CI:** Electron fuse'ları (yalnız asar'dan yükleme, asar bütünlüğü) açıldı; CI action'ları commit SHA'ya sabitlendi; Dependabot otomatik birleştirme yalnız geliştirme bağımlılıkları ve action'larla sınırlandı. Kod imzalama için `CSC_LINK` secret'ı tanımlanınca imzalı çıkar.

#### İyileştirmeler
- **Daha hızlı etkileşim:** Git durumu 7 yerine 3 süreçle okunur; kendi yazımımız dosya izleyiciyi tetiklemez; dil sunucusuna artımlı değişiklik gider; arama iptal edilebilir ve paralel; yapay zekâ tamamlaması yalnız gereken metin parçasını gönderir; ayar kaydırıcıları, Git paneli ve ajan durum şeridi daha az yeniden çizim yapar; büyük dosyada ağır editör özellikleri otomatik kapanır; açılış ekranı uygulama hazır olunca kapanır.
- **Arapça sağdan sola ve erişilebilirlik:** Arapça arayüz RTL akar, sayfa dili ayarlanır; bölüm başlıkları klavyeyle açılır; düşük kontrastlı metinler düzeltildi; gölge yığınları ve degradeler sadeleşti; animasyon süreleri hareket jetonlarına bağlandı.

### English
#### Fixes
- **File writes and shutdown:** File writes are atomic and asynchronous; files over 5 MB and binary files are handled with a warning; UTF-8 BOM is preserved; on quit, language servers, terminals, the debugger and agent commands are terminated as process trees (no orphan processes).

#### Security
- **Window and child-process hardening:** The window sandbox is on; navigation and external links are restricted (https only). File access is protected against symlink/junction escapes. Git is hardened against untrusted repositories; the debugger and language servers start with an allow-listed environment (a debugged program no longer sees custom shell environment variables). PowerShell sessions run `RemoteSigned` instead of `Bypass`.
- **Trust and consent for the AI agent:** Agent commands ask for confirmation in untrusted folders; writes into `.git` and reads of more secret files are blocked; the first send to an external provider needs explicit consent and key patterns are scrubbed; API keys no longer reach the UI; a custom API address is confirmed on first use.
- **Collaboration server:** The token now travels in a WebSocket subprotocol instead of the URL; room names no longer contain a local path (random room id); malformed requests cannot crash the server; failed-attempt limits, Origin checks, connection/room caps and cleanup of empty rooms were added. Old clients need `NOVA_SYNC_ALLOW_QUERY_TOKEN=1` on the server.
- **Preview sandbox:** `allow-same-origin` was removed in local-server mode; opening links needs a real click and is rate-limited.
- **Package and CI:** Electron fuses (load only from asar, asar integrity) are on; CI actions are pinned to commit SHAs; Dependabot auto-merge is limited to dev dependencies and actions. Releases are signed once the `CSC_LINK` secret is set.

#### Improvements
- **Faster interaction:** Git status uses 3 processes instead of 7; our own writes no longer trigger the file watcher; incremental changes go to the language server; search is cancellable and parallel; AI completion sends only the needed text slice; settings sliders, the Git panel and the agent status bar re-render less; heavy editor features turn off automatically for large files; the splash closes as soon as the app is ready.
- **Arabic right-to-left and accessibility:** The Arabic UI flows RTL and the page language is set; section headers open with the keyboard; low-contrast text was fixed; shadow stacks and gradients were simplified; animation durations use the motion tokens.

## 1.4.1 - 17.11.2026
<!-- level: patch -->
### Türkçe
#### İyileştirmeler
- **Dil adları doğru yazılıyor:** Durum çubuğundaki dil adı artık dilin resmi yazımıyla görünür (JavaScript, TypeScript, C#, Python, F#, HTML…).

### English
#### Improvements
- **Proper language names:** The language shown in the status bar now uses the official spelling (JavaScript, TypeScript, C#, Python, F#, HTML…).

## 1.4.0 - 17.11.2026
<!-- level: minor -->
### Türkçe
#### Yeni özellikler
- **Yeni renk temaları, vurgu renkleri ve yazı tipleri:** Ayarlar → Görünüm → "Renk teması": 10 hazır tema (koyu: Gece Yarısı, Orman, Orkide, Kor, Arduvaz, Mürekkep; açık: Kâğıt, Sis, Nane, Gül). Tema seçince arayüz, editör, terminal ve sözdizimi renkleri birlikte değişir; mod (koyu/açık) temadan gelir. Vurgu rengi her temanın üstünde çalışır ve 5 yeni renk eklendi (Mor, Camgöbeği, Kırmızı, Kehribar, Limon yeşili). Arayüz yazı tipi 14, kod yazı tipi 12 seçeneğe çıktı (Bahnschrift, Calibri, Inter, Source Code Pro, IBM Plex, Hack, Iosevka…). Yazı tipleri cihazda kuruluysa kullanılır; yoksa yedek devreye girer. Tema geçişi yumuşak.
- **Kayıtta kodu otomatik biçimlendir:** Ayarlar → Dosyalar → "Kayıtta kodu biçimlendir" açıkken Ctrl+S (menü, kaydet düğmesi ve komut paleti dahil) etkin dosyayı dilinin biçimlendiricisiyle düzenleyip kaydeder (JS/TS, JSON, CSS, HTML…). Biçimlendirici yoksa dosya olduğu gibi kaydedilir. Varsayılan kapalı; otomatik kayıtta ve Çalıştır öncesi kayıtta çalışmaz.
- **Yeni karşılama ekranı, logo gölgesi ve hareket sistemi:** Karşılama sayfası yenilendi: üstte hızlı eylemler, kartlarda kademeli giriş ve hover efektleri, kısayol ipuçları. Arka plan eskisi gibi sade kaldı. NovaCode logosu temaya uyumlu gölge alıyor (koyu temada siyah, açık temada yumuşak gri). Geçiş, hover, alt çizgi ve gecikme efektleri tek bir jeton ve sınıf setine bağlandı; azaltılmış hareket ayarlarına uyuyor.
- **AI tamamlama menüsü (Copilot gibi):** Alt çubuktaki ✦ düğmesi menü açar: aç/kapat, bu dilde kapat, tetikleme (otomatik / manuel Alt+\), düşünme seviyesi (Hızlı/Dengeli/Derin ön ayarı), öneri biçimi (satır/blok/uzun), gecikme, uzunluk, önceki/sonraki bağlam, yaratıcılık ve alternatif sayısı kaydırıcıları, "şimdi öner". Aynı ayarlar Ayarlar → Yapay zekâ'da.
- **Öneri önizlemesi ve kısmi kabul:** Öneri görünürken araç çubuğu çıkar (kabul, kelime, önceki/sonraki öneri). Tab tümünü, Ctrl+→ kelimeyi, Ctrl+Alt+→ satırı kabul eder; Esc reddeder.
- **AI kod tamamlama:** Yazarken yapay zekâ, kodu gri "hayalet metin" olarak tamamlar (Tab ile kabul, Esc ile reddet). Yerel Ollama (qwen2.5-coder:7b) kullanır; kod bu bilgisayardan çıkmaz, .env ve anahtar dosyaları gönderilmez. Durum çubuğunda ✦ simgesi; Ayarlar → Yapay zekâ'dan açılıp kapatılır, gecikme ayarlanır.
- **İmleç konumu:** Alt çubukta "Sat 12, Süt 5" (seçili karakter sayısıyla); tıklayınca satıra git.
- **Kaynak denetimi genişledi:** Değişen dosyaya tıklayınca VS Code gibi fark (diff) sekmesi açılır (eklenen/silinen/değişen satırlar; yan yana veya satır içi). Dosyalar uzantısına göre simgeyle listelenir; sahnelenenler, değişiklikler, birleştirme çakışmaları ve raf (stash) ayrı bölümlerdir. Geçmişte bir commit'e tıklayınca değişen dosyaları ve farkı görürsün.
- **Dal/etiket seçici:** Alt çubuktaki dal adına basınca "Dal veya etiket seç" menüsü açılır (dal geç, yeni dal, şuradan yeni dal, uzak dal, etiket). Git panelindeki ⋯ menüsünde dal birleştir (çakışma çözümü ve iptal dahil), dal/etiket sil, etiket oluştur, stash, son commit'i düzelt/geri al, tümünü at, getir/çek/gönder var.
- **Sorunlar:** Alt çubukta hata ve uyarı sayacı (simgeli), alt panelde SORUNLAR sekmesi (Ctrl+Shift+M). Hatalı satırlar editörde kırmızı çizgi/zeminle, hatalı dosyalar sekmede ve dosya ağacında (klasörler dahil) kırmızı görünür. Sayaç açık dosyaları kapsar; TypeScript'te "modül bulunamadı" gibi yanlış pozitifler susturuldu.
- **Gerçek terminal (PTY):** Terminal artık xterm.js ile gerçek bir terminal (vim, htop, gerçek Ctrl+C, yeniden boyutlandırma, Ctrl+Tık ile dosya:satır bağlantısı). Eski terminal "klasik" olarak durur; ayar: Terminal modu.
- **Hata ayıklayıcı (Node/JavaScript):** Kesme noktaları (oluğa tık / F9), F5/F10/F11/Shift+F11/Shift+F5, değişkenler, çağrı yığını, ifade değerlendirme. Yalnız açık klasördeki .js/.mjs/.cjs dosyaları.
- **Dil sunucuları (LSP):** Python, Rust, Go, C/C++, C#, PHP, Ruby, Lua, YAML için tamamlama, üzerine gelme, tanıma git ve hata işaretleri; bilgisayarındaki sunucuyla (yalnız PATH'ten). Durum çubuğunda sunucu durumu; ayar: Dil sunucuları.
- **Metin tamponu ve `edit_lines`:** Piece table tabanlı tampon; ajan artık satır aralığını atomik değiştirebilir (onay önizlemesi ile).
- **Ajan modu otonom ve build yapabilir:** Klasör seçilmeden Ajan sekmesi kilitli kalır. Ajan arayüzü ayrışır (violet vurgu, çalışma durum şeridi, görev şablonları: derle/test/denetim/gözden geçir, değişen dosyalar özet kartı). Otonomi seviyeleri: onaylı / düzenlemeler otomatik / otonom: otonomda ajan derle → hatayı oku → düzelt → tekrar derle döngüsünü kendi yürütür (güvenli derleme/test komutları sıkı bir izin listesiyle onaysız çalışır; derlemeyi etkileyen dosya değişirse yine sorar). Başarısız komutlar kırmızı görünür, adım sınırı ayarlanabilir. `qwen2.5-coder` gibi modellerin düz metin olarak yazdığı araç çağrıları artık çalışır. AI ve ayar metinleri ayrı parçaya alındı (ana paket 602 KB → 529 KB).
- **AI paneli: sohbet yönetimi ve kontroller:** Sohbetler konuya göre otomatik kategorilenir (Hata, Özellik, Açıklama, Refaktör, Test, Belge, Genel; elle değiştirilebilir) ve listede kategoriye veya tarihe göre gruplanır, süzülür, sıralanır. Düşünme seviyesi ve yanıt uzunluğu artık panelden de ayarlanır. Sohbet ve Ajan için ayrı hızlı komutlar, mesaj kopyalama, "en alta in" düğmesi, onaylı sohbet silme; akış sırasında kasmaya yol açan sık kayıt giderildi.
- **Özel pencere düğmeleri:** Küçült / büyüt-aşağı al / kapat düğmeleri artık başlık çubuğunun tasarımına uyumlu, kendi çizdiğimiz simgelerle geliyor (Windows/Linux; macOS sistem düğmelerini korur). Kapat düğmesi üzerine gelince kırmızı olur.
- **Otomatik CI/CD:** oturum sonunda değişiklikler `auto/*` dalına gönderilir, PR açılır ve CI yeşilse otomatik birleştirilir; CI'da sürüm denetimi (`npm run version:check`), CI hatasında otomatik `ci-failure` issue'su, Dependabot'un aynı-major güncellemelerinde otomatik birleştirme.
- Yapay zekâ asistanı baştan yazıldı: Anthropic, OpenAI uyumlu ve Ollama (yerel) desteği, gerçek zamanlı akış, **Sor** ve **Ajan** modları (ajan projeyi okur/arar, dosya yazma ve komut çalıştırma için onay ister), görsel ekleme/yapıştırma, çoklu oturum geçmişi (yalnız cihazda), `/` komutları ve proje yönergeleri (`.nova/instructions.md`, `.nova/commands/*.md`). API anahtarı şifreli saklanır, arayüze geri okunmaz.
- Sesli dikte: mikrofonla konuş, metin sohbet kutusuna yazılsın (OpenAI uyumlu transkripsiyon; açık rıza ayarı, varsayılan kapalı).
- Komut paleti: `Ctrl+P` dosyaya git, `Ctrl+Shift+P` / `F1` komutlar, `Ctrl+G` satıra git; üst çubuktaki arama kutusu paleti açar.
- Projede ara (`Ctrl+Shift+F`): büyük/küçük harf ve düzenli ifade desteği, sonuca tıklayınca satıra gider.

#### Düzeltmeler
- **AI kod tamamlama artık ilk yazışta da çalışıyor:** Model uygulama açılırken arka planda yüklenir ve 30 dakika bellekte kalır; ilk öneri uzun beklemez. Model yüklenirken oluşan zaman aşımı, tamamlamayı 60 sn duraklatmaz.
- **Ölçek düzeltmesi:** Arayüz ölçeği kaydırıcısı sürüklerken yüzde değerinin kendi kendine gidip gelmesi ve takılma giderildi (değer bırakınca uygulanır, ok tuşları anında). Her ölçek değişiminde çıkan başlık çubuğu hatası kaldırıldı.
- **Klasör açma düzeltmeleri:** Yeniden başlatınca başlık "Gezgin" iken eski projenin dosyalarının görünmesi giderildi (eski klasör izleyicisi artık ağacı doldurmaz). Başka klasör açılınca eski projenin kaydedilmiş sekmeleri kapanır. Klasör diyaloğunun düğmesi "Klasörü Seç" oldu.

#### Güvenlik
- **Güvenlik:** dosya okuma/listeleme ve git/GitHub işlemleri yalnız açık çalışma klasöründe yapılır; önizleme için disk okuma yalnız izinli uzantılarla ve ≤4 MB.

#### İyileştirmeler
- **Sürüm notları düzenlendi:** Sürüm notları artık kategorili (Yeni özellikler, Düzeltmeler, İyileştirmeler, Güvenlik) ve Türkçe + İngilizce birlikte yayınlanır. Sürüm türü (düzeltme / yeni özellik / kırıcı değişiklik) notlardan otomatik belirlenir ve her sürüm GitHub'da etiketlenir.
- **Daha yumuşak ve tutarlı arayüz geçişleri:** Koyu/açık tema değişirken renkler artık anında zıplamıyor, yumuşakça dönüyor. Sekmeler VS Code tarzında: etkin sekmenin üst vurgu çizgisi ortadan açılıyor, sekme girişi, hover ve kapat düğmesi yumuşak; etkin sekme çubuğun dışındaysa kendiliğinden görünür alana kayıyor. Sekme değişince editör içeriği hafifçe belirir. Komut paleti ve Ayarlar penceresi yumuşak girişle açılır. Köşeler tek ölçeğe bağlandı (4/6/8 px), editörde seçim köşeleri yuvarlak. Renkler ve düzen aynı kaldı.
- **AI tamamlamada dil ayarı kalktı:** "Bu dilde etkin" anahtarı ve "Kapalı diller" ayarı kaldırıldı. Tamamlama tüm kod dillerinde otomatik çalışır (düz metin hariç); yalnız genel aç/kapa anahtarı kalır.
- **AI tamamlama süresi modelden bağımsız:** Ayarlarda ve ✦ menüsünde tek bir "Tamamlama süresi" kaydırıcısı var (0–3000 ms): yazmayı bıraktıktan sonra önerinin (önizleme) görünme süresi. Model hızlıysa öneri bu süre dolana kadar bekletilir, yavaşsa hazır olunca görünür; Alt+\ ile elle tetiklemede beklenmez. Hız profilleri (Anında/Hızlı/Dengeli/Derin) ve soğuma kaydırıcısı arayüzden kaldırıldı. AI tamamlama kapalıyken alt çubuktaki ve menüdeki ✦ simgesinin üstüne çapraz çizgi çekilir.
- **AI tamamlama için hız profilleri ve model seçimi:** ✦ menüsünde Anında / Hızlı / Dengeli / Derin profilleri (bekleme, soğuma, uzunluk ve bağlamı birlikte ayarlar) ve tamamlama modeli seçici eklendi. Daha küçük bir Qwen2.5-Coder modeli (ör. `qwen2.5-coder:1.5b`) önerileri kat kat hızlandırır. Varsayılan artık Hızlı: bekleme 100 ms. Anında profilinde ilk satır gelir gelmez öneri gösterilir. Menüde son önerinin süresi (ms) görünür. Token sınırında kesilen önerinin yarım son satırı atılır. Değiştirmediysen ayarların otomatik Hızlı profile geçer.
- **AI kod tamamlama dile uygun ve daha hızlı:** Öneriler artık yazdığın dilin söz dizimine ve kurallarına uyuyor: editörün girinti ayarına (sekme/boşluk) çevrilir, kapsam bitince (`}` ya da Python'da girinti düşünce) durur, sonraki kodda zaten var olan kapanışları tekrar etmez. Gecikme 450 ms'den 250 ms'ye, öneri uzunluğu ve bağlam kısaltıldı; satır ortasında üretim ilk satırda duruyor. Öneri yaklaşık 1 sn içinde geliyor. Eski varsayılan değerleri kullanıyorsan yeni hızlı değerlere otomatik geçilir; kendi ayarların korunur.
- **AI kod tamamlama modeli yazarken de yükleniyor:** Model yüklenirken yazmaya devam etmek yüklemeyi sürekli yarıda kesiyor ve öneri hiç çıkmıyordu. Yükleme artık yazma/iptalden bağımsız tamamlanıyor, yüklenirken gelen istekler aynı yüklemeyi bekliyor ve ısıtma ile öneri isteği aynı bağlam boyutunu kullanıyor (Ollama modeli boşuna yeniden yüklemiyor).
- **AI kod tamamlama zamanlaması yenilendi:** Öneri artık yazmayı bıraktığın anda (gecikme) ve önceki istekten sonra bir soğuma süresi geçince istenir. Yazarken iptal olan istekler gecikmeyi otomatik uzatır, öneri gelince eski haline döner; Ollama yanıt vermezse bekleme 3, 10, 30, 60 sn diye kademeli artar. ✦ menüsüne "Tamamlama soğuma süresi" kaydırıcısı eklendi; hızlı/dengeli/derin ön ayarları ikisini birlikte ayarlar.
- **AI tamamlama menüsü yeniden tasarlandı:** ✦ menüsü artık editör temasına (açık ve koyu) ve tek hizalama ızgarasına uyuyor: anahtarlar, segment düğmeleri ve kaydırıcılar aynı sağ kenarda bitiyor, satır aralıkları eşit, alt düğmeler eşit yarılar. Klavye odak halkaları eklendi.
- **GitHub giriş kodu otomatik kopyalanır:** 8 haneli cihaz kodu giriş başlayınca panoya otomatik kopyalanır; tarayıcıda yapıştırmanız yeterli.
- **İnce, sade çerçeve:** Üst çubuk, etkinlik şeridi, yan panel, editör, sağ paneller (AI/önizleme) ve alt çubuk ince kenarlıklı, hafif yuvarlak kartlar oldu (VS Code gibi). Renkler, tema ve editör görünümü değişmedi. Çerçeve boşluğu ve köşe yuvarlaklığı dar pencerede küçülür; alt çubuk dar genişlikte ikincil bilgileri gizler.
- **AI paneli üst çubukta:** Yapay zekâ düğmesi sol etkinlik çubuğundan kalktı; arama çubuğunun yanında küçük bir simgeyle (veya Ctrl+Shift+L) panel açılıp kapanıyor.
- **Sohbet ve Ajan iki ayrı dal:** Mod değiştirmek bir sohbeti öbür moda çevirmez; her modun kendi sohbeti, taslağı ve son bakılan sohbeti vardır. Ajan görev şablonları sağ/sol düğmeli (ayrıca tekerlek ve dokunmatik) bir kaydırıcıya çevrildi ve 8 şablona çıktı (hata kaynağı, güvenlik denetimi, sadeleştir, belgele eklendi).
- **Ayarlar sadeleşti:** Model ve sunucu seçimi kalktı: Ollama + `qwen2.5-coder:7b` sabit, dikte (Whisper) adresi ve modeli sabit ve otomatik; uygulama dikte sunucusunu kendisi başlatıp kapanınca durdurur. Yerine Sohbet ve Ajan için **düşünme seviyesi** (hızlı / dengeli / derin), yanıt uzunluğu (token), bağlam ve özel yönerge ayarları geldi. Dikte artık tamamen yerel (ses cihazdan çıkmaz).
- **Yalnız Ollama, Türkçe odaklı:** Sağlayıcı yalnız Ollama (yerel); varsayılan model `qwen2.5-coder:7b`, model yüklü değilse uyarı çıkar. Dikte adresi varsayılan `http://localhost:8080/v1`; Türkçe için dil sabitlenir, sıcaklık 0 ve teknik sözcük ipucu gönderilir. Sohbet istemi Türkçe dilbilgisi ve dikteyle gelen hatalı yazımı anlama kurallarıyla güçlendirildi. Hiçbir şey yazılmamış sohbet listeye ve hafızaya kaydedilmez.
- **Sohbet ve Ajan ayrıldı:** İki modun sohbet listeleri artık ayrı (sekmeye basınca o modun son sohbeti açılır, sekmede sohbet sayısı görünür, taslak mod başına saklanır). Ayarlar → Yapay Zekâ Genel / Sohbet / Ajan / Ses alt başlıklarına ayrıldı; her moda ayrı model, yerleşik model, bağlam, yanıt uzunluğu ve özel yönerge verilebilir.
- **Sohbet listesi yenilendi:** Açılır sohbet seçici; arama (başlık ve ileti metni), tarih grupları, sabitleme, yeniden adlandırma (çift tık / F2), Markdown dışa aktarma, onaylı silme ve "sabitlenmemişleri sil". Sohbetler ilk iletiden ve ilk yanıttan sonra konuya göre otomatik adlandırılır (tamamen yerelde, veri dışarı gitmez); adı elle verince kilitlenir.
- **Gerçek VS Code simgeleri:** Dosya simgeleri artık Material Icon Theme (MIT) ile geliyor; uzantıya ve dosya adına göre ~1.250 simge, gerektikçe yüklenir.
- **Dosya simgeleri VS Code tarzı:** JS/TS yazılı kare, Python yılanı, PHP oval rozeti, SQL veritabanı, React atomu, HTML/CSS/JSON simgeleri; diğer türler rozet olarak kaldı.
- **Sekme çubuğu ve önizleme:** Açık sekme yokken sekme çubuğu hiç görünmez; sekme açılınca yumuşak animasyonla gelir, sekmeler VS Code tarzı yuvarlak köşeli ve kenarlıklıdır. HTML/web dosyasında Kaydet/Çalıştır yanında önizlemeyi açıp kapatan düğme var. Dosya menüsünden "Çık" kaldırıldı (Ctrl+Q çalışır).
- **Önizleme yenilendi:** `.html`, `.svg` ve `.md` dosyası açılınca localhost gerekmeden önizleme kendiliğinden açılır (ayar: Çalıştır ve önizleme). Yerel CSS/JS/görsel/yazı tipleri diskten gömülür, yazdıkça (kaydetmeden) ve diskte değişince canlı yenilenir; sandbox içinde çalışır, konsol çıktısı ve hata rozeti görünür. Terminalde çalışan yerel sunucu (`localhost`) algılanır ve tek tıkla önizlenir.
- **Çalıştır menüsü sadeleşti:** npm/cargo/dotnet komutları kaldırıldı; "Açık dosyayı çalıştır (F5)", "Önizleme" ve yeni **Çalıştır ve önizleme** ayarları (kaydet-önce, terminali temizle, dil başına özel komut şablonu `{file}`/`{dir}`) var.
- **Eklentiler ayarlara entegre:** Ayarlar → Eklentiler'de yerleşik + eklenti temaları tek listede, seçim anında uygulanır; `Ctrl+Shift+P` → "Renk temasını seç…" ile ok tuşlarıyla canlı önizleme (Esc geri alır). Yüklü eklentiler açılışta ve 6 saatte bir otomatik güncellenir (ayar: kapatılabilir).
- **Güncelleme:** "Güncellemeleri denetle" otomatik denetler; yeniyse "Son sürümdesiniz", varsa aşamalarıyla gösterir, ayar açıksa kendiliğinden indirir. Geliştirme ortamı GitHub'daki son yayınla karşılaştırır ve yayın sayfasını açar; kurulu uygulama gerçek güncellemeyi uygular.
- Ayarlar: yeni "Yapay Zekâ" kategorisi; kısayol listesi güncellendi.
- **Ayarlar ayrı pencerede:** Ayarlar artık uygulamanın üstünde, arka planı karartarak ayrı bir pencere olarak açılır (ekrandan taşmaz, `Esc` ile kapanır); altındaki görünüm kaybolmaz.
- **Gezgin yenilendi:** her zaman görünen araç çubuğu, filtre (`Ctrl+F`), sıralama, gizli dosyaları gizle, klasörleri sıkıştır, sade/renkli simge stili, satır yüksekliği (3 seçenek), etkin dosyayı otomatik göster, sürükle-bırak ile dosya/klasör taşıma, "Dosya gezgininde göster" ve "Terminalde aç", "Tümünü kapat", son açılan klasörler ve daha şık boş durumlar. Görünüm seçenekleri (…) menüsünden ve Ayarlar'dan değiştirilir.
- **Güvenlik:** silme, oluşturma, taşıma ve yazma işlemleri yalnız açık çalışma klasörünün içinde yapılır; taşıma hedefin üzerine yazmaz.
- **Başlık çubuğu:** arama kutusu pencereye göre tam ortada; dar pencerede (<1280 px) menü başlıkları tek "Menü" düğmesinde toplanır ve düğmeler çakışmaz.
- **Kapalı düğmeler:** proje/dosya yokken işe yaramayan düğmeler (HTML önizleme, Terminal, Ara) soluk görünür, üzerine gelince nedenini söyler; klasör/dosya açılınca etkinleşir.
- **Kaldırıldı:** kod parçacıkları (snippet) özelliği (panel, ayarlar, palet modu); eklenti mağazası yalnız tema destekler.
- **Güncelleme sistemi:** Yardım → Güncellemeleri denetle…; yeni sürüm bulunursa notlarıyla gösterilir, indirme yüzdesi durum çubuğunda ve pencerede görünür, bitince "Yeniden başlat ve güncelle". Sürüm notları (Yardım → Sürüm notları), açılışta otomatik denetim ve otomatik indirme ayarları.
- **Eklentiler:** VS Code gibi ayrıntı sayfası (açıklama, değişiklikler, yayıncı, lisans, puan); ağ hatası giderildi (sistem proxy/VPN desteği, yeniden deneme, hatanın türü ve "Tekrar dene").
- **Menüler:** projesi/dosyası açık olmadığında kapalı öğeler soluk görünür, üzerine gelince nedenini söyler; uzun menüler ve dar pencerede menü çubuğu kayar.
- **Duyarlı tasarım:** dar pencerede paneller editörü ezmez (AI/önizleme paneli üstüne biner), ayarlar sayfası ve editör çubuğu dar genişliğe uyum sağlar, düğme/menü yazılarında taşma ve alta kayma giderildi; `Ctrl+Shift+L` paneli aç/kapatır.
- Yerleşik yapay zekâ (anahtarsız, ücretsiz) artık sunucu adresi ya da API anahtarı gerekmez. Panelden bir kez yerel model indirirsin (Hızlı ~1 GB / Güçlü ~4,4 GB), sonra sohbet ve ajan bu bilgisayarda, internetsiz çalışır; kodun ve mesajların dışarı çıkmaz. Ollama ve bulut sağlayıcılar isteğe bağlıdır.
- Ajan paneli yeniden tasarlandı: dengeli ve taşmasız yerleşim, sürükleyerek genişlik, otomatik büyüyen giriş kutusu, kaydırılabilir araç kartları, koyu/açık tema uyumu.
- Üst menü çubuğu: Dosya, Düzenle, Seçim, Görünüm, Git, Çalıştır, Terminal, Yardım; animasyonlu açılır menüler. Çalıştır menüsü açık dosyayı türüne göre terminalde çalıştırır (`node`, `python`, `go run`, `php`…).
- Eklenti mağazası (Open VSX): tema eklentilerini ara, yükle, güncelle, kaldır (`Ctrl+Shift+X`). Kod çalıştıran eklentiler desteklenmez.
- Dosya türü simgeleri: Gezgin, sekmeler, palet ve aramada TS, JS, PHP, PY, GO ve ~60 türe renkli rozet.
- Yerel öncelikli: Ollama desteği (API anahtarı ve maliyet yok, veri bilgisayardan çıkmaz). Panel Ollama'yı ve yüklü modelleri algılar, model panelden seçilir; eksikse kurulum ipucu gösterir. Dikte için yerel Whisper sunucusu adresi girilebilir (anahtarsız).
- Terminal: istemde çalışma klasörü (`PS C:\Users\...>`) ve Git dalı gösterilir; komutlar, bayraklar, metinler ve değişkenler renklendirilir; ANSI renkli çıktı ve kırmızı hata çıktısı desteklenir; ↑/↓ komut geçmişi, Ctrl+L temizleme.
- GitHub: uygulama içinden hesap bağlama (cihaz kodu akışı), hesap oluşturma bağlantısı; token şifreli saklanır. Git push/pull/fetch bağlı hesapla kimlik doğrular.
- Git: ahead/behind göstergesi, 8 sn'de bir canlı durum, açık PR sayısı ve son Actions koşuları GitHub'dan canlı gelir.
- Güvenlik: Electron `webSecurity` yeniden açıldı; `git pull` yalnız fast-forward yapar; git komutları kimlik sorusunda takılmaz.
- Klasör açma hatası düzeltildi (`stopFileWatcher` tanımsızdı).
- CI: sürüm işindeki push yarışı (non-fast-forward) giderildi; rebase + yeniden deneme eklendi, işlere zaman aşımı konuldu.
- CI: çalışma zamanı bağımlılıkları için moderate, geliştirme araçları için high düzeyinde audit uygulanıyor.
- Açık klasördeki dosya değişiklikleri artık gerçek zamanlı: dosya ağacı ve kaydedilmemiş değişikliği olmayan açık sekmeler diskten anında yenileniyor.
- GitHub: "GitHub ile giriş yap" artık kodu önceden doldurulmuş GitHub yetkilendirme sayfasını doğrudan açar; izin kapsamı arayüzde açıkça gösterilir. Client ID, `package.json` içindeki `novaGithubClientId` alanından okunur (kullanıcıdan istenmez). Eski `safeStorage` API'si yerine asenkron sürüm kullanılır.
- GitHub: Client ID giriş alanı kaldırıldı. GitHub hesabı bağlı değilken Git değişiklikleri, commit, push, pull ve fetch uygulamada kilitli kalır (ana süreçte de uygulanır).
- Sürüm 1.2.0 — GitHub hesabıyla Git: sahnele/sahneden çıkar/geri al (parça parça), yalnız sahnelenenleri commit, dal listesi/oluşturma/geçiş, eşzamanla (fetch + fast-forward pull + push; ayrışmış dalda otomatik birleştirme yapmaz), Pull Request açma, GitHub'da depo yayınlama, commit geçmişi, `git init`.
- Gerçek zamanlı takip: `.git` içindeki HEAD/index/refs değişimi (terminal dahil) anında panele yansır; dosya ağacında değişen (M), yeni (U), silinen (D) dosyalar renkli ve klasörlerde değişiklik işareti görünür.
- Düzeltme: Git durum ayrıştırması (baştaki boşluklu/Türkçe karakterli dosya adları, yeniden adlandırma) sağlamlaştırıldı; yol doğrulama ile depo dışına çıkma engellendi.
- CI: `package.json` sürümü son etiketten büyükse (bilinçli minor/major) sürüm işi onu olduğu gibi yayınlar.
- Tasarım: arayüz baştan VS Code "Dark Modern" çizgisinde yenilendi (düz yüzeyler, cam/bulanıklık yok): özel başlık çubuğu, simge tabanlı etkinlik çubuğu (etkin göstergesi, Git sayı rozeti, GitHub avatarı), dosya türü renkli sekmeler ve yol göstergesi, VS Code tarzı alt panel sekmeleri, durum çubuğu (dal, ↑↓, GitHub hesabı), Ctrl+B ile kenar çubuğu aç/kapat, Nova Dark Monaco teması.
- Marka: yeni NovaCode logosu (kod ayracı + yapay zekâ kıvılcımı), favicon ve uygulama simgesi (`public/logo.svg`, `public/icon.png`; yeniden üretmek için `npx electron scripts/make-icons.cjs`).
- Hareket: logo çizim animasyonu, sade açılış ekranı, kenar çubuğu/panel/sekme geçişleri, simge etkileşimleri; `prefers-reduced-motion` ile kapatılır.
- Logo arka plansız ve sadeleştirildi (gradient kod ayracı + yapay zekâ kıvılcımı); arayüz vurgu rengi logoya uyumlu indigo-menekşe oldu.
- Karşılama ekranı VS Code "Welcome" düzeninde yenilendi: Başlangıç bağlantıları, Son açılan klasörler, Keşfet kartları, "Açılışta göster" seçeneği. Son klasörler yalnız yerelde tutulur.
- Proje beyni: `docs/brain/` altında harita, proje bilgisi, karar günlüğü ve her aksiyon için bir oyun kitabı; `STATE.md` koddan otomatik üretilir (`npm run brain`), tutarlılık `npm run brain:check` ile denetlenir. Git modülü testleri `npm test` ile CI'da çalışır.
- Ayarlar baştan yazıldı: gerçek zamanlı, VS Code tarzı tam sayfa (`Ctrl+,`), arama ve kategorilerle. Koyu / açık / sistem tema, 6 vurgu rengi, arayüz yazı tipi, yakınlaştırma, animasyon ve dil (anında); editör yazı tipi (hazır liste veya özel), boyut, satır yüksekliği, kalınlık, ligatür, sekme, kaydırma, imleç, mini harita, katlama, öneriler, cetvel vb. 30+ ayar; canlı Monaco önizlemesi.
- Dosya ve terminal ayarları: otomatik kayıt (gecikme / odak değişimi), kayıtta boşluk temizleme ve son satır, terminal yazı boyutu/varsayılan kabuk/komut renklendirme, Git yenileme aralıkları. Ayarlar JSON olarak dışa/içe aktarılabilir.
- Açık tema eklendi (Nova Light Monaco teması, terminal paleti dahil). Ortak düzenleme token'ı artık şifreli saklanır (eski düz metin token taşınıp silinir).
- Düzeltme: dosya açık değilken sekme çubuğundaki gereksiz `+` düğmesi gizlendi.
- Dökümantasyon: README yenilendi; `docs/brain/` içine `settings` aksiyonu, ayar tablosu (şemadan otomatik) ve karar günlüğü eklendi; `brain:check` ayar şemasını ve çevirileri de denetler.
- Terminal VS Code gibi yenilendi: birden çok terminal (+ ▾ ile PowerShell/CMD seçimi), sağda oturum listesi, paneli büyüt/küçült/kapat, istem satırı çıktının sonunda satır içi, blok/çubuk/alt çizgi imleç, `Ctrl+C` ile satır iptali. Panel varsayılan kapalı; gizliyken oturumlar canlı kalır. Terminal kodu `electron-term.cjs` modülüne taşındı ve gerçek kabuklarla test edilir (`npm test`).
- Gezgin VS Code son sürüme uyarlandı: "Açık düzenleyiciler" ve çalışma alanı bölümleri, satır içi oluşturma, F2 ile yeniden adlandırma, sağ tık menüsü, klavye gezinmesi, girinti kılavuzları, animasyonlu klasör açma. Alt klasörde dosya/klasör oluşturma ve klasör silme düzeltildi.
- Yer kaplayan öğeler kaldırıldı (başlıktaki sürüm etiketi, anlamsız durum çubuğu öğeleri); durum çubuğu yalnız anlamlı bilgi gösterir. Yeni geçişler: açılır menüler, kenar çubuğu ve terminal paneli boyut animasyonu.
- 10 yeni ayar: kenar çubuğu konumu, etkinlik/durum çubuğu, breadcrumb, açık düzenleyiciler, ağaç yoğunluğu ve kılavuzları, terminal satır yüksekliği/geçmiş/imleç.

### English
#### New features
- **New color themes, accent colors and fonts:** Settings → Appearance → "Color theme": 10 ready themes (dark: Midnight, Forest, Orchid, Ember, Slate, Ink; light: Paper, Mist, Mint, Rose). Picking one changes the interface, editor, terminal and syntax colors together; the mode (dark/light) comes from the theme. The accent color works on top of every theme and 5 new colors were added (Violet, Cyan, Red, Amber, Lime). The interface font now has 14 options and the code font 12 (Bahnschrift, Calibri, Inter, Source Code Pro, IBM Plex, Hack, Iosevka…). Fonts are used if installed on the device; otherwise the fallback applies. Theme changes blend smoothly.
- **Format code on save:** With Settings → Files → "Format code on save" on, Ctrl+S (also from the menu, the save button and the command palette) formats the active file with its language formatter and saves it (JS/TS, JSON, CSS, HTML…). If there is no formatter the file is saved as is. Off by default; it does not run on auto save or the save before Run.
- **New welcome screen, logo shadow and motion system:** The welcome page is redesigned: quick actions on top, staggered card entrances with hover effects, and shortcut tips. The background stays plain as before. The NovaCode logo gets a theme-aware shadow (black in dark theme, soft gray in light theme). Transitions, hover, underline and delay effects now share one set of tokens and classes and respect reduced-motion settings.
- **AI completion menu (like Copilot):** The ✦ button in the status bar opens a menu: on/off, disable for this language, trigger (automatic / manual Alt+\), thinking level (Fast/Balanced/Deep preset), suggestion style (line/block/long), sliders for delay, length, context before/after, creativity and number of alternatives, and "suggest now". The same settings are in Settings → AI.
- **Suggestion preview and partial accept:** While a suggestion is shown, a toolbar appears (accept, word, previous/next suggestion). Tab accepts all, Ctrl+→ a word, Ctrl+Alt+→ a line; Esc dismisses.
- **AI code completion:** While you type, the AI completes code as grey "ghost text" (Tab to accept, Esc to dismiss). Uses local Ollama (qwen2.5-coder:7b); code never leaves this computer and .env/key files are not sent. A ✦ icon in the status bar; toggle and delay in Settings → AI.
- **Cursor position:** "Ln 12, Col 5" in the status bar (with selected character count); click to go to a line.
- **Source control expanded:** Clicking a changed file opens a VS Code-style diff tab (added/removed/changed lines; side by side or inline). Files are listed with extension icons; staged, changes, merge conflicts and stashes are separate sections. In History, click a commit to see its files and diffs.
- **Branch/tag picker:** Clicking the branch name in the status bar opens "Select a branch or tag" (switch branch, new branch, new branch from…, remote branch, tag). The ⋯ menu in the Git panel adds merge (with conflict resolution and abort), delete branch/tag, create tag, stash, amend/undo last commit, discard all, fetch/pull/push.
- **Problems:** An error and warning counter with icons in the status bar and a PROBLEMS tab in the bottom panel (Ctrl+Shift+M). Error lines get a red bar/background in the editor; files with errors turn red in tabs and the file tree (folders included). The counter covers open files; false positives such as "cannot find module" in TypeScript are silenced.
- **Real terminal (PTY):** The terminal is now a real xterm.js terminal (vim, htop, real Ctrl+C, resizing, Ctrl+Click file:line links). The old terminal remains as "classic"; setting: Terminal mode.
- **Debugger (Node/JavaScript):** Breakpoints (gutter click / F9), F5/F10/F11/Shift+F11/Shift+F5, variables, call stack, expression evaluation. Only .js/.mjs/.cjs files in the opened folder.
- **Language servers (LSP):** Completion, hover, go to definition and error marks for Python, Rust, Go, C/C++, C#, PHP, Ruby, Lua, YAML using a server on your computer (PATH only). Server status in the status bar; setting: Language servers.
- **Text buffer and `edit_lines`:** A piece-table based buffer; the agent can now replace line ranges atomically (with an approval preview).
- **Agent mode is autonomous and can build:** The Agent tab stays locked until a folder is open. The agent UI is distinct (violet accent, a live status strip, task templates: build/test/check/review, a changed-files summary card). Autonomy levels: ask first / auto-approve edits / autonomous: in autonomous mode the agent runs the build → read error → fix → rebuild loop itself (safe build/test commands run unasked from a strict allowlist; if a build-affecting file changes, it asks again). Failed commands show red, the step limit is adjustable. Tool calls that models like `qwen2.5-coder` write as plain text now work. AI and settings texts moved to a lazily loaded chunk (main bundle 602 KB → 529 KB).
- **AI panel: chat management and controls:** Chats are auto-categorized by topic (Bug, Feature, Explanation, Refactor, Test, Docs, General; editable) and can be grouped, filtered and sorted by category or date. Thinking level and response length can now be changed from the panel too. Separate quick prompts for Chat and Agent, message copy, a jump-to-latest button and confirmed chat deletion; fixed the frequent saving that caused lag while streaming.
- **Custom window controls:** Minimize / maximize-restore / close now match the title bar design with our own icons (Windows/Linux; macOS keeps system buttons). Close turns red on hover.
- **Autonomous CI/CD:** at the end of a session changes go to an `auto/*` branch, a PR is opened and auto-merged when CI is green; CI version check (`npm run version:check`), automatic `ci-failure` issue on CI failure, auto-merge for same-major Dependabot bumps.
- AI assistant rewritten: Anthropic, OpenAI-compatible and Ollama (local) support, real-time streaming, **Ask** and **Agent** modes (the agent reads/searches your project and asks for approval before writing files or running commands), image attach/paste, multiple sessions (stored on this device only), `/` commands and project instructions (`.nova/instructions.md`, `.nova/commands/*.md`). API keys are stored encrypted and never read back into the UI.
- Voice dictation: speak into the mic and the text lands in the chat box (OpenAI-compatible transcription; explicit-consent setting, off by default).
- Command palette: `Ctrl+P` go to file, `Ctrl+Shift+P` / `F1` commands, `Ctrl+G` go to line; the search box in the title bar opens it.
- Search in project (`Ctrl+Shift+F`): match case and regex support, click a result to jump to the line.

#### Fixes
- **AI code completion now works on the first keystroke too:** The model is loaded in the background at startup and stays in memory for 30 minutes, so the first suggestion no longer waits. A timeout while the model loads no longer pauses completion for 60 seconds.
- **Zoom fix:** The interface scale slider no longer jumps back and forth or lags while dragging (applied on release, arrow keys apply instantly). Removed the title bar error that fired on every scale change.
- **Folder opening fixes:** Fixed the old project's files showing under an "Explorer" header after a restart (a stale folder watcher no longer fills the tree). Opening another folder closes the previous project's saved tabs. The folder dialog button now reads "Select Folder".

#### Security
- **Security:** file read/list and git/GitHub operations are limited to the open workspace; disk reads for preview use an extension allowlist and ≤4 MB.

#### Improvements
- **Release notes reorganized:** Release notes are now grouped by category (New features, Fixes, Improvements, Security) and published in Turkish and English together. The release type (fix / new feature / breaking change) is detected from the notes automatically and every release is tagged on GitHub.
- **Smoother, more consistent UI transitions:** When switching between dark and light theme, colors now blend smoothly instead of jumping. Tabs follow VS Code style: the active tab's top accent line opens from the center, and tab entry, hover and the close button are softer; if the active tab is outside the bar it scrolls into view on its own. Editor content fades in slightly when you switch tabs. The command palette and the Settings window open with a gentle entrance. Corners follow one scale (4/6/8 px) and editor selections have rounded corners. Colors and layout are unchanged.
- **No per-language setting for AI completion:** The "Enabled for this language" switch and the "Disabled languages" setting were removed. Completion works automatically in every code language (except plain text); only the global on/off switch remains.
- **AI completion time is model-independent:** Settings and the ✦ menu now have a single "Completion time" slider (0–3000 ms): how long after you stop typing the suggestion (preview) appears. If the model is faster the suggestion is held until the time passes, if slower it appears when ready; no wait when triggered manually with Alt+\. The speed profiles (Instant/Fast/Balanced/Deep) and the cooldown slider were removed from the UI. When AI completion is off, the ✦ icon in the status bar and menu gets a diagonal strike line.
- **Speed profiles and model choice for AI completion:** The ✦ menu now has Instant / Fast / Balanced / Deep profiles (they set delay, cooldown, length and context together) and a completion model picker. A smaller Qwen2.5-Coder model (e.g. `qwen2.5-coder:1.5b`) makes suggestions many times faster. The default is now Fast: 100 ms delay. The Instant profile shows a suggestion as soon as the first line arrives. The menu shows the last suggestion's time (ms). A half-finished last line of a token-truncated suggestion is dropped. If you never changed them, your settings move to the Fast profile automatically.
- **AI code completion is language-aware and faster:** Suggestions now follow the syntax and conventions of the language you are typing: indentation is converted to the editor's setting (tabs/spaces), generation stops when the scope ends (`}` or a Python dedent), and closers already present in the following code are not repeated. The delay dropped from 450 ms to 250 ms, suggestion length and context were trimmed, and generation stops at the first line mid-line. Suggestions arrive in about 1 second. If you used the old defaults you are moved to the new faster ones automatically; your own settings are kept.
- **AI code completion model now loads while you type:** Typing while the model was loading kept aborting the load, so no suggestion ever appeared. Loading now completes independently of typing/cancellation, requests during a load wait for the same load, and warm-up and suggestions share one context size (Ollama no longer reloads the model needlessly).
- **AI code completion timing reworked:** Suggestions are now requested once you stop typing (delay) and after a cooldown since the previous request. Requests cancelled while typing automatically lengthen the delay and reset when a suggestion arrives; if Ollama is unresponsive, the wait backs off 3, 10, 30, 60 s. A "Completion cooldown" slider was added to the ✦ menu; the fast/balanced/deep presets set both values together.
- **Redesigned AI completion menu:** The ✦ menu now follows the editor theme (light and dark) with one alignment grid: all switches, segmented buttons and sliders end on the same right edge, rows are evenly spaced, and the bottom buttons are equal halves. Keyboard focus rings added.
- **GitHub login code auto-copied:** The 8-character device code is now copied to the clipboard automatically when sign-in starts, so you can just paste it in the browser.
- **Thin, simple frame:** The title bar, activity rail, side panel, editor, right panels (AI/preview) and status bar are now thin-bordered, slightly rounded cards (VS Code style). Colors, theme and editor look are unchanged. The frame gap and corner radius shrink in narrow windows; the status bar hides secondary info when narrow.
- **AI panel in the top bar:** The AI button moved out of the left activity bar; a small icon next to the search bar (or Ctrl+Shift+L) now opens and closes the panel.
- **Chat and Agent are two separate branches:** Switching modes never turns a chat into the other mode; each mode keeps its own chat, draft and last-viewed chat. The agent task templates are now a slider with left/right buttons (plus wheel and touch) and grew to 8 templates (root cause, security check, simplify and document added).
- **Simpler settings:** Model and server selection are gone: Ollama + `qwen2.5-coder:7b` are fixed, and the dictation (Whisper) address and model are fixed and automatic; the app starts the dictation server itself and stops it on quit. Chat and Agent now have a **thinking level** (fast / balanced / deep), response length (tokens), context and custom instructions. Dictation is fully local (audio never leaves the device).
- **Ollama only, Turkish-focused:** The provider is Ollama only (local); default model `qwen2.5-coder:7b`, with a warning if it is not installed. The dictation URL defaults to `http://localhost:8080/v1`; Turkish is pinned, temperature 0 with a technical-term hint. The chat prompt gained Turkish grammar and dictation-error rules. Chats with nothing typed are neither listed nor stored.
- **Chat and Agent split:** The two modes now have separate chat lists (the tab opens that mode's last chat, shows a chat count, drafts are kept per mode). Settings → AI is grouped into General / Chat / Agent / Voice; each mode gets its own model, built-in model, context, response length and custom instructions.
- **Chat list revamp:** Dropdown chat picker with search (titles and message text), date groups, pinning, rename (double-click / F2), Markdown export, confirmed delete and "delete unpinned". Chats are auto-named from the first message and refined after the first reply (fully local, no data leaves the device); a manual name locks it.
- **Real VS Code icons:** File icons now come from Material Icon Theme (MIT): ~1,250 icons matched by extension and file name, loaded on demand.
- **VS Code-style file icons:** JS/TS lettered squares, Python snake, PHP oval, SQL database, React atom, HTML/CSS/JSON glyphs; other types keep the badge.
- **Tab bar and preview:** The tab bar is hidden when no tab is open and slides in smoothly when one opens; tabs are VS Code-style with rounded corners and borders. HTML/web files get a preview toggle next to Save/Run. "Quit" removed from the File menu (Ctrl+Q still works).
- **Preview overhaul:** opening an `.html`, `.svg` or `.md` file opens a preview automatically, no localhost needed (setting: Run & preview). Local CSS/JS/images/fonts are inlined from disk, refreshed live as you type (unsaved) and when files change on disk; sandboxed, with console output and an error badge. A local dev server (`localhost`) started in the terminal is detected and previewed in one click.
- **Simpler Run menu:** npm/cargo/dotnet commands removed; "Run active file (F5)", "Preview" and new **Run & preview** settings (save first, clear terminal, per-language command template `{file}`/`{dir}`).
- **Extensions built into settings:** Settings → Extensions lists built-in + extension themes in one list, applied instantly; `Ctrl+Shift+P` → "Select color theme…" gives live preview with arrow keys (Esc reverts). Installed extensions auto-update at startup and every 6 hours (can be turned off).
- **Updates:** "Check for updates" checks automatically; shows "You're up to date" or the stages of an available update, and downloads automatically if enabled. The dev environment compares with the latest GitHub release and opens the release page; installed apps apply the real update.
- Settings: new "AI Assistant" category; shortcut list updated.
- **Settings in its own window:** Settings now opens on top of the app as a separate window with a darkened backdrop (never overflows the screen, closes with `Esc`); the view underneath is preserved.
- **Explorer revamp:** an always-visible toolbar, filter (`Ctrl+F`), sorting, hide hidden files, compact folders, minimal/colored icon style, row height (3 options), auto-reveal the active file, drag-and-drop file/folder moving, "Reveal in File Explorer" and "Open in terminal", "Close all", recent folders and nicer empty states. View options live in the (…) menu and in Settings.
- **Security:** delete, create, move and write operations only happen inside the open workspace folder; moving never overwrites the destination.
- **Title bar:** the search box is exactly centered in the window; in narrow windows (<1280 px) the menu titles collapse into a single "Menu" button and buttons no longer collide.
- **Disabled buttons:** buttons that do nothing without a project/file (HTML preview, Terminal, Search) look dimmed and explain why on hover; they activate once a folder/file is open.
- **Removed:** the code snippets feature (panel, settings, palette mode); the extension store supports themes only.
- **Update system:** Help → Check for updates…; a new version is shown with its notes, download percentage appears in the status bar and the dialog, then "Restart and update". Release notes (Help → Release notes), startup auto-check and auto-download settings.
- **Extensions:** VS Code-style details page (description, changelog, publisher, license, rating); network error fixed (system proxy/VPN support, retry, error type and "Try again").
- **Menus:** when no file/folder is open, unavailable items are dimmed and explain why on hover; long menus and the menu bar scroll in narrow windows. The Run menu detects the open folder's `package.json` scripts and project type (Go, Rust, .NET, PHP…).
- **Responsive design:** in narrow windows panels no longer crush the editor (AI/preview panel overlays), the settings page and editor bar adapt, button/menu text overflow and wrapping fixed; `Ctrl+Shift+L` toggles the panel.
- **Built-in AI (no key, free):** no server address or API key needed anymore. Download a local model once from the panel (Fast ~1 GB / Strong ~4.4 GB); then chat and agent run on this computer, offline; your code and messages never leave it. Ollama and cloud providers remain optional.
- Agent panel redesigned: balanced layout with no overflow, drag-to-resize width, auto-growing input, collapsible tool cards, dark/light theme fit.
- Top menu bar: File, Edit, Selection, View, Git, Run, Terminal, Help, with animated dropdowns. The Run menu runs the active file in the terminal by type (`node`, `python`, `go run`, `php`…) and offers project commands like `npm run dev/build`, `go run .`, `cargo run`.
- Extension store (Open VSX): search, install, update and remove theme extensions (`Ctrl+Shift+X`). Extensions that run code are not supported.
- File type icons: colored badges for TS, JS, PHP, PY, GO and ~60 types in the explorer, tabs, palette and search.
- Local-first: Ollama support (no API key, no cost, data never leaves your computer). The panel detects Ollama and installed models and lets you pick a model; it shows setup hints when something is missing. For dictation you can set a local Whisper server address (no key needed).
- The terminal was rebuilt VS Code-style: multiple terminals (+ ▾ to pick PowerShell/CMD), a session list on the right, maximize/restore/close, an inline prompt at the end of the output, block/bar/underline cursor, `Ctrl+C` cancels the line. The panel is closed by default and sessions stay alive while hidden. Terminal code moved to `electron-term.cjs` and is tested with real shells (`npm test`).
- The Explorer follows the latest VS Code: "Open editors" and workspace sections, inline create, F2 rename, context menu, keyboard navigation, indent guides, animated folder expansion. Creating files/folders in subfolders and deleting folders were fixed.
- Space-wasting elements were removed (version chip in the title bar, meaningless status bar items); the status bar shows only meaningful info. New transitions: popup menus, sidebar and terminal panel resize animation.
- 10 new settings: sidebar position, activity/status bar, breadcrumbs, open editors, tree density and guides, terminal line height/scrollback/cursor.
- Settings were rebuilt: real-time, VS Code-style full page (`Ctrl+,`) with search and categories. Dark / light / system theme, 6 accent colors, UI font, zoom, animations and language (instant); editor font (preset list or custom), size, line height, weight, ligatures, tabs, wrapping, cursor, minimap, folding, suggestions, rulers and more, 30+ settings; live Monaco preview.
- File and terminal settings: auto save (delay / focus change), trim whitespace and final newline on save, terminal font size / default shell / command coloring, Git refresh intervals. Settings can be exported/imported as JSON.
- Light theme added (Nova Light Monaco theme, terminal palette included). The collaboration token is now stored encrypted (an old plain-text token is migrated and deleted).
- Fix: the unnecessary `+` button in the tab bar is hidden when no file is open.
- Documentation: README refreshed; `docs/brain/` gained the `settings` action, an auto-generated settings table and a decision log; `brain:check` also validates the settings schema and translations.
- The logo now has no background and is simpler (gradient code bracket + AI spark); the UI accent color follows the logo's indigo-violet.
- The welcome screen was rebuilt in the VS Code "Welcome" layout: Start links, Recent folders, Explore cards, a "show on startup" option. Recent folders are kept locally only.
- Project brain: `docs/brain/` holds a map, project info, a decision log and one playbook per action; `STATE.md` is generated from code (`npm run brain`) and consistency is checked with `npm run brain:check`. Git module tests run in CI via `npm test`.
- Design: the UI was rebuilt in the VS Code "Dark Modern" style (flat surfaces, no glass/blur): custom title bar, icon activity bar (active indicator, Git count badge, GitHub avatar), file-type colored tabs with breadcrumbs, VS Code-style bottom panel tabs, status bar (branch, ↑↓, GitHub account), Ctrl+B sidebar toggle, Nova Dark Monaco theme.
- Brand: new NovaCode logo (code bracket + AI spark), favicon and app icon (`public/logo.svg`, `public/icon.png`; regenerate with `npx electron scripts/make-icons.cjs`).
- Motion: logo draw-in animation, minimal splash screen, sidebar/panel/tab transitions, icon interactions; disabled under `prefers-reduced-motion`.
- Version 1.2.0 — Git with your GitHub account: per-file stage/unstage/discard, commit staged changes only, branch list/create/switch, sync (fetch + fast-forward pull + push; never auto-merges diverged branches), open Pull Requests, publish a repo to GitHub, commit history, `git init`.
- Real-time tracking: HEAD/index/refs changes inside `.git` (including from the terminal) appear instantly; the file tree shows modified (M), new (U) and deleted (D) files in color, with a change marker on folders.
- Fix: hardened Git status parsing (names with leading spaces/non-ASCII characters, renames); path validation prevents escaping the repository.
- CI: when the `package.json` version is ahead of the latest tag (a deliberate minor/major), the version job releases it as-is.
- GitHub: removed the Client ID input. While no GitHub account is connected, Git changes, commit, push, pull and fetch stay locked in the app (enforced in the main process too).
- GitHub: "Sign in with GitHub" now opens GitHub's authorization page with the code prefilled and shows the permission scope in the UI. The Client ID is read from `novaGithubClientId` in `package.json` (no per-user prompt). Uses the async `safeStorage` API instead of the deprecated one.
- Terminal: prompt shows the working directory (`PS C:\Users\...>`) and Git branch; commands, flags, strings and variables are syntax-colored; ANSI color output and red error output are supported; Up/Down history, Ctrl+L clears.
- GitHub: connect your account inside the IDE (device-code flow) with a sign-up link; the token is stored encrypted. Git push/pull/fetch authenticate with the connected account.
- Git: ahead/behind indicator, live status every 8 s, open PR count and recent Actions runs streamed from GitHub.
- Security: Electron `webSecurity` re-enabled; `git pull` is fast-forward only; git commands no longer hang on credential prompts.
- Fixed the open-folder failure (`stopFileWatcher` was undefined).
- CI: fixed the non-fast-forward push race in the version job (rebase + retry) and added job timeouts.
- CI: audit now fails on moderate for runtime dependencies and on high for dev tooling.
- Open-folder changes are now real-time: the file tree and unmodified open tabs refresh from disk instantly.

## 1.1.1 - 08.11.2026
### Türkçe
- Otomatik güncelleme. Ayrıntılar için İngilizce notlara bakın.

### English
- add security policy, issue/PR templates and CODEOWNERS (#6)
- open PR and enable auto-merge for auto-commits (#5)

## 1.1.0 - 08.11.2026
### Türkçe
- Otomatik güncelleme. Ayrıntılar için İngilizce notlara bakın.

### English
- Automatic update.

## 1.1.0 - 08.11.2026
### Türkçe
- Uygulama açılışta hiçbir proje veya dosyayı otomatik açmaz; boş editör gösterilir.
- Boş editörde Klasör Aç, Dosya Aç ve Yeni Dosya düğmeleri eklendi; sekme çubuğuna + düğmesi eklendi.
- Klavye kısayolları eklendi: Ctrl+O, Ctrl+Shift+O, Ctrl+N, Ctrl+W, Ctrl+Tab, Ctrl+` ve Ctrl+Q.
- Başlıkta çıkış düğmesi eklendi.
- Sürüm otomasyonu: her güncelleme patch sürümü alır ve Türkçe/İngilizce notlarıyla GitHub Release oluşturulur.

### English
- The app no longer opens any project or file automatically on startup; an empty editor is shown.
- Added Open folder, Open files and New file buttons to the empty editor, and a + button in the tab bar.
- Added keyboard shortcuts: Ctrl+O, Ctrl+Shift+O, Ctrl+N, Ctrl+W, Ctrl+Tab, Ctrl+` and Ctrl+Q.
- Added an exit button in the title bar.
- Version automation: every update gets a patch version and a GitHub Release with Turkish and English notes.
