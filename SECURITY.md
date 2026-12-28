# Güvenlik Politikası / Security Policy

## Türkçe

### Desteklenen sürümler
Yalnız en son yayınlanan sürüm (`main` dalı ve en güncel `vX.Y.Z` release'i) güvenlik düzeltmesi alır.

<!-- supported:start -->
Güncel sürüm: **v1.43.2**. Güvenlik düzeltmesi alan tek sürüm budur.
<!-- supported:end -->

| Sürüm | Destek |
|---|---|
| En son release | Evet |
| Eski release'ler | Hayır, güncelleyin |

### Sürüm doğrulaması
Release dosyaları kod imzalı değildir ama yapı sağlayıcı imzası (SLSA provenans) taşır: `gh attestation verify <dosya> -R orayyilmaz16/NovaCode-Studio`. Release ekindeki `sbom.cdx.json` üretim bağımlılıklarının CycloneDX listesidir.

### Açık bildirme
Bir güvenlik açığı bulduysanız **herkese açık issue açmayın**. Bunun yerine:

1. Repodaki **Security → Report a vulnerability** (Özel zafiyet bildirimi) sayfasını kullanın, ya da doğrudan şu bağlantıyı açın:
   `https://github.com/orayyilmaz16/NovaCode-Studio/security/advisories/new`
2. Bildirimde şunları ekleyin: etkilenen sürüm, adımlar, beklenen ve gerçek davranış, mümkünse kanıt kodu.
3. Hassas bilgileri (şifre, token, kişisel veri) bildirime eklemeyin; yerine yer tutucu kullanın.

### Yanıt süreci
- **48 saat içinde:** bildiriminizi aldığımızı onaylarız.
- **7 gün içinde:** ön değerlendirme ve ciddiyet bilgisi.
- Düzeltme hazır olunca gizli bir güvenlik danışmanlığı (private advisory) üzerinden çalışırız; onay sonrası sürüm ve danışmanlık yayımlanır. Bildiren kişi isterse adı anılır.

### Kapsam
Kapsamda: NovaCode Studio masaüstü uygulaması (Electron), IPC ve dosya sistemi köprüsü, `server/sync-server.mjs` senkron sunucusu, MCP istemcisi (güven modeli, araç onayı, OAuth, ağ koruması) ve yerel MCP sunucusu (127.0.0.1, token), CI/CD iş akışları.
Kapsam dışında: üçüncü taraf bağımlılıklarındaki bilinen ve henüz düzeltilmemiş açıklar (önce ilgili upstream'e bildirin; bizi de bilgilendirin), kullanıcının kendi yanlış yapılandırması.

### Otomatik korumalar
- Dependabot uyarıları ve güvenlik güncellemeleri açık (`.github/dependabot.yml`).
- Secret scanning ve push protection açık; gizli anahtar içeren commit reddedilir.
- CI'da `npm audit --audit-level=high` ile yüksek şiddetli açıklar build'i durdurur; CodeQL ve gitleaks her PR'da çalışır.
- Her IPC kanalı yalnız ana pencerenin ya da Ajanlar penceresinin (aynı uygulama paketi) ana çerçevesinden ve uygulamanın kendi adresinden kabul edilir; paketli uygulamada çerez şifreleme açık, `NODE_OPTIONS` yok sayılır. Sertleştirme ayarları CI'da statik denetlenir; OSV-Scanner ve Semgrep düzenli çalışır.
- `.http` istemcisi istekleri ana süreçte `netguard` ile gönderir (alan adı çözülüp adrese sabitlenir, yönlendirme izlenmez, yerel/özel ağ yalnız adres açıkça `localhost`/IP yazıldıysa, 30 sn / 1 MB / 2 MB sınırı); yalnız kullanıcı tıklayınca çalışır.
- Notebook çekirdeği (Python) yalnız kullanıcı Çalıştır'a tıklayınca ve güvenilen klasörde çalışır; defterdeki `html`/`javascript`/`svg` çıktıları çizilmez (yalnız metin ve doğrulanmış png/jpeg).
- Başlangıç şablonları üst klasörü yalnız işletim sistemi diyaloğundan alır, proje adını sıkı desenle doğrular ve var olan klasör/dosyanın üzerine yazmaz; komut çalıştırmaz, ağa çıkmaz.
- İstem şablonunu klasöre yazma (`ai:commandWrite`) yalnız ana süreçte, güvenilen klasöre ve `.nova/commands/<ad>.md` yoluna yazar: ad sıkı desenle doğrulanır, sembolik bağ/dosya reddedilir, var olan dosya yalnız açık onayla (atomik) ezilir, gizli değer içeren metin yazılmaz; renderer yol göndermez.
- Klasördeki komutları yönetme (`ai:commandList`, `ai:commandDelete`): liste yalnız düz `.md` dosyalarını verir (sembolik bağ/dizin atlanır, içerik kırpılır); silme yalnız güvenilen klasörde, katı ad deseniyle ve yalnız gerçek dosyaya yapılır, `.nova` ve `commands` sembolik bağsa reddedilir.
- Çalışma alanı ayarı (`ai:wsSettingsWrite/Read`): `.nova/settings.json` yalnız güvenilen klasörde yazılır/okunur (boyut ve biçim sınırı, atomik yazma, sembolik bağ reddi). Klonlanan bir depo bu dosyayı taşıyabileceği için okuma şemadan doğrular; rıza, kimlik, sunucu, anahtar adlı ve komut çalıştıran (çalıştırma komutları, kabuk, ajan özerkliği, komut izni), yapay zekâ talimat, eklenti ve güncelleme ayarları dosyada olsa bile uygulanmaz, uygulama her zaman kullanıcı onayıyladır.
- Ollama model yöneticisi (`ai:ollama*`): yalnız yerel (loopback) Ollama; adres ana süreçte sabittir, model adı `[alan/]ad[:etiket]` desenine uymalı (özel kayıt sunucusu adresi reddedilir), çekme ve silme `confirmed === true` ister, aynı anda tek indirme.
- Ajan düzenleme onayında satır satır kabul (`ai:approve`): yanıt boolean ya da sıra numarası dizisidir; ana süreç diziyi tamsayılara temizler (≤ 2000) ve yalnız seçilen satırları yazar, boş ya da geçersiz seçim ret sayılır.
- Çakışma çözücü (`git:conflict*`): renderer yol/komut göndermez, yalnız (yol, eylem, blok seçimleri, damga); yol `safeRelPaths` ile ve gerçek yolu depo içinde doğrulanır, sembolik bağ/dizine yazılmaz, gizli dosya (`SECRET_FILE`) içeriği arayüze gitmez, yazmadan önce `.git` içinde geçici yedek alınır, çakışma işareti kalan dosya sahnelenmez, geri alma yalnız sürmekte olan işlemde yapılır.
- Ortak çalışma daveti belirteç içermez; yabancı bir davet sunucu ayarını kullanıcı onayı (ana makine adı gösterilerek) olmadan değiştirmez.
- Ajanın okuduğu dış içerikte (dosya, komut çıktısı, MCP) modele yönelik talimat kalıbı bulunursa (sezgi) uyarı çıkar, o çalıştırmada otomatik onay ve oturum izni kapanır, içerik veri olarak işaretlenir.
- Eklenti ajan araçları: yalnız `agent.tool` izni verilmiş, onaylı eklentiler ajana araç ekleyebilir; her çağrı her seferinde kullanıcı onayı ister (otomatik onay yok), giriş/çıktı yalnız düz metindir (≤2000/≤8000 karakter), çıktı sır maskeli ve "güvenilmeyen içerik" olarak işaretlidir, danış/klasör/testler profillerinde kapalıdır; eklenti yine ağa ve dosya yazmaya erişemez.
- Yerel MCP sunucusu (isteğe bağlı, varsayılan kapalı, her açılışta kapalı başlar): yalnız `127.0.0.1`, rastgele port, her açışta yenilenen belirteç; yalnız salt okunur 3 araç (klasör listele, dosya oku, ara), yollar çalışma klasörüyle sınırlı, gizli dosyalar ve belirteç benzeri değerler maskeli; tarayıcı (`Origin`) ve DNS rebinding (`Host`) istekleri reddedilir. Yazma/komut aracı yoktur.
- Paralel ajan oturumları (isteğe bağlı, varsayılan kapalı): ajan, projenin dışında (userData) ayrı bir `git worktree`'de çalışır; ana klasöre yazamaz. Birleştirme, geri alma (`reset --hard`, yalnız HEAD değişmediyse) ve atma `confirmed === true` ister, yol renderer'dan gelmez (yalnız kimlik); ana ağaç temiz olmalı; ağa/uzak depoya hiçbir işlem yok.
- Ajan komutları kapsayıcıda (isteğe bağlı, varsayılan kapalı): başlatma tam `docker run` komutu gösterilip onaylanır, güvenilir klasör şart; kapsayıcı `--rm --security-opt no-new-privileges`, yalnız çalışma klasörü bağlı, Docker soketi/ayrıcalık/host ağı yok, isteğe `--network none`; komutlar kabuksuz `docker exec` ile gider.
- Ağ yok kipi (isteğe bağlı, **kısmi**): ajan komutlarının ortamına proxy/çevrimdışı değişkenleri konur, ağ komutları uyarıyla her seferinde onaya düşer. Tam yalıtım DEĞİLDİR (değişkenleri yok sayan program ağa çıkabilir); gerçek yalıtım için kapsayıcıyı `--network none` ile başlat.
- Hata ayıklayıcıyla ajan (`debug_inspect`): her çağrıda kullanıcı onayı (süreç çalıştırır), yalnız tam profilde ve güvenilir klasörde; salt okunur (JS izleme `throwOnSideEffect`; yazma yok), gizli adlı değişkenler maskeli, kullanıcının kendi oturumunu bozmaz, ortam izin listesinden. Python (`.py`): yalnız standart kütüphane; koşul/izleme ifadeleri hedef süreçte AST beyaz listesiyle yalnız yerleşik basit değerlerde değerlendirilir (kullanıcı `__eq__/__bool__/__repr__`/property kodu çalışmaz), gizli ad içeren koşul reddedilir (ikili aramayla sızıntı), adım en çok 20. Aynı çağrı + aynı sonuç üçüncüde çalıştırılmaz (döngü bekçisi). Ajanın `run_command` etkileri git deposunda kontrol noktasına yazılır (7 gün, yalnız bu cihaz); git geçmişi otomatik geri alınmaz.
- Çoklu klasör çalışma alanı: ek kökler yalnız ana süreçte seçilen klasörden, açık okuma/yazma onayıyla ve güvenilir klasör olarak eklenir (renderer yol veremez); sürücü kökü, ev klasörü ve üstleri, ana kökü içeren/başka kökün içindeki klasörler reddedilir, en çok 8; yol doğrulaması kök kümesine genişler (symlink/`..` kaçışı ve önek benzerliği reddedilir); Git güveni kök başına; kök kaldırılınca erişim hemen düşer.
- IDE MCP kaynakları ve stdio köprüsü: `resources/*` salt okunurdur ve `read_file` ile aynı yol doğrulaması/sır maskesinden geçer (gizli dosya listelenmez/okunmaz); stdio köprüsü yalnız loopback `/mcp` adresine bağlanır, belirteç ortamdan okunur.
- Ajan kontrol noktaları diske yazılır (yalnız `userData/checkpoints`, 7 gün, cihazdan çıkmaz); yükleme yalnız kaydedildiği klasör açıkken geçerlidir, kök dışı yollar atılır; geri yükleme eskisi gibi onaylı ve yerel geçmişe yedeklidir.
- Ortak düzenlemede imleç sohbeti ve satır yorumu geçicidir (yalnız eşzamanlama sunucusunun belleği, son katılımcıda silinir; diske/günlüğe yazılmaz); yurt dışı sunucuda kullanıcının kendi açık rızası olmadan yazılmaz ve gelen gösterilmez (yerel ya da "Türkiye'de" beyan edilen sunucu hariç); gelen veri doğrulanır ve HTML/CSS'e ham girmez.
- Eşzamanlama sunucusu oda başına toplam güncelleme baytını sınırlar (`NOVA_SYNC_MAX_DOC_BYTES`, varsayılan 64 MB); aşan bağlantı kapatılır (bellek tüketme saldırısına karşı). Satır yorumu sayısı da sınırlıdır (`NOVA_SYNC_MAX_COMMENTS`, varsayılan 250; yorum şişirmeye karşı).
- Proje hafızası katmanları: genel hafıza (`~/.nova/NOVA.md`, ≤3000 karakter) sistem istemine, alt klasördeki `NOVA.md`/`AGENTS.md` ise ajan o klasörde bir dosyaya dokununca (çalıştırma başına bir kez, ≤6000 karakter) araç sonucuna eklenir; yalnız düz dosya okunur (sembolik bağ ve klasör bağı izlenmez, kök dışına çıkılmaz, `node_modules` vb. atlanır) ve klasör hafızası da enjeksiyon taramasından geçer. Harici sağlayıcıya giden metin gizli kalıplardan temizlenir.
- Ajan panosu istem/içerik tutmaz (etiket, durum, göreli yollar; varsayılan yalnız bellekte). İsteğe bağlı geçmiş varsayılan kapalıdır; açılırsa yalnız bu bilgisayarda 30 gün saklanır, kapatmak ve "Geçmişi sil" kayıtları siler.
- Dev Container yalnız hazır `image`, çalışma klasöründeki `Dockerfile` yolu (`build.dockerfile`) ve `forwardPorts` okur; `postCreateCommand`, `mounts`, `runArgs`, `features`, `build.args/target/options` yok sayılır. Dockerfile derlemesi ayrı onay ister (tam komut + FROM/RUN özeti, güvensiz FROM reddedilir), derlenen imaj yerel adla ve `--pull=never` ile çalışır. Kapsayıcı ayrıcalıksız çalışır, yalnız çalışma klasörü bağlanır, portlar 127.0.0.1'e açılır; yalnız güvenilen klasörde ve tam komut onaylanınca çalışır.
- SFTP aktarımı (SSH): yerel yol yalnız ana sürecin diyaloğundan ya da yerel onay penceresinden geçmiş bırakma listesinden gelir (renderer yol veremez; yollar preload'da çıkarılır, onay penceresi yalnız ad gösterir). Klasör aktarımında sembolik bağlar ve özel dosyalar atlanır, kota (5000 dosya, 2000 klasör, 16 düzey, 2 GB) aşılırsa hiçbir şey başlamaz, yüklemede gizli dosyalar atlanır, var olan hedefin üzerine yazılmaz. Kesilen aktarım yalnız sunucu parmak izi aynıysa ve yarım dosyanın öneki (sha256) iki uçta eşitse sürdürülür; parola saklanmaz. Uzak görseller bellekte okunur (16 MB, yalnız görsel uzantıları, SVG yalnız `<img>`).
- SQLite görüntüleyici salt okunur açar (`readOnly` + yalnız SELECT/WITH/EXPLAIN, ATTACH/VACUUM/PRAGMA yasak), yalnız çalışma klasörü/onaylı dosya, sorgu ayrı süreçte 5 sn'de öldürülür.
- Open VSX eklentileri yalnız tema katkısıdır, kodu çalışmaz. Yerel eklenti çalışma ortamı (Ayarlar → Eklentiler → "Yerel eklentileri çalıştır", **varsayılan kapalı**): `.nova/extensions/<ad>/` eklentileri `sandbox="allow-scripts"` iframe + Worker içinde, başlık CSP'li `nova-ext:` kaynağından çalışır; ağ yok (`connect-src 'none'`), yazma yok, varsayılan izin yok (yalnız `workspace.read`), güvenilmeyen klasörde ve uzak (SSH) alanda çalışmaz, her eklenti için kod özetine bağlı açık onay, zaman aşımı/ileti sınırları, her eklenti kendi işleminde (`nova-ext://frame-<ad>`) ve ölçüme dayalı sağlık denetimi (yanıt gecikmesi + işlem belleği; Chromium sert bellek sınırı vermez, aşım sonradan yakalanır), çalışırken dosya değişimi dar `fs.watch` ile algılanıp eklenti durdurulur. İmza: klasörde `SIGNATURE.json` varsa paket Ed25519 + dosya özetleriyle doğrulanır (listede olmayan dosya, sembolik bağ, `..`/mutlak yol, sürüm düşürme, imzanın sessizce silinmesi reddedilir); yazar parmak izi yerel TOFU ile onay deposunda tutulur, anahtar değişirse yeniden onay şarttır; imzalı eklenti değişmişse çalışmaz. İmza zararsızlık garantisi değildir, izinler imzalı pakette de kullanıcı onayı ister; özel anahtar uygulamaya girmez (`nova-ext` çevrimdışı araç). Yalıtım gerçek Electron'da ağ dinleyicisiyle sınandı (`E2E_ONLY=extsandbox`). CSP'de tek değişiklik `frame-src` içine `nova-ext:`.

- Open VSX eklentileri yalnız tema katkısıdır, kodu çalışmaz. Yerel eklenti çalışma ortamı (Ayarlar → Eklentiler → "Yerel eklentileri çalıştır", **varsayılan kapalı**): `.nova/extensions/<ad>/` eklentileri `sandbox="allow-scripts"` iframe + Worker içinde, başlık CSP'li `nova-ext:` kaynağından çalışır; ağ yok (`connect-src 'none'`), yazma yok, varsayılan izin yok (yalnız `workspace.read` ve `workspace.search`; ikisi de manifestte açıkça istenir, onay penceresinde yazılı gösterilir, `workspace.search` her çağrıda ana süreçte yeniden denetlenir: 2-100 karakter düz metin, en çok 50 sonuç, 10 sn'de 5 sorgu, gizli dosyalar/`.nova`/kök dışı yok, yalnız göreli yol döner), güvenilmeyen klasörde ve uzak (SSH) alanda çalışmaz, her eklenti için kod özetine bağlı açık onay, zaman aşımı/ileti sınırları, her eklenti kendi işleminde (`nova-ext://frame-<ad>`) ve ölçüme dayalı sağlık denetimi (yanıt gecikmesi + işlem belleği; Chromium sert bellek sınırı vermez, aşım sonradan yakalanır), çalışırken dosya değişimi dar `fs.watch` ile algılanıp eklenti durdurulur. Yalıtım gerçek Electron'da ağ dinleyicisiyle sınandı (`E2E_ONLY=extsandbox`). CSP'de tek değişiklik `frame-src` içine `nova-ext:`.
- `main` dalına doğrudan yazılamaz; değişiklikler PR ile girer (ruleset kurulduktan sonra).

---

## English

### Supported versions
Only the latest released version (the `main` branch and the most recent `vX.Y.Z` release) receives security fixes.

<!-- supported-en:start -->
Current version: **v1.43.2**. It is the only version that receives security fixes.
<!-- supported-en:end -->

| Version | Supported |
|---|---|
| Latest release | Yes |
| Older releases | No, please update |

### Release verification
Release files are not code-signed but carry a build provenance attestation (SLSA): `gh attestation verify <file> -R orayyilmaz16/NovaCode-Studio`. The `sbom.cdx.json` attached to each release is a CycloneDX list of production dependencies.

### Reporting a vulnerability
If you find a security issue, **please do not open a public issue**. Instead:

1. Use **Security → Report a vulnerability** in this repository, or open directly:
   `https://github.com/orayyilmaz16/NovaCode-Studio/security/advisories/new`
2. Include: affected version, steps to reproduce, expected and actual behavior, and proof-of-concept code if possible.
3. Do not include sensitive data (passwords, tokens, personal data); use placeholders instead.

### Response process
- **Within 48 hours:** we acknowledge receipt.
- **Within 7 days:** initial triage and severity assessment.
- Fixes are developed in a private security advisory. After the fix is ready, we publish a release and the advisory. Reporters are credited if they wish.

### Scope
In scope: the NovaCode Studio desktop app (Electron), the IPC and file system bridge, the `server/sync-server.mjs` sync server, the MCP client (trust model, tool approval, OAuth, network protections) and the local MCP server (127.0.0.1, token), and CI/CD workflows.
Out of scope: known, unfixed issues in third-party dependencies (please report upstream and let us know), and misconfiguration on the user's side.

### Automated protections
- Dependabot alerts and security updates are enabled (`.github/dependabot.yml`).
- Secret scanning and push protection are enabled; commits containing secrets are blocked.
- CI fails the build on high-severity advisories (`npm audit --audit-level=high`); CodeQL and gitleaks run on every PR.
- Every IPC channel is accepted only from the main frame of the main window or the Agents window (same app bundle) and the app's own address; cookie encryption is on in the packaged app and `NODE_OPTIONS` is ignored. Hardening settings are statically checked in CI; OSV-Scanner and Semgrep run regularly.
- The `.http` client sends requests from the main process through `netguard` (host resolved and pinned, redirects not followed, local/private networks only when the address is explicitly `localhost`/an IP, 30 s / 1 MB / 2 MB limits); it runs only on a user click.
- The notebook kernel (Python) runs only when the user clicks Run and only in a trusted folder; `html`/`javascript`/`svg` notebook outputs are never rendered (only text and validated png/jpeg).
- Starter templates take the parent folder only from the OS dialog, validate the project name with a strict pattern and never overwrite an existing folder/file; they run no commands and make no network calls.
- Writing a prompt template to the folder (`ai:commandWrite`) happens only in the main process, only into a trusted folder and only at `.nova/commands/<name>.md`: the name is validated with a strict pattern, symbolic links/files are rejected, an existing file is replaced only with explicit confirmation (atomically), text containing a secret is not written, and the renderer sends no path.
- Managing the folder's commands (`ai:commandList`, `ai:commandDelete`): the list returns plain `.md` files only (symlinks and directories are skipped, content is clipped); deletion works only in a trusted folder, with a strict name pattern and only on a real file, and a symlinked `.nova` or `commands` is rejected.
- Workspace settings (`ai:wsSettingsWrite/Read`): `.nova/settings.json` is written and read only in a trusted folder (size and format limits, atomic write, symlinks rejected). Because a cloned repository can carry this file, reading validates against the schema; consent, identity, server, key-named and command-running settings (run commands, shell, agent autonomy, command permission) as well as AI instruction, extension and update settings are not applied even if present in the file, and applying always needs user confirmation.
- Ollama model manager (`ai:ollama*`): only the local (loopback) Ollama; the address is fixed in the main process, the model name must match `[namespace/]name[:tag]` (custom registry host addresses are rejected), pull and delete require `confirmed === true`, and only one download runs at a time.
- Line-by-line acceptance of agent edits (`ai:approve`): the answer is a boolean or a list of change numbers; the main process cleans the list to integers (≤ 2000) and writes only the selected lines, and an empty or invalid selection counts as a rejection.
- Conflict resolver (`git:conflict*`): the renderer sends no paths or commands, only (path, action, block choices, stamp); the path is checked with `safeRelPaths` and its real path must stay inside the repository, symbolic links and directories are never written, secret files (`SECRET_FILE`) never reach the UI, a temporary backup is taken inside `.git` before writing, a file that still has conflict markers is never staged, and undo works only while the operation is in progress.
- Collaboration invites contain no token; an invite from someone else never changes the server setting without user confirmation (the host name is shown).
- If external content the agent reads (file, command output, MCP) contains instruction-like patterns aimed at the model (heuristic), a warning is shown, auto-approval and session grants are turned off for that run, and the content is marked as data.
- Extension agent tools: only approved extensions granted the `agent.tool` permission can add tools to the agent; every call asks for user approval every time (no auto-approve), input/output is plain text only (≤2000/≤8000 characters), output is secret-masked and marked as untrusted content, and the tools are disabled in the read-only/folder/tests profiles; extensions still have no network or file-write access.
- Local MCP server (optional, off by default, starts off on every launch): `127.0.0.1` only, random port, token renewed on every start; three read-only tools only (list folder, read file, search), paths limited to the workspace, secret files and token-like values masked; browser (`Origin`) and DNS rebinding (`Host`) requests are rejected. There is no write or command tool.
- Parallel agent sessions (optional, off by default): the agent runs in a separate `git worktree` outside the project (userData) and cannot write to the main folder. Merge, undo (`reset --hard`, only if HEAD is unchanged) and discard require `confirmed === true`; the renderer sends only an id, never a path; the main tree must be clean; no network or remote operation.
- Agent commands in a container (optional, off by default): starting shows the full `docker run` command for approval and requires a trusted folder; the container runs `--rm --security-opt no-new-privileges` with only the workspace mounted, no Docker socket/privileges/host network, optional `--network none`; commands go through shell-less `docker exec`.
- No-network mode (optional, **partial**): proxy/offline variables are added to the agent's command environment and network commands ask for approval each time with a warning. It is NOT full isolation (a program ignoring the variables can reach the network); for real isolation start the container with `--network none`.
- Agent debugging (`debug_inspect`): user approval on every call (it runs a process), full profile and trusted folder only; read-only (JS watch uses `throwOnSideEffect`; no writes), secret-looking variable names masked, never disturbs the user's own session, allow-listed environment. Python (`.py`): standard library only; conditions/watch expressions are evaluated in the target process on an AST whitelist over plain built-in values only (user `__eq__/__bool__/__repr__`/property code never runs), conditions mentioning secret-looking names are refused (binary-search leak), at most 20 steps. The same call with the same result is not run a third time (loop guard). Effects of the agent's `run_command` in a git repo are written to the checkpoint (7 days, this device only); git history is never undone automatically.
- Multi-root workspace: extra roots are added only from a folder picked in the main process, with explicit read/write confirmation and only if trusted (the renderer cannot supply a path); drive roots, the home folder and its ancestors, and folders containing the main root or lying inside another root are refused, max 8; path validation extends to the root set (symlink/`..` escapes and prefix lookalikes are rejected); Git trust is per root; removing a root revokes access immediately.
- IDE MCP resources and stdio bridge: `resources/*` are read-only and go through the same path validation/secret scrubbing as `read_file` (secret files are neither listed nor readable); the stdio bridge connects only to the loopback `/mcp` URL and reads the token from the environment.
- Agent checkpoints are persisted to disk (only `userData/checkpoints`, 7 days, never leaves the device); loading is valid only while the folder they were saved for is open, out-of-root paths are dropped; restoring stays confirmed and backed up to local history.
- Cursor chat and line comments in collaboration are ephemeral (sync server memory only, deleted when the last participant leaves; never written to disk/logs); on a server abroad nothing is written or shown without the user's own explicit consent (except localhost or a server declared to be in Türkiye); incoming data is validated and never enters HTML/CSS raw.
- The sync server caps total update bytes per room (`NOVA_SYNC_MAX_DOC_BYTES`, default 64 MB); and the number of line comments (`NOVA_SYNC_MAX_COMMENTS`, default 250); a connection exceeding either is closed (memory-exhaustion and comment-flooding defense).
- Project memory layers: the global memory (`~/.nova/NOVA.md`, up to 3000 characters) goes into the system prompt, and a `NOVA.md`/`AGENTS.md` in a subfolder is added to a tool result when the agent touches a file in that folder (once per run, up to 6000 characters). Only regular files are read (symlinks and linked folders are not followed, nothing outside the root, `node_modules` and similar are skipped) and folder memory also goes through the injection scan. Text sent to an external provider is scrubbed of secret-like patterns.
- The agent board keeps no prompts/content (label, status, relative paths; in memory by default). The optional history is off by default; when enabled it is kept only on this computer for 30 days, and turning it off or "Delete history" removes the records.
- Dev Container reads only a prebuilt `image`, a Dockerfile path inside the workspace (`build.dockerfile`) and `forwardPorts`; `postCreateCommand`, `mounts`, `runArgs`, `features` and `build.args/target/options` are ignored. A Dockerfile build needs its own confirmation (full command plus a FROM/RUN summary; unsafe FROM is rejected), and the built image runs under a local name with `--pull=never`. The container runs unprivileged, mounts only the workspace, binds ports to 127.0.0.1, and runs only in a trusted folder after the full command is confirmed.
- SFTP transfers (SSH): the local path only comes from the main process's dialog or from a drop list that passed a local confirmation window (the renderer cannot supply paths; paths are extracted in the preload and the window shows names only). Folder transfers skip symbolic links and special files, start nothing if a quota (5000 files, 2000 folders, 16 levels, 2 GB) is exceeded, skip secret files on upload and never overwrite an existing target. An interrupted transfer resumes only if the server fingerprint is unchanged and the partial file's prefix (sha256) matches at both ends; passwords are never stored. Remote images are read in memory (16 MB, image extensions only, SVG via `<img>` only).
- The SQLite viewer opens databases read-only (`readOnly` + only SELECT/WITH/EXPLAIN; ATTACH/VACUUM/PRAGMA blocked), only workspace/approved files, and a query runs in a separate process killed after 5 s.
- Open VSX extensions contribute themes only; their code never runs. The local extension runtime (Settings → Extensions → "Run local extensions", **off by default**): extensions in `.nova/extensions/<name>/` run inside a `sandbox="allow-scripts"` iframe + Worker served from the header-CSP `nova-ext:` origin; no network (`connect-src 'none'`), no writes, no permissions by default (only `workspace.read` and `workspace.search`; both must be requested in the manifest and are listed in the approval dialog; `workspace.search` is re-checked in the main process on every call: 2-100 character plain text, at most 50 results, 5 queries per 10 s, no secret files/`.nova`/outside the root, only relative paths returned), never in untrusted folders or remote (SSH) workspaces, explicit approval bound to the code digest per extension, timeout/message limits, each extension in its own process (`nova-ext://frame-<name>`), measurement-based health checks (reply latency + process memory; Chromium has no hard memory limit, overuse is caught after the fact), and a narrow `fs.watch` that stops a running extension when its files change. Isolation was tested in the real Electron app with a network listener (`E2E_ONLY=extsandbox`). The only CSP change is `nova-ext:` added to `frame-src`.
- Direct pushes to `main` are not allowed; changes enter through pull requests (once the ruleset is active).

## Ortak düzenleme kimlik doğrulaması / Collaboration authentication

- TR: Ortak düzenleme GitHub girişi ister. GitHub erişim token'ı renderer'a gelmez: ana süreç onu yalnız kullanıcının girdiği `wss://` (ya da yerel `ws://`) sunucuya, sunucu GitHub modundaysa ve yalnız bir kez (`POST /auth`) gönderir; sunucu 12 saatlik imzalı oturum verir, WebSocket'e yalnız oturum gider. Sunucu (`NOVA_SYNC_GITHUB_AUTH=1`) token'ı yalnız `api.github.com/user` ile doğrular, SHA-256 özetini 5 dk önbelleğe alır, token ve kullanıcı adını yazmaz; imleç adını doğrulanmış GitHub adıyla sınırlar. Sunucu işletmecisi token'ı (`repo` kapsamlı) o bir seferde görebilir; yalnız güvendiğin sunucuyu kullan.
- EN: Collaboration requires GitHub sign-in. The GitHub access token never reaches the renderer: the main process sends it only to the user-entered `wss://` (or local `ws://`) server, only if that server is in GitHub mode, and only once (`POST /auth`); the server returns a 12-hour signed session and only the session goes on the WebSocket. The server (`NOVA_SYNC_GITHUB_AUTH=1`) verifies the token only via `api.github.com/user`, caches a SHA-256 digest for 5 minutes, logs neither token nor username, and restricts the cursor name to the verified GitHub name. The server operator can see the token (`repo` scope) that one time; use only a server you trust.
- TR: İmleç etiketinde yalnız GitHub kullanıcı adı paylaşılır. GitHub modunda sunucu adı doğrular (başkasının adı yazılamaz, gizlenebilir); GitHub modu kapalı sunucuda ad istemci beyanıdır, kimlik kanıtı sayılmaz.
- EN: Cursor labels share only the GitHub username. In GitHub mode the server verifies the name (no one else's name can be used; it can be hidden); on a server without GitHub mode the name is client-declared and not proof of identity.
