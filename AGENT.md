# AGENT.md — NovaCode Studio ajan sözleşmesi

Bu dosya, repoda çalışan her ajanın (Claude Code, alt ajanlar, CI botları) izleyeceği iş akışıdır. Kısa tut, uygula.

## Son sürüm (otomatik)
<!-- release:start -->
**Son sürüm v1.23.4** (patch, 09.12.2026) · notlar `release-notes/v1.23.4.md` · geçmiş `docs/brain/VERSIONS.md` · otomatik güncellenir
- İyileştirmeler: Klasörler ve GitHub tek menüde
- İyileştirmeler: Kategorili, aranabilir menü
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
- 10.12.2026 (105): Ortak düzenleme GitHub girişi ister. `sync-server.mjs`: `NOVA_SYNC_GITHUB_AUTH`/`NOVA_SYNC_GITHUB_USERS`, `githubOk` (GitHub /user, SHA-256 önbellek 5 dk). IPC `github:collabProof` (preload + types), `collabProtocols(token, proof)`, `EditorArea` 'auth' durumu + `edCollabAuth` (8 dil). Sahte token/kanıtsız bağlantı 401 (elle denendi); gerçek GitHub token'ıyla ve arayüzde DENENMEDİ. Açık: SECURITY.md/wiki notu, server/deploy README.
- 10.12.2026 (104): `AgentWindow.tsx` sol MCP satırına "Giriş yap" düğmesi (`cnSignIn`, 8 dil hazır; `api.login`). Canlı ortak düzenleme için hesap girişi YAPILMADI: karar bekliyor. tsc geçti; görsel denenmedi.
- 10.12.2026 (103): Girişsiz MCP bağlı sayılmaz: `isMcpLinked`/`mcpDotState` (`mcpSummary.ts`), `McpServerInfo.authHeader` (mcp.cjs list). Sol MCP listesi, Özelleştirmeler MCP sekmesi, bağlayıcı sayacı ve etkinlik rozeti aynı kuralı kullanır; `McpBrandMark.tsx` resmi logoyu gösterir. tsc ve mcp-sidebar testi geçti; görsel denenmedi.
- 09.12.2026 (98): Bağlayıcılar sayfası (`ConnectorsPage.tsx`, `connectorCatalog.ts`, `connectorConfig.ts`, `uiTextConnectors.ts` 45 anahtar, `cn-*` CSS) + plugin tarayıcı (`electron/mcp/mcp-plugin.cjs`, IPC `mcp:pluginScan`). Katalog adresleri web kaynaklarından derlendi, CANLI BAĞLANTI DENENMEDİ (Atlassian/Asana sürüm yolu çelişkili olduğu için katalogda yok). tsc, build, tüm testler (yeni `connectors`, `mcp-plugin`) geçti; arayüz görsel olarak ve gerçek OAuth ile denenmedi.
- 09.12.2026 (99): Bağlayıcılar + Eklentiler bağımsız bulanık pencere (`ConnectorsWindow.tsx`, `ConnectorsHost.tsx`, `nova:connectors`); eski yerel Eklentiler ve klasör içe aktarma silindi (`agentPlugins.ts`, `AgentPlugins.tsx`, `mcp-plugin.cjs`, `plg*` anahtarları); canlı GitHub pazaryeri `electron/mcp/mcp-market.cjs` (IPC `mcp:marketList/marketResolve`, 313 eklenti gerçek GitHub'a karşı doğrulandı); resmî logolar `src/assets/brands/` + `brandIcons.ts`; bağlayıcı `about`/`site`/`brand`; i18n 75 anahtar 8 dil; testler `mcp-market.test.cjs`, `connectors.test.cjs`. Doğrulama: tsc, npm test, build, docs/obsidian check geçti; uygulama içinde görsel/OAuth denenmedi.
- 09.12.2026 (100): Bağlayıcılar/eklentiler için özgün `ConnectorsIcon.tsx` (nav + pencere başlığı). tsc + test temiz; görsel denenmedi.
- 09.12.2026 (101): Logolar görünmüyordu (CSS mask/yol). `brandIcons.ts` artık SVG'yi `?raw` alıp resmi rengi `fill` gömer, data URI ile `<img>`; eklentilerde `githubAvatar(homepage)` (github.com/<sahip>.png, yüklenemezse harf karosu). Context7 logosuz. tsc/test/build geçti; görsel denenmedi.
- 09.12.2026 (102): Girişsiz "Bağlandı" yok: `ConnectorsWindow` `needsLogin`/`isLinked` (ready + OAuth + !signedIn → Giriş yap; token'lı GitHub hariç), Agent Window rozeti de aynı kurala uyar. tsc/test geçti; gerçek OAuth denenmedi.
- 09.12.2026 (97): SSH port tüneli kuruldu (`electron/remote/ssh-tunnel.cjs`, IPC `ssh:tunnel*`, `TunnelDialog`/`TunnelHost`, 17 yeni i18n anahtarı); "Tünel" satırı etkin. github.dev seçili depoyu kullanır (`LocationPicker`, `RemoteMenu`). tsc, build, tüm testler (yeni `ssh-tunnel.test.cjs`) geçti; gerçek SSH sunucusuyla ve arayüzde elle denenmedi. Sıradaki: Dev Container ("Yakında").
- 09.12.2026 (96): "Agent Window" adı 8 dile çevrildi: yeni `agentWinName` (`uiText.ts`, eager) + `agentWinAgentsWin`/`grpAgentWin` + 3 ayar cümlesi; `App.tsx`, `AgentApp.tsx`, `AgentWindow.tsx`, `AgentHeroDiagram.tsx` `t()` kullanır. Yorum satırları ve `electron-main.cjs` varsayılan başlığı (renderer `document.title` ezer) dokunulmadı. CHANGELOG UU çözüldü. tsc + testler çalıştırıldı.
- 09.12.2026 (95): Depo görünümü kalıcı: `pickTab` artık `repoView` silmiyor, depo yalnız Dosyalar sekmesinde; `nova.agentWin.repo` ile hatırlanır. tsc + testler çalıştırıldı; görsel kontrol yapılmadı.
- 09.12.2026 (94): Konum menüsü: sabit arama + kategoriler (Klasörler, GitHub özel/açık/fork), açılır-kapanır, `lp-row` giriş animasyonu; 4 yeni i18n anahtarı (8 dil). tsc + tüm testler + obsidian:check geçti; görsel kontrol yapılmadı. CHANGELOG UU çakışması çözüldü.
- 09.12.2026 (93): `LocationPicker` GitHub düğmesi kaldırıldı, depolar klasör menüsüne (rozetli, sabit arama) taşındı; `terminal-menu.test.cjs` güncellendi. tsc geçti; testler çalıştırıldı; görsel kontrol yapılmadı.
- 09.12.2026 (92): `AgentRepoPane` açık klasör/sekme durumu modül düzeyinde `paneMemo` ile korunur; `AgentWindow` kapanınca temizlenir. tsc geçti; görsel kontrol yapılmadı.
- 09.12.2026 (91): Seçilen GitHub deposu klasör yerine açık proje olarak gösterilir (`agentActiveRepo.ts`, `LocationPicker`, sol şerit). CHANGELOG çakışması (UU) çözüldü: 1.23.1 bölümü + Unreleased korundu. tsc geçti; görsel kontrol yapılmadı.
- 09.12.2026 (90): Sol gezinme kapanınca görüntüleyici genişler (`settled.left`), sohbet sütunu ortalı max 920px, kod/fark satır hover+giriş (`style.css` sonu). tsc + testler geçti; görsel kontrol yapılmadı.
- 09.12.2026 (89): Agent Window sol şeridinden `AgentGithub` listesi kaldırıldı (`AgentWindow.tsx`); dosya kullanılmıyor, silinebilir. tsc geçti; görsel kontrol yapılmadı.
- 09.12.2026 (88): Görüntüleyici genişleme animasyonu: gecikmeli taban ölçümü + `data-grown` + iç genişlik %100. `useResizableWidth` sınırı kardeş satırından ölçer (görüntüleyici genişleyemiyordu). Sohbet asgarisi 300, görüntüleyici üst sınırı 1400. Görüntüleyici tabanı sol şeritten bağımsız ölçülür (panel kapanınca genişler). Depo arama kutusu kaydırma dışında sabit (`.repo-search`/`.repo-list`, `MENU_REPO`). Konum/GitHub menüsü `maxHeight`: menüyü kırpan en yakın `overflow` atasının üst kenarına göre (`LocationPicker`, resize'da yeniden). Menü/hero/PaneSwitcher/Menu.tsx ölçü düzeltmeleri: bkz. CHANGELOG Unreleased. Test: terminal-menu.
- 08.12.2026 (84): Agent Window GitHub bölümü: `src/components/AgentGithub.tsx` (RailSection; depo listesi, açık projenin remote bilgisi `github.repoInfo`, tercihler `nova.agentWin.gh.prefs`, depo→klasör eşleşmesi `nova.agentWin.gh.paths`). Ana süreç: `github:listRepos` (github.cjs, `fetchRepos`/`findRepo`, `..` adları elenir) + `agent:github-clone` (electron-main.cjs, yalnız ajan penceresi, kullanıcı listesiyle doğrulama, diyalogla hedef, `execFile git clone`, token yalnız env). Profil penceresi `GithubProfileWindow.tsx`'e ayrıldı (lazy chunk uyarısı giderildi). `useGithubAuth` iki pencerede eşit (`getWindows`). Test: github.test.cjs'e kanal + listRepos/findRepo/refresh testleri; `npm test` tamamı, tsc, build geçti. Gerçek GitHub/klon denenmedi (ağ yok), görsel kontrol yapılmadı. Not: eşleşen klasör son klasörlerde (8) değilse tekrar klonlama diyaloğu açılır.
- 09.12.2026 (88): Görüntüleyici genişleme animasyonu: gecikmeli taban ölçümü + `data-grown` + iç genişlik %100. `useResizableWidth` sınırı kardeş satırından ölçer (görüntüleyici genişleyemiyordu). Sohbet asgarisi 300, görüntüleyici üst sınırı 1400. Görüntüleyici tabanı sol şeritten bağımsız ölçülür (panel kapanınca genişler). Depo dosyası görüntüleyicide açılır: IPC `github:repoFile` (yol doğrulama, varsayılan dal, 1 MB, ikili ret), `ViewTab.remote`, `AgentWindow.openRemote`, `AgentRepoPane.onOpenFile`. tsc + github/agent-window testi geçti; görsel kontrol yapılmadı.
- 09.12.2026 (87): GitHub menüsünde depo sınırı kalktı (kaydırmalı, arama sabit); `fetchRepos` 100'lük sayfalarla en çok 500 depo çeker. tsc + github testi geçti; görsel kontrol yapılmadı.
- 09.12.2026 (86): Agent Window'da commit/push (`AgentCommitBar`, stage onay kutuları, yeni IPC yok; `onGitChanged` yenileme), editördeki pencerede GitHub düğmesi/depo görünümü (klon yalnız ayrı pencerede), depo ağacında `FileTypeIcon`. tsc + ilgili testler geçti; görsel/gerçek commit denemesi yapılmadı.
- 09.12.2026 (85): Depo tıklaması klonlamaz, sağ panelde gözatma: `AgentRepoPane` (commit'ler + dosya ağacı/boyut), IPC `github:repoBrowse`/`github:repoCommit` (preload+types+github.test kanal listesi güncellendi), `nova:aw-repo` olayı, 8 dil `agentWinRepo*`. Klonlama panelden düğmeyle. tsc + ilgili testler geçti; görsel kontrol yapılmadı.
- 09.12.2026 (84): Klasör düğmesinin yanına ayrı "GitHub" düğmesi/menüsü (`LocationPicker`, `menuKind='repo'`) eklendi: `onOpenRepo`/`onConnectGithub` propları (yalnız AgentApp verir, ana pencerede bölüm çıkmaz); `listRepos` menü açılınca, klon/açma mantığı `services/agentGithubOpen.ts`e taşındı (`AgentGithub` da kullanır). Yeni IPC/metin yok (mevcut `agentWinGh*` anahtarları). tsc + location-picker/agent-window testi geçti; görsel kontrol yapılmadı.
- 08.12.2026 (83): Profil sayıları canlı: `github:status` isteğe bağlı `{ refresh: true }` alır (profili `/user`'dan yeniden okur, ana süreçte 15 sn sınırı; yeni kanal eklenmedi, test kanal listesi sabit). `useGithubAuth.refresh({ live })`; `GithubProfileWindow` açılışta, odakta ve dakikada bir yeniler. E-posta yalnız GitHub'da herkese açıksa gelir (kapsam eklenmedi). tsc + github testi geçti; görsel kontrol yapılmadı.
- 08.12.2026 (82): Boş sohbet başlığı `agentWinCookName` ("Hadi üretelim, {n}", GitHub ilk adı; ad yoksa eski başlık). Profil penceresi ad/kullanıcı adı/e-posta/şirket/konum/web sitesi satırları gösterir; `loadProfile` `email` (yalnız GitHub'da herkese açık olan; `user:email` kapsamı EKLENMEDİ) ve `blog` döner. Üst çubukta ve karşılamada kullanıcı adı yine görünmez, yalnız profil penceresinde. tsc + github testi geçti; görsel kontrol yapılmadı.
- 08.12.2026 (81): GitHub profili: `src/components/GithubProfile.tsx` (`GithubProfileButton` üst çubukta avatar + yalnız ilk ad, `GithubProfileWindow` ayrı modal; bağlı değilse `GithubAccount bare` giriş akışı), `src/services/githubName.ts` (`firstName`, kullanıcı adı arayüzde gösterilmez). `github.cjs` `loadProfile` ek alanlar döner (bio, konum, şirket, sayılar, createdAt; bellekte, diske yazılmaz, ek ağ isteği yok), `register` `getWindows` ile `github:auth` bildirimini her iki pencereye yollar (Agent Window'da giriş yansımıyordu). Yeni 8 dil anahtarları `agentWinProfile*`. Ana pencere başlık çubuğuna eklenmedi (yalnız Agent Window). tsc + github/agent-window testleri geçti; görsel kontrol yapılmadı.
- 08.12.2026 (80): Sağ panel kapanınca önizleme genişler: `AgentWindow` açıkken ölçülen son panel/önizleme genişliklerini (`settled` ref + ResizeObserver) tutar, `grow = panel + 8px` ekler (üst sınır `vres.max`); panel açılınca eski genişliğe döner. Panel açıkken hiç ölçülmediyse (önizleme kapalı panelle açıldı) varsayılan genişlikte kalır. Görsel kontrol yapılmadı.
