---
action: remote-ssh
purpose: Uzak çalışma alanı (VS Code Remote-SSH benzeri): SSH ile sunucuya bağlan, uzak klasörü Gezgin'de aç/düzenle/kaydet (SFTP), uzak terminal
reads: [CLAUDE, PROJECT, security-kvkk, i18n, terminal, explorer]
writes: [CHANGELOG, DECISIONS, security-kvkk, testing, AGENT]
watches: [scripts/ssh-live.cjs, electron/remote/, electron/workspace/wsl.cjs, src/components/RemoteDialog.tsx, src/components/RemoteMenu.tsx]
enforcedBy: [scripts/tests/ssh-search.test.cjs, scripts/tests/ssh.test.cjs, scripts/tests/ssh-sftp.test.cjs, scripts/tests/ssh-tunnel.test.cjs]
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

## Uzak klasörde arama (21.12.2026)
- `search:text` kökü boşsa ve uzak çalışma alanı açıksa `ssh.fs.searchText` → `electron/remote/ssh-search.cjs` (`searchRemote`) çalışır. **Yeni IPC yok** (mevcut kanal, `ipc-reviewed.json` değişmedi).
- **Güvenlik:** yalnız düz metin (regex `remote-regex` ile reddedilir: uzak içerikte ReDoS/CPU); yalnız etkin klasörün altı, adlarla inilir (`..` ve `/` içeren ad atlanır), sembolik bağ ve özel dosya izlenmez/okunmaz; `search-rules.cjs` ile yerel arama kuralları ortak (`IGNORED`, `BINARY_EXT`, `SECRET`).
- **Bütçe:** 1500 dosya, 800 klasör, dosya başına 256 KB, toplam 12 MB, 20 sn, 4 paralel; aşılırsa `partial: true` ve panelde "kısmi olabilir" notu (`searchRemoteLimit`, 8 dil). Yeni arama eskisini iptal eder (`AbortSignal`).
- **KVKK:** veri = kullanıcının kendi uzak sunucusundaki dosya içeriği; amaç = kullanıcının istediği arama; hukuki sebep = kullanıcı eylemi; saklama yok (yalnız bellek, eşleşen satır ≤200 karakter arayüze); 3. tarafa ve yurt dışına aktarım yok (kullanıcının zaten kurduğu SSH bağlantısı dışında yeni bağlantı yok).
- **Test:** `ssh-search.test.cjs` (sahte SFTP), `ssh-sftp.test.cjs` (gerçek SSH/SFTP protokolü, ssh2 sunucusu: arama, symlink, NUL, node_modules). **Gerçek OpenSSH:** `npm run ssh:live` (`scripts/ssh-live.cjs`): Docker açıksa tek kullanımlık kapsayıcı (yalnız 127.0.0.1, rastgele parola, bitince silinir) üstünde bağlantı, parmak izi, okuma/yazma (posix-rename), arama, symlink kaçışı, ad değiştirme, silme sınanır; Docker kapalıysa 0 ile atlar. **21.12.2026 gerçek koşu (linuxserver/openssh-server, Docker 29.10.2): 19/19 geçti** (parola, anahtar dosyası, tanıtılmamış anahtarın reddi dahil). Betikteki tek düşüş betik hatasıydı (uzak silme bilerek `permanent: true` ister; artık hem onaysız reddi hem kalıcı silme sınanıyor). **Sınanmadı:** yalnız ssh-agent girişi (çalışan bir agent gerekir). Elle adımlar: [[details/elle-test-rehberi|elle-test-rehberi]].

## Uzakta kopyala ve özellikler (23.12.2026)
SSH çalışma alanında gezgin **Kopyala/Yapıştır/Çoğalt** ve **Özellikler** artık çalışır: `fs:copyItem` ve `fs:statItem` uzak yolları `electron/remote/ssh.cjs` `fs.copyItem/statItem`'e yönlendirir; `fs:statMany` (sıralama) uzakta en çok 1000 yolu sorar. Kopya: iki yol da aynı sunucuda ve etkin kökün içinde (`authorize`), var olan ezilmez, klasör kendi içine kopyalanamaz, **sembolik bağ kopyalanmaz** (`symlink`), en çok 2000 öğe ve 200 MB (`too-many`/`too-big`). **Geri al:** uzakta çöp kutusu yok ve sessiz kalıcı silme yapılmaz; bu yüzden uzak kopya/oluşturma Geri al yığınına yazılmaz (taşıma/yeniden adlandırma yazılır, uzakta da geri alınır). Zip, içeri aktar ve Zip'i çıkar uzakta kapalı (yerel disk işi). KVKK: veri aynı sunucu içinde kalır, istemciye ek aktarım yok. Test: `ssh-sftp.test.cjs` (kopya, klasör, çakışma, kendi içine, sembolik bağ, karışık hedef, özellikler, kök dışı).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[security-kvkk]] · [[i18n]] · [[terminal]] · [[explorer]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[security-kvkk]] · [[testing]] · [[AGENT]]
- **Kullanıcı belgesi:** [[Terminal-ve-Calistirma]] · [[Terminal-and-Run]]
- **Denetleyen testler:** `ssh-search.test.cjs`, `ssh.test.cjs`, `ssh-sftp.test.cjs`, `ssh-tunnel.test.cjs`
- **İzlediği kod:** `scripts/ssh-live.cjs`, `electron/remote/`, `electron/workspace/wsl.cjs`, `src/components/RemoteDialog.tsx`, `src/components/RemoteMenu.tsx` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Son devir notları:** [[20261223-111410-uzak-kopya-ozellikler-16d0|23.12.2026 · uzak-kopya-ozellikler]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#08.12.2026 — Agent Window'da SSH ve sohbet merkezi (kurucu isteği)|08.12.2026 — Agent Window'da SSH ve sohbet merkezi (kur…]] · [[karar-2026-11#23.11.2026 (uzak çalışma alanı)|23.11.2026 (uzak çalışma alanı)]]
- **Son sürümler (tahmini):** [[v1.33.1]] · [[v1.31.1]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

**Bkz:** [[devcontainer]] (Docker kapsayıcısında terminal).
