---
action: audit
purpose: Sürekli denetim: güvenlik açıkları, performans kayıpları, hatalar, arayüz ve özellik eksikleri
reads: [BRAIN, AUDIT, BACKLOG, security-kvkk]
writes: [BACKLOG, DECISIONS, AGENT]
watches: [scripts/audit-scan.mjs]
enforcedBy: [scripts/tests/audit.test.cjs, scripts/tests/obsidian.test.cjs, scripts/tests/session-restore.test.cjs]
triggers: ["denetim", "tara", "zaafiyet", "güvenlik açığı", "performans", "bugfix", "audit"]
type: aksiyon
---
# Aksiyon: Sürekli denetim

## Üç katman
| Katman | Ne yapar | Ne zaman | Çıktı |
|---|---|---|---|
| Otomatik sezgisel tarama | `scripts/audit-scan.mjs` (`npm run audit`): webPreferences, eval, ham HTML, `openExternal`, exec enjeksiyonu, TLS, sır benzeri değer, CSP, preload kanal sızıntısı, eager `require`, senkron fs, dinleyici/interval sızıntısı, büyük dosya, boş catch, TODO, `any`, sabit ms, sabit metin, etiketsiz düğme | Her Claude turu sonunda ([[brain-maintenance]] ile aynı yerde, `scripts/auto-commit.mjs`), CI'da her push/PR (`npm run audit:check`) ve `security.yml` içinde haftalık/her push | [[brain/AUDIT|AUDIT]] + `docs/brain/audit-baseline.json` |
| Sürekli izleme | `health-monitor.yml`: açık, eğilim, servis sağlığı, tek issue | Her 6 saatte | [[monitoring]] |
| Bağımlılık ve kod taraması | `npm audit`, CodeQL, gitleaks, dependency review | CI ([[ci-cd]]) | Actions çıktısı |
| Derin (ajan/elle) tarama | Güvenlik, performans, hata/arayüz/özellik için ayrıntılı inceleme; yalnız kodda doğrulanan bulgular | Büyük özellikten sonra veya ayda bir; "denetim yap" denince | [[BACKLOG]] |

## Kurallar
- [[brain/AUDIT|AUDIT]] otomatiktir, elle düzenlenmez. Sezgisel (regex) olduğu için yanlış pozitif olabilir; gerçek ve doğrulanmış bulgu [[BACKLOG]]'a yazılır.
- `audit:check`, **temel çizgiye göre yeni** yüksek/kritik bulgu çıkarsa CI'ı durdurur. Bilinçli kabul edilen bulgu için neden [[DECISIONS]]'a yazılır, sonra `npm run audit` ile temel çizgi güncellenir.
- Bir bulgu giderilince [[BACKLOG]] satırı `Durum: giderildi (tarih, sürüm)` olur; silinmez, ay sonunda arşive düşer.
- Yeni tarama kuralı = `scripts/audit-scan.mjs` içine `rule(...)` satırı; bu dosyadaki tabloyu güncelle.
- **Gürültü azaltma (14.12.2026):** `PERF-LS-WRITE` yalnız sık tetiklenen yolda (effect/işaretçi/giriş/kaydırma, yakında zamanlayıcı yok), `PERF-SYNC-FS` `existsSync` hariç; `SEC-OPENEXT` dosyada `safeHttpsUrl` yoksa, `SEC-IPC-NOEVT` `ipc-guard` kurulu değilse bildirir. Düşük performans bulgusu 116 → 66.
- **Doğrulanmış yanlış pozitif** (14.12.2026): kodda elle doğrulanan bulgu `audit-scan.mjs` içindeki `VERIFIED` listesine `{ id, file, on, why }` ile eklenir; gizlenmez, raporun "Doğrulanmış yanlış pozitifler" bölümünde gerekçesiyle durur ve sayıma girmez. Aynı dosyada başka kural yine görünür. Gerekçesiz giriş eklenmez.
- Rapor değer/sır içermez, yalnız `dosya:satır` verir. Gerçek üye verisi ile çalışma ([[security-kvkk]]).

