---
type: ayrinti
parent: data-viewers
purpose: CPU profil yorumlayıcı: .cpuprofile dosyasından en pahalı işlevler ve kural tabanlı öneriler (7. iş yükü G53)
status: güncel
---
# CPU profil yorumlayıcı

> Üst aksiyon: [[actions/data-viewers|data-viewers]]. Liste: [[is-yuku-7-tur]] G53. Test: `scripts/tests/cpu-profile.test.cjs`.

`.cpuprofile` (Chrome DevTools / Node `--cpu-prof`) dosyası editörde **salt okunur** `CpuProfileView` ile açılır (kaydedilmemiş değişiklik yoksa). `cpuProfile.ts` dosyayı yerelde okur (≤24 MB, `readFile` `maxBytes`), JSON'u ayrıştırır, işlev başına **kendi süresi** ve **toplam süre** (alt ağaç; özyinelemede iki kez sayılmaz) hesaplar, ilk 15'i tablo yapar (işlev, kendi, pay, toplam, dosya:satır).

Örnek süresi `timeDeltas` ile; yoksa `hitCount` ile başlangıç/bitişten dağıtılır. `(root)`, `(program)`, `(idle)` listeden çıkar. **Kural tabanlı öneriler** (model yok, deterministik): tek işlev ≥%25 (hot), çöp toplama ≥%10 (gc), ≥%60 boşta (idle), önde gelen işlev `node_modules` içinde (dep), toplamın yarısını kapsayan ama kendisi <%5 harcayan işlev (wide). Düğüm gezintisi 500.000 ile sınırlı (döngülü/bozuk bağlara karşı; aşılırsa "kısmen işlendi" uyarısı).

KVKK/güvenlik: veri cihazdan çıkmaz, ağ/model çağrısı yok, çıktı düz metin (HTML basılmaz). Dosya yolları profildeki dosya adlarıdır; yalnız ekranda gösterilir. Açık: **yapay zekâ ile yorum yok** (kural tabanlı; model yorumu sonraya); `.heapprofile`/Chrome trace (`.json` olay biçimi) desteklenmez; çağrı ağacı/alev grafiği yok; işleve tıklayıp kaynağa gitme yok.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[data-viewers]]
- **Kardeş notlar:** [[data-viewers-besinci-tur-24-12-2026-akisli-json-gorse]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
