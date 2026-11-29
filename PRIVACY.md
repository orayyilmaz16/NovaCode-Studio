# Gizlilik Politikası / Privacy Policy

**Türkçe** · [English](#english)

Son güncelleme: 29.11.2026 · Kapsadığı sürüm: NovaCode Studio v1.10.2 ve sonrası (değişiklik olursa bu belge güncellenir)

---

## Türkçe

### Kısaca
NovaCode Studio, bilgisayarında çalışan açık kaynaklı (MIT) bir kod editörüdür. Kodun, dosyaların, sohbetlerin ve ses kayıtların **bizim sunucumuza gönderilmez**. Uygulamanın kendi kullanıcı hesabı yoktur. Şu anki sürümde analitik adresi tanımlı olmadığı için hiçbir kullanım verisi toplanmaz ya da gönderilmez.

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

### Yapay zekâ özellikleri
AI asistanı, kod tamamlama ve dikte **yalnız bilgisayarında çalışan** servislere bağlanır (yerel Ollama ve yerel konuşma tanıma). Mesajların, bağlam olarak gönderilen kod parçaları ve ses kayıtların bilgisayarından çıkmaz; üçüncü taraf bir yapay zekâ servisine gönderilmez. `.env` ve anahtar dosyaları gibi gizli dosyalar modele gönderilmez. Uygulama yalnız kendi bilgisayarındaki (loopback) adresleri kabul eder. Modelleri sen Ollama üzerinden indirirsin; bu indirme Ollama'nın politikasına tabidir.

### Analitik
Uygulamada anonim ve **rızaya bağlı** bir kullanım sayacı özelliği bulunur, varsayılan olarak **kapalıdır**. Şu anki sürümde toplama adresi tanımlı değildir; rıza versen bile hiçbir ağ isteği yapılmaz ve hiçbir veri toplanmaz. İleride etkinleştirilirse bu belge önce güncellenir ve aydınlatma ile rıza ekranı sunulur. Etkinleştirildiğinde bile içerik, dosya adı, yol, arama metni, hesap adı, hata iletisi ve kimlik toplanmaz; yalnız izinli olayların günlük sayaçları, sürüm, işletim sistemi ve dil gönderilir.

### Çerez ve izleyiciler
Masaüstü uygulaması çerez, reklam ya da üçüncü taraf izleyici kullanmaz.

### Hukuki dayanak (6698 sayılı KVKK)
Yukarıdaki işlemlerin hepsi senin talep ettiğin işlemin yerine getirilmesi için gereklidir (m. 5/2-c) ya da tamamen cihazında gerçekleşir. Analitik etkinleştirilirse yalnız açık rızana dayanır (m. 5/1) ve rızanı istediğin an geri alabilirsin.

### Yurt dışına aktarım
Uygulamanın kendisi veri aktarmaz. GitHub (ABD), Open VSX ve Hugging Face ile temas, senin başlattığın istek üzerinedir ve bu servislerin kendi politikalarına tabidir.

### Haklarınız
KVKK m. 11 kapsamında kişisel verinle ilgili bilgi isteme, düzeltme, silme ve itiraz hakların vardır. Verilerin cihazında olduğu için çoğunu doğrudan uygulama içinden ya da uygulamayı kaldırarak sen yönetirsin. GitHub'daki verin için GitHub hesap ayarlarını kullan.

### Değişiklikler
Politika değişirse bu dosya güncellenir ve üstteki tarih değişir. Değişiklik geçmişi repodaki commit geçmişindedir.

---

## English

Last updated: 29.11.2026 · Applies to NovaCode Studio v1.10.2 and later (this document is updated when behavior changes)

### In short
NovaCode Studio is an open-source (MIT) code editor that runs on your computer. Your code, files, chats and voice recordings are **not sent to our servers**. The app has no user accounts of its own. In the current version no analytics endpoint is configured, so no usage data is collected or sent.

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

### AI features
The AI assistant, code completion and dictation connect **only to services running on your own computer** (local Ollama and local speech recognition). Your messages, the code snippets sent as context and your voice recordings do not leave your computer and are not sent to any third-party AI service. Secret files such as `.env` and key files are not sent to the model. The app accepts only local (loopback) addresses. You download models yourself through Ollama, and that download is governed by Ollama's policy.

### Analytics
The app contains an anonymous, **consent-based** usage counter, **off by default**. In the current version no collection address is configured; even if you consented, no network request would be made and no data would be collected. If it is enabled in the future, this document will be updated first and an information and consent screen will be shown. Even then, content, file names, paths, search text, account names, error messages and identifiers are not collected; only daily counters of allow-listed events, version, operating system and language are sent.

### Cookies and trackers
The desktop app uses no cookies, ads or third-party trackers.

### Legal basis (Turkish Law No. 6698, KVKK)
All processing above is necessary to perform the action you requested (Art. 5/2-c) or happens entirely on your device. If analytics is enabled, it relies solely on your explicit consent (Art. 5/1), which you can withdraw at any time.

### International transfers
The app itself transfers no data. Contact with GitHub (USA), Open VSX and Hugging Face happens only on requests you start and is subject to those services' own policies.

### Your rights
Under KVKK Art. 11 you have the right to request information, correction, deletion and to object. Because your data is on your device, you manage most of it directly in the app or by uninstalling it. For data held by GitHub, use your GitHub account settings.

### Changes
If this policy changes, this file is updated and the date above changes. History is in the repository's commit log.
