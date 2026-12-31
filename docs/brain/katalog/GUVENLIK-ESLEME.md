---
type: katalog
purpose: SECURITY.md korumaları, anılan kod yolları ve onları anan testler
kaynak-ozeti: 251187cd1f0e
---
# Güvenlik koruma eşlemesi

> Üretilir (`npm run katalog`), **elle düzenleme**. Kaynak özeti `251187cd1f0e`; kod değişip belge yenilenmezse `npm run brain:check` hata verir. Girişi: [[MAP]]. İçerikte değer, anahtar ya da e-posta yok.

SECURITY.md "Otomatik korumalar" bölümünde 35 madde var; 5 maddede anılan koda bağlı en az bir test bulundu (test metninde dosya adı ya da IPC kanalı geçer). `—` kod yolu anılmayan ya da testi dosya adıyla anmayan maddedir; bunlar eksik demek değildir, eşleme sezgiseldir.

| # | Koruma (özet) | Kod | Testler |
|---|---|---|---|
| 1 | Dependabot uyarıları ve güvenlik güncellemeleri açık (.github/dependabot.yml). | `.github/dependabot.yml` | — |
| 2 | Güncelleme kurulurken editör kapanırken ayrı bir yardımcı süreç küçük bir ilerleme penceresi açar (e… | `electron/app/update-helper.cjs` | `update-helper.test.cjs` |
| 3 | Secret scanning ve push protection açık; gizli anahtar içeren commit reddedilir. | — | — |
| 4 | CI'da npm audit --audit-level=high ile yüksek şiddetli açıklar build'i durdurur; CodeQL ve gitleaks … | — | — |
| 5 | Her IPC kanalı yalnız ana pencerenin ya da Ajanlar penceresinin (aynı uygulama paketi) ana çerçevesi… | — | — |
| 6 | .http istemcisi istekleri ana süreçte netguard ile gönderir (alan adı çözülüp adrese sabitlenir, yön… | — | — |
| 7 | Notebook çekirdeği (Python) yalnız kullanıcı Çalıştır'a tıklayınca ve güvenilen klasörde çalışır; de… | — | — |
| 8 | Başlangıç şablonları üst klasörü yalnız işletim sistemi diyaloğundan alır, proje adını sıkı desenle … | — | — |
| 9 | İstem şablonunu klasöre yazma (ai:commandWrite) yalnız ana süreçte, güvenilen klasöre ve .nova/comma… | `ai:commandWrite` | `command-file.test.cjs` |
| 10 | Klasördeki komutları yönetme (ai:commandList, ai:commandDelete): liste yalnız düz .md dosyalarını ve… | `ai:commandList`<br>`ai:commandDelete` | `command-manager.test.cjs` |
| 11 | Çalışma alanı ayarı (ai:wsSettingsWrite/Read): .nova/settings.json yalnız güvenilen klasörde yazılır… | `ai:wsSettingsWrite` | `workspace-settings.test.cjs` |
| 12 | Ollama model yöneticisi (ai:ollama*): yalnız yerel (loopback) Ollama; adres ana süreçte sabittir, mo… | — | — |
| 13 | Ajan düzenleme onayında satır satır kabul (ai:approve): yanıt boolean ya da sıra numarası dizisidir;… | `ai:approve` | `agent-delegate.test.cjs`<br>`agent-flow.test.cjs`<br>`injection-scan.test.cjs`<br>`mcp-session-allow.test.cjs` |
| 14 | Çakışma çözücü (git:conflict*): renderer yol/komut göndermez, yalnız (yol, eylem, blok seçimleri, da… | — | — |
| 15 | Ortak çalışma daveti belirteç içermez; yabancı bir davet sunucu ayarını kullanıcı onayı (ana makine … | — | — |
| 16 | Ajanın okuduğu dış içerikte (dosya, komut çıktısı, MCP) modele yönelik talimat kalıbı bulunursa (sez… | — | — |
| 17 | Eklenti ajan araçları: yalnız agent.tool izni verilmiş, onaylı eklentiler ajana araç ekleyebilir; he… | — | — |
| 18 | Yerel MCP sunucusu (isteğe bağlı, varsayılan kapalı, her açılışta kapalı başlar): yalnız 127.0.0.1, … | — | — |
| 19 | Paralel ajan oturumları (isteğe bağlı, varsayılan kapalı): ajan, projenin dışında (userData) ayrı bi… | — | — |
| 20 | Ajan komutları kapsayıcıda (isteğe bağlı, varsayılan kapalı): başlatma tam docker run komutu gösteri… | — | — |
| 21 | Ağ yok kipi (isteğe bağlı, **kısmi**): ajan komutlarının ortamına proxy/çevrimdışı değişkenleri konu… | — | — |
| 22 | Hata ayıklayıcıyla ajan (debug_inspect): her çağrıda kullanıcı onayı (süreç çalıştırır), yalnız tam … | — | — |
| 23 | Çoklu klasör çalışma alanı: ek kökler yalnız ana süreçte seçilen klasörden, açık okuma/yazma onayıyl… | — | — |
| 24 | IDE MCP kaynakları ve stdio köprüsü: resources/* salt okunurdur ve read_file ile aynı yol doğrulamas… | — | — |
| 25 | Ajan kontrol noktaları diske yazılır (yalnız userData/checkpoints, 7 gün, cihazdan çıkmaz); yükleme … | — | — |
| 26 | Ortak düzenlemede imleç sohbeti ve satır yorumu geçicidir (yalnız eşzamanlama sunucusunun belleği, s… | — | — |
| 27 | Eşzamanlama sunucusu oda başına toplam güncelleme baytını sınırlar (NOVA_SYNC_MAX_DOC_BYTES, varsayı… | — | — |
| 28 | Proje hafızası katmanları: genel hafıza (~/.nova/NOVA.md, ≤3000 karakter) sistem istemine, alt klasö… | — | — |
| 29 | Ajan panosu istem/içerik tutmaz (etiket, durum, göreli yollar; varsayılan yalnız bellekte). İsteğe b… | — | — |
| 30 | Dev Container yalnız hazır image, çalışma klasöründeki Dockerfile yolu (build.dockerfile) ve forward… | — | — |
| 31 | SFTP aktarımı (SSH): yerel yol yalnız ana sürecin diyaloğundan ya da yerel onay penceresinden geçmiş… | — | — |
| 32 | SQLite görüntüleyici salt okunur açar (readOnly + yalnız SELECT/WITH/EXPLAIN, ATTACH/VACUUM/PRAGMA y… | — | — |
| 33 | Open VSX eklentileri yalnız tema katkısıdır, kodu çalışmaz. Yerel eklenti çalışma ortamı (Ayarlar → … | — | — |
| 34 | Open VSX eklentileri yalnız tema katkısıdır, kodu çalışmaz. Yerel eklenti çalışma ortamı (Ayarlar → … | — | — |
| 35 | main dalına doğrudan yazılamaz; değişiklikler PR ile girer (ruleset kurulduktan sonra). | — | — |
