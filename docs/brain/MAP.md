---
tags: [harita]
type: harita
---
# Kasa haritası

> `scripts/vault.mjs` üretir (`npm run brain` / Stop hook); **elle düzenleme**. Her not bu haritadan en çok birkaç adımda erişilir; erişilemeyen yeni notlar en altta kendiliğinden listelenir. Kural: [[obsidian]].

## Beyin
- **Başla:** [[BRAIN]] · [[PROJECT]] · [[DECISIONS]] · [[BACKLOG]]
- **Üretilen:** [[STATE]] · [[LOG]] · [[docs/brain/AUDIT|AUDIT]] · [[VERSIONS]] · [[DOCKER]]
- **Anlamak için:** [[MIMARI]] · [[SOZLUK]] · [[ONBOARDING]]
- **Aksiyonlar:** 47 oyun kitabı, liste [[BRAIN]] içinde; kod → aksiyon: [[KOD-HARITASI]]; sürüm → aksiyon: [[SURUM-HARITASI]]
- **Kalite (QA):** [[CHARTERS]] · [[QA]] · [[SMOKE]] · [[SPRINTS]]

## Kök belgeler
- [README](../../README.md) · [[AGENT]] · [[CLAUDE]] · [[SECURITY]] · [[PRIVACY]] · [[CHANGELOG]]

## Kullanıcı belgeleri (wiki)
- **Türkçe:** [[Home]] · [[Kurulum]] · [[Yerel-Yapay-Zeka]] · [[Editor-ve-Gezgin]] · [[Terminal-ve-Calistirma]] · [[Git-ve-GitHub]] · [[Yapay-Zeka-Asistani]] · [[Kisayollar]] · [[Gizlilik-ve-Guvenlik]] · [[SSS]]
- **English:** [[Home-EN]] · [[Installation]] · [[Local-AI]] · [[Editor-and-Explorer]] · [[Terminal-and-Run]] · [[Git-and-GitHub]] · [[docs/wiki/AI-Assistant|AI-Assistant]] · [[docs/wiki/Shortcuts|Shortcuts]] · [[Privacy-and-Security]] · [[FAQ]]
- **Wiki çerçevesi:** [[_Sidebar]] · [[_Footer]]

## Sürüm ve devir
- **Sürümler:** [[VERSIONS]] · [[v1.44.0]] · [[v1.43.2]] · [[v1.43.1]] (tümü VERSIONS içinde, 120 sürüm)
- **Yayımlanmamış sürüm notları:** [[changelog.d/README|changelog.d]] · [[CHANGELOG]]
- **Devir notları:** [[durum.d/README|durum.d]] · [[AGENT]]

