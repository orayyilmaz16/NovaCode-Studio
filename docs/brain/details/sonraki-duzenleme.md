---
type: ayrinti
parent: editor-tools
purpose: Sonraki düzenleme tahmini (G32): satır içi net değişiklikten örüntü, aday bulma, Tab/Esc akışı, kalite eşikleri, gizlilik
status: güncel
---
# Sonraki düzenleme tahmini (G32)

Ayarlar > Yapay zekâ > "Sonraki düzenleme tahmini" (`NextEditPanel.tsx`, yerel anahtar `nova.nextEdit`, **varsayılan kapalı**). Mantık `src/services/nextEdit.ts` (saf, testli), Monaco bağlantısı `nextEditMonaco.ts` (`EditorArea` onMount'unda `attachNextEdit`).

- **Örüntü:** imleç bir satıra geldiğinde satır metni "taban" alınır; yazmayı ~0,7 sn bırakınca taban ile şimdiki satır karşılaştırılır (`derivePattern`): ortak ön/son ek atılır, tanımlayıcı ortasındaki değişiklik kelimenin tamamına genişler → "eski parça → yeni parça".
- **Kalite eşiği (gürültü):** yalnız tek satır; eski parça 2–60 karakter ve en az bir harf/rakam; yeni parça boş olmamalı (silme/yalnız ekleme önerilmez); çok satırlı, boşluk/noktalama-only elenir. Aday yoksa ya da dosyada >50 yer kalıyorsa (rename aracı daha uygun) ya da >20 000 satırsa öneri yok. Tanımlayıcı parçaları tam kelime eşleşir; diğerleri düz metin (regex kaçışlı). Yeni parçası zaten yerinde olan yer atlanır.
- **Akış:** sonraki yer noktalı altı çizgiyle işaretlenir (üzerine gelince "{eski} → {yeni} · N yer kaldı · Tab · Esc"). **Tab** = oraya atla ve seç, **Tab** = uygula ve sıradakine geç (Ctrl+Z ile geri alınır), **Esc** = vazgeç. Tab yalnız öneri/snippet kutusu yokken devralınır; geri alma/yineleme, satır değişimi ve belge değişimi öneriyi kapatır; belge bu arada değiştiyse uygulanmaz.
- **Gizlilik/KVKK:** model ve ağ yok; metin yalnız renderer belleğinde işlenir, hiçbir yere yazılmaz/gönderilmez, ek veri saklanmaz. Test: `scripts/tests/next-edit.test.cjs`.
- **Sınır:** model tabanlı genelleme (benzer ama aynı olmayan düzenleme) yok; yalnız aynı parçanın tekrarı. Gerçek editörde elle denenmedi.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[editor-tools]]
- **Kardeş notlar:** [[editor-nav-4-tur]] · [[editor-tools-diskle-karsilastir-23-12-2026-ikinci-tur]] · [[editor-tools-dorduncu-tur-24-12-2026]] · [[editor-tools-gezinti-izi-menusu-24-12-2026]] · [[editor-tools-p3-turu-01-01-2027]] · [[editor-tools-sekme-gruplari-kaydedilmedi-ve-girinti-g]] · [[env-maske]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

**Model genellemesi (26.12.2026, isteğe bağlı):** Ayarlar'da "kural eşleşmezse yerel modelden öner" (`nova.nextEditModel`, varsayılan kapalı, ana anahtara bağlı). Kural bulamazsa düzenlenen satır çevresindeki ≤80 satır ve OLD/NEW parçası `explain('next-edit')` ile YALNIZ yerel Ollama'ya gider (sır maskeli, saklanmaz). Yanıt tek satır JSON olmalı; `parseModelEdit` doğrular (satır aralıkta ve düzenlenen satır değil, `old` o satırda birebir, parçalar ≤60, tek satır); yanıt gelene dek belge/imleç değiştiyse atılır; öneri yine Tab ile iki adımda uygulanır. KVKK: veri cihazdan çıkmaz, kullanıcı rızası = ayarı açmak. Test: `next-edit.test.cjs`.
