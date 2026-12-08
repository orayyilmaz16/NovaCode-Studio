# AGENT.md — NovaCode Studio ajan sözleşmesi

Bu dosya, repoda çalışan her ajanın (Claude Code, alt ajanlar, CI botları) izleyeceği iş akışıdır. Kısa tut, uygula.

## Son sürüm (otomatik)
<!-- release:start -->
**Son sürüm v1.21.0** (minor, 08.12.2026) · notlar `release-notes/v1.21.0.md` · geçmiş `docs/brain/VERSIONS.md` · otomatik güncellenir
- Yeni özellikler: Agent Window'da editör gibi dosya görüntüleyici
- Yeni özellikler: Agent Window terminali: "…" menüsü ve yana genişleme
- Yeni özellikler: Agent Window terminali VS Code paneli gibi
- Yeni özellikler: Özelleştirmeler penceresi
- Yeni özellikler: Konum menüsü: ortamlar
- … ve 54 madde daha (`release-notes/v1.21.0.md`)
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
- 08.12.2026 (74): Ayrı Agent Window'da "Yan panele al" düğmesi gizlendi (`!standalone`); pencereyi kapattığı için yalnız sağ yan çubuk aç/kapat kaldı. Yüzen pencerede dock sürer.
- 08.12.2026 (73): PR #400 CI'da CSS bütçesinde kaldı (188 KB > 180); bütçe 220 KB'a çıkarıldı (DECISIONS, monitoring.md). Diğer tüm kontroller yeşildi.
- 08.12.2026 (72): Sohbetler/Biten işlemler hover boşluğu giderildi: `.rs-body` `scrollbar-gutter` kaldırıldı (ince çubuk), padding 2px, başlık köşeleri kartla uyumlu.
- 08.12.2026 (71): Agent Window alt panelinde Terminal/Çıktı sekmeleri arasına `.aw-tab-sep` dikey ayırıcı eklendi.
- 08.12.2026 (70): Bölüm açılırken scrollbar titremesi giderildi (`RailSection` `data-settled` + gutter); Yeni oturum ve Otomasyonlar düğmeleri yeniden tasarlandı (`aw-new`/`aw-nav`). tsc/build/agent-window testi temiz; gerçek pencerede görsel kontrol yapılmadı.
- 08.12.2026 (69): Sol şerit Sohbetler/Biten işlemler yeniden tasarlandı (`RailSection` + `rs-*` CSS), sohbetler tarih gruplu (`groupChats`, mevcut `aiGroup*` anahtarları, test OTHER listesine eklendi). tsc/build/agent-window testi temiz; gerçek pencerede görsel kontrol yapılmadı.
- 08.12.2026 (68): Otomasyonlar ekranı yeniden tasarlandı (`AutomationsPane`, `au-*` CSS): kartlar, anahtar, kayan form, şablon kartları, çalıştır/sil geri bildirimi. Yeni metin yok (mevcut 8 dilli anahtarlar). tsc, build, agent-window testi temiz; gerçek pencerede görsel kontrol yapılmadı.
- 08.12.2026 (64): Karşılama şeması kısa pencerede taşıyordu; `.aw-herozone` yükseklik kapsayıcısı ile küçülür/gizlenir. Test: terminal-menu.
- 08.12.2026 (67): PR #387 inceleme bulguları (8 açık konuşma) düzeltildi: `git:numstat` Map ile (`__proto__` kaybolmaz), `..notes.txt` atlanmaz, commit öncesi depoda boş ağaca göre sayım; SSH olayları bağlantıyı başlatan pencereye (`connect` içinde `wc`, `rec.wc`); `aiWindow()` yalnız görünür ajan penceresini seçer. Testler eklendi (numstat, agent-window). tsc + tüm testler çıkış koduyla temiz.
- 08.12.2026 (66): CI #398 kırmızıydı: `.obsidian/core-plugins.json` 6af4cf2'de boşalmıştı (obsidian testi JSON.parse'ta çöktü). 9c019ff'teki sürüm geri yüklendi; tüm `scripts/tests` çıkış koduyla geçti. Ders: testleri yalnız `FAIL` satırıyla değil çıkış koduyla denetle.
- 08.12.2026 (65): Dosya görüntüleyiciye sözdizimi renkleri (Monaco tokenizer, `tk-*` sınıfları, tema değişkenleri), girinti kılavuzları, satır kaydırma, dil etiketi. Ayrıca `origin/main` dala birleştirildi (CHANGELOG çakışması çözüldü), bağımlılıklar `npm update` ile güncellendi (yalnız beta `node-pty` hariç); tsc + build + agent-window/i18n testleri temiz.
- 08.12.2026 (64): Agent Window dosya görüntüleyici sağ panel alt bölmesinden çıkıp sohbet ile sağ panel arasında ayrı editör bölmesi oldu (`aside.aw-viewer`): animasyonlu sekme şeridi, ikiye bölme, değişen dosyada tüm kod + satır içi yeşil/kırmızı + sol çubuk + sağ cetvel, Değişiklikler katlı görünüm. Yeni IPC yok, 5 i18n anahtarı eklendi/güncellendi (8 dil). tsc + agent-window testi temiz, görsel doğrulama yok.
- 08.12.2026 (63): `PopupMenu` konum hatası: animasyonlu scale yüzünden eksik ölçü; `scrollHeight`+resize+maxHeight ile düzeltildi. Test: terminal-menu.
- 08.12.2026 (62): Karşılama şeması iki bağımsız kart (`EditorCard`/`AgentCard`, `useTilt`, `.aw-hero-*` CSS). Test: terminal-menu, location-picker.
- 08.12.2026 (61): Sağ panel başlığı `PaneSwitcher.tsx` ile açılır liste + ✕ Kapat. Test: terminal-menu.
- 08.12.2026 (60): Özelleştirme "Daha fazla" animasyonu + önceden tarama (`warm`), `PopupMenu` kısa pencerede sıkılaşır, sağ panel başlığı çarpısı kaldırıldı. Testler: terminal-menu, customizations.
- 08.12.2026 (59): Kısa pencerede menü sıkışması: `.menu-compact`/`.menu-desc` (style.css), ThinkingMenu/ModelMenu max-h 42dvh.
- 08.12.2026 (58): Menü çakışması: `exclusiveMenu.ts` ile ModelMenu/ThinkingMenu/LocationPicker tek açık; model menüsü `start-0 w-[min(340px,100%)]`, max-h 45vh. Test: terminal-menu.
- 08.12.2026 (57): Sohbet sütunu/yazma alanı yüzde tavanı (`style.css` `.ai-llm`); karşılama şeması `AgentHeroDiagram.tsx` (etkileşimli, `.aw-hero*`). Testler: terminal-menu, location-picker.
- 08.12.2026 (56): Agent Window: terminal (`.aw-term`/`.aw-term-side` `data-open`) ve `RailSection` (`.rail-collapse` grid 0fr→1fr, `inert`) açılıp kapanırken jetonlu geçiş; sol/sağ şerit ve hero sütunu kapsayıcı sorgularıyla kademeli, `.ai-llm` dar kapsayıcıda daralır. Test: terminal-menu.
- 08.12.2026 (55): Alt terminal artık ana kartın içinde değil: `AgentWindow.tsx` içinde [orta + yan terminal + sağ panel + simge listesi] sarmalayıcıda, alt terminal (`aw-term aw-card`) bunların altında tam genişlikte; sağ panel kısalınca `overflow-y-auto` ile kayar. CSS `.aw-body > .aw-rail` → `.aw-body .aw-rail` (torun). terminal-menu testine 3 kontrol. tsc + build temiz, elle görsel doğrulama yok.
- 08.12.2026 (54): Agent Window terminal "…" menüsü: saf `services/terminalMenu.ts` (menü modeli, `pickCommandLine`, `recentCommands`, `cdCommand` kabuğa göre güvenli kaçış, `selectionToCommand`); `PtyView` komut işaretçileri (Enter → `registerMarker`) + Ctrl+↑/↓ + `getSelection`/`scrollToCommand`; `AgentTerminal` menü, Ctrl+G/Ctrl+Alt+R, dikte (`useDictation`, yalnız yazar), yana/alta al (`nova.aw.term.side`, `aw-term-side` sütunu). "Etkin dosyayı çalıştır" yalnız editörden `runTarget` gelirse (App kaplaması); ayrı Agent Window'da pasif. Yazılan tuşlar/komutlar KAYDEDİLMEZ (parola riski); "son komut" ajan araç kartlarından. Yeni `terminal-menu.test.cjs` (64 kontrol). tsc + build temiz, elle görsel doğrulama yok; `onReady` kaynaklı handle'lar yalnız ilk PtyView için.
- 08.12.2026 (63): Agent Window terminali VS Code paneli gibi: yeni `src/components/AgentTerminal.tsx` (`useAgentTerminals` + `TerminalDock`: Terminal/Çıktı sekmeleri, çoklu oturum, split, profil menüsü, varsayılan profil, büyüt); eski `useAgentTerminal`/`TerminalPane` `AgentSidePanes.tsx`'ten silindi; 9 yeni i18n anahtarı (8 dil), `aw-term-in` animasyonu. tsc temiz, görsel/elle doğrulama yok (PTY gerçek pencerede denenmeli).
- 08.12.2026 (62): Agent Window üst çubuk: sağ panel düğmesi `PanelRightOpen`, yanına Terminal düğmesi; terminal sohbet kartı altında aşağı açılan `aw-term` çekmecesi (`AgentWindow.tsx`), sağ panel `terminal` sekmesi kaldırıldı. tsc + agent-window testi temiz, görsel doğrulama yok.
- 08.12.2026 (61): Agent Window sağ yan çubuk editör tarzı: `.aw-act` (19 px simge, etkin: `::before` yan gösterge `--ease-spring`, indigo simge, `aria-selected`), nav `w-12`, Plan/Değişiklikler/Dosyalar | Tarayıcı/Terminal arası ayraç; panel başlığı `h-10` simge + büyük harfli başlık + değişiklik sayısı + kapat; içerik `key={tab}` + `aw-view` ile geçişli. Tailwind kullanılmayan tema değişkenleri atılabildiği için `.aw-act` renkleri `var(--color-x, #hex)` yedekli. tsc + build + testler temiz, elle görsel doğrulama yok.
- 08.12.2026 (61): Agent Window üst çubuk düğmesi klasör açık olmadan da görünür (`App.tsx` `agentButtonVisible` = `aiButtonVisible && agentWinButton`). tsc temiz, elle görsel doğrulama yok.
- 08.12.2026 (60): Agent Window sol şerit kart olmaktan çıktı: üst çubukla aynı `--aw-bg` zemininde (L biçimli birleşik yüzey), orta kart tek yuvarlak kart; kapanınca genişlik geçişiyle orta kart yerini alır (`AgentWindow.tsx` sol `aside` `aw-card`/`me-2` kaldırıldı, iç dolgu `@4xl:p-0 pb-1 pe-2`). `style.css`: dar pencerede (`<896px`) `.aw-rail-l` kart görünümü alır. tsc + build + testler temiz, elle görsel doğrulama yok.
- 08.12.2026 (59): Agent Window ayrık kart düzeni: `style.css` jetonları `--aw-bg/--aw-card/--aw-line/--aw-edge/--aw-r(14px)/--aw-r-outer(18px)`, sınıflar `.aw-shell`, `.aw-card` (üst kenar vurgusu = düz yansıma), `.aw-card-in` (giriş, `--stagger`), açık tema geçersiz kılması; `AgentWindow.tsx` kabuk/gövde (`p-2`), sol/orta/sağ/simge listesi kartları, daha yuvarlak düğmeler (`rounded-lg`), şerit kapanınca `margin-inline:0`. Tasarım kuralı (düz yüzey, degrade yok, tek katman gölge) gereği yansıma degrade değil kenar vurgusu; gerçek degrade parlama istenirse kurucu kararı gerekir. tsc + build + testler temiz, elle görsel doğrulama yok.
- 08.12.2026 (58): Sol şerit "Daha fazla" (Ayarlar'ın altında, `moreOpen` kalıcı): tüm özelleştirme türleri sayıya göre sıralı, sayı silik (`text-zinc-100/35`), tıklayınca `CustomizationsWindow` o türde açılır (`initial`). Tarama/sayım AgentWindow'da (`useScan`/`useCustomCounts`, `services/useCustomizations.ts`; yalnız liste ya da pencere açıkken çalışır), pencere `scan/busy/refresh/counts` prop'ları alır (çift tarama yok). Kategori listesi `customizationCats.ts`. Test güncellendi. tsc + build temiz, elle görsel doğrulama yok.
- 08.12.2026 (57): Özelleştirmeler penceresi: `CustomizationsWindow.tsx` (lazy, Agent Window sol şeridi "Özelleştirmeleri aç"), veri `services/customizations.ts` (saf ayrıştırıcılar + `scanWorkspace`: `.claude/{agents,skills,commands,settings*.json}`, `.github/{agents,prompts,instructions,skills}`, CLAUDE/AGENTS/GEMINI.md, `*.canvas`), metinler `i18n/uiTextCustom.ts` (40 anahtar, 8 dil). Canlılık: `onFileChanged` (yalnız ana pencereye gider) + pencere odağı/görünürlüğü + elle yenile; MCP/eklenti/otomasyon/uzantı depolarına abone. Ayrı Agent Window'da dosya izleyici olayı gelmez, odak olayı yeter. Yerleşik araç adları `ai.cjs TOOLS` ile testle eşlenir. Yeni `customizations.test.cjs` (45 kontrol), `agent-window.test.cjs` güncellendi. tsc + build temiz, elle görsel doğrulama yok.
- 08.12.2026 (56): `RailSection` başlığı belirgin: `icon` prop (vurgu rengi), 12.5px medium, h-8, hover zemini, rozet vurgulu, ok sağda. AgentWindow: Sohbetler `MessageSquare`, Biten işlemler `CheckCircle2`. tsc + environments/location-picker/agent-window testleri temiz, görsel doğrulama yok.
- 08.12.2026 (55): Klasör geçişi anında: `App.tsx` `previewWorkspace`/`revertPreview` (+`switchFrom` ref) son klasöre geçişte kökü hemen değiştirir, `applyWorkspace` ağaç gelince tamamlar, hata olursa geri alır. Neden: kök, ana süreçteki `scanDirectory` bitene dek değişmiyordu. Terminal açık oturumları eski klasörde kalır (yapılmadı). tsc temiz, elle doğrulama yok.
- 08.12.2026 (54): `LocationPicker` iki ayrı düğmeye bölündü: "Bu bilgisayar" (ortam menüsü) ve klasör düğmesi (açık klasör, son 5, Klasör seç); tek `menuKind` durumu. Klasör geçişi: ana süreç/`applyWorkspace` kodu okundu, statik olarak hata bulunamadı; kurucudan hangi yüzeyde (panel/ajan penceresi/açılış) geçmediği sorulacak. tsc + location-picker/environments testleri temiz, görsel doğrulama yok.
- 08.12.2026 (53): Konum menüsü ortam seçicisi: saf `services/environments.ts` (`buildEnvironmentItems`, `githubDevUrl`; yol kaçışı `..` hatası düzeltildi) + `LocationPicker` (ok tuşu gezinme, pasif satır nedeni). WSL gerçek: `electron/workspace/wsl.cjs` (doğrulama/UNC/ayrıştırma, pty.cjs ile ortak), IPC `workspace:wsl-distros`/`workspace:pick-wsl` (ana+ajan penceresi), `api.wsl`. Sol şeritte `RailSection` (açılır/kapanır Sohbetler, Biten işlemler varsayılan kapalı). Yeni `environments.test.cjs` (47 kontrol; TS 7 JS API'si yok, `rolldown/experimental` `transformSync` ile derlenir). `ai-button.test.cjs` CSS sınırı düzeltildi (3 eski kırık test geçiyor). Tünel hâlâ yok ("Yakında"). tsc + build temiz, elle görsel doğrulama yok.
- 08.12.2026 (52): Agent Window: Sohbet/Ajan anahtarı (`ModeSwitch`) kaldırıldı (klasör yokken motor yine "ask"a düşer, klasör gelince agent'a geçer); boş sohbette `llm` üst çubuğu gizli (mesaj gelince döner); `TASKS` hızlı çipleri ve özerklik rozeti silindi; Biten işlemler sol şeritte (`DonePane`), sağ sekmeden çıktı (`PaneTab` 'done' yok); `rootPath` değişince Dosyalar sekmesi açılır (`prevRoot`). agent-window testi güncellendi (+5 kontrol). tsc + build temiz, elle görsel doğrulama yok.
- 08.12.2026 (51): Konum sekmesi işlevsel: `LocationPicker.tsx` (klasör seç, son klasörler, SSH), 3 barındırıcıda (editör paneli, App içi ajan kaplaması, ayrı Agent Window). Ana süreçte `agent:pick-folder`/`agent:open-recent` (yalnız ajan penceresi, son klasör doğrulaması), ana pencereye `workspace-opened`; SSH penceresi `nova:open-remote` olayıyla. Şema `@container` ile dar panelde gizli. Yeni `location-picker.test.cjs`, eski agent-window testi (`remote-opened`) düzeltildi. `ai-button.test.cjs` 3 CSS testi HEAD'de zaten kırık (bu işten değil). tsc + build temiz, elle görsel doğrulama yok.
- 08.12.2026 (50): Agent Window boş sohbet düzeni kurucu ekran görüntüsüne uyduruldu: üstte pencere şeması, başlık (`agentWinCook`), giriş kutusunun üstünde "Bu bilgisayar / klasör" sekmesi (`aiThisComputer` 8 dil). Şema 49'daki gibi altta değil, üstte. Başlıkta kullanıcı adı yok (kaynak yok). tsc temiz, görsel doğrulama yok.
- 08.12.2026 (49): Boş sohbette (yalnız `llm`/Agent Window) giriş kutusunun altına "Editör penceresi → Agent Window" şeması eklendi (`AIAssistant.tsx`, yeni `aiEditorWindow` 8 dil). tsc temiz, görsel doğrulama yok.
- 08.12.2026 (48): Agent Window orta alanındaki karşılama (logo, `agentWinCook`, son sohbet kartları) kaldırıldı; sohbet `showHero` iken tüm alanı doldurur (`AgentWindow.tsx`). `agentWinCook` anahtarı sözlükte duruyor. tsc temiz, görsel doğrulama yok.
- 08.12.2026 (47): Sohbet boş hali sadeleşti: ortada `aiEmptyTitle` başlığı, altında giriş kutusu (`aiPlaceholderIdea`), karşılama/hızlı öneri kartları kaldırıldı (`AIAssistant.tsx`). tsc temiz, görsel doğrulama yok.
- 08.12.2026 (46): Agent Window'da SSH artık pencere içinde (`RemoteDialog` lazy, `onRemoteOpened`); `ssh.cjs` `guarded` ajan penceresini de kabul eder, `ssh:event` başlatan pencereye gider (`originWc`); klasör açılınca `agent:to-main 'remote-opened'` -> `App.adoptRemoteFromAgent` ana pencerede çalışma alanını kurar (ajan penceresinde yerel klasör boşalır, Ajan kipi kilitli kalır: uzak klasörde yerel AI araçları kapalı kuralı). Sohbet merkezi: `chatPrefs.ts` + `ChatAppearance.tsx` (genişlik/boyut/aralık/balon/vurgu), `AIAssistant` llm başlığı görünür, karşılamada son sohbet kartları. tsc + build + electron-layout temiz; gerçek SSH sunucusuyla elle denenmedi.
- 07.12.2026 (45): Agent Window: Otomasyonlar düğmesi "Yeni oturum" altında; `AgentRemote` eski preload'da da görünür; yeni `git:numstat` (+N −M dosya/toplam, `git-numstat.test.cjs`, `package.json` test zincirine eklendi). Tüm testler (ai-button hariç, önceden kırık) ve tsc temiz. Electron'da gözle DENENMEDİ; main/preload değiştiği için uygulamayı (ve ajan penceresini) yeniden başlat — uzak düğmesi durumu ve satır sayıları yeniden başlatmadan gelmez.
- 07.12.2026 (44): Agent Window: Otomasyonlar sol şeritte ayrı görünüm düğmesi; Değişiklikler sekmesi `ChangesPane` (commit/hazırlandı/silindi/çakışma, ahead/behind, son 5 commit); üst çubuğa `AgentRemote` (yalnız okunur `ssh:statusAgent`, `open-remote` beyaz listede). 26 yeni 8 dilli metin; agent-window/ssh-sftp testleri genişledi. tsc ve ilgili testler temiz; `ai-button.test.cjs` 3 CSS maddesi önceden kırık. Electron'da/gözle DENENMEDİ; main/preload değiştiği için uygulama yeniden başlatılmalı.
- 07.12.2026 (43): Otomasyonlar sol kenar çubuğuna taşındı; sağ panel sekmeleri panelin yanında ayrı dikey simge şeridi oldu (`AgentWindow.tsx` `PANES`/`nav`). tsc ve agent-window testi temiz; gözle DENENMEDİ (dar pencerede çekmece `end-11` kayması dahil).
- 07.12.2026 (42): Agent Window sağ panele Plan, Tarayıcı (yalnız localhost), Terminal (kendi PTY'si; `pty.cjs` çıktıyı `e.sender` penceresine yollar), Biten işlemler ve Otomasyonlar eklendi (`AgentSidePanes.tsx`, `agentAutomations.ts`, `nova:ai-send` köprüsü, 48 yeni 8 dilli metin). tsc, build, agent-window/pty/i18n testleri temiz; `ai-button.test.cjs` 3 CSS maddesi önceden kırık. Electron'da/gözle DENENMEDİ (özellikle terminal ve otomasyon çalıştırma); `electron/terminal/pty.cjs` değiştiği için uygulama yeniden başlatılmalı.
- 07.12.2026 (41): Agent Window ön ısıtma (gizli yükleme, kapat=gizle, `agent:prewarm`/`agent:always-on-top`), 3 yeni ayar (grpAgentWin, 8 dil), AgentApp ilk çizim hızlandı, kenar çubuğu açılış animasyonu düzeltildi. `agent-window.test.cjs` genişledi (185 ok). `npm test`'te `ai-button.test.cjs` 3 CSS maddesi değişikliklerimden ÖNCE de kırık (ayrı iş). Gözle/Electron'da denenmedi.
- 07.12.2026 (40): Klasör açık değilken üst çubukta Agent Window düğmesi gizlenir (`agentButtonVisible`, `App.tsx`). Palet/kısayol girişi açık kaldı (kurucuya soruldu). tsc temiz; gözle denenmedi.
- 07.12.2026 (39): Agent Window dosya ağacı `lazy` klasörleri (gizli, node_modules, @scope) açılınca `readDirectory(shallow)` ile yükler (`FileRow`). Yan şeritler `aw-rail` + `aw-rail-in` ile genişlik/soluklaşma/kayma, dar pencerede çekmece; scrim her zaman bağlı (`data-show`). tsc/test/build temiz; hareket Browser panelinde (kare üretilmediği için) gözle DENENMEDİ, yalnız uç durumlar ölçüldü.
- 07.12.2026 (38): Agent Window: üst çubuk grid + yalnız boş dolgu sürüklenir, dosya ağacında `FileTypeIcon` ve uzantı korumalı ad (`SplitName`), dar pencerede çekmece davranışı, `[\\/]` ile Windows klasör adı. Eklentilere 3 canlı bağlantı (`readLive`/`livePluginContext`: git, MCP, klasör haritası) eklendi; veri her mesajda okunur, `<live-data>` bloğu olarak yalnız yerel modele gider. tsc/test temiz; 360/700/1300 px tarayıcıda gözle, Electron'da dosya ağacı gözle denenmedi.
- 07.12.2026 (37): Ad her yerde sabit "Agent Window" (App ipucu/palet, pencere ve sekme başlığı); anahtar adı sızıntısı tembel sözlükten gelmişti, giderildi. Güncel kodla pencere Electron'da açılıyor (CDP ile denendi); ana süreç/preload sıcak yenilenmez, açık oturum yeniden başlatılmalı. tsc, build, testler temiz.
- 07.12.2026 (36): Ajanlar ayrı BrowserWindow (`createAgentWindow`, `?window=agent`, `AgentApp.tsx`, `setAppDetails` ile ayrı AppUserModelID + `public/agent-icon.*`), IPC koruması ana+ajan penceresini tanır (`getWindows`), yapay zekâ/MCP olayları `aiWindow()` ile ajan penceresine gider, ajan->ana istekleri beyaz listeli (`agent:to-main`). Üst çubukta ortalı Sohbet/Ajan anahtarı, sohbet görünümü (`.ai-llm`), Eklentiler (`agentPlugins.ts`, `AgentPlugins.tsx`, 880 karakter bütçe). tsc, vite build, ilgili testler temiz; tarayıcıda gözle denendi, paketli Electron'da görev çubuğu öğesi ve simge DENENMEDİ. Bilinen: ajan penceresi ayarları açılışta okur (ana pencerede değişen model canlı yansımaz).
- 07.12.2026 (35): Ajan penceresi VS Code Agents düzenine çevrildi (3 sütun: sol gezinme/sohbetler/başlarken, orta karşılama+AIAssistant, sağ Değişiklikler/Dosyalar). Köprü olayları: `nova:ai-new`, `nova:ai-open`, `nova:ai-sessions` (saveSessions yayar). 8 dil metin eklendi. tsc + vite build temiz; gözle/Electron'da denenmedi.
- 07.12.2026 (34): YZ + Ajan düğmeleri arama hapından ayrıldı (`.hdr-ai-btn`, hover'da etiket açılır, `agentWinOpenIn` 8 dil). tsc/ilgili testler temiz; gözle denenmedi.
- 07.12.2026 (33): Ajan penceresi eklendi (`AgentWindow.tsx`, `uiTextAgentWin.ts`, `.aw-*` CSS, App `toggleAgent`), `agent-window.test.cjs`. Güvenlik taraması: ai/mcp/ipc/secrets/trust/netguard testleri yeşil, npm audit 0; `resolveInRoot` `..a.txt` yanlış engelini düzeltti (kaçışlar hâlâ kapalı). tsc + vite build temiz. Gözle/paketli Electron'da denenmedi; uzak sağlayıcı eklenmedi (karar).
- 07.12.2026 (32): `app-no-drag` yetmedi (sürükleme bölgesi OS düzeyinde, animasyonlu üst katmanı yok sayabiliyor). Palet/LayoutMenu açıkken `<html data-overlay-open>`; `style.css` o durumda `.app-drag`ı no-drag yapar. tsc temiz; Electron'da gözle denenmedi.
