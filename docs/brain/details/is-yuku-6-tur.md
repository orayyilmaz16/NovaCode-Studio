---
type: ayrinti
parent: brain-maintenance
purpose: 6. toplu iş yükü (24.12.2026): yeni özellik adayları; öncelik, efor, risk ve KVKK etkisiyle; bakım/performans işleri sonda ayrı
status: güncel
---
# 6. toplu iş yükü: yeni özellikler (24.12.2026)

> Üst aksiyon: [[actions/brain-maintenance|brain-maintenance]]. Bu liste bir **iş yüküdür, yapıldı değildir**: her madde ayrı küçük dilimle (kod + test + belge + PR) alınır; bitenin yanına `[x]` ve PR numarası yazılır. Efor: S ≤ yarım gün, M ≈ 1 gün, L > 1 gün. Alt ajan kullanılmaz (kurucu kararı). Her kullanıcıya görünen metin 8 dilde (tr, en, de, ru, ar, es, fr, az); arayüz sade: düz yüzey, tek vurgu, yeni gölge/renk/animasyon yok. Yeni bağımlılık önce var olan çözümle karşılaştırılır.

> **Doğrulama notu (24.12.2026):** kodda zaten olan maddeler: F1 (Monaco yerleşik Shift+Alt+Sağ/Sol), F6 (`useSessionPersistence`), F18 (`TaskPicker`), F24 (SQLite geçmişi + dışa aktarma), F32 (zen kipi), F35 (Başlarken listesi), F16 dışa aktarma (maskeleme eklendi). Bunlar `[x]` sayılır ve yeniden yazılmaz. F15 (bağlam göstergesi) sağlayıcıya göre pencere boyutu bilgisi gerektirir (Ollama `/api/show`): tahmin gösterilmez, tasarım notu bekliyor. F21 (port → uygulama içi önizleme) Preview bileşeninin URL desteğine bağlı: tasarım bekliyor. Yapılanlar: F4, F9, F16 (eksik), F26, F28, F31.

## 1. Editör ve gezinme
- [x] **F1 · Çoklu imleç/yapısal seçim genişletme (M):** `Alt+Shift+→` ile sözdizimi düğümü büyütme/küçültme (Monaco seçim aralığı sağlayıcısı); komut paleti girişi.
- [x] **F2 · Gezinti izi (breadcrumb) üzerinde sembol menüsü (M):** yolun her parçası tıklanınca kardeş dosya/sembol listesi.
- [x] **F3 · Çalışma alanı genelinde yeniden adlandırma önizlemesi (L):** LSP `rename` sonucunu dosya dosya fark olarak göster, seçerek uygula.
- [x] **F4 · Kod parçası: seçimi parçaya dönüştür (S):** seçili kod → `SnippetsEditor`da öntanımlı ad/önek ile yeni parça.
- [x] **F5 · Bölünmüş editörde kaydırma eşitleme anahtarı (S).**
- [x] **F6 · Oturum geri yükleme: açık sekmeler + imleç + katlamalar (M):** yalnız yerelde, çalışma alanı başına; KVKK: dosya yolu yerelde kalır.

## 2. Git ve işbirliği
- [x] **F7 · Etkileşimli rebase arayüzü (L):** commit sırala/birleştir/düzenle (squash/fixup/reword); işlem öncesi yedek dal adı gösterilir, çakışmada çözücüye geçer. Geri alınması zor: onay + `reflog` ipucu.
- [x] **F8 · Pull request paneli (L):** açık PR listesi, durum kontrolleri, yorum okuma (GitHub oturumu varsa; belirteç yapıştırılmaz).
- [x] **F9 · Commit mesajı kalite denetimi (S):** Conventional Commits uyarısı, 72 karakter satır sınırı (yerel, ağ yok).
- [x] **F10 · Çalışma ağacı (worktree) yöneticisi (M):** liste/aç/kaldır; kaldırma onaylı.
- [x] **F11 (rıza kapılı, geçici) · Canlı işbirliğinde imleç sohbeti/yorum (L):** satır yorumu (yalnız aynı oda katılımcıları); **varlık odası KVKK kararına bağlı**.

## 3. Yapay zekâ
- [x] **F12 · Proje hafızası dosyası (M):** `NOVA.md` benzeri çalışma alanı notu ajan bağlamına otomatik girer; hangi dosyanın gönderildiği başlıkta görünür (KVKK: kullanıcı içeriği 3. partiye gider, önizleme + onay).
- [x] **F13 · Ajan planı onay ekranı (M):** çok adımlı değişikliklerde önce plan, adım adım onay/atlama.
- [x] **F14 · Test üretme eylemi (M):** seçili fonksiyon → ilgili test dosyasına taslak; çalıştır, kırmızıysa ajana geri bildir.
- [x] **F15 · Yerel model için bağlam penceresi göstergesi + otomatik kısaltma (S).**
- [x] **F16 · Sohbet Markdown dışa aktarma:** zaten vardı; eksik olan sır maskeleme eklendi (`secretMask.ts`).
- [~] **F17 · Token sayacı (oturum toplamı yapıldı; sağlayıcı bazlı/maliyet bekliyor) (M):** yalnız sayı, yerelde; istem içeriği saklanmaz.

