---
action: devcontainer
purpose: Dev Container desteği: yapılandırma üretme ve terminali güvenli kapsayıcıda açma (Docker)
reads: [CLAUDE, PROJECT, STATE, security-kvkk, terminal, remote-ssh, i18n]
writes: [CHANGELOG, DECISIONS, STATE, i18n]
watches: [electron/ai/agent-container.cjs, src/components/AgentContainerPanel.tsx, src/services/devContainer.ts, src/services/useDevContainer.ts, src/i18n/uiTextDevContainer.ts]
enforcedBy: [scripts/tests/agent-ctr-extras.test.cjs, scripts/tests/agent-container-kill.test.cjs, scripts/tests/agent-nonet.test.cjs, scripts/tests/agent-container.test.cjs, scripts/tests/devcontainer.test.cjs]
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
- **Denetleyen testler:** `agent-ctr-extras.test.cjs`, `agent-container-kill.test.cjs`, `agent-nonet.test.cjs`, `agent-container.test.cjs`, `devcontainer.test.cjs`
- **İzlediği kod:** `electron/ai/agent-container.cjs`, `src/components/AgentContainerPanel.tsx`, `src/services/devContainer.ts`, `src/services/useDevContainer.ts`, `src/i18n/uiTextDevContainer.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[docs/brain/actions/ai-assistant|ai-assistant]] (kod ×1) · [[i18n]] (kod ×1)
- **Açık işler:** [[20261226-184419-is-yuku-7-dilim-79-e258|26.12.2026 · is-yuku-7-dilim-79]]: yol eşlemesi yalnız kök yolu çevirir (başka bağlama yok); gerçek ajanla elle denenmedi. · [[20261226-180110-is-yuku-7-dilim-75-023a|26.12.2026 · is-yuku-7-dilim-75]]: G75 yol eşlemesi yok · [[20261226-165713-is-yuku-7-dilim-71-a14a|26.12.2026 · is-yuku-7-dilim-71]]: tam yalıtım değil; MCP/eklenti araçları kapsam dışı; gerçek yalıtım kapsayıcı --network n… · [[20261226-164825-is-yuku-7-dilim-70-ef63|26.12.2026 · is-yuku-7-dilim-70]]: yol eşlemesi yok; zaman aşımı kapsayıcı içi süreci öldürmez; worktree ajanları kullanmaz.
- **İlgili kararlar (tahmini):** [[DECISIONS#26.12.2026 — Kuyruk durumu (G4), kapsayıcı yol eşlemesi (G75), katı ağ yok (G14)|26.12.2026 — Kuyruk durumu (G4), kapsayıcı yol eşlemesi…]] · [[DECISIONS#26.12.2026 — Açık işler kapsayıcı zaman aşımı kimlikle öldürülür (G75), yarım worktree'ler otomatik süpürülür (G26)|26.12.2026 — Açık işler: kapsayıcı zaman aşımı kimlikle…]] · [[DECISIONS#26.12.2026 — Ajan komutları geliştirme kapsayıcısında (G75) docker exec, onaylı başlatma, ayrıcalıksız (yeni bağımlılık yok)|26.12.2026 — Ajan komutları geliştirme kapsayıcısında (…]] · [[karar-2026-12#21.12.2026 — Dev Container Dockerfile desteği ve isteğe bağlı ajan geçmişi (kurucu onayıyla)|21.12.2026 — Dev Container Dockerfile desteği ve isteğe…]] · [[karar-2026-12#18.12.2026 — Şablonlar, davet, ajan panosu, Dev Container (dar kapsam, güvenlik öncelikli)|18.12.2026 — Şablonlar, davet, ajan panosu, Dev Contain…]]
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

## Ajan komutları kapsayıcıda (G75)
- Ayarlar > Yapay zekâ > "Ajan komutları geliştirme kapsayıcısında" (`AgentContainerPanel`, ana süreç `electron/ai/agent-container.cjs`): Başlat tam `docker run -d --rm --name novacode-agent-<8hex> --security-opt no-new-privileges [--network none] -v <klasör>:/workspace -w /workspace <imaj> sleep infinity` komutunu gösterip onay ister (ana süreç `confirmed === true` + güvenilir klasör şart; yol renderer'dan gelmez, açık klasör). İmaj `devcontainer.json`'daki `image` ya da derlenmiş yerel `novacode-dev-<hex>` (`--pull=never`, önce "imajı derle").
- Ajanın `run_command` çağrıları `docker exec -w /workspace <ad> sh -c <komut>` ile (kabuksuz, argüman dizisi) kapsayıcıda koşar; onay kartı özeti `[kapsayıcı]` der. Dosya araçları ana makinede kalır (bağlı klasör). Kapsayıcı yalnız ana klasör için geçerli: ayrı worktree'deki ajan (G26) ve alt görevler kullanmaz; kapsayıcı kapanmışsa ana makineye düşülür (panel durumu gösterir). Uygulama kapanırken kapsayıcı silinir.
- "Ağı kapat" = `--network none` (G14'ün sağlam kolu: kapsayıcıda gerçek ağ yalıtımı).
- Sınırlar: yol eşlemesi yok (komutlar ana makine mutlak yollarını görmez); zaman aşımında istemci süreci öldürülür, kapsayıcı içindeki süreç durdurulana/kapsayıcı silinene kadar sürebilir; compose yok; Windows/Linux Docker. **Gerçek Docker doğrulaması (26.12.2026):** `alpine:3` ile başlatma, bağlı klasöre yazma, `NoNewPrivs: 1`, Docker soketi yok doğrulandı (`agent-container.test.cjs`, Docker yoksa o kısım atlanır).

## Ağ yok kipi (G14, kısmi; dürüst sınır)
- Ayarlar > Yapay zekâ > "Ağ yok kipi (kısmi)" (`nova.agentNoNet`, varsayılan kapalı; istek alanı `noNet`, yalnız `=== true` kabul, alt görevlere miras). Açıkken ajanın `run_command` ortamına `NO_NET_ENV` (agent-guard.cjs) konur: HTTP(S)/ALL_PROXY → `127.0.0.1:9` (kimsenin dinlemediği port), npm/yarn çevrimdışı, `PIP_NO_INDEX`, `CARGO_NET_OFFLINE`, `GOPROXY=off`, `HF_HUB_OFFLINE`, `GIT_ALLOW_PROTOCOL=file`. Kapsayıcıda `docker exec -e` ile aynıları gider. Modele sistem notu düşer.
- **Ağ komutları** (`classifyCommand` düzeyi `network`: curl/wget/ssh, git push/pull/fetch/clone, npm install vb.) otonom modda bile her seferinde onaya düşer (bu zaten böyleydi); bu kipte onay özeti `[ağ yok kipi: tam yalıtım değildir]` önekini taşır.
- **TAM YALITIM DEĞİLDİR:** değişkenlere uymayan program (doğrudan soket, `--noproxy`, kendi DNS'i) ağa çıkabilir; MCP/eklenti araçları bu kısıttan etkilenmez. Gerçek yalıtım için kapsayıcıyı "ağı kapat" (`--network none`) ile başlat. Arayüz metni bunu açıkça yazar. Test: `scripts/tests/agent-nonet.test.cjs` (gerçek komutta değişkenler görünür).

**Zaman aşımı (26.12.2026):** her kapsayıcı komutu `NOVA_EXEC_ID=<16 hex>` taşır; süre dolunca `docker exec … sh -c` ile `/proc/*/environ`'da bu kimliği taşıyan süreçler `kill -9` edilir (`killArgs`, yalnız 16 hex kabul). Gerçek Docker testi: `agent-container-kill.test.cjs`. Yol eşlemesi hâlâ yok.

**Yol eşlemesi ve katı ağ yok (26.12.2026):** `mapCmd` komuttaki ana makine kök yolunu `/workspace`'e çevirir, `mapOut` çıktıdaki `/workspace/…` yollarını köke göreli yapar (dosya araçları göreli yolu kabul eder). **Katı ağ yok** (`req.noNetStrict`, localStorage `nova.agentNoNetStrict`, panelde onay kutusu): `--network none` kapsayıcı çalışmıyorsa `run_command` hiç çalışmaz (onay bile sorulmaz); ağsız kapsayıcıda özet "tam yalıtım" der. Tam yalıtım yalnız kapsayıcıda mümkündür; ana makine kipi hâlâ kısmidir. Test: `agent-ctr-extras.test.cjs`.
