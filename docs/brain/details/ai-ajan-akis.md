---
type: ayrinti
parent: ai-assistant
purpose: Ajan akışı (7. iş yükü, 2. dilim): araç sonucu önbelleği, tek adım kipi, doğrulama kapısı, oturum izinleri
status: güncel
---
# AI asistanı: ajan akışı

> Üst aksiyon: [[actions/ai-assistant|ai-assistant]]. Güvenlik katmanı: [[ai-ajan-guvenligi]]. Liste: [[is-yuku-7-tur]] G5, G8, G17, G62.

Kod: `electron/ai/agent-flow.cjs` (saf) + `ai-tools.cjs` (`runTool` sarmalayıcısı) + `ai.cjs` (döngü). Test: `scripts/tests/agent-flow.test.cjs` (gerçek `ai:run` döngüsü, sahte OpenAI-uyumlu SSE modeli).

## Araç sonucu önbelleği (G62)
`read_file`, `list_dir`, `search_text` sonuçları çalıştırma boyunca önbelleğe alınır (en çok 100). `read_file`/`list_dir` anahtarına dosyanın mtime+boyutu girer: dışarıdan değişen dosya eski içerikle yanıtlanmaz. Yazma, komut ve MCP çağrısı (finally) önbelleği temizler; hata/istisna sonuçları kaydedilmez. Amaç: aynı dosyayı tekrar okuyan küçük modellerde token ve süre tasarrufu. Veri yalnız bellekte, çalıştırma bitince gider.

## Tek adım kipi (G8)
Ayar `aiAgentStepMode` (varsayılan kapalı). Açıksa her araç turundan sonra onay kartı (`tool: 'step'`) çalışan araçların kısa listesini gösterir; ret ajanı durdurur ("Tek adım kipinde durdurdun"), onay sonraki model çağrısına geçer. Mevcut onay altyapısı kullanılır.

## Doğrulama kapısı (G5)
Ayar `aiAgentVerify` (varsayılan **kapalı**; komut çalıştırır). Ajan dosya değiştirip bitirmek istediğinde projenin kendi komutları bulunur (`detectVerifyCommands`): `package.json`'da tanımlı `typecheck`/`type-check`/`lint`/`test` betikleri → `npm run <ad>` (en çok 3), yoksa `tsconfig.json` → `npx tsc --noEmit`; Cargo/go/pytest işaret dosyaları → `cargo check` / `go vet ./...` / `pytest`. Komutlar **otonom izin listesiyle sınırlıdır** (bilinmeyen komut üretilmez) ve `runTool('run_command')` üzerinden çalışır: onay, güven, profil ve risk kuralları aynıdır; kullanıcı komutu reddederse doğrulama sessizce atlanır. Geçerse ek model çağrısı yapılmadan "✓ Doğrulama geçti" yazılır; başarısızsa çıktı modele verilir (en çok 2 tur), hâlâ başarısızsa "doğrulanamadı, kendin kontrol et" denir. Danış (salt okunur) profilinde çalışmaz.

