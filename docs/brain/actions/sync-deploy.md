---
action: sync-deploy
purpose: Senkron sunucusunu (Yjs) TLS/wss ile kendi sunucuna kurma paketi: Docker + Caddy, alan adsız sslip.io, token, sağlık izleme
komsu-gerekce: "Eşitleme sunucusu kurulum paketi: sunucu tarafı kod, istemci aksiyonlarıyla ortak dosyası yok."
reads: [BRAIN, security-kvkk, monitoring]
writes: [DECISIONS, AGENT]
watches: [server/sync-server.mjs, scripts/sync-load.mjs, server/deploy/package.json, server/deploy/Dockerfile]
enforcedBy: [scripts/tests/sync.test.cjs, scripts/tests/syncserver.test.cjs, scripts/tests/syncserver-github.test.cjs, scripts/tests/sync-load.test.cjs, scripts/tests/docker-deps-sync.test.cjs]
triggers: ["senkron sunucusu", "sync server", "wss", "tls", "alan adı", "domain", "ortak düzenleme", "işbirliği sunucusu"]
type: aksiyon
status: güncel
---
# Aksiyon: Senkron sunucusu dağıtımı

Kod: `server/sync-server.mjs` (token zorunlu, hız sınırı, bellek içi odalar). Dağıtım paketi: `server/deploy/` (`install.sh`, `docker-compose.yml`, `Dockerfile`, `Caddyfile`, `.env.example`, `README.md` kullanıcı kılavuzu).

## Şema
```
İstemci (NovaCode)  --wss://<host>-->  Caddy :443 (otomatik Let's Encrypt)  -->  sync :1234 (yalnız iç ağ)
                                        host = alan adı  ya da  <ip-tireli>.sslip.io
GitHub Actions health-monitor  --https://<host>/-->  "NovaCode sync server"  (NOVA_SYNC_HEALTH_URL secret)
```

