---
type: ayrinti
parent: remote-ssh
purpose: Uzak pencere, ajan penceresi, port tüneli, profil ve SFTP tur ayrıntıları
status: güncel
---
# Uzak/SSH: tur ayrıntıları

> Üst aksiyon: [[actions/remote-ssh|remote-ssh]] (kurallar ve doğrulama orada). Bu not o aksiyondan 24.12.2026'da taşınan ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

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

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[remote-ssh]]
- **Kardeş notlar:** [[remote-ssh-ozellikler]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
