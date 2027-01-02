---
action: audit
purpose: Sürekli denetim: güvenlik açıkları, performans kayıpları, hatalar, arayüz ve özellik eksikleri
reads: [BRAIN, AUDIT, BACKLOG, security-kvkk]
writes: [BACKLOG, DECISIONS, AGENT]
watches: [scripts/doctor.mjs, scripts/audit-scan.mjs, scripts/release-verify.mjs]
enforcedBy: [scripts/tests/doctor.test.cjs, scripts/tests/ozellik-listesi.test.cjs, scripts/tests/lint.test.cjs, scripts/tests/coverage-report.test.cjs, scripts/tests/type-escapes.test.cjs, scripts/tests/syncserver-docsize.test.cjs, scripts/tests/sbom.test.cjs, scripts/tests/audit.test.cjs, scripts/tests/obsidian.test.cjs, scripts/tests/session-restore.test.cjs, scripts/tests/accept-review.test.cjs, scripts/tests/release-verify.test.cjs]
triggers: ["denetim", "tara", "zaafiyet", "güvenlik açığı", "performans", "bugfix", "audit"]
type: aksiyon
status: güncel
---
# Aksiyon: Sürekli denetim

## Üç katman
| Katman | Ne yapar | Ne zaman | Çıktı |
|---|---|---|---|
| Otomatik sezgisel tarama | `scripts/audit-scan.mjs` (`npm run audit`): webPreferences, eval, ham HTML, `openExternal`, exec enjeksiyonu, TLS, sır benzeri değer, CSP, preload kanal sızıntısı, eager `require`, senkron fs, dinleyici/interval sızıntısı, büyük dosya, boş catch, TODO, `any`, sabit ms, sabit metin, etiketsiz düğme | Her Claude turu sonunda ([[brain-maintenance]] ile aynı yerde, `scripts/auto-commit.mjs`), CI'da her push/PR (`npm run audit:check`) ve `security.yml` içinde haftalık/her push | [[brain/AUDIT|AUDIT]] + `docs/brain/audit-baseline.json` |
| Sürekli izleme | `health-monitor.yml`: açık, eğilim, servis sağlığı, tek issue | Her 6 saatte | [[monitoring]] |
| Bağımlılık ve kod taraması | `npm audit`, CodeQL, gitleaks, dependency review | CI ([[ci-cd]]) | Actions çıktısı |
| Derin (ajan/elle) tarama | Güvenlik, performans, hata/arayüz/özellik için ayrıntılı inceleme; yalnız kodda doğrulanan bulgular | Büyük özellikten sonra veya ayda bir; "denetim yap" denince | [[BACKLOG]] |

## Kurallar
- [[brain/AUDIT|AUDIT]] otomatiktir, elle düzenlenmez. Sezgisel (regex) olduğu için yanlış pozitif olabilir; gerçek ve doğrulanmış bulgu [[BACKLOG]]'a yazılır.
- `audit:check`, **temel çizgiye göre yeni** yüksek/kritik bulgu çıkarsa CI'ı durdurur. Bilinçli kabul edilen bulgu için neden [[DECISIONS]]'a yazılır, sonra `npm run audit` ile temel çizgi güncellenir.
- Bir bulgu giderilince [[BACKLOG]] satırı `Durum: giderildi (tarih, sürüm)` olur; silinmez, ay sonunda arşive düşer.
- Yeni tarama kuralı = `scripts/audit-scan.mjs` içine `rule(...)` satırı; bu dosyadaki tabloyu güncelle.
- **Gürültü azaltma (14.12.2026):** `PERF-LS-WRITE` yalnız sık tetiklenen yolda (effect/işaretçi/giriş/kaydırma, yakında zamanlayıcı yok), `PERF-SYNC-FS` `existsSync` hariç; `SEC-OPENEXT` dosyada `safeHttpsUrl` yoksa, `SEC-IPC-NOEVT` `ipc-guard` kurulu değilse bildirir. Düşük performans bulgusu 116 → 66.
- **Doğrulanmış yanlış pozitif** (14.12.2026): kodda elle doğrulanan bulgu `audit-scan.mjs` içindeki `VERIFIED` listesine `{ id, file, on, why }` ile eklenir; gizlenmez, raporun "Doğrulanmış yanlış pozitifler" bölümünde gerekçesiyle durur ve sayıma girmez. Aynı dosyada başka kural yine görünür. Gerekçesiz giriş eklenmez.
- Rapor değer/sır içermez, yalnız `dosya:satır` verir. Gerçek üye verisi ile çalışma ([[security-kvkk]]).

