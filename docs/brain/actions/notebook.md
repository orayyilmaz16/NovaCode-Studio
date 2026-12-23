---
action: notebook
purpose: Jupyter defteri (.ipynb) görünümü ve Jupyter gerektirmeyen yerel Python çekirdeği
reads: [CLAUDE, PROJECT, STATE, security-kvkk, http-client, terminal, testing, i18n]
writes: [CHANGELOG, DECISIONS, STATE, i18n]
watches: [electron/dev/notebook-kernel.cjs, src/services/notebook.ts, src/components/NotebookView.tsx]
enforcedBy: [scripts/tests/notebook.test.cjs, scripts/tests/viewers.test.cjs]
triggers: ["notebook", "ipynb", "jupyter", "hücre", "çekirdek", "kernel"]
type: aksiyon
---
# Aksiyon: Notebook (.ipynb)

## Görünüm (`src/components/NotebookView.tsx`, `src/components/EditorArea.tsx`)
- `.ipynb` dosyası Monaco yerine defter görünümüyle açılır. İçerik dosya metnidir: her düzenleme `serializeNotebook` ile yazılıp `onChangeContent`'e verilir; kirli işareti, Ctrl+S ve otomatik kayıt normal dosyalarla aynıdır. Serileştirme 250 ms bekler, kaydetmeden önce `addFlushHandler` ile boşaltılır.
- Hücreler: kod (düz `textarea`, çok örnekli Monaco ağırlığı yok), markdown (`Markdown` bileşeni; içinde Mermaid de çizilir, çift tıkla düzenle), ham. Ctrl/Shift+Enter çalıştırır, Tab girinti. Ekle/sil/taşı/tür değiştir, çıktıları temizle, tümünü çalıştır, durdur, yeniden başlat.
- Dışarıdan (git, başka araç) değişen dosya, bekleyen düzenleme yokken açık defter görünümünü yeniler (`lastText` karşılaştırması); kaydedilmemiş düzenleme varsa normal "diskte değişti" uyarısı akışı geçerlidir.

## Model (`src/services/notebook.ts`, saf)
- nbformat 4 okur/yazar; bilinmeyen alanlar (metadata, hücre kimliği, `nbformat_minor`...) korunur, biçim Jupyter'inki (1 boşluk girinti, kaynak satır dizisi, sonda yeni satır), yaz-oku-yaz kararlıdır. nbformat < 4, geçersiz JSON ve 8 MB üstü reddedilir.
- **Güvenli gösterim (`shownOutputs`):** yalnız metin (ANSI temizlenir, 200 KB kesilir) ve base64 doğrulanmış png/jpeg. `text/html`, javascript, svg ASLA çizilmez (başka birinin defteri sende betik çalıştıramaz); html varsa `text/plain` gösterilir.

## Çekirdek (`electron/dev/notebook-kernel.cjs`, kanallar `nb:run|restart|stop|status`)
- Jupyter KURULMAZ: gömülü küçük Python betiği tek kalıcı süreçte hücreleri sırayla çalıştırır (paylaşılan küresel durum). Son ifadenin değeri `execute_result`, `print`/stderr ayrı `stream`, hata `error` (çekirdek iç çerçeveleri ayıklanır), matplotlib figürleri png `display_data` (Agg).
- Yorumlayıcı sırası: çalışma klasöründe `.venv`/`venv`, sonra `python`/`py -3` (Windows) ya da `python3`/`python`. Bulunamazsa `no-python` hatası.
- **Güvenlik:** yalnız kullanıcı Çalıştır'a tıklayınca ve **güvenilen klasörde** (`trust.cjs`; testrun/terminal ile aynı kural); klasör yoksa ya da güvenilmiyorsa çalışmaz. Süreç çalışma klasöründe açılır ve kullanıcı kodunu çalıştırır (terminal gibi, ağ/dosya erişimi sınırlanmaz; bunu arayüz metni açıkça söyler). Hücre ≤ 512 KB, çıktı ≤ 1 MB. Durdur/yeniden başlat süreç ağacını öldürür (durum sıfırlanır; Windows'ta kesme sinyali olmadığı için "kes" yoktur).
- **KVKK:** veri = kullanıcının kodu ve çıktısı; amaç = hücreyi çalıştırmak; hukuki sebep = açık kullanıcı eylemi; saklama = çıktılar yalnız kullanıcı kaydedince defter dosyasına (çalışma klasörü) yazılır, başka yerde yok; yurt dışı aktarım = yok (hiçbir ağ çağrısı bizden gitmez; kullanıcının kodu kendi isteğiyle ağa çıkabilir).

