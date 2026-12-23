---
type: ayrinti
parent: ui-design
purpose: Arayüz tasarımı geçmiş bölümleri (eski tarihli kararlar)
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

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ui-design]]
- **Kardeş notlar:** [[ui-agent-window]] · [[ui-bars]] · [[ui-git-panel]] · [[ui-responsive]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
