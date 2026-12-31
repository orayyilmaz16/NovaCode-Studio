---
type: ayrinti
parent: ai-assistant
purpose: Ayrı Ajanlar penceresi (Agent Window): düzen, sağ panel sekmeleri, konum, ortam menüsü, özelleştirmeler ve canlı eklenti bağlantıları
status: güncel
---
# AI asistanı: Ajanlar penceresi

> Özelleştirmeler penceresi, konum sekmesi, ortam menüsü ve sadeleştirme: [[ai-agent-ozellestirme]].

> Üst aksiyon: [[actions/ai-assistant|ai-assistant]] (kurallar, güvenlik sınırları ve doğrulama orada). Bu not o aksiyonun ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## Ajan penceresi (07.12.2026)
`src/components/AgentWindow.tsx` (metinler `src/i18n/uiTextAgentWin.ts`, 8 dil): başlık hapında AI düğmesinin yanındaki `Bot` düğmesi / palet komutu `agentWin` (`App.tsx` → `toggleAgent`, `agentOpen`). Pencere yalnız çerçevedir: içinde `AIAssistant preferAgent` (klasör açıksa Ajan modunda başlar) çalışır, yani motor, oturumlar, araçlar, onaylar ve MCP yan panelle aynıdır. Sol şerit: model (`aiAgentModel`), otonomi (`aiAgentAutonomy`), MCP sunucuları (`mcpStore`; başlat/yeniden başlat), "MCP sunucularını yönet". Büyüt durumu `nova.agentWin.max`. Yan panelle **karşılıklı dışlama** (aynı `localStorage` oturum deposu; iki canlı örnek birbirinin kaydını ezerdi). Kapanınca bileşen sökülür, oturum `AIAssistant` unmount'unda kaydedilir; çalışan bir istek ana süreçte sürer ama akış durumu ekrana geri bağlanmaz (yan panelle aynı). Duyarlılık: ≤768 px tam ekran kâğıt, şerit `@container` ile çekmece; hareket `style.css` `.aw-*` (jeton + `prefers-reduced-motion`). Açıkken `<html data-overlay-open>` (başlık sürükleme bölgesi). Test: `agent-window.test.cjs`. **Çok sağlayıcı yok:** 12.11.2026 kararı (yalnız yerel Ollama, KVKK) korunur; "çok model" = Ajan/Sohbet için ayrı yerel model seçimi.

**Ayrı düğmeler (07.12.2026):** Başlıkta YZ ve Ajan düğmeleri artık arama hapının içinde değil, yanında ayrı kapsül (`.hdr-ai-btn`, `float-card`); etiket (`actAI` / `agentWinOpenIn` "Ajanlarda aç") hover/odakta `grid-template-columns` ile yaylanarak açılır, `aiButtonVisible` kapalıyken genişlik/kenarlık/boşluk animasyonla sıfırlanır. Yatay kayma için `translate` kullanılır (`ai-button.test.cjs` RTL kuralı).

## Ajan penceresi düzeni (07.12.2026)
`AgentWindow.tsx` üç sütun: sol (Yeni oturum, Sohbetler, Başlarken, Özelleştirmeler), orta (karşılama + `AIAssistant`), sağ (Değişiklikler/Dosyalar). Sohbet motoru yine AIAssistant'tadır; pencere ile köprü pencere olaylarıdır: `nova:ai-new`, `nova:ai-open` (detail=id), `nova:ai-sessions` (`saveSessions` yayar). Kişisel veri: kullanıcı adı gösterilmez, yeni veri akışı yok.

