---
type: ayrinti
parent: search-palette
purpose: Toplu yeniden düzenleme tarifleri (G35): .nova/recipes, yerleşik tarifler, arama paneli önizleme akışı, ajana devir, güvenlik
status: güncel
---
# Toplu yeniden düzenleme tarifleri (G35)

Arama panelinde Değiştir alanının üstünde **Tarifler** seçicisi (`RecipePicker.tsx`; IPC `search:recipes`, argümansız, salt okunur; yükleyici `electron/workspace/recipes.cjs`).

## Tarif türleri
- **Arama tarifi** (`search`): sorgu, değiştirme, regex/büyük-küçük/tam sözcük, dahil/hariç kapsam. Seçince arama panelinin alanları dolar; **hiçbir şey uygulanmaz**. "Tümünü değiştir" mevcut satır satır önizlemeyi açar, satırlar tek tek seçilir, uygulama atomik yazımla yapılır (`search:replace`).
- **Ajan tarifi** (`prompt`): yalnız tıklanınca ajan sohbetine istem olarak gider; ajanın her yazması yine onay ister, kontrol noktası tutulur ([[ai-kontrol-noktalari]]).
- Yerleşik: satır sonu boşluklarını sil (arama), `var → const/let` ve `callback → async/await` (ajan; istem "her dosya değişikliğini onayıma sun" der). Adları 8 dilde.

## Kendi tarifin: `.nova/recipes/*.json`
`{ "name": "...", "description": "...", "search": { "query": "console\\.log\\(.*\\);?", "replacement": "", "regex": true, "include": "src/**/*.js" } }` ya da `{ "name": "...", "prompt": "..." }` (ikisi birden geçersiz). En çok 30 dosya, dosya başına 8 KB, sorgu ≤300, değiştirme ≤2000, istem ≤2000; ad/açıklama bidi ve denetim karakterlerinden arındırılır; `..`/mutlak/sürücü içeren kapsam boşaltılır; kök dışına bağlanan klasör okunmaz; geçersiz dosyalar atlanır ve sayısı gösterilir. Regex ayrıca önizlemede `buildRe`/`isRiskyRegex`'ten geçer (riskli desen reddedilir).

## KVKK / güvenlik
Dosyalar depodan geldiği için güvenilmeyen girdidir; tarif tek başına yazma yapamaz. Veri cihazdan çıkmaz (ajan istemi yerel modele gider). Saklama: tarif dosyaları kullanıcının deposunda, uygulama bir şey saklamaz.
Sınır: dönüşümler metin tabanlıdır (sözdizimi ağacı yok, bkz. G64); ajan tarifinin kalitesi modele bağlıdır; çok satırlı bul-değiştir yoktur (satır bazlı).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[search-palette]]
- **Kardeş notlar:** [[anlamsal-kod-dizini]] · [[gorev-gecmisi]] · [[search-akilli-ai-gecmis]] · [[sembol-arama]] · [[yapisal-arama]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
