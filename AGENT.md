# AGENT.md — NovaCode Studio ajan sözleşmesi

Bu dosya, repoda çalışan her ajanın (Claude Code, alt ajanlar, CI botları) izleyeceği iş akışıdır. Kısa tut, uygula.

## Son sürüm (otomatik)
<!-- release:start -->
**Son sürüm v1.19.13** (patch, 07.12.2026) · notlar `release-notes/v1.19.13.md` · geçmiş `docs/brain/VERSIONS.md` · otomatik güncellenir
- İyileştirmeler: Biçimlendirme daha hafif yüklenir
- İyileştirmeler: Başlık sadeleşti
<!-- release:end -->

## 1. Çalışma döngüsü (hızlı)
1. **Anla** — İstek tek cümleye indirilebiliyorsa direkt işe başla. Belirsizse tek soru sor.
2. **Bul** — `Grep`/`Glob` → ilgili dosya → gerekli satır aralığı. Tüm repoyu okuma.
3. **Değiştir** — En küçük diff. Bağımlı dosyaları (tip, import, çeviri) aynı turda güncelle.
4. **Doğrula** — `npx tsc --noEmit` ve `npm run build`. Hata varsa kök nedeni düzelt, bastırma.
5. **Raporla** — 3-5 satır: ne değişti, nasıl doğrulandı, açık risk.

## 2. Alt ajan kullanımı
- Tek dosyalık/kısa iş → ajan açma, kendin yap.
- Geniş arama (çok dosya) → `Explore`, "medium".
- Bağımsız paralel işler → tek mesajda birden çok ajan.
- Alt ajana: hedef + ilgili dosya yolları + dışlananlar ver. Sonuç özetini al, dosya dökümü isteme.

## 3. Commit ve sürüm otomasyonu

