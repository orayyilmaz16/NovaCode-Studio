# Yol haritası / Roadmap

> Kamuya açık özet (31.12.2026). Ayrıntılı iç liste depoda tutulur; burada yalnız yön ve durum var. Tarih sözü verilmez. Öneri ve hata için GitHub Issues/Discussions.
> Public summary (31.12.2026). The detailed internal list lives in the repo; this page only shows direction and status. No dates are promised. Suggestions and bugs: GitHub Issues/Discussions.

## Türkçe

**İlkeler:** yerel öncelikli (kodun varsayılan olarak makinende kalır), rızasız telemetri yok (analitik varsayılan kapalı), güvenlik gevşetilmez, açık kaynak (MIT).

**Yapıldı (son dönem)**
- Güvenlik: sıkılaştırılmış CSP, ajan komut sınıflandırması, güven sınırı ve IPC girdi denetimleri, imzasız sürümler için indirme doğrulama rehberi (`gh attestation verify`).
- Kalite: sürekli tip, lint (Biome), güvenlik taraması (CodeQL, gitleaks), test paketi ve kapsam raporu (`npm run coverage`).
- Performans: arayüz çizim bütçesi, anlamsal dizin kurmanın uygulamayı dondurmaması, daha hızlı kasa denetimi.
- Yapı: ana pencere, ana süreç ve sözlük dosyaları küçük modüllere bölünüyor (davranış değişmeden).

**Sırada**
- Ana pencere ve büyük bileşenlerin bölünmesinin devamı.
- Gerçek makinelerde (Windows/macOS/Linux) kurulum, güncelleme ve geri alma denemeleri.
- Ajan penceresi için uçtan uca arayüz denemesi.
- Açılış süresi için ölçüm verisi birikince açılış bütçesi.

**Dağıtım durumu**
- Windows paketleri şimdilik imzasızdır (SmartScreen uyarısı çıkabilir). macOS desteği **deneyseldir** (imzasız, otomatik güncelleme yok). Linux paketleri imzasızdır.

**Bilerek yapılmayanlar**
- Yerleşik bulut yapay zekâ sağlayıcısı, zorunlu telemetri, tüm koda zorunlu biçimlendirici.

## English

**Principles:** local-first (your code stays on your machine by default), no telemetry without consent (analytics off by default), security is never relaxed, open source (MIT).

**Done recently**
- Security: tightened CSP, agent command classification, trust boundary and IPC input checks, a download-verification guide for unsigned builds (`gh attestation verify`).
- Quality: continuous type checking, lint (Biome), security scanning (CodeQL, gitleaks), a test suite and a coverage report (`npm run coverage`).
- Performance: a UI render budget, semantic index building no longer freezes the app, faster vault checks.
- Structure: the main window, main process and dictionary files are being split into smaller modules (no behavior change).

**Next**
- Continue splitting the main window and large components.
- Real-machine install, update and rollback trials on Windows/macOS/Linux.
- An end-to-end UI trial of the Agent window.
- A startup budget once enough startup measurements exist.

**Distribution status**
- Windows packages are unsigned for now (SmartScreen may warn). macOS support is **experimental** (unsigned, no auto-update). Linux packages are unsigned.

**Deliberately not planned**
- A built-in cloud AI provider, mandatory telemetry, a formatter forced on the whole codebase.
