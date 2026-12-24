---
action: remote-ssh
purpose: Uzak çalışma alanı (VS Code Remote-SSH benzeri): SSH ile sunucuya bağlan, uzak klasörü Gezgin'de aç/düzenle/kaydet (SFTP), uzak terminal
reads: [CLAUDE, PROJECT, security-kvkk, i18n, terminal, explorer, performance, testing]
writes: [CHANGELOG, DECISIONS, security-kvkk, testing, AGENT]
watches: [scripts/ssh-live.cjs, electron/remote/, electron/workspace/wsl.cjs, src/components/RemoteDialog.tsx, src/components/RemoteMenu.tsx, src/components/SftpTransfers.tsx, src/components/RemoteReconnect.tsx, src/services/sftpTransfer.ts, src/services/sshReconnect.ts, src/i18n/uiTextRemoteIo.ts, src/i18n/uiTextRemoteXfer.ts, src/components/ImageView.tsx, src/components/TunnelHost.tsx, scripts/ssh-testserver.cjs, scripts/fake-ssh-server.cjs]
enforcedBy: [scripts/tests/ssh-search.test.cjs, scripts/tests/ssh.test.cjs, scripts/tests/ssh-sftp.test.cjs, scripts/tests/ssh-tunnel.test.cjs, scripts/tests/ssh-transfer.test.cjs, scripts/tests/ssh-reconnect.test.cjs, scripts/tests/ssh-flow.test.cjs, scripts/tests/ssh-xfer-ui.test.cjs]
triggers: ["ssh", "uzak", "remote", "sftp", "sunucuya bağlan", "uzak klasör"]
type: aksiyon
---
# Aksiyon: Uzak çalışma alanı (SSH)

## Ne yapar (v1)
- **Bağlan:** Dosya menüsü / komut paleti / karşılama / durum çubuğundaki sol alt `Server` düğmesi → **RemoteDialog**: kayıtlı sunucular, yeni sunucu, bağlan, uzak klasör seç.
- **Düzenle:** Uzak klasör Gezgin'de normal klasör gibi görünür; aç, düzenle, kaydet, yeni dosya/klasör, yeniden adlandır, taşı, sil çalışır (SFTP).
- **Terminal:** Uzak çalışma alanında varsayılan kabuk uzak sunucudaki kabuktur (`SSH: <ad>`, gerçek PTY/xterm); `+` ▾ menüsünde de görünür.
- **Kapsam dışı (v1, bilerek):** uzak klasörde Git paneli, proje araması, yapay zekâ ajan araçları, LSP, hata ayıklayıcı, dosya izleyici (canlı yenileme), çöp kutusu. Yerel çalışma klasörü boş olduğu için bunlar **kapalı kalır** (güvenli varsayılan); sunucudaki Git terminalden kullanılır. Sonraki adımlar: uzak arama (`grep` over exec), uzak git (`git` over exec), yeniden bağlanma.

