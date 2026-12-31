---
type: ayrinti
parent: git-github
purpose: Commit kutusundaki yapay zekâ düğmesi, akıllı ana düğme ve biçim farkı sayımı ayrıntıları
status: güncel
---
# Git ve GitHub: commit düğmeleri ve biçim farkı

> Üst aksiyon: [[actions/git-github|git-github]]; öncül not: [[details/git-commit-akisi|git-commit-akisi]] (sahneleme, akıllı commit, YZ commit mesajı). Yeni kural üst aksiyona yazılır.

## Yapay zekâ düğmesi: durumlar, hareket ve test (29.11.2026)
- **Durum makinesi (saf, `src/services/aiCommitButton.ts`):** `unavailable` (arka uç yok: web ya da bu özelliği içermeyen eski masaüstü; pasif, nedenini söyler) · `empty` (değişiklik yok; pasif) · `blocked` (başka git işlemi sürüyor; pasif) · `ready` (sahnelenmiş VEYA sahnelenmemiş değişiklik var; aktif) · `busy` (üretiyor; düğme AÇIK kalır, aynı düğme durdurur). `done`, başarılı üretimden sonra 1,3 sn gösterilen onay halidir (yeni üretim başlarsa busy'ye döner). Hata kodu → metin eşlemesi `aiErrorKey` içindedir.
- **Bileşen:** `src/components/AiCommitButton.tsx`; üç simge katmanı (parıltı, durdur, onay) üst üste, CSS `data-state`'e göre biri görünür. Tüm hareketler `src/style.css` `.ai-commit-btn` bloğundadır ve [[motion]] kurallarına uyar (yalnız transform/opacity, jeton, `--dur-loop`, azaltılmış hareket ve "Animasyonlar kapalı" ayarı durdurur, klavye odağında hover ile aynı görünüm). Üretirken mesaj kutusu sönükleşir, salt okunur olur ve "Mesaj yazılıyor…" yer tutucusu atar.
- **Test:** `scripts/tests/ai-button.test.cjs` (57 kontrol): 32 girdi kombinasyonu, her durumun sunucuda render edilmiş çıktısı (disabled, aria-busy, ipucu, simge katmanları), hata eşlemesi, 8 dil, CSS sözleşmesi (sabit süre/eğri yok, yalnız transform/opacity, RTL güvenli, reduced-motion korunuyor). Zamanlayıcıya bağlı onay işareti jsdom olmadığı için yalnız saf işlevden doğrulanır.
- **Görsel doğrulama (elle, 29.11.2026, başsız Edge):** gerçek bileşen + gerçek `style.css` ile koyu/açık temada hazır, boş, arka uç yok, üretiyor ve bitti durumları çekildi; hareket açıkken kareler değişti, "Animasyonlar kapalı" iken birebir aynıydı. İlk çekimde açık temada parıltı soluk lavantaydı (indigo-300, düşük kontrast); renkler CSS'e taşındı, açık temada indigo-600 / emerald-600 kullanılır. Gerçek panelde (GitHub bağlı, gerçek Ollama ile) uçtan uca elle deneme yapılmadı: Git paneli GitHub girişi ister.

## Akıllı ana düğme (29.11.2026)
- **Ne yapar:** Commit kutusunun altındaki ana düğme duruma göre sıradaki eyleme dönüşür (VS Code'daki gibi). Karar saf işlevdedir: `src/services/gitPrimaryAction.ts` (`primaryAction`), çizim `src/components/GitPrimaryButton.tsx`, bağlantı `GitPanel.tsx` (`primary`, `doPrimary`).
- **Kurallar (öncelik sırasıyla):** bekleyen iş varken (sahnelenmiş/sahnelenmemiş değişiklik, çözülmemiş çakışma, süren birleştirme), uzak depo yokken ya da ayrık HEAD'deyken **her zaman Commit** (mesaj boşsa pasif). İş yoksa: dal yayınlanmamış → **Dalı yayınla** · önde+geride → **Eşzamanla ↑a ↓b** · yalnız önde → **Gönder ↑a** · yalnız geride → **Çek ↓b** · hepsi güncel → pasif **Commit (0)**. Commit atılınca durum yenilenir ve düğme kendiliğinden bir sonraki adıma geçer (ör. commit → Dalı yayınla → Commit (0); yayınlanmış dalda commit → Gönder ↑1).
- **Güvenlik:** Commit dışındaki eylemler `type=button`'dır, formu göndermez; `Ctrl/⌘+Enter` ve form gönderimi yalnız commit atar (düğme dönüşse bile yanlışlıkla gönderme/çekme olmaz). Eşzamanla, ayrışmış dalda ana süreç tarafından birleştirme/yeniden yazma yapmadan reddedilir (`diverged` iletisi); düğme bu durumda da "Eşzamanla" der ve nedenini söyler. Dal bölümündeki ayrı "Dalı yayınla" düğmesi, ana düğme zaten "Dalı yayınla" ise gizlenir (tekrar yok).
- **Hareket:** eylem değişince düğme içeriği `key` ile yeniden bağlanır ve `.git-primary-in` ile belirir (yalnız opacity/transform, `--dur-base`; dolgu `backwards`); azaltılmış hareket ve "Animasyonlar kapalı" bunu da durdurur. Çalışırken dönen simge: `isPrimaryBusy` (commit + zincirlenen push/sync de ana düğmeyi döndürür).
- **Test:** `scripts/tests/git-primary.test.cjs` (69 kontrol): 2048 girdi kombinasyonunun hepsinde karar kuralları, gerçek akış, her eylemin sunucuda render edilmiş çıktısı (`type`, `disabled`, `aria-*`, metin), CSS sözleşmesi, panel bağlantısı. **Görsel doğrulama (başsız Edge, gerçek panel + sahte `electronAPI`):** Commit (1), Dalı yayınla, Gönder ↑1, Çek ↓2, Eşzamanla ↑1 ↓2 ve pasif Commit (0) çekildi. Bir çekimde üst bölüm boş çıktı; DOM dökümü iki zamanlamada da eksiksizdi (başlık var, doğru `data-kind`, hata yok), yani başsız ekran görüntüsünün çizim artefaktı. Gerçek git ve GitHub girişiyle panelin uçtan uca elle denemesi yapılmadı.

## Yalnız biçim farkı değişiklik sayılmaz (04.12.2026)
**Donma düzeltmesi (04.12.2026):** büyük depoda (NovaCode) gezinirken arayüz donuyordu. Neden: (1) `dropFormatOnly` Prettier'ı arayüz iş parçacığında, her durum yenilemesinde (önbellek 20 sn) en çok 10 büyük dosyayı iki kez çalıştırıyordu; (2) `git status` dizini yeniden yazıp `.git` izleyicisini tetikliyor, bu da yeniden `git status` demekti (geri besleme). Çözüm: önbellek içerik özetine bağlı (süreye değil), tek uçuş, sıralı çalışma + her dosyadan sonra olay döngüsüne nefes, 1,2 sn bütçe, 150 KB üstü dosya atlanır; `App.refreshGitStatus` tek uçuş + art arda istekleri tek tura birleştirir; `GIT_OPTIONAL_LOCKS=0` ile `git status` index'i yazmaz. Testler: `formatter.test.cjs`.

`src/services/gitFormatOnly.ts`: `App.refreshGitStatus`, durumu aldıktan sonra `dropFormatOnly` çalıştırır. Aday: yalnız çalışma ağacında değişmiş (`worktree === 'M'`), sahnelenmemiş, izlenen, yeniden adlandırılmamış, Prettier'ın desteklediği dosyalar (en çok 10; 300 bin karakter altı). `git:diffFile` ile iki sürüm alınır, ikisi de sabit Prettier ayarlarıyla (`objectWrap: collapse`, çift tırnak, noktalı virgül) biçimlendirilir; eşitse fark yalnız biçimdir ve dosya `files`/`changes` listesinden (sayaç dahil) çıkar. Sözdizimi hatası, desteklenmeyen dil, gerçek ekleme/silme: değişiklik sayılır. 20 sn önbellek; kayıttan sonra `invalidateFormatOnly`. Ayar: `gitIgnoreFormatOnly` (Git kategorisi, varsayılan açık). Sınır: sahnelenmiş değişiklikler ve commit/diff görünümü etkilenmez; commit `-a` gizli dosyayı da içerir. Test: `scripts/tests/formatter.test.cjs`.

**Donma düzeltmesi 2 (06.12.2026):** `gitFormatOnly.ts` `MAX_CHARS` 150 KB → 40 KB; iki sürüm `Promise.all` yerine sıralı + `yieldUi()`. Ölçüm (Prettier, ana iş parçacığı): `App.tsx` 145 KB ≈ 1,3 sn/sürüm (≈2,6 sn donma), `GitPanel.tsx` 58 KB ≈ 0,4 sn, 47 KB ≈ 0,25 sn. 40 KB üstü dosya gerçek değişiklik sayılır (gizlenmez). Kalıcı çözüm adayı: Prettier'ı Web Worker'a taşımak.

**Donma düzeltmesi 3 (06.12.2026, dışarıdan sürekli yazım):** Claude/derleyici dosyaları sürekli yazarken izleyici → `refreshGitStatus` → `dropFormatOnly` zinciri art arda dönüp arayüzü Prettier'a kilitliyordu (tur başına ≤1,2 sn, aralıksız). Önlem: yenileme döngüsü turlar arasında 1 sn bekler ve istekleri birleştirir; `gitFormatOnly` bütçe 300 ms, en çok 5 aday, Prettier arası 2,5 sn bekleme (`COOLDOWN_MS`). Bütçe/bekleme dışında kalan dosya geçici olarak gerçek değişiklik görünür. Not: neden koddan ve ölçümden çıkarıldı, canlı oturumda yeniden üretilmedi; sürerse `NOVA_PERF=1` ile ölç. Kalıcı çözüm: Prettier'ı Web Worker'a taşımak.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[git-github]]
- **Kardeş notlar:** [[git-cakisma-cozucu]] · [[git-calisma-agaci-pr-rebase]] · [[git-commit-akisi]] · [[git-gecmis-arama-stash-bisect]] · [[git-gecmis-dallar]] · [[git-yerel-sahneleme-gecmis]] · [[kod-inceleme]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
