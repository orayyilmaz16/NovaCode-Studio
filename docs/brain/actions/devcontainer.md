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
- **Komşu aksiyonlar:** [[i18n]] (kod ×1)
- **Son devir notları:** [[20261221-091838-devcontainer-dockerfile-baslangic-bf2e|21.12.2026 · devcontainer-dockerfile-baslangic]] · [[20261221-083048-dockerfile-ve-ajan-gecmisi-4794|21.12.2026 · dockerfile-ve-ajan-gecmisi]] · [[20261218-191840-docker-node-python-0528|18.12.2026 · docker-node-python]]
- **İlgili kararlar (tahmini):** [[DECISIONS#21.12.2026 — Dev Container Dockerfile desteği ve isteğe bağlı ajan geçmişi (kurucu onayıyla)|21.12.2026 — Dev Container Dockerfile desteği ve isteğe…]] · [[DECISIONS#18.12.2026 — Şablonlar, davet, ajan panosu, Dev Container (dar kapsam, güvenlik öncelikli)|18.12.2026 — Şablonlar, davet, ajan panosu, Dev Contain…]] · [[karar-2026-12#04.12.2026 — `motion-press` kapsayıcılarda yasak|04.12.2026 — `motion-press` kapsayıcılarda yasak]] · [[karar-2026-11#27.11.2026 (Docker boru hattı)|27.11.2026 (Docker boru hattı)]] · [[karar-2026-11#27.11.2026 — Senkron sunucusu dağıtım paketi (Docker + Caddy, sslip.io)|27.11.2026 — Senkron sunucusu dağıtım paketi (Docker + …]]
- **Son sürümler (tahmini):** [[v1.31.1]] · [[v1.31.0]] · [[v1.30.2]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Gerçek Docker doğrulaması (18.12.2026, Docker 29.10.2)
Üretici ile kurulan komut (`alpine:3` imajıyla) gerçek kapsayıcıda çalıştırıldı: çalışma klasörü `/workspace` olarak bağlandı ve içine yazılabildi, `NoNewPrivs: 1`, kapsayıcıda `/var/run/docker.sock` YOK, `-p 127.0.0.1:3999:3999` yalnız 127.0.0.1'e bağlandı (`docker port`). Node/Python imajlarıyla uçtan uca terminal oturumu elle denenmedi.

## Dockerfile desteği (21.12.2026, uygulandı; kapsam taslağın şartlarıyla)
`devcontainer.json` içinde `build.dockerfile` (ya da eski `dockerFile`) ve `build.context` (**yalnız `.` ya da `..`**) okunur; `image` varsa `build` yok sayılır. Yollar `.devcontainer/` altına göreli ve sıkı doğrulanır (`isSafeRel`: mutlak, `..`, `//`, boşluk, `-` başlangıcı, kabuk karakteri yok). `build.args`, `target`, `options`, `cacheFrom`, compose, features, mounts, runArgs, postCreateCommand HÂLÂ yok sayılır.
- **Derleme (`build` eylemi, palet: "Dev Container imajını derle"):** güven denetimi → Dockerfile okunur → `lintDockerfile` (çalıştırmadan: FROM imajları `isSafeImage` desenine uymalı, aşama adları geçerli, RUN sayısı, uzaktan ADD) → **AYRI onay** (tam `docker build` komutu + özet + "RUN adımları internetle proje kodunu çalıştırır" uyarısı) → terminale gider. Komut sabit biçimlidir: `-t novacode-dev-<karma> --label novacode.devcontainer=1 -f "…" "bağlam"`; ağ/gizli/ssh/output/build-arg bayrağı yok.
- **Başlangıç (palet: "Dev Container yapılandırması oluştur (Dockerfile ile)", `init-docker`):** `.devcontainer/Dockerfile` (yalnız tür tabanlı `FROM`, RUN yok) ve `build.dockerfile` içeren `devcontainer.json` yazar; var olan yapılandırma ya da Dockerfile'ın üzerine YAZMAZ. Üretilen çift gerçek Docker'da derlenip çalıştırıldı (Node v22.24.0, 21.12.2026).
- **Çalıştırma:** derlenmiş imaj yerel adla (`devImageTag`, yola özgü FNV karması) ve `--pull=never` ile çalışır; böylece aynı adlı bir kayıt defteri imajı çekilmez. Diğer kısıtlar (no-new-privileges, yalnız `/workspace`, 127.0.0.1 portları) aynı.
- **KVKK:** yerel; derleme sırasında temel imaj ve RUN içindeki indirmeler ağdan gelir (Docker/Dockerfile yapar, uygulama veri göndermez); onay metninde belirtilir.
- **Doğrulama:** komut üretimi, yol/FROM reddi ve onay sırası `devcontainer.test.cjs` ile sınanır. **Gerçek Docker doğrulaması (21.12.2026, Docker 29.10.2, Windows yolu):** `FROM alpine:3` + `RUN` içeren deneme projesinde uygulamanın ürettiği `docker build` komutu imajı derledi (`novacode-dev-<karma>`, 13 MB); `docker run --pull=never …` kapsayıcıda `RUN` çıktısını (`/marker`) gördü, `NoNewPrivs: 1`, `/var/run/docker.sock` YOK. İnteraktif `-it` terminal oturumu uygulama içinden elle açılmadı (denemede `-it` çıkarıldı). Deneme imajı ve klasörü silindi.

## Eski tasarım taslağı: Dockerfile/compose desteği (18.12.2026; Dockerfile kısmı yukarıda uygulandı, compose yok)
Bugünkü güvenlik modeli yalnız hazır `image` + `forwardPorts` okur ve kullanıcı tam komutu görüp onaylar. `dockerFile`/`build` eklemek yerel Docker'a **kullanıcı kodu derletmek** demektir (derleme sırasında ağ, `RUN` komutları). Eklenirse zorunlu şartlar: (1) yalnız çalışma klasörü içindeki Dockerfile (yol doğrulama, `..` yok); (2) derleme komutu da tam metniyle onaya sunulur, ayrı onay; (3) `--network=none` derleme varsayılanı değil seçenek (paket kurulumu ağ ister, bu yüzden uyarı metni); (4) `features`, `postCreateCommand`, `mounts`, `runArgs` HÂLÂ yok sayılır; (5) compose desteklenmez (çok kapsayıcı, ağ/volume yüzeyi; hâlâ geçerli). Gerçek Docker doğrulaması Node/Python imajlarıyla henüz yapılmadı (Docker kapalıydı).

## Gerçek Docker doğrulaması: Node ve Python imajları (18.12.2026)
Docker 29.10.2'de, uygulamanın ürettiği komutla (`generateDevContainer` → `readDevContainer` → `buildDockerRun`, Windows yolu `C:\...` ile) uçtan uca denendi: **`node:22-bookworm`** (Node v22.24.0) ve **`python:3.13-bookworm`** (Python 3.13.18). Her ikisinde: çalışma klasörü `/workspace` olarak bağlanır ve okunur; kapsayıcıdan yazılan dosya ana makinede görünür; `NoNewPrivs: 1`; `/var/run/docker.sock` YOK; port yalnız `127.0.0.1:3999` ( `docker port` → `127.0.0.1:3999`, curl 200). Bu doğrulama elle yapıldı (Docker CI'da yok); komut üretimi `devcontainer.test.cjs` ile otomatik sınanır. İnteraktif `-it` terminal oturumu uygulama içinden elle açılmadı.