## Mimari
| Parça | Dosya | Görev |
|---|---|---|
| Çekirdek (saf, test edilir) | `electron/remote/ssh-core.cjs` | Sanal yol `ssh://<anaId>/<posix yol>` ayrıştırma, sözcüksel kapsama, profil doğrulama, parmak izi, `known_hosts` ve profil deposu |
| Ana süreç | `electron/remote/ssh.cjs` | `ssh2` bağlantısı, parmak izi onayı, SFTP işlemleri, uzak kabuk, IPC (`ssh:*`) |
| Yönlendirme | `electron/workspace/fs-ipc.cjs` (ssh modülü `electron-main.cjs`'de kurulur) | `fs:readDir/readFile/writeFile/createFile/createFolder/deleteItem/renameItem` uzak yolda `ssh.fs.*`'e gider; yerel klasör açılınca uzak oturum kapanır; uzak açılınca `workspaceRoot=''` ve izleyici durur |
| PTY köprüsü | `electron/terminal/pty.cjs` | `shell: 'ssh:<anaId>'` → `ssh.openShell`; çıktı aynı `pty:data/pty:exit` olaylarıyla, `pty:profiles` bağlı sunucuları ekler |
| Preload / tipler | `electron-preload.cjs`, `src/types.ts` | `electronAPI.ssh.*` (`status, hostSave, hostRemove, pickKey, connect, hostKeyAnswer, forgetHostKey, disconnect, browse, open, close, onEvent`) |
| Arayüz | `src/components/RemoteDialog.tsx`, `src/App.tsx` (durum `remoteHost`, olay kancası), `Terminal.tsx` (`cdCommand` `ssh:`), `LandingPage.tsx` | Modal, durum çubuğu düğmesi, bağlantı kopunca klasörsüz duruma dönüş |
| Metin | `src/i18n/uiTextRemote.ts` (`rm*`, 8 dil) | |
| Test | `scripts/tests/ssh.test.cjs` (çekirdek), `ssh-sftp.test.cjs` (sahte `ssh2` sunucusu + bellek içi SFTP ile uçtan uca; `ssh2` yoksa atlanır) | |

## Güvenlik kuralları (gevşetilmez)
1. **Parola ve anahtar parolası hiçbir yere yazılmaz.** Her bağlantıda sorulur, yalnız `connect()` süresince bellekte durur, renderer durumundan bağlanınca silinir. Profil deposu (`userData/ssh-hosts.json`, 0600) yalnız ad/adres/port/kullanıcı/yöntem/anahtar **yolu**/başlangıç klasörü tutar; test diskte parola olmadığını doğrular.
2. **Sunucu parmak izi (MITM):** ilk bağlantıda SHA256 parmak izi gösterilir, kullanıcı onaylarsa `userData/ssh-known-hosts.json`'a yazılır. Kayıtlı parmak izi **değişirse bağlantı kesin reddedilir** (`host-key-changed`, onay sorulmaz); kullanıcı "kayıtlı parmak izini unut" ile bilerek sıfırlar. Onay 90 sn içinde gelmezse reddedilir.
3. **Özel anahtar yolu yalnız ana sürecin açtığı diyalogtan** (`ssh:pickKey`) gelir; seçilmemiş yol profile yazılamaz (`key-not-picked`). Anahtar dosyası ≤64 KB, içeriği renderer'a geçmez. SSH ajanı (Windows `openssh-ssh-agent` borusu / `SSH_AUTH_SOCK`) varsayılan ve önerilen yöntemdir; ajan yönlendirme kapalı.
4. **Yol yetkisi:** renderer yalnız `ssh://<ana>/<yol>` görür. Her işlem etkin uzak klasörün içinde olmalı: sözcüksel (`..` bileşeni yok, ön ek benzeri kardeş klasör dışarıda) **ve** `realpath` ile (symlink kaçışı). Silme/yeniden adlandırmada son bileşen symlink ise bağın kendisi işlenir (`followLast=false`). Kök silinemez; karışık yerel/uzak taşıma reddedilir. Başka ana bilgisayara yönlendirme reddedilir.
5. **Girdi doğrulama:** ana bilgisayar `-` ile başlayamaz (seçenek enjeksiyonu), kullanıcı/port/yol kalıpları sıkı; IPC yalnız ana pencereden (`fromMain`); en çok 4 bağlantı, 8 uzak kabuk, 50 profil, 64 MB yazma, 5 MB okuma (üst 64 MB), silmede 20000 öğe sınırı.
6. **Hata metni sızmaz:** ana süreç yalnız hata **kodu** döndürür (`auth-failed`, `refused`…); arayüz bunu 8 dilli metne çevirir.
7. Kabuk komutuna gömülen yol `shellQuote` ile alıntılanır (`cd -- '...'`). Uzak kabukta komutları yalnız kullanıcı yazar; uygulama komut üretmez.
8. Çok adımlı (2FA) klavye-etkileşimli doğrulama desteklenmez (yalnız tek istemli parola).

## KVKK
| Veri | Amaç / hukuki sebep | Saklama | Yurt dışı |
|---|---|---|---|
| Sunucu adı, adres, port, kullanıcı adı, anahtar dosya yolu | Kullanıcının istediği bağlantı (sözleşmenin ifası/açık talep) | Yerelde `userData/ssh-hosts.json`; kullanıcı silebilir | Yok |
| Sunucu parmak izi | Kimlik doğrulama (MITM koruması) | Yerelde `userData/ssh-known-hosts.json`; "unut" ile silinir | Yok |
| Parola / anahtar parolası | Yalnız o bağlantının kimliği | **Saklanmaz**, yalnız bellekte | Yalnız kullanıcının seçtiği sunucu |
| Uzak dosya içeriği ve terminal akışı | Kullanıcının düzenlemesi | Yalnız bellekte/ekranda; yerel diske yazılmaz (yerel geçmiş uzak yolda çalışmaz) | Sunucunun bulunduğu yer = kullanıcının seçimi |

Dosya içeriği NovaCode'un hiçbir 3. parti servisine gitmez; yalnız seçilen sunucu ile bilgisayar arasında şifreli SSH kanalından akar. Yapay zekâ, analitik, güncelleme akışları uzak içeriği görmez (uzak klasörde AI araçları kapalı).

## Doğrulama
`node scripts/tests/ssh.test.cjs` ve `node scripts/tests/ssh-sftp.test.cjs` (`npm test` içinde). Gerçek sunucuyla elle deneme (parola/anahtar/ajan, büyük klasör gecikmesi) henüz yapılmadı; Windows `openssh-ssh-agent` borusu gerçek ajanla sınanmadı.

## Bilinen sınırlar / açık işler
- Ağaç uzak gecikme nedeniyle derinlik 3 ve 1500 öğeyle sınırlı, `node_modules`/`.git` vb. atlanır; derin klasörler eksik görünebilir (tembel yükleme yok). Gezgin'i yenilemek tüm ağacı yeniden okur.
- Dosya izleyici yok: sunucuda dışarıdan değişen dosyalar kendiliğinden yenilenmez.
- Bağlantı kopunca otomatik yeniden bağlanma yok; klasörsüz duruma dönülür, kaydedilmemiş sekmeler kalır.
- Uzak oturum `session` kaydına yazılmaz (bağlantısız açılışta `ssh://` yolları geri yüklenemez).
- Atomik kayıt `posix-rename` eklentisini kullanır; sunucu desteklemezse doğrudan yazar.

## Uzak pencere seçici (23.11.2026)
Durum çubuğundaki sol alt düğme artık doğrudan RemoteDialog'u değil, önce `RemoteMenu.tsx` seçicisini açar (VS Code "Open a Remote Window" benzeri). Satırlar: github.dev (GitHub bağlı depo varsa `https://github.dev/<sahip/depo>/tree/<dal>`), Tünel ve Dev Container (pasif, "Yakında"), SSH (`onOpenSsh` → RemoteDialog), WSL (yalnız Windows; entegre terminalde `wsl`), GitHub Codespace (`https://github.com/codespaces`), Uzak Depo (depo URL'si). Dış bağlantılar `github:openExternal` ile açılır; izinli önek listesine yalnız `https://github.dev/` eklendi (electron/git/github.cjs `ALLOWED_OPEN`). Komut paletinde `remoteWindow`. Metinler `uiTextDev.ts` (`rw*`, 8 dil); mevcut `rm*` anahtarlarıyla (uiTextRemote.ts) çakışmasın diye ayrı önek. Yeni kişisel veri yok: sunucu adı sorulmaz/kaydedilmez, depo adı yalnız GitHub'a açılan bağlantıda geçer.

