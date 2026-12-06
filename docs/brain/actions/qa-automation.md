---
action: qa-automation
purpose: Otomatik arayüz/çökme kalite sistemi: derlenmiş uygulamayı gizli Electron'da açan duman testi (smoke:ui), günlük QA taramasına kapı, bulgunun issue'ya dönüşmesi ve sıradaki adımlar
reads: [BRAIN, qa-agile, autopilot, monitoring, testing, security-kvkk]
writes: [qa-agile, SMOKE, DECISIONS, AGENT, CHANGELOG]
triggers: ["smoke", "duman testi", "arayüz çökmesi", "ui testi", "qa otomasyonu", "konsol hatası", "açılış süresi", "ErrorBoundary"]
---
# Aksiyon: QA otomasyonu (arayüz ve çökme)

Mevcut katmanlar: statik tarama [[audit]], sürekli izleme [[monitoring]], günlük kapılar [[autopilot]] (`tsc`, `npm test`, `brain:check`). Eksik olan, **derlenmiş arayüzün gerçekten açılıp açılmadığını** her gün denetleyen katmandı. Bu aksiyon onu ekler.

## `npm run smoke:ui` (`scripts/smoke-ui.cjs`)
`dist/` çıktısını gizli bir Electron penceresinde (sandbox, contextIsolation açık, Node yok) açar. Yeni bağımlılık yok: Electron zaten var. Geçici kullanıcı profili kullanır, gerçek profile dokunmaz; dış ağ isteklerini iptal eder; kullanıcı verisi toplamaz (KVKK etkisi yok). Sonuç `smoke-ui-out/result.json` (git'e girmez).

| Kural | Ağırlık | Anlamı |
|---|---|---|
| `cokme` | hata | render süreci düştü |
| `yukleme` | hata | ana sayfa yüklenemedi |
| `donma` | hata | sayfa yanıt vermiyor |
| `bos-arayuz`, `bos-metin` | hata | 20 sn içinde `#root` çizilmedi / görünür metin yok |
| `hata-siniri` | hata | ErrorBoundary ekranı (`role="alert"`) göründü |
| `konsol-hatasi` | hata | konsola `error` düzeyinde mesaj düştü (bilinen zararsız gürültü hariç) |
| `zaman-asimi` | hata | 30 sn içinde bitmedi |
| `yavas-acilis` | uyarı | ilk render > 8 sn (`SMOKE_RENDER_BUDGET_MS`) |
| `yatay-tasma` | uyarı | sayfa yatay taşıyor |
| `adsiz-dugme` | uyarı | erişilebilir adı olmayan düğme (aria-label/title/metin yok) |

Yalnız **hata** çıkış kodunu 1 yapar; uyarı sonuca yazılır, CI'ı durdurmaz. Ölçüm notu: ilk çalıştırmada (soğuk disk önbelleği, antivirüs taraması) ilk render ~10 sn çıkabilir; sıcakta ~0,3 sn. Uyarı tek başına regresyon sayılmaz, tekrarlıyorsa incele.

## Akış
`qa-sweep.yml` (her gün 03:17 UTC, Windows) `smoke-ui` kapısını çalıştırır (`npm run build` + `smoke:ui`). Başarısızsa mevcut otopilot mekanizması tek issue açar (`[auto] Arayüz duman testi başarısız`, `sev:major`), yeşile dönünce kapatır. Auto-fix yok: arayüz hatası insan işidir.

## Sınırlar (dürüst)
- Web kipinde (masaüstü köprüsü yok) açar; ana süreç, IPC, terminal, Git gibi masaüstü akışlarını sınamaz. Onlar `npm test` ve elle [[SMOKE]] listesindedir.
- Tek dil ve tek pencere boyutunda koşar; 8 dil taşma taraması ve dar pencere henüz yok.

## Sıradaki adımlar (öneri, kurucu onayı gerekir)
1. **Dil ve boyut matrisi:** 8 dilde ve 3 pencere genişliğinde aynı duman testi (taşma, kırık düzen).
2. **Uygulama içi yerel çökme günlüğü:** ana süreçte `uncaughtException`/`render-process-gone` ve arayüzde `window.onerror`/`unhandledrejection` kaydı, yalnız cihazda, kullanıcı yolu ve içerik olmadan, kullanıcı "dışa aktar" derse paylaşılır. KVKK: kişisel veri taşımaz, ağa gitmez, saklama süresi sınırlı olmalı; ayrı karar gerekir.
3. **Bulgu önceliklendirme:** audit, npm audit, paket bütçesi ve smoke sonuçlarını tek skorda birleştirip regresyonu temel çizgiye göre işaretlemek.
