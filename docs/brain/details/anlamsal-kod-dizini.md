---
type: ayrinti
parent: search-palette
purpose: Yerel anlamsal kod dizini (G18): Ollama gömme, .nova-cache, @code anması, artımlı güncelleme, KVKK ve sınırlar
status: güncel
---
# Yerel anlamsal kod dizini (G18)

Ayarlar > Yapay zekâ > "Yerel anlamsal kod dizini" (`SemIndexPanel.tsx`; modül `electron/ai/semindex.cjs`; IPC `ai:semStatus/semBuild/semCancel/semClear/semSearch`). Sohbette `@code` yazılınca iletin sorgu olur, en benzer 6 kod parçası bağlama eklenir.

## Nasıl çalışır
- Kurma **açık onay** ister (`confirmed: true`), arka planda çalışır, ilerleme panelde görünür, iptal edilebilir. Gömme modeli yerel Ollama'da kurulu olanlardan seçilir (`embed|nomic|bge|minilm|e5|gte|arctic`); yoksa "ollama pull nomic-embed-text" yönlendirmesi.
- Dosyalar ~40 satırlık (5 bindirmeli) parçalara bölünür, 16'lık gruplarla `/api/embed`'e gider. Gizli (`SECRET`, `SECRET_FILE`), ikili, ignore klasörleri, `.nova-cache` dışarıda; sınırlar: 1500 dosya, 300 KB/dosya, 4000 parça (aşılırsa "sınıra ulaşıldı" notu).
- Artımlı: dosya imzası (`mtime:boyut`) değişmediyse yeniden gömülmez; silinen dosya dizinden düşer; model değişirse baştan kurulur.
- Sorgu: sorgu aynı modelle gömülür, kosinüs benzerliği ile en iyi parçalar seçilir; metin **dosyadan okunur** (imzası değiştiyse atlanır), `scrubSecrets`'ten geçer.

## KVKK / güvenlik
- **Veri:** dosya içerikleri yalnız `127.0.0.1`/`localhost` Ollama'ya (uzak adres reddedilir: `not-local`). **Amaç:** anlamsal kod arama. **Hukuki sebep:** kullanıcının onayı. **Saklama:** `<çalışma klasörü>/.nova-cache/semindex.json` (int8 vektör + satır aralığı + imza; **kod metni yok**), "Dizini sil" ile silinir. **Yurt dışı aktarım:** yok.
- `.nova-cache/` yerel `.git/info/exclude`'a eklenir (kullanıcının deposuna commit edilmesin diye; en iyi çaba).
- Vektörler kaynak metnin kısmi izidir; klasör paylaşılıyorsa `.nova-cache` de paylaşılmamalıdır (arayüz onay metni "kod metni saklanmaz" der).

## Sınır
Anlamsal doğruluk gömme modeline bağlı; sembol/AST bilgisi yok (bkz. G64); büyük depoda ilk kurma dakikalar sürer; dizin otomatik tazelenmez (elle "güncelle"); gerçek Ollama gömme modeliyle elle denenmedi (testler sahte yerel sunucuyla).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[search-palette]]
- **Kardeş notlar:** [[arama-tarifleri]] · [[gorev-gecmisi]] · [[search-akilli-ai-gecmis]] · [[sembol-arama]] · [[yapisal-arama]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
