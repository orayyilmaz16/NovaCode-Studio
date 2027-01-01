---
type: ayrinti
parent: editor-tools
purpose: Gezinti izi menüsü (24.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Gezinti izi menüsü (24.12.2026)

> Üst aksiyon: [[actions/editor-tools|editor-tools]].

İzdeki her bölüm düğmedir (`BreadcrumbBar`, `breadcrumbPath.ts`): **klasör bölümü** tıklanınca içeriği menüde açılır (klasöre girilir, dosya seçilince açılır; klasörler önce, doğal sıra, `.git`/`node_modules`/`.nova` gizli, en çok 80 satır); **son bölüm (dosya)** Monaco "simgeye git" (`editor.action.quickOutline`) açar. Yalnız yerel çalışma klasörü altında klasör menüsü vardır (uzak `ssh://`, kök dışı bölümler düz metin); iz parçasında `..`, ayırıcı, boş ad varsa yol üretilmez. Okuma mevcut `fs:readDir` (ana süreçte yol doğrulamalı), yeni IPC yok. Test: `breadcrumb-menu.test.cjs`, gerçek Electron `E2E_ONLY=viewers`.

### Çalışma alanı yeniden adlandırma önizlemesi (25.12.2026)
Komut paleti **"Sembolü yeniden adlandır (tüm projede, önizlemeli)"**: imleç altındaki simge için dil sunucusundan (`textDocument/rename`, yalnız LSP dilleri: Python, Rust, Go, C/C++, C#, PHP, Ruby, Lua, YAML; TS/JS Monaco'nun kendi F2'sini kullanır) düzenlemeler istenir, **uygulanmadan önce** dosya dosya önce/sonra satırlarıyla gösterilir, kullanıcı dosyaları seçer, "Seçilenleri uygula" yazar. Ana süreç (`electron/dev/lsp.cjs` + saf `lsp-edit.cjs`): yeni ad doğrulanır (tek sözcük, ≤200, denetim karakteri yok); sunucu yanıtı `mapWorkspaceEdit` ile süzülür: yol çevirimi + çalışma klasörü içi denetimi (dışı atılır ve sayılır), en çok 200 dosya / 5000 düzenleme, düzenleme başına ≤10.000 karakter, NUL yok; **dosya oluşturma/silme/taşıma (`resource-ops`) reddedilir**; istemci `documentChanges` desteğini kapalı bildirir. Renderer URI görmez. Uygulama: etkin dosya Monaco modeliyle (`pushEditOperations`, tek geri alma adımı, kaydetmek kullanıcıda); diğer dosyalar diskten okunup düzenlemeler (`applyEdits`: çakışma/sınır denetimi, CRLF ve UTF-16 sütun korunur) uygulanıp yazılır. Kaydedilmemiş sekmesi olan dosyalar işaretlenir ve atlanır; sunucunun görüşü diskle uyuşmayan dosya elenir. Test: `lsp-rename.test.cjs`. Gerçek bir dil sunucusuyla uçtan uca deneme bu makinede yapılmadı (mantık ve süzgeç testli).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[editor-tools]]
- **Kardeş notlar:** [[editor-nav-4-tur]] · [[editor-tools-diskle-karsilastir-23-12-2026-ikinci-tur]] · [[editor-tools-dorduncu-tur-24-12-2026]] · [[editor-tools-p3-turu-01-01-2027]] · [[editor-tools-sekme-gruplari-kaydedilmedi-ve-girinti-g]] · [[env-maske]] · [[sonraki-duzenleme]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
