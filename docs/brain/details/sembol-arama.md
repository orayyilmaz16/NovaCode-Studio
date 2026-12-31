---
type: ayrinti
parent: search-palette
purpose: Çalışma alanı geneli sembol arama (Ctrl+T / palette #): sınıf, işlev, tür tanımlarını ada göre bulur (7. iş yükü G63)
status: güncel
---
# Çalışma alanı sembol arama

> Üst aksiyon: [[actions/search-palette|search-palette]]. Liste: [[is-yuku-7-tur]] G63. Test: `scripts/tests/symbol-search.test.cjs`.

**Ctrl+T** (Ayarlar > Kısayollar'dan değiştirilebilir, kimlik `symbolSearch`) ya da paletin içinde `#` yazmak: ad karakterlerinden en az 2 harf yazınca (250 ms bekler) sınıf/işlev/tür tanımları listelenir; seçilince dosya o satırda açılır (`onOpenAt`). Sağda tür (class, function, type, def, fn…), altta `yol:satır`.

Yöntem: dil sunucusu dizini yerine mevcut proje aramasının (`search:text`, ana süreç) **düzenli ifade yolu**. `symbolRegex(q)`: sabit tanım anahtar sözcüğü kümesi (`function*, class, interface, type, enum, namespace, abstract class, const/let/var, def, fn, func, struct, trait, impl, object, record, protocol, module`) + ad içinde sorgu; dosya kapsamı kod uzantıları (`SYM_INCLUDE`). Sorgu **yalnız** harf/rakam/`_`/`$` kabul eder (en çok 60): kullanıcı metni ifade olarak yorumlanmaz, ana sürecin ReDoS korumasından (iç içe nicelik yok) geçer, `u` bayrağı kullanılmadığından ASCII dışı harfler `\u00C0-\uFFFF` aralığıyla karşılanır. `const/let/var` yalnız ok işlevi, `function` ya da `class` atanıyorsa tanım sayılır. Sıralama: tam > ön ek > içerir, sonra kısa ad, yol; aynı ad+dosya bir kez; en çok 50.

KVKK/güvenlik: yerel, ağ/model yok; yeni IPC yok; sonuç düz metin. Açık: **gerçek sembol (Monaco/LSP) dizini yok**; yalnız tanım anahtar sözcüğü olan satırlar bulunur (örn. Go yöntemleri `func (s *S) Run`, JS nesne yöntemleri, Python sınıf içi `def` hepsi `kind` ile görünür ama sınıf aidiyeti yok); en çok 300 ham isabet (çok yaygın ad kısa sorguda kesilebilir); ilk 2 harfte çok sonuç gelir; arama sırasında bütçe aşılırsa kısmi sonuç.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[search-palette]]
- **Kardeş notlar:** [[anlamsal-kod-dizini]] · [[arama-tarifleri]] · [[gorev-gecmisi]] · [[search-akilli-ai-gecmis]] · [[yapisal-arama]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Sohbette sembol bağlamı: @refs (G19)
Sohbette `@refs` yazınca (seçicide de çıkar; çalışma klasörü gerekir) seçimin ya da imlecin altındaki ad (`pickSymbol`; geçerli ad değilse hiçbir şey eklenmez) için `search:text` ile **tam sözcük, düz metin** (regex değil) arama yapılır (`src/services/symbolRefs.ts`, `SYM_INCLUDE` uzantıları). İsabetler `classifyRefs` ile **Tanım** (`parseSymbolLine` adı eşleşen), **İçe aktaranlar** (import/require/from/use/#include; dosya sayısı + ilk 12 dosya) ve **Kullanımlar** (ilk 25 satır, satır ≤140 karakter) olarak biçimlenir; `formatCtxBlock` ile sır maskelenir ve 6000 karaktere kısaltılır, yalnız yerel modele gider. Metin tabanlıdır (LSP/Monaco TS hizmeti yok): yorum/dize içindeki eşleşmeler ve aynı adlı başka sembol ayıklanmaz. Açık: 'çağırdıkları' (callees) yok; dil sunucusu doğruluğu yok; ad çakışmasında ayrım yok. Test: `symbol-refs.test.cjs`.