## Doğrulama
`scripts/tests/notebook.test.cjs`: model (yuvarlak gidiş-dönüş, bilinmeyen alan koruma, işlemler, güvenli gösterim), çekirdek kapıları (klasör yok/güvensiz/büyük hücre/python yok) ve gerçek Python (durum, stderr, hata izi, UTF-8, 1 MB sınırı, durdurma). `npm run live:check` (gerçek Electron + CDP, 17.12.2026): defter açılır, markdown hücresinde Mermaid çizilir, Tümünü çalıştır → durum hücreler arasında kalır (`42`, sayaç `[1],[2]`), düzenleme Ctrl+S ile geçerli nbformat 4 olarak yazılır, dışarıdan değişen dosya açık görünümde yenilenir.

## Hücre eylemleri (23.12.2026)
Hücre başına: **çıktıyı temizle** (`clearCellOutputs`; yalnız o hücrenin çıktısı ve sayacı), **çoğalt** (`duplicateCell`; hemen altına, yeni kimlik, kod hücresinde çıktı/sayaç boş, metadata derin kopya), **buradan sona kadar çalıştır** (`runAll(i)`; ilk hata ya da Durdur'da biner). Taşıma ve toplu "çıktıları temizle" zaten vardı. Hepsi saf model işlevleri + mevcut güvenlik kapıları (güvenilen klasör, kullanıcı tıklaması); yeni IPC/veri akışı yok. Metin: `uiTextDataTools.ts` (`dtNb*`). Test: `notebook.test.cjs`.

## .py dışa aktarma ve hücre süresi (23.12.2026)

Defter **.py betiği** olarak dışa aktarılır (`nb:exportPy`, kayıt penceresi ana süreçte; `.py` uzantısı, ≤8 MB, varsayılan ad `safeBase` ile temizlenir). Hücreler `# %%` işaretleriyle ayrılır, markdown/ham hücreler yorum olur, `%`/`!` IPython satırları `# [ipython] ...` yorumuna çevrilir; **çıktılar dahil edilmez**. Her hücrede **çalışma süresi** gösterilir (çalışırken canlı sayaç; ms/sn/dk, 8 dilde birimler). "Yalnız çıktıyı temizle" zaten vardı (Silgi düğmesi).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[http-client]] · [[terminal]] · [[testing]] · [[i18n]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[i18n]]
- **Denetleyen testler:** `notebook.test.cjs`, `viewers.test.cjs`
- **İzlediği kod:** `electron/dev/notebook-kernel.cjs`, `src/services/notebook.ts`, `src/components/NotebookView.tsx` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[debugging]] (kod ×1)
- **İlgili kararlar (tahmini):** [[DECISIONS#23.12.2026 — Terminal üçüncü tur tek komutun çıktısı (kopyala/kaydet, ana süreçte kayıt penceresi), 2-4 terminalli bölme (yan yana/alt alta, sürüklenen ayırıcı), hücre bazlı konumlar|23.12.2026 — Terminal üçüncü tur: tek komutun çıktısı (…]] · [[DECISIONS#23.12.2026 — Veri araçları SQLite CSV dışa aktarma + oturum içi sorgu geçmişi, defter hücre eylemleri, SSH son kullanım/kopyalama (veri cihazdan çıkmaz)|23.12.2026 — Veri araçları: SQLite CSV dışa aktarma + o…]] · [[karar-2026-12#17.12.2026 — Notebook (.ipynb) Jupyter gerektirmeyen yerel çekirdek|17.12.2026 — Notebook (.ipynb): Jupyter gerektirmeyen y…]]

- **Komşu aksiyonlar:** [[data-viewers]] (test ×1) · [[sqlite-viewer]] (test ×1) · [[debugging]] (kod ×1)
- **İlgili kararlar (tahmini):** [[karar-2026-12#17.12.2026 — Notebook (.ipynb) Jupyter gerektirmeyen yerel çekirdek|17.12.2026 — Notebook (.ipynb): Jupyter gerektirmeyen y…]]
- **Son sürümler (tahmini):** [[v1.29.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

**Bkz:** [[templates]] (Python defteri şablonu).

## Grafik çıktısı testi (18.12.2026)
Çekirdeğin `figs()` yolu (matplotlib açık figürleri → PNG base64 `display_data`, sonra `close('all')`) matplotlib kurulu olmasa da sahte `matplotlib.pyplot` ile sınanır (`notebook.test.cjs`): her açık figür tek görsel olur, baytlar çıktıya taşınır, sonraki hücrede tekrar edilmez. Görüntüleme tarafı zaten `image/png` için katı base64 denetimi yapar. Matplotlib yalnız hücre `import` ettiyse (`sys.modules`) devreye girer; ek içe aktarma maliyeti yoktur.