## Ajan penceresi (07.12.2026)
`ssh:statusAgent`: yalnız ajan penceresine açık, okunur özet (`id`, `name`, `connected`, etkin `hostId`); sunucu adresi/kullanıcı/anahtar/sır dönmez. Bağlanma ve onaylar ana pencerede kalır (`open-remote` isteği). Test: `ssh-sftp.test.cjs`, `agent-window.test.cjs`.

## Ajan penceresinde bağlantı (08.12.2026)
Bağlanma, parola, parmak izi onayı ve klasör seçimi artık Ajan penceresinde (`RemoteDialog`) yapılır; IDE'ye yönlendirme yok. `ssh.cjs` `guarded` ana + ajan penceresini kabul eder; `ssh:event` ve anahtar seçme diyaloğu çağrıyı yapan pencereye gider. Parola yalnız o diyaloğun geçici durumunda ve ana süreçte kalır (değişmedi). Klasör açılınca ajan penceresi `agent:to-main 'remote-opened'` yollar; ana pencere `ssh.status()` ile etkin kökü okuyup `applyWorkspace` çağırır (odak çalmaz). Uzak klasör açıkken yerel çalışma klasörü boştur, bu yüzden ajan penceresinde Ajan kipi kilitlidir (güvenli varsayılan, değişmedi).