## Açık yönler
- `App.tsx` (2722 satır, 15.12.2026) bölünmeye devam: `menusRaw` + komut paleti `src/services/appMenus.ts` içine (`buildAppMenus`, `buildPaletteCommands`), oturum kalıcılığı `src/services/useSessionPersistence.ts` içine taşındı (gövde aynı; `tsc` + 121 test + paketli açılış denetimi geçti, geri yükleme akışı o gün elle denenmedi; 16.12.2026'da `session-restore.test.cjs` ile otomatik sınandı: React kancaları taklitle değiştirilip gerçek `restoreSession`/`persistSession`/`dismissRestore` 19 denetimle çalışır). Kapanış denetimi (`onCloseRequest`) `askUnsaved`/`handleSaveFileRef`'e bağlı olduğundan App'te kaldı. Kural: her adımda `tsc` + tam test + elle açılış denemesi.
- Açılış sözlüklerini dile göre bölmek (7/8 kullanılmıyor, ~100 KB gzip): **bilinçli ertelendi (15.12.2026, [[DECISIONS]])**: masaüstünde ayrıştırma ~10–15 ms (açılış ~277 ms), kazanç yalnız web indirme boyutunda; web ana kanal olursa yeniden aç.

## Derin tarama nasıl yapılır
1. Güvenlik: IPC yol doğrulama, komut enjeksiyonu, BrowserWindow ayarları, CSP, preload yüzeyi, token saklama, güncelleme bütünlüğü, VSIX zip-slip, Preview sandbox, sync sunucusu kimlik doğrulaması, AI'ya giden veri (KVKK).
2. Performans: açılış (ana süreç senkron işler, tembel yükleme, paket bölme), kapanış (alt süreç temizliği), editör etkileşimi (her tuşta iş, debounce, gereksiz render), ayarlar (tüm uygulamanın yeniden render olması), dosya ağacı/watcher/arama, bellek sızıntısı.
3. Hata, arayüz, özellik: yarış koşulları, veri kaybı, i18n boşlukları, erişilebilirlik, [[ui-design]] kural ihlalleri, VS Code'a göre eksik özellikler, test boşlukları.
4. Bulguları önem sırasıyla [[BACKLOG]]'a yaz (kimlik, önem, dosya:satır, sorun, çözüm, durum).

## Betik/sunucu path-injection kuralı ve IPC girdi raporu (16.12.2026)
- **`SEC-SRV-PATH`** (`audit-scan.mjs`, yüksek): `server/` ve `scripts/` altında `req.url`'den türeyen değişken `join/resolve/normalize`'a girerse bildirir (CodeQL `js/path-injection`; olay: `render-bench.mjs` 3 uyarı). Doğru kalıp: dizini önceden tarayıp URL→dosya tablosundan sunmak (`indexDir`). Dize sabitleri değişken sayılmaz; kendi test dosyası taranmaz. Test: `audit.test.cjs`.
- **`npm run ipc:girdi`** (`scripts/ipc-input-report.mjs`, yalnız rapor, çıkış 0): 210 `ipcMain.handle` için argüman var mı, gövdede doğrulama işareti var mı, yol adlı argüman yol doğrulayıcısına (`isValidPath`, `guard`, `writable`, `safeRelPaths`, `cleanPosix`…) giriyor mu. İlk koşu: 24 aday, 2'ye indi, ikisi de elle okundu ve doğrulanıyor (`ssh:browse/open` → `cleanPosix`); **gerçek bir yol doğrulama açığı bulunmadı.** Sezgiseldir: işaretsiz = aday, açık değil; `guard(...)` sarmalı işleyicilerde ilk argüman (`repoPath`) listeye girmez. Test: `ipc-input-report.test.cjs`.
- Ders: `-->` için `replace(/-->/g, "")` yetmez (`--!>`); `<`/`>` tümden atılır (`durum-add.mjs`, CodeQL `js/bad-tag-filter`, 16.12.2026). Bu uyarı birleşme sonrası `main` taramasında çıktı ve sağlık izleme issue açtı (#470).

## İlk imzalı sürüm doğrulandı (21.12.2026)
v1.33.2: `gh attestation verify <dosya> -R orayyilmaz16/NovaCode-Studio` Windows kurulum dosyası ve `sbom.cdx.json` için geçti (iş akışı `ci-cd.yml@refs/heads/main`, yayıncı GitHub OIDC, şeffaflık kaydı var); bir bayt eklenmiş kopya reddedildi. İmzalanan küme: `.exe .dmg .zip .AppImage .deb` ve SBOM; `latest*.yml` ve `.blockmap` dosyaları imzasızdır (404 beklenen).

## plist açığı ve otopilot sınırı (22.12.2026)
Yeni bildirim (GHSA-rwwr-mcmf-whxp) `plist` 3.x için yama sunmadı; bağımlılık otopilotu "elle müdahale" issue'su açtı (yalnız aynı major içindeki yamaları uygular). Elle çözüm `overrides` (kararlar: 22.12.2026). Yeni alt-bağımlılık açıklarında önce `npm ls <paket>` ile kimin çektiğine bak, açık yalnız derleme zincirindeyse override + paketleme denemesi yeterli.

## Yayın imzası doğrulaması (22.12.2026)
- `scripts/release-verify.mjs vX.Y.Z`: Release'teki kurulum dosyalarını (`.exe .dmg .zip .AppImage .deb`) ve `sbom.cdx.json`'u indirip `gh attestation verify` ile sınar; `latest*.yml` ve `.blockmap` bilerek imzasızdır, atlanır. Etiket `^v\d+\.\d+\.\d+$` ile sınırlıdır (komut enjeksiyonu yok), dosya başına 8 dk sınır.
- `ci-cd.yml` `verify-release` işi Release çıktıktan sonra çalışır, sürümü **engellemez**; başarısızlıkta "Yayın imzası doğrulanamadı: vX.Y.Z" başlıklı tek issue açar ya da yorum ekler. Test: `scripts/tests/release-verify.test.cjs` (saf işlevler; ağ kısmı CI'da).

## `npm run doctor` (GD2, 01.01.2027)
Geliştirme ortamı denetimi: Node sürümü (`engines`), npm, git, `node_modules` ve eksik paketler, Electron ikilisi, `dist/`, `127.0.0.1:5173` boş mu, Git'in izlediği gizli dosya adı (`.env*`, anahtar, `.pem` vb.; örnek/şablon hariç). Yalnız okur, ağa çıkmaz, **gizli dosya içeriği okunmaz/yazılmaz** (yalnız ad). Hata varsa çıkış kodu 1, yalnız uyarıda 0. Test: `doctor.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[docs/brain/AUDIT|AUDIT]] · [[BACKLOG]] · [[security-kvkk]]
- **Yazar:** [[BACKLOG]] · [[DECISIONS]] · [[AGENT]]
- **Denetleyen testler:** `doctor.test.cjs`, `ozellik-listesi.test.cjs`, `lint.test.cjs`, `coverage-report.test.cjs`, `type-escapes.test.cjs`, `syncserver-docsize.test.cjs`, `sbom.test.cjs`, `audit.test.cjs`, `obsidian.test.cjs`, `session-restore.test.cjs`, `accept-review.test.cjs`, `release-verify.test.cjs`
- **İzlediği kod:** `scripts/doctor.mjs`, `scripts/audit-scan.mjs`, `scripts/release-verify.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[obsidian]] (test ×1) · [[wiki]] (test ×1)
- **Açık işler:** [[20270101-143307-p3-siralama-onerisi-6fe0|01.01.2027 · p3-siralama-onerisi]]: kurucu kararları OR1 (4 karar), B2, B5, B6, B9, C10. · [[20270101-063212-p1-turu-99b2|01.01.2027 · p1-turu]]: GV1 gizlilik panosu (ağ isteği ana bilgisayar günlüğü, kapsam sınırı açık yazılmalı); DL2… · [[20261231-145525-proje-e2-e4-80df|31.12.2026 · proje-e2-e4]]: kapsam alt süreç başlatıp ortamı temizleyen testleri görmüyor (sync-server %0 görünür). · [[20261231-143715-proje-dalga-5-40f3|31.12.2026 · proje-dalga-5]]: F2 açılış kapısı için ≥ 20 sürümlük veri birikmeli.
- **Son devir notları:** [[20270101-173559-liste-denetimi-2-1cbf|01.01.2027 · liste-denetimi-2]] · [[20270101-073745-gd2-doctor-d7bf|01.01.2027 · gd2-doctor]]
- **İlgili kararlar (tahmini):** [[DECISIONS#30.12.2026 — performans Performans turu ölçülmüş işler yapıldı, kazancı küçük olanlar yapılmadı|30.12.2026 — [performans  Performans turu: ölçülmüş işl…]] · [[DECISIONS#30.12.2026 — güvenlik harden-runner (izleme kipi) ve Trivy imaj taraması eklendi|30.12.2026 — [güvenlik  harden-runner (izleme kipi) ve …]] · [[DECISIONS#29.12.2026 — güvenlik CI/CD güvenlik sertleştirmesi zizmor, Scorecard, npm audit signatures (yeni araçlar)|29.12.2026 — [güvenlik  CI/CD güvenlik sertleştirmesi: …]] · [[DECISIONS#29.12.2026 — performans Bellek denetimi kapısı eklendi; ana süreç paketleme ve arama iş parçacığı ölçümle elendi|29.12.2026 — [performans  Bellek denetimi kapısı eklend…]] · [[karar-2026-12#29.12.2026 — sürüm auto-release changelog.d'yi de izler; performans denemeleri koda eklenmedi|29.12.2026 — [sürüm  auto-release changelog.d'yi de izl…]]
- **Son sürümler (tahmini):** [[v1.37.1]] · [[v1.37.0]] · [[v1.33.1]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

- **SEC-EVAL kabulü (18.12.2026):** `electron/dev/notebook-kernel.cjs` içindeki `eval`, JavaScript'te değil çekirdeğe gömülü Python metnindedir (hücrenin son ifadesinin değeri). `VERIFIED` listesine nedenle eklendi; sağlık izleme #486'daki "kabul edilmiş yüksek bulgu" uyarısı bu yüzden kalktı. `Q-ANY` (fileOps) `TextKey` tipiyle giderildi.

## Kabul listesi yeniden incelemesi (18.12.2026)
`audit-scan.mjs` içindeki `VERIFIED` ve `scripts/ipc-reviewed.json` (`_inceleme` tarihi) kayıtları **180 günde bir** yeniden incelenir: `vault-lib.mjs` `dueForReview` eski, tarihsiz ya da bozuk tarihli kaydı AUDIT.md "Kabul listesi yeniden inceleme" satırına düşürür (SessionStart'ta görünür). Yeniden incelenen kaydın tarihi güncellenir; gerekçesi artık geçerli değilse kayıt silinir. Test: `accept-review.test.cjs`. Sürüm kapısı değil bilgi satırıdır (tarihe bağlı CI kırılması olmasın).

## Kabul kaydı inceleyeni (21.12.2026)
- AUDIT "Kasa sağlığı" ilk satırı sağlık skorudur (0-100, tavanlı cezalar; ayrıntı: [[obsidian]]). Kabul listesindeki 16 kayıt 22.12.2026'da kurucu onayına geçti.
- Her `VERIFIED` kaydı `by: "agent"` (oturum incelemesi) ya da `by: "kurucu"` (kurucu onayı) taşır; AUDIT "Kasa sağlığı" bunu sayar. Agent incelemesi kurucu onayı yerine geçmez; kurucu gözden geçirince kayıt `by: "kurucu"` yapılır. Test: `accept-review.test.cjs`.

## SBOM (21.12.2026)
- `npm run sbom` üretim bağımlılıklarının CycloneDX 1.5 SBOM'unu `sbom.cdx.json` dosyasına yazar (`npm sbom --omit dev`; `package-lock.json`'dan, ağ yok; çıktı `.gitignore`'da). Amaç: tedarik zinciri şeffaflığı, sürümde incelemek isteyenler için. Test: `sbom.test.cjs`.
- **Release'e ek dosya:** `release-desktop` işi `npm sbom --package-lock-only ...` ile `release/sbom.cdx.json` üretir ve Release'e ekler; adım `continue-on-error`'dır (SBOM düşerse sürüm engellenmez). Yerel betik de aynı komutu kullanır. **İmza (21.12.2026, kurucu onayıyla):** `release-desktop` işi, Release'ten önce kurulum dosyalarını ve `sbom.cdx.json`'u `actions/attest-build-provenance` (tam SHA'ya sabit) ile imzalar; `id-token`/`attestations` izni yalnız bu işte, adım `continue-on-error` (sürümü engellemez). Doğrulama: `gh attestation verify <dosya> -R orayyilmaz16/NovaCode-Studio`. KVKK/şeffaflık: kamu Sigstore kaydına dosya özeti, depo, iş akışı ve commit kimliği yazılır; kişisel veri yok. **İlk gerçek imza sonraki sürümde doğrulanmalı** (iş akışı yerelde sınanamaz).

## Tarama turu (26.12.2026)
- `npm audit` (üretim) 0 açık; `npm run audit`: güvenlik 0, performans orta 6 (yalnız büyük dosya: yapısal, ayrı iş), kalite orta 0. `shell:true` yalnız `qa-sweep.mjs`'te (sabit komutlar), `innerHTML`/`dangerouslySetInnerHTML` yok.
- `ipc:girdi` "yol doğrulayıcısı görünmeyen" 6 işleyici elle incelendi, **hepsi güvenli (yanlış pozitif)**: `git:worktreeAdd/Remove` (`validNewDir`/`removable` listeyle), `ssh:transferDrop` (mutlak yol süzgeci + onay penceresi), `extsb:search` (`NAME_RE`), `workspace:recent-forget` (yalnız listeden süzer), `viewer:copyPath` (katı JSON yol biçimi).
- **Gerçek bulgu giderildi:** `sync-server.mjs` oda başına toplam güncelleme sınırı yoktu; tek katılımcı 5 MB'lık iletilerle sunucu belleğini şişirebilirdi (F11 yorumları dâhil). `NOVA_SYNC_MAX_DOC_BYTES` (varsayılan 64 MB) aşılınca bağlantı 1009 ile kapanır. Test: `syncserver-docsize.test.cjs`.

## Büyük dosya bölme (26.12.2026)
`PERF-BIGFILE` (≥1200 satır) bulguları 6'dan 1'e indi; denetim raporu (`npm run audit`) ve bu not aynı veriyi gösterir.
- `FileTree.tsx` 1347→1153 (`fileTreeParts.tsx`: yardımcılar, simgeler, `NameInput`, `FileTreeProps`, saf `buildFileTree`), `GitPanel.tsx` 1250→1118 (`GitPanelParts.tsx`: `FileRow`, `Section`, sabitler), `AIAssistant.tsx` 1264→1111 (`AIAssistantParts.tsx`: mesaj/araç kartı parçaları). Dışa aktarımlar korunur (`normGitPath`, `FileTreeProps` yeniden dışa aktarılır).
- i18n: `uiTextTheme.ts` 1500→1150 ve `uiTextAi.ts` 1270→1181; **betiklerde/testlerde adı geçmeyen** anahtarlar `uiTextThemeMore.ts` / `uiTextAiMore.ts` dosyasına taşındı (eski dosya içe aktarır, `ThemeTextKey`/`AiTextKey` türleri More anahtarlarını da kapsar). Vite parçası aynı kalır (`i18n-theme`/`i18n-ai`), dil paketleri `*_TEXT` adıyla otomatik. Yeni More dosyası `i18n.test.cjs` listesine ve `brain.mjs` `readUiTexts`'e eklendi.
- **Kalan:** `App.tsx` (2007 satır; tavan 2030). Bölme ayrı dilimlerde sürer (`appMenus`, `useSessionPersistence` örneği).
- Kural: bölünen dosyanın yeni parçası bir aksiyonun `watches:` alanına eklenir (`watch-coverage` testi).

## App.tsx bölmesi (27.12.2026)
`App.tsx` 2006→1196 satır; `PERF-BIGFILE` bulgusu 0. JSX bölümleri `src/components/AppStatusBar|AppFloatingPanels|AppHeader|AppOverlays|AppEditorColumn|AppSidebar|AppRightPanels.tsx`, bağımsız efektler/`runSandboxed` `src/services/useAppEffects.ts` içinde; durum ve işleyiciler App'te kalır, parçalar prop alır (davranış aynı). `app-size.test.cjs` bütçesi 1200'e çekildi; App metnini arayan testler `scripts/tests/_app-src.cjs` (`appSource()`, `appLines()`) ile App + parçaları birlikte okur.
- Doğrulama: tsc, tam test, `npm run build`, `smoke:ui` + `smoke:matrix` (8 dil × 3 boyut) geçti. `render-bench` ölçümü %2–6 arttı (her ayrılan bileşen +1 render); tavan taban çizgisinin 1,5 katı, pay var.
- Çıkarma aracı (tek seferlik, depoda yok): TS derleyici API'siyle seçilen JSX aralığındaki serbest değişkenleri prop yapar. Ders: **satır numarası değil metin çapası** kullan (budama satırları kaydırır) ve mevcut dosya adının üzerine yazma (`AppDialogs.tsx` ezilip geri alındı).