## Açık işler (devir notlarından)
- [[20261228-161526-kurulum-boyutu-51a8|28.12.2026 · kurulum-boyutu]]: yeni installMs gerçek makinede ölçülecek (önceki 24,6 sn); ilk güncellemede fark indirme normalden büyük olabilir (dosya düzeni değişti). SBOM yalnız ana süreç paketlerini listeler. → [[updates]]
- [[20261228-152128-beta-yalniz-beta-c15f|28.12.2026 · beta-yalniz-beta]]: ayarlardaki kanal açıklama metni (8 dil) bu davranışı henüz anlatmıyor; gerçek betada denenmedi. → [[updates]]
- [[20261228-141530-yenilikler-otomatik-0d3a|28.12.2026 · yenilikler-otomatik]]: beta.4 ile gerçek beta güncellemesinde (UpdateScreen arka plan indirmesi + pencere) kullanıcıda doğrulanacak. → [[updates]]
- [[20261228-140225-beta3-bulgulari-debc|28.12.2026 · beta3-bulgulari]]: beta.3'te Yenilikler rozeti/penceresi kullanıcıda görülmedi; rozetin çıkıp çıkmadığı ve pencerenin kendiliğinden açılması isteği kurucudan netleşecek. → [[updates]]
- [[20261228-105350-beta2-bulgulari-0c60|28.12.2026 · beta2-bulgulari]]: düzeltme yeni bir betayla (beta.3) kullanıcıda doğrulanacak; indirme hızı gerçek ağda ölçülmedi. → [[updates]]
- [[20261228-102004-guncelleme-gercek-deneme-2cb4|28.12.2026 · guncelleme-gercek-deneme]]: paketli uygulamayla gerçek NSIS kurulumu ve kurulum aralığı penceresinin gerçek kurulumda davranışı kullanıcının beta güncellemesiyle denenecek; Linux/macOS elle denenmedi. → [[updates]]
- [[20261228-085722-guncelleme-ekrani-622d|28.12.2026 · guncelleme-ekrani]]: editör kapanıp yeniden açılana kadarki kurulum aralığı hâlâ pencere göstermiyor (ayrı yardımcı pencere kararı bekliyor); ekran görsel olarak gerçek güncellemede denenmedi. → [[updates]]
- [[20261228-080927-surum-secici-2ad7|28.12.2026 · surum-secici]]: NSIS sessiz kurulumun eski sürüm üstüne yazması gerçek makinede denenmedi; denemek için yeni beta çıkar (onay ister). → [[updates]]
- [[20261228-073201-beta-istemcide-dogrulandi-b05f|28.12.2026 · beta-istemcide-dogrulandi]]: kararlı kanalın betayı görmediği denenmedi; beta/ssh-duzeltmeleri ve beta/guncelleme-denemesi dalları silinebilir (onay ister). → [[versioning]]
- [[20261228-053129-beta-kanali-ayar-hatasi-ca7e|28.12.2026 · beta-kanali-ayar-hatasi]]: 1.43.0 ve v1.43.1-beta.1 bu hatayı taşıyor; beta güncellemenin gerçek istemcide denenmesi için düzeltmeli kararlı 1.43.1'e geçip ardından yeni bir beta (beta.2) çıkarmak gerekir (onay ister). → [[versioning]]
- [[20261228-052029-beta-1-43-1-yayinda-70d9|28.12.2026 · beta-1-43-1-yayinda]]: Beta kanalından güncellemenin gerçek istemcide (Ayarlar → Güncelle) denenmesi; kararlı kanalın betayı görmediğinin doğrulanması; deneme bitince beta dalı silinir. → [[versioning]]
- [[20261227-192005-github-giris-denendi-fa6d|27.12.2026 · github-giris-denendi]]: beta/kararlı güncelleme kanalı gerçek istemcide denenmedi (beta ön sürümü onay ister). → [[git-github]]
- [[20261227-165259-ssh-deneme-bitti-522d|27.12.2026 · ssh-deneme-bitti]]: anahtar dosyası yöntemi gerçek makinede denenmedi. → [[remote-ssh]]
- [[20261227-164422-ssh-sftp-mesaj-efc5|27.12.2026 · ssh-sftp-mesaj]]: parola yöntemi ve bağlantı kopması sonuçları kullanıcıdan teyit bekliyor. → [[remote-ssh]]
- [[20261227-162839-ssh-ajan-hata-9a7c|27.12.2026 · ssh-ajan-hata]]: bağlantı kopması ve parola yöntemi gerçek makinede elle sınanmadı. → [[remote-ssh]]
- [[20261227-161702-ssh-gercek-deneme-5015|27.12.2026 · ssh-gercek-deneme]]: SFTP açılamayınca ayrı hata mesajı (8 dil); parola yöntemi, ajan kapalı hatası, bağlantı kopması elle sınanmadı. → [[remote-ssh]]
- [[20261227-082701-is-yuku-7-dilim-89-f82b|27.12.2026 · is-yuku-7-dilim-89]]: ajan penceresinin (ayrı BrowserWindow) arayüzü elle/DOM ile gezilmedi; model komutu bozarsa komut denetimleri atlanır. → [[qa-automation]]
- [[20261227-075318-is-yuku-7-dilim-88-e7f0|27.12.2026 · is-yuku-7-dilim-88]]: ajan penceresi arayüzünün 7B ile elle gezilmesi. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261227-073754-is-yuku-7-dilim-87-f04e|27.12.2026 · is-yuku-7-dilim-87]]: tam arayüzlü ajan penceresi 7B ile elle denenmedi; 7B aynı hatalı çağrıyı tekrarlayabiliyor (model sınırı). → [[debugging]]
- [[20261227-070751-is-yuku-7-dilim-86-093d|27.12.2026 · is-yuku-7-dilim-86]]: ajan akışları gerçek modelle denenemedi (yerel 0.5b model araç çağrısı kuramıyor); komut etkisi izleme yalnız git deposunda; Python'da değer yazma yok (bilinçli). → [[debugging]]
- [[20261227-064623-is-yuku-7-dilim-85b-57d6|27.12.2026 · is-yuku-7-dilim-85b]]: render-bench yerelde main'de de tavanı aşıyor (ortam farkı, CI'da denetlenir). → [[qa-automation]]
- [[20261227-053134-is-yuku-7-dilim-85-536c|27.12.2026 · is-yuku-7-dilim-85]]: e2e-live 'Dal karşılaştır' 10 denetimi main'de de başarısız (bölmeden önce de), kök neden araştırılıyor → [[docs/brain/actions/audit|audit]]
- [[20261226-195638-is-yuku-7-dilim-84-0686|26.12.2026 · is-yuku-7-dilim-84]]: App.tsx (2007 satır) bölünmedi; bölünen arayüzler gerçek uygulamada elle gezilmedi. → [[docs/brain/actions/audit|audit]]
- [[20261226-193911-is-yuku-7-dilim-83-2368|26.12.2026 · is-yuku-7-dilim-83]]: büyük dosya bölme (App/AIAssistant/FileTree/GitPanel) yapısal iş olarak sürüyor. → [[docs/brain/actions/audit|audit]]
- [[20261226-192636-is-yuku-7-dilim-82-10f1|26.12.2026 · is-yuku-7-dilim-82]]: sunucu istemci davranışını zorlayamaz (yorum şişirme); gerçek iki istemciyle elle denenmedi; aydınlatma metni hukuk onayı bekler. → [[collab-invite]]