## Konum menüsü bağlantısı (08.12.2026)
Sohbet kutusu üstündeki konum menüsü SSH ve "Uzak ortamları yönet" satırlarından `RemoteDialog`'u açar (editör: `setShowRemote`, Agent Window: `nova:open-remote` olayı). WSL ayrı çalışır: yerel UNC klasörü olarak açılır (SSH oturumu değildir).

## SSH port tüneli (09.12.2026)
Konum menüsü ve Uzak menüsündeki "Tünel" satırı `nova:tunnel` olayıyla `TunnelHost` → `TunnelDialog` (portal, lazy) açar. Ana süreç `electron/remote/ssh-tunnel.cjs` (`createTunnels`, sahte istemciyle test edilir: `scripts/tests/ssh-tunnel.test.cjs`); IPC `ssh:tunnelList/tunnelOpen/tunnelClose` (`ssh.cjs`, ana + Agent penceresi, preload `ssh.tunnel*`). Yerel yönlendirme: `127.0.0.1:<yerel>` → bağlı oturumdan `forwardOut` ile `<uzak ana>:<uzak port>`. Kurallar: yalnız 127.0.0.1 dinler, yerel port 1024-65535 (0 = otomatik), uzak ana bilgisayar adı güvenli karakter kümesi (`core.cleanTunnel`), en çok 8 tünel / tünel başına 64 soket, sunucu kopunca tüneller kapanır, hiçbir şey diske yazılmaz. KVKK: 3. parti ve yurt dışı aktarım yok; trafik yalnız kullanıcının kendi SSH sunucusuna gider. Seçilmeyen alternatif: vscode.dev uzak tüneli (Microsoft aktarma sunucusu = yurt dışı aktarım).

## Son kullanım ve profil kopyalama (23.12.2026)
- **Son kullanım:** `openWorkspace` başarılı olunca `hosts.touch(id, kök)` profile `lastUsed` (zaman damgası) ve `lastRoot` (temizlenmiş POSIX yolu) yazar. `ssh:status` listeyi `lastUsed`'a göre azalan sıralar; `RemoteDialog` her sunucunun altında son klasörü gösterir ve klasör seçici `root || lastRoot || home` ile başlar. Alanlar `cleanProfile`'da doğrulanır (bozuk değer atılır, `..` reddedilir); düzenlemede `hostSave` mevcut değerleri korur. Gizli bilgi yazılmaz (test: diskte password/passphrase/secret yok).
- **Kopyala:** renderer'da kimliksiz form açılır (`{ad} (kopya)`); `key` yöntemi için anahtar yolu **kopyalanmaz**, `ssh:pickKey` diyaloğu yeniden istenir (yol yalnız ana süreç diyaloğundan gelir kuralı korunur).
- **KVKK:** yeni veri = son açılan klasör yolu + zaman (yerelde `ssh-hosts.json`, 0600); amaç = hızlı yeniden bağlanma; hukuki sebep = kullanıcının istediği bağlantı; kullanıcı profili silince gider; yurt dışı aktarım yok.
- **Seçilmeyen (ayrı iş):** SFTP yükleme/indirme ilerleme + iptal ve otomatik yeniden bağlanma (aşağıdaki "Bilinen sınırlar").
- Test: `ssh.test.cjs` (touch, bozuk alan, diskten geri yükleme, gizli alan yok). Metin: `uiTextDataTools.ts` (`dtSsh*`).

## SFTP aktarma ve otomatik yeniden bağlanma (23.12.2026)

