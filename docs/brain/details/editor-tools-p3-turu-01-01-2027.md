---
type: ayrinti
parent: editor-tools
purpose: Editör araçları P1-P3 turu (01.01.2027): harici biçimlendirici, metin araçları, .log ve ek diller (ana nottan taşındı)
status: güncel
---
# Editör araçları, 01.01.2027 turu

> Üst aksiyon: [[actions/editor-tools|editor-tools]].

## Harici biçimlendirici seçimi (DL2b, 01.01.2027)
Ayarlar > Dosyalar > Biçimlendirici: Prettier (varsayılan, yerleşik), Biome (JS/TS/JSON/CSS) ya da Black (Python). Harici araçlar `format-ext.cjs` ile belgeyi stdin'den alır, biçimli metni stdout'tan döner; dosyaya dokunmaz. Güvenlik LSP köprüsüyle aynı: yalnız **PATH**'teki `biome`/`black` (projenin `node_modules/.bin`'i ASLA), yalnız **güvenilen klasörde**, sabit argüman (`stdin.<uzantı>`), 10 sn, girdi ≤ 1 MB, çıktı ≤ 2 MB, kabuk yok, ortam izin listesi; renderer yalnız araç kimliği/uzantı/metin verir. Araç yok, klasör güvenilmez ya da tür desteklenmiyorsa dosya biçimlendirilmez: Prettier'a sessizce dönülmez. Kod yalnız yerel süreçle biçimlendirilir, ağa gitmez. Kapsam dışı: durum çubuğu göstergesi `.py` için görünmez, `git` "yalnız biçim farkı" hâlâ Prettier kullanır, araç kurulumu/sürüm denetimi yok. Test: `format-ext.test.cjs`.

## Metin araçları (ED9, 01.01.2027)
Seçili metin için bağlam menüsü/komut paleti: URL kodla/çöz, JSON kaçış/kaçış kaldır, Base64 kodla/çöz (`textTools.ts`, UTF-8, ≤ 1.000.000 karakter). Hatalı girdide dönüşüm null döner ve metne dokunulmaz. Büyük/küçük harf, satır sıralama, yinelenenleri silme ve satır birleştirme Monaco'nun yerleşik komutlarıdır (F1). Yalnız yerelde çalışır. Test: `text-tools.test.cjs`.

## Günlük (.log) renklendirme (GR9, 01.01.2027)
`.log` dosyaları `log` diliyle açılır (`lang.ts` ve ana süreç `languageFromExt` tablosu aynı): zaman damgası, hata/uyarı/bilgi/ayıklama seviyesi ve yığın izi satırları mevcut token adlarıyla (tüm temalarda karşılığı var) renklenir; yeni renk tanımı yok. Yalnız editör dil tanımı: içerik işlenmez, ağa gitmez. Kapsam dışı: seviye süzgeci, canlı izleme (tail). Test: `log-language.test.cjs`.

## Ek sözdizimi tanımları (DL6, 01.01.2027)
`extraLanguages.ts`: TOML, Zig ve KDL için hafif Monarch renklendirme; uzantı eşlemesi `lang.ts` ve ana süreç `languageFromExt` tablosunda aynı. Yeni dil eklemek: `EXTRA_LANGS` listesine bir kayıt + iki tabloya uzantı + testte bir satır. Dil sunucusu/ağ yok. Test: `extra-languages.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[editor-tools]]
- **Kardeş notlar:** [[editor-nav-4-tur]] · [[editor-tools-diskle-karsilastir-23-12-2026-ikinci-tur]] · [[editor-tools-dorduncu-tur-24-12-2026]] · [[editor-tools-gezinti-izi-menusu-24-12-2026]] · [[editor-tools-sekme-gruplari-kaydedilmedi-ve-girinti-g]] · [[env-maske]] · [[sonraki-duzenleme]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Katlama komutları (ED2, 01.01.2027)
Komut paletine: tümünü katla/aç, yorum bloklarını katla, seviye 1-3'e katla. Hepsi Monaco'nun yerleşik eylemleridir (`editor.foldAll`, `unfoldAll`, `foldAllBlockComments`, `foldLevelN`); test kimliklerin paketteki Monaco'da gerçekten var olduğunu denetler. Kapsam dışı: katlama durumunu dosya başına hatırlama (ayrı, yerel depolama kararı). Test: `fold-commands.test.cjs`.

## Görünüm durumunu hatırlama (ED2 eki, 02.01.2027)
İmleç, kaydırma ve katlama durumu dosya başına yerelde saklanır (`nova.editor.viewstate.v1`, içerik sınıfı: anahtar dosya yolu; yalnız cihazda, ağa gitmez, "Yerel verilerim"den dışa aktarılır/silinir). Yalnız `file://` modelleri; en çok 100 dosya (en eski düşer), kayıt başına 20.000 karakter; bilinmeyen anahtarlar atılır, bozuk kayıt yok sayılır. Kaydetme 800 ms geciktirilir (imleç, kaydırma, katlama değişimi); geri yükleme bu oturumda modelin ilk görülüşünde yapılır (oturum içi durumu Monaco zaten korur). Test: `view-state.test.cjs`.

## .editorconfig girinti ve satır sonu (ED3 kapsam eki, 02.01.2027)
`indent_style`, `indent_size` (`tab` ise `tab_width`), `tab_width` (1-16) açılan dosyanın editör modeline uygulanır (yalnız proje dosyası söylüyorsa; içerik değişmez, geçersiz değer yok sayılır). `end_of_line` (lf/crlf/cr) kaydederken metne uygulanır. Okuma yine yalnız çalışma alanı IPC'si üzerinden; dosya ağa gitmez. Test: `editorconfig.test.cjs` (24 denetim).
