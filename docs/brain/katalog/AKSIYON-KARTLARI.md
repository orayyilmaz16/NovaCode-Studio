---
type: katalog
purpose: Her aksiyon için amaç ve izlenen kod, test, ayrıntı sayıları
kaynak-ozeti: 3527e651459f
---
# Aksiyon kimlik kartları

> Üretilir (`npm run katalog`), **elle düzenleme**. Kaynak özeti `3527e651459f`; kod değişip belge yenilenmezse `npm run brain:check` hata verir. Girişi: [[MAP]]. İçerikte değer, anahtar ya da e-posta yok.

47 aksiyon. İzlenen kod yolu (`watches`) ve koruyan test (`enforcedBy`) sayıları; ayrıntı sayısı `parent` ile. Ajan önce bu tabloya bakıp tek notu açar.

| Aksiyon | Amaç | İzlenen kod | Test | Ayrıntı |
|---|---|---|---|---|
| [[actions/agent-board|agent-board]] | Çoklu ajan panosu: eşzamanlı ajan çalıştırmalarının durumu ve dosya çakışması uyarısı | 15 | 14 | 3 |
| [[actions/ai-assistant|ai-assistant]] | Yapay zekâ asistanı: çoklu sağlayıcı, Ask/Agent modları, araçlar, oturumlar, görsel girdi, sesli dikte, özel komutlar | 100 | 63 | 21 |
| [[actions/analytics|analytics]] | Anonim, rızaya bağlı kullanım sayacı: ne sayılır, ne gönderilir, nerede toplanır, KVKK ve geri alma | 3 | 1 | 0 |
| [[actions/audit|audit]] | Sürekli denetim: güvenlik açıkları, performans kayıpları, hatalar, arayüz ve özellik eksikleri | 3 | 12 | 0 |
| [[actions/autopilot|autopilot]] | Sprint, proje ve kalite otomasyonu: zamanlanmış tarama, issue açma ve kapatma, proje durumu, sprint devri, mekanik düzel | 2 | 6 | 0 |
| [[actions/brain-maintenance|brain-maintenance]] | Proje beynini (docs/brain) güncel ve tutarlı tutmak | 3 | 2 | 5 |
| [[actions/ci-cd|ci-cd]] | GitHub Actions, audit, bundle bütçesi ve yayın hattı (sıradaki işler: details/ci-cd-yol-haritasi) | 16 | 15 | 13 |
| [[actions/collab-invite|collab-invite]] | Ortak çalışma daveti: oda kimliği + sunucu adresi tek satırda paylaşılır, belirteç davete girmez | 11 | 4 | 1 |
| [[actions/data-viewers|data-viewers]] | CSV/TSV ızgara, JSON ağaç ve görsel görüntüleyici (salt okunur); metin dosyasında araç çubuğundan geçiş, ikili görselde  | 26 | 10 | 2 |
| [[actions/debugging|debugging]] | Hata ayıklayıcı (Node/JavaScript): kesme noktası, adım adım, değişkenler, çağrı yığını | 8 | 5 | 0 |
| [[actions/devcontainer|devcontainer]] | Dev Container desteği: yapılandırma üretme ve terminali güvenli kapsayıcıda açma (Docker) | 5 | 5 | 0 |
| [[actions/doc-sync|doc-sync]] | Her istem ve değişiklikte proje beyninin otomatik güncel tutulması (hatırlatma, denetim, değişiklik günlüğü) | 5 | 4 | 0 |
| [[actions/editor-tools|editor-tools]] | Editör yardımcıları: yer imleri (Ctrl+Alt+K/L/J), satır sonu (LF/CRLF), sekme bağlam menüsü, girinti menüsü, satır/metin | 42 | 17 | 8 |
| [[actions/explorer|explorer]] | Gezgin (dosya ağacı): görünüm seçenekleri, filtre, sürükle-bırak taşıma, bağlam menüsü, simge stilleri, güvenlik kuralla | 23 | 12 | 2 |
| [[actions/extensions|extensions]] | Eklenti mağazası (Open VSX): arama, yükleme, güncelleme, kaldırma; tema katkısı | 17 | 8 | 9 |
| [[actions/git-github|git-github]] | Git paneli, GitHub hesabı bağlama, PR, eşzamanlama ve canlı takip | 57 | 29 | 8 |
| [[actions/http-client|http-client]] | .http / .rest istemcisi (editörde "İsteği gönder"), Markdown içinde Mermaid diyagramı | 4 | 1 | 0 |
| [[actions/i18n|i18n]] | Arayüze metin eklemek (8 dil zorunlu) | 6 | 3 | 1 |
| [[actions/lsp|lsp]] | Dil sunucuları (LSP): Monaco'nun yerleşik desteği olmayan diller için tamamlama, üzerine gelme, tanıma git, tanılama | 3 | 1 | 0 |
| [[actions/mcp|mcp]] | MCP (Model Context Protocol) istemcisi: yerel/uzak sunuculara bağlanır, araçları AI ajanına verir | 24 | 15 | 3 |
| [[actions/merge-conflicts|merge-conflicts]] | Dal ile main birleşirken sık çıkan çakışmaları dosya başına bilinen kurala göre otomatik çözmek (npm run sync:main) | 1 | 1 | 0 |
| [[actions/monitoring|monitoring]] | Sürekli sağlık, güvenlik ve performans izleme: açık, eğilim ve servis sağlığı otomatik ölçülür, loglanır, tek issue ile  | 6 | 4 | 0 |
| [[actions/motion|motion]] | Geçiş, animasyon, hover, after ve gecikme efektleri; tek hareket dili | 1 | 1 | 1 |
| [[actions/notebook|notebook]] | Jupyter defteri (.ipynb) görünümü ve Jupyter gerektirmeyen yerel Python çekirdeği | 3 | 2 | 0 |
| [[actions/obsidian|obsidian]] | Projeyi Obsidian kasası olarak açmak: kurulum adımları, hazır ayarlar, bağlantı kuralları, denetim ve güvenlik sınırları | 35 | 29 | 7 |
| [[actions/performance|performance]] | Performans ölçümü ve sertleştirme: açılış/kapanış süresi, dosya işleme bütçesi, IPC gönderen koruması, Electron fuses, e | 21 | 11 | 11 |
| [[actions/preview|preview]] | HTML/SVG/Markdown önizleme, yerel sunucu önizleme, Çalıştır (F5) ve çalıştırma ayarları | 14 | 7 | 0 |
| [[actions/qa-agile|qa-agile]] | QA ve çevik süreç: iş akışı, Hazır/Bitti tanımları, test seviyeleri, sprint takvimi, GitHub Project ve etiketler | 3 | 2 | 0 |
| [[actions/qa-automation|qa-automation]] | Otomatik arayüz/çökme kalite sistemi: duman testi ve dil/boyut matrisi (smoke:ui/matrix), yerel çökme günlüğü, bulgu önc | 7 | 5 | 6 |
| [[actions/release|release]] | Değişiklikleri commitle, sürümü belirle, push et, CI'yı izle | 1 | 2 | 0 |
| [[actions/remote-ssh|remote-ssh]] | Uzak çalışma alanı (VS Code Remote-SSH benzeri): SSH ile sunucuya bağlan, uzak klasörü Gezgin'de aç/düzenle/kaydet (SFTP | 15 | 8 | 2 |
| [[actions/search-palette|search-palette]] | Komut paleti (Ctrl+P / >), proje araması, satıra git | 23 | 20 | 6 |
| [[actions/security-kvkk|security-kvkk]] | IPC, dosya sistemi, token ve kişisel veriye dokunan her değişikliğin güvenlik ve KVKK kapısı | 23 | 31 | 8 |
| [[actions/settings|settings]] | Ayarlar sistemi: yeni ayar eklemek, tema/yazı tipi/editör davranışları, kalıcılık ve gizli değerler | 18 | 14 | 2 |
| [[actions/shortcuts|shortcuts]] | Klavye kısayolları hızlı başvurusu (Ctrl+F1), "Başlarken" listesi, ekran okuyucu duyuruları ve yüksek kontrast | 11 | 4 | 0 |
| [[actions/smart-welcome|smart-welcome]] | Karşılama sayfasında cihaz içi alışkanlık modeline dayalı öneri ve bilgi kartları (frecency, Markov, gün saati); KVKK uy | 6 | 3 | 0 |
| [[actions/source-control|source-control]] | Kaynak denetimi: fark sekmesi, dal/etiket seçici, birleştirme, stash, geçmiş; Sorunlar (hata/uyarı) sayacı ve renkleri | 5 | 8 | 0 |
| [[actions/sqlite-viewer|sqlite-viewer]] | SQLite dosyası görüntüleyici (.db/.sqlite/.sqlite3/.db3): tablolar ve salt okunur sorgu | 4 | 4 | 0 |
| [[actions/sync-deploy|sync-deploy]] | Senkron sunucusunu (Yjs) TLS/wss ile kendi sunucuna kurma paketi: Docker + Caddy, alan adsız sslip.io, token, sağlık izl | 4 | 5 | 0 |
| [[actions/templates|templates]] | Başlangıç şablonları: seçilen üst klasörün altında yeni proje klasörü oluşturup açar | 4 | 3 | 0 |
| [[actions/terminal|terminal]] | Entegre terminal: gerçek PTY (xterm.js) ve klasik boru terminali, çoklu oturum, panel davranışı | 29 | 17 | 4 |
| [[actions/testing|testing]] | Değişikliği doğrulamak: tip, derleme, birim ve entegrasyon testleri, uygulamayı çalıştırma | 5 | 7 | 2 |
| [[actions/text-buffer|text-buffer]] | Özel metin tamponu (piece table) ve ajanın edit_lines aracı | 14 | 6 | 0 |
| [[actions/ui-design|ui-design]] | Arayüz, tema, logo ve animasyon değişiklikleri | 83 | 10 | 8 |
| [[actions/updates|updates]] | Uygulama güncelleme sistemi: denetle, indir (yüzde), yeniden başlat ve kur; sürüm notları; yayın hattı | 12 | 6 | 9 |
| [[actions/versioning|versioning]] | SemVer sürümleme otomasyonu: patch/minor/major kararı, sürüm notları, sürüm geçmişi, etiket ve GitHub Release | 3 | 6 | 5 |
| [[actions/wiki|wiki]] | GitHub Wiki içeriği: kaynak docs/wiki/ klasöründe (TR + EN), wiki deposuna yayınlama ve güncel tutma | 3 | 3 | 0 |
