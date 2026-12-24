---
type: ayrinti
parent: brain-maintenance
purpose: 6. toplu iş yükü (24.12.2026): sürümler arası biriken fikirler ve açık işler; öncelik, efor, risk ve KVKK etkisiyle
---
# 6. toplu iş yükü (24.12.2026)

> Üst aksiyon: [[actions/brain-maintenance|brain-maintenance]]. Bu liste bir **iş yüküdür, yapıldı değildir**: her madde ayrı küçük dilimle (kod + test + belge + PR) alınır, bitenin yanına `[x]` ve PR numarası yazılır. Efor: S ≤ yarım gün, M ≈ 1 gün, L > 1 gün. Alt ajan kullanılmaz (kurucu kararı, 24.12.2026).

## A. Performans ve izlenebilirlik
- [ ] **A1 · Ayarlar'da "Performans" sayfası (M):** `perf-history.json` özetini (p50/p95, son 30 açılış) uygulama içinde çizgi grafikle göster; sıfırlama düğmesi. KVKK: yeni veri yok, yerel. 8 dil metni gerekir.
- [ ] **A2 · Bütçe uyarısı (S):** p95 açılış, `perf-baseline.json` tavanını art arda 5 açılışta aşarsa durum çubuğunda sessiz uyarı + "Rapor" bağlantısı (yalnız yerel).
- [ ] **A3 · Renderer uzun görev izleme (M):** `PerformanceObserver('longtask')` ile 200 ms üstü görevleri sayıp geçmişe `longtask_n` olarak yaz (ad/içerik yazılmaz).
- [ ] **A4 · Bellek/işlem tanılaması (M):** `app.getAppMetrics()` ile süreç başına bellek/CPU anlık görüntüsü; Yardım → "Tanılama" paneli. Süreç adı hariç yol yok.
- [ ] **A5 · Dev açılışı: paketli `dist` ile açma kipi (M):** `npm run electron:fast` (Vite yok, `dist` + izleyici). Ölçüm: dev 4,45 sn → paketli ≈0,8 sn. Eksi: HMR yok; yalnız kabuk işleri için.
- [ ] **A6 · İlk boyama için iskelet (S):** `ready-to-show` ile `did-finish-load` arası ≈260 ms; kabuk iskeleti (düz yüzey, tek vurgu) ilk karede gösterilsin. Yeni renk/animasyon yok.
- [ ] **A7 · Dil sunucusu ve PTY tembel başlatma ölçümü (S):** hangileri açılışta, hangileri ilk kullanımda başlıyor; `perf.measure` ile işaretle.
- [ ] **A8 · CI'da açılış bütçesi (M):** `perf:startup` Linux/Windows yarışçısında soğuk/sıcak ayrı; geçmiş dosyasını artefakt olarak sakla (yalnız sayı).

## B. Güvenlik
- [ ] **B1 · Eklenti imzası adım 4 hazırlığı (L, ertelenmiş):** mağaza barındırma kararı gelince; şimdilik `nova-ext verify` için çevrimdışı ortak anahtar listesi sürümlemesi (S).
- [ ] **B2 · CSP raporlama (S):** `securitypolicyviolation` olaylarını yerel çökme günlüğüne (içerik/URL kırpılmış) yaz; dev'de uyarı rozeti.
- [ ] **B3 · `npm audit` + OSV bulgularının haftalık özeti (S):** mevcut iş akışına özet issue; susturma yok.
- [ ] **B4 · IPC kanal envanteri testi (S):** 297 kanalın hepsinin `ipc-guard` gönderen denetimini geçtiğini otomatik doğrulayan test (yeni kanal denetimsiz eklenemesin).
- [ ] **B5 · Sır tarama ön-commit kancası (S):** `auto-commit` zaten gizli dosya atlıyor; içerik taraması (gitleaks kuralları) yerelde de çalışsın.