## Oturum izinleri (G17)
Düzenleme araçları (`write_file`, `replace_in_file`, `edit_lines`) için onay kartında "Bu oturumda bu aracı hep onayla" düğmesi; izin yalnız bellekte, sohbet oturumu + araç başına (sunucu adı sabit `nova`), **komutlara asla verilmez** ve risk/gizli bilgi etiketi taşıyan çağrılarda geçmez (ana süreç `risk` alanı ekler). Paneldeki "Oturum izinleri" satırı etkin izinleri listeler, tek tıkla geri alır; sohbet silinince izinler düşer.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[is-yuku-7-tur-sohbet-git-olcum]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Ret gerekçesi (G12, kısmi)
Düzenleme onay kartında **Reddet + neden**: kullanıcı kısa bir gerekçe yazar (en çok 300 karakter; denetim karakterleri atılır, `cleanReason`). `ai:approve` 4. argüman olarak alır, yalnız ret kararında saklar; araç sonucu `Kullanıcı reddetti. Gerekçe (kullanıcı): …` olarak modele döner, ajan aynı değişikliği tekrarlamaz. Kabulde gerekçe yok sayılır. Gerekçe yalnız kullanıcının yerel modeline gider. Satır/parça bazlı kabul (`ApprovalLines`) ve oturum izni zaten vardı; dosyalar arası "değişiklik seti" toplu görünümü (G12'nin kalanı) açık.

## Değişen dosya rozetleri (G65)
Ana süreç `done` olayında `changed` listesini yollar; `src/services/agentTouched.ts` (bellek içi, en çok 200 yol, ayraç/harf duyarsız) son turun kümesini tutar. Gezginde o dosyalar mor noktayla işaretlenir; sohbetin altında **N dosya değişti · sıradakini incele** çubuğu her tıklamada sıradaki dosyayı açar (döngüsel), X rozetleri temizler. Diske yazılmaz, yeni IPC yok. Test: `agent-touched.test.cjs`. Sekme rozeti açık.

## Hazır görev şablonları (G6, 25.12.2026)
Klasör açıkken `/` seçicisinde `/task-fix`, `/task-test`, `/task-refactor`, `/task-docs`, `/task-deps` (+ isteğe bağlı açıklama: `/task-fix giriş sayfası çöküyor`). `taskTemplates.ts` ön yönergeyi kurar (en küçük değişiklik, ilgisiz dosyaya dokunma, gizli dosyaları okuma/yazma, kullanıcının dilinde yanıt) ve fix/test/refactor için **doğrulama adımı** ekler: projede zaten var olan typecheck/lint/test komutlarını çalıştır, komut uydurma, sonucu dürüstçe bildir. `/task-deps` yalnız **analiz**: bir şey kurmaz, ağ komutu çalıştırmaz. Hepsi `askAssistant(…, 'agent')` ile ajan kipinde gider; onay, izin profili ve sır bekçisi aynen geçerli. Adlar `RESERVED`: kullanıcı şablonu bunları ezemez. Kullanıcının kendi şablonları zaten `.nova/commands/*.md` (özel komutlar, `{{args}}`/`{{ad:varsayılan}}`). Açıklama yoksa açık dosya adı (gizli değilse) ipucu olur. Test: `task-templates.test.cjs`.

## Görev panosu (G1, 25.12.2026)
`/plan` yanıtı artık canlı pano (`PlanApproval.tsx`, saf mantık `agentPlan.ts`): onaydan önce adım **ekle/sil/yukarı-aşağı taşı** (en çok 20 adım, 300 karakter, satır sonu tek satıra iner). Uygulama istemi düzenlenmiş sırayı izler ve ajandan her adımın ardından tek başına bir satır ister: `STEP n: done` ya da `STEP n: blocked - neden`. Pano plandan sonraki ajan yanıtlarını (`followText`) `parseProgress` ile okuyup her adımı **yapılacak / sürüyor / bitti / engelli / atlandı** gösterir (çalışırken ilk bitmemiş adım "sürüyor"; ajan durunca "sürüyor" kalmaz). Satır başında olmayan ya da bilinmeyen numaralı işaretler sayılmaz. Yeni IPC/yetki yok; uygulama adımları normal onay kurallarına tabidir. Açık: adıma tıklayınca ilgili dosya/komut çıktısına gitme; pano yalnız `/plan` ile gelen adımları izler. Test: `plan-board.test.cjs`.

## Döngü bekçisi (27.12.2026)
Gerçek `qwen2.5-coder:7b` denemesinde model hata/uyarı metnini okuyup aynı `debug_inspect` çağrısını tekrarladı. `agent-flow.cjs` `createLoopGuard(3)`: aynı araç + aynı girdi + birebir aynı çıktı 2 kez görüldüyse 3. çağrı **çalıştırılmaz** (onay penceresi de açılmaz), model TR+EN yönlendirmeyle farklı yaklaşıma çağrılır; dosya yazan araç ya da etkisi olan komut (`[komut etkisi]`) sayaçları sıfırlar. Engel `isError` sayıldığından mevcut `createFailureTracker` (`req.maxRepeat`, varsayılan 3) tekrar sürerse ajanı `repeatFail` mesajıyla (8 dil) durdurur. Test: `agent-flow.test.cjs`.

## Sohbet özellikleri (taşındı)
Ayrıntı: [[ai-sohbet-ozellikleri]] (JSON dışa/içe aktarma, düşünme izi, sesli okuma, düzenle/yeniden üret, yer imleri, kullanım istatistikleri, çökme günlüğü, dallar, uzun sohbet özeti, commit geçmişi Q&A, bağlam seçici, proje hafızası).
