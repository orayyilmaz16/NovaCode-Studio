# Gizlilik Politikası / Privacy Policy

**Türkçe** · [English](#english)

Son güncelleme: 03.12.2026 · Kapsadığı sürüm: NovaCode Studio v1.16.1 ve sonrası (değişiklik olursa bu belge güncellenir)

---

## Türkçe

### Kısaca
NovaCode Studio, bilgisayarında çalışan açık kaynaklı (MIT) bir kod editörüdür. Kodun, dosyaların, sohbetlerin ve ses kayıtların **bizim sunucumuza gönderilmez**. Uygulamanın kendi kullanıcı hesabı yoktur. Şu anki sürümde analitik adresi tanımlı olmadığı için hiçbir kullanım verisi toplanmaz ya da gönderilmez. Tek istisna, senin kendi tanımlayıp başlattığın **MCP sunucularıdır**: bir MCP aracını çağırdığında araca giden girdi o sunucuya gider (ayrıntı aşağıda).

### Kim sorumlu?
Uygulamanın geliştiricisi Oray Yılmaz'dır. Uygulama verini kendi sunucularında toplamadığı için bu veriler bakımından geliştirici, bir veri sorumlusu olarak veri toplamış sayılmaz; aşağıda anlatılan dış servislerle olan bağlantılar kendi gizlilik politikalarına tabidir. Sorular ve talepler için: <https://github.com/orayyilmaz16/NovaCode-Studio/issues> (kişisel veri paylaşma; gerekirse konuyu açıp özel iletişim iste). Güvenlik açığı bildirimi için: [SECURITY.md](SECURITY.md).

### Cihazında saklananlar (dışarı çıkmaz)
| Veri | Ne için | Nerede | Silme |
|---|---|---|---|
| Ayarlar ve tercihler | Kişiselleştirme | Yerel uygulama verisi (`localStorage`) | Ayarlar → sıfırla, ya da uygulamayı kaldır |
| Son açılan klasör yolları | Kolay erişim | Yerel `userData` klasörü | Uygulamadan temizle ya da klasörü sil |
| Yerel geçmiş (dosya sürümleri) | Geri yükleme, karşılaştırma | Yerel `userData` klasörü; sınırı ayarlardan değişir | Ayarlardan kapat/sil |
| GitHub oturum bilgisi (kullanıcı adı, ad, avatar, erişim anahtarı) | GitHub paneli | Cihazda; anahtar işletim sisteminin şifreleme olanağıyla (`safeStorage`) saklanır | Çıkış yapınca silinir |
| Ortak düzenleme anahtarı | Kendi sunucuna bağlanmak | Cihazda, şifreli | Ayarlardan değiştirilebilir |
| SSH profilleri (sunucu adı/adresi/portu, kullanıcı adı, anahtar dosya yolu, sunucu parmak izi) | Uzak çalışma alanı | Yerel `userData` klasörü | Profili sil |
| AI sohbet oturumları | Sohbet geçmişi | Yerel uygulama verisi (`localStorage`) | Sohbeti sil |
| Son açılan dosyalar (yalnız dosya yolu, en çok 30) | Komut paletinde kolay erişim | Yerel uygulama verisi (`localStorage`) | Uygulamayı kaldır ya da tarayıcı verisini temizle; hiçbir yere gönderilmez |
| Ajan geçmişi (**varsayılan kapalı**, yalnız açarsan: ajan başlığı, durum, süre, göreli dosya yolları, adım çizelgesi: yalnız araç adı + süre + sonuç; istem/yanıt/araç girdisi ve çıktısı yok) | Biten ajan çalıştırmalarını görmek | Yerel `userData/agent-history.json` | 30 gün ya da 100 kayıttan sonra otomatik silinir; ayarı kapatmak ya da "Geçmişi sil" hepsini siler; hiçbir yere gönderilmez |
| MCP yapılandırması (sunucu adı, komut, adres, senin yazdığın başlık/ortam değerleri) | MCP sunucularına bağlanmak | Yerel `userData` klasöründeki `mcp.json`; proje sunucuları projenin kendi `.vscode/mcp.json` / `.mcp.json` dosyasında | Ayarlar → MCP'den sil ya da dosyayı sil |
| MCP güven kararları | Proje sunucusunun senin onayın olmadan çalışmaması | Yerel `userData` klasörü (`mcp-trust.json`) | Güveni kaldır ya da dosyayı sil |
| MCP OAuth erişim ve yenileme anahtarları | Uzak MCP sunucusuna girişin sürmesi | Cihazda, `safeStorage` ile şifreli; şifreleme yoksa diske yazılmaz, yalnız bellekte tutulur | "Çıkış yap" ile silinir |
| NovaCode MCP sunucusu anahtarı (yalnız bu özelliği açarsan) | Yerel programların sana bağlanması | Yerel `userData` klasörü (`mcp-host.json`, yalnız senin kullanıcı hesabın okuyabilir) | Ayarlardan yenile (eski anahtar anında geçersiz olur) |
| Çökme günlüğü (hata türü, zaman, sürüm, işletim sistemi, kısaltılmış hata iletisi ve yığın) | Çökme ve beklenmedik hataları anlamak | Yerel `userData` klasöründe `crash-log.json`; yollar dosya adına indirilir, e-posta, URL sorgusu ve uzun belirteç benzeri değerler silinir, kod ve sohbet içeriği yazılmaz; en çok 30 kayıt, 30 gün, 100 KB | Ayarlar → Hakkında → "Günlüğü sil" ya da dosyayı sil. Hiçbir yere otomatik gönderilmez; paylaşmak senin tercihin |
| Akıllı karşılama alışkanlıkları (yalnız özellik adı ve zaman damgası; dosya adı, yol veya içerik yok; en çok 300 olay, 30 gün) | Karşılama sayfasında kullanımına göre öneri ve bilgi kartları göstermek (cihaz içi istatistik, ağa gitmez) | Yerel uygulama verisi (`localStorage`, `nova.habits.v1`) | Karşılamada "Verileri sil" ya da "Kapat" (kapatınca kayıt silinir ve yeniden başlamaz) |

Parolalar ve parola cümleleri **kaydedilmez**, yalnız bağlantı süresince bellekte tutulur.

### Dışarıya veri giden durumlar
Bunların hepsi senin eylemine ya da açık bir ayara bağlıdır. Uygulama kendiliğinden kodunu ya da içeriğini bir yere göndermez.

| Servis | Ne zaman | Ne gider | Not |
|---|---|---|---|
| **GitHub** (ABD) | GitHub'a giriş, depo/PR işlemleri; güncelleme ve sürüm notu denetimi | Giriş ve işlem verisi; güncelleme denetiminde IP adresi, uygulama sürümü, platform | Giriş ve depo işlemleri senin isteğinle olur. Güncelleme denetimi varsayılan olarak açılıştan sonra ve 6 saatte bir sessizce yapılır; ayarlardan kapatılabilir. GitHub'ın kendi politikası geçerlidir. |
| **Open VSX / Eclipse Vakfı** | Eklenti arama ve indirme | Arama sözcüğü, IP adresi | Kullanıcı verisi gönderilmez. |
| **Hugging Face** | Yerleşik ses modeli indirilirken | Yalnız dosya isteği (IP adresi) | Tek seferlik indirme. |
| **Ortak düzenleme sunucusu** | Yalnız sen ayarlayıp açarsan | Düzenlenen dosyanın içeriği | Bağlandığın sunucu **sana ait ya da seçtiğin** sunucudur (`wss://`). Sunucunun saklama ve güvenliğinden onu işleten sorumludur. |
| **Uzak sunucu (SSH/SFTP)** | "Uzak sunucuya bağlan" dediğinde | Kimlik bilgisi, dosya içeriği, terminal akışı | Yalnız girdiğin adres ve port; şifreli bağlantı; ilk bağlantıda parmak izi onayı. |
| **Senin tanımladığın MCP sunucuları** (yerel program ya da uzak adres) | Sunucuyu sen yapılandırıp başlattığında; yapay zekâ ajanı bir MCP aracını çağırdığında; kaynak/istem okuduğunda | Araç girdisi (ajanın ürettiği bağımsız değişkenler; sohbetindeki ya da dosyalarındaki içerikten türeyebilir), kaynak adresi, uzak sunucuda girişte OAuth kimlik doğrulama verisi. Sunucunun yanıtı yerel modele bağlam olarak girer. | Salt-okunur olmayan her araç çağrısı senin onayına bağlıdır. Sunucu senin seçtiğin bir program ya da adrestir; saklama ve güvenlikten onu işleten sorumludur. Uzak sunucu yurt dışında olabilir. Uygulama bu veriyi kendiliğinden analitiğe ya da başka servise göndermez. |

### Yapay zekâ özellikleri
AI asistanı, kod tamamlama, AI arama (yalnız arama metni gider) ve dikte **yalnız bilgisayarında çalışan** servislere bağlanır (yerel Ollama ve yerel konuşma tanıma). Mesajların, bağlam olarak gönderilen kod parçaları ve ses kayıtların bilgisayarından çıkmaz; üçüncü taraf bir yapay zekâ servisine gönderilmez. `.env` ve anahtar dosyaları gibi gizli dosyalar modele gönderilmez. Uygulama yalnız kendi bilgisayarındaki (loopback) adresleri kabul eder. Modelleri sen Ollama üzerinden indirirsin; bu indirme Ollama'nın politikasına tabidir.

**MCP ile ilişkisi:** Modelin kendisi yine yalnız bilgisayarındaki Ollama'dır. Ancak ajan bir MCP aracı çağırırsa, o aracın girdisi sen yapılandırdığın MCP sunucusuna iletilir; bu sunucu uzaktaysa bilgisayarından çıkar. Bu yüzden güvenmediğin bir sunucuyu etkinleştirme. Sunucuların istemciden yerel modelden yanıt isteyebilmesi (sampling) ve sana form göstermesi (elicitation) **varsayılan kapalıdır**, sunucu başına ayrıca açılır. Sampling'de her istek ayrı onayına sunulur ve yanıt yalnız yerel modelden gelir. Formlarda parola, anahtar ve token alanları reddedilir.

### NovaCode'u MCP sunucusu olarak açmak (isteğe bağlı)
Bu özellik **kapalı gelir**. Açarsan NovaCode yalnız `127.0.0.1` adresinde (bu bilgisayarın içinde) dinler; ağdan erişilemez. Bağlanan program, ayarlardaki anahtarı bilmelidir. Varsayılan olarak yalnız okuma araçları sunulur (klasör gezme, dosya okuma, metin arama): okunan dosya içerikleri **bu bilgisayarda anahtarı bilen programa** gider. Dosya yazma araçları ayrı bir anahtarla açılır ve her çağrı senin onayına bağlıdır; komut çalıştırma aracı yoktur. `.env` ve anahtar dosyaları gibi gizli dosyalar sunulmaz. Reddedilen denemeler ve çağrılar (araç adı ve yol; içerik değil) ayarlarda etkinlik listesinde görünür.

### Analitik
Uygulamada anonim ve **rızaya bağlı** bir kullanım sayacı özelliği bulunur, varsayılan olarak **kapalıdır**. Şu anki sürümde toplama adresi tanımlı değildir; rıza versen bile hiçbir ağ isteği yapılmaz ve hiçbir veri toplanmaz. İleride etkinleştirilirse bu belge önce güncellenir ve aydınlatma ile rıza ekranı sunulur. Etkinleştirildiğinde bile içerik, dosya adı, yol, arama metni, hesap adı, hata iletisi ve kimlik toplanmaz; yalnız izinli olayların günlük sayaçları, sürüm, işletim sistemi ve dil gönderilir.

### Çerez ve izleyiciler
Masaüstü uygulaması çerez, reklam ya da üçüncü taraf izleyici kullanmaz.

### Hukuki dayanak (6698 sayılı KVKK)
Yukarıdaki işlemlerin hepsi senin talep ettiğin işlemin yerine getirilmesi için gereklidir (m. 5/2-c) ya da tamamen cihazında gerçekleşir. Analitik etkinleştirilirse yalnız açık rızana dayanır (m. 5/1) ve rızanı istediğin an geri alabilirsin. MCP sunucularına giden veri, senin sunucuyu kendi isteğinle yapılandırıp aracı çalıştırman nedeniyle, talep ettiğin işlemin yerine getirilmesi için gereklidir (m. 5/2-c). Sunucuyu işleten kişi ya da kurum, aldığı veri bakımından kendi başına veri sorumlusudur; o kişi ya da kurumun gizlilik politikası geçerlidir. Akıllı karşılamadaki alışkanlık sayacı tamamen cihazında işlenir ve kimseye ulaşmaz; dayanağı, uygulamanın sana kullanımına göre öneri sunmaya yönelik meşru menfaatidir (m. 5/2-f). Bu menfaat temel hak ve özgürlüklerine zarar vermez: yalnız özellik adı ve zaman tutulur (dosya adı, yol, içerik yok), en çok 300 olay ve 30 gün saklanır, karşılamada istediğin an silebilir ya da kapatabilirsin.

### Yurt dışına aktarım
Uygulamanın kendisi veri aktarmaz. GitHub (ABD), Open VSX ve Hugging Face ile temas, senin başlattığın istek üzerinedir ve bu servislerin kendi politikalarına tabidir. Senin tanımladığın bir **uzak MCP sunucusu** yurt dışında bulunuyorsa, o sunucuya giden araç girdisi yurt dışına aktarılmış olur; bu, senin sunucuyu seçip aracı çalıştırman üzerine gerçekleşir (6698 sayılı Kanun m. 9). Aktarımın sonuçlarından önce sunucunun işleticisini ve politikasını değerlendirmen önerilir.

### Haklarınız
KVKK m. 11 kapsamında kişisel verinle ilgili bilgi isteme, düzeltme, silme ve itiraz hakların vardır. Verilerin cihazında olduğu için çoğunu doğrudan uygulama içinden ya da uygulamayı kaldırarak sen yönetirsin. GitHub'daki verin için GitHub hesap ayarlarını kullan.

### Değişiklikler
Politika değişirse bu dosya güncellenir ve üstteki tarih değişir. Değişiklik geçmişi repodaki commit geçmişindedir.

---

## English

Last updated: 03.12.2026 · Applies to NovaCode Studio v1.16.1 and later (this document is updated when behavior changes)

### In short
NovaCode Studio is an open-source (MIT) code editor that runs on your computer. Your code, files, chats and voice recordings are **not sent to our servers**. The app has no user accounts of its own. In the current version no analytics endpoint is configured, so no usage data is collected or sent. The only exception is the **MCP servers** you define and start yourself: when you call an MCP tool, the tool's input goes to that server (details below).

### Who is responsible?
The app is developed by Oray Yılmaz. Since the app does not collect your data on any server of its own, the developer does not collect it as a data controller; connections to the third-party services described below are governed by their own privacy policies. For questions and requests, use <https://github.com/orayyilmaz16/NovaCode-Studio/issues> (do not post personal data; ask for private contact if needed). For security reports see [SECURITY.md](SECURITY.md).

### Stored on your device (never leaves it)
| Data | Purpose | Location | How to delete |
|---|---|---|---|
| Settings and preferences | Personalization | Local app storage (`localStorage`) | Reset in Settings, or uninstall |
| Recently opened folder paths | Quick access | Local `userData` folder | Clear in the app, or delete the folder |
| Local history (file versions) | Restore and compare | Local `userData` folder; limit is configurable | Turn off or delete in Settings |
| GitHub session (username, name, avatar, access token) | GitHub panel | On device; the token is stored with the OS encryption facility (`safeStorage`) | Removed on sign-out |
| Collaboration token | Connecting to your own server | On device, encrypted | Replaceable in Settings |
| SSH profiles (host, port, username, key file path, host fingerprint) | Remote workspace | Local `userData` folder | Delete the profile |
| AI chat sessions | Chat history | Local app storage (`localStorage`) | Delete the chat |
| Recently opened files (file path only, at most 30) | Quick access in the command palette | Local app storage (`localStorage`) | Uninstall or clear browser data; never sent anywhere |
| Agent history (**off by default**, only if you enable it: agent title, status, duration, relative file paths, step timeline: tool name + duration + result only; no prompts, replies or tool input/output) | Reviewing finished agent runs | Local `userData/agent-history.json` | Deleted automatically after 30 days or 100 records; turning the setting off or "Delete history" removes everything; never sent anywhere |
| MCP configuration (server name, command, address, header/environment values you wrote) | Connecting to MCP servers | `mcp.json` in the local `userData` folder; project servers live in the project's own `.vscode/mcp.json` / `.mcp.json` | Delete in Settings → MCP, or delete the file |
| MCP trust decisions | Keeping project servers from running without your approval | Local `userData` folder (`mcp-trust.json`) | Revoke trust or delete the file |
| MCP OAuth access and refresh tokens | Keeping you signed in to a remote MCP server | On device, encrypted with `safeStorage`; if encryption is unavailable they are never written to disk and stay in memory only | Removed on "Sign out" |
| NovaCode MCP server key (only if you turn this feature on) | Letting local programs connect to you | Local `userData` folder (`mcp-host.json`, readable only by your own user account) | Regenerate in Settings (the old key stops working immediately) |
| Crash log (error type, time, version, operating system, shortened error message and stack) | Understanding crashes and unexpected errors | `crash-log.json` in the local `userData` folder; paths are reduced to file names, emails, URL queries and long token-like values are removed, no code or chat content is written; at most 30 entries, 30 days, 100 KB | Settings → About → "Delete log", or delete the file. Never sent anywhere automatically; sharing is your choice |
| Smart welcome habits (only the feature name and a timestamp; no file names, paths or content; at most 300 events, 30 days) | Showing suggestions and insight cards on the welcome page based on your usage (on-device statistics, never sent over the network) | Local app storage (`localStorage`, `nova.habits.v1`) | "Delete data" or "Turn off" on the welcome page (turning it off deletes the records and they do not restart) |

Passwords and passphrases are **never saved**; they are kept in memory only for the duration of the connection.

### When data leaves your device
Every case below depends on your action or an explicit setting. The app never sends your code or content anywhere on its own.

| Service | When | What is sent | Note |
|---|---|---|---|
| **GitHub** (USA) | Signing in, repo/PR actions; update and release-notes checks | Sign-in and action data; for update checks: IP address, app version, platform | Sign-in and repo actions happen at your request. Update checks run silently after startup and every 6 hours by default; you can turn them off. GitHub's own policy applies. |
| **Open VSX / Eclipse Foundation** | Extension search and download | Search term, IP address | No user data is sent. |
| **Hugging Face** | When the built-in speech model is downloaded | A file request only (IP address) | One-time download. |
| **Collaboration server** | Only if you configure and enable it | Contents of the file being edited | The server is **yours or one you choose** (`wss://`). Whoever operates it is responsible for its retention and security. |
| **Remote server (SSH/SFTP)** | When you choose "Connect to remote server" | Credentials, file contents, terminal stream | Only the address and port you enter; encrypted connection; fingerprint confirmation on first connect. |
| **MCP servers you define** (local program or remote address) | When you configure and start the server; when the AI agent calls an MCP tool; when it reads a resource or prompt | Tool input (arguments the agent produces; may be derived from content in your chat or files), resource address, OAuth sign-in data for remote servers. The server's reply enters the local model as context. | Every tool call that is not read-only requires your approval. The server is a program or address you chose; whoever operates it is responsible for retention and security. A remote server may be located abroad. The app does not forward this data to analytics or any other service on its own. |

### AI features
The AI assistant, code completion, AI search (only the query text is sent) and dictation connect **only to services running on your own computer** (local Ollama and local speech recognition). Your messages, the code snippets sent as context and your voice recordings do not leave your computer and are not sent to any third-party AI service. Secret files such as `.env` and key files are not sent to the model. The app accepts only local (loopback) addresses. You download models yourself through Ollama, and that download is governed by Ollama's policy.

**Relation to MCP:** The model itself is still only Ollama on your computer. However, if the agent calls an MCP tool, that tool's input is passed to the MCP server you configured; if the server is remote, it leaves your computer. So do not enable a server you do not trust. Letting servers ask the client for a reply from the local model (sampling) and show you forms (elicitation) is **off by default** and enabled per server. For sampling, every request is put to you for approval and the reply comes only from the local model. Forms reject password, key and token fields.

### Opening NovaCode as an MCP server (optional)
This feature is **off by default**. If you turn it on, NovaCode listens only on `127.0.0.1` (inside this computer); it is not reachable from the network. A connecting program must know the key shown in Settings. By default only read tools are offered (browsing folders, reading files, searching text): file contents that are read go **to the program on this computer that knows the key**. File-writing tools are enabled with a separate switch and every call requires your approval; there is no command-execution tool. Secret files such as `.env` and key files are not offered. Rejected attempts and calls (tool name and path, not content) appear in the activity list in Settings.

### Analytics
The app contains an anonymous, **consent-based** usage counter, **off by default**. In the current version no collection address is configured; even if you consented, no network request would be made and no data would be collected. If it is enabled in the future, this document will be updated first and an information and consent screen will be shown. Even then, content, file names, paths, search text, account names, error messages and identifiers are not collected; only daily counters of allow-listed events, version, operating system and language are sent.

### Cookies and trackers
The desktop app uses no cookies, ads or third-party trackers.

### Legal basis (Turkish Law No. 6698, KVKK)
All processing above is necessary to perform the action you requested (Art. 5/2-c) or happens entirely on your device. If analytics is enabled, it relies solely on your explicit consent (Art. 5/1), which you can withdraw at any time. Data sent to MCP servers is necessary to perform the action you requested, because you configured the server and ran the tool yourself (Art. 5/2-c). Whoever operates the server is a data controller in its own right for the data it receives; that party's own privacy policy applies. The habit counter behind the smart welcome is processed entirely on your device and reaches no one; its basis is the app's legitimate interest in offering you suggestions based on your usage (Art. 5/2-f). That interest does not harm your fundamental rights and freedoms: only the feature name and time are kept (no file names, paths or content), at most 300 events for 30 days, and you can delete or turn it off on the welcome page at any time.

### International transfers
The app itself transfers no data. Contact with GitHub (USA), Open VSX and Hugging Face happens only on requests you start and is subject to those services' own policies. If a **remote MCP server** you defined is located abroad, the tool input sent to it is transferred abroad; this happens because you chose the server and ran the tool (Law No. 6698, Art. 9). We recommend evaluating the server's operator and policy before using it.

### Your rights
Under KVKK Art. 11 you have the right to request information, correction, deletion and to object. Because your data is on your device, you manage most of it directly in the app or by uninstalling it. For data held by GitHub, use your GitHub account settings.

### Changes
If this policy changes, this file is updated and the date above changes. History is in the repository's commit log.
