# NovaCode Studio — Proje Beyni

Bu klasör, projeyi çalıştıran her ajanın (Claude Code, alt ajanlar, CI botları) ve insanın **aynı bağlamdan** başlaması için vardır. Bilgi tek yerde durur; dosyalar birbirine çift köşeli parantezli bağlantılarla işaret eder, kopyalamaz.

## İlk 5 dakika (yeni oturum için asgari okuma)
1. Bu dosyanın "Okuma sırası" bölümü (aşağıda): CLAUDE → AGENT (Durum) → STATE.
2. İşin alanını söyle, tek komutla okuma planını al: `npm run beyin -- <aksiyon>` (aksiyon, ayrıntı, kod, test, karar sırayla).
3. Aksiyon notunu aç; yalnız gereken satırları oku (tüm repoyu tarama). Kural ve koruyan test notun ön yazısındadır.
4. Soru "X nerede?" ise [[NEREDE]]; neden böyle ise `npm run karar -- "metin"`.
5. Bitirirken: ilgili aksiyon notu, karar (varsa), sürüm notu, devir notu; `npm run brain` ve `npm run brain:check`.

## Okuma sırası (oturum başı)
1. [[CLAUDE]] — kalıcı kurallar (kısa).
2. [[AGENT]] — iş akışı ve **Durum** (devir notu).
3. [[STATE]] — koddan otomatik üretilen gerçek durum (dosya haritası, IPC kanalları, i18n, iş akışları).
4. Yapılacak işe uyan **aksiyon dosyası** (aşağıda). Başka dosyayı yalnız ihtiyaç olunca aç.

## Bilgi haritası
| Dosya | Ne tutar | Kim yazar |
|---|---|---|
| [[MAP]] | Kasa haritası: tüm katmanlar (beyin, kök belgeler, wiki TR/EN, sürümler, devir ve sürüm notu parçaları) tek girişte; Obsidian grafiğinin merkezi | `scripts/vault.mjs` (otomatik) |
| [[PROJECT]] | Ürün, mimari, süreçler, veri akışları | Elle (mimari değişince) |
| [[DECISIONS]] | Neden böyle yaptık (tarihli karar günlüğü; en yeni 30 kayıt, eskiler aylık arşivde `decisions/karar-YYYY-MM`) | Elle en üste (karar alınınca); arşive taşıma `scripts/vault.mjs` |
| [[STATE]] | Sürüm, dosya haritası, IPC, i18n, CI | `scripts/brain.mjs` (otomatik) |
| [[VERSIONS]] | Sürüm geçmişi: her etiket, tür (major/minor/patch), özet, notlar | `scripts/release.mjs` (otomatik) |
| [[brain/AUDIT|AUDIT]] | Otomatik sezgisel denetim raporu (güvenlik, performans, kalite; önceki taramaya göre fark) | `scripts/audit-scan.mjs` (otomatik) |
| [[BACKLOG]] | Doğrulanmış açık bulgular ve yapılacaklar (durumlu) | Elle/ajan taraması |
| [[LOG]] | Tur başına değişiklik günlüğü (dosya, alan, belge durumu; son 40) | `scripts/doc-sync.mjs` (otomatik) |
| [[AGENT]] | Akış, döngü kuralları, **Durum** | Elle (görev bitince) |
| [[CHANGELOG]] | Kullanıcıya dönük sürüm notları (TR + EN) | Elle (`Unreleased`), CI (sürüm bölümü) |
| [[SECURITY]] | Güvenlik açığı bildirimi (insanlara dönük) | Elle |

## Aksiyonlar (her iş için bir oyun kitabı)
Her aksiyon dosyası baştaki `reads` (önce oku) ve `writes` (bitince güncelle) alanlarıyla haberleşir.

