---
type: ayrinti
parent: ai-assistant
purpose: Ajan akışı (7. iş yükü, 2. dilim): araç sonucu önbelleği, tek adım kipi, doğrulama kapısı, oturum izinleri
---
# AI asistanı: ajan akışı

> Üst aksiyon: [[actions/ai-assistant|ai-assistant]]. Güvenlik katmanı: [[ai-ajan-guvenligi]]. Liste: [[is-yuku-7-tur]] G5, G8, G17, G62.

Kod: `electron/ai/agent-flow.cjs` (saf) + `ai-tools.cjs` (`runTool` sarmalayıcısı) + `ai.cjs` (döngü). Test: `scripts/tests/agent-flow.test.cjs` (gerçek `ai:run` döngüsü, sahte OpenAI-uyumlu SSE modeli).

## Araç sonucu önbelleği (G62)
`read_file`, `list_dir`, `search_text` sonuçları çalıştırma boyunca önbelleğe alınır (en çok 100). `read_file`/`list_dir` anahtarına dosyanın mtime+boyutu girer: dışarıdan değişen dosya eski içerikle yanıtlanmaz. Yazma, komut ve MCP çağrısı (finally) önbelleği temizler; hata/istisna sonuçları kaydedilmez. Amaç: aynı dosyayı tekrar okuyan küçük modellerde token ve süre tasarrufu. Veri yalnız bellekte, çalıştırma bitince gider.

## Tek adım kipi (G8)
Ayar `aiAgentStepMode` (varsayılan kapalı). Açıksa her araç turundan sonra onay kartı (`tool: 'step'`) çalışan araçların kısa listesini gösterir; ret ajanı durdurur ("Tek adım kipinde durdurdun"), onay sonraki model çağrısına geçer. Mevcut onay altyapısı kullanılır.

## Doğrulama kapısı (G5)
Ayar `aiAgentVerify` (varsayılan **kapalı**; komut çalıştırır). Ajan dosya değiştirip bitirmek istediğinde projenin kendi komutları bulunur (`detectVerifyCommands`): `package.json`'da tanımlı `typecheck`/`type-check`/`lint`/`test` betikleri → `npm run <ad>` (en çok 3), yoksa `tsconfig.json` → `npx tsc --noEmit`; Cargo/go/pytest işaret dosyaları → `cargo check` / `go vet ./...` / `pytest`. Komutlar **otonom izin listesiyle sınırlıdır** (bilinmeyen komut üretilmez) ve `runTool('run_command')` üzerinden çalışır: onay, güven, profil ve risk kuralları aynıdır; kullanıcı komutu reddederse doğrulama sessizce atlanır. Geçerse ek model çağrısı yapılmadan "✓ Doğrulama geçti" yazılır; başarısızsa çıktı modele verilir (en çok 2 tur), hâlâ başarısızsa "doğrulanamadı, kendin kontrol et" denir. Danış (salt okunur) profilinde çalışmaz.

