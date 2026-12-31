---
type: ayrinti
parent: ui-design
purpose: Ajanlar penceresinin (Agent Window) görsel düzeni ve sol şerit tasarımı
status: güncel
---
# Arayüz: Ajanlar penceresi

> Üst aksiyon: [[ui-design]] (kurallar, güvenlik sınırları ve doğrulama orada). Bu not o aksiyonun ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## Agent Window sol şerit
09.12.2026: "Özelleştirmeler"in üstündeki `AgentGithub` listesi şeritten kaldırıldı (depolar üstteki GitHub menüsünde). `AgentGithub.tsx` kullanılmadığı için 24.12.2026'da silindi.

09.12.2026: sol gezinme kapanınca görüntüleyici boşalan yeri devralır (`AgentWindow` `settled.left`); sohbet sütunu `.aw-chat-col` (max 920px, ortalı); kod/fark satırı hover + `aw-term-in [data-row]` girişi.

09.12.2026: gözatılan GitHub deposu (`repoView`) `services/agentActiveRepo.ts` deposuna yazılır; `LocationPicker` klasör düğmesi ve sol şerit başlığı klasör yerine depo adını (`FolderGit2`) gösterir. Klasör değişince / Dosyalar sekmesine dönülünce temizlenir; yalnız bellekte, veri aktarımı yok.

## Agent Window (07.12.2026)
Ayrı pencere, üst çubukta ortalı Sohbet/Ajan anahtarı, `.ai-llm` okuma sütunu, Eklentiler görünümü; hareket jetonları ve `aw-*`/`plg-*` sınıfları kullanılır, gölge yok.

Agent Window üst çubuğu: yalnız boş dolgular `app-drag`; düğmeler hiçbir sürükleme bölgesinin içinde değil (Windows'ta sürükleme bölgesi tıklamayı yutar). Dar pencerede (<896 px) şeritler çekmece: aynı anda biri, seçimden sonra kapanır.

Agent Window şeritleri: `.aw-rail[data-open]` genişlik+opacity+visibility (gecikmeli) geçişi, `.aw-rail-in` sabit genişlik (içerik sıkışmaz), `.aw-rail .aw-in` açılışta yeniden oynar; dar pencerede (`@container <896px`) translateX çekmece. Süreler `--dur-*`/`--ease-*` jetonları; azaltılmış harekette kapalı.

Agent Window dosya görüntüleyici (`AgentFileView.tsx`, 08.12.2026): dosya açma editöre gitmez. `AgentWindow.openView` sohbet ile sağ panel arasındaki ayrı `aside.aw-viewer` bölmesini açar (`vtabs`, kalıcı değil; `aw-rail` genişlik geçişi, dar pencerede çekmece). Sekme şeridi (`aw-tab-in`), ikiye bölme (`aw-split-in`, odaklı panel sekme tıklamasını alır), Tüm kod/Değişiklikler anahtarı: değişen dosya `git:diffFile` ile yüklenir, LCS satır farkı tüm kodda satır içi yeşil/kırmızı + sol çubuk + sağ taşma cetveli; katlı görünüm 3 satır bağlam. Değişmeyen dosya düz satır numaralı metin (4000 satır sınırı). Okuma mevcut `fs:readFile` ile; yeni IPC yok. Sözdizimi: Monaco'nun tokenizer'ı (`loader.init()` + `editor.colorize` ile dil yükle, `editor.tokenize`), `tk-*` sınıfları `--ansi-N` değişkenlerinden (tema uyumlu), girinti kılavuzu `tk-ind` (`indentUnit` ile dosyadan), satır kaydırma anahtarı `nova.aw.view.wrap`; silinen satırlar eski sürümün tokenlarıyla. Monaco yüklenemezse düz metin. Sohbet bağlantıları `nova:aw-view` olayıyla gelir. "Editörde aç" `onOpenFile` prop'unu çağırır.

Agent Window alt terminal (`AgentTerminal.tsx`, 08.12.2026): `useAgentTerminals` oturum gruplarını (sekme) ve bölünmüş panelleri yönetir (en çok 8 grup, grup başına 4 panel; yan etkiler `groupsRef` ile güncelleyici dışında). `TerminalDock`: Terminal/Çıktı sekmeleri, + / profil menüsü (`pty:profiles`, `checked` ile varsayılan, `nova.aw.term.shell`), böl, kapat, büyüt. Çıktı = sohbetlerdeki araç kartları (yalnız bu cihaz). Pencere kapanınca tüm PTY'ler durur; yol/kabuk doğrulaması ana süreçte (`pty.cjs`) aynen geçerli, yeni IPC yok.

Agent Window üst çubuk (08.12.2026): sağ panel düğmesi `PanelRightOpen`; yanında Terminal düğmesi sohbet kartının altında `aw-term` çekmecesini (yükseklik geçişi, `nova.aw.term` anahtarı) açar; `terminal` sağ panel sekmesi kaldırıldı (tek `TerminalPane`).

Üst çubuk Agent Window düğmesi her zaman görünür (klasör şartı 08.12.2026'da kalktı); yalnız `aiButtonVisible` ve `agentWinButton` ayarları gizler (`agentButtonVisible`). Palet girişi ve kısayol da bağımsız.

Kenar çubuğu açılışı: içerik `(sbMounted || sidebarShown)` ile açılış karesinde bağlanır (eskiden efekt sonrası bir kare gecikmeli ve `animate-sidebar-in` ile çift hareket); kapanışta 300 ms (`--dur-slow` 260 ms + pay) sonra kalkar. `.sidebar-shell` `contain: layout paint style`; genişlik `--ease-out-soft`; açılışta kart `--stagger/2` gecikmeyle gelir.

Agent Window (08.12.2026): kabuk koyu gri (`--aw-bg`), paneller ayrı yuvarlak kartlar (`--aw-card`, `--aw-r` 14 px; pencere `--aw-r-outer` 18 px). Yansıma düz üst kenar çizgisidir (`--aw-edge`), degrade ve ek gölge yok.

Agent Window sol şerit (08.12.2026): kart değil, üst çubukla aynı zeminde birleşik; yalnız orta/sağ/simge listesi kartlardır. Dar pencerede (`<896px`) şerit kart görünümlü çekmecedir.

Agent Window sağ yan çubuk (08.12.2026): editör etkinlik çubuğu gibi; simge 19 px, etkin sekmede yan gösterge + vurgu rengi, panel başlığı küçük büyük harfli editör kenar çubuğu başlığı. Tek vurgu (indigo) korunur.

**Fast Refresh kuralı (08.12.2026):** `.tsx` bileşen dosyası yalnız bileşen (ve tip) dışa aktarır; hook, sabit ve yardımcılar `src/services/` altına taşınır, yoksa Vite "Could not Fast Refresh (export is incompatible)" uyarısı verip sayfayı tam yeniler. Örnek: `agentPaneUtils.ts`, `agentTerminals.ts`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ui-design]]
- **Kardeş notlar:** [[ui-bars]] · [[ui-design-cerceve-ust-cubuk-etkinlik-seridi-yan-pa]] · [[ui-design-gecmis]] · [[ui-design-katman-sirasi-z-index-ve-ayarlar-pencere]] · [[ui-git-panel]] · [[ui-onay-roving-kontrast]] · [[ui-responsive]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
