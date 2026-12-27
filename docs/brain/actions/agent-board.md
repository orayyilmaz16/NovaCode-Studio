---
action: agent-board
purpose: Çoklu ajan panosu: eşzamanlı ajan çalıştırmalarının durumu ve dosya çakışması uyarısı
reads: [CLAUDE, PROJECT, STATE, security-kvkk, ai-assistant, i18n]
writes: [CHANGELOG, DECISIONS, STATE, i18n]
watches: [electron/ai/cmd-effects.cjs, electron/ai/agent-worktree.cjs, src/components/AgentWorktreePanel.tsx, electron/ai/checkpoints.cjs, src/components/CheckpointBar.tsx, electron/ai/evals.cjs, src/components/EvalPanel.tsx, src/services/agentKanban.ts, src/services/agentTimeline.ts, src/services/historyFilter.ts, electron/ai/run-board.cjs, electron/ai/run-history.cjs, electron/ai/ai.cjs, src/components/AgentBoardPane.tsx, src/services/agentRuns.ts]
enforcedBy: [scripts/tests/cmd-effects.test.cjs, scripts/tests/checkpoints-persist.test.cjs, scripts/tests/agent-worktree-sweep.test.cjs, scripts/tests/agent-delegate.test.cjs, scripts/tests/agent-worktree.test.cjs, scripts/tests/run-writer-lock.test.cjs, scripts/tests/checkpoints.test.cjs, scripts/tests/evals.test.cjs, scripts/tests/agent-kanban.test.cjs, scripts/tests/agent-steps.test.cjs, scripts/tests/agent-timeline.test.cjs, scripts/tests/history-filter.test.cjs, scripts/tests/agent-board.test.cjs, scripts/tests/run-history.test.cjs]
triggers: ["pano", "board", "çoklu ajan", "multi agent", "çakışma", "eşzamanlı"]
type: aksiyon
---
# Aksiyon: Çoklu ajan panosu

## Akış
- `ai:run` (ajan kipi) başlayınca `run-board.cjs` kayıt açar; durum `running` → `approval` (onay beklerken) → `done/error/cancelled`. Her araç sonucundan sonra değişen dosyalar (`ctx.changed`) ve adım sayısı panoya işlenir.
- Ana süreç her değişiklikte `ai:runs` olayını yayınlar (YOKLAMA YOK); Ajanlar penceresinde sağ panelde "Ajan panosu" sekmesi (`AgentBoardPane`) çizer, sekme rozeti çalışan sayısını gösterir. Durdur düğmesi `ai:cancel` kullanır. Bitenler "Bitenleri temizle" ile silinir (en çok 20 tutulur).
- **Çakışma:** iki çalıştırma aynı dosyaya dokunduysa (en az biri hâlâ çalışırken) iki kartta da sarı uyarı çıkar: biri diğerinin değişikliğini ezebilir. **Yazma kilidi (18.12.2026):** başka ÇALIŞAN bir ajan bir dosyayı değiştirdiyse, ikinci ajanın o dosyaya yazması araç katmanında reddedilir (`fileLocked` mesajı, 8 dil; model bekleyip başka dosyayla sürer). Sahip ajan bitince/durunca kilit kalkar. Okuma serbesttir.
- Kanallar: `ai:runs`, `ai:runsClear` (+ olay `ai:runs`). Sohbet başlığı etiket olarak gider (`label`, ≤60 karakter).

## Gizlilik / KVKK
Panoda istem, yanıt veya dosya İÇERİĞİ yoktur; yalnız etiket, durum, adım, süre ve çalışma klasörüne GÖRELİ yollar. Klasör dışı dosya yalnız adıyla görünür (tam yol sızmaz). Varsayılan olarak yalnız bellekte durur, diske yazılmaz, uygulama kapanınca silinir; analitiğe gönderilmez. İsteğe bağlı geçmiş açılırsa aşağıdaki "Geçmiş" bölümü geçerlidir.

## Test
`scripts/tests/agent-board.test.cjs`: durum makinesi, çakışma (aynı/farklı dosya, bitince kalkar), etiket/hata/dosya sınırları, göreli yol, ai.cjs ve preload entegrasyonu, 8 dil.

