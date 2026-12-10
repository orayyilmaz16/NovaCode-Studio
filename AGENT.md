# AGENT.md — NovaCode Studio ajan sözleşmesi

Bu dosya, repoda çalışan her ajanın (Claude Code, alt ajanlar, CI botları) izleyeceği iş akışıdır. Kısa tut, uygula.

## Son sürüm (otomatik)
<!-- release:start -->
**Son sürüm v1.25.0** (minor, 10.12.2026) · notlar `release-notes/v1.25.0.md` · geçmiş `docs/brain/VERSIONS.md` · otomatik güncellenir
- Yeni özellikler: Özelleştirmeler > MCP sunucuları: ayrıntı ekranı
- Yeni özellikler: MCP sunucu ayrıntı paneli
- Yeni özellikler: Ajan araç çağrısında "bu oturumda bu araca izin ver"
- Yeni özellikler: Bağlanmayı iptal et ve aşamaları gör
- Yeni özellikler: Kaldırmayı geri al
- … ve 30 madde daha (`release-notes/v1.25.0.md`)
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
<!-- durum:start -->
- 11.12.2026: AGENT.md Durum notları artık `durum.d/` parçalarından (`npm run durum:add`); en yeni 10 not `docs:sync` ile AGENT.md bloğuna basılır (top-docs, doc-sync, sync-main uyumlu). Bu bloğun altındaki satırlar eski elle notlardır.
<!-- durum:end -->
- 11.12.2026 (121): Çakışmaya karşı 3 öneri: (1) `changelog.d/` sürüm notu parçaları (`changelog-lib.mjs`, `changelog-add.mjs`, `release.mjs`/`doc-sync`/`check-version` uyumu, test `changelog-fragments`), (2) `.github/workflows/pr-conflict.yml` (etiket + tek yorum; Actions'ta DENENMEDİ, main'e girince `workflow_dispatch` ile dene), (3) `sync:main` gerçek depoda (v1.24→v1.25 arası dal) denendi: CHANGELOG+AGENT otomatik çözüldü.
- 11.12.2026 (120): PR çakışmaları için `scripts/sync-main.mjs` (`npm run sync:main`) + `scripts/tests/sync-main.test.cjs` + `docs/brain/actions/merge-conflicts.md`; `.gitattributes` LOG.md `merge=union`. Geçici depoda gerçek birleşme testi geçti; gerçek #422 benzeri çakışmada elle DENENMEDİ. Stop hook bağlandı: `auto-commit.mjs` `mergeMainInto` çakışmada temiz ağaçta `sync-main` çalıştırır (autocommit testine denetim eklendi).
- 11.12.2026 (119): CI kırığı (#423): `electron-hardening` testi `mcp:openTokenPage` içindeki `shell.openExternal` öncesinde https denetimi bulamadı; `isTokenPage` izin listesi korunarak çağrı öncesine açık `protocol !== 'https:'` denetimi eklendi (`electron/mcp/mcp.cjs`). `npm test` geçti. CodeQL: `token-guides.test.cjs` adres denetimi alt dizeden `new URL().hostname` eşitliğine çevrildi.
- 10.12.2026 (118): Özelleştirmeler > MCP sunucuları satırı artık `McpDetail` ayrıntı ekranını açıyor (`CustomizationsWindow.tsx`). tsc geçti; arayüzde elle DENENMEDİ.
- 10.12.2026 (118): MCP sunucu ayrıntı paneli: `McpDetail.tsx` (6 sekme: Genel/Araçlar/Kaynaklar/İstemler/Güvenlik/Günlük), `uiTextMcpDetail.ts` (8 dil), `mx-*` CSS; `McpSettings.tsx` kartı sadeleşti (anahtarlar Güvenlik sekmesine taşındı). tsc temiz.
- 10.12.2026 (117): Supabase OAuth girişi tamamlanmıyordu → Supabase belirteç (sbp_) bağlayıcısı yapıldı (`connectorCatalog.ts`). Eski kayıt için kaldır + yeniden bağla gerekir. tsc + 4 test geçti; gerçek belirteçle DENENMEDİ. Açık: OAuth hata kodu (`mcp:login` → `error`) arayüzde hâlâ genel mesaja düşüyor.
- 10.12.2026 (116): Ajan MCP araç çağrısına "bu oturumda bu araca izin ver": `mcpSessionAllow.ts` (bellek, oturum+sunucu+araç), `AIAssistant.tsx` otomatik onay + "İzni kaldır", `callFromAgent` onay bilgisine server/mcpTool/destructive. Yıkıcı araçta düğme yok; sampling/host-write onayı kapsam dışı. Karar DECISIONS.md'de. tsc + 13 test geçti (yeni `mcp-session-allow`); arayüzde elle DENENMEDİ. Açık: sohbet silinince izin kaydı temizlenmiyor (bellekte küçük, yenilemede sıfırlanır); `destructiveHint` bildirmeyen sunucu yıkıcı aracı güvenli gösterebilir.
- 10.12.2026 (115): 8 öneri uygulandı: bağlanma iptali (`mcp:cancel`) + aşamalar (`stage`), kaldırmayı geri al (`mcpRemove.ts`, `McpUndoToast`), onay penceresi yenilendi (oturum boyu izin bilerek yok), belirteç süresi mesajı, bağlantı testi (`mcp:test`) + sunucu bildirimi, veri notu + Supabase self-hosted uyarısı. tsc + 16 ilgili test geçti (yeni `mcp-undo`); arayüzde elle DENENMEDİ. Açık: "hangi hesap" bilgisi yalnız sunucunun bildirdiği ad/sürüm kadar (hesap sorgusu yapılmadı); ajan araç-çağrısı onayına oturum izni eklenmedi (AI modülü, ayrı karar).
- 10.12.2026 (114): Belirteç rehberi (`tokenGuides.ts`, `TokenGuideBody.tsx`, 8 dil), yeni `McpAskDialog`, `mcp:openTokenPage` (sabit izin listesi `token-pages.cjs`), satır altı onay kutuları (AgentWindow/McpSettings/ConnectorsWindow), reddedilen belirteç önbelleği silinir, araç+kaynak listesi paralel. tsc + mcp/mcp-oauth/mcp-transport/mcp-host/ipc-contract/ipc-guard/preload/electron-layout/i18n/agent-window/connectors/yeni token-guides testleri geçti; arayüzde elle DENENMEDİ. Açık: gerçek GitHub belirteciyle uçtan uca deneme (kullanıcı girer), Supabase vb. rehber adresleri satıcı sayfalarına karşı elle doğrulanmadı (adres değişirse `tokenGuides.ts` + `token-pages.cjs`).
- 10.12.2026 (113): GitHub bağlayıcısı "Bağlanıyor…"da takılıyordu: PAT istemi (`McpAskDialog`) Agent Window'da bağlı değildi ve z-220 ile Bağlayıcılar penceresinin (230) altındaydı. `AgentApp.tsx`'e eklendi, z-240. tsc geçti; gerçek GitHub belirteciyle DENENMEDİ (belirteci kullanıcı girer, sohbete yazma).
- 10.12.2026 (112): MCP sunucu kaldırma: `src/services/mcpRemove.ts`, sol listede satır başı çöp kutusu + "Bağlı olmayanları kaldır", Ayarlar > MCP'de kart ve toplu düğme, `mcpRemove*` metinleri 8 dilde. tsc + i18n/mcp-sidebar/agent-window/connectors testleri geçti; arayüzde elle DENENMEDİ. Not: Supabase OAuth "No organizations found" hatası Supabase hesabı tarafında (organizasyon yok), kod sorunu değil.
- 10.12.2026 (111): #420 (oturum dalı, main ile birleştirildi) CodeQL'de yüksek önemde yeni uyarı aldı: `agent-window.test.cjs:46` `new RegExp('...\{...')` içinde gereksiz kaçış (`\{` dize içinde `{` olur). `\\{` yapıldı; test geçiyor. DERS: `new RegExp('...')` dizesinde ters bölü çiftlenir. #416 kapatıldı, yerine #420.
- 10.12.2026 (110): #416 CI kırmızıydı: `github.test.cjs` kanal listesinde `github:collabProof` yoktu (yerelde bu testi çalıştırmamıştım). Düzeltildi + `collabProof` için 21 yeni test (adres doğrulama, token yalnız GitHub modundaki sunucuya, önbellek, hata kodları, çıkışta temizlik); adreste `kullanici@` reddedilir. Tam `npm test` yerelde geçti. DERS: push öncesi tam `npm test`. #417 (electron 45.7.0) bot commit'i `novacode-bot` hesapsız olduğu için `main-koruma` insan onayı ister; onay/birleştirme kullanıcı kararı bekliyor. Eski 5 `auto/*` dalı squash artığı, birleştirilmez.
- 10.12.2026 (109): Öncelik listesi uygulandı. Giriş hatası geri bildirimi (`cnSignInFail`), `mcp-linked.test.cjs` (24), oturum akışı: sunucu `POST/GET /auth` + imzalı oturum (`NOVA_SYNC_SESSION_SECRET`), ana süreç `github:collabProof` token'ı yalnız sunucu GitHub modundaysa gönderir, renderer token görmez; sunucuda awareness ad doğrulama; çip durumları (denied/offline/retry). `syncserver-github.test.cjs` 37 kontrol. YENİ: `npm run smoke:ui` (`scripts/ui-smoke.cjs`, gerçek Electron + CDP; katalog logoları, girişsiz Supabase sarı nokta + "Giriş yap", Başlarken adımı) GEÇTİ ve ekran görüntüleri incelendi. DENENMEDİ: gerçek OAuth girişi, gerçek GitHub token'ıyla ortak düzenleme, imleç etiketinin görseli (editör penceresi smoke'ta yok).
- 10.12.2026 (108): Ortak düzenleme imleç etiketi: awareness `{name,c}` (GitHub login + palet sırası), `collabCursorCss` (ad regex ile doğrulanır, renk sabit palet), ayar `collabShowName` (varsayılan açık, kapalıyken "Misafir"), 8 dil. `agent-window` testi `cnSignIn` yüzünden kırıktı, düzeltildi. tsc + testler geçti; iki istemciyle görsel DENENMEDİ. Hukuki metin kurucu onayıyla DECISIONS'ta, avukat/kurucu gözden geçirmeli. Gerçek hesapla giriş denemeleri kullanıcıda.
- 10.12.2026 (107): Yeni test `scripts/tests/syncserver-github.test.cjs` (+ `fixtures/gh-fetch-stub.mjs`, sahte GitHub; 17 kontrol geçti, `npm test` zincirinde). Katalogda Atlassian + Asana (adresler 401/OAuth ile canlı görüldü, giriş DENENMEDİ). tsc + connectors testi geçti. Açık: gerçek hesapla elle deneme (Supabase OAuth, sol "Giriş yap", ortak düzenleme), ortak düzenlemede GitHub adı/avatarı (KVKK kararı).
- 10.12.2026 (106): `server/deploy` GitHub girişini varsayılan açar (compose `NOVA_SYNC_GITHUB_AUTH:-1`, `.env.example`, `install.sh`, README). `docker compose config` doğru okudu; gerçek sunucuda DENENMEDİ. Açık: kurucu isteğe bağlı `NOVA_SYNC_GITHUB_USERS` izin listesini belirlemeli.
- 10.12.2026 (105): Ortak düzenleme GitHub girişi ister. `sync-server.mjs`: `NOVA_SYNC_GITHUB_AUTH`/`NOVA_SYNC_GITHUB_USERS`, `githubOk` (GitHub /user, SHA-256 önbellek 5 dk). IPC `github:collabProof` (preload + types), `collabProtocols(token, proof)`, `EditorArea` 'auth' durumu + `edCollabAuth` (8 dil). Sahte token/kanıtsız bağlantı 401 (elle denendi); gerçek GitHub token'ıyla ve arayüzde DENENMEDİ. Açık: SECURITY.md/wiki notu, server/deploy README.
- 10.12.2026 (104): `AgentWindow.tsx` sol MCP satırına "Giriş yap" düğmesi (`cnSignIn`, 8 dil hazır; `api.login`). Canlı ortak düzenleme için hesap girişi YAPILMADI: karar bekliyor. tsc geçti; görsel denenmedi.
- 10.12.2026 (103): Girişsiz MCP bağlı sayılmaz: `isMcpLinked`/`mcpDotState` (`mcpSummary.ts`), `McpServerInfo.authHeader` (mcp.cjs list). Sol MCP listesi, Özelleştirmeler MCP sekmesi, bağlayıcı sayacı ve etkinlik rozeti aynı kuralı kullanır; `McpBrandMark.tsx` resmi logoyu gösterir. tsc ve mcp-sidebar testi geçti; görsel denenmedi.
- 09.12.2026 (98): Bağlayıcılar sayfası (`ConnectorsPage.tsx`, `connectorCatalog.ts`, `connectorConfig.ts`, `uiTextConnectors.ts` 45 anahtar, `cn-*` CSS) + plugin tarayıcı (`electron/mcp/mcp-plugin.cjs`, IPC `mcp:pluginScan`). Katalog adresleri web kaynaklarından derlendi, CANLI BAĞLANTI DENENMEDİ (Atlassian/Asana sürüm yolu çelişkili olduğu için katalogda yok). tsc, build, tüm testler (yeni `connectors`, `mcp-plugin`) geçti; arayüz görsel olarak ve gerçek OAuth ile denenmedi.
