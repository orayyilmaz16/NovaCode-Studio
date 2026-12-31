---
type: ayrinti
parent: ui-design
purpose: Arayüz tasarımı geçmiş bölümleri (eski tarihli kararlar)
status: güncel
---
# ui-design: geçmiş ayrıntılar

> Üst aksiyon: [[actions/ui-design|ui-design]] (kurallar ve doğrulama orada). Bu not o aksiyonun eski tarihli bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## App.tsx bölmesi: kabuk dinleyicileri (22.12.2026)
Tam ekran, yoğunluk özniteliği, Zen kısayolları (Ctrl+K Z, Esc Esc), yerel sunucu adresi olayı ve Ayarlar Esc kapatma etkileri `src/services/useShellListeners.ts`'e taşındı (davranış birebir; App.tsx 2511 → ~2476 satır). Etkinlik çubuğu (sol şerit, ~75 satır JSX) `src/components/ActivityBar.tsx` bileşenine taşındı; panel eylemleri (ajan/YZ paneli, tam ekran, Zen, kenar çubuğu seçimi) `src/services/usePanelActions.ts` kancasına taşındı (App.tsx ~2369 satır, bütçe testi `app-size.test.cjs`) (saf sunum, durum App.tsx'te; App.tsx ~2416 satır). Kalan gövde duruma sıkı bağlı; her adım `tsc`, `smoke:ui` ve `e2e:live` ile doğrulanır.

## Gezgin bağlam menüsü: Çoğalt (22.12.2026)
Yeni satır `CopyPlus` simgesiyle Yeniden adlandır ile Sil arasında; mevcut menü stili, ek renk/gölge yok. Ayrıntı: explorer.

## Gezgin menüsü: Kopyala, Kes, Yapıştır (22.12.2026)
Bağlam menüsüne `Copy`, `Scissors`, `ClipboardPaste` simgeli üç satır (Ctrl+C/X/V kısayol etiketiyle) Yeniden adlandır'ın üstüne eklendi; boş alan menüsünde yalnız Yapıştır. Mevcut menü stili, ek renk/gölge yok. Çalışma alanı açma mantığı `useWorkspaceOpen.ts`'e taşındı (App.tsx ~2179 satır). Ayrıntı: explorer.

## Gezgin: çoklu seçim görünümü ve Geri al (22.12.2026)
Seçili satırlar mevcut etkin-dosya vurgusunu kullanır (`bg-nv-active` + sol iç çizgi), `aria-selected` işaretlenir; ek renk/gölge yok. Menüde `Undo2` simgeli "Son işlemi geri al" (Ctrl+Z); çoklu seçimde menü kısalır ve başlık satırı "{n} öğe seçili" gösterir.

## App.tsx bölmesi tamamlandı (22.12.2026)
Etkinlik çubuğu `ActivityBar.tsx`, panel eylemleri `usePanelActions.ts`, dosya işlemleri `useFileOperations.ts`, çalışma alanı açma `useWorkspaceOpen.ts`, kaydetme/otomatik kayıt `useSaveFile.ts` dosyalarına taşındı (App.tsx 2511 → ~2097 satır, bütçe `app-size.test.cjs`). Arayüz davranışı ve görünümü değişmedi.

## Sekme grupları kancası (22.12.2026)
Bölme aç/kapat, gruba odaklan, sekmeyi gruptan kapat/seç ve sürükleyip bırak eylemleri `src/services/useTabGroups.ts` kancasına taşındı (karar mantığı `splitLayout.ts`'te kaldı; App.tsx ~2050 satır). Davranış aynı.

## Gezgin menüsü ek öğeleri (22.12.2026)
Yeni menü öğeleri mevcut `MenuItem` biçimini ve `lucide` simgelerini kullanır (Info); yeni yüzey, renk, gölge ya da iletişim kutusu yok: Özellikler sonucu çıktı paneline yazılır. Çoklu seçim menüsüne yolları kopyala öğeleri eklendi.

## Durum çubuğu blame öğesi (23.12.2026)
`StatusBlame` mevcut `status-item` biçimini kullanır, soluk (`text-zinc-500`) metin; dar pencerede (`@xl` altı) gizlenir, yeni renk/gölge/animasyon yok. Satır sonu ve yer imi öğeleri de aynı kalıbı izler.

## AI bağlam çipi durumları (23.12.2026)
Mevcut `ai-ctx-chip` kalıbı korunur: gizli dosyada `is-off` biçimiyle kilitli görünür (yeni renk/simge yok), meta metni boyut ya da kesmeyi söyler.

## Sekme iğnesi (23.12.2026)
İğne düğmesi mevcut sekme düğmesi kalıbını (`size-5`, `hover` zemini) ve tek vurgu rengini kullanır; sabitliyken `text-indigo-400`. Yeni gölge, animasyon ya da sabit ms yok.

## Git paneli: dosya geçmişi ve stash dosyaları (23.12.2026)
Yeni bölümler mevcut `Section` ve satır kalıbını kullanır (yeni renk/gölge/animasyon yok); stash satırı genişleyince dosya listesi `ps-8` girintili küçük satırlarla gelir, dosya geçmişi bölümü kapatma düğmesiyle kaldırılır.

## Toplu yeniden adlandırma kutusu (23.12.2026)
`BulkRenameDialog` mevcut `Shell` iletişim kutusu kalıbını kullanır (düz yüzey, tek kenarlık, gölge yok, `btn-ghost`/`btn-primary`); hata satırları `text-rose-400`, yeni renk/animasyon yok.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ui-design]]
- **Kardeş notlar:** [[ui-agent-window]] · [[ui-bars]] · [[ui-design-cerceve-ust-cubuk-etkinlik-seridi-yan-pa]] · [[ui-design-katman-sirasi-z-index-ve-ayarlar-pencere]] · [[ui-git-panel]] · [[ui-onay-roving-kontrast]] · [[ui-responsive]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