## Çalışma çizelgesi (21.12.2026)
- Geçmiş bölümü, ≥ 2 kayıt varsa son 12 çalıştırmayı zaman ekseninde çubuk olarak gösterir (`src/services/agentTimeline.ts` `buildTimeline`; renk = durum, ipucu = başlık · süre).
- **Veri sınırı (mevcut alanlar):** çalışma çizelgesi (üst grafik) yalnız geçmişte zaten saklanan `label`, `status`, `startedAt`, `endedAt` kullanır; servis saf hesaptır (okuma/yazma/ağ yok, testle denetlenir).
- **Adım düzeyi çizelge (21.12.2026, kurucu onayıyla):** her çalıştırmanın altında "N adım" açılır; her araç çağrısı bir çubuk (yeşil = başarılı, kırmızı = hata; ipucu = araç adı · süre). **Yeni veri ve sınırı:** yalnız `{name, at, ms, ok}`: güvenli araç adı (`^[a-z][a-z0-9_]{0,31}$`, MCP araçları yalnız `mcp` olarak, bozuk ad `other`), çalıştırma başından kayma, süre, başarı; en çok 60 adım, süreler 24 saatle sınırlı. **Araç girdisi/çıktısı, yol ve içerik asla tutulmaz.** Adımlar canlı panoya (`ai:runs` anlık görüntüsü) gitmez; `run-board.tool()` ile bellekte toplanır, yalnız geçmiş açıksa (`record`) beyaz listeden geçirilip yazılır. Rıza, 30 gün/100 kayıt saklama, "Geçmişi sil" ve kapatınca silme kuralları aynen geçerlidir. Eski kayıtlar (adımsız) boş adımla okunur.
- **KVKK:** veri = araç adı + süre + sonuç (kişisel veri değil, ancak çalışma alışkanlığı gösterebilir); amaç = kullanıcının kendi çalıştırmasını incelemesi; hukuki sebep = açık rıza (varsayılan kapalı geçmiş ayarı); saklama = mevcut 30 gün; yurt dışına/analitiğe aktarım yok. Ayar metni (`abHistoryInfo`, 8 dil) ve `PRIVACY.md` (TR+EN) güncellendi.
- Test: `scripts/tests/agent-steps.test.cjs` (bilerek bozulan beyaz liste ve MCP gizleme testlerce yakalandı).

