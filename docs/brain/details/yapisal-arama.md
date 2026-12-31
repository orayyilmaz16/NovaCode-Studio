---
type: ayrinti
parent: search-palette
purpose: Yapısal arama/değiştirme (G64): örnekle desen (AST), üst-değişkenler, prettier ayrıştırıcıları, önizleme/uygulama güvenliği, sınırlar
status: güncel
---
# Yapısal arama/değiştirme (G64)

Arama paneli (Tam eşleşme kipi) altında **"Yapısal arama"** bölümü (`StructuralSearch.tsx`; IPC `search:structural`; motor `electron/workspace/struct-search.cjs`). JS/TS (`.js .jsx .mjs .cjs .ts .tsx .mts .cts`) dosyalarında sözdizimi ağacına göre arar.

- **Desen = kod parçası.** `$AD` tek bir düğümü, `$$$AD` bir listeyi (argümanlar, deyimler) yakalar; aynı ad iki yerde aynı kodu ister. Örn. `console.log($$$ARGS)`, `try { $$$B } catch ($E) {}` (boş catch), `$A == $B`, `foo($X as number)` (TS). Tek ifade/deyim olmalı; yalnız `$X` (her şey) reddedilir; ≤500 karakter. Hazır örnekler: console.log, boş catch, `==`→`===`, `var`→`let`.
- **Değiştirme şablonu** aynı adları kullanır (`logger.debug($$$ARGS)`); desende olmayan ad hatadır. İç içe eşleşmede yalnız en dıştaki değişir.
- **Çözümleyici:** prettier'in yerel babel/typescript ayrıştırıcıları, `prettier.__debug.parse` (iç API; yeni bağımlılık yok, ağ yok). Sürüm değişirse test kırılır.
- **Güvenlik:** önizleme diske dokunmaz; uygulama `confirmed === true` + yalnız seçilen satırlardaki eşleşmeler ister; her dosya yeniden ayrıştırılır ve **sonuç geçerli kod değilse o dosya yazılmaz**; gizli dosyalar, `node_modules`/yoksayılanlar, klasör dışı yollar, >512 KB dosyalar atlanır; atomik yazım (`search.cjs` `writeAtomic`). Geri alma: yerel geçmiş/Git.
- **Sınır:** yorum/dize içindekiler eşleşmez (AST); çok deyimli desen yok; en çok 500 eşleşme / 3000 dosya; biçim/girinti korunmaz (yakalanan metin olduğu gibi gelir, şablon verbatim); Python vb. yok. Test: `scripts/tests/struct-search.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[search-palette]]
- **Kardeş notlar:** [[anlamsal-kod-dizini]] · [[arama-tarifleri]] · [[gorev-gecmisi]] · [[search-akilli-ai-gecmis]] · [[sembol-arama]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