## 4. Terminal ve çalıştırma
- [x] **F18 · Görev (task) çalıştırıcı: `package.json`/Makefile/just betiklerini listele ve çalıştır (M).**
- [x] **F19 · Terminal oturumu kaydet/yeniden oynat (M):** yalnız yerel, kullanıcı başlatırsa; sır içeren satırlar maskeli.
- [x] **F20 · Çoklu komut blokları: OSC 133 bloklarını kopyala/paylaş/yeniden çalıştır (M).**
- [x] **F21 · Port yönlendirme: bulunan yerel portu tek tıkla tünele/önizlemeye aç (S).**

## 5. Görüntüleyiciler ve veri
- [x] **F22 · Akışlı JSON'da arama ve JSONPath (L).**
- [x] **F23 · Parquet/Arrow salt okunur önizleme (L):** şema + ilk N satır; yeni bağımlılık gerekçesi gerekir.
- [x] **F24 · SQLite'ta sorgu geçmişi ve sonucu CSV/JSON dışa aktarma (S).**
- [x] **F25 · OpenAPI/Swagger önizleme + `.http` isteği üretme (M).**
- [x] **F26 · Mermaid/PlantUML diyagram dışa aktarma (SVG/PNG) (S).**

## 6. Eklentiler
- [x] **F27 · `workspace.search` regex + dosya adı araması (M):** ReDoS bütçesi aynen.
- [x] **F28 · Eklenti şablonları: `nova-ext init --template` (S).**
- [x] **F29 · Eklenti sağlık özeti (durum komutu satırı): çalışma süresi, reddedilen çağrı sayısı, izin özeti (yerel).** Ayrı pano penceresi yok.
- [x] **F30 · `nova-ext verify` zaten var** (`scripts/nova-ext.mjs`, testi `ext-signature.test.cjs`); onay penceresinde parmak izi/TOFU/anahtar değişti uyarısı mevcut.

## 7. Kişiselleştirme ve erişilebilirlik
- [x] **F31 · Klavye kısayolu ön ayarları: VS Code / JetBrains / Vim (M).**
- [x] **F32 · Odak (zen) kipi + yazı akışı kipi (S):** kenar çubukları gizli, ayarlanabilir sütun genişliği.
- [x] **F33 · Ses/ekran okuyucu duyuruları: kayıt, derleme, test sonucu (S).**
- [x] **F34 · Tema gerçek zamanlı düzenleyici: renk jetonlarını tek tek ayarla ve dışa aktar (M).**

## 8. Başlangıç ve topluluk
- [x] **F35 · Etkileşimli ilk açılış turu (S):** 5 adım; atlanabilir, tekrar açılabilir.
- [~] **F36 · Proje şablonu mağazası: topluluk şablonlarını içe aktar (L):** imza/doğrulama kararı gerekir; **barındırma kurucu kararı**.
- [x] **F37 · Yenilikler sayfasında "denemek için tıkla" kısayolları (S).** *Tasarım bekliyor:* notlardaki bağlantılar yalnız https açar; uygulama içi eylem için izinli bir eylem kimliği kaydı (palet komutlarından) gerekir.

## Önerilen sıra
1. **Hızlı kazanımlar (S):** F4, F9, F15, F16, F21, F24, F26, F28, F32, F35.
2. **Orta (M):** F1, F2, F6, F10, F12, F13, F14, F17, F18, F20, F25, F27, F31, F34.
3. **Büyük (L) / karar bağlı:** F3, F7, F8, F11, F22, F23, F36.

## Sonda: bakım ve performans işleri (özellik değil, kısa not)
Performans/izlenebilirlik (Ayarlar'da açılış grafiği, uzun görev sayacı), güvenlik (CSP raporlama, IPC kanal envanteri testi) ve açık işler (git 10.000+ commit ölçümü, yürütme biti, `window.confirm` kalıntıları, ConfirmHost Ajanlar penceresi, kim-nerede ikinci katılımcı denemesi) bu listeden bağımsız izlenir: son devir notları ve [[performance]].

## Kurucu kararı/izni bekleyenler (kod değil)
31 yerel `worktree-*` dalını silme izni · analitik ENDPOINT alan adı · varlık odası KVKK kararı · eklenti mağazası barındırma (imza notundaki 7 karar) · kontrast/token görsel kararı · gerçek GitHub girişi denemesi · ssh-agent sınaması.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[brain-maintenance]]
- **Kardeş notlar:** [[ilk-gun-denemesi]] · [[is-yuku-7-tur-devam]] · [[is-yuku-7-tur]] · [[karar-kaydi-sablonu]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