## Oturum izinleri (G17)
Düzenleme araçları (`write_file`, `replace_in_file`, `edit_lines`) için onay kartında "Bu oturumda bu aracı hep onayla" düğmesi; izin yalnız bellekte, sohbet oturumu + araç başına (sunucu adı sabit `nova`), **komutlara asla verilmez** ve risk/gizli bilgi etiketi taşıyan çağrılarda geçmez (ana süreç `risk` alanı ekler). Paneldeki "Oturum izinleri" satırı etkin izinleri listeler, tek tıkla geri alır; sohbet silinince izinler düşer.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-guvenligi]] · [[ai-ayar-onizleme-uc]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Ret gerekçesi (G12, kısmi)
Düzenleme onay kartında **Reddet + neden**: kullanıcı kısa bir gerekçe yazar (en çok 300 karakter; denetim karakterleri atılır, `cleanReason`). `ai:approve` 4. argüman olarak alır, yalnız ret kararında saklar; araç sonucu `Kullanıcı reddetti. Gerekçe (kullanıcı): …` olarak modele döner, ajan aynı değişikliği tekrarlamaz. Kabulde gerekçe yok sayılır. Gerekçe yalnız kullanıcının yerel modeline gider. Satır/parça bazlı kabul (`ApprovalLines`) ve oturum izni zaten vardı; dosyalar arası "değişiklik seti" toplu görünümü (G12'nin kalanı) açık.

## Değişen dosya rozetleri (G65)
Ana süreç `done` olayında `changed` listesini yollar; `src/services/agentTouched.ts` (bellek içi, en çok 200 yol, ayraç/harf duyarsız) son turun kümesini tutar. Gezginde o dosyalar mor noktayla işaretlenir; sohbetin altında **N dosya değişti · sıradakini incele** çubuğu her tıklamada sıradaki dosyayı açar (döngüsel), X rozetleri temizler. Diske yazılmaz, yeni IPC yok. Test: `agent-touched.test.cjs`. Sekme rozeti açık.

## Hazır görev şablonları (G6, 25.12.2026)
Klasör açıkken `/` seçicisinde `/task-fix`, `/task-test`, `/task-refactor`, `/task-docs`, `/task-deps` (+ isteğe bağlı açıklama: `/task-fix giriş sayfası çöküyor`). `taskTemplates.ts` ön yönergeyi kurar (en küçük değişiklik, ilgisiz dosyaya dokunma, gizli dosyaları okuma/yazma, kullanıcının dilinde yanıt) ve fix/test/refactor için **doğrulama adımı** ekler: projede zaten var olan typecheck/lint/test komutlarını çalıştır, komut uydurma, sonucu dürüstçe bildir. `/task-deps` yalnız **analiz**: bir şey kurmaz, ağ komutu çalıştırmaz. Hepsi `askAssistant(…, 'agent')` ile ajan kipinde gider; onay, izin profili ve sır bekçisi aynen geçerli. Adlar `RESERVED`: kullanıcı şablonu bunları ezemez. Kullanıcının kendi şablonları zaten `.nova/commands/*.md` (özel komutlar, `{{args}}`/`{{ad:varsayılan}}`). Açıklama yoksa açık dosya adı (gizli değilse) ipucu olur. Test: `task-templates.test.cjs`.

## Görev panosu (G1, 25.12.2026)
`/plan` yanıtı artık canlı pano (`PlanApproval.tsx`, saf mantık `agentPlan.ts`): onaydan önce adım **ekle/sil/yukarı-aşağı taşı** (en çok 20 adım, 300 karakter, satır sonu tek satıra iner). Uygulama istemi düzenlenmiş sırayı izler ve ajandan her adımın ardından tek başına bir satır ister: `STEP n: done` ya da `STEP n: blocked - neden`. Pano plandan sonraki ajan yanıtlarını (`followText`) `parseProgress` ile okuyup her adımı **yapılacak / sürüyor / bitti / engelli / atlandı** gösterir (çalışırken ilk bitmemiş adım "sürüyor"; ajan durunca "sürüyor" kalmaz). Satır başında olmayan ya da bilinmeyen numaralı işaretler sayılmaz. Yeni IPC/yetki yok; uygulama adımları normal onay kurallarına tabidir. Açık: adıma tıklayınca ilgili dosya/komut çıktısına gitme; pano yalnız `/plan` ile gelen adımları izler. Test: `plan-board.test.cjs`.

## Sohbet JSON dışa/içe aktarma (G43, 25.12.2026)
Markdown dışa aktarma zaten vardı (`sessionToMarkdown`, sır maskeli). Eklenen: sohbet listesinde **JSON dışa aktar** düğmesi ve alt çubukta **içe aktar** (yükleme simgesi). `chatTransfer.ts`: dışa aktarma yalnız `{format:'nova-chat', version:1, title, mode, createdAt, messages:[{role,text}]}`; araç çıktıları, onaylar, görseller, kullanım sayaçları yok; metin ve başlık `redactText` ile maskelenir. İçe aktarma yalnız kullanıcının seçtiği yerel dosya: ≤2 MB, biçim adı ve sürüm denetimi, ≤500 ileti, ileti başına ≤50.000 karakter, yalnız `user/assistant` rolü, bilinmeyen alanlar atılır (prototip kirliliği yok), yeni kimlik verilir (mevcut sohbetin üzerine yazmaz), etkin kipe eklenir, gelecek tarihli `createdAt` yok sayılır. KVKK: dosya kullanıcının seçtiği yere yazılır/oradan okunur; ağ ve saklama yok; maskeleme sezgiseldir, dışa aktarılan dosyada kişisel veri kalabilir (kullanıcı paylaşmadan önce gözden geçirmeli). Test: `chat-transfer.test.cjs`.

## Düşünme izi görünümü (G46, 25.12.2026)
Akıl yürüten yerel modeller (deepseek-r1, qwen3…) yanıtın başına `<think>…</think>` yazar. `thinkTrace.ts` (`splitThink`, `stripThink`, `hasThink`) bunu ayırır: sohbette **katlı `<details>`** ve soluk/italik stilde ("Düşünme izi"; akış sürerken kapanmamış blok "Düşünüyor…" der, etiketler çıktıya girmez). **Varsayılan olarak atılır:** mesaj kopyalama, Markdown ve JSON dışa aktarma, ve sonraki isteklerin model geçmişi (eski düşünme izleri bağlamı şişirmesin; son kullanıcı iletisi etkilenmez). Sadece düşünce içeren ileti dışa aktarmada hiç yer almaz. Yeni ayar/IPC/veri yok; ana süreç yanıtı olduğu gibi akıtır. Açık: izi kopyalamaya dahil etme seçeneği yok; `reasoning_content` alanı olan sağlayıcılar ayrıca ele alınmadı (yerel Ollama `<think>` kullanır). Test: `think-trace.test.cjs`.

## Sesli yanıt okuma (G44, 25.12.2026)
Biten her yanıtın eylem satırında (kopyala yanında) hoparlör düğmesi (`SpeakMsg.tsx`, mantık `speak.ts`): tıkla oku, tekrar tıkla durdur. Tarayıcı/işletim sisteminin **yerel** konuşma sentezi (`speechSynthesis`); yalnız `localService` sesleri kullanılır, arayüz diline uyan yerel ses yoksa **okunmaz** ve kısa uyarı verilir (bulut sesine düşülmez, metin dışarı gitmez). Okunmayanlar: düşünme izi, kod blokları, satır içi kod, bağlantı adresleri, işaretler; en çok 4000 karakter. Aynı anda tek okuma (yenisi öncekini keser). Ağ çağrısı, kayıt, yeni ayar yok. Açık: ayarlardan hız/ses seçimi yok; ses listesi bazı sistemlerde geç yüklenir (ilk tıklamada "yerel ses yok" çıkabilir, ikinci denemede çalışır); gerçek cihazda elle denenmedi. Test: `speak.test.cjs`.

## İletiyi düzenle ve yeniden üret (G41, 25.12.2026)
Kullanıcı iletisinin yanındaki kalem düğmesi (`data-edit-msg`; yanıt sürerken gizli): `chatBranch.ts` `editFromMessage` o iletiyi ve sonrasını **"(önceki sürüm)" adlı ayrı sohbete kopyalar** (yeni kimlikler, derin kopya, kilitli başlık, sabitsiz), etkin sohbeti o iletinin öncesine kısaltır, metni giriş kutusuna koyar. Hiçbir ileti kaybolmaz; eski dalı sohbet listesinden silebilirsin. Yalnız metinli kullanıcı iletisi düzenlenir. Bu, G40 (sohbet dalları arasında geçiş) için de temel: dal şimdilik ayrı sohbet olarak durur. Veri yalnız bu cihazda. Açık: eklenen görseller düzenlemede taşınmaz (iletide yalnız sayı tutulur); dallar arasında bağlantı/ağaç görünümü yok (G40). Test: `chat-branch.test.cjs`.

## Sohbet yer imleri (G47, 25.12.2026)
Her iletide (kullanıcı ve biten asistan yanıtı) yer imi düğmesi (`MarkBtn`, `aria-pressed`); işaretli iletiler başlıktaki **Yer imleri** listesinde (`ChatBookmarks.tsx`, yalnız işaret varsa görünür) etiketle (başlık işareti/düşünme izi/kod çiti atılır, ≤70 karakter) sıralanır; tıklayınca mevcut `gotoMsg` kaydırması o iletiye gider. İşaret `ChatMsg.bookmark` olarak mevcut oturum deposunda (yalnız bu cihaz) durur, sohbet başına en çok 50; sohbet silinince gider. Sohbet dışa aktarmaya (Markdown/JSON) girmez. Mantık `chatBookmarks.ts`. "Sabitleme" olarak sohbet düzeyi sabitleme zaten vardı. Açık: iletiyi listeden kaldırma yalnız iletideki düğmeyle; uzun sohbette "içindekiler" olarak ayrı bölüm başlıkları çıkarılmadı. Test: `chat-bookmarks.test.cjs`.

## Yerel kullanım istatistikleri (G77, 25.12.2026)
Ayarlar > Yapay zekâ altında **Yerel kullanım istatistikleri** (`UsageStatsPanel.tsx`): ajan çalıştırma sayısı, ortalama tur süresi, token (modelin bildirdiği giriş/çıkış), ajan onaylarının kabul oranı, satır içi düzenlemelerin (G31) kabul oranı; **Sayaçları sıfırla** düğmesi. `usageStats.ts`: yalnız **sayaçlar** (içerik, istem, dosya adı, kimlik yok), `localStorage` `nova.usage.stats.v1`, değerler tam sayıya yuvarlanır/üst sınırlanır, bozuk veri sıfırlanır, depolama hatası ana akışı bozmaz. Kancalar: sohbet `done` olayı (başarılı bitiş; hata/durdurma sayılmaz), `decide` (dizi onay = kabul), InlineEditCard (kabul / öneri görülüp kapatma = ret). KVKK: kişisel veri değil (anonim sayaç), yalnız bu cihazda, dışarı gönderilmez, ağ/analitik çağrısı yok (testle denetlenir), kullanıcı tek tuşla siler; yurt dışı aktarım yok. Açık: **kapatma ayarı yok** (yalnız sıfırlama); kod tamamlama ve `/ask` kipi öneri kabulleri sayılmaz; token "tahmin" değil modelin bildirdiği değerdir (bildirmeyen modelde 0). Test: `usage-stats.test.cjs`.

## Çökme günlüğü analizi (G51, 25.12.2026)
Ayarlar > Hakkında > Çökme günlüğü bölümünde **Yapay zekâ ile analiz et (yerel)** düğmesi (`crashAsk.ts`, IPC `ai:explain` türü `crash-log`): yerel çökme günlüğü (`crashlog:text`) önce renderer'da `redactText` ile maskelenir, kullanıcı adı içeren ev dizini yolları `<USER>` olur (Windows/macOS/Linux), en yeni ~6000 karakter satır sınırında alınır; ana süreçte ayrıca `scrubSecrets`. Yalnız yerel Ollama, saklanmaz, sonuç düz metin, "yalnız günlüğe dayan, uydurma" yönergesi. Terminal çıktısı için "seçip sor" akışı zaten vardı (`terminalAsk.ts`, G72 hataları kopyala). KVKK: veri = çökme günlüğü (teknik; yollarda kullanıcı adı olabilir, gizlenir); amaç = kullanıcının istediği teşhis; hukuki sebep = açık eylem; saklama yok; yurt dışı aktarım yok. Açık: günlük kullanıcı adı dışında kişisel veri içerebilir (maskeleme sezgisel); sonuç kopyalama düğmesi yok; gerçek Ollama ile elle denenmedi. Test: `crash-ask.test.cjs`.

## Sohbet dalları (G40, 25.12.2026)
Yanıtın altındaki dal simgesi (**Buradan dal oluştur**, `data-branch-msg`): sohbet o iletiye kadar (dahil) yeni bir sohbete kopyalanır (`branchAt`, ileti kimlikleri yenilenir, yer imi taşınmaz), `branchOf` kök sohbeti işaretler (dal dalı aynı köke bağlanır), dal açılır; asıl sohbet değişmez. Aynı köke bağlı sohbet varsa üstte **dal çubuğu** (`BranchBar`: Ana sohbet / Dal 1…) çıkar, tıklayınca geçilir (yanıt akarken geçiş kapalı). Saklama mevcut oturum deposu (`branchOf` yüklemede ≤80 karakter dize olarak doğrulanır), yeni veri türü yok; KVKK etkisi yok (yalnız yerel). G41 "düzenle ve yeniden üret" eski dalı da artık ayrı sohbet olarak kalır ama köke **bağlanmaz**. Açık: kök silinirse dallar bağımsız sohbet olur (çubuk kalan dallar için görünür); dallar arası fark görünümü yok; G41 eski dalı çubukta görünmez; görsel ekler taşınmaz. Test: `chat-dal.test.cjs`.