| Aksiyon | Ne zaman kullanılır |
|---|---|
| [[release]] | Commit, push, elle release akışı |
| [[merge-conflicts]] | PR/dal çakışmaları: `npm run sync:main`, dosya başına otomatik çözüm kuralı |
| [[versioning]] | Sürümleme otomasyonu: patch/minor/major kuralı, sürüm notları, etiket, GitHub Release |
| [[git-github]] | Git paneli, GitHub hesabı, PR, eşzamanlama |
| [[source-control]] | Fark sekmesi, dal/etiket seçici, merge, stash, geçmiş; Sorunlar sayacı ve hata renkleri |
| [[ui-design]] | Arayüz, tema (koyu/açık), logo, animasyon |
| [[motion]] | Geçiş, animasyon, hover, after ve gecikme efektleri; hareket jetonları |
| [[settings]] | Ayarlar sistemi: yeni ayar, tema/font/editör |
| [[i18n]] | Arayüze metin eklemek (8 dil) |
| [[security-kvkk]] | IPC, dosya sistemi, token, kişisel veri |
| [[terminal]] | Entegre terminal (gerçek PTY + klasik, PowerShell/CMD) |
| [[remote-ssh]] | Uzak çalışma alanı: SSH/SFTP ile sunucuda klasör aç/düzenle, uzak terminal, parmak izi onayı |
| [[debugging]] | Hata ayıklayıcı (Node/JS): kesme noktası, adım, değişkenler |
| [[sqlite-viewer]] | SQLite dosyası görüntüleyici (salt okunur sorgu, ayrı süreç) |
| [[data-viewers]] | CSV/TSV ızgara, JSON ağaç, görsel görüntüleyici (salt okunur) |
| [[templates]] | Başlangıç şablonları (yeni proje klasörü, üzerine yazmaz) |
| [[collab-invite]] | Ortak çalışma daveti (oda + sunucu, belirteçsiz, onaylı katılım) |
| [[agent-board]] | Çoklu ajan panosu (eşzamanlı ajan durumu, dosya çakışması uyarısı) |
| [[devcontainer]] | Dev Container (yapılandırma üret, terminali güvenli kapsayıcıda aç) |
| [[notebook]] | Jupyter defteri (.ipynb) görünümü ve yerel Python çekirdeği |
| [[http-client]] | .http/.rest REST istemcisi ve Markdown içinde Mermaid diyagramı |
| [[lsp]] | Dil sunucuları (Python, Rust, Go, C/C++ ...): tamamlama, hover, tanım, tanılama |
| [[text-buffer]] | Piece table metin tamponu ve ajan `edit_lines` aracı |
| [[editor-tools]] | Yer imleri (Ctrl+Alt+K/L/J) ve durum çubuğu satır sonu çevirme |
| [[actions/ai-assistant|ai-assistant]] | Yapay zekâ paneli: sağlayıcılar, Ask/Agent, araçlar, oturumlar, görsel, dikte, özel komutlar |
| [[mcp]] | MCP istemcisi: sunucu yaşam döngüsü, güven, araçların AI ajanına verilmesi, ayarlar sayfası |
| [[explorer]] | Gezgin: filtre, sıralama, sürükle-bırak taşıma, görünüm seçenekleri, güvenlik |
| [[updates]] | Güncelleme sistemi: denetle, indir (yüzde), yeniden başlat ve kur; yayın hattı |
| [[wiki]] | GitHub Wiki içeriği: kaynak docs/wiki (TR + EN), yazım kuralları, wiki deposuna yayınlama |
| [[qa-automation]] | Otomatik arayüz/çökme duman testi (smoke:ui), günlük QA kapısı, sınırlar ve sıradaki adımlar |
| [[preview]] | Önizleme (HTML/SVG/MD, localhost), Çalıştır (F5), çalıştırma ayarları |
| [[extensions]] | Eklenti mağazası (Open VSX): tema yükleme, güncelleme |
| [[search-palette]] | Komut paleti (Ctrl+P, `>`, `:`), proje araması |
| [[ci-cd]] | GitHub Actions, audit, bundle bütçesi |
| [[testing]] | Doğrulama: tsc, build, birim ve entegrasyon testleri |
| [[brain-maintenance]] | Bu beyni güncel tutmak |
| [[actions/audit|audit]] | Sürekli denetim: güvenlik, performans, hata/arayüz/özellik taraması; [[brain/AUDIT|AUDIT]] (otomatik) ve [[BACKLOG]] (doğrulanmış bulgular) |
| [[analytics]] | Anonim, rızaya bağlı kullanım sayacı: izinli olaylar, kimliksiz yük, toplama sunucusu, KVKK ve aydınlatma metni |
| [[obsidian]] | Projeyi Obsidian kasası olarak açmak: kurulum adımları, hazır ayarlar, bağlantı kuralları, denetim |
| [[monitoring]] | Sürekli sağlık, güvenlik ve performans izleme: 6 saatlik ölçüm, tek issue, açık vermeme kuralları |
| [[performance]] | Performans ölçümü ve sertleştirme: açılış/kapanış süresi, dosya işleme bütçesi, IPC gönderen koruması, fuses, OSV/Semgrep |
| [[smart-welcome]] | Akıllı karşılama: cihaz içi alışkanlık modeli (frecency, Markov, gün saati), öneri ve bilgi kartları, KVKK |
| [[actions/shortcuts|shortcuts]] | Kısayol hızlı başvurusu (Ctrl+F1), Başlarken listesi, ekran okuyucu duyuruları, yüksek kontrast |
| [[sync-deploy]] | Senkron sunucusu dağıtımı: Docker + Caddy, TLS/wss, alan adsız sslip.io, token, sağlık izleme |
| [[doc-sync]] | Belge otomasyonu: her istemde hatırlatma, tur sonunda denetim ve günlük; README/SECURITY otonom, LICENSE onaylı |
| [[autopilot]] | Otomasyon: zamanlanmış kalite taraması, issue aç/kapat, proje durumu, sprint devri, mekanik düzeltme PR'ı (insan birleştirir); workflow ve secret tablosu |
| [[qa-agile]] | QA ve çevik süreç: issue akışı, Hazır/Bitti tanımları, test seviyeleri, sprint, GitHub Project; md altyapısı [[QA]] (duman [[SMOKE]], keşif [[CHARTERS]], sprint [[SPRINTS]]) |

## Haberleşme kuralları
- Bir aksiyon bitince `writes` listesindeki dosyaları günceller; **Durum** devir notu [[AGENT]] içine yazılır.
- Bir kural değişirse önce [[CLAUDE]]/[[AGENT]], sonra ilgili aksiyon, sonra [[DECISIONS]] güncellenir.
- Yeni aksiyon = `docs/brain/actions/<ad>.md` + bu tabloya satır. Tutarlılığı `npm run brain:check` denetler.
- **Her değişiklik belgelenir:** kod değişen tur, ilgili aksiyon/karar/CHANGELOG güncellenmeden bitmez; `Stop` hook denetler ([[doc-sync]]). [[LOG]] otomatik yazılır.
- [[STATE]] elle düzenlenmez; `npm run brain` (veya her Claude turu sonundaki hook) yeniden üretir.
- **Bağlantılar kendiliğinden kurulur** ([[obsidian]]): aksiyonun ön yazısındaki `reads`/`writes` alt bölümde gerçek bağlantı olur, yeni durum ve sürüm notu parçaları içeriklerine göre ilgili aksiyona bağlanır, wiki sayfaları TR ↔ EN birbirine ve aksiyonlarına bağlanır, haritadan erişilemeyen not [[MAP]] altına düşer. Kasa grafiği tek parça olmalı; `npm run brain:check` (CI) yetim ve kopuk notu hata sayar.

