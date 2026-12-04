---
action: search-palette
purpose: Komut paleti (Ctrl+P / >), proje araması, satıra git
reads: [CLAUDE, PROJECT, STATE, i18n, settings]
writes: [CHANGELOG, STATE]
triggers: ["palet", "komut paleti", "ara", "arama", "ctrl+p", "satıra git", "hızlı aç"]
---
# Aksiyon: Arama ve komut paleti

## Kısayollar
| Tuş | İş |
|---|---|
| `Ctrl+P` / üst çubuktaki arama kutusu | Dosyaya git (bulanık eşleşme) |
| `Ctrl+Shift+P` / `F1` | Komut paleti (`>`) |
| `Ctrl+G` | Satıra git (`:`) |
| `Ctrl+Shift+F` | Projede ara (kenar çubuğu) |

Paletin içinde önek yazarak mod değişir (`>`, `:`); önek yoksa dosya modudur.

## Parçalar
| Parça | Dosya |
|---|---|
| Palet | `src/components/CommandPalette.tsx` (komut listesi `App.tsx` → `paletteCommands`) |
| Proje araması | `src/components/SearchPanel.tsx` + `electron-search.cjs` (`search:files`, `search:text`) |
| Düzenleyici köprüsü | `src/services/editorBridge.ts` (satıra git, seçim, Monaco eylemi) |

## Kurallar
- Arama yalnız açık çalışma klasöründe; `node_modules`, `.git`, `dist` vb. atlanır; ikili, >1 MB ve gizli dosyalar (`.env`, `*.pem`…) taranmaz; en çok 300 sonuç.
- Yeni komut = `paletteCommands` içine satır + [[i18n]] anahtarı (8 dil). Yeni kısayol `SettingsPage.tsx` → `SHORTCUTS` listesine de yazılır.
- `Ctrl+L` terminalde "temizle"dir; yapay zekâ paneli bu yüzden `Ctrl+Shift+L`.

## Denetim düzeltmeleri (17.11.2026)
`search:text` istek kimliği alır, yeni arama eskisini iptal eder (`search:cancel`); 12'şerli paralel okuma; `search:files` için 10 sn TTL önbellek (ajan yazınca geçersiz).

## Denetim düzeltmeleri, ikinci dalga (17.11.2026)
**Bul-değiştir** (`search:replace`, `preview` diske dokunmaz, `apply` yalnız seçili satırları yazar): regex/büyük-küçük harf/tam kelime, dosya ve satır bazında hariç tutma, `electron-paths` doğrulaması, atomik yazma (temp+rename), CRLF/dosya modu korunur, gizli dosya/.git/node_modules reddedilir, boş eşleşen regex reddedilir; uygulamadan önce onay, kaydedilmemiş açık sekme uyarısı. **Görev çalıştırıcı** (`src/services/tasks.ts`): `.nova/tasks.json` ve `package.json` scripts; etiket/komut/cwd doğrulanır; komut terminale metin olarak gider; palet ve Çalıştır menüsü. Çoklu imleç komutları palette (Tüm eşleşmeleri seç, Üste/Alta imleç ekle). Test: `replace.test.cjs`.

Regex güvenliği: iç içe nicelik (`(a+)+`, `(a|a)*`) `buildRe` içinde reddedilir, regex modunda 4000 karakterden uzun satırlar atlanır, `searchText`/`previewReplace`/`applyReplace` için 8 sn toplam bütçe (`truncated`+`timedOut`). Sınır: tek bir `re.test` kesilemez. Görev çalıştırma klasör güvenine bağlı (`trustService.getTrust`). Test: `search-redos.test.cjs`.

## Arama sekmesi yeniden tasarım (04.12.2026)
`src/components/SearchPanel.tsx`. Giriş satırında yalnız arama alanı + temizle; **seçenekler (Aa, sözcük, regex) altta ayrı satır** (eski tek satırda 28 px'lik 3 düğme + ok dar kenar çubuğunu taşırıyordu). Değiştirme alanı ve "Tümünü değiştir" düğmesi alt alta (tam genişlik). Kök `min-w-0 overflow-hidden`, liste `overflow-x-hidden`, satırlar `truncate`.
- **Hareket:** jetonlar ve `motion-press`/`motion-rise` ([[ui-design]], `motion.md`); grup açma/kapama grid-satır geçişi, ok `--dur-base`, köşeler `--r-md`. Sabit ms yok; düz yüzey, tek vurgu.
- **Akıllı:** eşleşen metin `<mark>` (düz/regex/tam sözcük aynı kuralla, `buildMatcher`; geçersiz regex → vurgusuz), uzun satır ilk eşleşmeye ortalanır; dosya grupları daraltılır; ↓ girişten ilk sonuca, ↑/↓ satır satır; Esc sorguyu temizler.
- **Son aramalar:** boş sorguda gösterilir; `localStorage` `nova.search.history.v1`, en çok 8, 2–200 karakter, yalnız bu cihazda (arama metni kişisel veri içerebilir; dışarı/analitiğe gitmez; "Temizle" siler). KVKK: 3. parti yok.
- Test: `scripts/tests/search-panel.test.cjs`.
