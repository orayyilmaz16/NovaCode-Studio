---
type: ayrinti
parent: editor-tools
purpose: Editör + gezgin dördüncü tur (24.12.2026): değişen dosya gezintisi, sekme grubu kapsamı, süzgeç dışlama, son değişenler, kısayollar, snippet uyarısı, büyük dosya görünümü
status: güncel
---
# Editör + gezgin dördüncü tur (24.12.2026)

> Üst aksiyon: [[actions/editor-tools|editor-tools]]. Metinler `src/i18n/uiTextEdNav.ts` (8 dil, `edn` öneki). Test: `scripts/tests/editor-nav4.test.cjs` (+ `fs-handlers.test.cjs` `fs:readChunk`).

## 1) Değişen dosya gezintisi
- Git yeni klasörü tek satıra daraltır (`dir/`). `EditorNavHost` bu klasörleri `fs:readDir` ile (ana süreçte yol doğrulamalı, yeni IPC yok) tarar, ignored/içi okunmamış klasörleri atlar, en çok 500 dosya (`EXPAND_FILE_CAP`) ekler (`changedNav.expandUntracked/mergePaths`).
- Çalışma klasörü git kökünün **alt klasörüyse** `git status` yolları köke görelidir: ana süreç `git rev-parse --show-prefix` ile `prefix` döndürür (`GitStatus.prefix`); `services/gitScope.ts` (`workspaceRel`, `buildGitDecor`) yolları çalışma klasörüne çevirir, klasör dışı değişiklikler gezgin/gezinti/aramada yok sayılır. Gezgin işareti izlenmeyen klasörde `U`; "yalnız değişenler" bu klasörü içeriğiyle bırakır. `App.tsx`'teki `gitDecor` hesabı `gitScope`a taşındı (satır azaldı).

## 2) Sekme grupları
- **Yalnız bu klasör:** kayıtta `root` alanı (onay kutusu, varsayılan açık). Aynı ad farklı klasörde ayrı kayıttır; listede bu klasörün + kapsamsız gruplar görünür, başka klasörlerinki gizlenir ve sayısı söylenir. `localStorage` anahtarı değişmedi, `root` yolu da yerel (KVKK: yine yalnız yol + ad, cihazda).
- **Mevcut sekmeleri kapat:** onay kutusu (varsayılan kapalı). `restoreSet` önce `closeOthers(keepPaths)` çağırır; `App.closeExcept` kaydedilmemiş sekmeler için Kaydet/Kaydetme/İptal sorar, **iptalde hiçbir şey kapanmaz/açılmaz**. Açılacak dosya yoksa "hepsini kapat" çalışmaz.

## 3) Tür süzgeci
`-ext:map`, `-.map` (virgüllü, en çok 8) dışlar, dışlama istenen türle çakışırsa kazanır; `is:folder`/`is:dir` yalnız klasörleri gösterir (ad parçası klasör adını süzer). `treeFilter.parseTreeFilter` → `notExts`, `foldersOnly`. İpucu metni `ednFilterHelp`.

## 4) Arama önayarı "Son değişenler"
Arama paneli → kapsam → **Son değişenler** + süre seçici (5/15/60/240/1440 dk). Tek `fs:readDir` ağacı + tek `fs:statMany` (mtime), 5000 dosya üst sınırı (aşılırsa söylenir); en yeni önce, mevcut 100 desen sınırı geçerli. Yalnız yerel; `services/recentChanged.ts` (adı `recentFiles.ts` ile karışmasın: o "son açılanlar"). Gizli/ignored/içi okunmamış klasörler taranmaz (bilinen sınır).

## 5) Kısayollar
`changedNext` = Ctrl+Alt+PageDown, `changedPrev` = Ctrl+Alt+PageUp: `keybindings.COMMANDS`a kayıtlı (Kısayollar editörü, çakışma denetimi, hızlı başvuru "gezinme" grubu); `shortcutHandler` `nova:changed-nav` olayını gönderir.

## 6) Snippet dışa/içe aktarma
Dışa/içe aktarma zaten vardı (`snippetsIo.ts`: ≤256 KB, JSON nesnesi, yalnız kutuya yazılır, kaydı ana süreç doğrular). Eklenen: `secretScan.hasSecret` ile **gizli değer uyarısı**: metinde iz varsa kalıcı uyarı, içe aktarmada uyarı, dışa aktarmada ilk tıklama uyarır, ikinci tıklama indirir (`exportNeedsConfirm`). Bulunan değer hiçbir yere yazılmaz.

## 7) Büyük dosya (≥5 MB) salt okunur görünüm
- Eskiden ≥5 MB dosya yalnız uyarı günlüğüyle açılmıyordu. Şimdi yerel dosya `FileItem.largeView` ile (içerik yüklenmeden) açılır; `EditorArea` `LargeFileView`ı tembel yükler (Monaco yok). Uzak (SSH) dosya eskisi gibi uyarı verir.
- `fs:readChunk` (yeni IPC): yalnız çalışma klasörü içi ya da diyalogla onaylı dosya, uzak reddedilir, `offset/length` sayıya çevrilip sınırlanır, en çok 256 KB, parça satır sonunda biter (satır yoksa UTF-8 karakteri bölünmez), ikili dosya reddedilir, BOM atılır, yazma yolu yok (`electron/workspace/chunk-read.cjs`). Görünüm 128 KB parçalar: başa/önceki/sonraki/sona, yüzdeye atla; "salt okunur, düzenleme ve kaydetme kapalı" metni açık. `useSaveFile` `largeView` dosyaya asla yazmaz.
- Erişilebilirlik: gövde `tabIndex=0` + `aria-readonly` + etiket, konum satırı `aria-live=polite` (role yok), düzen LTR.
- Bilinen sınırlar: dosya içi arama ve satır numarası yok; çok uzun tek satır (>256 KB) parça sınırında bölünür.

## 8) Performans
Ölçüm ve tembelleştirme: [[details/performance-ilk-render|performance-ilk-render]].

## Gerçek Electron'da denenmedi
Büyük dosya görünümü (gerçek 5 MB+ dosya, odak/okuma), sekme grubu penceresinde yeni onay kutuları, alt klasör açıkken gezgin `U` işareti, son değişenler seçicisi, yeni kısayolların Monaco odaktayken çalışması. Birim/SSR testleri ve gerçek `git rev-parse --show-prefix` çıktısı ile doğrulandı.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[editor-tools]]
- **Kardeş notlar:** [[editor-tools-diskle-karsilastir-23-12-2026-ikinci-tur]] · [[editor-tools-dorduncu-tur-24-12-2026]] · [[editor-tools-gezinti-izi-menusu-24-12-2026]] · [[editor-tools-p3-turu-01-01-2027]] · [[editor-tools-sekme-gruplari-kaydedilmedi-ve-girinti-g]] · [[env-maske]] · [[sonraki-duzenleme]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