## Ayrı Ajanlar penceresi ve Eklentiler (07.12.2026)
- `electron/app/agent-window.cjs` `createAgentWindow` (12.12.2026'da `electron-main.cjs`'den ayrıldı; davranış testi `agent-window-ipc.test.cjs`): `?window=agent`, `setAppDetails` ile ayrı görev çubuğu öğesi, `public/agent-icon.{png,ico}` + `agent-logo.svg`. `main.tsx` `isAgentWin` ile `AgentApp.tsx`i yükler (klasör `agent:context`, dosya ağacı/git IPC'den).
- Ajan->ana: `agent:to-main` (`open-file`, `open-settings`, `open-mcp`, `dock`); ana: `agent:request`. Ana pencere durumu: `agent:state`.
- Üst çubuk ortasında Sohbet/Ajan: `nova:ai-mode` (seç) + `nova:ai-mode-state` (geri bildirim). `AIAssistant llm` başlık/kip şeridini gizler, `.ai-llm` CSS'i okuma sütununu ortalar.
- Eklentiler: `services/agentPlugins.ts` (localStorage `nova.agent.plugins.*`, `storage` olayıyla pencereler arası eşitleme), `composePluginInstructions` yönergeleri 880 karakterle sınırlayıp `ai:run` `instructions` alanına ekler (sunucu sınırı 1500). Kişisel veri yok; içerik yalnız yerel modele gider.

## Canlı eklenti bağlantıları (07.12.2026)
`agentPlugins.ts`: `live: 'git'|'mcp'|'workspace'` eklentileri her mesajda `readLive` ile çalışan uygulamadan veri okur (git durumu, `mcpStore`, `readDirectory`), `livePluginContext` bunları `<live-data source>` bloğu yapıp son kullanıcı iletisinin başına ekler (en çok 600 karakter/kaynak). Sahte/örnek veri yok: kaynak yoksa `ok:false` ve arayüzde "Bağlı değil". KVKK: dosya adları/dal adı yalnız yerel modele gider, kaydedilmez.

## Agent Window sağ panel sekmeleri (07.12.2026)
`AgentWindow.tsx` sağ panel sekmeleri: Plan · Değişiklikler · Dosyalar · Tarayıcı (Terminal artık üst çubuktan açılan alt panel: `AgentTerminal.tsx`) · Biten · Otomasyonlar (`PaneTab`); yeni sekmeler `AgentSidePanes.tsx`. **Plan/Biten:** en son ajan sohbetinin `ToolCard`/`Approval` verisinden türer (yeni veri akışı yok; `nova:ai-sessions` ile tazelenir). **Tarayıcı:** `localUrlOf` yalnız `http://localhost|127.0.0.1` kabul eder, sandbox'lı iframe (`allow-same-origin` YOK), CSP `frame-src` ile de sınırlı. **Terminal:** `useAgentTerminal` kendi PTY oturumunu (`ag-…` kimliği, çalışma klasörü) açar; `electron/terminal/pty.cjs` çıktıyı oturumu başlatan pencereye (`e.sender`) yollar (önceden hep ana pencereye gidiyordu), pencere kapanınca oturum durdurulur; çıktıdaki yerel adres Tarayıcı'ya önerilir. **Otomasyonlar:** `services/agentAutomations.ts` (localStorage `nova.agentWin.auto`/`autoLog`, ≤20 kayıt, ad ≤60, istem ≤2000); `useAutomationScheduler` 30 sn'de bir, ajan boştayken ve klasör açıkken zamanı gelen ilkini `nova:ai-send` ile gönderir; `AIAssistant` yeni ajan sohbeti açıp `send` eder — ek yetki yok, otonomi/onay (`aiAgentAutonomy`) aynen geçerli. Yalnız pencere açıkken çalışır (arka plan zamanlayıcı yok). Şablonlar `aiTask*` metinlerinden gelir. KVKK: veri cihazda, istem yerel Ollama'ya; yurt dışı aktarım yok.

**Yerleşim (07.12.2026, kurucu isteği):** Otomasyonlar sol kenar çubuğuna (açılır bölüm), Plan/Değişiklikler/Dosyalar/Tarayıcı/Terminal/Biten sağ panelin yanındaki ayrı dikey simge şeridine (`PANES`, `nav`) taşındı; aktif simgeye yeniden basmak paneli kapatır. `PaneTab` artık `auto` içermez.

**Otomasyon görünümü, git durumu, uzak bağlantılar (07.12.2026, kurucu isteği):** Otomasyonlar sol şeritte "Özelleştirmeler" altında ayrı düğme (`view === 'auto'`, orta alanda `AutomationsPane`); açılır bölüm kalktı. **Değişiklikler** (`ChangesPane`): `GitSummary` (dal, ahead/behind, upstream) + `GitFile` (`index`/`worktree`/`untracked`/`conflict`) ile commit edilmedi/temiz, hazırlandı/hazırlanmadı/çakışma grupları, Eklendi/Silindi/Değiştirildi/Yeniden adlandırıldı etiketleri, `gitLog(root, 5)` ile son commitler; yalnız okur. **Uzak bağlantılar** (`AgentRemote.tsx`, üst çubuk): `ssh:statusAgent` (`electron/remote/ssh.cjs`, yalnız ajan penceresi; `fromAgent`) yalnız `{id, ad, bağlı}` + etkin `hostId` döner — adres, kullanıcı, anahtar yolu, sır YOK; bağlanma/parola/parmak izi onayı `ssh:*` ile yalnız ana pencerede kalır. "Bağlantıları yönet" `agent:to-main` `open-remote` (beyaz listeye eklendi) → ana pencerede `RemoteDialog`. Menü açıkken 4 sn yoklama, gizliyken yok.

**Düzeltme (07.12.2026):** Otomasyonlar düğmesi sol şeritte "Yeni oturum" altına alındı. `AgentRemote` her zaman görünür (`agentWin.remoteStatus` yoksa — eski preload — uyarı gösterir). `git:numstat` (`electron/git/git.cjs`, `gitNumstat`): `git diff HEAD --numstat -z` (commit yoksa `--cached`) + izlenmeyen dosyalar için satır sayımı (≤200 dosya, ≤1 MB, ikili ve `SECRET_FILE` atlanır); yalnız sayı döner, içerik değil. `ChangesPane` dosya başına `+N −M`, toplam ve commit satırlarını gösterir. Test: `git-numstat.test.cjs`.

## Sohbet merkezi ve özelleştirme (08.12.2026)
Ajan penceresinde (`llm`) sohbet başlığı (ChatSessions: ara/ad/sabitle/sil/dışa aktar) artık görünür ve ortalanmış sütundadır. `ChatAppearance` + `services/chatPrefs.ts`: genişlik, yazı boyutu, aralık, balon/düz, 6 vurgu rengi; `localStorage` `nova.chat.prefs`, yalnız yerel, kişisel veri yok. Vurgu, `.ai-llm` kapsamında `--color-indigo-*` değişkenlerini değiştirerek uygulanır. Karşılama: `nova:ai-session-state` olayıyla boş etkin sohbette son sohbet kartları. Animasyon jetonları `motion.md`, hareket azaltmada kapanır.

## Boş sohbet görünümü (08.12.2026)
Oturumda ileti yokken iletiler alanında ortalanmış `aiEmptyTitle` başlığı gösterilir; giriş kutusu dikey ortaya yakın durur (üstte başlık, altta boş `flex-1` ayırıcı) ve yer tutucu `aiPlaceholderIdea` olur. Bot ikonu, `aiWelcome` metni ve hızlı öneri kartları kaldırıldı (anahtarlar sözlükte duruyor). İleti gelince kutu alta iner.

## Karşılama kaldırıldı (08.12.2026)
Agent Window orta sütununda boş oturumda üstte görünen logo + "Hadi üretelim" + son sohbet kartları kaldırıldı (kurucu isteği); sohbet kutusu ortada tek başına durur. Son sohbetler sol şeritteki listeden açılır.

## Pencere şeması (08.12.2026)
Boş oturumda Agent Window'da giriş kutusunun altında Editör penceresi → Agent Window küçük şeması çıkar (VS Code gibi aşağıda; başlığın üstünde değil). "Agent Window" adı çevrilmez, "Editör penceresi" `aiEditorWindow` ile 8 dilde.

## Karşılama düzeni v2 (08.12.2026)
Agent Window (`llm`) boş oturum: şema (Editör penceresi → Agent Window) en üstte, altında `agentWinCook` başlığı, composer'ın üstüne yapışık "Bu bilgisayar / klasör adı" sekmesi. Önceki "şema altta" kararının yerini aldı (kurucu ekran görüntüsü).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[is-yuku-7-tur-sohbet-git-olcum]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