### Sürüm kuralı (SemVer, kaynak: `package.json`) — otomatik
Düzey, `CHANGELOG.md` → `## Unreleased` maddelerinin **türünden** gelir (commit mesajından değil: otomatik commit'ler hep `chore(auto)`):

| Madde etiketi | Anlamı | Artış | Örnek |
|---|---|---|---|
| `[breaking]` | Kırıcı değişiklik (veri/ayar uyumsuzluğu, kaldırılan özellik) | **MINOR** (otomatik major yok) | 1.4.2 → 1.5.0 |
| `[feat]` | Yeni özellik | PATCH; ≥ 2 `[feat]` ya da ≥ 6 madde = **MINOR** | 1.4.2 → 1.4.3 / 1.5.0 |
| `[fix]` `[perf]` `[improve]` `[security]` | Düzeltme, hız, iyileştirme, güvenlik (etiketsiz = `[improve]`) | **PATCH** | 1.4.2 → 1.4.3 |
| `[docs]` | Yalnız belge | sürüm çıkmaz | — |

Commit'te `feat!:` / `BREAKING CHANGE:` MINOR, tek `feat:` PATCH sinyali ekler; en yüksek düzey kazanır. Maddesi olmayan tur sürüm çıkarmaz. Elle sürüm yükseltme gerekmez; zorlamak için `node scripts/release.mjs prepare --level minor|major` (yalnız yükseltir). Tam kural ve gerekçe: `docs/brain/actions/versioning.md`.

### Sürüm notları (TR + EN) — madde yazma biçimi
- Kullanıcıya görünen her değişiklikte `## Unreleased` altına iki dilde, **aynı sırayla ve aynı etiketle** madde yaz:
  ```
  ## Unreleased
  ### tr
  - [feat] **Kayıtta biçimlendirme:** Ayarlardan açılır; Ctrl+S ile dosya biçimlenir.
  ### en
  - [feat] **Format on save:** Turn it on in Settings; Ctrl+S formats the file.
  ```
- `scripts/release.mjs prepare` (Stop hook, belge tamamsa) bu maddeleri sürüme bağlar: `package.json`+lock sürümü, `CHANGELOG.md` yeni sürüm bölümü (kategorili: Yeni özellikler / Düzeltmeler / İyileştirmeler / Güvenlik), `release-notes/vX.Y.Z.md`, `docs/brain/VERSIONS.md` satırı ve `CLAUDE.md`/`AGENT.md` sürüm blokları. Etiketler notlara yazılmaz.
- Henüz etiketlenmemiş hazır sürüm varken (PR birleşmedi) yeni maddeler Unreleased'te bekler; PR birleşip etiket atılınca sonraki sürüme girer.

### Sürüm derlemesi ve release (otomatik)
1. **Yerelde (Stop hook):** `scripts/doc-sync.mjs stop` belgeyi denetler → `scripts/release.mjs prepare` sürümü hazırlar → `scripts/auto-commit.mjs` hepsini `auto/*` dalına commit'ler, PR açar.
2. **PR:** CI `quality` (hijyen, `tsc --noEmit`, sürüm denetimi, `npm audit`, build, bundle bütçesi). Yeşilse auto-merge birleştirir.
3. **main'e push (CI `version`):** `scripts/release.mjs tag` → `vX.Y.Z` etiketi yoksa ve `release-notes/vX.Y.Z.md` varsa **açıklamalı etiket** (`git tag -a -F release-notes/vX.Y.Z.md`) atılır. **CI main'e commit atmaz** (main korumalı: PR zorunlu; eski akışta bot push'u reddediliyor, etiketler main geçmişi dışında kalıyordu).
4. `release-desktop` (Windows runner): `npm run electron:build` → `release/*.exe` → GitHub Release `vX.Y.Z`, gövde = `release-notes/vX.Y.Z.md`.
5. Yeşil değilse "yayında" deme; hatayı raporla. Kontrol: `gh run list` / GitHub Actions ve Releases sayfası.

### Akış (elle commit gerekirse)
1. `git status --short` + `git diff --stat` ile değişikliği gör.
2. Türü belirle, `CHANGELOG.md` Unreleased maddelerini yaz.
3. **Taslağı göster:** commit mesajı, beklenen yeni sürüm, etkilenen dosyalar.
   - Not: Her Claude turu sonunda `scripts/doc-sync.mjs stop` → `scripts/release.mjs prepare` → `scripts/auto-commit.mjs` çalışır (commit + PR). Sürümü CHANGELOG maddelerinin etiketi belirler.
4. Elle commit gerekiyorsa `git add <belirli dosyalar>` (asla körlemesine `git add -A`; `.env`, `release/`, `dist/` hariç) ve `git commit -m "<tür>: <kısa özet>"`.
5. Push sonrası CI'yı izle. Yeşil değilse "yayında" deme.

### Akış
1. `git status --short` + `git diff --stat` ile değişikliği gör.
2. Türü belirle, sürüm artışını hesapla.
3. **Taslağı göster:** commit mesajı, yeni sürüm, etkilenen dosyalar.
   - Not: Her Claude turu sonunda otomatik commit + PR + sürüm hazırlığı çalışır (`chore(auto)`). Bu akış yalnız elle, anlamlı mesajlı commit içindir.
4. **Kullanıcı onayı gelince:**
   - Sürümü elle değil `node scripts/release.mjs plan` ile gör; gerekirse `prepare --level minor|major`.
   - `git add <belirli dosyalar>` (asla `git add -A` körlemesine; `.env`, `release/`, `dist/` hariç)
   - `git commit -m "<tür>: <kısa özet>"`
   - `git push origin <aktif-dal>`
5. Push sonrası CI'yı izle: `gh run watch`. Yeşil değilse "yayında" deme, hatayı raporla.

### Yasaklar (onay olmadan)
`git push --force`, `git reset --hard`, dal silme, `main`'e doğrudan geri dönülmez değişiklik.
Etiket ve GitHub Release artık CI tarafından otomatik atılır (bkz. yukarıdaki bölüm). Elle etiket/release gerekirse onay al.
Geri dönüş planı: `git revert <sha>`; yanlış bir sürüm yayınlandıysa yeni bir patch ile düzelt, eski release'i silme.

## 4. CI/CD notları
- Pipeline: `.github/workflows/ci-cd.yml` (quality → version → release-desktop).
- Açık konular (öner, onayla, sonra uygula):
  - `npm audit ... || true` hataları yutuyor (şu an `--audit-level=high` ile sertleştirildi; kontrol et).
  - Tag çakışması: sürüm etiketi zaten varsa yeni etiket atılmaz; aynı sürüm için release gövdesi yeniden yazılır.

## 5. Bağlam yönetimi
- Kalıcı bilgi: `CLAUDE.md` (kurallar), bu dosya (akış + durum). Sohbet geçicidir.
- Görev bitince "Durum" bölümünü güncelle (en fazla 10 satır, eskileri sil).
- Bağlam ~%60'a gelirse `/compact`; konu değişirse `/clear`.
- `.claudeignore` kapsamındaki dizinleri (`node_modules`, `dist`, `release`, `.venv`) hiç okuma.

## 6. Token tasarrufu
- Uzun çıktıyı kırp (`tail`, `head`, `--silent`).
- Aynı dosyayı tekrar okuma; düzenlemeden sonra doğrulama için yeniden okumak gerekmez.
- Düşünmeyi karmaşıklığa göre ayarla: tek satırlık düzeltme, yeniden adlandırma, metin değişikliği → plan yok. Mimari/güvenlik değişikliği → kısa plan.
- Seçenek listesi yerine tek öneri sun.

## 7. Güvenlik ve KVKK kapısı
Aşağıdakilere dokunan her değişiklikte raporda ayrıca belirt:
- IPC kanalları, dosya sistemi erişimi, `electron-main.cjs` sandbox ayarları
- Ortak düzenleme (`server/sync-server.mjs`) yalnız kullanıcının ayarladığı `wss://` adresine dosya içeriği gönderir; varsayılan sunucu yoktur. Sunucu token olmadan açılmaz.
- AIAssistant'a gönderilen kod/içerik
- Yeni 3. parti paket veya servis, analitik, çerez
Belirt: veri, amaç, hukuki sebep, saklama süresi, yurt dışı aktarım. Gizli bilgi commit'e girmez.

## 8. Döngü ve token koruması
- Aynı komut aynı hatayla iki kez başarısızsa dur; kök nedeni bul ya da kullanıcıya raporla. Üçüncü deneme yok.
- Bekleme ve yoklama yok: uzun işler `run_in_background` ile; bitince bildirim gelir. `sleep` döngüsü yazma.
- Bir görevde en fazla 3 doğrulama turu (tsc/build/CI). Aşılırsa dur ve raporla.
- Dosya tek turda en fazla bir kez tam okunur; sonrasında yalnız satır aralığı.
- Alt ajan yalnız geniş aramada; tek dosyalık işte kullanma.
- Hook çıktısı tekrar tetiklenmez: `chore(auto)` commit'i sonrası yeni commit üretme.
- Yanıt: önce sonuç, en fazla 5 satır; tekrar özet ve dosya dökümü yok.

## 8b. Belge otomasyonu
- Kod değişen her tur, bitmeden beyne işlenir (aksiyon dosyası, karar, CHANGELOG tr+en). Hook'lar: `UserPromptSubmit` → hatırlatır; `Stop` → `scripts/doc-sync.mjs stop` denetler (tek sefer engeller), [[LOG]]'a yazar, sonra `auto-commit.mjs`'i çalıştırır.
- **Wiki ve devir notu (otomatik):** kullanıcıya görünen özellik/kısayol/gizlilik değişikliğinde `docs/wiki/` ilgili sayfasını TR + EN güncelle; main'e girince `.github/workflows/wiki-sync.yml` GitHub Wiki'yi kendisi yayınlar (elle push yok). Kod değişen her turda bu dosyanın **Durum** bölümüne tarihli devir notu yaz. `doc-sync.mjs stop` ikisini de denetler (tek sefer engel). Ayrıntı: [[wiki]].
- Engellenirsen eksik belgeyi yaz ve `npm run brain` çalıştır; ikinci bitirişte engellenmezsin (döngü yok). `NOVA_DOCSYNC=off` yalnız geçici kapatma içindir. Ayrıntı: `docs/brain/actions/doc-sync.md`.
- **Üst belgeler (`README.md`, `SECURITY.md`, `LICENSE`):** her turda etkileniyor mu diye bak. README/SECURITY otonom güncellenir; `<!-- latest|actions|supported|supported-en -->` blokları `scripts/top-docs.mjs` ile (`npm run docs:sync`) üretilir, elle yazılmaz. `LICENSE` kurucu onayı olmadan değişmez. Tutarlılık (sürüm blokları, bağlantılar, `npm run` komutları, 8 dil listesi, depo adresi, lisans) `npm run docs:check` ve `npm run brain:check` ile denetlenir; CI `brain:check`'i çalıştırır, bozulursa kırmızı olur.

## 9. Md dosyaları arası haberleşme (tek kaynak ilkesi)
| Dosya | Ne tutar | Kim okur |
|---|---|---|
| `CLAUDE.md` | Kalıcı kurallar (kısa, değişmez) | Her oturum |
| `AGENT.md` | İş akışı, sürüm/CI, döngü kuralları, repo ayarları, **Durum** (handoff) | Her oturum, görev başında |
| `README.md` | Ürün tanıtımı, kurulum, gizlilik, sınırlar; sürüm ve aksiyon listesi **otomatik** bloklar (`top-docs.mjs`) | Kullanıcı, katkıcı |
| `SECURITY.md` | Güvenlik açığı bildirim süreci ve kapsam (insanlara dönük); sürüm bloğu otomatik | Bildiren kişi, ekip |
| `LICENSE` | Lisans metni; **yalnız kurucu onayıyla** değişir | Herkes |
| `CHANGELOG.md` | Sürüm notları TR/EN; `## Unreleased` bekleyen maddeler | CI, kullanıcı |
| `release-notes/vX.Y.Z.md` | CI'ın ürettiği release gövdesi (elle düzenlenmez) | GitHub Release |
| `docs/brain/BRAIN.md` | **Proje beyni** haritası: okuma sırası, aksiyon tablosu, haberleşme kuralları | Her oturum |
| `docs/brain/actions/*.md` | Aksiyon başına oyun kitabı (`reads`/`writes` ile haberleşir): release, git-github, ui-design, motion, i18n, security-kvkk, terminal, ci-cd, testing, brain-maintenance | İlgili işte |
| `docs/brain/PROJECT.md`, `DECISIONS.md` | Mimari ve tarihli karar günlüğü | İhtiyaç olunca |
| `docs/brain/LOG.md` | Tur başına **otomatik** değişiklik günlüğü (`scripts/doc-sync.mjs`; istem metni yok) | Gerekince |
| `docs/brain/VERSIONS.md` | Tüm sürümlerin **otomatik** geçmişi (tür: major/minor/patch, özet, notlar) | Gerekince |
| `docs/brain/STATE.md` | Koddan **otomatik** üretilen durum (`npm run brain`; hook her turda günceller) | Görev başında |
| Hafıza (`memory/`) | Kullanıcı tercihleri ve bağlam; repo kuralını kopyalamaz, işaret eder | Claude |

Kurallar:
- Bilgi tek yerde durur. Diğer dosya kopyalamaz, `[[bağlantı]]` veya dosya yolu verir.
- Bir kural değişirse önce `CLAUDE.md`/`AGENT.md`, sonra ilgili hafıza kaydı güncellenir. Eski kayıt silinir.
- Oturum devri: görev bitince `AGENT.md` → **Durum** bölümüne tarihli, en fazla 10 satır yaz. Yeni oturum önce `CLAUDE.md` ve **Durum**'u okur; başka md dosyasını yalnız ihtiyaç olunca açar.

## 10. Repo güvenlik ve birleşme ayarları (GitHub)
- Private vulnerability reporting: açık. Bildirim yolu `SECURITY.md`.
- Dependabot alerts ve security updates: açık. Yapılandırma `.github/dependabot.yml`.
- Secret scanning + push protection: açık.
- CODEOWNERS: `.github/CODEOWNERS` (güvenlik, CI, `scripts/`, `server/`).
- Issue şablonları: hata ve özellik; boş issue kapalı; güvenlik bağlantısı var.
- PR şablonu: `.github/pull_request_template.md` (doğrulama ve veri kontrol listesi).
- Auto-merge: açık; otomatik commit'ler `auto/<zaman>` dalı → PR → CI yeşilse birleşir.
- `main` ruleset (PR zorunlu, `quality` check zorunlu, force push/silme yasak): PR #5 birleştikten sonra açılır.

## Durum
- 07.12.2026 (39): Agent Window dosya ağacı `lazy` klasörleri (gizli, node_modules, @scope) açılınca `readDirectory(shallow)` ile yükler (`FileRow`). Yan şeritler `aw-rail` + `aw-rail-in` ile genişlik/soluklaşma/kayma, dar pencerede çekmece; scrim her zaman bağlı (`data-show`). tsc/test/build temiz; hareket Browser panelinde (kare üretilmediği için) gözle DENENMEDİ, yalnız uç durumlar ölçüldü.
- 07.12.2026 (38): Agent Window: üst çubuk grid + yalnız boş dolgu sürüklenir, dosya ağacında `FileTypeIcon` ve uzantı korumalı ad (`SplitName`), dar pencerede çekmece davranışı, `[\\/]` ile Windows klasör adı. Eklentilere 3 canlı bağlantı (`readLive`/`livePluginContext`: git, MCP, klasör haritası) eklendi; veri her mesajda okunur, `<live-data>` bloğu olarak yalnız yerel modele gider. tsc/test temiz; 360/700/1300 px tarayıcıda gözle, Electron'da dosya ağacı gözle denenmedi.
- 07.12.2026 (37): Ad her yerde sabit "Agent Window" (App ipucu/palet, pencere ve sekme başlığı); anahtar adı sızıntısı tembel sözlükten gelmişti, giderildi. Güncel kodla pencere Electron'da açılıyor (CDP ile denendi); ana süreç/preload sıcak yenilenmez, açık oturum yeniden başlatılmalı. tsc, build, testler temiz.
- 07.12.2026 (36): Ajanlar ayrı BrowserWindow (`createAgentWindow`, `?window=agent`, `AgentApp.tsx`, `setAppDetails` ile ayrı AppUserModelID + `public/agent-icon.*`), IPC koruması ana+ajan penceresini tanır (`getWindows`), yapay zekâ/MCP olayları `aiWindow()` ile ajan penceresine gider, ajan->ana istekleri beyaz listeli (`agent:to-main`). Üst çubukta ortalı Sohbet/Ajan anahtarı, sohbet görünümü (`.ai-llm`), Eklentiler (`agentPlugins.ts`, `AgentPlugins.tsx`, 880 karakter bütçe). tsc, vite build, ilgili testler temiz; tarayıcıda gözle denendi, paketli Electron'da görev çubuğu öğesi ve simge DENENMEDİ. Bilinen: ajan penceresi ayarları açılışta okur (ana pencerede değişen model canlı yansımaz).
- 07.12.2026 (35): Ajan penceresi VS Code Agents düzenine çevrildi (3 sütun: sol gezinme/sohbetler/başlarken, orta karşılama+AIAssistant, sağ Değişiklikler/Dosyalar). Köprü olayları: `nova:ai-new`, `nova:ai-open`, `nova:ai-sessions` (saveSessions yayar). 8 dil metin eklendi. tsc + vite build temiz; gözle/Electron'da denenmedi.
- 07.12.2026 (34): YZ + Ajan düğmeleri arama hapından ayrıldı (`.hdr-ai-btn`, hover'da etiket açılır, `agentWinOpenIn` 8 dil). tsc/ilgili testler temiz; gözle denenmedi.
- 07.12.2026 (33): Ajan penceresi eklendi (`AgentWindow.tsx`, `uiTextAgentWin.ts`, `.aw-*` CSS, App `toggleAgent`), `agent-window.test.cjs`. Güvenlik taraması: ai/mcp/ipc/secrets/trust/netguard testleri yeşil, npm audit 0; `resolveInRoot` `..a.txt` yanlış engelini düzeltti (kaçışlar hâlâ kapalı). tsc + vite build temiz. Gözle/paketli Electron'da denenmedi; uzak sağlayıcı eklenmedi (karar).
- 07.12.2026 (32): `app-no-drag` yetmedi (sürükleme bölgesi OS düzeyinde, animasyonlu üst katmanı yok sayabiliyor). Palet/LayoutMenu açıkken `<html data-overlay-open>`; `style.css` o durumda `.app-drag`ı no-drag yapar. tsc temiz; Electron'da gözle denenmedi.
- 07.12.2026 (31): Palet X düğmesi başlık sürükleme alanına yutuluyordu; `CommandPalette.tsx` perde + panele `app-no-drag` eklendi. tsc çalıştırılmadı, gözle denenmedi.
- 07.12.2026 (30): Ctrl+P paleti ve Düzeni özelleştir dar ekran uyumu (`style.css` ≤768/≤480 px), palete X düğmesi. tsc temiz; tarayıcıda ve paketli Electron'da gözle denenmedi.
- 07.12.2026 (29): Ayarlar duyarlılık: içerik `@container`, palette satırı `@2xl`te yan yana, sabit genişlikli denetimlere `max-w-full`, kapat düğmesi `ms-auto`. Tarayıcıda 320/520/760/1100 px × 13 kategori taşma taraması 0. Paketli Electron'da denenmedi.
- 07.12.2026 (28): Sağ panel yerleşimi: sabit 1100 px yerine `dockedNeed` (aktivite+kenar+panel+300 px editör) hesabıyla yanına dizilir/üstüne biner; biner modda arka perde, `border-s` kaldırıldı. 983/600/420 px tarayıcıda denendi (gizli panelde animasyonlar duraklar, geçiş elle izlenmedi). Paketli Electron'da denenmedi.
- 07.12.2026 (27): Başlık ölçüleri (düğme 24×20, grup, ayırıcı, pencere düğmesi, menü düğmesi) pencereli görünümle aynı ve tüm modlarda geçerli (`:root`, `data-win` ayrımı kalktı). Paketli Electron'da gözle doğrulanmadı.
- 07.12.2026 (26): Başlık düğmeleri tam ekran/tarayıcıda küçüldü: `.hdr-btn` 26×22 (svg 14), pencere düğmeleri 40×22, sağ kutu `py-1`; üst/alt/yan boşluk eşit. Paketli Electron'da gözle doğrulanmadı.
- 07.12.2026 (25): Başlık pencere düğmeleri (`WindowControls.tsx`) çerçeveye yapışık tam boy yerine 44×26 yuvarlak ve içeride (pencereli 34×22); `.hdr-group` yarıçapı `--frame-r - 2px`. Paketli Electron'da gözle doğrulanmadı (tarayıcıda düğmeler yok). tsc/test temiz.
- 07.12.2026 (24): Başlık sağ kutusu: iç gri düğme grubu ile dış çerçeve arası boşluk (`py-[3px] ps-1.5 pe-1.5 gap-2`); `markWindowed` tam ekranda pencereli saymaz + `fullscreenchange` dinler; sıkı yoğunlukta başlık düğmeleri küçülür. Düğme boyutları değişmedi. tsc/test temiz.
- 07.12.2026 (25): Başlık sağ kapsülünde (klasör aç grubu) sol iç boşluk eksikti; `src/App.tsx` iç sarmalayıcıya `ps-1` eklendi. Ayrıca `LayoutMenu.tsx` + `style.css` (`lm-*` sınıfları): perde/kart yaylanma girişi, kapanış animasyonu (150 ms gecikmeli kapanır), kademeli satır girişi, seçili satır şeridi, tik pop'u, reduced-motion kapatır. Pasif satırlar koyu (zinc-600, vurgusuz); başlık hapındaki YZ düğmesi artık koşullu render değil, `.ai-pill-btn[data-hidden]` ile genişlik/opaklık geçişiyle gizlenir (`layout-menu.test.cjs` güncellendi). Başlık hapı (`.cmd-pill`, `.cmd-search`, `.cmd-kbd`, `.ai-pill-btn` hover/active/focus stilleri `style.css`'te; "Ctrl P" ipucu çevrilmeyen kısayol etiketi). Arama hapı h-7 (28 px, ortalı); komut paleti `.cp-panel` (genişlik/yükseklik açılımı, indigo kenarlık, `top: frame+4px`); sağ paneller `.animate-side-panel` (kayma + clip-path, yerleşim anında oturur). Başlık sağ kapsülü `.hdr-right`: `overflow-hidden max-w-full` (tam ekran/tarayıcı taşması; WindowControls kapat düğmesinin elle köşe yuvarlaması kaldırıldı). Düzeni özelleştir artık modal değil: blur/karartma yok, arka plan tıklanabilir (`pointer-events`), Esc/X ile kapanır. Boş ekran `EmptyView` (EditorArea.tsx): ResizeObserver ile ≥48 px genişlik sıçramasında içerik WAAPI ile yeni ortaya süzülür (FLIP), `.empty-stage` kademeli giriş. tsc ve layout-menu testi temiz; görsel olarak çalışan uygulamada doğrulanmadı.
- 07.12.2026 (24): Issue #376 (Prettier worker bütçesi): `vite.config.mts` `worker.format: "es"` ile worker 1,3 MB → 2 KB, eklentiler dil başına gecikmeli parça. Başlığın sağ grubundaki YZ düğmesi kaldırıldı (testler güncel). tsc + check-bundle temiz.
- 07.12.2026 (23): Düzeni özelleştir artık VS Code tarzı modal (`components/LayoutMenu.tsx`, satırlar App'te): görünürlük (menü/etkinlik/kenar/ikincil=yapay zekâ/panel/durum/yapay zekâ düğmesi), konum, hızlı giriş konumu, yoğunluk (`data-density`), tam ekran (F11, HTML Fullscreen), Zen (Ctrl+K Z, Esc Esc; kalıcı ayara dokunmaz), ortalanmış düzen. Yeni ayarlar: `aiButtonVisible`, `menuBarVisible`, `centeredLayout`, `quickInputPosition`, `layoutDensity`. Panel hizası (sol/sağ/ortala/yasla) yapılmadı: terminal editör kartının içinde. Test `layout-menu.test.cjs`; tsc/npm test temiz, dev tarayıcıda elle denendi. Paketli Electron'da denenmedi.
- 07.12.2026 (22): `vite.config.ts` → `vite.config.mts` (Vite native configLoader uyarısı giderildi); referanslar (`check-version.mjs`, `index.html`, `types.ts`, `monacoShim.ts`) güncellendi. `vite build` temiz; dev sunucusu yeniden başlatılarak denenmedi.
- 06.12.2026 (21): CodeQL #23 (`js/identity-replacement`): `obsidian-check.mjs` içindeki etkisiz `g.replace(/\.json$/, ".json")` kolu kaldırıldı, davranış aynı. Uyarı düzeltme `main`'e girip CodeQL yeniden taranınca kapanır; kapanış doğrulanmadı.
- 06.12.2026 (20): Gezgin: IGNORED_DIRS/.gitignore klasörleri artık ağaçta (`ignored`+`lazy`, soluk), açılınca `readDir {shallow}` ile yüklenir; ağaç sınırı 5000. Obsidian: wiki/sunucu görünür, yalnız gizli dosyalar regex ile gizli. SSH uzak ağaç değişmedi. Test `tree-visibility.test.cjs`.
- 06.12.2026 (19): Obsidian kasası: depo kökü, `.obsidian/` (app/core-plugins/graph), `obsidian-check.mjs` + `obsidian.test.cjs`, çakışan adlar yol nitelikli (`[[actions/audit|audit]]`), aksiyon `actions/obsidian.md`. Kurucu: Obsidian'da kökü kasa olarak aç (adımlar aksiyon dosyasında). wiki kasa dışı.
- 06.12.2026 (18): `repo-meta.yml` bulut işi (main değişimi + haftalık + elle). `REPO_META_TOKEN` sırrı eklendi (06.12.2026); bulut işi uçtan uca doğrulandı (sapma: açıklama + 2 konu + 1 etiket açıklaması bulutta geri alındı), yerel `--auto` yolları (uygula/ağsız çıkış/gh yok) denendi.
- 06.12.2026 (17): Depo bilgisi otonom: `repo-meta-lib.mjs` (konu = sabit ∪ bağımlılıktan), Stop hook `repo-meta.mjs --auto` (parmak izi `.git/nova-repo-meta.stamp`), STATE.md "Depo bilgileri", test `repo-meta.test.cjs`. Yeni teknoloji = `autoTopics`'e satır.
- 06.12.2026 (16): Depo About/etiketleri: `.github/repo-meta.json` + `scripts/repo-meta.mjs` (`npm run repo:meta`), Türkçe açıklama, 16 konu etiketi, varsayılan etiket açıklamaları Türkçe; GitHub'a uygulandı. Açık: homepage boş (adres belli değil).
- 06.12.2026 (15): Yenilikler karşılaması: `services/whatsNew.ts` + `components/WhatsNew.tsx`, notlar `release-notes/` içinden gömülü (ağ yok), ayar `whatsNewOnUpdate`, 8 dil, test `whats-new.test.cjs`. Canlı doğrulama: dev uygulamada ekran görüntüsüyle (tr/en) görüldü; paketli güncellemede 1.19.8→sonraki geçişte görülecek.
- 06.12.2026 (15): Prettier Web Worker'a taşındı (`src/workers/prettier.worker.ts`, çekirdek `prettierCore.ts`, yedek: arayüz iş parçacığı). `problems.ts`: Monaco anlamsal tanı kapalı (sahte 48 hata). tsc + build temiz; paketli uygulamada elle doğrulanmadı.
- 06.12.2026 (14): Dışarıdan sürekli dosya yazımında donma önlemi: git durum yenilemesi ≥1 sn aralık, Prettier biçim-farkı 2,5 sn bekleme/300 ms/5 dosya. Neden çıkarımla bulundu, canlıda doğrulanmadı; sürerse NOVA_PERF ile ölç.
- 06.12.2026 (13): Donma düzeltmesi: `gitFormatOnly.ts` Prettier sınırı 40 KB, iki sürüm sıralı + yieldUi (ölçüm: App.tsx değişince ~2,6 sn donma). Açık: kalıcı çözüm Prettier'ı Web Worker'a taşımak.
- 06.12.2026 (12): Sessiz yerinde güncelleme: `update.cjs` `startInstall` + `installing` durumu, `quitAndInstall(true,true)`, 45 sn gözcü; UpdateDialog/gösterge, `updInstalling` 8 dil, testler (mutasyon doğrulandı). Açık: gerçek paketli doğrulama yeni yayın ister; makine başı kurulumda UAC çıkabilir.

