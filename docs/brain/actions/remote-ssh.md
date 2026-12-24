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

## Ayrıntılar taşındı (24.12.2026)
Uzak pencere seçici, ajan penceresi bağlantısı, port tüneli, son kullanım/profil kopyalama, SFTP aktarma ve yeniden bağlanma. Güvenlik kuralları bu notta kalır. Ayrıntı: [[remote-ssh-turlar]].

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
- **Ayrıntı notları:** [[remote-ssh-ozellikler]] · [[remote-ssh-turlar]]
- **Denetleyen testler:** `ssh-search.test.cjs`, `ssh.test.cjs`, `ssh-sftp.test.cjs`, `ssh-tunnel.test.cjs`, `ssh-transfer.test.cjs`, `ssh-reconnect.test.cjs`
- **İzlediği kod:** `scripts/ssh-live.cjs`, `electron/remote/`, `electron/workspace/wsl.cjs`, `src/components/RemoteDialog.tsx`, `src/components/RemoteMenu.tsx`, `src/components/SftpTransfers.tsx`, `src/components/RemoteReconnect.tsx`, `src/services/sftpTransfer.ts`, `src/services/sshReconnect.ts`, `src/i18n/uiTextRemoteIo.ts`, `scripts/ssh-testserver.cjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[i18n]] (kod ×1)
- **Açık işler:** [[20261223-191454-uzak-goruntuleyiciler-4442|23.12.2026 · uzak-goruntuleyiciler]]: gerçek Electron ve gerçek SSH sunucusunda elle denenmedi (diyaloglar, pano, kopma/yeniden…
- **İlgili kararlar (tahmini):** [[DECISIONS#23.12.2026 — Uzak/görüntüleyiciler SFTP aktarma + otomatik yeniden bağlanma, CSV/JSON/görsel görüntüleyici, SQLite gezinme, defter .py, katılımcı listesi (yeni bağımlılık yok, veri cihazdan çıkmaz)|23.12.2026 — Uzak/görüntüleyiciler: SFTP aktarma + otom…]] · [[karar-2026-12#08.12.2026 — Agent Window'da SSH ve sohbet merkezi (kurucu isteği)|08.12.2026 — Agent Window'da SSH ve sohbet merkezi (kur…]] · [[karar-2026-11#23.11.2026 (uzak çalışma alanı)|23.11.2026 (uzak çalışma alanı)]]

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