## C. Git ve düzenleyici
- [ ] **C1 · Git geçmişi 10.000+ commit ölçümü (M, açık iş):** sanallaştırma + bisect listesinin tamamını seçtirme (şu an ilk 300).
- [ ] **C2 · Çakışma çözücü: 3 yollu görünüm (L):** taban/bizim/onların yan yana + sonuç.
- [ ] **C3 · Satır geri alma onayı: AgentCommitBar ve BranchPicker `window.confirm` kalıntıları (S, açık iş).**
- [ ] **C4 · Windows'ta yürütme biti POSIX yolu denemesi (S, açık iş):** WSL/Git Bash ile gerçek deneme notu.
- [ ] **C5 · Çalışma ağacı (worktree) gezgini (M):** `git worktree list` panelden aç/kaldır; kaldırma onaylı.
- [ ] **C6 · Blame satır içi ipucu hızlandırma (S):** büyük dosyada tembel yükleme + önbellek.

## D. Görüntüleyiciler
- [ ] **D1 · Akışlı JSON'da arama ve JSONPath (L, açık iş).**
- [ ] **D2 · "Kim nerede" rozeti: ikinci katılımcıyla gerçek deneme (S, açık iş);** varlık odası genişletmesi **KVKK kararı bekliyor** (kurucu).
- [ ] **D3 · Parquet/Arrow önizleme (L):** yalnız okuma, salt şema + ilk N satır; yeni bağımlılık gerekçesi gerekir (önce var olan çözüm aranır).
- [ ] **D4 · PDF ve Markdown içindeki görsellerde sürükle-bırak yapıştırma (M).**

## E. Eklentiler
- [ ] **E1 · `workspace.search` regex ve dosya adı araması (M, açık iş):** ReDoS bütçesi aynen.
- [ ] **E2 · Eklenti eşik ayarı için sert bellek sınırı (M, açık iş):** işlem başına `--max-old-space-size`; ölçüm sonradan yakalamak yerine önce keser.
- [ ] **E3 · Eklenti şablonları (`nova-ext init --template`) (S):** komut, panel, durum çubuğu örnekleri; 8 dil README.
- [ ] **E4 · Eklenti sağlık panosu (M):** hata sayısı, son çalışma süresi, izin özeti (yerel).

## F. Yapay zekâ
- [ ] **F1 · Sağlayıcı başına maliyet/token sayacı (M):** yalnız sayı, yerelde; ayarlardan sıfırlanır. KVKK: istem içeriği saklanmaz.
- [ ] **F2 · Ajanlar penceresinde "hatayı yapay zekâya sor" uçtan uca deneme (S, açık iş).**
- [ ] **F3 · Yerel model (Ollama) için bağlam penceresi göstergesi (S).**
- [ ] **F4 · Ajan oturumu dışa aktarma (M):** Markdown; sırlar maskeli (mevcut `secrets` kuralları).

## G. Erişilebilirlik ve arayüz
- [ ] **G1 · NVDA/Narrator/Yüksek Karşıtlık elle tur (S, elle, kurucu cihazı):** `docs/brain/details/elle-test-rehberi.md` adımlarıyla.
- [ ] **G2 · ConfirmHost'u Ajanlar penceresi köküne bağlama (S, açık iş).**
- [ ] **G3 · Kontrast/token görsel kararı (S, kurucu kararı).**
- [ ] **G4 · Klavye yolları taraması (M):** `a11y:audit` ile her panelde Tab sırası + Esc dönüşü.

## H. Platform ve dağıtım
- [ ] **H1 · zsh/macOS kabuğu denemesi (S, açık iş):** bu makinede denenemiyor; macOS CI koşusunda `e2e` alt kümesi.
- [ ] **H2 · Beta/kararlı güncellemenin gerçek istemcide denenmesi (S, elle).**
- [ ] **H3 · Linux AppImage/deb için açılış ölçümü (S).**
- [ ] **H4 · docker-compose kararı (kurucu) ve sunucu kurulumu belgesi (S).**

## Kurucu kararı/izni bekleyenler (kod değil)
31 yerel `worktree-*` dalını silme izni · analitik ENDPOINT alan adı · varlık odası KVKK kararı · eklenti mağazası barındırma (imza notundaki 7 karar) · kontrast/token görsel kararı · gerçek GitHub girişi denemesi · ssh-agent sınaması.

## Önerilen sıra
1. **Hızlı kazanımlar (S):** A2, A6, B4, C3, G2, E3, H3.
2. **Orta (M):** A1, A3, A5, C1, E1, E2, F1.
3. **Büyük/karar bağlı (L):** C2, D1, D3, B1.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[brain-maintenance]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
