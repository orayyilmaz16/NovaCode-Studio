---
type: ayrinti
parent: agent-board
purpose: Alt görev devri (G27) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Alt görev devri (G27)

> Üst aksiyon: [[actions/agent-board|agent-board]].

- Ayarlar > Yapay zekâ > "Alt görev devri" (varsayılan kapalı; 1–4 eşzamanlı alt ajan, öneri 2). Açıkken ve profil `full` iken ana ajan `delegate_tasks` aracını görür: ≤4 bağımsız alt görev (başlık ≤50, talimat ≤4000). **Plan onay kartıyla** kullanıcıya gösterilir (reddedilirse alt ajan başlamaz).
- Her alt görev `handleRun(…, sub)` ile ayrı ajan oturumu olarak koşar (etiket `↳ başlık`, panoda görünür, maxSteps 15): önce ayrı worktree (G26) denenir, git deposu değilse ortak klasörde klasör kilidiyle sırayla. Alt ajan `delegate_tasks` görmez (derinlik 1); olayları sohbete gitmez, **onay istekleri ana oturumun onay kartına** (`↳` önekiyle) yönlenir; ana ajan iptal edilirse alt ajanlar da iptal olur. Bitince ana ajana her alt görevin kısa özeti (son ≤1200 karakter, sır maskeli), dosya sayısı ve worktree notu döner; alt görev değişiklikleri **otomatik birleşmez**, kullanıcı panelden birleştirir.
- Sınır: alt ajanlar ana ajanın bağlamını görmez (yalnız talimat); ana ajan kendi worktree'sindeyse alt ağaçlar ana klasörün HEAD'inden açılır; yerel modelde gerçek eşzamanlılık Ollama'nın paralel istek ayarına bağlı; gerçek ajanla elle denenmedi. Veri akışı değişmez (aynı yerel model).

**Yarım ağaç temizliği (26.12.2026):** `agent-worktree.cjs` `sweep()` açılıştan 30 sn sonra: dizini kaybolmuş kayıt (dal güvenli `-d` ile) ve 7 günden eski running/error ağaç atılır; ready/merged'a dokunulmaz. Test: `agent-worktree-sweep.test.cjs`.

**Alt görev bağlamı (26.12.2026, G27):** alt ajan ilk mesajında `[Ana görev (özet)]` (son kullanıcı mesajı, ≤600) + isteğe bağlı `[Ortak bağlam]` (modelin `delegate_tasks.context` alanı, ≤1500) + `[Senin alt görevin]` alır; tümü sır maskeli, sohbetin kalanı ve araç çıktıları aktarılmaz. Test: `agent-delegate.test.cjs`.

**Sırada durumu (26.12.2026, G4):** klasör yazma kilidini bekleyen ajan panoda `queued` ("Sırada (klasör meşgul)") görünür, kilit alınınca `running`'e döner. Test: `agent-ctr-extras.test.cjs`.

**Kontrol noktası kalıcılığı (26.12.2026, G2):** kayıtlar bellekle birlikte `userData/checkpoints/<runId>.json` olarak yazılır (seal/apply sonrası), açılışta >7 gün olanlar silinir, `clear` dosyayı da siler. Diskten yükleme yalnız kaydedildiği klasör şu an açıksa geçerlidir; kök dışı yollar atılır, bozuk dosya sessizce boş döner. **KVKK:** ajanın değiştirdiği dosyaların ESKİ/YENİ içeriği (gizli dosyalar zaten ajan tarafından yazılamaz) yalnız bu cihazda, 7 gün saklanır; amaç geri alma; yurt dışı aktarım yok; silme: `clear`/7 gün. Test: `checkpoints-persist.test.cjs`.

**`run_command` etkileri geri alınabilir (27.12.2026):** `electron/ai/cmd-effects.cjs` komuttan ÖNCE git deposunda (yalnız git; değilse izleme yok) izlenen+izlenmeyen (gitignore dışı) dosyaların boyut/mtime özetini ve eski içeriği alır (izlenen: `git stash create` görüntüsü — çalışma ağacı/dizin/dal değişmez, nesne veritabanına yalnız sarkık commit; izlenmeyen: ≤256 KB metin), SONRA değişen/oluşan/silinen dosyaları `checkpoints.recordBefore` ile kontrol noktasına yazar; "bu adımdan öncesine dön" komutun dosya etkilerini de geri alır (ignore dosyaları, ikili/büyük dosyalar hariç; en çok 200 dosya). **Git geçmişi geri alınmaz:** HEAD/dal değişimi araç çıktısında raporlanır (`git reset --soft <eski>` önerisi, otomatik reset yok). Aynı boyut+mtime ile yeniden yazılan dosya fark edilmez (sınır). Test: `cmd-effects.test.cjs` (gerçek git). **Gerçek model denemesi (qwen2.5-coder:7b):** model `run_command` ile dosya düzenleyip yeniden adlandırdı; etki notu çıktıda göründü, kontrol noktası planı (restore/delete/restore) uygulanınca depo komut öncesi temiz duruma döndü.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[agent-board]]
- **Kardeş notlar:** [[ai-kontrol-noktalari]] · [[ajan-eval-kosucusu]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