**Aktarma** (`electron/remote/ssh-transfer.cjs`): akış ana süreçte; `ssh:transferUpload|Download|Cancel|List` kanalları `guarded` (yalnız ana/ajan penceresi). Yerel yol **yalnız ana sürecin açma/kaydetme penceresinden** gelir, renderer yol veremez (preload'da yol parametresi yok). Uzak yol `authorize()` ile sanal yoldan çözülür, indirmede realpath etkin kök içinde sınanır, yalnız normal dosya (`S_IFREG`). Yükleme hedef klasörde gizli geçici dosyaya `wx` ile yazılır, sonra yeniden adlandırılır (var olan uzak dosyanın üzerine yazılmaz: `exists`); indirme `<yerel>.nova-part` → rename. En çok 3 eşzamanlı, 4 GB, tek seferde 20 dosya; ilerleme olayı 100 ms'de bir ve **yalnız ad/boyut** taşır (yerel yol olayda yok). Hata yalnız kod (`transfer-failed`, `finalize-failed`, `open-failed`). İptal akışı yok eder, geçici dosyayı siler; bağlantı kopunca/kapanınca o ana bilgisayarın aktarımları iptal edilir. Arayüz: `SftpTransfers.tsx` (`role=progressbar`, iptal, Gezgin sağ tık "İndir/Buraya yükle", Uzak menüsünde "SFTP aktarımları"); olay `nova:sftp`.

**Yeniden bağlanma** (`RemoteReconnect.tsx`, `sshReconnect.ts`): kopma `nova:ssh-lost` ile bildirilir (kullanıcı kapattıysa `closed` → yok). Üstel bekleme 2-4-8-16-30 sn, en çok 6 deneme. **Sessiz yalnız ajan yöntemi**; parola/anahtar parolası için kullanıcıya sorulur, değer **hiçbir yerde saklanmaz** (alan gönderimde durumdan silinir, otomatik yeniden deneme yok). Ana bilgisayar parmak izi değiştiyse ya da yeni onay gerekiyorsa **asla otomatik bağlanılmaz**: onay reddedilir, bağlantı penceresi önerilir. Ölümcül hatalarda (kimlik doğrulama, parmak izi, anahtar) döngü durur. Ajan penceresinde (`onOpened` yok) devre dışı.

## Gerçek OpenSSH e2e: gerçek Electron + yerel sunucu (23.12.2026)
- **Ortak sunucu:** `scripts/ssh-testserver.cjs` (`startSshServer`): Docker açıksa tek kullanımlık `linuxserver/openssh-server` kapsayıcısı, **yalnız `127.0.0.1`** (rastgele port), parola `crypto.randomBytes` ve ed25519 anahtarı her çalıştırmada geçici üretilir (koda/belgeye yazılmaz, ekrana basılmaz), bitince kapsayıcı + anahtar klasörü silinir; Docker kapalıysa `null` (çağıran atlar, CI kırılmaz). `ssh-live.cjs` (modül + sahte `electron`) ve `e2e-live.cjs` aynı sunucuyu kullanır (birleştirildi). Örnek ağaç: `a.txt`, `src/b.js`, `src/c.ts`, `docs/d.md` (hepsinde "needle"), `node_modules/x.js`, ikili `bin.dat`, gizli `.env`, `/etc`'ye `esc` symlink'i.
- **Gerçek Electron senaryosu:** `E2E_PORT=<boş port> E2E_ONLY=ssh node scripts/e2e-live.cjs` (önce `npm run build`). Gerçek ana süreç + gerçek preload (`window.electronAPI.ssh`, `readFile`, `writeFile`, `createFile/Folder`, `renameItem`, `copyItem`, `deleteItem`, `search.text`): yanlış parola `auth-failed` (yanıtta parola yok); ilk bağlantıda SHA256 parmak izi onaya sunulur, onaylanınca ikinci bağlantıda sorulmaz; klasör açma (`node_modules` gizli); okuma/ikili ret/kök dışı ve symlink kaçışı ret; oluşturma, atomik yazma (geçici dosya kalmaz), klasör, taşıma/yeniden adlandırma (var olan ada yazılmaz), kopya, onaysız silme `no-trash-remote`, onaylı kalıcı silme, kök dışı silme reddi; **arama:** tüm eşleşmeler (node_modules/ikili/.env/symlink hariç), **kapsam** dahil (`*.ts`, `src/**`, `*.{js,ts}`), hariç (`docs, *.js`), dahil+hariç, eşleşmeyen dahil, üst dizin deseni, büyük/küçük harf, tam sözcük, regex kapalı (`remote-regex`), `/etc` içine girmez, aşırı uzun sorgu; KVKK: kullanıcı verisi klasöründe parola düz yazı yok; bağlantı kesilince okuma başarısız.
- **Denenmeyen (bilinen sınır):** anahtar dosyası girişi yerel dosya diyaloğu ister: gerçek Electron'da değil, `ssh-live.cjs`'te diyalog taklidiyle sınanır. SSH arama arayüzü (kapsam kutuları) gerçek fareyle sürülmedi: IPC düzeyinde sınandı (yerel kapsam arayüzü `newui` senaryosunda sürülür). Uzak terminal/tünel e2e'si yok.
- Çalıştırma: `npm run ssh:live` (modül düzeyi), `E2E_ONLY=ssh` (gerçek Electron).

## Klasör aktarımı, sürdürme, ağ dönüşü, uzak görsel (24.12.2026)
SFTP klasör yükle/indir (kota, bağ/gizli dosya atlama), sürükle-bırak (yerel onay penceresi), kesilen aktarımı sürdürme (boyut + önek sha256 + parmak izi), `online` olayında hemen yeniden bağlanma + terminal yeniden açma teklifi, uzak görsel (16 MB, bellekte, SVG yalnız `<img>`), CI akış testi ve gerçek Electron e2e: ayrıntı ve güvenlik kuralları [[details/remote-ssh-ozellikler|remote-ssh-ozellikler]] içinde.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[security-kvkk]] · [[i18n]] · [[terminal]] · [[explorer]] · [[performance]] · [[testing]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[security-kvkk]] · [[testing]] · [[AGENT]]
- **Kullanıcı belgesi:** [[Terminal-ve-Calistirma]] · [[Terminal-and-Run]]
- **Ayrıntı notları:** [[remote-ssh-ozellikler]]
- **Denetleyen testler:** `ssh-search.test.cjs`, `ssh.test.cjs`, `ssh-sftp.test.cjs`, `ssh-tunnel.test.cjs`, `ssh-transfer.test.cjs`, `ssh-reconnect.test.cjs`, `ssh-flow.test.cjs`, `ssh-xfer-ui.test.cjs`
- **İzlediği kod:** `scripts/ssh-live.cjs`, `electron/remote/`, `electron/workspace/wsl.cjs`, `src/components/RemoteDialog.tsx`, `src/components/RemoteMenu.tsx`, `src/components/SftpTransfers.tsx`, `src/components/RemoteReconnect.tsx`, `src/services/sftpTransfer.ts`, `src/services/sshReconnect.ts`, `src/i18n/uiTextRemoteIo.ts`, `src/i18n/uiTextRemoteXfer.ts`, `src/components/ImageView.tsx`, `src/components/TunnelHost.tsx`, `scripts/ssh-testserver.cjs`, `scripts/fake-ssh-server.cjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[i18n]] (kod ×2) · [[data-viewers]] (kod ×1) · [[ui-design]] (kod ×1)
- **Açık işler:** [[20261224-060525-uzak-klasor-surdur-gorsel-3fdc|24.12.2026 · uzak-klasor-surdur-gorsel]]: gerçek OpenSSH (Docker) ile E2E_ONLY=ssh koşusu, gerçek diyalogla klasör yükleme/indirme … · [[20261223-191454-uzak-goruntuleyiciler-4442|23.12.2026 · uzak-goruntuleyiciler]]: gerçek Electron ve gerçek SSH sunucusunda elle denenmedi (diyaloglar, pano, kopma/yeniden…
- **Son devir notları:** [[20261223-111410-uzak-kopya-ozellikler-16d0|23.12.2026 · uzak-kopya-ozellikler]]
- **İlgili kararlar (tahmini):** [[DECISIONS#24.12.2026 — Uzak çalışma SFTP klasör aktarımı, kesileni sürdürme, ağ dönüşü, uzak görsel, sahte sunucu CI testi (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — Uzak çalışma: SFTP klasör aktarımı, kesile…]] · [[DECISIONS#23.12.2026 — Uzak/görüntüleyiciler SFTP aktarma + otomatik yeniden bağlanma, CSV/JSON/görsel görüntüleyici, SQLite gezinme, defter .py, katılımcı listesi (yeni bağımlılık yok, veri cihazdan çıkmaz)|23.12.2026 — Uzak/görüntüleyiciler: SFTP aktarma + otom…]] · [[karar-2026-12#08.12.2026 — Agent Window'da SSH ve sohbet merkezi (kurucu isteği)|08.12.2026 — Agent Window'da SSH ve sohbet merkezi (kur…]] · [[karar-2026-11#23.11.2026 (uzak çalışma alanı)|23.11.2026 (uzak çalışma alanı)]]
- **Son sürümler (tahmini):** [[v1.33.1]] · [[v1.31.1]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

**Bkz:** [[devcontainer]] (Docker kapsayıcısında terminal).
