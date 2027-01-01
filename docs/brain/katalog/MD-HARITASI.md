---
type: katalog
purpose: Her md dosyası için ad, yol ve amaç
---
# Md haritası (tam tablo)

> Üretilir (`npm run brain`), **elle düzenleme**. Özet: [[STATE]]. Giriş: [[MAP]].

| Ad | Yol | Amaç |
|---|---|---|
| `AGENT` | `AGENT.md` | AGENT.md — NovaCode Studio ajan sözleşmesi |
| `CHANGELOG` | `CHANGELOG.md` | Changelog |
| `CLAUDE` | `CLAUDE.md` | NovaCode Studio |
| `CODE_OF_CONDUCT` | `CODE_OF_CONDUCT.md` | Davranış kuralları / Code of Conduct |
| `CONTRIBUTING` | `CONTRIBUTING.md` | Katkı rehberi / Contributing |
| `agent-board` | `docs/brain/actions/agent-board.md` | Çoklu ajan panosu: eşzamanlı ajan çalıştırmalarının durumu ve dosya çakışması uyarısı |
| `ai-assistant` | `docs/brain/actions/ai-assistant.md` | Yapay zekâ asistanı: çoklu sağlayıcı, Ask/Agent modları, araçlar, oturumlar, görsel girdi, sesli dikte, özel komutlar |
| `analytics` | `docs/brain/actions/analytics.md` | Anonim, rızaya bağlı kullanım sayacı: ne sayılır, ne gönderilir, nerede toplanır, KVKK ve geri alma |
| `audit` | `docs/brain/actions/audit.md` | Sürekli denetim: güvenlik açıkları, performans kayıpları, hatalar, arayüz ve özellik eksikleri |
| `autopilot` | `docs/brain/actions/autopilot.md` | Sprint, proje ve kalite otomasyonu: zamanlanmış tarama, issue açma ve kapatma, proje durumu, sprint devri, mekanik düzeltme PR'ı; hepsi CI ile birlikte izlenir |
| `brain-maintenance` | `docs/brain/actions/brain-maintenance.md` | Proje beynini (docs/brain) güncel ve tutarlı tutmak |
| `ci-cd` | `docs/brain/actions/ci-cd.md` | GitHub Actions, audit, bundle bütçesi ve yayın hattı (sıradaki işler: details/ci-cd-yol-haritasi) |
| `collab-invite` | `docs/brain/actions/collab-invite.md` | Ortak çalışma daveti: oda kimliği + sunucu adresi tek satırda paylaşılır, belirteç davete girmez |
| `data-viewers` | `docs/brain/actions/data-viewers.md` | CSV/TSV ızgara, JSON ağaç ve görsel görüntüleyici (salt okunur); metin dosyasında araç çubuğundan geçiş, ikili görselde doğrudan açılış |
| `debugging` | `docs/brain/actions/debugging.md` | Hata ayıklayıcı (Node/JavaScript): kesme noktası, adım adım, değişkenler, çağrı yığını |
| `devcontainer` | `docs/brain/actions/devcontainer.md` | Dev Container desteği: yapılandırma üretme ve terminali güvenli kapsayıcıda açma (Docker) |
| `doc-sync` | `docs/brain/actions/doc-sync.md` | Her istem ve değişiklikte proje beyninin otomatik güncel tutulması (hatırlatma, denetim, değişiklik günlüğü) |
| `editor-tools` | `docs/brain/actions/editor-tools.md` | Editör yardımcıları: yer imleri (Ctrl+Alt+K/L/J), satır sonu (LF/CRLF), sekme bağlam menüsü, girinti menüsü, satır/metin dönüştürme komutları |
| `explorer` | `docs/brain/actions/explorer.md` | Gezgin (dosya ağacı): görünüm seçenekleri, filtre, sürükle-bırak taşıma, bağlam menüsü, simge stilleri, güvenlik kuralları |
| `extensions` | `docs/brain/actions/extensions.md` | Eklenti mağazası (Open VSX): arama, yükleme, güncelleme, kaldırma; tema katkısı |
| `git-github` | `docs/brain/actions/git-github.md` | Git paneli, GitHub hesabı bağlama, PR, eşzamanlama ve canlı takip |
| `http-client` | `docs/brain/actions/http-client.md` | .http / .rest istemcisi (editörde "İsteği gönder"), Markdown içinde Mermaid diyagramı |
| `i18n` | `docs/brain/actions/i18n.md` | Arayüze metin eklemek (8 dil zorunlu) |
| `lsp` | `docs/brain/actions/lsp.md` | Dil sunucuları (LSP): Monaco'nun yerleşik desteği olmayan diller için tamamlama, üzerine gelme, tanıma git, tanılama |
| `mcp` | `docs/brain/actions/mcp.md` | MCP (Model Context Protocol) istemcisi: yerel/uzak sunuculara bağlanır, araçları AI ajanına verir |
| `merge-conflicts` | `docs/brain/actions/merge-conflicts.md` | Dal ile main birleşirken sık çıkan çakışmaları dosya başına bilinen kurala göre otomatik çözmek (npm run sync:main) |
| `monitoring` | `docs/brain/actions/monitoring.md` | Sürekli sağlık, güvenlik ve performans izleme: açık, eğilim ve servis sağlığı otomatik ölçülür, loglanır, tek issue ile bildirilir |
| `motion` | `docs/brain/actions/motion.md` | Geçiş, animasyon, hover, after ve gecikme efektleri; tek hareket dili |
| `notebook` | `docs/brain/actions/notebook.md` | Jupyter defteri (.ipynb) görünümü ve Jupyter gerektirmeyen yerel Python çekirdeği |
| `obsidian` | `docs/brain/actions/obsidian.md` | Projeyi Obsidian kasası olarak açmak: kurulum adımları, hazır ayarlar, bağlantı kuralları, denetim ve güvenlik sınırları |
| `performance` | `docs/brain/actions/performance.md` | Performans ölçümü ve sertleştirme: açılış/kapanış süresi, dosya işleme bütçesi, IPC gönderen koruması, Electron fuses, ek zaafiyet taraması |
| `preview` | `docs/brain/actions/preview.md` | HTML/SVG/Markdown önizleme, yerel sunucu önizleme, Çalıştır (F5) ve çalıştırma ayarları |
| `qa-agile` | `docs/brain/actions/qa-agile.md` | QA ve çevik süreç: iş akışı, Hazır/Bitti tanımları, test seviyeleri, sprint takvimi, GitHub Project ve etiketler |
| `qa-automation` | `docs/brain/actions/qa-automation.md` | Otomatik arayüz/çökme kalite sistemi: duman testi ve dil/boyut matrisi (smoke:ui/matrix), yerel çökme günlüğü, bulgu önceliklendirme skoru (triage), günlük QA kapısı ve sınırlar |
| `release` | `docs/brain/actions/release.md` | Değişiklikleri commitle, sürümü belirle, push et, CI'yı izle |
| `remote-ssh` | `docs/brain/actions/remote-ssh.md` | Uzak çalışma alanı (VS Code Remote-SSH benzeri): SSH ile sunucuya bağlan, uzak klasörü Gezgin'de aç/düzenle/kaydet (SFTP), uzak terminal |
| `search-palette` | `docs/brain/actions/search-palette.md` | Komut paleti (Ctrl+P / >), proje araması, satıra git |
| `security-kvkk` | `docs/brain/actions/security-kvkk.md` | IPC, dosya sistemi, token ve kişisel veriye dokunan her değişikliğin güvenlik ve KVKK kapısı |
| `settings` | `docs/brain/actions/settings.md` | Ayarlar sistemi: yeni ayar eklemek, tema/yazı tipi/editör davranışları, kalıcılık ve gizli değerler |
| `shortcuts` | `docs/brain/actions/shortcuts.md` | Klavye kısayolları hızlı başvurusu (Ctrl+F1), "Başlarken" listesi, ekran okuyucu duyuruları ve yüksek kontrast |
| `smart-welcome` | `docs/brain/actions/smart-welcome.md` | Karşılama sayfasında cihaz içi alışkanlık modeline dayalı öneri ve bilgi kartları (frecency, Markov, gün saati); KVKK uyumlu, kapatılabilir |
| `source-control` | `docs/brain/actions/source-control.md` | Kaynak denetimi: fark sekmesi, dal/etiket seçici, birleştirme, stash, geçmiş; Sorunlar (hata/uyarı) sayacı ve renkleri |
| `sqlite-viewer` | `docs/brain/actions/sqlite-viewer.md` | SQLite dosyası görüntüleyici (.db/.sqlite/.sqlite3/.db3): tablolar ve salt okunur sorgu |
| `sync-deploy` | `docs/brain/actions/sync-deploy.md` | Senkron sunucusunu (Yjs) TLS/wss ile kendi sunucuna kurma paketi: Docker + Caddy, alan adsız sslip.io, token, sağlık izleme |
| `templates` | `docs/brain/actions/templates.md` | Başlangıç şablonları: seçilen üst klasörün altında yeni proje klasörü oluşturup açar |
| `terminal` | `docs/brain/actions/terminal.md` | Entegre terminal: gerçek PTY (xterm.js) ve klasik boru terminali, çoklu oturum, panel davranışı |
| `testing` | `docs/brain/actions/testing.md` | Değişikliği doğrulamak: tip, derleme, birim ve entegrasyon testleri, uygulamayı çalıştırma |
| `text-buffer` | `docs/brain/actions/text-buffer.md` | Özel metin tamponu (piece table) ve ajanın edit_lines aracı |
| `ui-design` | `docs/brain/actions/ui-design.md` | Arayüz, tema, logo ve animasyon değişiklikleri |
| `updates` | `docs/brain/actions/updates.md` | Uygulama güncelleme sistemi: denetle, indir (yüzde), yeniden başlat ve kur; sürüm notları; yayın hattı |
| `versioning` | `docs/brain/actions/versioning.md` | SemVer sürümleme otomasyonu: patch/minor/major kararı, sürüm notları, sürüm geçmişi, etiket ve GitHub Release |
| `wiki` | `docs/brain/actions/wiki.md` | GitHub Wiki içeriği: kaynak docs/wiki/ klasöründe (TR + EN), wiki deposuna yayınlama ve güncel tutma |
| `AUDIT` | `docs/brain/AUDIT.md` | Denetim raporu (otomatik) |
| `BACKLOG` | `docs/brain/BACKLOG.md` | Denetim yapılacaklar listesi (doğrulanmış bulgular) |
| `BRAIN` | `docs/brain/BRAIN.md` | NovaCode Studio — Proje Beyni |
| `DECISIONS` | `docs/brain/DECISIONS.md` | Karar günlüğü |
| `karar-2026-11` | `docs/brain/decisions/karar-2026-11.md` | Karar arşivi: Kasım 2026 |
| `karar-2026-12` | `docs/brain/decisions/karar-2026-12.md` | Karar arşivi: Aralık 2026 |
| `agent-board-alt-gorev-devri-g27` | `docs/brain/details/agent-board-alt-gorev-devri-g27.md` | Alt görev devri (G27) (ana nottan taşındı, 30.12.2026) |
| `ai-agent-modu` | `docs/brain/details/ai-agent-modu.md` | Ajan modu: klasör kilidi, otonomi, derleme döngüsü ayrıntıları |
| `ai-agent-ozellestirme` | `docs/brain/details/ai-agent-ozellestirme.md` | Özelleştirmeler penceresi, konum sekmesi, ortam menüsü ve sadeleştirme ayrıntıları |
| `ai-agent-window` | `docs/brain/details/ai-agent-window.md` | Ayrı Ajanlar penceresi (Agent Window): düzen, sağ panel sekmeleri, konum, ortam menüsü, özelleştirmeler ve canlı eklenti bağlantıları |
| `ai-ajan-akis` | `docs/brain/details/ai-ajan-akis.md` | Ajan akışı (7. iş yükü, 2. dilim): araç sonucu önbelleği, tek adım kipi, doğrulama kapısı, oturum izinleri |
| `ai-ajan-guvenligi` | `docs/brain/details/ai-ajan-guvenligi.md` | Ajan güvenlik katmanı (7. iş yükü, 1. dilim): komut risk etiketi, kısıtlama profilleri / danış kipi, gizli bilgi bekçisi, tekrar eden hata sınırı, eylem günlüğü |
| `ai-assistant-mimari` | `docs/brain/details/ai-assistant-mimari.md` | Mimari (ana nottan taşındı, 30.12.2026) |
| `ai-ayar-onizleme-uc` | `docs/brain/details/ai-ayar-onizleme-uc.md` | AI/ayar/önizleme üçüncü tur: oturumlar arası arama, komut yöneticisi, çalışma alanı ayarı, Ollama yöneticisi, satır satır kabul, tema yuvaları, onay penceresi, dipnot ve tablo sıralama |
| `ai-bagimlilik-taramasi` | `docs/brain/details/ai-bagimlilik-taramasi.md` | Bağımlılık güvenlik taraması yorumu (G52): onaylı npm audit, yerel model planı, ajana tıklayınca devir, KVKK etkisi |
| `ai-baglam-anmalari` | `docs/brain/details/ai-baglam-anmalari.md` | Sohbette @ ile bağlam anmaları (7. iş yükü G20): @diff, @errors, @selection, @klasör/ |
| `ai-baglam-kisaltma` | `docs/brain/details/ai-baglam-kisaltma.md` | İsteğe bağlı otomatik bağlam kısaltma (aiCtxBudget) ayrıntıları |
| `ai-chat` | `docs/brain/details/ai-chat.md` | Sohbet listesi, adlandırma, kategoriler, kişiselleştirme, akıllı başlık, geçmiş, takılma bekçisi ve AI arama ayrıntıları |
| `ai-completion` | `docs/brain/details/ai-completion.md` | AI satır içi kod tamamlamanın (hayalet metin) davranışı, ayarları ve ayrıntıları |
| `ai-dikte-komutlar-baglam` | `docs/brain/details/ai-dikte-komutlar-baglam.md` | Yapay zekâ yan özellikleri: dikte, özel komutlar, sohbet bağlamı şeffaflığı ve gizli dosya koruması |
| `ai-karar-tek-saglayici` | `docs/brain/details/ai-karar-tek-saglayici.md` | AI asistanı: tek sağlayıcı, tek model kararının gerekçesi ve sonuçları |
| `ai-kontrol-noktalari` | `docs/brain/details/ai-kontrol-noktalari.md` | Ajan kontrol noktaları (G2): yazmadan önce eski içerik, "bu adımdan öncesine dön", kullanıcı değişikliği koruması, sınırlar |
| `ai-panel-duzeni-edit-lines` | `docs/brain/details/ai-panel-duzeni-edit-lines.md` | edit_lines aracı ve yapay zekâ paneli düzeni ayrıntıları (ai-assistant notundan taşındı) |
| `ai-sablonlar-ve-plan` | `docs/brain/details/ai-sablonlar-ve-plan.md` | Şablonlar, sohbette arama, komut yöneticisi, proje hafızası ve plan onayı ayrıntıları (ai-assistant'tan taşındı) |
| `ai-saglayici-ve-secici` | `docs/brain/details/ai-saglayici-ve-secici.md` | AI sağlayıcıları ve modeller, Ollama kurulumu, / ve @ seçici, commit mesajı üretimi ve denetim düzeltmeleri ayrıntıları |
| `ai-satir-ici-duzenleme` | `docs/brain/details/ai-satir-ici-duzenleme.md` | Editörde seçili kodu doğal dille değiştirme, fark önizleme, kabul/ret (7. iş yükü G31) |
| `ai-sohbet-arama-sablon` | `docs/brain/details/ai-sohbet-arama-sablon.md` | Sohbette arama (Ctrl+F), parametreli şablon, iletiden şablon ve şablonu .nova/commands'a yazma ayrıntıları |
| `ai-sohbet-ozellikleri` | `docs/brain/details/ai-sohbet-ozellikleri.md` | Sohbet özellikleri ayrıntıları: dışa/içe aktarma, düşünme izi, sesli okuma, yer imleri, dallar, özet, bağlam seçici, proje hafızası (ai-ajan-akis notundan taşındı) |
| `ajan-eval-kosucusu` | `docs/brain/details/ajan-eval-kosucusu.md` | Ajan değerlendirme (eval) koşucusu: .nova/evals tanımları, doğrulama kontrolleri, güvenlik sınırları (G76) |
| `anlamsal-kod-dizini` | `docs/brain/details/anlamsal-kod-dizini.md` | Yerel anlamsal kod dizini (G18): Ollama gömme, .nova-cache, @code anması, artımlı güncelleme, KVKK ve sınırlar |
| `arama-tarifleri` | `docs/brain/details/arama-tarifleri.md` | Toplu yeniden düzenleme tarifleri (G35): .nova/recipes, yerleşik tarifler, arama paneli önizleme akışı, ajana devir, güvenlik |
| `ci-cd-electron-chromium-ve-node-js-hep-guncel-` | `docs/brain/details/ci-cd-electron-chromium-ve-node-js-hep-guncel-.md` | Electron, Chromium ve Node.js hep güncel (25.11.2026) (ana nottan taşındı, 30.12.2026) |
| `ci-cd-gecmis` | `docs/brain/details/ci-cd-gecmis.md` | CI/CD aksiyonunun tarihli geçmişi: denetim düzeltmeleri, PR #66 incelemesi, masaüstü derleme güvenilirliği |
| `ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a` | `docs/brain/details/ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a.md` | Güvenlik kapıları PR'da, hata bildirimi, açılış ölçümü (16.12.2026) (ana nottan taşındı, 30.12.2026) |
| `ci-cd-kurucu-adimlari` | `docs/brain/details/ci-cd-kurucu-adimlari.md` | CI/CD yol haritasında yalnız kurucunun hesabıyla yapılabilen işler: tam adımlar, neden, etkisi (30.12.2026) |
| `ci-cd-otomasyon-2026-11` | `docs/brain/details/ci-cd-otomasyon-2026-11.md` | Otomasyon (2026-11) (ana nottan taşındı, 30.12.2026) |
| `ci-cd-otonom-akis-ozeti-25-11-2026` | `docs/brain/details/ci-cd-otonom-akis-ozeti-25-11-2026.md` | Otonom akış özeti (25.11.2026) (ana nottan taşındı, 30.12.2026) |
| `ci-cd-pr-ozeti-16-12-2026-anahtarsiz` | `docs/brain/details/ci-cd-pr-ozeti-16-12-2026-anahtarsiz.md` | PR özeti (16.12.2026, anahtarsız) (ana nottan taşındı, 30.12.2026) |
| `ci-cd-surum-hizlandirma-04-12-2026` | `docs/brain/details/ci-cd-surum-hizlandirma-04-12-2026.md` | Sürüm hızlandırma (04.12.2026) (ana nottan taşındı, 30.12.2026) |
| `ci-cd-yol-haritasi-kayit` | `docs/brain/details/ci-cd-yol-haritasi-kayit.md` | CI/CD yol haritası madde madde ilerleme kaydı (29-30.12.2026): ne yapıldı, ölçüm, gerekçe |
| `ci-cd-yol-haritasi` | `docs/brain/details/ci-cd-yol-haritasi.md` | CI/CD, hızlı dağıtım, performans, ölçeklenebilirlik ve güvenlik için sıradaki iş listesi (öncelik, boyut, doğrulama ve risk ile; 29.12.2026) |
| `ci-hizlandirma-29-12` | `docs/brain/details/ci-hizlandirma-29-12.md` | 29.12.2026 CI hızlandırma planı ve 18 maddelik CI/CD iş listesinin uygulama kayıtları (ölçümler, denenip geri alınanlar, açık işler) |
| `coklu-klasor` | `docs/brain/details/coklu-klasor.md` | Çoklu klasör çalışma alanı (G69): ek kök kuralları, yol doğrulamasının kök kümesine genişlemesi, güven, .nova-workspace.json, sınırlar |
| `cpu-profil` | `docs/brain/details/cpu-profil.md` | CPU profil yorumlayıcı: .cpuprofile dosyasından en pahalı işlevler ve kural tabanlı öneriler (7. iş yükü G53) |
| `data-viewers-besinci-tur-24-12-2026-akisli-json-gorse` | `docs/brain/details/data-viewers-besinci-tur-24-12-2026-akisli-json-gorse.md` | Beşinci tur (24.12.2026): akışlı JSON, görsel karşılaştırma, CSV dosyaya aktarma, "kim nerede" (ana nottan taşındı, 30.12.2026) |
| `editor-nav-4-tur` | `docs/brain/details/editor-nav-4-tur.md` | Editör + gezgin dördüncü tur (24.12.2026): değişen dosya gezintisi, sekme grubu kapsamı, süzgeç dışlama, son değişenler, kısayollar, snippet uyarısı, büyük dosya görünümü |
| `editor-tools-diskle-karsilastir-23-12-2026-ikinci-tur` | `docs/brain/details/editor-tools-diskle-karsilastir-23-12-2026-ikinci-tur.md` | Diskle karşılaştır (23.12.2026, ikinci tur) (ana nottan taşındı, 30.12.2026) |
| `editor-tools-dorduncu-tur-24-12-2026` | `docs/brain/details/editor-tools-dorduncu-tur-24-12-2026.md` | Dördüncü tur (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| `editor-tools-gezinti-izi-menusu-24-12-2026` | `docs/brain/details/editor-tools-gezinti-izi-menusu-24-12-2026.md` | Gezinti izi menüsü (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| `editor-tools-p3-turu-01-01-2027` | `docs/brain/details/editor-tools-p3-turu-01-01-2027.md` | Editör araçları P1-P3 turu (01.01.2027): harici biçimlendirici, metin araçları, .log ve ek diller (ana nottan taşındı) |
| `editor-tools-sekme-gruplari-kaydedilmedi-ve-girinti-g` | `docs/brain/details/editor-tools-sekme-gruplari-kaydedilmedi-ve-girinti-g.md` | Sekme grupları, "Kaydedilmedi" ve girinti geri alma (23.12.2026, üçüncü tur) (ana nottan taşındı, 30.12.2026) |
| `eklenti-ajan-araclari` | `docs/brain/details/eklenti-ajan-araclari.md` | Eklenti ajan aracı kaydı (G61): agent.tool izni, contributes.tools, işçi API'si, onay/çıktı/profil kuralları, KVKK |
| `eklenti-api-tasarimi-ikinci-tur` | `docs/brain/details/eklenti-api-tasarimi-ikinci-tur.md` | Eklenti API tasarımı: ikinci tur (24.12.2026) bellek eşikleri, yok-say, şablon, workspace.search |
| `eklenti-api-tasarimi` | `docs/brain/details/eklenti-api-tasarimi.md` | Kod çalıştıran yerel eklenti API'sinin güvenli tasarımı ve uygulaması (23.12.2026): tehdit modeli, KVKK, izin modeli, yalıtım ortamı (nova-ext: + sandbox iframe + Worker), sınırlar, kapatma anahtarı (varsayılan kapalı); gerçek Electron doğrulaması e2e-live extsandbox |
| `eklenti-imza-magaza-tasarimi` | `docs/brain/details/eklenti-imza-magaza-tasarimi.md` | Eklenti imzası ve mağaza doğrulaması güvenlik tasarım notu (24.12.2026): tehdit modeli, imza biçimi, anahtar yönetimi, kurucu kararları; adım 1-3 uygulandı, mağaza (adım 4) ertelendi |
| `eklenti-imza-uygulama` | `docs/brain/details/eklenti-imza-uygulama.md` | Eklenti imzası uygulaması (24.12.2026): doğrulama çekirdeği, yerel TOFU, yerel değişiklik tespiti, nova-ext aracı, KVKK ve test kapsamı |
| `electron-guvenlik-denetimi` | `docs/brain/details/electron-guvenlik-denetimi.md` | Electron güvenlik kontrol listesi maddesi maddesine koddaki gerçek duruma karşı (PROJE-YOL-HARITASI C7); boşluklar madde olarak açıldı |
| `elle-test-rehberi` | `docs/brain/details/elle-test-rehberi.md` | Otomatik testin göremediği şeyler için adım adım elle deneme rehberi (gerçek pencere, gerçek SSH, Release); her madde "ne görmeliyim" ile biter |
| `env-maske` | `docs/brain/details/env-maske.md` | .env dosyalarında değerleri editörde maskeleme (7. iş yükü G73): kapsam, güvenlik sınırı, açık işler |
| `explorer-gecmis` | `docs/brain/details/explorer-gecmis.md` | Gezgin geçmiş bölümleri (17.11–22.12.2026): denetim düzeltmeleri, Akıllı Gezgin, dosya işlemleri kancaları, Kopyala/Kes/Yapıştır, Geri al |
| `explorer-ozellikler` | `docs/brain/details/explorer-ozellikler.md` | Gezgin özellik listesi ve davranış ayrıntıları |
| `extensions-calisirken-kod-degisimi-algisi-23-12-202` | `docs/brain/details/extensions-calisirken-kod-degisimi-algisi-23-12-202.md` | Çalışırken kod değişimi algısı (23.12.2026) (ana nottan taşındı, 30.12.2026) |
| `extensions-dosya-izleme-saglik-olcumu-ve-islem-yali` | `docs/brain/details/extensions-dosya-izleme-saglik-olcumu-ve-islem-yali.md` | Dosya izleme, sağlık ölçümü ve işlem yalıtımı (23.12.2026, ikinci tur) (ana nottan taşındı, 30.12.2026) |
| `extensions-eklenti-sablon-turleri-24-12-2026` | `docs/brain/details/extensions-eklenti-sablon-turleri-24-12-2026.md` | Eklenti şablon türleri (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| `extensions-yerel-eklenti-calisma-ortami-23-12-2026-` | `docs/brain/details/extensions-yerel-eklenti-calisma-ortami-23-12-2026-.md` | Yerel eklenti çalışma ortamı (23.12.2026, varsayılan KAPALI) (ana nottan taşındı, 30.12.2026) |
| `gercek-makine-deneme-plani` | `docs/brain/details/gercek-makine-deneme-plani.md` | Gerçek makinede/istemcide denenmemiş güncelleme, kurulum, SSH ve GitHub girişi akışları için tek deneme planı: adım, beklenen sonuç, kim yapar (PROJE-YOL-HARITASI A3) |
| `git-cakisma-cozucu` | `docs/brain/details/git-cakisma-cozucu.md` | Çakışma çözücü, fark editörü kenar çubuğu satır seçimi, büyük blok sayfalama, yürütme biti ve ortak onay penceresi (GIT-2 turu, 24.12.2026) |
| `git-calisma-agaci-pr-rebase` | `docs/brain/details/git-calisma-agaci-pr-rebase.md` | Git çalışma ağaçları (worktree), salt okunur pull request paneli ve etkileşimli rebase ayrıntıları (git-github notundan taşındı) |
| `git-commit-akisi` | `docs/brain/details/git-commit-akisi.md` | Blok sahneleme, akıllı commit, yapay zekâ commit mesajı ve ana düğme ayrıntıları |
| `git-commit-dugmeleri` | `docs/brain/details/git-commit-dugmeleri.md` | Commit kutusundaki yapay zekâ düğmesi, akıllı ana düğme ve biçim farkı sayımı ayrıntıları |
| `git-gecmis-arama-stash-bisect` | `docs/brain/details/git-gecmis-arama-stash-bisect.md` | Geçmiş süzgeci/araması, 300+ satır sanallaştırma, iki sürüm farkı, stash yönetimi ve bisect rehberi ayrıntıları |
| `git-gecmis-dallar` | `docs/brain/details/git-gecmis-dallar.md` | Durum çubuğu commit geçmişi, commit ağacı, yayınlama/merge/revert/cherry-pick ve GitHub giriş kodu ayrıntıları |
| `git-yerel-sahneleme-gecmis` | `docs/brain/details/git-yerel-sahneleme-gecmis.md` | Dal karşılaştırma, commit türü, yerel Git oturumsuz, satır sahneleme, geçmiş süzgeci/stash/bisect ayrıntıları (git-github notundan taşındı) |
| `github-app-oauth-degerlendirme` | `docs/brain/details/github-app-oauth-degerlendirme.md` | OAuth `repo` kapsamı (S-18) yerine GitHub App kullanıcı akışı değerlendirmesi (PROJE-YOL-HARITASI C10); öneri ve karar koşulları |
| `gorev-gecmisi` | `docs/brain/details/gorev-gecmisi.md` | Görev çalıştırıcı geçmişi: son çalıştırılan görevler, tek tıkla yeniden çalıştır (7. iş yükü G74) |
| `ilk-gun-denemesi` | `docs/brain/details/ilk-gun-denemesi.md` | Yeni katılımcı denemesi kontrol listesi: ONBOARDING "ilk gün" yolunu bir kişiye 30 dakikada uygulat, takıldığı yeri not et |
| `is-yuku-6-tur` | `docs/brain/details/is-yuku-6-tur.md` | 6. toplu iş yükü (24.12.2026): yeni özellik adayları; öncelik, efor, risk ve KVKK etkisiyle; bakım/performans işleri sonda ayrı |
| `is-yuku-7-tur-devam` | `docs/brain/details/is-yuku-7-tur-devam.md` | 7. toplu iş yükünün ikinci yarısı: editörde yapay zekâ ve tüm IDE için ek özellik adayları |
| `is-yuku-7-tur-sohbet-git-olcum` | `docs/brain/details/is-yuku-7-tur-sohbet-git-olcum.md` | 7. iş yükü listesi: 6. (sohbet), 8. (Git/işbirliği) ve 12. (ölçüm/kalite) bölümler (is-yuku-7-tur notundan taşındı) |
| `is-yuku-7-tur` | `docs/brain/details/is-yuku-7-tur.md` | 7. toplu iş yükü (25.12.2026): yapay zekâ ve ajan odaklı kapsamlı özellik adayları + tüm IDE için ek özellikler; öncelik, efor, risk ve KVKK etkisiyle |
| `karar-kaydi-sablonu` | `docs/brain/details/karar-kaydi-sablonu.md` | Karar kaydı (ADR) şablonu: DECISIONS.md'ye yeni karar yazarken kullanılacak biçim ve ne zaman yazılacağı (GD5, 01.01.2027) |
| `kasa-skor-serisi` | `docs/brain/details/kasa-skor-serisi.md` | Kasa sağlık skorunun haftalık zaman serisi (hedef ≥ 95); npm run kasa:skor -- --kaydet ekler |
| `kod-imzalama-arastirma` | `docs/brain/details/kod-imzalama-arastirma.md` | Windows kod imzalama: bugünkü durum, ücretsiz açık kaynak imza programı (SignPath Foundation) uygunluğu, kurucunun yapacakları, riskler (29.12.2026 araştırma) |
| `kod-inceleme` | `docs/brain/details/kod-inceleme.md` | Yapay zekâ kod inceleme modu (Git paneli, 7. iş yükü G37): veri akışı, uydurma yorum süzgeci, sınırlar |
| `kvkk-veri-envanteri-taslak` | `docs/brain/details/kvkk-veri-envanteri-taslak.md` | KVKK veri envanteri TASLAĞI: veri → modül → amaç → önerilen hukuki sebep → saklama → yurt dışı; hukuk onayı bekleyen sorular |
| `marka-taramasi` | `docs/brain/details/marka-taramasi.md` | NovaCode Studio" adı için ön marka/ad çakışması taraması (PROJE-YOL-HARITASI B9); hukuki görüş değildir, resmî kayıt taraması kurucuda |
| `mcp-baglayicilar` | `docs/brain/details/mcp-baglayicilar.md` | Bağlayıcılar (eklentiler) sayfası, katalog, plugin içe aktarma ayrıntıları |
| `mcp-gecmis` | `docs/brain/details/mcp-gecmis.md` | Hızlı kenar çubuğu ile 04.12.2026 boşluk kapatma turları ve dayanıklılık eklemeleri |
| `mcp-protokol` | `docs/brain/details/mcp-protokol.md` | Kaynaklar/istemler, OAuth 2.1, sampling, NovaCode'u MCP sunucusu olarak açma, yazma araçları ve ağ koruması ayrıntıları |
| `motion-gecmis` | `docs/brain/details/motion-gecmis.md` | Hareket aksiyonunun tarihli düzeltmeleri: etkinlik çubuğu, kenar çubuğu, sekme, alt panel, ayarlar geçişleri |
| `obsidian-baglanti-sistemi` | `docs/brain/details/obsidian-baglanti-sistemi.md` | Bağlantı sistemi ayrıntısı: üretilen bloklar, eşleşme kuralları, bağlam bağlantıları, dış bağlantı denetimi, kod ve sürüm haritaları |
| `obsidian-bekci` | `docs/brain/details/obsidian-bekci.md` | Haftalık kasa bekçisi: bayat belge, boyut bütçesi + bölme taslağı, karar yaşlanması, belge gizli bilgi taraması, dış istek envanteri |
| `obsidian-gecmis` | `docs/brain/details/obsidian-gecmis.md` | Obsidian kasası tarihli bölümleri: kod tuvali, kapsam kapısı, tuval ve Bases doğrulaması, gerçek Obsidian doğrulaması, tema tuvalleri, src kapsamı |
| `obsidian-gorunum-ve-dogrulama` | `docs/brain/details/obsidian-gorunum-ve-dogrulama.md` | Kasa görünümü ve doğrulama ayrıntıları: tuvaller, Bases, pano, rapor merkezi, sağlık skoru, canlı Obsidian denetimi |
| `obsidian-guncel-akis-degisiklikten-kasaya-27-12-2` | `docs/brain/details/obsidian-guncel-akis-degisiklikten-kasaya-27-12-2.md` | Güncel akış: değişiklikten kasaya (27.12.2026, v1.43 hazırlığı) (ana nottan taşındı, 30.12.2026) |
| `obsidian-kasa-ve-beyin-iyilestirme-akisi-30-12-20` | `docs/brain/details/obsidian-kasa-ve-beyin-iyilestirme-akisi-30-12-20.md` | Kasa ve beyin iyileştirme akışı (30.12.2026, 1. dilim) (ana nottan taşındı, 30.12.2026) |
| `ortak-oturum-guvenlik-tasarimi` | `docs/brain/details/ortak-oturum-guvenlik-tasarimi.md` | Ortak oturum güvenliği (OR1) tasarım notu, 01.01.2027: süreli davet, salt-okunur katılımcı, atma; sunucu tarafı zorunlu, kurucu kararı bekliyor |
| `performance-29-12` | `docs/brain/details/performance-29-12.md` | Performans: 29.12.2026 ölçümleri ve bulguları (çizim gerilemesi, yazma senaryosu, çizim ve bellek kapıları, elenen denemeler) |
| `performance-30-12` | `docs/brain/details/performance-30-12.md` | Performans turu 30.12.2026: paketli açılış taban ölçümü, renderer açılış profili, Monaco komut sızıntısı, kapanış, arama gecikmesi, çok sekme, IPC yükü, kurulum boyutu |
| `performance-acilis-gecmisi-require-kaynak-izleme-ve-` | `docs/brain/details/performance-acilis-gecmisi-require-kaynak-izleme-ve-.md` | Açılış geçmişi, require/kaynak izleme ve dev açılışı (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| `performance-gecmis` | `docs/brain/details/performance-gecmis.md` | Performans geçmiş bölümleri (eski tarihli kararlar ve ölçümler) |
| `performance-guvenlik-acik` | `docs/brain/details/performance-guvenlik-acik.md` | Performans güvenlik sertleştirme ve açık/sonraki işler |
| `performance-i18n-dil-parcalama-23-12-2026-olcum` | `docs/brain/details/performance-i18n-dil-parcalama-23-12-2026-olcum.md` | i18n dil parçalama (23.12.2026, ölçüm) (ana nottan taşındı, 30.12.2026) |
| `performance-ilk-render` | `docs/brain/details/performance-ilk-render.md` | Açılış paketi (ilk render) ölçümü: hangi modüller ilk yüklemeye giriyor, tembelleştirilenler ve ölçülen kazanç (24.12.2026) |
| `performance-masaustu-terminal-bellek-denemesi-ve-pty` | `docs/brain/details/performance-masaustu-terminal-bellek-denemesi-ve-pty.md` | Masaüstü terminal bellek denemesi ve PTY sızıntısı (30.12.2026) (ana nottan taşındı, 30.12.2026) |
| `performance-olcum` | `docs/brain/details/performance-olcum.md` | Ölçüm (ana nottan taşındı, 30.12.2026) |
| `performance-olcumler` | `docs/brain/details/performance-olcumler.md` | Performans aksiyonunun tarihli ölçüm kayıtları: komut paleti memo denemesi, Monaco ayıklama kararı, ölçüm tekrarı |
| `performance-performans-turu-30-12-2026` | `docs/brain/details/performance-performans-turu-30-12-2026.md` | Performans turu (30.12.2026) (ana nottan taşındı, 30.12.2026) |
| `qa-automation-e2e-e2e-only-support-sorun-bildir-ve-yen` | `docs/brain/details/qa-automation-e2e-e2e-only-support-sorun-bildir-ve-yen.md` | e2e `E2E_ONLY=support`: Sorun bildir ve Yenilikler rozeti (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| `qa-automation-e2e-e2e-only-viewers-24-12-2026` | `docs/brain/details/qa-automation-e2e-e2e-only-viewers-24-12-2026.md` | e2e `E2E_ONLY=viewers` (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| `qa-automation-e2e-live-notu-27-12-2026` | `docs/brain/details/qa-automation-e2e-live-notu-27-12-2026.md` | e2e-live notu (27.12.2026) (ana nottan taşındı, 30.12.2026) |
| `qa-automation-erisilebilirlik-denetimi-axe-core-30-12-` | `docs/brain/details/qa-automation-erisilebilirlik-denetimi-axe-core-30-12-.md` | Erişilebilirlik denetimi (axe-core, 30.12.2026) (ana nottan taşındı, 30.12.2026) |
| `qa-automation-erisilebilirlik-denetimi-npm-run-a11y-au` | `docs/brain/details/qa-automation-erisilebilirlik-denetimi-npm-run-a11y-au.md` | Erişilebilirlik denetimi `npm run a11y:audit` ve e2e `features` (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| `qa-e2e-senaryolari` | `docs/brain/details/qa-e2e-senaryolari.md` | e2e:live gerçek Electron senaryolarının tur tur ayrıntıları |
| `remote-ssh-ozellikler` | `docs/brain/details/remote-ssh-ozellikler.md` | Uzak çalışma alanı özellik ayrıntıları: uzak klasörde arama (21.12.2026), uzakta kopyala ve özellikler (23.12.2026), klasör aktarımı/sürdürme/ağ dönüşü/uzak görsel/CI akış testi (24.12.2026) |
| `remote-ssh-turlar` | `docs/brain/details/remote-ssh-turlar.md` | Uzak pencere, ajan penceresi, port tüneli, profil ve SFTP tur ayrıntıları |
| `search-akilli-ai-gecmis` | `docs/brain/details/search-akilli-ai-gecmis.md` | Arama sekmesi yeniden tasarım, Akıllı/AI arama ve denetim düzeltmeleri ayrıntıları |
| `security-denetim-gecmisi` | `docs/brain/details/security-denetim-gecmisi.md` | 17.11 denetim düzeltmeleri (iki dalga), bağımlılık override'ları ve Graphify GitHub App süreci |
| `security-dis-istekler` | `docs/brain/details/security-dis-istekler.md` | Kodda geçen dış konakların (hostname) makine okunur izin listesi; yeni dış adres bu listeye yazılmadan CI geçmez |
| `security-eklenti-mcp-turlar` | `docs/brain/details/security-eklenti-mcp-turlar.md` | Kod çalıştıran yerel eklenti, MCP, çökme günlüğü ve dış bağlantı doğrulaması ayrıntıları |
| `security-ipc-kanallari` | `docs/brain/details/security-ipc-kanallari.md` | Yeni IPC kanallarının güvenlik gerekçeleri (22–23.12.2026): fs:copyItem, fs:statItem, git:blameLine/fileLog/stashFiles, fs:importFiles, fs:zipItems/unzip, sohbet bağlamı gizli dosya koruması |
| `sembol-arama` | `docs/brain/details/sembol-arama.md` | Çalışma alanı geneli sembol arama (Ctrl+T / palette #): sınıf, işlev, tür tanımlarını ada göre bulur (7. iş yükü G63) |
| `settings-bicimlendirme` | `docs/brain/details/settings-bicimlendirme.md` | Prettier biçimlendirme, gelişmiş ayar araması, kategori içi bölmeler ve seçici erişim ayrıntıları |
| `settings-tema` | `docs/brain/details/settings-tema.md` | Renk temaları (palet ekleme), yazı tipleri, tema/görünüm ayarı ayrıntıları |
| `sonraki-duzenleme` | `docs/brain/details/sonraki-duzenleme.md` | Sonraki düzenleme tahmini (G32): satır içi net değişiklikten örüntü, aday bulma, Tab/Esc akışı, kalite eşikleri, gizlilik |
| `surum-geri-alma` | `docs/brain/details/surum-geri-alma.md` | Kötü çıkan sürümde geri alma kılavuzu: neyi güvenle yapabilirsin, neyi onay istiyor, ileriye düzeltme (29.12.2026) |
| `terminal-bolme-cikti-konum` | `docs/brain/details/terminal-bolme-cikti-konum.md` | Terminalde yan yana bölme, satır araması, çıktıyı dosyaya kaydetme, komut çıktısı ve hücre bazlı konumlar (terminal notundan taşındı) |
| `terminal-kabuk-entegrasyonu` | `docs/brain/details/terminal-kabuk-entegrasyonu.md` | Kabuk entegrasyonu (OSC 133), hatayı yapay zekâya sor, renkli HTML kopyası, bölme düzeni saklama, Alt+Ok, Enter sezgisi düzeltmeleri (24.12.2026) |
| `terminal-sekmeler-ve-gecmis` | `docs/brain/details/terminal-sekmeler-ve-gecmis.md` | Alt panel sekmeleri, Test sekmesi, başlatma hatası, bağlantı noktaları, sekme çubuğu düzeni, Agent Window menüsü |
| `terminal-turlar` | `docs/brain/details/terminal-turlar.md` | Panel davranışı, çıktıda arama, bölme ve dışa aktarma tur ayrıntıları |
| `testing-gecmis` | `docs/brain/details/testing-gecmis.md` | Test geçmiş bölümleri (eski tarihli kararlar ve ölçümler) |
| `ui-agent-window` | `docs/brain/details/ui-agent-window.md` | Ajanlar penceresinin (Agent Window) görsel düzeni ve sol şerit tasarımı |
| `ui-bars` | `docs/brain/details/ui-bars.md` | Menü çubuğu, başlık çubuğu, üst çubuk bölgeleri, sekme çubuğu ve etkinlik çubuğu tasarım ayrıntıları |
| `ui-design-cerceve-ust-cubuk-etkinlik-seridi-yan-pa` | `docs/brain/details/ui-design-cerceve-ust-cubuk-etkinlik-seridi-yan-pa.md` | Çerçeve (üst çubuk, etkinlik şeridi, yan panel, editör, sağ paneller, alt çubuk) (ana nottan taşındı, 30.12.2026) |
| `ui-design-gecmis` | `docs/brain/details/ui-design-gecmis.md` | Arayüz tasarımı geçmiş bölümleri (eski tarihli kararlar) |
| `ui-design-katman-sirasi-z-index-ve-ayarlar-pencere` | `docs/brain/details/ui-design-katman-sirasi-z-index-ve-ayarlar-pencere.md` | Katman sırası (z-index) ve Ayarlar penceresi (ana nottan taşındı, 30.12.2026) |
| `ui-git-panel` | `docs/brain/details/ui-git-panel.md` | Git paneli, commit satırı, git grafı, fark renkleri ve durum çubuğu menülerinin tasarım ayrıntıları |
| `ui-onay-roving-kontrast` | `docs/brain/details/ui-onay-roving-kontrast.md` | Ortak onay köprüsü (window.confirm kalmadı), role=radio roving tabindex, kontrast turu ve açık tema AA düzeltmesi |
| `ui-responsive` | `docs/brain/details/ui-responsive.md` | Telefon, tablet ve masaüstü kırılımları, duyarlı kenar çubuğu ve duyarlılık kuralları |
| `updates-bulgular` | `docs/brain/details/updates-bulgular.md` | Güncelleme sistemi: gerçek makine bulguları, düzeltmeler ve süre ölçümleri (28–29.12.2026) |
| `updates-cokme-gunlugunden-sorun-bildirme-30-12-2` | `docs/brain/details/updates-cokme-gunlugunden-sorun-bildirme-30-12-2.md` | Çökme günlüğünden sorun bildirme (30.12.2026) (ana nottan taşındı, 30.12.2026) |
| `updates-gecmis` | `docs/brain/details/updates-gecmis.md` | Güncelleme: denetim düzeltmeleri ve bağımlılık otopilotu ayrıntıları |
| `updates-kurulum-araligi-penceresi-28-12-2026` | `docs/brain/details/updates-kurulum-araligi-penceresi-28-12-2026.md` | Kurulum aralığı penceresi (28.12.2026) (ana nottan taşındı, 30.12.2026) |
| `updates-sorun-bildir-ve-sessiz-yenilikler-rozeti` | `docs/brain/details/updates-sorun-bildir-ve-sessiz-yenilikler-rozeti.md` | Sorun bildir ve sessiz Yenilikler rozeti (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| `updates-surum-secici-belirli-surume-gec-eski-sur` | `docs/brain/details/updates-surum-secici-belirli-surume-gec-eski-sur.md` | Sürüm seçici: belirli sürüme geç, eski sürüme dön (28.12.2026) (ana nottan taşındı, 30.12.2026) |
| `updates-tam-pencere-guncelleme-ekrani-28-12-2026` | `docs/brain/details/updates-tam-pencere-guncelleme-ekrani-28-12-2026.md` | Tam pencere güncelleme ekranı (28.12.2026) (ana nottan taşındı, 30.12.2026) |
| `updates-yenilikler-karsilamasi-06-12-2026` | `docs/brain/details/updates-yenilikler-karsilamasi-06-12-2026.md` | Yenilikler karşılaması (06.12.2026) (ana nottan taşındı, 30.12.2026) |
| `versioning-beta-kanali-23-12-2026` | `docs/brain/details/versioning-beta-kanali-23-12-2026.md` | Beta kanalı (23.12.2026) (ana nottan taşındı, 30.12.2026) |
| `versioning-beta-kanali-gercek-istemcide-ayar-okunmu` | `docs/brain/details/versioning-beta-kanali-gercek-istemcide-ayar-okunmu.md` | Beta kanalı gerçek istemcide: ayar okunmuyordu (28.12.2026) (ana nottan taşındı, 30.12.2026) |
| `versioning-bulut-etiket` | `docs/brain/details/versioning-bulut-etiket.md` | Bulutta sürüm hazırlığı, etiket tamamlama, token ve PR şablonu ayrıntıları |
| `versioning-otomatik-yayin-onay-sorulmaz-28-12-2026` | `docs/brain/details/versioning-otomatik-yayin-onay-sorulmaz-28-12-2026.md` | Otomatik yayın: onay sorulmaz (28.12.2026) (ana nottan taşındı, 30.12.2026) |
| `yapisal-arama` | `docs/brain/details/yapisal-arama.md` | Yapısal arama/değiştirme (G64): örnekle desen (AST), üst-değişkenler, prettier ayrıştırıcıları, önizleme/uygulama güvenliği, sınırlar |
| `yeni-dil-ekleme-rehberi` | `docs/brain/details/yeni-dil-ekleme-rehberi.md` | Arayüze yeni dil ekleme rehberi (ER7, 01.01.2027): dokunulacak yerler, testler, kurucu kararı gerektiren noktalar |
| `DOCKER` | `docs/brain/DOCKER.md` | Docker (otomatik üretilir) |
| `KASA-YOL-HARITASI` | `docs/brain/KASA-YOL-HARITASI.md` | Kasa, grafik ve proje beyni yol haritası |
| `ACIK-ISLER` | `docs/brain/katalog/ACIK-ISLER.md` | Devir notlarındaki açık işler: tarih, alan, metin, otomatik doğrulama var mı |
| `AKSIYON-KARTLARI` | `docs/brain/katalog/AKSIYON-KARTLARI.md` | Her aksiyon için amaç ve izlenen kod, test, ayrıntı sayıları |
| `ANALITIK` | `docs/brain/katalog/ANALITIK.md` | Gönderilebilecek anonim olay adları ve rıza kapısı |
| `AYARLAR` | `docs/brain/katalog/AYARLAR.md` | Ayar anahtarı, tür, varsayılan, aralık ve kategori; settingsSchema.json'dan |
| `BETIKLER` | `docs/brain/katalog/BETIKLER.md` | npm betikleri ve scripts/ dosyalarının amacı ve sahibi aksiyon |
| `GUVENLIK-ESLEME` | `docs/brain/katalog/GUVENLIK-ESLEME.md` | SECURITY.md korumaları, anılan kod yolları ve onları anan testler |
| `I18N-KAPSAMA` | `docs/brain/katalog/I18N-KAPSAMA.md` | Sözlük dosyası başına dil kapsamı |
| `IPC-REFERANS` | `docs/brain/katalog/IPC-REFERANS.md` | Ana süreçte kayıtlı IPC kanalları, konuya göre gruplu |
| `LISANS` | `docs/brain/katalog/LISANS.md` | Doğrudan bağımlılıklar ve lisansları, copyleft uyarısı |
| `MD-HARITASI` | `docs/brain/katalog/MD-HARITASI.md` | Her md dosyası için ad, yol ve amaç |
| `ORTAM` | `docs/brain/katalog/ORTAM.md` | Koddaki process.env adları ve iş akışı değişkenleri (değer yok) |
| `TESTLER` | `docs/brain/katalog/TESTLER.md` | Test dosyaları: amaç, koruduğu aksiyon |
| `WIKI-ESLERI` | `docs/brain/katalog/WIKI-ESLERI.md` | Wiki sayfa çiftleri: var mı, boyut ve başlık sayısı farkı |
| `WORKFLOWS` | `docs/brain/katalog/WORKFLOWS.md` | GitHub Actions iş akışları: tetikleyici, zamanlama, zaman aşımı, gizli anahtar adları |
| `KOD-HARITASI` | `docs/brain/KOD-HARITASI.md` | Kod → aksiyon haritası |
| `LOG` | `docs/brain/LOG.md` | Değişiklik günlüğü (otomatik) |
| `MAP` | `docs/brain/MAP.md` | Kasa haritası |
| `MIMARI` | `docs/brain/MIMARI.md` | Mimari genel bakış |
| `NEREDE` | `docs/brain/NEREDE.md` | Sık sorulan "X nerede, nasıl yapılır?" sorularının kısa cevap dizini: komut, dosya ve ilgili aksiyon |
| `Gelen-kutusu` | `docs/brain/notlar/Gelen-kutusu.md` | Gelen kutusu |
| `ONBOARDING` | `docs/brain/ONBOARDING.md` | Yeni katkıcı rehberi |
| `OZELLIK-IYILESTIRME-LISTESI` | `docs/brain/OZELLIK-IYILESTIRME-LISTESI.md` | NovaCode Studio için yeni özellik ve geliştirme/iyileştirme fikirleri, 22 kategoride kimlikli, öncelikli, eforlu ve KVKK etiketli liste; PROJE-YOL-HARITASI'nın ürün tarafını genişletir |
| `PANO` | `docs/brain/PANO.md` | Kasa panosu |
| `PROJE-YOL-HARITASI` | `docs/brain/PROJE-YOL-HARITASI.md` | NovaCode Studio proje ve depo için genel iş akışı listesi: güvenlik, sürüm, kalite, performans, ürün, topluluk ve kurucu işleri; kimlikli, öncelikli, sırayla uygulanır |
| `PROJECT` | `docs/brain/PROJECT.md` | Proje: NovaCode Studio |
| `CHARTERS` | `docs/brain/qa/CHARTERS.md` | Keşif test oturumları (charter) |
| `QA` | `docs/brain/qa/QA.md` | QA altyapısı |
| `SMOKE` | `docs/brain/qa/SMOKE.md` | Duman ve regresyon listesi |
| `SPRINTS` | `docs/brain/qa/SPRINTS.md` | Sprint günlüğü |
| `RAPORLAR` | `docs/brain/RAPORLAR.md` | Raporlar |
| `README-sablonlar` | `docs/brain/sablonlar/README-sablonlar.md` | Şablonlar |
| `sablon-aksiyon` | `docs/brain/sablonlar/sablon-aksiyon.md` | Bu aksiyon neyi yapar, bir cümle |
| `sablon-ayrinti` | `docs/brain/sablonlar/sablon-ayrinti.md` | Bu ayrıntı notu neyi anlatır, bir cümle |
| `sablon-devir-notu` | `docs/brain/sablonlar/sablon-devir-notu.md` | sablon-devir-notu |
| `sablon-karar` | `docs/brain/sablonlar/sablon-karar.md` | sablon-karar |
| `sablon-surum-parcasi` | `docs/brain/sablonlar/sablon-surum-parcasi.md` | sablon-surum-parcasi |
| `SOZLUK` | `docs/brain/SOZLUK.md` | Sözlük |
| `STATE` | `docs/brain/STATE.md` | Proje durumu (otomatik üretilir) |
| `SURUM-HARITASI` | `docs/brain/SURUM-HARITASI.md` | Sürüm → aksiyon haritası |
| `VERSIONS` | `docs/brain/VERSIONS.md` | Sürüm geçmişi (otomatik) |
| `PRIVACY` | `PRIVACY.md` | Gizlilik Politikası / Privacy Policy |
| `README` | `README.md` | NovaCode Studio |
| `ROADMAP` | `ROADMAP.md` | Yol haritası / Roadmap |
| `SECURITY` | `SECURITY.md` | Güvenlik Politikası / Security Policy |
| `SUPPORT` | `SUPPORT.md` | Destek / Support |
