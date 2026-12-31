---
type: ayrinti
parent: ui-design
purpose: Ortak onay köprüsü (window.confirm kalmadı), role=radio roving tabindex, kontrast turu ve açık tema AA düzeltmesi
status: güncel
---
# Arayüz: onay köprüsü, roving tabindex, kontrast (24.12.2026)

> Üst aksiyon: [[actions/ui-design|ui-design]] (kurallar orada). Bu not 24.12.2026 "küçük işler + erişilebilirlik" turunun ayrıntısıdır.

## window.confirm kalmadı
- Bileşenler `useConfirm()` + `{dialog}` kullanır (`AgentCommitBar`, `BranchPicker`; `DiffHunks` ve `GitPanel` git alanının işidir, ayrı ele alınır).
- Düz servis dosyaları (React bileşeni olmayanlar) için **`src/services/confirmBridge.ts`**: `askConfirm(mesaj, { danger })` → `Promise<boolean>`. Kökte (`HelpLayer` içinde) `<ConfirmHost />` işleyiciyi kaydeder (`setConfirmHandler`), onayı ortak `ConfirmDialog` ile gösterir. **İşleyici yoksa ya da kaydı silindiyse cevap `false`**: yıkıcı işlem hiçbir zaman onaysız yapılmaz. Eski kaydı kaldırmak yeni işleyiciyi silmez.
- Köprüyü kullananlar: `tasks.ts` (güvenilmeyen klasörde görev komutu), `testRunStore.ts`, `useDevContainer.ts` (TAM komut metniyle iki ayrı onay), `fileOps.ts` `deleteOnDisk` (kalıcı silme; `confirm` artık `boolean | Promise<boolean>`), `useFileOperations.ts`, `FileTree.tsx` (Sil), `SearchPanel.tsx` (toplu değiştir).
- Metin düz metindir (HTML basılmaz), varsayılan odak "Vazgeç", Esc = vazgeç. Veri hiçbir yere gönderilmez. Test: `scripts/tests/confirm-dialog.test.cjs` (köprü güvenli varsayılanı dahil); gerçek Electron: `E2E_ONLY=support` (gezginde Delete → alertdialog → Esc, dosya silinmez).

## role="radio" grupları: roving tabindex
`src/services/radioNav.ts`: grup tek Tab durağıdır (seçili düğme, yoksa ilki `tabIndex=0`, diğerleri -1); Ok tuşları odağı komşuya taşır ve seçimi o düğmeye verir (APG), Home/End uçlara gider, uçlarda sarar, RTL'de Sol/Sağ yer değiştirir. Bağlanan gruplar: Yeni proje şablonları (önceden 9 Tab durağı), Ayarlar (palet + vurgu), CompletionMenu parçalı seçici, ChatAppearance (2), AgentSidePanes sıklık, CollabPeerList renk. Test `scripts/tests/radio-nav.test.cjs` (saf mantık + Yeni proje çizimi + her `role="radio"` kullanan bileşenin bağlı olduğu); `a11y-audit` kuralı `radio-coklu-tab-duragi` (hata).
Yeni proje penceresi: başlıktaki X artık "Kapat" (`wcClose`), alttaki düğme "Vazgeç": ikisi ayırt edilir. Sekme grupları X'i "Kapat · Sekme grupları", Ayarlar satır sıfırlama düğmesi "Varsayılana döndür: <ayar adı>", Bağlantılar kartları "Bağlan: <ad>" adını taşır (a11y-audit `dialog-ayni-adli-dugme` uyarısı).

## Kontrast turu
- Seçili satır zemini (`nv-active`, rgb(50,52,90)) üstünde ikincil yol metni 3.5:1 idi: seçili satırda `zinc-300` (Açık Düzenleyiciler yolu, Yeni proje şablon açıklaması); palet satırı yolu seçiliyken `zinc-400` (4.1 → 5.1:1).
- Ayarlar sayfasındaki `zinc-600` sayaçlar 2.4:1 idi: `zinc-500`; `opacity-70/60` ile sönen sayaçlar (Ayarlar çipleri, Bağlantılar) opaklıksız; GitHub hesabı gizlilik notu `zinc-500`; Bağlantılar kategori etiketi `zinc-400`.
- Hiçbir yeni renk, gölge ya da animasyon eklenmedi; yalnız mevcut jetonlar.

## Açık tema AA (a11y-audit açık temayı eklediğinde bulundu)
Koyu zemin için seçilmiş açık vurgu tonları beyaz üstünde 1.2-2.9:1 çıkıyordu (Bağlan düğmesi `indigo-100` 1.16:1, durum çubuğu "Kaydedilmedi" `amber-300` 1.36:1, `rose-300/400` rozetleri, sekme sayacı). `src/style.css`'te `:root[data-theme="light"]` için `indigo 50-300` → mevcut `indigo-700`, `rose 300/400`, `amber 300/400`, `emerald 300/400` koyu tonlara eşlendi; açık temada `zinc-500` #6e6e6e → #666666 (tinted zeminde 4.33 → 4.9:1). Koyu tema değişmedi. `scripts/a11y-audit.cjs` artık her ekranı koyu VE açık temada gezer.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ui-design]]
- **Kardeş notlar:** [[ui-agent-window]] · [[ui-bars]] · [[ui-design-cerceve-ust-cubuk-etkinlik-seridi-yan-pa]] · [[ui-design-gecmis]] · [[ui-design-katman-sirasi-z-index-ve-ayarlar-pencere]] · [[ui-git-panel]] · [[ui-responsive]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
