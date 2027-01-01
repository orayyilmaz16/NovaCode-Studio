---
type: ayrinti
parent: editor-tools
purpose: Dördüncü tur (24.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Dördüncü tur (24.12.2026)

> Üst aksiyon: [[actions/editor-tools|editor-tools]].

Ayrıntı: [[details/editor-nav-4-tur|editor-nav-4-tur]]. Özet: değişen dosya gezintisi izlenmeyen klasörleri ve git kökünden farklı çalışma klasörünü (`GitStatus.prefix`, `services/gitScope.ts`) kapsar; sekme grupları "yalnız bu klasör" etiketi ve "mevcut sekmeleri kapat" (kirli sekme onaylı, iptalde değişiklik yok) kazandı; gezgin süzgeci `-ext:map` ve `is:folder` anlar; arama önayarı **Son değişenler** (5/15/60/240/1440 dk, `fs:statMany`, 5000 dosya sınırı); gezinti komutlarına Ctrl+Alt+PageDown/PageUp (Kısayollar editöründe); snippet dışa/içe aktarmada gizli değer uyarısı; **≥5 MB dosya salt okunur, parça parça görünümle açılır** (`fs:readChunk`, `LargeFileView`, yazma kapalı); not defteri/SQLite/fark satırları açılış paketinden çıkarıldı ([[details/performance-ilk-render|ölçüm]]). **KVKK:** yeni veri yalnız sekme grubunun `root` yolu (localStorage, cihazda); büyük dosya içeriği yalnız ekranda, saklanmaz/gönderilmez.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[editor-tools]]
- **Kardeş notlar:** [[editor-nav-4-tur]] · [[editor-tools-diskle-karsilastir-23-12-2026-ikinci-tur]] · [[editor-tools-gezinti-izi-menusu-24-12-2026]] · [[editor-tools-p3-turu-01-01-2027]] · [[editor-tools-sekme-gruplari-kaydedilmedi-ve-girinti-g]] · [[env-maske]] · [[sonraki-duzenleme]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
