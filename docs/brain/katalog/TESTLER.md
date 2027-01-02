---
type: katalog
purpose: Test dosyaları: amaç, koruduğu aksiyon
kaynak-ozeti: 465d564848c5
---
# Testler kataloğu

> Üretilir (`npm run katalog`), **elle düzenleme**. Kaynak özeti `465d564848c5`; kod değişip belge yenilenmezse `npm run brain:check` hata verir. Girişi: [[MAP]]. İçerikte değer, anahtar ya da e-posta yok.

426 test dosyası. Koşu süreleri her koşuda değiştiği için bu belgede yoktur (`npm test` sonunda "en yavaş" satırı).

| Test | Amaç (ilk yorum satırı) | Koruduğu aksiyon (`enforcedBy`) |
|---|---|---|
| `a11y-audit.test.cjs` | scripts/lib/a11y-rules.cjs saf mantığı: renk ayrıştırma, kontrast (WCAG referans değerleri), odak sırası, RTL, özet ve çıkış kodu. | [[actions/qa-automation|qa-automation]] |
| `a11y-smoke.test.cjs` | Erişilebilirlik denetimi (axe-core, scripts/smoke-ui.cjs --a11y): kurulum yapısı ve düzeltilen ihlallerin bozulmaması. Gerçek axe koşusu CI' | [[actions/qa-automation|qa-automation]] |
| `accept-review.test.cjs` | Kabul listesi yeniden inceleme (scripts/vault-lib.mjs dueForReview): 180 günü aşan, tarihsiz ya da bozuk tarihli kayıtlar yakalanır. | [[actions/audit|audit]] |
| `agent-board.test.cjs` | Çoklu ajan panosu testleri: durum makinesi, çakışma tespiti, gizlilik sınırları, entegrasyon, 8 dil. | [[actions/agent-board|agent-board]] |
| `agent-container-kill.test.cjs` | G75: zaman aşımında kapsayıcı içindeki süreç öldürülür. Docker yoksa gerçek kısım atlanır. Çalıştırma: node scripts/tests/agent-container-ki | [[actions/devcontainer|devcontainer]] |
| `agent-container.test.cjs` | Geliştirme kapsayıcısı + ajan (G75): plan/doğrulama, sahte Docker ile yaşam döngüsü, run_command yönlendirmesi, IPC kapıları; Docker + alpin | [[actions/devcontainer|devcontainer]] |
| `agent-ctr-extras.test.cjs` | G4 "sırada" durumu, G75 yol eşlemesi, G14 katı ağ yok. Çalıştırma: node scripts/tests/agent-ctr-extras.test.cjs | [[actions/devcontainer|devcontainer]] |
| `agent-debug.test.cjs` | Hata ayıklayıcıyla ajan (G50): gerçek Node sürecine bağlanan SALT OKUNUR oturum — yığın/değişken/izleme, yan etki reddi, gizli ad maskesi, o | [[actions/debugging|debugging]] |
| `agent-delegate.test.cjs` | Alt görev devri (G27): ana ajan delegate_tasks ile böler; plan onayı, eşzamanlılık, derinlik 1, özet dönüşü (gerçek ai:run döngüsü, sahte mo | [[actions/agent-board|agent-board]] |
| `agent-egress-consent.test.cjs` | Ajanın dışarı veri götüren iki kapısı (PROJE-YOL-HARITASI C8): MCP araç çağrısı ve .http istemcisi. Onay sırası kaynakta sabitlenir. | [[actions/security-kvkk|security-kvkk]] |
| `agent-flow.test.cjs` | Ajan akışı: araç sonucu önbelleği, doğrulama komutu bulma, tek adım kipi, doğrulama kapısı, tekrar sınırı, danış kipi (gerçek ai:run döngüsü | [[actions/ai-assistant|ai-assistant]] |
| `agent-guard.test.cjs` | Ajan güvenlik katmanı: komut risk sınıflandırıcı, kısıtlama profilleri (danış kipi), gizli bilgi bekçisi, tekrar eden hata sınırı, eylem gün | [[actions/ai-assistant|ai-assistant]], [[actions/security-kvkk|security-kvkk]] |
| `agent-kanban.test.cjs` | Ajan görev panosu (G30): sütunlara ayırma (src/services/agentKanban.ts), pano bileşeni bağlantısı, 8 dil. Çalıştırma: node scripts/tests/age | [[actions/agent-board|agent-board]] |
| `agent-nonet.test.cjs` | Ağ yok kipi (G14): ortam değişkenleri gerçek komutta görünür, ağ komutu onaya düşer ve uyarı taşır, kapsayıcıya -e olarak gider, dürüst sını | [[actions/devcontainer|devcontainer]] |
| `agent-plan.test.cjs` | Ajan planı onayı (/plan) ve test üretme (/tests): src/services/agentPlan.ts + AIAssistant/PlanApproval bağlantıları. | [[actions/ai-assistant|ai-assistant]] |
| `agent-steps.test.cjs` | Ajan adım çizelgesi (21.12.2026): YALNIZ araç adı + kayma + süre + başarı saklanır; girdi/çıktı/yol/içerik asla. | [[actions/agent-board|agent-board]] |
| `agent-timeline.test.cjs` | Ajan çalışma çizelgesi (src/services/agentTimeline.ts): yalnız mevcut geçmiş alanlarından hesap; sınırlar, sıra, geçersiz veri, arayüz bağı, | [[actions/agent-board|agent-board]] |
| `agent-touched.test.cjs` | Ajan değişiklik rozetleri (G65): src/services/agentTouched.ts + bağlantılar. Çalıştırma: node scripts/tests/agent-touched.test.cjs | [[actions/ai-assistant|ai-assistant]] |
| `agent-window-ipc.test.cjs` | electron/app/agent-window.cjs davranış testi: `electron` taklit edilir, agent:* işleyicileri sahte olayla çağrılır. | [[actions/ai-assistant|ai-assistant]] |
| `agent-window.test.cjs` | Ajan penceresi sözleşme testi: 8 dil, App bağlantısı (yan panelle karşılıklı dışlama), hareket/duyarlılık CSS'i, güvenlik (ham HTML yok). | [[actions/ai-assistant|ai-assistant]] |
| `agent-worktree-sweep.test.cjs` | G26: yarım kalan ağaçların temizliği (sweep). Gerçek geçici git deposu. Çalıştırma: node scripts/tests/agent-worktree-sweep.test.cjs | [[actions/agent-board|agent-board]] |
| `agent-worktree.test.cjs` | Paralel ajan oturumları (G26): gerçek geçici git deposunda oluştur → değiştir → bitir → fark → birleştir → geri al → at; güvenlik kapıları.  | [[actions/agent-board|agent-board]] |
| `ai-button.test.cjs` | Yapay zekâ commit düğmesi testleri: durum mantığı, bileşenin her durumdaki çıktısı (sunucuda render), hata eşlemesi ve | [[actions/ai-assistant|ai-assistant]] |
| `ai-commit.test.cjs` | Yapay zekâ ile commit mesajı testleri: gerçek git (geçici dizin) + sahte yerel Ollama sunucusu. | [[actions/ai-assistant|ai-assistant]] |
| `ai-complete.test.cjs` | AI kod tamamlama (FIM) testleri: sahte yerel Ollama sunucusu; istem biçimi, gizli dosya, yalnız-yerel kuralı, durdurma jetonları, iptal. | [[actions/ai-assistant|ai-assistant]] |
| `ai-context.test.cjs` | Sohbet bağlamı (src/services/aiContext.ts): gizli dosya asla gönderilmez, boyut/kesme özeti, etiket güvenliği; ana süreçle aynı desen. | [[actions/ai-assistant|ai-assistant]] |
| `ai-insight.test.cjs` | Akıllı başlık/takip önerisi ve dil notu testleri: model çıktısı ayrıştırma/temizlik, sahte Ollama ile uçtan uca, gizli değer maskeleme, dil  | [[actions/ai-assistant|ai-assistant]] |
| `ai-live.test.cjs` | Ajan çıktısı erişilebilirliği (G79): akan metin canlı bölgede değil; yalnız onay/bitiş duyurulur; Alt+Y / Alt+N klavye kararı ve sınırları. | [[actions/shortcuts|shortcuts]] |
| `ai-palette.test.cjs` | Komut paleti: yapay zekâ editör eylemleri (G80). Paletteki her komut gerçekten kayıtlı bir Monaco eylemine bağlı olmalı. | [[actions/search-palette|search-palette]] |
| `ai-persona.test.cjs` | Kişiselleştirme testleri: beyaz liste, profil temizliği, varsayılanda boş çıktı. | [[actions/ai-assistant|ai-assistant]] |
| `ai-pr.test.cjs` | PR taslağı (G54): electron/ai/ai-pr.cjs (gerçek git deposu + sahte Ollama), ai:prDraft bağlantıları, PrDraft arayüzü. Çalıştırma: node scrip | [[actions/git-github|git-github]] |
| `ai-search.test.cjs` | AI arama + çok terimli arama testleri: searchMulti (etiketleme, dosya adı, gizli dosya, sınırlar, iptal), expandQuery (yalnız sorgu gider, | [[actions/ai-assistant|ai-assistant]] |
| `ai-security.test.cjs` | AI güvenlik testleri: .git yazma reddi, gizli dosya kalıpları, klasör güveni, gizli kalıp temizleme, kapanışta öldürme, arama iptali/paralel | [[actions/ai-assistant|ai-assistant]] |
| `ai-tools.test.cjs` | Ajan araçları testleri: edit_lines (metin buffer'ı), yol kaçışı, güvenli komut izin listesi, düz metin araç çağrısı ayrıştırma. | [[actions/ai-assistant|ai-assistant]] |
| `analytics.test.cjs` | Anonim analitik testi: istemci (electron/app/analytics.cjs) rıza/izin listesi/geri alma/günde bir gönderim, sunucu (server/analytics-server. | [[actions/analytics|analytics]] |
| `app-helpers.test.cjs` | App kabuğundan ayrılan yardımcılar (src/services/appHelpers.ts): yol taşıma (B-10), sqlite adı, ağaç içerik güncelleme, readText biçimleri. | [[actions/performance|performance]] |
| `app-size.test.cjs` | App.tsx boyut bütçesi: bölme işi geri dönmesin. Dosya büyüdükçe yeni mantık kancaya/bileşene taşınır (bütçe elle yükseltilmez, önce taşı). | [[actions/performance|performance]] |
| `audit.test.cjs` | Sürekli denetim (scripts/audit-scan.mjs): geçici bir proje kopyasında kurallar, temel çizgi ve CI kapısı (--check) gerçekten çalışır. | [[actions/audit|audit]] |
| `autocommit-subject.test.cjs` | scripts/auto-commit-lib.mjs: otomatik commit konusu (değişen alanlar) testleri. | [[actions/autopilot|autopilot]] |
| `autocommit.test.cjs` | auto-commit.mjs gerileme testi: gizli dosya koruması (şablon izinli, gerçek sır engelli) ve stash'siz "harcanmış dal" geçişi | [[actions/autopilot|autopilot]] |
| `autofix.test.cjs` | Deterministik beyin düzeltici: düzenleme uzaklığı, en yakın ad, bağlantı onarımı, brain:check çıktısı ayıklama. | [[actions/autopilot|autopilot]] |
| `autopilot.test.cjs` | Otopilot saf kuralları: sprint takvimi, devir (rollover), çıktı temizleme, kapı sınıflandırma, | [[actions/autopilot|autopilot]], [[actions/qa-agile|qa-agile]] |
| `backlog-stats.test.cjs` | BACKLOG durum sözlüğü ve PANO özeti: her kayıt giderildi/kabul/kısmen/yapılmadı/açık ile başlar; açık iş sayısı PANO'da görünür. | [[actions/obsidian|obsidian]] |
| `base-views.test.cjs` | Kasa.base görünümleri ve PANO açıklamaları (T2, T4, T5, T7, T8): formülsüz, adlar tekil, dosya = tohum, her tabloya amaç satırı. | [[actions/obsidian|obsidian]] |
| `belge-tutarlilik.test.cjs` | Üst belgeler tutarlılığı (Dalga 9): README komutları (W3), güvenlik eşleme kataloğu (W4), katkı rehberi (W5), gizlilik sayfası ↔ dış istek e | [[actions/obsidian|obsidian]] |
| `blame.test.cjs` | Satır blame yardımcıları (src/services/blame.ts) ve durum çubuğu/IPC/preload bağları (kaynak denetimi). | [[actions/git-github|git-github]] |
| `block-rerun.test.cjs` | Komut bloğunu yeniden çalıştır (terminalBlockOps.rerunBlock, terminalMenu.buildRerunMenu) ve bağlantıları. | [[actions/terminal|terminal]] |
| `bookmarks.test.cjs` | Yer imleri: saf mantık (bookmarks.ts) + editör bağlantısı ve durum çubuğu satır sonu (kaynak denetimi). | [[actions/editor-tools|editor-tools]] |
| `boot-check.test.cjs` | scripts/boot-check.cjs karar işlevi (evaluateBoot) ve exe arama testleri. Uygulama başlatılmaz. | [[actions/testing|testing]] |
| `brain-budget.test.cjs` | Kasa bütçesi: her test bir aksiyonun enforcedBy listesinde (sahipsiz test yok), hiçbir aksiyon/ayrıntı notu 20 KB'ı aşmaz. | [[actions/obsidian|obsidian]] |
| `brain-explorer-v2.test.cjs` | Proje beyni gezgini v2 (Dalga 8): tam metin arama (E1), geri bağlantılar (E2), son/sabit (E3), içindekiler (E9) saf yardımcıları + kaynak dü | [[actions/obsidian|obsidian]] |
| `brain-explorer.test.cjs` | Proje beyni gezgini (src/components/BrainExplorer.tsx): salt okunur ve yerel olduğu kaynak düzeyinde sabitlenir; palet/App bağlantısı; 8 dil | [[actions/obsidian|obsidian]] |
| `brain-notes.test.cjs` | src/services/brainNotes.ts: proje beyni gezgininin saf yardımcıları (vite ssr ile gerçek .ts). | [[actions/obsidian|obsidian]] |
| `branch-restore-hint.test.cjs` | GT1: dal silinince geri getirme ipucu (son commit kısa kodu git çıktısından okunur). | [[actions/source-control|source-control]] |
| `breadcrumb-menu.test.cjs` | Gezinti izi menüsü (src/services/breadcrumbPath.ts) ve BreadcrumbBar bağlantıları. | [[actions/editor-tools|editor-tools]] |
| `bulk-rename.test.cjs` | Toplu yeniden adlandırma planı (src/services/bulkRename.ts) ve arayüz bağları (kaynak denetimi). | [[actions/explorer|explorer]] |
| `canvas-budget.test.cjs` | Tuval bütçesi ve yeni üretilen tuvaller (iş akışı, bot PR, karar zaman çizelgesi, dış istek): boyut sınırı, gizli bilgi sızıntısı yok, ayrış | [[actions/obsidian|obsidian]] |
| `canvas.test.cjs` | Obsidian tuvalleri, Bases ve .obsidian ayarı: biçim + okunurluk denetimi (Obsidian'ı açmadan yakalanabilen her şey). | [[actions/obsidian|obsidian]] |
| `cast-player.test.cjs` | Terminal kaydı oynatıcısı: src/services/castPlayer.ts (asciicast v2 ayrıştırma, sınırlar, zamanlama) + CastView bağlantıları. | [[actions/terminal|terminal]] |
| `changelog-fragments.test.cjs` | Sürüm notu parçaları testi (changelog.d/): ayrıştırma, changelog:add, release.mjs plan/prepare entegrasyonu (parça tüketilir), | [[actions/versioning|versioning]] |
| `changelog-gate.test.cjs` | scripts/changelog-gate.mjs: sürüm notu denetimi (saf işlev). | [[actions/ci-cd|ci-cd]] |
| `chat-bookmarks.test.cjs` | Sohbet yer imleri (G47): src/services/chatBookmarks.ts + arayüz bağlantıları. Çalıştırma: node scripts/tests/chat-bookmarks.test.cjs | [[actions/ai-assistant|ai-assistant]] |
| `chat-branch.test.cjs` | İletiyi düzenle ve oradan yeniden üret (G41): src/services/chatBranch.ts + arayüz bağlantısı. Çalıştırma: node scripts/tests/chat-branch.tes | [[actions/ai-assistant|ai-assistant]] |
| `chat-dal.test.cjs` | Sohbet dalları (G40): chatBranch.branchAt/relatedBranches + arayüz bağlantıları. Çalıştırma: node scripts/tests/chat-dal.test.cjs | [[actions/ai-assistant|ai-assistant]] |
| `chat-find.test.cjs` | Sohbet içi arama (Ctrl+F): src/services/chatSearch.ts saf mantığı + ChatFind.tsx / AIAssistant.tsx bağları + 8 dil. | [[actions/ai-assistant|ai-assistant]] |
| `chat-session-search.test.cjs` | Oturumlar arası sohbet araması (src/services/chatSearch.ts searchSessions/makeSnippet) + arayüz bağı (ChatSessions.tsx, AIAssistant.tsx). | [[actions/ai-assistant|ai-assistant]] |
| `chat-summary.test.cjs` | Uzun sohbet özeti (G23): src/services/chatSummary.ts + istem + ayar + arayüz bağlantıları. Çalıştırma: node scripts/tests/chat-summary.test. | [[actions/ai-assistant|ai-assistant]] |
| `chat-transfer.test.cjs` | Sohbet JSON dışa/içe aktarma (G43): src/services/chatTransfer.ts + arayüz bağlantıları. Çalıştırma: node scripts/tests/chat-transfer.test.cj | [[actions/ai-assistant|ai-assistant]] |
| `chat-usage.test.cjs` | Sohbet oturumu token toplamı (src/services/chatUsage.ts) ve AIAssistant bağı. | [[actions/ai-assistant|ai-assistant]] |
| `check-links.test.cjs` | Dış bağlantı denetimi (scripts/check-links.mjs): adres çıkarma, sınıflandırma, HEAD→GET yedeği, yeniden deneme, giriş gerektiren sayfalar, | [[actions/obsidian|obsidian]] |
| `checkpoints-persist.test.cjs` | G2 kalıcılığı: yeniden açılışta geri alma, kök eşleşmesi, kurcalanmış dosya, 7 gün saklama, silme. Çalıştırma: node scripts/tests/checkpoint | [[actions/agent-board|agent-board]] |
| `checkpoints.test.cjs` | Ajan kontrol noktaları (G2): önce/sonra kaydı, kullanıcı değişikliği tespiti, seçmeli geri yükleme, yeni dosyayı silme, sınırlar, IPC. Çalış | [[actions/agent-board|agent-board]] |
| `ci-report.test.cjs` | scripts/ci-report.mjs ve scripts/ci-lint.mjs: saf işlevler. | [[actions/ci-cd|ci-cd]] |
| `ci-timing.test.cjs` | scripts/ci-timing.mjs: iş/adım süre özeti (saf işlevler). | [[actions/ci-cd|ci-cd]] |
| `ci-trend.test.cjs` | scripts/ci-trend.mjs: CI süre trendi (saf işlevler). | [[actions/ci-cd|ci-cd]] |
| `close-flow.test.cjs` | electron/app/close-flow.cjs: kapanış denetimi akışı (G3). Sahte pencere ve IPC ile; gerçek Electron gerekmez. | [[actions/monitoring|monitoring]] |
| `cmd-effects.test.cjs` | run_command dosya etkileri → kontrol noktası (gerçek git deposu). Çalıştırma: node scripts/tests/cmd-effects.test.cjs | [[actions/agent-board|agent-board]] |
| `code-ask.test.cjs` | Editörde seçili kod için yapay zekâ kartı (G34): src/services/codeAsk.ts, ai-prompts.cjs, ai:explain, CodeAskCard. Çalıştırma: node scripts/ | [[actions/ai-assistant|ai-assistant]] |
| `code-review.test.cjs` | Kod inceleme modu (G37): fark numaralandırma, model çıktısı doğrulama (uydurma yorum atılır), istem, panel bağlantısı, 8 dil. | [[actions/git-github|git-github]] |
| `collab-invite-doc.test.cjs` | OR1 adım 3: istemci davet belgesi (bağlantıya ekleme/ayrıştırma, protokol, oda eşleşmesi, süre) ve ana süreç davet üretimi. | [[actions/collab-invite|collab-invite]] |
| `collab-invite.test.cjs` | Ortak çalışma daveti testleri: kurma/ayrıştırma gidiş-dönüşü, belirteç ve sunucu güvenliği, 8 dil. | [[actions/collab-invite|collab-invite]] |
| `collab-peers.test.cjs` | Ortak düzenleme katılımcı listesi testleri: yerel takma ad/renk tercihi (src/services/collabPeers.ts), imleç konumu, collabRoom uygulaması. | [[actions/collab-invite|collab-invite]] |
| `collab-talk.test.cjs` | F11 imleç sohbeti + satır yorumu: rıza kapısı (yurt dışı sunucu), geçicilik, doğrulama, kurcalama, CSS güvenliği, 8 dil. Gerçek Yjs. Çalıştı | [[actions/collab-invite|collab-invite]] |
| `command-file.test.cjs` | Şablonu .nova/commands/<ad>.md olarak yazma: ana süreç yazıcısı (electron/ai/command-file.cjs, gerçek geçici klasörde), renderer servisi | [[actions/ai-assistant|ai-assistant]] |
| `command-manager.test.cjs` | Komut yöneticisi (.nova/commands listele / düzenle / sil): ana süreç (electron/ai/command-file.cjs, gerçek geçici klasör), IPC/preload/tip b | [[actions/ai-assistant|ai-assistant]] |
| `commit-split.test.cjs` | Commit bölme önerisi (G58): bağlam (yalnız yollar, gizli dosya dışı, sınır), yanıt ayrıştırma (uydurma yol, tekrar, dağıtılmayan), istem, pa | [[actions/git-github|git-github]] |
| `commit-type.test.cjs` | Commit türü/şablon, dal karşılaştırma yardımcıları ve terminal arama saf işlevleri (vite.ssrLoadModule). | [[actions/git-github|git-github]], [[actions/terminal|terminal]] |
| `completion-schedule.test.cjs` | TypeScript 7'nin JS API'si yok: modül, projedeki Vite'ın dönüştürücüsüyle (oxc) JS'e çevrilip yüklenir. | [[actions/ai-assistant|ai-assistant]] |
| `completion-shape.test.cjs` | AI tamamlama öneri şekillendirme testleri (dil kuralları: girinti, kapsam sonu, çakışan kapanışlar, biçim). | [[actions/ai-assistant|ai-assistant]] |
| `composer-picker.test.cjs` | Sohbet girişi "/" ve "@" seçicisi: tetikleyici algılama, süzme, yerleştirme, bahsetme ipucu. | [[actions/ai-assistant|ai-assistant]] |
| `confirm-dialog.test.cjs` | Uygulama içi onay penceresi (window.confirm yerine): src/components/ConfirmDialog.tsx + taşınan çağrılar + 8 dil. | [[actions/ai-assistant|ai-assistant]], [[actions/ui-design|ui-design]] |
| `conflict-ai.test.cjs` | Çakışma çözümü önerisi (G55): bağlam (gizli dosya/sır koruması), model yanıtı ayrıştırma, istem, bileşen bağlantısı, 8 dil. | [[actions/git-github|git-github]] |
| `connectors.test.cjs` | Bağlayıcılar sayfası: katalog bütünlüğü, yapılandırma ekleme/çıkarma (saf mantık), 8 dil ve bağlantılar. | [[actions/mcp|mcp]] |
| `context-mentions.test.cjs` | Sohbet @-bağlam anmaları: @diff / @errors / @selection / @klasör (src/services/contextMentions.ts, composerPicker.ts) + git diff süzgeci. | [[actions/ai-assistant|ai-assistant]] |
| `context-meter.test.cjs` | Bağlam penceresi göstergesi: electron/ai/model-info.cjs (ağsız, sahte fetch) + src/services/contextMeter.ts + bağlantılar. | [[actions/ai-assistant|ai-assistant]] |
| `context-sets.test.cjs` | Bağlam setleri (G24): src/services/contextSets.ts + /ctx komutları. Çalıştırma: node scripts/tests/context-sets.test.cjs | [[actions/ai-assistant|ai-assistant]] |
| `context-suggest.test.cjs` | Akıllı bağlam seçici (G21): src/services/contextSuggest.ts + çip bağlantısı. Çalıştırma: node scripts/tests/context-suggest.test.cjs | [[actions/ai-assistant|ai-assistant]] |
| `coverage-gaps.test.cjs` | Kapsam boşluğu avcısı (G49): src/services/coverageGaps.ts + Test sekmesi bağlantısı. Çalıştırma: node scripts/tests/coverage-gaps.test.cjs | [[actions/testing|testing]] |
| `coverage-report.test.cjs` | scripts/coverage-report.mjs saf işlevleri: V8 aralıklarını bayt maskesine uygular, özetler (E4). | [[actions/audit|audit]] |
| `cpu-profile.test.cjs` | CPU profil yorumlayıcı (G53): src/services/cpuProfile.ts + görünüm bağlantısı. Çalıştırma: node scripts/tests/cpu-profile.test.cjs | [[actions/data-viewers|data-viewers]] |
| `crash-ask.test.cjs` | Çökme günlüğü analizi (G51): src/services/crashAsk.ts + ai-prompts 'crash-log' + Ayarlar bağlantısı. Çalıştırma: node scripts/tests/crash-as | [[actions/ai-assistant|ai-assistant]] |
| `crashlog.test.cjs` | Yerel çökme günlüğü testi (electron/app/crashlog.cjs): temizleme (KVKK), saklama sınırları, oturum başına rapor limiti, bozuk dosya. | [[actions/monitoring|monitoring]], [[actions/qa-automation|qa-automation]] |
| `customizations.test.cjs` | Özelleştirmeler penceresi testi: saf ayrıştırıcılar (customizations.ts) derlenip çalıştırılır; tarama sahte bir electronAPI ile denenir; | [[actions/ai-assistant|ai-assistant]] |
| `data-flow-summary.test.cjs` | Gizlilik "veri akışı özeti" (21.12.2026): metinler 8 dilde, her satırın açık/kapalı çifti var, bağlı ayarlar şemada ve varsayılanlar doğru. | [[actions/security-kvkk|security-kvkk]] |
| `db-history.test.cjs` | SQLite sorgu geçmişi (src/services/dbHistory.ts): saf mantık, yalnız bellek. | [[actions/sqlite-viewer|sqlite-viewer]] |
| `debug-ai.test.cjs` | Hata ayıklama/test yapay zekâ açıklaması, izleme yardımcıları, bölüm durumu ve ai:explain işleyicisi testi. | [[actions/debugging|debugging]] |
| `debug-bp.test.cjs` | electron/dev/debug-bp.cjs: koşullu kesme noktası ve günlük noktası (HD1). | [[actions/debugging|debugging]] |
| `debug.test.cjs` | Hata ayıklayıcı testleri: gerçek bir Node sürecine bağlanır (V8 Inspector). Kesme noktası, değişkenler, adım adım, ifade, çıktı, güvenlik. | [[actions/debugging|debugging]] |
| `dep-audit.test.cjs` | Bağımlılık taraması yorumu (G52): src/services/depAudit.ts (ayrıştırma, bağlam, ajan istemi), IPC onay koşulu, arayüz, 8 dil. Çalıştırma: no | [[actions/ai-assistant|ai-assistant]] |
| `deps.test.cjs` | Bağımlılık otopilotu saf fonksiyon testleri (scripts/dep-update.mjs). Çalıştırma: node scripts/tests/deps.test.cjs | [[actions/ci-cd|ci-cd]] |
| `devcontainer.test.cjs` | Dev Container testleri: JSONC, güvenli alt küme, komut kurma (enjeksiyon), üretim, bağlantılar, 8 dil. | [[actions/devcontainer|devcontainer]] |
| `diagram-export.test.cjs` | Diyagram dışa aktarma (src/services/diagramExport.ts saf işlevleri) ve MermaidBlock bağı. | [[actions/preview|preview]] |
| `dir-hygiene.test.cjs` | Dizin hijyeni (scripts/vault.mjs dirHygiene): bağlanmayan tuval/Base/ek ve yalnız .gitkeep taşıyan klasör, geçici git deposunda. | [[actions/obsidian|obsidian]] |
| `disk-usage.test.cjs` | electron/app/disk-usage.cjs (PF5): sabit klasör listesi, yalnız etiket+bayt, sembolik bağ izlenmez, sınırlar. | [[actions/monitoring|monitoring]] |
| `doc-audit.test.cjs` | Belge doğruluk denetimi (yalnız okur): (E1) aksiyon/ayrıntı/beyin notlarında anılan kod yolları ve `npm run` adları gerçekten var; | [[actions/obsidian|obsidian]] |
| `doc-gen.test.cjs` | Belge yorumu üretici (G36): inlineEdit hazır talimatı + editör eylemi + kart otomatik çalıştırma. Çalıştırma: node scripts/tests/doc-gen.tes | [[actions/ai-assistant|ai-assistant]] |
| `doc-secrets.test.cjs` | Belge gizli bilgi taraması (scripts/doc-secrets.mjs). Sahte anahtarlar ÇALIŞMA ANINDA kurulur (gitleaks kaynakta gerçek kalıp görmesin). | [[actions/security-kvkk|security-kvkk]] |
| `docker-deps-sync.test.cjs` | Docker imajı bağımlılık kilidi: server/deploy/package.json sürümleri kök package.json ile aynı kalmalı, imaj digest'e sabitlenmiş olmalı, .d | [[actions/sync-deploy|sync-deploy]] |
| `docsync.test.cjs` | doc-sync README kapısı testi (scripts/doc-sync.mjs check): CHANGELOG'a [feat]/[breaking]/[security] maddesi eklenince README.md de beklenir; | [[actions/doc-sync|doc-sync]] |
| `doctor.test.cjs` | scripts/doctor.mjs: saf denetim işlevleri ve gizli değer sızdırmama (GD2). | [[actions/audit|audit]] |
| `draft-notes.test.cjs` | Devir/karar notu taslağı (scripts/draft-notes.mjs): alan eşlemesi, taslak içeriği (yalnız yol; içerik uydurma yok), yer tutucu denetimi, | [[actions/obsidian|obsidian]] |
| `e2e-live.test.cjs` | npm run e2e:live (scripts/e2e-live.cjs): kendisi koşmaz (Electron gerekir); güvenlik ve düzen özellikleri kaynak üzerinden kilitlenir. | [[actions/qa-automation|qa-automation]] |
| `editor-dispose.test.cjs` | Monaco addCommand/addAction kayıtları editörle birlikte bırakılmalı: aksi halde her sekme global CommandsRegistry'de ayrık DOM tutar (30.12. | [[actions/performance|performance]] |
| `editor-explorer.test.cjs` | Editör + gezgin üçüncü tur: gezgin tür süzgeci, sekme grupları, "Kaydedilmedi" işaretinin geri alınca kalkması, girinti çevirme geri alma, | [[actions/editor-tools|editor-tools]], [[actions/explorer|explorer]], [[actions/search-palette|search-palette]] |
| `editor-menus.test.cjs` | Editör: sekme bağlam menüsü (toplu kapatma, yol kopyalama), girinti göstergesi menüsü ve satır/metin dönüştürme komutları. | [[actions/editor-tools|editor-tools]] |
| `editor-nav4.test.cjs` | Editör + gezgin dördüncü tur: değişen dosya gezintisi (izlenmeyen klasör, alt klasör öneki), sekme grubu klasör kapsamı + "mevcut sekmeleri  | [[actions/editor-tools|editor-tools]] |
| `editorconfig.test.cjs` | src/services/editorConfig.ts: .editorconfig ayrıştırma, glob eşleme ve öncelik (ED3). | [[actions/editor-tools|editor-tools]] |
| `egress.test.cjs` | Dış istek (KVKK) envanteri bekçisi (scripts/egress-scan.mjs): koddaki https konakları docs/brain/details/security-dis-istekler.md ile eşleşm | [[actions/security-kvkk|security-kvkk]] |
| `electron-hardening.test.cjs` | Electron sertleştirme denetimi (statik, modül çalıştırılmaz): güvenlik ayarları gevşetilirse CI kırmızı olur. | [[actions/security-kvkk|security-kvkk]] |
| `electron-layout.test.cjs` | Electron dosya düzeni testi: giriş dosyaları (main, preload) kökte, modüller electron/<konu>/ altında; paketleme listesi hepsini kapsar. | [[actions/brain-maintenance|brain-maintenance]] |
| `electron-misc.test.cjs` | Ana süreç saf mantık testleri (T-01): electron-search (arama/değiştirme sınırları), electron-ext (JSONC, semver, VSIX/ZIP), | [[actions/security-kvkk|security-kvkk]] |
| `env-check.test.cjs` | electron/app/env-check.cjs + src/services/envReport.ts (PR7): sabit komutlar, sürüm ayrıştırma, yolsuz rapor. | [[actions/monitoring|monitoring]] |
| `env-mask.test.cjs` | .env değer maskesi (G73): src/services/envMask.ts — aralık hesabı, dosya adı tanıma, açma/kapama, Monaco bağlama. | [[actions/editor-tools|editor-tools]] |
| `environments.test.cjs` | Ortam menüsü (Bu bilgisayar / Bulut / GitHub / Tünel / WSL / SSH) ve sol şerit açılır bölümleri testi. | [[actions/ai-assistant|ai-assistant]] |
| `error-loop.test.cjs` | Hata döngüsü bekçisi (scripts/error-loop.mjs): başarısızlık tespiti, kararlı imza, pencere/sayaç, KVKK (komut diske yazılmaz), hook bağı. | [[actions/doc-sync|doc-sync]] |
| `evals.test.cjs` | Ajan değerlendirme koşucusu (G76): electron/ai/evals.cjs (gerçek geçici klasör), IPC güvenliği, arayüz, 8 dil. Çalıştırma: node scripts/test | [[actions/agent-board|agent-board]] |
| `explorer-smart.test.cjs` | Gezgin akıllı algoritma testleri: bulanık eşleşme, frecency geçmişi, öneri motoru, yerel kalıcılık. Vite SSR ile gerçek .ts yüklenir. | [[actions/explorer|explorer]] |
| `expr-history.test.cjs` | HD2: konsol ifade geçmişi (yalnız bellek) ve sayfalı değişken ağacı bağlantıları. | [[actions/debugging|debugging]] |
| `ext-agent-tools.test.cjs` | Eklenti ajan araçları (G61): manifest doğrulama, işçi (Worker) ucu, ana süreç kaydı/onay/çıktı, profiller, 8 dil. Çalıştırma: node scripts/t | [[actions/extensions|extensions]] |
| `ext-api-tuning.test.cjs` | Eklenti API ikinci tur: bellek eşiği ayarı, "yavaş" yok-say listesi, eklenti şablonu (nova-ext init), workspace.search. | [[actions/extensions|extensions]] |
| `ext-health-summary.test.cjs` | Eklenti sağlık özeti (durum komutu): çalışma süresi biçimi, izin özeti, host sayaçları ve durum satırı bağı. | [[actions/extensions|extensions]] |
| `ext-sandbox-host.test.cjs` | Yerel eklenti çalışma ortamı: ANA SÜREÇ tarafı (electron/workspace/ext-sandbox.cjs) birim testi + arayüz/belge sabitleri. | [[actions/extensions|extensions]], [[actions/security-kvkk|security-kvkk]] |
| `ext-sandbox.test.cjs` | Eklenti API politika katmanı (src/services/extSandboxPolicy.ts) saldırı senaryoları + tasarım notu / kaynak koruması. | [[actions/extensions|extensions]], [[actions/security-kvkk|security-kvkk]] |
| `ext-search-modes.test.cjs` | workspace.search seçenekleri: regex, büyük/küçük harf, tam kelime ve dosya adı kipi. | [[actions/extensions|extensions]] |
| `ext-signature.test.cjs` | Eklenti imzası: doğrulama çekirdeği (electron/workspace/ext-signature.cjs), yerel TOFU + yerel değişiklik tespiti (ext-sandbox.cjs), | [[actions/extensions|extensions]] |
| `extensions.test.cjs` | Eklenti mağazası çekirdeği (electron/workspace/ext.cjs): VSIX (ZIP) ayrıştırma, tema yükleme güvenlik sınırları, JSONC, SemVer; ve | [[actions/extensions|extensions]] |
| `external-url.test.cjs` | electron/security/external-url.cjs: dış bağlantı doğrulaması (yalnız https, kimlik bilgisi yok, ana makine listesi, normalleştirme). | [[actions/security-kvkk|security-kvkk]] |
| `extra-languages.test.cjs` | src/services/extraLanguages.ts: TOML/Zig/KDL hafif renklendirme (DL6) ve dil eşlemesi. | [[actions/editor-tools|editor-tools]] |
| `file-ops.test.cjs` | Gezgin dosya oluşturma/silme (src/services/fileOps.ts): yol kurma, sekme eşleme, hata yolları, çöp kutusu → kalıcı silme onayı. | [[actions/explorer|explorer]] |
| `file-tree-utils.test.cjs` | Dosya ağacı yardımcıları (src/services/fileTreeUtils.ts, App.tsx'ten taşındı): bulma, düzleştirme, derinlik koruması, App bağı. | [[actions/explorer|explorer]] |
| `file-undo.test.cjs` | Gezgin geri alma (src/services/fileUndo.ts): yığın sınırı, ters işlem planı, kaynak bağları, 8 dilli metinler. | [[actions/explorer|explorer]] |
| `fold-commands.test.cjs` | Katlama komutları (ED2): palet girdileri Monaco'nun gerçekte tanımladığı eylem kimliklerine bağlı olmalı. | [[actions/editor-tools|editor-tools]] |
| `format-ext.test.cjs` | electron/dev/format-ext.cjs: harici biçimlendirici (DL2b) güvenlik sınırları. | [[actions/editor-tools|editor-tools]] |
| `formatter.test.cjs` | Prettier biçimlendirici servisi testi (saf modül, Vite SSR yükleyicisiyle). Çalıştırma: node scripts/tests/formatter.test.cjs | [[actions/settings|settings]] |
| `from-comment.test.cjs` | Yorumdan kod üretme (G33): inlineEdit hazır talimatı + yorum satırı tespiti + editör eylemi. Çalıştırma: node scripts/tests/from-comment.tes | [[actions/ai-assistant|ai-assistant]] |
| `fs-handlers.test.cjs` | Dosya sistemi IPC işleyicileri testleri (electron-main.cjs: fs:*, app:reveal, dialog:openFiles, dialog:openFolder). | [[actions/explorer|explorer]] |
| `fuzz-parsers.test.cjs` | Tohumlu fuzz testi (Scorecard Fuzzing, G): kullanıcı dosyasını işleyen ayrıştırıcılar bozuk/rastgele girdide ÇÖKMEZ, TAKILMAZ ve her zaman t | [[actions/data-viewers|data-viewers]] |
| `fuzz-security.test.cjs` | Tohumlu fuzz testi (güvenlik sınırları): dış adres doğrulayıcı (safeHttpsUrl) ve çalışma klasörü yol korumaları (createGuards) rastgele/bozu | [[actions/security-kvkk|security-kvkk]] |
| `git-branchops.test.cjs` | Dalı yayınla, revert ve cherry-pick testleri: gerçek git, geçici dizinler, yerel "uzak" (bare) depo; Electron ipcMain taklit edilir. | [[actions/git-github|git-github]], [[actions/source-control|source-control]] |
| `git-commitall.test.cjs` | Sahnelemeden commit (git:commitAll) testleri: gerçek git (geçici dizin); Electron ipcMain taklit edilir. | [[actions/git-github|git-github]] |
| `git-compare.test.cjs` | Dal karşılaştırma (git:compare), ortak atadan fark (git:diffFile base) ve commit şablonu (git:commitTemplate) testleri: | [[actions/git-github|git-github]] |
| `git-conflicts.test.cjs` | Çakışma çözücü testleri: saf yardımcılar + gerçek git ile uçtan uca (merge, cherry-pick, revert, stash apply). | [[actions/git-github|git-github]] |
| `git-gutter.test.cjs` | Fark editörü satır seçimi (kenar çubuğu), sayfalı satır listesi, ortak onay penceresi, çakışma çözücü arayüzü: jsdom'suz SSR + saf mantık +  | [[actions/git-github|git-github]] |
| `git-history-ui.test.cjs` | Git geçmişi arayüzü: pencereleme hesabı (sanallaştırma), iki sürüm seçimi, stash adı eşliği, metinler (8 dil) ve kablolama. | [[actions/git-github|git-github]] |
| `git-history.test.cjs` | Git geçmişi: dal/etiket süzgeci, commit arama (güvenli parametreler), iki sürüm farkı, stash yeniden adlandırma/izlenmeyen fark ve bisect re | [[actions/git-github|git-github]] |
| `git-hooks-list.test.cjs` | git:hooks (GT8): salt okunur kanca listesi — gerçek git, geçici depo; Electron ipcMain taklit edilir. | [[actions/source-control|source-control]] |
| `git-hunks.test.cjs` | Blok (hunk) bazlı sahneleme testleri: saf mantık + gerçek git (geçici dizin); Electron ipcMain taklit edilir. | [[actions/git-github|git-github]], [[actions/source-control|source-control]] |
| `git-lines.test.cjs` | Satır bazlı sahneleme/geri alma testleri: saf yama üretimi + gerçek git (git apply --check) ile uçtan uca. | [[actions/git-github|git-github]] |
| `git-local-ui.test.cjs` | Yerel Git arayüz bağlantıları: oturumsuz panel, uzak eylemlerin kapalı sayılması, geçmiş sayfalama, satır seçimi ve HEAD karşılaştırma kablo | [[actions/git-github|git-github]] |
| `git-numstat.test.cjs` | git:numstat sözleşme testi: dosya başına eklenen/silinen satır, izlenmeyen dosya satır sayısı, gizli dosya ve ikili dosya atlanır. | [[actions/git-github|git-github]] |
| `git-paging.test.cjs` | Büyük blok için sayfalı satır listesi (git:hunkLines) ve yeni dosya sahnelemede yürütme biti (100755) testleri: gerçek git. | [[actions/git-github|git-github]] |
| `git-primary.test.cjs` | Git ana düğmesi ("akıllı düğme") testleri: karar tablosu (tüm girdi kombinasyonları), gerçek akış, bileşen çıktısı, CSS ve panel bağlantısı. | [[actions/git-github|git-github]] |
| `git-rebase-ui.test.cjs` | Etkileşimli rebase arayüz mantığı (src/services/gitRebase.ts) ve panel bağlantıları. | [[actions/git-github|git-github]] |
| `git-rebase.test.cjs` | Etkileşimli rebase: saf modül (electron/git/rebase.cjs) + gerçek git ile IPC (git:rebaseList / git:rebaseRun). | [[actions/git-github|git-github]] |
| `git-scope.test.cjs` | Git IPC sınıflandırması: yerel kanallar GitHub oturumu istemez, uzak (kimlik doğrulamalı) kanallar ister. | [[actions/git-github|git-github]] |
| `git-stash-partial.test.cjs` | git:stashPush parça seçmeli (GT4): gerçek git, geçici depo; yalnız verilen dosya saklanır, yol doğrulaması çalışır. | [[actions/source-control|source-control]] |
| `git-submodules.test.cjs` | GT9: alt modül durumu ve LFS kalıpları — saf ayrıştırıcılar + git:submodules (gerçek git, gerçek alt modül). | [[actions/git-github|git-github]] |
| `git-ui-actions.test.cjs` | Git panelindeki yeni eylemlerin (dalı yayınla, görünür merge, revert, cherry-pick) arayüz bağlantısı, hata iletileri ve 8 dil testi. | [[actions/git-github|git-github]], [[actions/source-control|source-control]] |
| `git-whole.test.cjs` | Yeni / silinen / izlenmeyen dosyada satır seçimi + satır sonu uyarısı: saf yardımcılar ve gerçek git ile uçtan uca. | [[actions/git-github|git-github]] |
| `git-worktree-ui.test.cjs` | Çalışma ağacı arayüzü: yardımcılar (src/services/gitWorktree.ts) ve GitPanel/GitWorktreePanel bağı. | [[actions/git-github|git-github]] |
| `git-worktree.test.cjs` | Git çalışma ağaçları: ayrıştırıcı/doğrulayıcı (electron/git/worktree.cjs) + gerçek git ile IPC (list/add/remove) + sınıflandırma (yerel kana | [[actions/git-github|git-github]] |
| `git.test.cjs` | Git modülü testleri: gerçek git + geçici dizin; Electron ipcMain taklit edilir. | [[actions/git-github|git-github]], [[actions/source-control|source-control]] |
| `github-pr.test.cjs` | GitHub PR paneli: electron/git/github-pr.cjs biçimlendirici (ağsız) + IPC/arayüz bağlantıları. | [[actions/git-github|git-github]] |
| `github.test.cjs` | GitHub modülü testleri (electron/git/github.cjs): cihaz akışı (Device Flow), token saklama ve geri yükleme, yenileme, | [[actions/git-github|git-github]] |
| `graph-views.test.cjs` | Grafik görünümleri (scripts/vault.mjs): süzgeç kitaplığı, göreve göre odak seti, karar arşivi süzgeçleri, renk grubu kontrastı/ayrışması. | [[actions/obsidian|obsidian]] |
| `habits.test.cjs` | Akıllı karşılama alışkanlık modeli testi (src/services/habits.ts): frecency, Markov, gün saati, öneri, bilgi kartları, | [[actions/ai-assistant|ai-assistant]] |
| `help-a11y.test.cjs` | Yardım ve erişilebilirlik: kısayol hızlı başvurusu, "Başlarken" listesi, ekran okuyucu duyuruları, yüksek kontrast CSS. | [[actions/shortcuts|shortcuts]], [[actions/smart-welcome|smart-welcome]], [[actions/ui-design|ui-design]] |
| `help-links.test.cjs` | src/services/helpLinks.ts: Yardım menüsü wiki kısayolları (BS5) — tr/az Türkçe, diğer diller İngilizce sayfa; sayfalar gerçekten var. | [[actions/wiki|wiki]] |
| `hex-view.test.cjs` | Hex görünümü (GR7): ana süreç bayt okuyucusu (sınırlar, yalnız dosya), biçimleyici ve IPC yol kuralları. | [[actions/data-viewers|data-viewers]] |
| `history-filter.test.cjs` | Ajan geçmişi araması (src/services/historyFilter.ts): sözcük VE, büyük/küçük harf, Türkçe İ, boş sorgu, arayüz bağı, 8 dil. | [[actions/agent-board|agent-board]] |
| `history-source.test.cjs` | Yerel geçmiş kaynak etiketi (G68): sürümün yerine geçen değişikliği kullanıcı / ajan / silme olarak etiketler; ajan yazması anlık görüntü al | [[actions/text-buffer|text-buffer]] |
| `history.test.cjs` | Yerel geçmiş (electron/workspace/history.cjs) ve .gitignore eşleyici (electron/git/gitignore.cjs) saf mantık testleri. | [[actions/text-buffer|text-buffer]] |
| `http-client.test.cjs` | .http istemcisi testleri: ayrıştırıcı (src/services/httpFile.ts) ve ana süreç modülü (electron/dev/http-client.cjs). | [[actions/http-client|http-client]] |
| `i18n-chunks.test.cjs` | Açılış paketi koruması: App.tsx'in statik içe aktardığı sözlükler vite.config.mts'teki "i18n" (açılış) parçasında olmalı; | [[actions/i18n|i18n]] |
| `i18n-split.test.cjs` | Dil başına i18n parçalama eşdeğerlik testi (scripts/vite-i18n-split.mjs, src/i18n/uiText.ts çalışma zamanı). | [[actions/i18n|i18n]], [[actions/performance|performance]] |
| `i18n.test.cjs` | i18n eksiksizlik testi (T-03): 6 uiText sözlüğünde 8 dil dolu mu, şüpheli aynı metinler, kullanılmayan anahtarlar (uyarı), AI rıza/güven kar | [[actions/i18n|i18n]] |
| `injection-scan.test.cjs` | Prompt-enjeksiyon uyarısı (G15): electron/ai/injection-scan.cjs + ai.cjs döngü bağlantısı. Çalıştırma: node scripts/tests/injection-scan.tes | [[actions/ai-assistant|ai-assistant]] |
| `inline-edit.test.cjs` | Satır içi düzenleme (G31): src/services/inlineEdit.ts, ai-prompts 'code-edit', EditorArea/InlineEditCard bağlantıları. Çalıştırma: node scri | [[actions/ai-assistant|ai-assistant]] |
| `install-scripts.test.cjs` | Tedarik zinciri (PROJE-YOL-HARITASI C5): kurulum betiği taşıyan paketler scripts/install-scripts-baseline.json'da NEDENİYLE kayıtlı olmalı. | [[actions/security-kvkk|security-kvkk]] |
| `ipc-contract.test.cjs` | IPC kanal sözleşmesi testi (statik metin taraması, modül çalıştırılmaz). | [[actions/security-kvkk|security-kvkk]] |
| `ipc-guard.test.cjs` | IPC gönderen doğrulaması testi (electron/security/ipc-guard.cjs): ana çerçeve kabul, alt çerçeve/başka pencere/yabancı adres ret. | [[actions/security-kvkk|security-kvkk]] |
| `ipc-input-report.test.cjs` | ipc-input-report.mjs sınıflandırıcısı (saf): argüman, doğrulama işareti ve yol doğrulayıcısı tespiti. | [[actions/security-kvkk|security-kvkk]] |
| `issue-branch.test.cjs` | GT11: issue'dan dal adı, PR gövdesine atıf ve issue listesi normalleştirme. | [[actions/git-github|git-github]] |
| `json-index.test.cjs` | Büyük JSON akışlı dizin testleri (electron/workspace/json-index.cjs + viewer-io.cjs): doğruluk (JSON.parse ile karşılaştırma), parça sınırı, | [[actions/data-viewers|data-viewers]] |
| `json-stream-goto.test.cjs` | Akışlı JSON "yola git" (src/services/jsonStream.ts parseJumpPath/findChild) ve JsonStreamView bağlantıları. | [[actions/data-viewers|data-viewers]] |
| `json-stream-search.test.cjs` | Akışlı JSON anahtar/değer araması (src/services/jsonStream.ts matchesQuery/searchStream) ve görünüm bağlantısı. | [[actions/data-viewers|data-viewers]] |
| `karar.test.cjs` | scripts/karar.mjs: karar günlüğü arama ve yol eşleme (saf işlevler) + gerçek günlükte duman testi. | [[actions/obsidian|obsidian]] |
| `kasa-araclar.test.cjs` | Kasa araçları (Dalga 11): iskele sihirbazı (E8), yıllık arşiv (S2), karar etiketi (P7), STATE'ten taşınan katalog belgeleri (P5/D4/D5), KVKK | [[actions/obsidian|obsidian]] |
| `kasa-bekci.test.cjs` | Kasa bekçisi (scripts/kasa-bekci.mjs + .github/workflows/kasa-bekci.yml): karar yaşlanması, bölme taslağı, rapor, iş akışı. | [[actions/obsidian|obsidian]] |
| `kasa-sema.test.cjs` | Kasa ön yazı şeması (scripts/kasa-sema.mjs, F1–F7): değer doğrulama, yasak kişi alanları, toplu ekleme (deneme), doğrulama tarihi, gerçek ka | [[actions/obsidian|obsidian]] |
| `kasa-split.test.cjs` | scripts/kasa-split.mjs applySplit: bölüm gövdesi aynen taşınır, ana notta başlık + işaretçi kalır, ayrıntı notu parent ön yazısı alır. | [[actions/obsidian|obsidian]] |
| `kasa-stil.test.cjs` | Proje beyni iyileştirmeleri (Dalga 7): aksiyon özeti çıtası (P2), bağlam bütçesi (P3), beyin komutu (P4), sayı tutarlılığı (P8), Açık: uyarı | [[actions/obsidian|obsidian]] |
| `kasa-yol-haritasi.test.cjs` | docs/brain/KASA-YOL-HARITASI.md biçimi: kimlikler tekil ve sıralı dalgalarda, her madde efor ve risk taşır, çift köşeli örnek yok, günlük ta | [[actions/obsidian|obsidian]] |
| `katalog.test.cjs` | Üretilen katalog belgeleri (scripts/katalog.mjs, Dalga 6): güncel, eksiksiz, deterministik, gizli bilgi yok, i18n/analitik/lisans bulguları  | [[actions/obsidian|obsidian]] |
| `keybinding-presets.test.cjs` | Klavye ön ayarları (src/services/keybindings.ts): her ön ayar geçerli, kendi içinde çakışmasız, sabit tuşlara dokunmaz; arayüz bağı. | [[actions/shortcuts|shortcuts]] |
| `keybindings.test.cjs` | Kısayol özelleştirme (F-04) ve bölünmüş editör mantığı (F-03) testleri: saf modüller Vite SSR yükleyicisiyle çalışır. | [[actions/settings|settings]], [[actions/shortcuts|shortcuts]] |
| `keymap-io.test.cjs` | src/services/keymapIo.ts (KS8): kısayol haritası dışa/içe aktarma, içe aktarmada süzme. | [[actions/shortcuts|shortcuts]] |
| `layout-menu.test.cjs` | "Düzeni özelleştir" penceresi (VS Code benzeri): statik sözleşme + 8 dil + ayar şeması. | [[actions/ui-design|ui-design]] |
| `lessons.test.cjs` | Başarısız oturumdan ders (G9): src/services/lessons.ts, ana süreç appendLesson (gerçek geçici klasör), IPC onay koşulu, arayüz bağlantısı, 8 | [[actions/ai-assistant|ai-assistant]] |
| `library.test.cjs` | Referans kitaplık (G25): electron/ai/library.cjs (gerçek geçici klasör), IPC güvenliği, @library bağlantısı, 8 dil. Çalıştırma: node scripts | [[actions/ai-assistant|ai-assistant]] |
| `line-why.test.cjs` | Commit geçmişi soru-cevap (G56): src/services/lineWhy.ts + istem + kart/menü bağlantıları. Çalıştırma: node scripts/tests/line-why.test.cjs | [[actions/ai-assistant|ai-assistant]] |
| `lint.test.cjs` | Biome lint kapısı (PROJE-YOL-HARITASI E2): hata düzeyi kural 0; React kural uyarıları scripts/lint-baseline.json tabanını aşmaz. | [[actions/audit|audit]] |
| `local-data.test.cjs` | src/services/localData.ts: yerel veri listele/dışa aktar/temizle (GV2). | [[actions/security-kvkk|security-kvkk]] |
| `local-store.test.cjs` | src/services/localStore.ts: istisnasız okuma/yazma (G4). Node'un yerel .ts desteğiyle doğrudan içe aktarılır. | [[actions/security-kvkk|security-kvkk]] |
| `location-picker.test.cjs` | Konum sekmesi (Bu bilgisayar / klasör) sözleşme testi: 8 dil, ana süreç yetki kontrolleri, preload köprüsü, App/AgentApp bağlantısı, erişile | [[actions/ui-design|ui-design]] |
| `log-language.test.cjs` | src/services/logLanguage.ts: .log renklendirme kuralları (GR9) ve dil eşlemesi. | [[actions/editor-tools|editor-tools]] |
| `lsp-rename.test.cjs` | Çalışma alanı yeniden adlandırma önizlemesi: electron/dev/lsp-edit.cjs (WorkspaceEdit süzgeci) + src/services/lspRename.ts (uygulama/önizlem | [[actions/editor-tools|editor-tools]] |
| `lsp.test.cjs` | Dil sunucusu köprüsü testleri: güvenlik (proje içi program çalıştırılmaz), doğrulama ve (PATH'te pyright varsa) gerçek bir sunucuyla | [[actions/lsp|lsp]] |
| `main-csp.test.cjs` | Ana pencere CSP'si (index.html): görsel kaynağı yalnız bilinen konaklar; düz `https:` ve joker yok; temel kilitler yerinde. | [[actions/security-kvkk|security-kvkk]] |
| `mcp-diagnose.test.cjs` | MCP ayrıntılı kenar çubuğu ve sohbet seçicisi testleri: | [[actions/mcp|mcp]] |
| `mcp-host.test.cjs` | NovaCode'u MCP sunucusu olarak açan modül testleri: kapalı varsayılan, token/Host/Origin korumaları, hız ve boyut sınırı, | [[actions/mcp|mcp]] |
| `mcp-ide-server.test.cjs` | Yerel MCP sunucusu (G60): loopback + belirteç + salt okunur, gizli dosya/kök dışı yok, Origin/Host denetimi, IPC onayı. Çalıştırma: node scr | [[actions/mcp|mcp]] |
| `mcp-linked.test.cjs` | "Gerçekten bağlı" kuralı ve ortak düzenleme imleç etiketi: girişsiz OAuth sunucusu bağlı sayılmaz, gelen ad CSS'e doğrulanmadan yazılmaz. | [[actions/mcp|mcp]] |
| `mcp-market.test.cjs` | Eklenti pazaryeri (electron/mcp/mcp-market.cjs): sahte fetch ile doğrulama, güvenlik ve çözümleme. Çalıştırma: node scripts/tests/mcp-market | [[actions/mcp|mcp]] |
| `mcp-oauth.test.cjs` | MCP OAuth testleri: 401 → keşif → dinamik kayıt → PKCE yetki kodu akışı → token → yenileme → çıkış; durum/PKCE doğrulaması, | [[actions/mcp|mcp]] |
| `mcp-session-allow.test.cjs` | Ajan MCP araç çağrısı: "bu oturumda bu araca izin ver" (oturum + sunucu + araç başına, bellekte, yıkıcı araçlara yok). | [[actions/mcp|mcp]] |
| `mcp-sidebar.test.cjs` | MCP hızlı kenar çubuğu testleri: özet/rozet/hızlı eylem mantığı, dış depo (abonelik, hata dayanıklılığı), panel ve simge çıktısı, | [[actions/mcp|mcp]] |
| `mcp-template.test.cjs` | MCP kaynak şablonu (RFC 6570 sade alt küme) ve yerel görsel model seçimi testleri. | [[actions/mcp|mcp]] |
| `mcp-tool-policy.test.cjs` | MCP araç izin matrisi (G59): kapatılan araç ajana verilmez, çağrılsa çalışmaz; yalnız kısıtlar, onayı gevşetmez; kalıcıdır. | [[actions/mcp|mcp]] |
| `mcp-transport.test.cjs` | MCP aktarım dayanıklılığı testleri: Streamable HTTP sunucu kapanıp açılınca ve oturum (Mcp-Session-Id) düşünce otomatik yeniden bağlanma, | [[actions/mcp|mcp]] |
| `mcp-undo.test.cjs` | MCP: kaldırmayı geri alma, bağlanma iptali/aşamaları ve sağlık testi köprüleri. | [[actions/mcp|mcp]] |
| `mcp.test.cjs` | MCP istemci testleri: yapılandırma doğrulama, güven modeli, stdio el sıkışma/araç/sayfalama, hata ve iptal, ortam süzme, | [[actions/mcp|mcp]] |
| `md-blocks.test.cjs` | Markdown önizleme: GFM tablo, görev listesi (salt okunur onay kutusu), kod bloğu "kopyala" düğmesi (src/services/mdBlocks.ts, Markdown.tsx, | [[actions/preview|preview]] |
| `md-export.test.cjs` | Markdown → HTML dışa aktarma (src/services/mdExport.ts): dosya adı, sayfa sarmalayıcı (CSP, kaçış, betik yok), temizleme ayarı, arayüz bağı, | [[actions/preview|preview]] |
| `md-outline.test.cjs` | Markdown içindekiler ve eşzamanlı kaydırma (src/services/mdOutline.ts + Markdown.tsx işaretleri + editorBridge + Preview bağı). | [[actions/preview|preview]] |
| `md-tools.test.cjs` | src/services/mdTools.ts (GR5): içindekiler ve tablo hizalama. | [[actions/preview|preview]] |
| `memory-metrics.test.cjs` | electron/app/memory-metrics.cjs: bellek göstergesi (PF2). | [[actions/monitoring|monitoring]] |
| `memory-soak.test.cjs` | memory-soak.mjs saf yardımcıları: büyüme hesabı ve tavan denetimi. Tarayıcı gerektirmez. | [[actions/performance|performance]] |
| `merge-weights.test.cjs` | scripts/merge-weights.mjs: koşu ağırlıklarının en düşüğü ve parça dengesizliği (saf işlevler + uçtan uca). | [[actions/ci-cd|ci-cd]] |
| `model-compare.test.cjs` | Yanıt karşılaştırma (G42): src/services/modelCompare.ts, 'compare' istemi, panel bağlantısı, 8 dil. Çalıştırma: node scripts/tests/model-com | [[actions/ai-assistant|ai-assistant]] |
| `model-route.test.cjs` | Model yönlendirme (G29): açıklama/özet için ayrı model ayarı; yalnız kurulu ve güvenli adlı model kullanılır, aksi halde otomatik seçim. | [[actions/ai-assistant|ai-assistant]] |
| `named-layouts.test.cjs` | Adlandırılmış düzenler (G67): src/services/namedLayouts.ts saf mantığı + usePanelState/palet bağlantıları + 8 dil. | [[actions/ui-design|ui-design]] |
| `net-log.test.cjs` | electron/security/net-log.cjs: gizlilik panosu ağ sayacı (GV1). Yalnız ana bilgisayar adı; kapsam sınırı arayüzde yazılı. | [[actions/security-kvkk|security-kvkk]] |
| `netguard.test.cjs` | Ağ koruması testleri: özel/yerel adres sınıflandırma (IPv4/IPv6/gömülü), alan adı çözümleme + pinleme (DNS rebinding), | [[actions/security-kvkk|security-kvkk]] |
| `next-edit.test.cjs` | Sonraki düzenleme tahmini (G32): örüntü çıkarma, aday bulma, gürültü eşiği, Monaco bağlantısı, ayar, 8 dil. Çalıştırma: node scripts/tests/n | [[actions/editor-tools|editor-tools]] |
| `not-dogrula.test.cjs` | "doğrulandı" işareti: yazım biçimi, tekrar çalıştırma, vault bloğunu bozmama, bekçinin bayatlık sayacına etkisi, sahip kontrolü saf işlevler | [[actions/obsidian|obsidian]] |
| `notebook.test.cjs` | Notebook testleri: model (src/services/notebook.ts) ve Python çekirdeği (electron/dev/notebook-kernel.cjs). | [[actions/notebook|notebook]] |
| `obsidian.test.cjs` | Obsidian kasası testi (scripts/obsidian-check.mjs, .obsidian/ ayarı, brain/doc-sync bağlantı biçimi). Ağ yok; geçici git deposu kullanır. | [[actions/audit|audit]], [[actions/obsidian|obsidian]], [[actions/wiki|wiki]] |
| `ollama-advice.test.cjs` | Yerel model önerileri ve bellek uygunluğu (G39): src/services/ollamaAdvice.ts + ai:systemMemory + Ollama yöneticisi bağlantısı + 8 dil. | [[actions/ai-assistant|ai-assistant]] |
| `ollama-manager.test.cjs` | Ollama model yöneticisi: ana süreç modülü (electron/ai/ollama-manager.cjs, sahte fetch ile), IPC/preload/tip bağları, renderer yardımcıları | [[actions/ai-assistant|ai-assistant]] |
| `open-items.test.cjs` | Açık iş doğrulayıcı testi (scripts/open-items.mjs): koşul ayrıştırma, güvenli yol, doğrulama, tarama durumları, kapatma, durum:add --dogrula | [[actions/doc-sync|doc-sync]] |
| `openapi-spec.test.cjs` | OpenAPI/Swagger önizleme servisi (src/services/openapiSpec.ts): ayrıştırma, özet, örnek üretimi, .http çıktısı, güvenlik sınırları. | [[actions/data-viewers|data-viewers]] |
| `ozellik-listesi.test.cjs` | docs/brain/OZELLIK-IYILESTIRME-LISTESI.md biçim ve tutarlılık denetimi. | [[actions/audit|audit]] |
| `palettes.test.cjs` | Renk temaları testi: her tema geçerli renkler üretir, okunabilirlik (WCAG kontrastı) eşiklerini geçer, şema ile tablo tutarlıdır. | [[actions/ui-design|ui-design]] |
| `panel-layout.test.cjs` | Panel yerleşim kararları (src/services/panelLayout.ts): kenar çubuğu aç/kapat, Zen anlık görüntüsü, YZ düğmesi, sağ panel yerleşimi. | [[actions/explorer|explorer]] |
| `panel-sizes.test.cjs` | usePanelSizes (App.tsx bölmesi, 21.12.2026): anahtarlar ve varsayılanlar eskisiyle AYNI olmalı (kullanıcının kayıtlı boyutları bozulmasın). | [[actions/performance|performance]] |
| `parquet-view.test.cjs` | Parquet önizleme (src/services/parquetInfo.ts + hyparquet): gerçek pyarrow örnekleriyle şema/satır okuma, yardımcılar, bağlantılar. | [[actions/data-viewers|data-viewers]] |
| `partial-edit.test.cjs` | Ajan düzenleme onayında satır satır kabul/ret: ana süreç mantığı (electron/ai/partial-edit.cjs + ai-tools.cjs runTool), IPC temizliği, | [[actions/ai-assistant|ai-assistant]] |
| `paths.test.cjs` | Yol doğrulama testleri (electron/security/paths.cjs): traversal, symlink/junction kaçışı, Windows yolları, env izin listesi. | [[actions/security-kvkk|security-kvkk]] |
| `perf.test.cjs` | Yerel performans izleme testi (electron/app/perf.cjs): işaret, süre, kapalıyken yazmama, atomik yazım, sınır. | [[actions/performance|performance]] |
| `pinned-tabs.test.cjs` | Sabitlenmiş sekmeler (src/services/pinnedTabs.ts): sıralama, sınır, saklama, kapatma koruması ve arayüz bağları (kaynak denetimi). | [[actions/editor-tools|editor-tools]] |
| `plan-board.test.cjs` | Ajan görev panosu (G1): src/services/agentPlan.ts düzenleme/ilerleme mantığı + PlanApproval bağlantısı. Çalıştırma: node scripts/tests/plan- | [[actions/ai-assistant|ai-assistant]] |
| `port-preview.test.cjs` | Port → uygulama içi önizleme (src/services/ports.ts, PortsPanel, App, Preview): olay, yerel adres süzgeci, arayüz bağlantıları. | [[actions/terminal|terminal]] |
| `ports.test.cjs` | Bağlantı noktaları (Ports) testi: çıktı ayrıştırıcıları, saf yardımcılar, gerçek dinleyen port ve sonlandırma kuralları. | [[actions/terminal|terminal]] |
| `power-saver.test.cjs` | Güç tasarrufu modu (PF6): pilde ya da elle açıkken animasyon/geçişler kapanır; yalnız ikili güç durumu okunur. | [[actions/settings|settings]] |
| `pr-summary.test.cjs` | pr-summary.mjs: fark ayrıştırma ve kural tabanlı analiz (saf; ağ, API anahtarı ve LLM yok). | [[actions/autopilot|autopilot]] |
| `pre-push-secrets.test.cjs` | pre-push gizli bilgi kapısı (PROJE-YOL-HARITASI C6): eklenen satırlarda anahtar varsa bulgu verir; değer yazılmaz; testler ve silinen satırl | [[actions/security-kvkk|security-kvkk]] |
| `pre-push.test.cjs` | Push öncesi Obsidian kancası: yalnız tuvalleri etkileyen değişiklikte tetiklenir, varsayılan KAPALI, kırpılma dışındaki hata push'u engellem | [[actions/obsidian|obsidian]] |
| `preload.test.cjs` | Preload testleri (electron-preload.cjs): dinamik yükleme ile köprü yüzeyini denetler (ipc-contract.test.cjs kanal | [[actions/security-kvkk|security-kvkk]] |
| `press-guard.test.cjs` | Basma animasyonu koruması: `motion-press` (:active → scale 0.97) yalnız tek başına basılan öğelerde olmalı. | [[actions/motion|motion]] |
| `preview-assets.test.cjs` | Önizleme varlık önbelleği ve sınırlı paralellik (src/services/previewAssets.ts) + Preview.tsx bağlantıları. Vite SSR ile gerçek .ts çalışır. | [[actions/preview|preview]] |
| `preview-csp.test.cjs` | Önizleme ayrı köken + uygulama CSP testleri (S-01): electron/workspace/preview.cjs saf mantığı ve index.html meta CSP'si. | [[actions/preview|preview]] |
| `preview-url.test.cjs` | Önizleme adres doğrulayıcıları (src/services/previewUrl.ts): bilinen durumlar + tohumlu fuzz (değişmezler). Vite SSR ile gerçek .ts çalışır. | [[actions/preview|preview]] |
| `problem-ask.test.cjs` | Sorunlar paneli "yapay zekâ ile açıkla/düzelt" (src/services/problemAsk.ts, ProblemsPanel.tsx). | [[actions/ai-assistant|ai-assistant]] |
| `product-support.test.cjs` | Ürün/bakım testi: "Sorun bildir" taslak adresi (veri sızıntısı yok, şablonla uyum), "Yenilikler" sessiz rozet mantığı, menü/palet kablolamas | [[actions/updates|updates]] |
| `proje-yol-haritasi.test.cjs` | docs/brain/PROJE-YOL-HARITASI.md biçimi: kimlikler tekil, harf gruplarında kesintisiz, her madde efor/risk taşır, dalga sırası gerçek maddel | [[actions/obsidian|obsidian]] |
| `project-instructions.test.cjs` | Proje yönerge dosyası (NOVA.md > .nova/instructions.md > AGENTS.md): seçim önceliği, sembolik bağ reddi, kırpma, arayüz özeti (içerik dönmez | [[actions/ai-assistant|ai-assistant]] |
| `project-memory.test.cjs` | Çok katmanlı proje hafızası (G22): electron/ai/project-memory.cjs + ai.cjs kancaları. Çalıştırma: node scripts/tests/project-memory.test.cjs | [[actions/ai-assistant|ai-assistant]] |
| `prompt-history.test.cjs` | İstem sürümleme (G78): src/services/promptHistory.ts + PromptLibrary bağlantıları. Çalıştırma: node scripts/tests/prompt-history.test.cjs | [[actions/ai-assistant|ai-assistant]] |
| `prompt-library.test.cjs` | Kayıtlı istem şablonları (src/services/promptLibrary.ts): ad üretme, doğrulama, içe/dışa aktarma, değişken doldurma, arayüz bağı. | [[actions/ai-assistant|ai-assistant]] |
| `pty-release.test.cjs` | electron/terminal/pty.cjs releaseConout: Windows'ta çıkan PTY oturumunun conout worker'ı bırakılır (oturum başına ≈ 11 MB sızıntı, 30.12.202 | [[actions/performance|performance]] |
| `pty.test.cjs` | Gerçek terminal (PTY) testleri: kimlik/kabuk/klasör reddi, gerçek PowerShell oturumu, gerçek Ctrl+C, yeniden boyutlandırma, çıkış. | [[actions/terminal|terminal]] |
| `push-guard.test.cjs` | GT7: ana dala doğrudan push öncesi onay (GitPanel.pushGuarded). Kaynak metni denetler. | [[actions/source-control|source-control]] |
| `py-inspect.test.cjs` | G50 Python: salt okunur denetim (stdlib sarmalayıcı, gerçek python süreci). Python yoksa gerçek kısım atlanır. Çalıştırma: node scripts/test | [[actions/debugging|debugging]] |
| `quick-open-query.test.cjs` | Hızlı aç "dosya:satır[:sütun]" ayrıştırıcısı (src/services/quickOpenQuery.ts), palet bağlantısı ve uiTextExplorerNav sözlüğü (8 dil). | [[actions/search-palette|search-palette]] |
| `radio-nav.test.cjs` | role="radio" grupları için ok tuşlu roving tabindex (src/services/radioNav.ts) + gruplara bağlanması. Çalıştırma: node scripts/tests/radio-n | [[actions/ui-design|ui-design]] |
| `recent-commands.test.cjs` | Son kullanılan paleti komutları (src/services/recentCommands.ts): sıra, yineleme, sınır, bozuk depo, paletin bağlantısı. | [[actions/search-palette|search-palette]] |
| `recent-files.test.cjs` | Son açılan dosyalar (src/services/recentFiles.ts): sıra, yineleme, sınır, listede olmayan yol, depo hatası, paletin bağlantısı. | [[actions/search-palette|search-palette]] |
| `recent-forget.test.cjs` | Son klasörler listesini yönetme (workspace:recent-forget): tek klasörü çıkarma, tümünü temizleme, geçersiz girdi, diske dokunmama. | [[actions/explorer|explorer]] |
| `recent-pins.test.cjs` | src/services/recentPins.ts: son projeleri sabitleme (PR9). | [[actions/smart-welcome|smart-welcome]] |
| `recipes.test.cjs` | Toplu yeniden düzenleme tarifleri (G35): .nova/recipes doğrulama, yerleşikler, önizleme akışına uyum, güvenlik, arayüz, 8 dil. Çalıştırma: n | [[actions/search-palette|search-palette]] |
| `release-beta.test.cjs` | Beta (ön sürüm) kanalı testi (scripts/release.mjs --channel beta): vX.Y.Z-beta.N hesabı, kararlı akışın beta etiketlerinden etkilenmemesi, | [[actions/release|release]], [[actions/versioning|versioning]] |
| `release-draft.test.cjs` | GT12: sürüm notu taslağı — saf biçimleyici (src/services/releaseDraft.ts) ve git:releaseDraft (gerçek git). | [[actions/git-github|git-github]], [[actions/versioning|versioning]] |
| `release-environment.test.cjs` | ci-cd.yml release-desktop işi (B4): ön sürüm `beta`, kararlı `production` ortamına bağlanır; ifade yalnız tanımlı bağlamları kullanır. | [[actions/ci-cd|ci-cd]], [[actions/ci-cd|ci-cd]] |
| `release-notes-tr-en.test.cjs` | Sürüm notları tutarlılığı (B7): her release-notes/vX.Y.Z.md başlıkta kendi sürümünü taşır, TR ve EN bölümü vardır ve madde sayıları eşittir. | [[actions/versioning|versioning]] |
| `release-verify.test.cjs` | Yayın imzası doğrulama: saf işlevler (ağ yok). Ağ/gh gerektiren kısım CI'da `verify-release` işinde çalışır. | [[actions/audit|audit]] |
| `release.test.cjs` | Sürüm otomasyonu testi (scripts/release.mjs): düzey belirleme (patch/minor/major), hazırlama çıktıları, bekleyen sürüm, etiket kararı. | [[actions/release|release]], [[actions/versioning|versioning]] |
| `render-bench.test.cjs` | render-bench.mjs saf yardımcıları: tavan hesabı, düzleştirme, bütçe aşımı, kanca kaynağı. Tarayıcı gerektirmez. | [[actions/performance|performance]] |
| `render-diff.test.cjs` | scripts/render-bench.mjs diffTable: PR yorumu için tabana göre fark tablosu (saf işlev). | [[actions/ci-cd|ci-cd]] |
| `replace.test.cjs` | Bul-değiştir testleri: önizleme, seçili satır uygulama, regex/tam kelime, çalışma klasörü dışı reddi, boş eşleşme reddi. | [[actions/search-palette|search-palette]] |
| `repo-meta.test.cjs` | Depo bilgisi otomasyonu testi (scripts/repo-meta-lib.mjs, repo-meta.mjs, doc-sync/brain kablolaması). gh çağrısı yapılmaz. | [[actions/ci-cd|ci-cd]], [[actions/qa-agile|qa-agile]] |
| `rollback-hint.test.cjs` | scripts/rollback-hint.sh (B3): geri alma önerisi yalnız metin üretir, etiketi doğrular, komut enjeksiyonuna izin vermez. | [[actions/ci-cd|ci-cd]] |
| `rollout-yml.test.cjs` | scripts/rollout-yml.mjs: kademeli yayın yüzdesi yalnız kendi satırını değiştirir. | [[actions/ci-cd|ci-cd]] |
| `run-history.test.cjs` | Ajan geçmişi: varsayılan KAPALI, açık rıza, 30 gün/100 kayıt, beyaz liste alanlar, kapatınca silme, bozuk dosya, bağlantılar. | [[actions/agent-board|agent-board]] |
| `run-tests.test.cjs` | scripts/run-tests.mjs saf yardımcıları: argüman ayrıştırma, test seçimi, havuz, çıktı kısaltma. | [[actions/testing|testing]] |
| `run-writer-lock.test.cjs` | Klasör yazma kilidi ve bitiş bildirimi (G4): run-board.claimWriter, bekleme/zaman aşımı kodu, bildirim koşulları ve içeriği. Çalıştırma: nod | [[actions/agent-board|agent-board]] |
| `saved-searches.test.cjs` | src/services/savedSearches.ts: kayıtlı aramalar (GZ6). | [[actions/search-palette|search-palette]] |
| `sbom.test.cjs` | SBOM betiği (21.12.2026): yalnız üretim bağımlılıkları, CycloneDX, çıktı git'e girmez, README'de anlatılır. | [[actions/audit|audit]] |
| `scroll-sync.test.cjs` | Bölünmüş editörde kaydırma eşitleme (src/services/scrollSync.ts): oran eşleme, iki yönlü eşitleme, yankı yok, kapalıyken etkisiz. | [[actions/editor-tools|editor-tools]] |
| `search-panel.test.cjs` | Arama paneli testleri: eşleşme kurucu (düz/regex/tam sözcük), geçersiz regex, ilk çizim (sunucu tarafı), son aramalar. Vite SSR ile gerçek . | [[actions/search-palette|search-palette]] |
| `search-redos.test.cjs` | Arama ReDoS koruması + SemVer ön sürüm karşılaştırması. Çalıştırma: node scripts/tests/search-redos.test.cjs | [[actions/search-palette|search-palette]] |
| `search-scope.test.cjs` | Proje araması dosya kapsamı (electron/workspace/search-glob.cjs + search.cjs): glob ayrıştırma, dahil/hariç, gerçek arama ve bul-değiştir ön | [[actions/search-palette|search-palette]] |
| `search-smart.test.cjs` | Arama akıllı algoritma testleri: sorgu analizi, terim genişletme, sıralama (idf/kapsam/yakınlık/yol önceliği), öneri. | [[actions/search-palette|search-palette]] |
| `secret-mask.test.cjs` | Sır maskeleme (src/services/secretMask.ts) ve sohbet Markdown dışa aktarma (aiClient.sessionToMarkdown). | [[actions/ai-assistant|ai-assistant]] |
| `secret-scan.test.cjs` | electron/security/secret-scan.cjs + commit öncesi uyarı (GV3). Sahte anahtarlar parça parça kurulur (depo taramalarında sahte bulgu çıkmasın | [[actions/ai-assistant|ai-assistant]], [[actions/security-kvkk|security-kvkk]] |
| `secrets.test.cjs` | Gizli değer deposu testleri (electron/security/secrets.cjs: secrets:has / secrets:get / secrets:set). | [[actions/security-kvkk|security-kvkk]] |
| `security-report.test.cjs` | src/services/securityReport.ts: güvenlik tanı raporu (GV9) — gerçek değerlerden üretilir, kişisel yol/ad içermez. | [[actions/security-kvkk|security-kvkk]] |
| `semindex.test.cjs` | Yerel anlamsal kod dizini (G18): sahte yerel Ollama (/api/tags, /api/embed) ile kurma, artımlı güncelleme, sorgu, gizli dosya/kod metni önbe | [[actions/search-palette|search-palette]] |
| `services.test.cjs` | Saf servis testleri (T-02): previewKind, lang, terminalText, recentFolders, session, collabRoom, problems.normPath, settings büyük dosya yar | [[actions/settings|settings]] |
| `session-restore.test.cjs` | Oturum geri yükleme testi: useSessionPersistence (App.tsx'ten taşınan kanca) gerçek koduyla çalışır. | [[actions/audit|audit]] |
| `settings-diff.test.cjs` | Ayarlar: yalnız FARKI dışa aktar / uygula (src/services/settingsDiff.ts + SettingsContext + SettingsPage bağları). Gizli/kimlik/rıza ayarı y | [[actions/settings|settings]] |
| `settings-migrate.test.cjs` | Ayar geçişi (v1 → v2 → v3) testi: eski AI tamamlama varsayılanları Hızlı profile taşınır, kullanıcının özel değerleri korunur. | [[actions/settings|settings]] |
| `settings-modified.test.cjs` | Ayarlar "Değiştirilenler" görünümü (src/services/settingsModified.ts + SettingsPage bağı). | [[actions/settings|settings]] |
| `settings-search.test.cjs` | Ayar araması testleri: aksan/ı-İ duyarsızlık, VE mantığı, puan sırası, kaba eşleşme, vurgu aralıkları, hız. | [[actions/settings|settings]] |
| `settings-selectors.test.cjs` | Ayar seçici testleri: Monaco seçeneklerinin anahtar gruplarına bölünmesi birebir eşdeğer mi, seçici anahtar listeleri eksiksiz mi, | [[actions/settings|settings]] |
| `setup-signing.test.cjs` | scripts/setup-signing.mjs: eksik ayar tespiti (saf) ve betiğin global ayara dokunmadığı. | [[actions/doc-sync|doc-sync]] |
| `shard-budget.test.cjs` | CI test parçalama bütçesi: parça sayısı (ci-cd.yml) ve ağırlıklar (scripts/test-weights.json) birbirine uygun mu? | [[actions/ci-cd|ci-cd]] |
| `shell-integration.test.cjs` | Kabuk entegrasyonu (OSC 133) ana süreç testleri: betik üretimi, kullanıcı profiline YAZILMADIĞI, varsayılan kapalı, geçersiz girdi, | [[actions/terminal|terminal]] |
| `shortcut-handler.test.cjs` | Genel kısayol işleyicisi (src/services/shortcutHandler.ts, App.tsx'ten taşındı): tuş → eylem eşlemesi, terminal ve F tuşu davranışı. | [[actions/performance|performance]] |
| `sidebar-responsive.test.cjs` | Kenar çubuğu duyarlılık testleri (statik + bileşen): kapsayıcı adı, panellerde genişliğe göre sınıflar, başlıkların taşmaması, | [[actions/ui-design|ui-design]] |
| `size-report.test.cjs` | scripts/size-report.mjs: klasör boyutu ve taban karşılaştırması. | [[actions/ci-cd|ci-cd]] |
| `smart-welcome.test.cjs` | Akıllı karşılama arayüz testi (src/components/SmartWelcome.tsx): 8 dilde 3 durum (öğreniyor, hazır, kapalı) sunucu tarafında çizilir; | [[actions/smart-welcome|smart-welcome]] |
| `snippet-from-selection.test.cjs` | "Seçimi snippet'e dönüştür": saf işlevler (src/services/snippetFromSelection.ts), ana süreç doğrulayıcısından geçiş ve arayüz bağı. | [[actions/text-buffer|text-buffer]] |
| `snippets-io.test.cjs` | Snippet dışa/içe aktarma (src/services/snippetsIo.ts): metin denetimi, dosya adı, arayüz bağı, 8 dil. | [[actions/text-buffer|text-buffer]] |
| `snippets.test.cjs` | Kullanıcı snippet'leri doğrulama testleri (electron/workspace/snippets.cjs: parseSnippets). | [[actions/text-buffer|text-buffer]] |
| `source-control.test.cjs` | Kaynak denetimi arayüz mantığı: editör kenarı satır farkı (src/services/lineDiff.ts) ve Sorunlar sayacı yardımcıları. | [[actions/source-control|source-control]] |
| `speak.test.cjs` | Sesli yanıt okuma (G44): src/services/speak.ts + SpeakMsg bağlantısı. Çalıştırma: node scripts/tests/speak.test.cjs | [[actions/ai-assistant|ai-assistant]] |
| `sqlite-viewer.test.cjs` | SQLite görüntüleyici testleri (electron/workspace/sqlite.cjs): salt okunur, yol/başlık denetimi, sınırlar, iş parçacığı zaman aşımı. | [[actions/sqlite-viewer|sqlite-viewer]] |
| `ssh-flow.test.cjs` | SSH akış testi (CI): saf Node sahte SSH/SFTP sunucusu (scripts/fake-ssh-server.cjs, bellek içi, yeni bağımlılık yok) + electron/remote/ssh.c | [[actions/remote-ssh|remote-ssh]] |
| `ssh-reconnect.test.cjs` | SSH yeniden bağlanma ve SFTP aktarım arayüzü testleri (src/services/sshReconnect.ts, sftpTransfer.ts + bileşen kaynak denetimi). | [[actions/remote-ssh|remote-ssh]] |
| `ssh-search.test.cjs` | Uzak (SFTP) metin arama (21.12.2026): sahte SFTP ile; sınırlar, atlananlar, regex kapalı, bağlantı kopması, arayüz bağı. | [[actions/remote-ssh|remote-ssh]] |
| `ssh-sftp.test.cjs` | Uzak çalışma alanı uçtan uca testi: `ssh2` ile yerel sahte SSH/SFTP sunucusu (bellek içi dosya sistemi) + electron/remote/ssh.cjs. | [[actions/remote-ssh|remote-ssh]] |
| `ssh-transfer.test.cjs` | SFTP aktarım çekirdeği testi (electron/remote/ssh-transfer.cjs): sahte sftp (yerel dosya sistemi üstünde) ile ilerleme, iptal, geçici dosya  | [[actions/remote-ssh|remote-ssh]] |
| `ssh-tunnel.test.cjs` | SSH port tüneli (electron/remote/ssh-tunnel.cjs): sahte ssh2 istemcisiyle uçtan uca (yerel echo sunucusu + gerçek TCP). | [[actions/remote-ssh|remote-ssh]] |
| `ssh-xfer-ui.test.cjs` | SFTP klasör aktarımı / sürdürme / ağ dönüşü / uzak görsel arayüz testleri (src/services/sftpTransfer.ts yardımcıları + bileşen kaynak deneti | [[actions/remote-ssh|remote-ssh]] |
| `ssh.test.cjs` | Uzak çalışma alanı (SSH) çekirdeği testleri (electron/remote/ssh-core.cjs): sanal yol, kapsama, profil doğrulama, parmak izi, depolar. | [[actions/remote-ssh|remote-ssh]] |
| `statusbar-items.test.cjs` | Durum çubuğu öğeleri seçimi (KS7): beş öğe ayardan kapatılabilir, varsayılan hepsi açık. | [[actions/settings|settings]] |
| `storage-keys.test.cjs` | Yerel depo anahtar kaydı (PROJE-YOL-HARITASI G4): src/ içindeki her `nova.*` depolama anahtarı scripts/storage-keys.json'da sınıflı olmalı. | [[actions/security-kvkk|security-kvkk]] |
| `stored-number.test.cjs` | src/components/ResizeHandle.tsx saveStoredNumber/loadStoredNumber: sürüklerken yazım geciktirilir (son değer kazanır), | [[actions/ui-design|ui-design]] |
| `struct-search.test.cjs` | Yapısal arama/değiştirme (G64): AST eşleme, üst-değişkenler, değiştirme, sözdizimi güvenliği, TS, gizli/yoksayılan dosyalar, IPC kapıları, 8 | [[actions/search-palette|search-palette]] |
| `symbol-refs.test.cjs` | Sembol bağlamı (G19): src/services/symbolRefs.ts (seçim/sözcük, sınıflandırma, biçim, arama çağrısı), @refs bağlantısı, 8 dil. Çalıştırma: n | [[actions/search-palette|search-palette]] |
| `symbol-search.test.cjs` | Çalışma alanı sembol arama (G63): src/services/symbolSearch.ts + gerçek ana süreç aramasıyla uçtan uca + palet/kısayol bağlantıları. | [[actions/search-palette|search-palette]] |
| `sync-load.test.cjs` | scripts/sync-load.mjs: yüzdelik ve tavan denetimi (saf işlevler; sunucuyu başlatmaz). | [[actions/sync-deploy|sync-deploy]] |
| `sync-main.test.cjs` | main birleştirme çözücüsü testi (scripts/sync-main.mjs): çakışma ayrıştırma, dosya başına strateji, CHANGELOG birleştirme, | [[actions/merge-conflicts|merge-conflicts]] |
| `sync.test.cjs` | Eşzamanlama testleri: yerel bare depo ile fetch/pull/push ve ayrışma davranışı. | [[actions/sync-deploy|sync-deploy]] |
| `syncserver-docsize.test.cjs` | Senkron sunucusu: oda başına toplam güncelleme sınırı (NOVA_SYNC_MAX_DOC_BYTES) aşılınca bağlantı 1009 ile kapanır; sınır altında normal çal | [[actions/audit|audit]] |
| `syncserver-github.test.cjs` | Senkron sunucusu GitHub girişi (NOVA_SYNC_GITHUB_AUTH=1): kanıtsız/geçersiz token reddedilir, sonuç özetle önbelleğe alınır, | [[actions/sync-deploy|sync-deploy]] |
| `syncserver-invite.test.cjs` | OR1: davet belgesi (rol + süre) sunucuda zorunlu: imza, oda eşleşmesi, süre, salt-okunur yazma reddi, POST /invite, yetki atlatma denemeleri | [[actions/collab-invite|collab-invite]] |
| `syncserver.test.cjs` | Senkron sunucusu: bozuk istek/mesaj süreci düşürmez, token alt protokolle taşınır, oran sınırı çalışır. | [[actions/sync-deploy|sync-deploy]] |
| `task-history.test.cjs` | Görev çalıştırıcı geçmişi (G74): src/services/taskHistory.ts + TaskPicker/runTask bağlantıları. Çalıştırma: node scripts/tests/task-history. | [[actions/search-palette|search-palette]] |
| `task-templates.test.cjs` | Hazır ajan görev şablonları (G6): src/services/taskTemplates.ts + slash/seçici bağlantıları. Çalıştırma: node scripts/tests/task-templates.t | [[actions/ai-assistant|ai-assistant]] |
| `tasks.test.cjs` | Görevler ve gezgin eklenti noktası (src/services/tasks.ts): şema doğrulama, ${file} vb. yer tutucular ve kabuk enjeksiyonu reddi. | [[actions/search-palette|search-palette]] |
| `template-fresh.test.cjs` | Şablon güncelliği (scripts/template-fresh.mjs): saf aralık kontrolü ve ayrıştırıcılar; gerçek şablonlar ayrıştırılabilir. Ağ yok. | [[actions/templates|templates]] |
| `template-pack.test.cjs` | Şablon paketi (yerel dosyadan içe aktarma): doğrulama sınırları, yol kaçışı, yazma/geri alma, IPC akışı, 8 dil. | [[actions/templates|templates]] |
| `templates.test.cjs` | Başlangıç şablonları testleri: ad doğrulama, üzerine yazmama, yol kaçışı, içerik geçerliliği, IPC kaydı, 8 dil. | [[actions/templates|templates]] |
| `term.test.cjs` | Terminal modülü testleri: çalışma klasörü işareti süzgeci, kimlik doğrulama ve (Windows'ta) gerçek kabuk turu. | [[actions/terminal|terminal]] |
| `terminal-blocks.test.cjs` | Terminal: komut bloğu (kopyala/kaydet), sarılmış satırlarda bağlantılar ve geniş karakterlerde hücre bazlı konumlar. | [[actions/terminal|terminal]] |
| `terminal-errors.test.cjs` | Terminal çıktısından hata ayıklama (G72): src/services/terminalAsk.ts extractErrors + Terminal.tsx bağlantısı. Çalıştırma: node scripts/test | [[actions/terminal|terminal]] |
| `terminal-layout.test.cjs` | Terminal bölme düzeni: 2-4 terminal, yan yana/alt alta, ayırıcı boyutlandırma, boyut hatırlama, ayırıcı bileşeni (sunucu tarafı çizim) ve ba | [[actions/terminal|terminal]] |
| `terminal-menu.test.cjs` | Terminal "…" menüsü ve yana/alta konum testi: saf mantık (terminalMenu.ts) derlenip çalıştırılır; arayüz bağlantıları sözleşme olarak denetl | [[actions/terminal|terminal]] |
| `terminal-nl.test.cjs` | Terminalde "# istek" → komut önerisi (G71): src/services/terminalNl.ts, electron/ai/ai-shell.cjs, bağlantılar. Çalıştırma: node scripts/test | [[actions/terminal|terminal]] |
| `terminal-osc.test.cjs` | Terminal dördüncü tur: OSC 133 kabuk entegrasyonu (komut bloğu, çıkış kodu), Enter sezgisi düzeltmeleri, "hatayı yapay zekâya sor" hazırlığı | [[actions/terminal|terminal]] |
| `terminal-record.test.cjs` | Terminal oturum kaydı (src/services/terminalRecord.ts): asciicast v2, sır maskeleme, sınırlar, menü bağlantıları. | [[actions/terminal|terminal]] |
| `terminal-wrap-split.test.cjs` | Terminal çıktısında sarılmış satır araması (mantıksal satır birleştirme + tampon konumu çevirisi), bölünmüş terminal bağı ve eklenti kod-değ | [[actions/terminal|terminal]] |
| `test-announce.test.cjs` | Test koşusu ekran okuyucu duyuruları (src/services/testAnnounce.ts) ve testRunStore bağı. | [[actions/ui-design|ui-design]] |
| `test-fix.test.cjs` | Başarısız test kurtarma döngüsü (G48): src/services/testFix.ts + TestPanel bağlantısı. Çalıştırma: node scripts/tests/test-fix.test.cjs | [[actions/testing|testing]] |
| `testparse.test.cjs` | Test çıktısı ayrıştırma testleri (src/services/testParse.ts): runner özetleri, canlı test satırları, hata ayrıntısı, nihai özet. | [[actions/testing|testing]] |
| `testrun-filter.test.cjs` | electron/dev/testrun-filter.cjs: "yalnız başarısızları çalıştır" komutu (HD3). Test adları güvenilmez girdidir: komut enjeksiyonu olmamalı. | [[actions/testing|testing]] |
| `testrun.test.cjs` | Test çalıştırıcı testleri (electron/dev/testrun.cjs): gerçek alt süreçlerle canlı akış, güven, görev çözümü, iptal, yol kaçışı. | [[actions/testing|testing]] |
| `text-tools.test.cjs` | src/services/textTools.ts: seçim kodlama/çözme (ED9). | [[actions/editor-tools|editor-tools]] |
| `textbuffer.test.cjs` | Metin buffer'ı (piece table) testleri: basit metin modeline karşı rastgele (fuzz) düzenleme, atomiklik, geri alma/yineleme, satır düzenleme. | [[actions/text-buffer|text-buffer]] |
| `theme-edit.test.cjs` | Tema canlı düzenleyici çekirdeği (src/services/themeIo.ts): renk değiştirme, ortak denetim, kontrast; arayüz bağlantıları. | [[actions/settings|settings]] |
| `theme-io.test.cjs` | Tema dışa/içe aktarma (src/services/themeIo.ts + palettes.ts özel tema deposu + ThemeIo.tsx): doğrulama, kontrast, güvenli red, arayüz bağı. | [[actions/settings|settings]] |
| `theme-slots.test.cjs` | Özel tema yuvaları (en çok 5) + tema galerisi: src/services/palettes.ts (localStorage taklidiyle), themeIo.currentSeed, şema seçenekleri, ar | [[actions/settings|settings]] |
| `think-trace.test.cjs` | Düşünme izi (G46): src/services/thinkTrace.ts + sohbet/dışa aktarma/geçmiş bağlantıları. Çalıştırma: node scripts/tests/think-trace.test.cjs | [[actions/ai-assistant|ai-assistant]] |
| `todo-board.test.cjs` | TODO panosu (G66): src/services/todoSearch.ts + SearchPanel.tsx. Çalıştırma: node scripts/tests/todo-board.test.cjs | [[actions/search-palette|search-palette]] |
| `todo-search.test.cjs` | "TODO ve FIXME ara" (21.12.2026): hazır düzenli ifade doğru satırları yakalar; palet, menü, arama paneli ve 8 dil bağlı. | [[actions/search-palette|search-palette]] |
| `token-guides.test.cjs` | MCP belirteç rehberi: 8 dil, sayfa adresi izin listesi (birebir) ve yanlış belirteç önbelleği testleri. | [[actions/mcp|mcp]] |
| `topdocs.test.cjs` | Üst belge senkronu testi (scripts/top-docs.mjs): blok üretimi, idempotentlik, satır sonu koruma, LICENSE dokunulmazlığı, tutarlılık denetimi | [[actions/brain-maintenance|brain-maintenance]] |
| `tree-visibility.test.cjs` | Ağaç görünürlüğü testi (electron-main.cjs: fs:readDir, scanDirectory): node_modules/.git/.venv/dist ve .gitignore eşleşmeleri GÖRÜNÜR ama `i | [[actions/explorer|explorer]] |
| `triage.test.cjs` | Bulgu önceliklendirme testi (scripts/triage.mjs): puanlama, eğilim (yeni/kalıcı/kötüleşti/giderildi), kaynak eşleme, gizlilik. | [[actions/autopilot|autopilot]], [[actions/qa-automation|qa-automation]] |
| `trust-coverage.test.cjs` | Çalışma klasörü güveni kapsamı (PROJE-YOL-HARITASI C4): proje kodu çalıştıran her modül güven denetimi yapar ve bir test güveni sınar. | [[actions/security-kvkk|security-kvkk]] |
| `trust-dialog.test.cjs` | Klasör güveni arayüzü testi (src/components/TrustDialog.tsx + src/services/trustService.ts). | [[actions/security-kvkk|security-kvkk]] |
| `trust.test.cjs` | Çalışma klasörü güveni testleri: kalıcı depo, git komut sınıflandırması, kısıtlı mod argümanları. | [[actions/security-kvkk|security-kvkk]] |
| `try-actions.test.cjs` | "Denemek için tıkla" bağlantıları (src/services/tryActions.ts): yalnız sabit eylem listesi; Markdown/App/WhatsNew bağlantıları. | [[actions/updates|updates]] |
| `type-escapes.test.cjs` | Tip güvenliği tabanı (PROJE-YOL-HARITASI E1): src/ altında `any`, `as unknown as`, `@ts-ignore/@ts-expect-error/@ts-nocheck` sayısı tabanı a | [[actions/audit|audit]] |
| `update-channel.test.cjs` | Güncelleme kanalı (kararlı/beta) ayarı gerçekten denetime ulaşıyor mu? Eski hata: loadSettings() { values } döndürür, kanal nesnenin üstünde | [[actions/updates|updates]], [[actions/versioning|versioning]] |
| `update-helper.test.cjs` | Kurulum aralığı penceresi testleri (electron/app/update-helper.cjs): plan üretimi, girdi doğrulama ve enjeksiyon dayanıklılığı, 8 dil, | [[actions/updates|updates]] |
| `update.test.cjs` | Güncelleme modülü testleri (electron/app/update.cjs): kanal ve durum makinesi (denetle → indir → hazır → kur), | [[actions/updates|updates]] |
| `usage-stats.test.cjs` | Yerel kullanım istatistikleri (G77): src/services/usageStats.ts + kancalar + panel. Çalıştırma: node scripts/tests/usage-stats.test.cjs | [[actions/ai-assistant|ai-assistant]] |
| `vault-heading-dup.test.cjs` | Kasa bloğu dışında kalmış eski "Bağlantılar (otomatik)" kopyası olmamalı: silinen notlara bağlantı tutup brain:check'i kırıyordu. | [[actions/obsidian|obsidian]] |
| `vault-hook.test.cjs` | Kasa hook'ları (scripts/vault-hook.mjs): üretilen dosya/blok koruması, denetimin ne zaman çalışacağı, bildirimin süzülmesi, | [[actions/obsidian|obsidian]] |
| `vault.test.cjs` | Obsidian kasa bağlantı sistemi testleri: scripts/vault-lib.mjs (bağlantı çözümü, grafik, blok) ve scripts/vault.mjs | [[actions/obsidian|obsidian]] |
| `view-state.test.cjs` | src/services/viewStateStore.ts (ED2): görünüm durumu dosya başına yerelde, sınırlı ve doğrulanmış. | [[actions/editor-tools|editor-tools]] |
| `viewer-tools.test.cjs` | Görüntüleyici araçları testleri: CSV kopyalama/dışa aktarma, JSONPath, JPEG EXIF (GPS ayrı), renk HEX, defter Markdown/HTML, IPC girdi sınır | [[actions/data-viewers|data-viewers]] |
| `viewers-extra.test.cjs` | Görüntüleyici ek testleri (24.12.2026, beşinci tur): JSON akışlı model, SQLite sütun süzme (parametreli LIKE), görsel karşılaştırma, "kim ne | [[actions/collab-invite|collab-invite]], [[actions/data-viewers|data-viewers]], [[actions/sqlite-viewer|sqlite-viewer]] |
| `viewers.test.cjs` | Görüntüleyici testleri: CSV/TSV ızgarası, JSON ağacı, görsel görüntüleyici, SQLite gezinme/şema/CSV ayırıcı/JSON kopya, defter .py dışa akta | [[actions/data-viewers|data-viewers]], [[actions/notebook|notebook]], [[actions/sqlite-viewer|sqlite-viewer]] |
| `virtual-tree.test.cjs` | Gezgin sanallaştırması (FileTree.tsx): büyük ağaçta yalnız ekrandaki satırlar çizilir; klavye/odak ve girdi kutuları güvenli kalır. | [[actions/performance|performance]] |
| `watch-coverage.test.cjs` | Kod → aksiyon kapsamı: electron/ altındaki her .cjs modülü en az bir aksiyonun `watches` ön yazısında olmalı (yeni modül belgesiz kalmasın). | [[actions/obsidian|obsidian]] |
| `whats-new.test.cjs` | "Yenilikler" karşılaması testi (src/services/whatsNew.ts): ilk kurulum/güncelleme/aynı sürüm kararı, sürüm karşılaştırma, | [[actions/updates|updates]] |
| `wiki.test.cjs` | GitHub Wiki kaynağı (docs/wiki/): TR+EN çift bütünlüğü, bağlantılar, gizli bilgi sızıntısı ve yayın iş akışı. | [[actions/wiki|wiki]] |
| `workflow-hygiene.test.cjs` | İş akışı hijyeni (.github/workflows): timeout, kuyruk bekçisi, hata bildirimi, ortak Node eylemi ve güvenlik değişmezleri. | [[actions/ci-cd|ci-cd]] |
| `workflow-tools.test.cjs` | Editör/gezgin/terminal ikinci tur: diskle karşılaştır, yalnız değişen dosyalar süzgeci, terminal çıktısını dışa aktarma. | [[actions/editor-tools|editor-tools]], [[actions/explorer|explorer]], [[actions/terminal|terminal]] |
| `workspace-roots.test.cjs` | Çoklu klasör çalışma alanı (G69): ek kök kuralları, yol doğrulamasının kök kümesine genişlemesi (kaçış/symlink/kardeş klasör), güven, kalıcı | [[actions/security-kvkk|security-kvkk]] |
| `workspace-settings.test.cjs` | Çalışma alanı ayarı (.nova/settings.json): ana süreç yazıcı/okuyucu (gerçek geçici klasör), renderer süzgeci (rıza/kimlik/sunucu/anahtar/kom | [[actions/settings|settings]] |
| `zip.test.cjs` | Zip okuyucu/yazıcı (electron/workspace/zip.cjs): gidiş-dönüş, zip-slip, bomba, şifreli, sembolik bağ, bozuk veri; dış araçla uyum. | [[actions/explorer|explorer]] |