## Kararlar
- **Alan adsız TLS:** `<ip>.sslip.io` gerçek sertifika alır; uygulama `wss://` zorunlu kıldığı için kendi imzalı sertifika kullanılmaz. Bedel: IP, sertifika şeffaflık kayıtlarında görünür → kalıcı kullanımda alan adı önerilir. Kendi alan adı: `SYNC_HOST=... ./install.sh`.
- **Token:** `openssl rand -hex 32`, yalnız sunucuda `.env` (600). Depoda/sohbette/belgede yer almaz (`server/deploy/.env` gitignore'da). Sızıntıda değiştirilir.
- **Sertleştirme:** sunucu portu yayınlanmaz, konteynerler root dışı + salt-okunur + `cap_drop: ALL`, `NOVA_SYNC_TRUST_PROXY=1` (gerçek IP ile hız sınırı).
- **Veri:** yalnız bellek, diske yazılmaz. KVKK: veri sorumlusu sunucu sahibi; saklama = oturum; yurt dışı aktarım sunucu konumuna bağlı ([[security-kvkk]]).

## Portlar, metrik ve hata izleme (27.11.2026)
- **Portlar:** 443 (wss/https) ve 80 (Let's Encrypt) dışarıdan açık, 1234 kapalı. Bulut güvenlik grubu betikle açılamaz (kullanıcı yapar); `install.sh` ufw'yi yalnız zaten aktifse ayarlar (SSH kilitlenmesin). Tablo: `server/deploy/README.md`.
- **Metrik:** `sync-server.mjs` `GET /metrics` (Prometheus metni, `Authorization: Bearer <token>`, token'sız 401, `no-store`). Yalnız sayaç/ölçü: bağlantı, oda, mesaj, bayt, hata, ret nedenleri (auth/origin/blocked/limit/badRequest), engelli IP sayısı, çalışma süresi, bellek. IP/oda adı/token/içerik yok (testle doğrulanır: `scripts/tests/syncserver.test.cjs`).
- **Hata izleme:** `server/deploy/status.sh` (konteyner, port, TLS süresi, metrik özeti, 24 sa günlük hataları, eşik uyarıları; sorunda çıkış 1). Dışarıdan: `health-monitor.yml` + `NOVA_SYNC_HEALTH_URL` ([[monitoring]]). `/metrics`'in GitHub izleyicisine bağlanması için ayrı bir token secret'ı gerekir; **27.11.2026'da bağlandı:** `health-monitor.yml`, `NOVA_SYNC_HEALTH_URL` ve `NOVA_SYNC_METRICS_TOKEN` secret'ları ikisi de tanımlıysa `/metrics`'i okur (uyarılar: yeniden başlama, yeni hata, başarısız kimlik+engelli ≥ 50, kapasite %80, bellek > 400 MB). `NOVA_SYNC_METRICS_TOKEN`, sunucudaki `NOVA_SYNC_TOKEN` ile **aynı değerdir** (sunucu tek token tanır); secret yalnız Actions'ta tutulur, çıktıya yazılmaz (testle doğrulandı). Tanımsızsa yalnız sağlık adresi ölçülür.

## Doğrulama (27.11.2026)
Docker (Compose, 29.9) ile uçtan uca denendi (`SYNC_HOST=localhost`, Caddy yerel CA): `sync` konteyneri `healthy`; `https://localhost/` → `NovaCode sync server`; **wss** doğru token bağlandı, yanlış token 401; sunucu portu 1234 host'a açık değil; konteyner günlüklerinde token yok. Test ortamı (konteyner, volume, imaj, `.env`) silindi. `/metrics` ve `status.sh` aynı düzende Docker'da denendi (metrikler okundu, ret sayaçları arttı). **Sınanmayan:** gerçek genel IP + sslip.io ile Let's Encrypt sertifikası (80/443'ün internete açık olmasını ister); ilk gerçek kurulumda `README.md` "Kontrol" adımıyla doğrulanır.

## Bağlantılar
Sağlık izleme: [[monitoring]]. Güvenlik denetimi: [[actions/audit|audit]].

## Docker imajları ve CI (27.11.2026)
- Tam akış ve sır listesi: [[DOCKER]] (otomatik üretilir, elle yazılmaz). Hat: `.github/workflows/docker.yml` → derle → duman testi (ayağa kalk + sağlık) → GHCR yayını (main) → SSH dağıtımı (sırlar varsa) → belge PR'ı (eskiyse).
- `.dockerignore` allowlist'tir: derleme bağlamına yalnız `server/sync-server.mjs` ve `server/analytics-server.mjs` girer. Yeni dosya gerekirse buraya `!` satırı ekle.
- Compose dosyalarında `image: ghcr.io/...` ve `build:` birlikte: sunucu `pull` ile çeker, `install.sh --build` ile yerelde de derlenir.
- `scripts/docker-docs.mjs` DOCKER.md'yi üretir; `npm run brain` ve Stop hook yeniler, main'de eskirse `auto/docker-docs` PR'ı açılır.

- **GitHub girişi (10.12.2026):** `NOVA_SYNC_GITHUB_AUTH=1` istemcinin GitHub oturumunu (`Sec-WebSocket-Protocol: nova-ghauth.<base64url token>`) zorunlu kılar; sunucu yalnız `api.github.com/user` ile doğrular (SHA-256 özeti 5 dk önbellek). `NOVA_SYNC_GITHUB_USERS=ad1,ad2` izin listesi. `NOVA_SYNC_TOKEN` da varsa ikisi gerekir; `/metrics` yine `NOVA_SYNC_TOKEN` ister. Ayrıntı: DECISIONS 10.12.2026.

- 10.12.2026: `server/deploy` GitHub girişini varsayılan açar (`NOVA_SYNC_GITHUB_AUTH` compose/.env.example/install.sh, isteğe bağlı `NOVA_SYNC_GITHUB_USERS`); sunucudan api.github.com:443 çıkışı gerekir.

- 10.12.2026: İmleç etiketleri `collabCursorCss` (collabRoom.ts); ad regex ile doğrulanıp CSS content olur, renk gelen değerden değil sabit paletten. Ayar `collabShowName`.

- 10.12.2026: Oturum akışı: `GET/POST /auth` (`sync-server.mjs`), ana süreç `github:collabProof` (token yalnız GitHub modundaki sunucuya, bir kez), imzalı 12 sa oturum (`NOVA_SYNC_SESSION_SECRET`), awareness ad doğrulaması (`sanitizeAwareness`). Test: `syncserver-github.test.cjs`.

- **Davet (OR1, 02.01.2027):** `NOVA_SYNC_INVITE_SECRET` (openssl rand -hex 32) tanımlıysa `POST /invite` ve `nova-inv` davetleri açılır; `NOVA_SYNC_REQUIRE_INVITE=1` paylaşılan belirteci WebSocket için kapatır. `server/invite.mjs` Dockerfile ile birlikte kopyalanır. Ayrıntı: `collab-invite.md`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[security-kvkk]] · [[monitoring]]
- **Yazar:** [[DECISIONS]] · [[AGENT]]
- **İlgili notlar:** [[server/deploy/README|server/deploy/README]]
- **Denetleyen testler:** `sync.test.cjs`, `syncserver.test.cjs`, `syncserver-github.test.cjs`, `sync-load.test.cjs`, `docker-deps-sync.test.cjs`
- **İzlediği kod:** `server/sync-server.mjs`, `scripts/sync-load.mjs`, `server/deploy/package.json`, `server/deploy/Dockerfile` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Açık işler:** [[20270102-102238-sunucu-kurulumu-ertelendi-057c|02.01.2027 · sunucu-kurulumu-ertelendi]]: ortak çalışma sunucusunun kurulumu kurucu tarafından ertelendi (ayarlarda sunucu adresi b…
- **Son devir notları:** [[20270101-162748-or8-metrics-75f9|01.01.2027 · or8-metrics]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#10.12.2026 (Ortak düzenleme oturum akışı, ad doğrulama; token ödünleşimi daraldı)|10.12.2026 (Ortak düzenleme: oturum akışı, ad doğrulama…]] · [[karar-2026-12#10.12.2026 (Ortak düzenleme GitHub girişi ister)|10.12.2026 (Ortak düzenleme GitHub girişi ister)]] · [[karar-2026-11#27.11.2026 — genel Senkron sunucusu dağıtım paketi (Docker + Caddy, sslip.io)|27.11.2026 — [genel  Senkron sunucusu dağıtım paketi (D…]] · [[karar-2026-11#27.11.2026 — kvkk Senkron sunucusu metrik ve hata izleme (`/metrics`, `status.sh`)|27.11.2026 — [kvkk  Senkron sunucusu metrik ve hata izl…]]
- **Son sürümler (tahmini):** [[v1.44.77]] · [[v1.44.74]] · [[v1.44.73]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

**Bkz:** [[collab-invite]] (oda + sunucu daveti, belirteçsiz).

## Yük testi (D1, 29.12.2026)
`npm run perf:sync` (`scripts/sync-load.mjs`): yerel, rastgele portta sunucu + 150 istemci/30 oda; bağlantı süresi, oda içi yayılım gecikmesi (A yazar → B alır), sunucu RSS ve hata sayacı. Bugünkü ölçüm: bağlantı p95 ≈ 255 ms, yayılım p95 ≈ 19 ms, RSS ≈ 74 MB. Tavanlar (CI yavaş olabilir): bağlantı p95 1500 ms, yayılım p95 750 ms, RSS 400 MB; aşılırsa `bellek` CI işi kırılır. Üretim sunucusuna bağlanmaz; sahte oda verisi, kişisel veri yok.

## Tedarik zinciri sabitleme (30.12.2026, Scorecard PinnedDependencies)
Docker temel imajı `node:24-alpine@sha256:…` digest ile sabit (iki Dockerfile); senkron imajı `server/deploy/package.json` + `package-lock.json` ile `npm ci` kurar (sürümler kök `package.json` ile aynı, `docker-deps-sync.test.cjs` denetler); `install.sh` artık `curl | sh` ile Docker kurmaz, kurulu değilse resmi paketle kurmanı söyler. Digest güncellemesi Dependabot (docker) ile ya da elle: `docker buildx imagetools inspect node:24-alpine`.