## Açık yönler
- `App.tsx` (2722 satır, 15.12.2026) bölünmeye devam: `menusRaw` + komut paleti `src/services/appMenus.ts` içine (`buildAppMenus`, `buildPaletteCommands`), oturum kalıcılığı `src/services/useSessionPersistence.ts` içine taşındı (gövde aynı; `tsc` + 121 test + paketli açılış denetimi geçti, geri yükleme akışı o gün elle denenmedi; 16.12.2026'da `session-restore.test.cjs` ile otomatik sınandı: React kancaları taklitle değiştirilip gerçek `restoreSession`/`persistSession`/`dismissRestore` 19 denetimle çalışır). Kapanış denetimi (`onCloseRequest`) `askUnsaved`/`handleSaveFileRef`'e bağlı olduğundan App'te kaldı. Kural: her adımda `tsc` + tam test + elle açılış denemesi.
- Açılış sözlüklerini dile göre bölmek (7/8 kullanılmıyor, ~100 KB gzip): **bilinçli ertelendi (15.12.2026, [[DECISIONS]])**: masaüstünde ayrıştırma ~10–15 ms (açılış ~277 ms), kazanç yalnız web indirme boyutunda; web ana kanal olursa yeniden aç.

## Derin tarama nasıl yapılır
1. Güvenlik: IPC yol doğrulama, komut enjeksiyonu, BrowserWindow ayarları, CSP, preload yüzeyi, token saklama, güncelleme bütünlüğü, VSIX zip-slip, Preview sandbox, sync sunucusu kimlik doğrulaması, AI'ya giden veri (KVKK).
2. Performans: açılış (ana süreç senkron işler, tembel yükleme, paket bölme), kapanış (alt süreç temizliği), editör etkileşimi (her tuşta iş, debounce, gereksiz render), ayarlar (tüm uygulamanın yeniden render olması), dosya ağacı/watcher/arama, bellek sızıntısı.
3. Hata, arayüz, özellik: yarış koşulları, veri kaybı, i18n boşlukları, erişilebilirlik, [[ui-design]] kural ihlalleri, VS Code'a göre eksik özellikler, test boşlukları.
4. Bulguları önem sırasıyla [[BACKLOG]]'a yaz (kimlik, önem, dosya:satır, sorun, çözüm, durum).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[docs/brain/AUDIT|AUDIT]] · [[BACKLOG]] · [[security-kvkk]]
- **Yazar:** [[BACKLOG]] · [[DECISIONS]] · [[AGENT]]
- **Denetleyen testler:** `audit.test.cjs`, `obsidian.test.cjs`, `session-restore.test.cjs`
- **İzlediği kod:** `scripts/audit-scan.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Açık işler:** [[20261216-114850-guvenlik-performans-turu-e304|16.12.2026 · guvenlik-performans-turu]]: bu dal main'e girince #461/#464/#462 issue'ları kendiliğinden kapanmalı, kapanmazsa bak. · [[20261215-133258-app-bolme-ve-olcum-1651|15.12.2026 · app-bolme-ve-olcum]]: eski-00 ve eski-01 kullanıcı girdisi bekliyor (oturum geri yükleme akışı 16.12.2026'da se…
- **İlgili kararlar (tahmini):** [[DECISIONS#16.12.2026 — semver açığı (CI kırığı) overrides ile; OSV/Semgrep blokajı açıldı; oturum geri yükleme testi; denetim yanlış alarmı|16.12.2026 — semver açığı (CI kırığı) overrides ile; OS…]] · [[DECISIONS#14.12.2026 — Performans ve bütünlük turu dış bağlantı yardımcısı, denetimde doğrulanmış yanlış pozitifler, açılış dil paketi|14.12.2026 — Performans ve bütünlük turu: dış bağlantı …]] · [[DECISIONS#14.12.2026 — Kasa bekçisi haftalık otonom rapor, belge gizli bilgi taraması, dış istek (KVKK) envanteri testi|14.12.2026 — Kasa bekçisi: haftalık otonom rapor, belge…]] · [[DECISIONS#14.12.2026 — CodeQL HTML yorum temizleme regex yerine tarayıcıyla (`stripHtmlComments`)|14.12.2026 — CodeQL: HTML yorum temizleme regex yerine …]] · [[DECISIONS#14.12.2026 — Kasa açık iş / karar / sürüm → aksiyon bağlantıları, sürüm ve test haritaları, dış bağlantı denetimi|14.12.2026 — Kasa: açık iş / karar / sürüm → aksiyon ba…]]
- **Son sürümler (tahmini):** [[v1.26.0]] · [[v1.7.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
