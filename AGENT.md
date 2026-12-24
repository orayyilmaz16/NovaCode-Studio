# AGENT.md — NovaCode Studio ajan sözleşmesi

Bu dosya, repoda çalışan her ajanın (Claude Code, alt ajanlar, CI botları) izleyeceği iş akışıdır. Kısa tut, uygula.

## Son sürüm (otomatik)
<!-- release:start -->
**Son sürüm v1.35.0** (minor, 23.12.2026) · notlar `release-notes/v1.35.0.md` · geçmiş `docs/brain/VERSIONS.md` · otomatik güncellenir
- Yeni özellikler: Editör
- Yeni özellikler: Gezgin
- Yeni özellikler: Git
- Yeni özellikler: Editör
- Yeni özellikler: Git
- … ve 9 madde daha (`release-notes/v1.35.0.md`)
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
- 24.12.2026: Görüntüleyici araçları 4. tur (24.12.2026): CSV sütun genişliği/ilk sütun sabitleme/hücre-sütun-satır kopyalama, JSON değer kopyalama + JSONPath süzme, görsel kaydırma + renk seçici + EXIF (GPS varsayılan gizli), defter Markdown/HTML dışa aktarma + hücre çıktısı kaydı; saf mantık viewerTools.ts, testi viewer-tools.test.cjs; yeni IPC viewer:copyText ve nb:exportDoc. Gerçek Electron'da denenmedi. Açık: JSON 64 MB akışlı okuma, görsel yan yana karşılaştırma, SQLite sütun süzme, CSV dosyaya aktarma, eklenti eşik ayarı/yok-say/şablon/workspace.search, kim-nerede rozeti; eklenti imza tasarım notu kurucu kararı bekliyor (docs/brain/details/eklenti-imza-magaza-tasarimi.md). <!-- alan: data-viewers -->
- 23.12.2026: e2e-live terminal bölme senaryosu yeni menüye uyarlandı (Terminali böl → Yan yana böl / Bölmeyi kaldır). Açık: yok <!-- alan: qa-automation -->
- 23.12.2026: Yerel Git GitHub oturumsuz çalışır: git:* kanalları yerel (guard) ve uzak (remote: push/pull/fetch/sync/publishBranch/pushTag) diye ayrıldı, git-scope.test.cjs kilitler; panel oturum yokken açılır, uzak düğmeler kapalı + ipucu. Satır bazlı sahneleme/sahneden çıkarma/geri alma (git:applyLines, git-lines.cjs, git apply --check), geçmişte Daha fazla yükle (git:log skip), gezgin Git HEAD ile karşılaştır + dosya geçmişinden güncel dosyayla karşılaştır (git:diffFile worktree). Metinler uiTextGitLocal.ts. Gerçek Electron E2E_ONLY=git geçti (oturumsuz). Açık: yok. Elle denenmedi: ekran okuyucu duyuruları, karışık satır sonlu dosyada satır geri alma. <!-- alan: git-github -->
- 23.12.2026: SFTP aktarma/yeniden bağlanma, CSV/JSON/görsel görüntüleyici, SQLite gezinme, defter .py, katılımcı listesi eklendi. Açık: gerçek Electron ve gerçek SSH sunucusunda elle denenmedi (diyaloglar, pano, kopma/yeniden bağlanma); uzak görsel açma ayrı iş. <!-- alan: remote-ssh -->
- 23.12.2026: Eklenti dosya izleme (dar fs.watch, odak olayı olmadan anında durdurma + yeniden onay), sağlık ölçümü (nabız gecikmesi + eklenti işlemi bellek/CPU, uyarı ve sonlandırma, palet durum komutu), eklenti başına işlem (nova-ext://frame-<ad>) ve gerçek OpenSSH e2e (E2E_ONLY=ssh, scripts/ssh-testserver.cjs) eklendi. NET SINIR: Chromium sert bellek sınırı vermez, aşım ölçümle ve sonradan yakalanır. Açık: SSH anahtar-dosyası girişi ve SSH arama kutuları gerçek Electron arayüzünde sürülmedi (yalnız IPC düzeyinde); bellek/CPU eşikleri deneysel. <!-- alan: extensions -->
- 23.12.2026: Sohbette arama (Ctrl+F), parametreli şablon ({{ad:varsayılan}}), mesajdan şablon, şablonu .nova/commands'a yazma (ai:commandWrite), tema dışa/içe aktarma + önizleme, ayar farkı dışa aktarma, Markdown tablo/görev/kopyala ve önizleme→editör ters kaydırma eklendi; birim testleri yeşil. Açık: gerçek Electron'da elle denenmedi (CSS Özel Vurgu boyaması, Ctrl+F odağı, dosya yazma ve üzerine yazma onayı, tema dosya seçici, Monaco canlı tema yenileme, çift yönlü kaydırma akıcılığı). <!-- alan: ai-assistant -->
- 23.12.2026: Terminal üçüncü tur: tek komutun çıktısını kopyala/kaydet (yeni IPC pty:saveText, kayıt penceresini ana süreç açar, olası sır uyarısı), bölme 2-4 terminal yan yana/alt alta + sürüklenen ayırıcı + boyut saklama (localStorage), sarılmış yol:satır bağlantıları ve geniş karakterlerde hücre bazlı arama/seçim/bağlantı. Metinler uiTextTerm.ts, testler terminal-blocks + terminal-layout. Açık: gerçek Electron'da denenmedi (kayıt penceresi, pano izni, sürükleme/RTL, ConPTY geniş karakter çıktısı); bölme tek yönlü (2B ızgara yok); komut bloğu yalnız Enter işaretçili komutlarda, OSC 133 yok. <!-- alan: terminal -->
- 23.12.2026: Gezgin tür süzgeci (ext:ts, .md), sekme grupları (localStorage'da yalnız yol), Kaydedilmedi işaretinin geri alınca kalkması, girinti çevirme geri alma, arama hızlı kapsamı (açık sekmeler / Git ile değişenler) ve kalıcı 'yalnız değişenler' ayarı + sonraki/önceki değişen dosya komutları eklendi; hepsi cihaz içi, metinler src/i18n/uiTextEdExplorer.ts, test editor-explorer. Açık: gerçek Electron'da elle denenmedi (tür süzgeci, sekme grupları penceresi, Monaco'da çevir-Ctrl+Z-Ctrl+S, önayarla arama); değişen dosyalar gezintisi ve Git önayarı GitHub oturumu istediği için gerçek depoda denenemedi; HelpLayer 'kaydedildi' duyurusu geri almayla temizlenince de söyler. <!-- alan: editor-tools -->
- 23.12.2026: Gerçek Electron e2e senaryosu newui (sekme menüsü, girinti, palet, Ctrl+P satır, Ctrl+F1, Başlarken, son klasör, kapsam, terminal) eklendi ve geçti; kapsam Akıllı/AI/SSH aramaya, eklenti kod-değişim algısı ve terminal bölme/sarılmış satır araması yapıldı. Açık: SSH kapsamı gerçek sunucuda denenmedi (Git arayüzü e2e kısmı 23.12.2026'da E2E_ONLY=git ile kapandı: yerel Git oturumsuz). <!-- alan: qa-automation -->
- 23.12.2026: Kayıtlı istem şablonları (/ad, {{args}}/{{selection}}/{{file}}), Ayarlar 'Değiştirilenler' görünümü ve Markdown içindekiler + eşzamanlı kaydırma eklendi; hepsi cihaz içi, metinler src/i18n/uiTextAiTools.ts. Açık: gerçek Electron'da elle denenmedi (şablon penceresi, dosya seçici, editör-önizleme kaydırma akıcılığı); önizleme→editör ters kaydırma ve şablon klasör paylaşımı ayrı iş. <!-- alan: ai-assistant -->
<!-- durum:end -->
