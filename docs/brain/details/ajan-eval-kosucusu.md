---
type: ayrinti
parent: agent-board
purpose: Ajan değerlendirme (eval) koşucusu: .nova/evals tanımları, doğrulama kontrolleri, güvenlik sınırları (G76)
status: güncel
---
# Ajan değerlendirme koşucusu (G76)

> Üst aksiyon: [[actions/agent-board|agent-board]] (kurallar, güvenlik sınırları orada). Bu not o aksiyonun ayrıntı bölümüdür.

Ayarlar > Yapay zekâ > 'Ajan değerlendirmeleri' (`EvalPanel`, `electron/ai/evals.cjs`). Tanımlar çalışma klasöründeki `.nova/evals/*.json` (en çok 30 dosya, ≤8 KB, sembolik bağ yok): `{ name?, prompt, checks: [≤10] }`; kontrol türleri `fileExists`, `fileContains`, `fileNotContains` (`path`, `text`) ve `command`. Geçersiz/bozuk/yinelenen ad atlanır ve 'N tanım geçersiz' diye sayılır.

- **Akış:** 'İstemi gönder' istemi ajana verir (`askAssistant`); koşucu **ajanı kendisi başlatmaz**. Ajan bitince 'Doğrula' kontrolleri sırayla sınar ve geçti/kaldı/atlandı + özet ('3/4 kontrol geçti') gösterir. Model ya da yönergeyi değiştirip aynı görevi yeniden koşarak sonuçlar elle karşılaştırılır.
- **Güvenlik:** IPC (`ai:evalList`, `ai:evalCheck`) renderer'dan yalnız **ad** alır; tanım her seferinde diskten yeniden okunur (içerik/yol verilemez). Dosya kontrolleri `resolveInRoot` ile kök içinde kalır (kök dışı ya da sembolik kaçış reddedilir), okuma ≤1 MB. `command` kontrolleri tanım dosyası depodan geldiği için **yalnız kullanıcı onayıyla** (komutlar onay penceresinde listelenir; ret = atlanır) ve yalnız `isSafeCommand` listesinden (npm test/build/lint, tsc, pytest…) çalışır, 180 sn zaman aşımı; kabuk birleştirme yok.
- **KVKK:** veri cihazdan çıkmaz; ağ yok; sonuçlar saklanmaz.
- **Açık:** koşucu ajan turunu kendiliğinden başlatıp bitişini beklemez (el ile); çoklu model karşılaştırma tablosu/geçmiş yok; kontrol türleri sınırlı (regex/JSON yolu yok); gerçek ajanla elle denenmedi. Test: `evals.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[agent-board]]
- **Kardeş notlar:** [[agent-board-alt-gorev-devri-g27]] · [[ai-kontrol-noktalari]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
