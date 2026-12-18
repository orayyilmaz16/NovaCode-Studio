---
action: devcontainer
purpose: Dev Container desteği: yapılandırma üretme ve terminali güvenli kapsayıcıda açma (Docker)
reads: [CLAUDE, PROJECT, STATE, security-kvkk, terminal, remote-ssh, i18n]
writes: [CHANGELOG, DECISIONS, STATE, i18n]
watches: [src/services/devContainer.ts, src/services/useDevContainer.ts, src/i18n/uiTextDevContainer.ts]
enforcedBy: [scripts/tests/devcontainer.test.cjs]
triggers: ["devcontainer", "dev container", "kapsayıcı", "docker", "container"]
type: aksiyon
---
# Aksiyon: Dev Container

## Kapsam (bilinçli dar)
"Kapsayıcıda tam uzaktan geliştirme" (VS Code gibi sunucu ajanı kurup eklentileri kapsayıcıda çalıştırma) ayrı ürün işidir ve yapılmadı. Burada: (1) `.devcontainer/devcontainer.json` üretme, (2) terminali kapsayıcıda açma. Docker kurulu olmalıdır.

## Akış
- Komut paleti ve Uzak menü: **"Dev Container yapılandırması oluştur"** (`init`): kök dosyalardan tür tahmini (node/python/genel), `.devcontainer/devcontainer.json` yazar; VAR OLANIN ÜZERİNE YAZMAZ.
- **"Terminali Dev Container'da aç"** (`open`): dosyayı okur, güvenli alt kümeyi çıkarır, tam `docker run` komutunu kullanıcıya gösterip onay ister, sonra terminale gönderir.
- Olay `nova:devcontainer` (`useDevContainer`, `App.tsx` bağlar).

## Güvenlik (depo içeriği GÜVENİLMEZ girdidir)
1. Yalnız `image` (hazır imaj) ve `forwardPorts` okunur. `postCreateCommand`, `mounts`, `runArgs`, `features`, `dockerFile`, compose **yok sayılır** (kod çalıştırma/ayrıcalık yolları).
2. İmaj adı sıkı desenle doğrulanır (`[a-z0-9._/-]`, isteğe `:etiket` / `@sha256:`); komut kurulurken tekrar doğrulanır (savunma derinliği).
3. Komut: `--rm --security-opt no-new-privileges`, YALNIZ çalışma klasörü `/workspace` olarak bağlanır; `--privileged`, Docker soketi, `--net=host`, `--cap-add` yok. Portlar yalnız `127.0.0.1`'e açılır (en çok 10).
4. Klasör yolunda `" \` $ % !` ve denetim karakteri varsa komut kurulmaz (kabuk enjeksiyonu).
5. Yalnız **güvenilen klasörde** çalışır; çalıştırmadan önce tam komut `confirm` ile gösterilir.

## KVKK
Yerel dosya + yerel Docker. İmaj ilk kullanımda kayıt defterinden (Docker Hub ya da yapılandırmadaki adres) indirilebilir: ağ isteğini Docker yapar, uygulama veri göndermez; kullanıcıya onay metninde belirtilir.

## Test
`scripts/tests/devcontainer.test.cjs`: JSONC, güvenli alt küme (tehlikeli alanlar yok sayılır), 12 kötü imaj, 7 güvensiz yol, bayrak denetimi, üretim, güven/onay sırası, 8 dil.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[terminal]] · [[remote-ssh]] · [[i18n]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[i18n]]
- **Denetleyen testler:** `devcontainer.test.cjs`
- **İzlediği kod:** `src/services/devContainer.ts`, `src/services/useDevContainer.ts`, `src/i18n/uiTextDevContainer.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Açık işler:** [[20261218-083913-docker-dogrulama-stash-91a5|18.12.2026 · docker-dogrulama-stash]]: App.tsx'te dosya oluşturma/silme ve paneller içeride (yüksek bağlaşım, ayrı oturumda).
- **İlgili kararlar (tahmini):** [[DECISIONS#18.12.2026 — Şablonlar, davet, ajan panosu, Dev Container (dar kapsam, güvenlik öncelikli)|18.12.2026 — Şablonlar, davet, ajan panosu, Dev Contain…]] · [[karar-2026-12#04.12.2026 — `motion-press` kapsayıcılarda yasak|04.12.2026 — `motion-press` kapsayıcılarda yasak]] · [[karar-2026-11#27.11.2026 (Docker boru hattı)|27.11.2026 (Docker boru hattı)]] · [[karar-2026-11#27.11.2026 — Senkron sunucusu dağıtım paketi (Docker + Caddy, sslip.io)|27.11.2026 — Senkron sunucusu dağıtım paketi (Docker + …]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Gerçek Docker doğrulaması (18.12.2026, Docker 29.10.2)
Üretici ile kurulan komut (`alpine:3` imajıyla) gerçek kapsayıcıda çalıştırıldı: çalışma klasörü `/workspace` olarak bağlandı ve içine yazılabildi, `NoNewPrivs: 1`, kapsayıcıda `/var/run/docker.sock` YOK, `-p 127.0.0.1:3999:3999` yalnız 127.0.0.1'e bağlandı (`docker port`). Node/Python imajlarıyla uçtan uca terminal oturumu elle denenmedi.
