---
type: ayrinti
parent: remote-ssh
purpose: Uzak çalışma alanı özellik ayrıntıları: uzak klasörde arama (21.12.2026), uzakta kopyala ve özellikler (23.12.2026)
---
# Uzak çalışma alanı: özellik ayrıntıları

> Üst aksiyon: [[actions/remote-ssh|remote-ssh]] (bağlantı, yetki ve güvenlik kuralları orada). Bu not özellik bazlı ayrıntıdır.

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

- **Üst aksiyon:** [[remote-ssh]]
- **Kardeş notlar:** [[remote-ssh-turlar]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
