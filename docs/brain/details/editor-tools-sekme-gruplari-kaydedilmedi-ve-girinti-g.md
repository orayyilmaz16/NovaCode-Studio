---
type: ayrinti
parent: editor-tools
purpose: Sekme grupları, "Kaydedilmedi" ve girinti geri alma (23.12.2026, üçüncü tur) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Sekme grupları, "Kaydedilmedi" ve girinti geri alma (23.12.2026, üçüncü tur)

> Üst aksiyon: [[actions/editor-tools|editor-tools]].

- **Sekme grupları:** palet → **Sekme grupları**: açık sekmeleri adla kaydet, satıra tıklayınca geri yükle, çöp kutusuyla sil, **Tümünü unut** (iki adımlı onay). Saf mantık `src/services/tabSets.ts`, pencere `TabSetsDialog.tsx` (tembel yüklenir, odak tuzağı, `role=dialog`), karşılayıcı `EditorNavHost.tsx` (App'te tek satır; olay `nova:tab-sets`). Geri yükleme **mevcut sekmeleri kapatmaz**, çalışma klasöründe olmayan dosyaları `fs:statMany` ile ayıklar (atlananı sayar), açık dosyaları `nova:open-file` ile sırayla açar, kayıtlı etkin sekmeyi en sona bırakır. Sınırlar: 20 grup, grup başına 50 dosya, ad 40 karakter; aynı ad (i/ı farkı dahil duyarsız) üzerine yazar, sınır dolunca yeni ad reddedilir. Yalnız çalışma klasörü içindeki, adsız/fark olmayan sekmeler kaydedilir (dışarıdaki dosyayı yeniden açmak güvenlik sınırına takılabilir).
- **KVKK (sekme grupları):** veri = grup adı + dosya YOLLARI; amaç = kullanıcının çalışma düzenini hatırlamak; hukuki sebep = ürün işlevi (açık rıza gerekmez, kullanıcı eylemiyle oluşur); saklama = `localStorage` `nova.tabSets.v1`, kullanıcı silene / Tümünü unut'a kadar; içerik, imleç, kaydedilmemiş metin saklanmaz; ağa, analitiğe, sunucuya gönderilmez; yurt dışı aktarım yok.
- **"Kaydedilmedi" işareti (`dirtyState.ts`):** debounce'lu içerik bildirimi (`handleContentChange`) içerik **kayıtlı sürümle (`FileItem.content`) birebir aynıysa** `isModified` bayrağını kaldırır (geri alıp eski metne dönülünce nokta kalkar). Yalnız diskte yolu olan, `externalChange`/`missing`/`diff` olmayan sekmelerde; satır sonu farkı eşit sayılmaz (emin değilsek kirli kalır). Kaydetme yolu (`useSaveFile`) değişmedi: yazma sürerken yazılan içerik yine kirli kalır. Bilinen sınır: HelpLayer "kaydedildi" duyurusu kirliden temize geçişe bakar, geri alma ile temizlenince de söyler.
- **Girinti geri alma (`indentUndo.ts`):** "Boşluğa/sekmeye çevir" Monaco'da metni çevirir ve `insertSpaces` seçeneğini değiştirir ama Ctrl+Z seçeneği geri almıyordu; Ctrl+S biçimlendiricisi metni sessizce yeniden çeviriyordu. Artık modelin `getAlternativeVersionId` değeri geri alma/yineleme ile çeviri öncesi/sonrası noktasına dönünce seçenek (insertSpaces + tabSize) o noktadaki değerine döner. Metin değişmeyen çevirmede izleme kurulmaz. `editorBridge.convertIndent` kullanır.
- Metinler `uiTextEdExplorer.ts`. Test: `scripts/tests/editor-explorer.test.cjs` (saf mantık + sahte model). Elle denenmedi: gerçek Electron'da pencere odak dönüşü, 50 dosyalı geri yükleme ve gerçek Monaco'da çevir → Ctrl+Z → Ctrl+S.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[editor-tools]]
- **Kardeş notlar:** [[editor-nav-4-tur]] · [[editor-tools-diskle-karsilastir-23-12-2026-ikinci-tur]] · [[editor-tools-dorduncu-tur-24-12-2026]] · [[editor-tools-gezinti-izi-menusu-24-12-2026]] · [[editor-tools-p3-turu-01-01-2027]] · [[env-maske]] · [[sonraki-duzenleme]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
