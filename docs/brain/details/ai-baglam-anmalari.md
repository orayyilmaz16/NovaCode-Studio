---
type: ayrinti
parent: ai-assistant
purpose: Sohbette @ ile bağlam anmaları (7. iş yükü G20): @diff, @errors, @selection, @klasör/
status: güncel
---
# AI asistanı: @-bağlam anmaları

> Üst aksiyon: [[actions/ai-assistant|ai-assistant]]. Liste: [[is-yuku-7-tur]] G20 (G45 slash paleti zaten vardı: `/` komut ve MCP araç seçicisi `composerPicker.ts`).

`@` seçicisine **Bağlam** grubu ve klasörler eklendi:
- `@diff`: çalışma ağacının HEAD'e göre farkı. Yeni IPC `git:diffText` (`git diff --no-ext-diff --no-textconv --unified=2`; commit yoksa yalnız çalışma ağacı), `electron/git/diff-text.cjs` **gizli dosya bloklarını** (`SECRET_FILE`, `.git/`) atar ve 60 KB ile keser. Yol `isValidPath` ile doğrulanır.
- `@errors`: Sorunlar panelindeki hata ve uyarılar (en çok 40 satır, kök yola göreli).
- `@selection`: editörde seçili kod.
- `@klasör/`: dosya listesinden türetilen klasörler (en çok 300); modele o klasörün **dosya adları** (en çok 60, içerik değil) ve ajan için "list_dir ile bak" ipucu gider.

İçerik gönderim anında yerelde toplanır, `maskSecrets`'ten geçer, 6000 karakterle kesilir, iç kod çitleri etkisizleştirilir ve kullanıcı iletisinin önüne eklenir; görünen ileti değişmez. Yalnız kullanıcının yerel modeline gider. Tanıma: `findCtxMentions` yalnız tam sözcükleri sayar (`@diffusion` sayılmaz). Test: `context-mentions.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[is-yuku-7-tur-sohbet-git-olcum]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Sorunlar panelinden açıkla / düzelt (G38)
`ProblemsPanel` satırında (hata ve uyarıda) fareyle üstüne gelince iki düğme çıkar: **açıkla** (sohbet kipi, kodu değiştirmez) ve **düzelt** (ajan kipi). İstem `src/services/problemAsk.ts` ile kurulur: hata iletisi + dosya:satır:sütun + çevresindeki ±3 satır. Gizli dosyalardan (`.env`, anahtar, `.npmrc`, `credentials*`) çevre satırı **alınmaz**; satırlar `maskSecrets` ile maskelenir, iç kod çitleri etkisizleştirilir. Köprü: `askAssistant` (`aiBridge`). Veri yalnız kullanıcının yerel modeline gider. Test: `problem-ask.test.cjs`.

## Sürükle-bırak (G70)
Gezgindeki dosya/klasör ya da sekme sohbet kutusuna bırakılınca `@göreli/yol` anması eklenir (`mentionFromDrop`, `appendMention`; iç veri türü `application/x-nova-path`). Çalışma klasörü dışı, `..` içeren, gizli dosya (`.env`, anahtar), boşluk/`@` içeren yollar reddedilir; içerik okunmaz.

## Seçili kod için yüzen kart (G34)
Editörde kod seçip sağ tık → **Yapay zekâ: bunu açıkla / basitleştir / performansı yorumla / güvenlik açığı var mı?** Sonuç sohbette değil, editörün köşesindeki küçük kartta (`CodeAskCard`, yalnız birincil editör grubunda bağlanır) düz metin olarak çıkar; **Kopyala** ve **Sohbete taşı** düğmeleri var. Mevcut `ai:explain` yolu kullanılır (yeni IPC yok): türler `code-explain|simplify|perf|security` (`CODE_ASK` istemleri, beyaz liste `hasOwnProperty`), ana süreçte `scrubSecrets` + 6000 karakter sınırı. `codeAsk.ts` seçimi 5000 karakterle keser, bağlama tam yol değil yalnız dosya adı koyar; **gizli dosyalardan (.env, anahtar, .npmrc, credentials) kod hiç gönderilmez**. Yeni istek eskisini iptal eder, kart kapanınca istek bırakılır. Test: `code-ask.test.cjs`.

**KVKK:** veri = seçili kod parçası + dosya adı + dil (kod kişisel veri/sır içerebilir; sır kalıpları temizlenir); amaç = kullanıcının istediği açıklama; hukuki sebep = kullanıcının açık eylemi (sağ tık menüsü); saklama yok; alıcı = yalnız yerel Ollama, yurt dışı aktarım yok.

## Bağlam setleri (G24, 25.12.2026)
`/ctx-save <ad>` etkin sohbetteki **son kullanıcı iletisini** (dosya anmaları + talimat) adla kaydeder; `/ctx <ad>` metni giriş kutusuna koyar (göndermeden önce düzenlenebilir; anmalar gönderilirken yine **güncel** dosya içeriğiyle çözülür, eski içerik saklanmaz); `/ctx` kayıtlıları listeler; `/ctx-del <ad>` siler. `contextSets.ts`: ad slug (≤30), metin ≤2000 karakter, en çok 20 set, aynı ad güncellenir, **gizli değer izi olan metin kaydedilmez** (`hasSecret`), bozuk/yinelenen kayıtlar yüklenirken elenir. Depo yalnız bu cihazın `localStorage`'ı (`nova.ctx.sets`); ağ yok. KVKK: metin kullanıcının kendi istemidir; kişisel veri girdiyse yalnız yerelde kalır, sohbet silinse de set kalır (`/ctx-del` ile silinir). Komut adları `RESERVED` (kullanıcı şablonu ezemez). Açık: dosya listesi ayrı ayrı yönetilemez (set tek metindir); ayarlar/geri yükleme ekranında listelenmez. Test: `context-sets.test.cjs`.
