# AGENT.md — NovaCode Studio ajan sözleşmesi

Bu dosya, repoda çalışan her ajanın (Claude Code, alt ajanlar, CI botları) izleyeceği iş akışıdır. Kısa tut, uygula.

## Son sürüm (otomatik)
<!-- release:start -->
**Son sürüm v1.26.0** (minor, 13.12.2026) · notlar `release-notes/v1.26.0.md` · geçmiş `docs/brain/VERSIONS.md` · otomatik güncellenir
- Yeni özellikler: Sohbette / ve @ seçici
- Yeni özellikler: MCP araçları ve eklentileri sohbette
- Düzeltmeler: MCP sunucusu durdurma
- Düzeltmeler: Açılış denetimi
- Güvenlik: Klasör güveni varsayılanı güvenli
- … ve 9 madde daha (`release-notes/v1.26.0.md`)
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
- 13.12.2026: Açık işler kapatıldı: MCP oturum izni (destructiveHint bildirmeyen araç yıkıcı sayılır, sohbet silinince temizlenir), giriş hata kodu mesajları (8 dil), CodeQL 5 uyarısı (vault-lib stripNonLinks tekrarlı temizleme + önceki 4). tsc ve ilgili testler geçti; arayüzde elle DENENMEDİ. Açık: CodeQL uyarılarının main'de kapandığı PR birleşince panelden görülecek; eski-00 (gerçek GitHub belirteci) ve eski-01 (hesap sorgusu) kullanıcı girdisi gerektirir. <!-- alan: mcp, security-kvkk, testing -->
- 13.12.2026: CodeQL'in PR #438'de bulduğu 4 yüksek uyarı giderildi (vault.mjs yorum temizleme, check-links testi adres karşılaştırması). Testler ve denetimler yeşil. Açık: düzeltme PR'ında CodeQL yeşili görülecek. <!-- alan: testing, ui-design -->
- 13.12.2026: Aksiyon notlarına Açık işler / İlgili kararlar (başlık bağlantılı) / Son sürümler satırları, DECISIONS konu dizini, SURUM-HARITASI, KOD-HARITASI test tablosu, check-links.mjs + link-check.yml (haftalık, kırıksa otomatik issue). Eşleşmeler tahmini ve etiketli; kararlar yalnız başlığa göre eşleşiyor (tüm metin gürültülüydü). Dış bağlantı denetimi yerelde gerçek ağda denendi (12 adres, 11 ok); GitHub Actions'ta henüz koşmadı. Açık: yok (link-check.yml 13.12.2026'da elle tetiklenip Actions'ta yeşil bitti). Eşleşme gürültüsü görülürse ilgili aksiyonun triggers alanı daraltılır. <!-- alan: obsidian, merge-conflicts -->
- 13.12.2026: PR #435 CI'sı iki test hatası yüzünden kırmızıydı: vault-hook testi Windows'a özgü yol (C:/proje) varsayıyordu (Linux'ta mutlak değil), draft-notes testindeki sahte TOKEN değeri gitleaks'e takıldı. İkisi de düzeltildi (os.tmpdir, çalışma anında birleştirme); kural testing.md'ye yazıldı. Ayrıca CodeQL js/bad-tag-filter (mcp-diagnose testi, regex yerine includes) ve gitleaks geçmiş taraması (draft-notes fixture'ının eski commit parmak izi .gitleaksignore'a gerekçeyle eklendi) giderildi. Açık: yok. <!-- alan: testing -->
- 13.12.2026: Kasa hook'ları (scripts/vault-hook.mjs: SessionStart özeti, PreToolUse uyarı/engel, PostToolUse bellek içi denetim; hiçbiri dosya yazmaz), Stop'ta brain:check kapısı (bir kez durdurur), KOD-HARITASI.md, Test-kapsami ve Bakim Bases'leri. Açık işler en yeni 10 notla sınırlıydı, eski açık iş (ENDPOINT + 10.12'den 4 madde) kayboluyordu: sınır kalktı. Hook'lar gerçek Claude Code oturumunda henüz denenmedi (yalnız betik ve test düzeyinde); Bases sözdizimi Obsidian'da gözle denenmedi. Açık: 10.12.2026 tarihli eski-00…03 notlarındaki 4 açık madde bayat olabilir, tek tek bakılıp Açık: yok yapılacak; analitik ENDPOINT için kurucu alan adı gerekli. <!-- alan: obsidian, doc-sync -->
- 13.12.2026: Alanlar: obsidian, testing, brain-maintenance. Ne yapıldı: test koşucusu testleri en yavaştan başlatıyor (süre önbelleği node_modules/.cache, ikinci koşu ~54 sn → ~39 sn, tek örnek); terminal ve security-kvkk notları ayrıntı notlarına bölündü (18→5 KB, 17→10 KB); upsertBlock yetim işaretleri temizliyor (bölme sonrası terminal.md'de bağlantı bloğu her üretimde çoğalıyordu). Ne DENENMEDİ: sıralama kazancı tek makinede iki koşuyla ölçüldü (CI'da ölçülmedi); Obsidian'da gözle bakılmadı. Açık: yok. <!-- alan: obsidian, testing, brain-maintenance -->
- 13.12.2026: Gerçek Linux CI koşusu boot-check'in ready-to-show aşamasını kaçırdığını gösterdi (continue-on-error başarısızlığı 'success' gösteriyordu). electron-main.cjs ölçüm kapanışı yük + ilk kareyi bekliyor, 15 sn tavan; testle kilitlendi. Sonraki CI koşusunda Windows, macOS ve Linux'ta geçti (13.12.2026). TrustDialog odak ve boot-check açık işleri güncellendi. Açık: yok (üç platform CI geçti, adım zorunlu yapıldı). Analitik ENDPOINT için kurucu alan adı gerekli. <!-- alan: testing, ci-cd -->
- 13.12.2026: Testsiz 6 aksiyona gerçek test yazıldı: extensions (ZIP/VSIX sınırları, tema include, JSONC, SemVer, tema dönüştürücü), wiki (TR/EN çift, bağlantı, gizlilik, iş akışı), audit (geçici projede kural + CI kapısı + sır değeri sızmaması), source-control (lineDiff, normPath). qa-agile/qa-automation mevcut autopilot/repo-meta/triage/crashlog testlerine bağlandı; enforcedBy 37/37, sahipsiz test 0 ve testsiz aksiyon artık brain:check hatası. lineDiff deletedAt yorumu düzeltildi (işaret satırın altında). boot-check macOS/Linux CI adımı bilgilendirici eklendi (xvfb-run). Gerçek macOS/Linux CI'da denenmedi. Açık: yok (boot-check üç platformda geçti ve zorunlu yapıldı). <!-- alan: testing, audit, extensions, wiki, source-control, qa-agile, qa-automation, obsidian, ci-cd -->
- 13.12.2026: Kasa senkron/otonomi: sync:main kasa üretimi dosyalarını çözer (karar arşivi birleşir), koddaki belge yolu denetimi, wiki kayması + enforcedBy AUDIT'te, MAP 'Açık işler', npm run taslak / taslak:onayla (git dışı, Stop hook üretmez). ai-assistant yine 20 KB eşiğindeydi: sağlayıcı/Ollama/seçici bölümleri ai-saglayici-ve-secici ayrıntısına taşındı. Obsidian'da gözle denenmedi; taslak akışı gerçek bir turda henüz kullanılmadı. Açık: yok (testsiz aksiyonlar 13.12.2026'da kapatıldı, bkz. kasa-testler-ve-ci). <!-- alan: obsidian, merge-conflicts, doc-sync -->
- 12.12.2026: mcp testi kararsızlığının kök nedeni 2 gerçek hataydı (bağlanırken durdur → error; çöken sunucu durdurulunca zamanlayıcı sızıp yeniden başlıyordu): gen sayacı + clearTimeout. Koşucu: tek yeniden deneme + '≈ kararsız' raporu + FAIL satırları. testrun sabit bekleme yerine çıktıyı bekler. git-github/mcp/settings/ai-agent-window bölündü; 26 aksiyona watches (AUDIT 'kod notun önüne geçti'); karar arşivlerine tags + konu dizini. Açık: arka plan tam koşuda yük altında zamanlama hâlâ gözlenmeli; Obsidian'da gözle denenmedi. <!-- alan: mcp, testing, obsidian -->
<!-- durum:end -->