## Çalışma alanı
- **Ayrıntı notları:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-kontrol-noktalari]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[ajan-eval-kosucusu]] · [[anlamsal-kod-dizini]] · [[arama-tarifleri]] · [[ci-cd-gecmis]] · [[coklu-klasor]] · [[cpu-profil]] · [[editor-nav-4-tur]] · [[eklenti-ajan-araclari]] · [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]] · [[eklenti-imza-uygulama]] · [[elle-test-rehberi]] · [[env-maske]] · [[explorer-gecmis]] · [[explorer-ozellikler]] · [[git-cakisma-cozucu]] · [[git-calisma-agaci-pr-rebase]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-arama-stash-bisect]] · [[git-gecmis-dallar]] · [[git-yerel-sahneleme-gecmis]] · [[gorev-gecmisi]] · [[is-yuku-6-tur]] · [[is-yuku-7-tur-sohbet-git-olcum]] · [[is-yuku-7-tur]] · [[kod-inceleme]] · [[mcp-baglayicilar]] · [[mcp-gecmis]] · [[mcp-protokol]] · [[motion-gecmis]] · [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[obsidian-gecmis]] · [[obsidian-gorunum-ve-dogrulama]] · [[performance-gecmis]] · [[performance-guvenlik-acik]] · [[performance-ilk-render]] · [[performance-olcumler]] · [[qa-e2e-senaryolari]] · [[remote-ssh-ozellikler]] · [[remote-ssh-turlar]] · [[search-akilli-ai-gecmis]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[security-eklenti-mcp-turlar]] · [[security-ipc-kanallari]] · [[sembol-arama]] · [[settings-bicimlendirme]] · [[settings-tema]] · [[sonraki-duzenleme]] · [[terminal-bolme-cikti-konum]] · [[terminal-kabuk-entegrasyonu]] · [[terminal-sekmeler-ve-gecmis]] · [[terminal-turlar]] · [[testing-gecmis]] · [[ui-agent-window]] · [[ui-bars]] · [[ui-design-gecmis]] · [[ui-git-panel]] · [[ui-onay-roving-kontrast]] · [[ui-responsive]] · [[updates-gecmis]] · [[versioning-bulut-etiket]] · [[yapisal-arama]]
- **Karar arşivi:** [[karar-2026-12]] · [[karar-2026-11]]
- **Şablonlar:** [[README-sablonlar]] · [[sablon-aksiyon]] · [[sablon-ayrinti]] · [[sablon-devir-notu]] · [[sablon-karar]] · [[sablon-surum-parcasi]]
- **Gelen kutusu:** [[Gelen-kutusu]]
- **Pano:** [[PANO]] (tüm Bases tabloları tek notta gömülü ve canlı; tuvaller; ajan okuma sırası)
- **Tablolar (Bases):** `docs/brain/bases/` (çok görünümlü [[Kasa.base|Kasa]] + aksiyonlar, test kapsamı, bakım, ayrıntılar, karar arşivi, devir notları, sürüm notu parçaları)
- **Tuval:** `docs/brain/MAP.canvas` (katmanlar ve akış, tek bakışta)
- **Kod tuvali:** `docs/brain/KOD.canvas` (arayüz → köprü → ana süreç modülleri; her alanı izleyen aksiyonlar, `watches` ön yazısından üretilir)
- **AKIS tuvali:** `docs/brain/AKIS.canvas` (bir turun yaşam döngüsü: istem → çalışma → belgeleme → gönderim)
- **SURUM tuvali:** `docs/brain/SURUM.canvas` (son sürümler ve yayın hattı (changelog parçasından GitHub Release'e))
- **GUVEN tuvali:** `docs/brain/GUVEN.canvas` (güvenlik kapıları ve dışarıya veri giden yollar)
- **TEST tuvali:** `docs/brain/TEST.canvas` (aksiyon ↔ onu koruyan testler (ön yazıdaki enforcedBy'dan sayılır; hiçbir aksiyonda anılmayan test görünür))
- **RAPOR tuvali:** `docs/brain/RAPOR.canvas` (rapor üreten araçlar: tetikleyici → üretici → çıktı → sahibi aksiyon)
- **IPC tuvali:** `docs/brain/IPC.canvas` (preload köprüsü → ana süreç konularındaki IPC kanalları ve onları izleyen aksiyonlar (koddan sayılır))

## Grafik görünümleri
Grafik görünümünde süzgeç kutusuna yapıştır (renkler türe göre kalır):
- Yalnız beyin (aksiyon, ayrıntı, karar): `path:docs/brain`
- Aksiyonlar ve ayrıntıları: `[type:aksiyon] OR [type:ayrinti] OR [type:harita]`
- Kullanıcı belgeleri: `path:docs/wiki`
- Sürüm notları hariç (sade grafik): `-path:release-notes -path:changelog.d -path:docs/brain/decisions`
- Devir notları ve aksiyonlar: `path:durum.d OR [type:aksiyon]`
- Rehberler (mimari, sözlük): `[type:rehber] OR file:BRAIN OR file:MAP`
- Aksiyon ağı (yalnız aksiyonlar, komşu bağlarıyla): `[type:aksiyon]`
- Sürüm hattı: `path:release-notes OR file:VERSIONS OR file:SURUM-HARITASI`
- Karar günlüğü: `[type:karar] OR file:DECISIONS`
- Altyapı: sunucu, beceri, şablonlar: `path:server OR path:.claude OR path:.github OR [type:aksiyon]`
- Kalite ve test (aksiyonlar + qa): `path:docs/brain/qa OR path:docs/brain/actions/testing OR path:docs/brain/actions/qa-automation OR path:docs/brain/actions/qa-agile`
- Raporlar (üreticiler ve sahibi aksiyonlar): `file:RAPORLAR OR file:PANO OR file:monitoring OR file:autopilot OR file:audit OR file:analytics OR file:obsidian OR file:AUDIT`
- Şablonlar ve gelen kutusu: `path:docs/brain/sablonlar OR path:docs/brain/notlar OR file:MAP`
- Sağlık ve denetim: `file:AUDIT OR file:STATE OR file:BACKLOG OR file:monitoring OR file:audit OR file:RAPORLAR`
- Güvenlik ve gizlilik: `[type:aksiyon] path:docs/brain/actions/security OR file:SECURITY OR file:PRIVACY`
