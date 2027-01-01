---
type: ayrinti
parent: editor-tools
purpose: Diskle karşılaştır (23.12.2026, ikinci tur) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Diskle karşılaştır (23.12.2026, ikinci tur)

> Üst aksiyon: [[actions/editor-tools|editor-tools]].

Sekme bağlam menüsünde ve komut paletinde **Diskle karşılaştır**: sekmedeki kaydedilmemiş içerik ile diskteki dosya yan yana fark sekmesinde açılır (`diff:disk:<yol>`, aynı dosya için tek sekme, yeniden çalıştırınca yerinde yenilenir; sabitlenmez, kalıcı saklanmaz). Sol = disk, sağ = sekme. Yalnız satır sonu (CRLF/LF) farkı değişiklik sayılmaz; fark yoksa sekme açılmaz, `announce` + çıktı paneli günlüğü "kaydedilmemiş değişiklik yok" der. Menüde kirli olmayan/fark/yolsuz sekmede pasif. Tetik: `window` olayı `nova:compare-disk` (`{ id? }`, kimlik yoksa etkin sekme); dinleyici `useFileOperations.ts` içinde (App.tsx'e satır eklenmedi, yalnız `activeFileId` mevcut çağrıya geçirildi). Saf mantık `src/services/compareDisk.ts`. Okuma `electronAPI.readFile` (yol doğrulaması ana süreçte); ikili/çok büyük dosya "okunamadı" uyarısı verir. Uzak (SSH) sekmeler denenmedi. **KVKK:** veri = dosya içeriği; amaç = kullanıcının kendi farkı; yalnız bellekte, saklanmaz/gönderilmez. Metinler `src/i18n/uiTextWorkflow.ts`. Test: `scripts/tests/workflow-tools.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[editor-tools]]
- **Kardeş notlar:** [[editor-nav-4-tur]] · [[editor-tools-dorduncu-tur-24-12-2026]] · [[editor-tools-gezinti-izi-menusu-24-12-2026]] · [[editor-tools-p3-turu-01-01-2027]] · [[editor-tools-sekme-gruplari-kaydedilmedi-ve-girinti-g]] · [[env-maske]] · [[sonraki-duzenleme]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
