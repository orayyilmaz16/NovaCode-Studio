---
type: ayrinti
parent: ai-assistant
purpose: Ajan modu: klasör kilidi, otonomi, derleme döngüsü ayrıntıları
status: güncel
---
# AI asistanı: ajan modu ayrıntısı

> Üst aksiyon: [[actions/ai-assistant|ai-assistant]] (kurallar ve doğrulama orada). Bu not o aksiyondan 24.12.2026'da taşınan ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## Ajan modu: klasör kilidi, otonomi, derleme döngüsü
- **Klasör kilidi:** klasör açık değilken Ajan sekmesi **devre dışıdır** (kilit simgesi, ipucu); `/agent` çalışmaz; açılışta `aiDefaultMode=agent` olsa bile klasör yoksa Sohbet ile başlanır; klasör kapanırsa ajan sohbetindeyken Sohbet'e dönülür (ajan sohbetleri silinmez).
- **Otonomi** (`aiAgentAutonomy`, paneldeki beyin menüsünden veya Ayarlar'dan): `ask` (her düzenleme/komut için sorar, varsayılan) · `edits` (dosya yazma/düzenleme onaysız, komutlar onaylı) · `auto` (ek olarak **güvenli derleme/test komutları** onaysız). `auto` seçilirken açık onay penceresi çıkar. **Adım sınırı** `aiAgentMaxSteps` (6–40, varsayılan 20).
- **Güvenli komut izin listesi** (`electron/ai/ai-tools.cjs` → `SAFE_CMDS`, `isSafeCommand`): `npm (run) test|build|lint|typecheck|check|compile[:x]`, `npx tsc --noEmit [-p yol]`, `node --check yol`, `cargo build|check|test|clippy [--release]`, `go build|vet|test yol`, `dotnet build|test [yol]`, `[python -m] pytest [yol]`. Kabuk meta karakterleri (`; & | < > \` $ ( ) { } " ' * ? ~ \n`) yasak; npm betiklerine argüman geçilemez (`npm run build -- --config x` reddedilir); `npm install`, `npx <paket>`, `cargo run` listede **yok**. Bu komutlara 180 sn süre tanınır (diğerleri 60 sn). **Koruma:** aynı çalıştırmada `package.json`, `package-lock.json`, `.npmrc`, `Makefile`, `Cargo.toml`, `build.rs`, `go.mod`, `*.sh/.bat/.cmd/.ps1/.csproj`, `scripts/`, `.github/`, `.husky/` veya araç yapılandırma dosyaları (`vite|webpack|rollup|esbuild|next|jest|vitest|eslint|postcss|tailwind.config.*`, `.babelrc`) değiştiyse (`ctx.riskyTouched`) güvenli komutlar bile onay ister: ajan kötü bir betik yazıp sonra derlemeyle tetikleyemez. Klasöre güvenme kararı kullanıcıdadır (mevcut betikler çalışır).
- **Başarısız komut** (çıkış kodu ≠ 0) kartta kırmızı görünür (`tool_result.ok=false`); model çıktıyı yine okur. Takılma koruması: araç çıktısından sonra model boş döner veya başarısız komuttan sonra düzeltmeden durursa en çok 3 kez "devam et / düzelt" uyarısı gönderilir.
- **Düz metin araç çağrısı:** `qwen2.5-coder` gibi modeller araç çağrısını Ollama'nın yapılandırılmış alanı yerine metin olarak yazar (`{"name":..,"arguments":..}`, ```json çitli veya `<tool_call>`). `extractToolCalls` bunları gerçek çağrıya çevirir; akış, çağrı belirtisi görülünce durdurulup kalan kısım ayrıştırılır (çağrı değilse olduğu gibi gösterilir). Aksi halde Ajan bu modelle hiç araç çalıştıramıyordu.
- **Arayüz:** Ajan modu da panelin tek vurgusunu (**indigo**) kullanır, ayrım Zap simgesi ve sekmeyle yapılır (violet 18.11.2026'da kalktı); çalışırken **durum şeridi** (adım **n / üst sınır** (`aiAgentMaxSteps`), çalışan araç, süre, onay beklerken uyarı, Durdur); onay kartında `replace_in_file`/`edit_lines` önizlemesi diff renkli (+ yeşil, − kırmızı), güven/rıza (`trust`/`consent`) kartı kalkan simgeli; giriş kutusu üstünde otonomi etiketi ve **görev şablonu kaydırıcısı** (`ChipSlider.tsx`: sağ/sol düğmeler, tekerlek ve dokunmatik; 8 şablon: Derle ve düzelt · Testleri çalıştır · Tip/lint denetimi · Değişiklikleri gözden geçir · Hata kaynağını bul · Güvenlik denetimi · Sadeleştir · Belgele; istemler arayüz dilinde, `aiTask*`); yanıt altında **özet kartı** (değişen dosyalar → tıklayınca editörde açılır, komut sayısı, son komutun sonucu). `App.tsx` `rootPath` ve `onOpenFile` verir.
- **Metinler:** AI paneli ve Ayarlar metinleri `src/i18n/uiTextAi.ts` içindedir (`registerTexts` ile `t()` kaydına eklenir; bu bölümlerle gecikmeli yüklenir, ana paket küçük kalır). Yeni AI/Ayar metnini oraya ekle ve kullanan bileşende `import '../i18n/uiTextAi'` bulundur; `brain.mjs` iki dosyayı da denetler.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[is-yuku-7-tur-sohbet-git-olcum]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