## Ajan değerlendirme koşucusu
Ayrıntı: [[ajan-eval-kosucusu]] (`.nova/evals`, doğrulama kontrolleri, güvenlik sınırları).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[i18n]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[i18n]]
- **Ayrıntı notları:** [[ai-kontrol-noktalari]] · [[ajan-eval-kosucusu]]
- **Denetleyen testler:** `cmd-effects.test.cjs`, `checkpoints-persist.test.cjs`, `agent-worktree-sweep.test.cjs`, `agent-delegate.test.cjs`, `agent-worktree.test.cjs`, `run-writer-lock.test.cjs`, `checkpoints.test.cjs`, `evals.test.cjs`, `agent-kanban.test.cjs`, `agent-steps.test.cjs`, `agent-timeline.test.cjs`, `history-filter.test.cjs`, `agent-board.test.cjs`, `run-history.test.cjs`
- **İzlediği kod:** `electron/ai/cmd-effects.cjs`, `electron/ai/agent-worktree.cjs`, `src/components/AgentWorktreePanel.tsx`, `electron/ai/checkpoints.cjs`, `src/components/CheckpointBar.tsx`, `electron/ai/evals.cjs`, `src/components/EvalPanel.tsx`, `src/services/agentKanban.ts`, `src/services/agentTimeline.ts`, `src/services/historyFilter.ts`, `electron/ai/run-board.cjs`, `electron/ai/run-history.cjs`, `electron/ai/ai.cjs`, `src/components/AgentBoardPane.tsx`, `src/services/agentRuns.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[docs/brain/actions/ai-assistant|ai-assistant]] (kod ×7)
- **Açık işler:** [[20261226-182654-is-yuku-7-dilim-78-a3ae|26.12.2026 · is-yuku-7-dilim-78]]: araç çıktıları/dosya durumu aktarılmaz; gerçek modelle elle denenmedi. · [[20261226-155507-is-yuku-7-dilim-68-35b2|26.12.2026 · is-yuku-7-dilim-68]]: alt ajan ana bağlamı görmez; otomatik birleştirme yok · [[20261226-153137-is-yuku-7-dilim-67-10bc|26.12.2026 · is-yuku-7-dilim-67]]: yarım ağaçlar elle atılır; squash yok · [[20261226-152056-is-yuku-7-dilim-66-333b|26.12.2026 · is-yuku-7-dilim-66]]: ayrı 'kuyrukta' durumu yok; yeniden başlatmada devam yok; gerçek ajan/bildirimle elle den… · [[20261226-142557-is-yuku-7-dilim-63-d9df|26.12.2026 · is-yuku-7-dilim-63]]: kalıcı değil; run_command dosya etkileri izlenmiyor; git durumu geri alınmaz
- **İlgili kararlar (tahmini):** [[karar-2026-12#24.12.2026 — Çakışma çözücü, fark editörü kenar çubuğundan satır seçimi, büyük blok sayfalama, yürütme biti, ortak onay penceresi (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — Çakışma çözücü, fark editörü kenar çubuğun…]] · [[karar-2026-12#23.12.2026 — Yapay zekâ/ayarlar/önizleme kayıtlı istem şablonları, Ayarlar "Değiştirilenler", Markdown içindekiler + eşzamanlı kaydırma (veri cihazdan çıkmaz)|23.12.2026 — Yapay zekâ/ayarlar/önizleme: kayıtlı istem…]] · [[karar-2026-12#22.12.2026 — Gezgin Kopyala/Kes/Yapıştır uygulama içi panoyla|22.12.2026 — Gezgin Kopyala/Kes/Yapıştır uygulama içi p…]] · [[karar-2026-12#22.12.2026 — Kasa panosu (PANO.md) ve çok görünümlü Kasa.base|22.12.2026 — Kasa panosu (PANO.md) ve çok görünümlü Kas…]] · [[karar-2026-12#11.12.2026 — PR çakışmaları için `sync main` (dosya başına otomatik çözüm)|11.12.2026 — PR çakışmaları için `sync:main` (dosya baş…]]
- **Son sürümler (tahmini):** [[v1.41.0]] · [[v1.30.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Geçmiş (isteğe bağlı, 21.12.2026)
`run-history.cjs` (saf modül, testli) + panoda "Geçmiş" bölümü. **Varsayılan KAPALI**; kullanıcı onay kutusunu işaretleyince biten ajan çalıştırmaları `userData/agent-history.json` dosyasına yazılır (mod 0600).
- **Veri:** etiket (≤60), durum, adım, başlangıç/bitiş, göreli dosya yolları (≤50), hata (≤200). İstem, yanıt, dosya içeriği, anahtar YOK (beyaz liste alanlar; testle sınanır).
- **Amaç / hukuki sebep:** kullanıcının geçmiş çalıştırmalarını görmesi / açık rıza (ayar).
- **Saklama:** 30 gün ve 100 kayıt, eskisi okuma ve yazmada otomatik silinir. **Ayarı kapatmak kayıtları da siler** (rıza geri alınır); "Geçmişi sil" yalnız kayıtları siler. Yurt dışına/analitiğe gitmez.
- IPC: `ai:history` (oku), `ai:historyEnable` (yalnız `on === true`), `ai:historyClear`. Yazma `ai.cjs` `finally` bloğunda, yalnız ajan kipinde.

## Karar: geçmiş varsayılan olarak diske yazılmaz, okuma kilidi yok (18.12.2026; geçmiş 21.12.2026'da isteğe bağlı eklendi)
Pano süre (`mm:ss`) ve biten koşuları (son 20) zaten gösterir, ama yalnız bellekte. Diske kalıcı geçmiş KASITLI eklenmedi: etiket sohbet başlığından türer (kullanıcı metni olabilir), kalıcılık yeni bir kişisel veri deposu ve saklama süresi sorusu açar; getirisi düşük. İhtiyaç doğarsa önce saklama süresi ve silme düğmesi tasarlanır. Okuma kilidi de eklenmedi: okuma zararsızdır, gerçek çakışma yazmadır (yazma kilidi var).

## Geçmişte arama (21.12.2026)
- **Ne:** geçmiş en az 6 kayıt olunca üstünde arama kutusu çıkar; boşlukla ayrılmış sözcüklerin hepsi başlıkta ya da durumda geçmeli (büyük/küçük harf ve Türkçe İ/i yok sayılır). Yalnız ekrandaki liste süzülür: `src/services/historyFilter.ts` (saf), test `history-filter.test.cjs`.
- **KVKK:** yeni veri yok; geçmiş hâlâ varsayılan kapalı, yalnız yerelde, 30 gün. Arama metni saklanmaz ve hiçbir yere gönderilmez.

## Pano (Kanban) görünümü (G30)
Pano başlığında 'Liste / Pano' geçişi (seçim yerelde `nova.agentBoard.view`). Pano görünümü `groupKanban` ile üç sütun: **Sürüyor**, **İnceleme (onay bekliyor)**, **Bitti** (hata/iptal dahil, en yeni biten önce). Kartta etiket, durum, adım, değişen dosya sayısı ve çakışma rozeti. 'Bekleyen' sütunu yok: ajanlar kuyruğa alınmaz. Kartlar yalnız gösterir; durdurma/eylem liste görünümünde. Yeni veri toplanmaz. Test: `agent-kanban.test.cjs`.

Kontrol noktaları (ajan turunu adım adım geri alma): [[ai-kontrol-noktalari]].

## Arka plan görevi: klasör yazma kilidi ve bitiş bildirimi (G4)
- Ajan çalıştırmaları zaten ana süreçte, pencereden bağımsız sürer (Ajanlar penceresi izler). Eklenenler: **klasör yazma kilidi** (`run-board.claimWriter`): aynı çalışma klasöründe aynı anda tek ajan dosya yazar; yazma aracı çağıran ikinci ajan en çok 90 sn sırasını bekler ("başka ajan yazıyor" notu), kilit açılmazsa yazma reddedilir (`rootLocked`) ve model bunu görür. Salt okuma/ask kipi kilide girmez; kilit çalıştırma bitince (başarı/hata/iptal) kendiliğinden düşer. Dosya düzeyi kilit (`holder`) ayrıca sürer.
- **Bitiş bildirimi:** görev `done`/`error` bitince OS bildirimi (`Notification`), yalnız pencere odakta değilse ya da görev ≥20 sn sürdüyse; iptalde yok; tıklayınca pencere öne gelir. Gövde: etiket (≤60) + "N dosya değişti, M komut, S sn" — istem/çıktı yok. Pano kartı komut sayısını da gösterir (`commands`).
- Sınır: kuyruk "bekliyor" durumu panoda ayrı gösterilmez (ajan sohbetinde not düşer); kilit yalnız aynı uygulama örneği içindedir; bildirim desteklenmeyen platformda sessizce atlanır; gerçek ajanla elle denenmedi.

## Paralel ajan oturumları: ayrı çalışma ağacı (G26)
- Ayarlar > Yapay zekâ'da "Ayrı çalışma ağacı kullan" açıksa ajan görevi (yalnız ajan kipi) `electron/ai/agent-worktree.cjs` ile userData altındaki (depo dışı) ayrı bir `git worktree`'de, `nova-agent/<runId>` dalında çalışır; ana klasöre dokunmaz, `run-board` kökü ağaçtır (kilit/çakışma ağaç başına). Klasör git deposunun kökü, güvenilir ve ≥1 commit olmalı; commit edilmemiş değişiklikler ajanın ağacında görünmez.
- Bitişte değişiklikler dala commit edilir (sabit kimlik, `--no-verify`). Panel (`AgentWorktreePanel`): farkı göster (sır maskeli, ≤200 KB), **birleştir** (ana ağaç temiz + yarım işlem yok; çakışmada ana depoda birleştirme durumu kalır → Git panelindeki çakışma çözücü), **birleştirmeyi geri al** (yalnız HEAD hâlâ birleştirme sonucuysa ve ağaç temizse ön-birleştirme commit'ine `reset --hard`), **at** (ağaç + dal silinir). Üçü `confirmed === true` + kimlik biçimi ister; yol renderer'dan gelmez; ağ/itme yok.
- Kayıt `agent-worktrees.json` (yol, dal, taban SHA, etiket ≤60; istem/içerik yok, ≤30 kayıt). Sınır: bitmemiş/yarım kalan ağaçlar uygulama kapanınca otomatik temizlenmez (panelden "at"); birleştirme squash değil düz merge; gerçek ajanla elle denenmedi.

## Alt görev devri (G27)
- Ayarlar > Yapay zekâ > "Alt görev devri" (varsayılan kapalı; 1–4 eşzamanlı alt ajan, öneri 2). Açıkken ve profil `full` iken ana ajan `delegate_tasks` aracını görür: ≤4 bağımsız alt görev (başlık ≤50, talimat ≤4000). **Plan onay kartıyla** kullanıcıya gösterilir (reddedilirse alt ajan başlamaz).
- Her alt görev `handleRun(…, sub)` ile ayrı ajan oturumu olarak koşar (etiket `↳ başlık`, panoda görünür, maxSteps 15): önce ayrı worktree (G26) denenir, git deposu değilse ortak klasörde klasör kilidiyle sırayla. Alt ajan `delegate_tasks` görmez (derinlik 1); olayları sohbete gitmez, **onay istekleri ana oturumun onay kartına** (`↳` önekiyle) yönlenir; ana ajan iptal edilirse alt ajanlar da iptal olur. Bitince ana ajana her alt görevin kısa özeti (son ≤1200 karakter, sır maskeli), dosya sayısı ve worktree notu döner; alt görev değişiklikleri **otomatik birleşmez**, kullanıcı panelden birleştirir.
- Sınır: alt ajanlar ana ajanın bağlamını görmez (yalnız talimat); ana ajan kendi worktree'sindeyse alt ağaçlar ana klasörün HEAD'inden açılır; yerel modelde gerçek eşzamanlılık Ollama'nın paralel istek ayarına bağlı; gerçek ajanla elle denenmedi. Veri akışı değişmez (aynı yerel model).

**Yarım ağaç temizliği (26.12.2026):** `agent-worktree.cjs` `sweep()` açılıştan 30 sn sonra: dizini kaybolmuş kayıt (dal güvenli `-d` ile) ve 7 günden eski running/error ağaç atılır; ready/merged'a dokunulmaz. Test: `agent-worktree-sweep.test.cjs`.

**Alt görev bağlamı (26.12.2026, G27):** alt ajan ilk mesajında `[Ana görev (özet)]` (son kullanıcı mesajı, ≤600) + isteğe bağlı `[Ortak bağlam]` (modelin `delegate_tasks.context` alanı, ≤1500) + `[Senin alt görevin]` alır; tümü sır maskeli, sohbetin kalanı ve araç çıktıları aktarılmaz. Test: `agent-delegate.test.cjs`.

**Sırada durumu (26.12.2026, G4):** klasör yazma kilidini bekleyen ajan panoda `queued` ("Sırada (klasör meşgul)") görünür, kilit alınınca `running`'e döner. Test: `agent-ctr-extras.test.cjs`.

**Kontrol noktası kalıcılığı (26.12.2026, G2):** kayıtlar bellekle birlikte `userData/checkpoints/<runId>.json` olarak yazılır (seal/apply sonrası), açılışta >7 gün olanlar silinir, `clear` dosyayı da siler. Diskten yükleme yalnız kaydedildiği klasör şu an açıksa geçerlidir; kök dışı yollar atılır, bozuk dosya sessizce boş döner. **KVKK:** ajanın değiştirdiği dosyaların ESKİ/YENİ içeriği (gizli dosyalar zaten ajan tarafından yazılamaz) yalnız bu cihazda, 7 gün saklanır; amaç geri alma; yurt dışı aktarım yok; silme: `clear`/7 gün. Test: `checkpoints-persist.test.cjs`.

**`run_command` etkileri geri alınabilir (27.12.2026):** `electron/ai/cmd-effects.cjs` komuttan ÖNCE git deposunda (yalnız git; değilse izleme yok) izlenen+izlenmeyen (gitignore dışı) dosyaların boyut/mtime özetini ve eski içeriği alır (izlenen: `git stash create` görüntüsü — çalışma ağacı/dizin/dal değişmez, nesne veritabanına yalnız sarkık commit; izlenmeyen: ≤256 KB metin), SONRA değişen/oluşan/silinen dosyaları `checkpoints.recordBefore` ile kontrol noktasına yazar; "bu adımdan öncesine dön" komutun dosya etkilerini de geri alır (ignore dosyaları, ikili/büyük dosyalar hariç; en çok 200 dosya). **Git geçmişi geri alınmaz:** HEAD/dal değişimi araç çıktısında raporlanır (`git reset --soft <eski>` önerisi, otomatik reset yok). Aynı boyut+mtime ile yeniden yazılan dosya fark edilmez (sınır). Test: `cmd-effects.test.cjs` (gerçek git). **Gerçek model denemesi (qwen2.5-coder:7b):** model `run_command` ile dosya düzenleyip yeniden adlandırdı; etki notu çıktıda göründü, kontrol noktası planı (restore/delete/restore) uygulanınca depo komut öncesi temiz duruma döndü.
