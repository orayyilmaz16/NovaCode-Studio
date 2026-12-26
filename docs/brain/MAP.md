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
- **Sürümler:** [[VERSIONS]] · [[v1.40.0]] · [[v1.39.0]] · [[v1.38.0]] (tümü VERSIONS içinde, 113 sürüm)
- **Yayımlanmamış sürüm notları:** [[changelog.d/README|changelog.d]] · [[CHANGELOG]]
- **Devir notları:** [[durum.d/README|durum.d]] · [[AGENT]]

## Açık işler (devir notlarından)
- [[20261226-054645-is-yuku-7-dilim-38-3d5b|26.12.2026 · is-yuku-7-dilim-38]]: gerçek LSP/Monaco dizini yok (regex tabanlı); sınıf aidiyeti gösterilmez; en çok 300 ham isabet. → [[search-palette]]
- [[20261226-053733-is-yuku-7-dilim-37-28a0|26.12.2026 · is-yuku-7-dilim-37]]: genel hafıza için düzenleme arayüzü yok; klasör hafızası yalnız dosya araçlarının path alanından tetiklenir. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-052551-is-yuku-7-dilim-36-a385|26.12.2026 · is-yuku-7-dilim-36]]: açık sekmeler yerine son açılanlar; yalnız göreli import; tsconfig paths ve diğer diller yok. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-051820-is-yuku-7-dilim-35-02bc|26.12.2026 · is-yuku-7-dilim-35]]: raporu kendisi üretmez; yalnız lcov/istanbul; fonksiyon kapsamı yok. → [[testing]]
- [[20261226-051052-is-yuku-7-dilim-34-63a2|26.12.2026 · is-yuku-7-dilim-34]]: commit gövdesi alınmaz; gerçek Ollama ile elle denenmedi. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-045824-is-yuku-7-dilim-33-798b|26.12.2026 · is-yuku-7-dilim-33]]: gerçek modelle elle denenmedi; JSON dışa aktarmada özet yok; art arda iki kullanıcı iletisi olabilir. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-202955-is-yuku-7-dilim-32-7a58|25.12.2026 · is-yuku-7-dilim-32]]: yapay zekâ yorumu, heapprofile/trace, alev grafiği, kaynağa gitme yok. → [[data-viewers]]
- [[20261225-202216-is-yuku-7-dilim-31-32e4|25.12.2026 · is-yuku-7-dilim-31]]: parçasız eski aralıklar boş çıkar. → [[versioning]]
- [[20261225-201315-is-yuku-7-dilim-30-c964|25.12.2026 · is-yuku-7-dilim-30]]: dallar arası fark görünümü yok; G41 eski dalı köke bağlı değil. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-195932-is-yuku-7-dilim-29-e23b|25.12.2026 · is-yuku-7-dilim-29]]: çok satırlı yorum için seçim gerekir; çevre dosya bağlamı gönderilmez. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-195145-is-yuku-7-dilim-28-1336|25.12.2026 · is-yuku-7-dilim-28]]: toplu belgesiz dışa aktarımlar listesi yok. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-194023-is-yuku-7-dilim-27-74b5|25.12.2026 · is-yuku-7-dilim-27]]: sonuç kopyalama düğmesi yok → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-192103-is-yuku-7-dilim-26-114d|25.12.2026 · is-yuku-7-dilim-26]]: kapatma ayarı yok (yalnız sıfırla); tamamlama/ask kabulleri sayılmaz. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-191037-is-yuku-7-dilim-25-7a00|25.12.2026 · is-yuku-7-dilim-25]]: özel yönerge (persona) ve klasör komutları için geçmiş yok. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-183328-is-yuku-7-dilim-24-d6b5|25.12.2026 · is-yuku-7-dilim-24]]: bölüm başlığı içindekiler yok; arayüzde elle denenmedi. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-181326-is-yuku-7-dilim-23-85b1|25.12.2026 · is-yuku-7-dilim-23]]: görseller taşınmaz; dallar arası ağaç/geçiş yok (G40). → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-180035-is-yuku-7-dilim-22-2436|25.12.2026 · is-yuku-7-dilim-22]]: hız/ses seçimi yok; ses listesi geç yüklenebilir; gerçek cihazda elle denenmedi. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-175011-is-yuku-7-dilim-21-4205|25.12.2026 · is-yuku-7-dilim-21]]: çıkış kodu ve süre yok (görevler ortak terminalde, kabuk blokları eşleştirilmedi). → [[search-palette]]
- [[20261225-173916-is-yuku-7-dilim-20-b99e|25.12.2026 · is-yuku-7-dilim-20]]: set tek metindir, dosya listesi ayrı yönetilmez; ayar ekranında listelenmez. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-173203-is-yuku-7-dilim-19-4f0c|25.12.2026 · is-yuku-7-dilim-19]]: izi kopyalamaya dahil etme seçeneği yok; reasoning_content alanlı sağlayıcılar ele alınmadı. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-172436-is-yuku-7-dilim-18-351c|25.12.2026 · is-yuku-7-dilim-18]]: içe aktarma yalnız JSON (Markdown değil); maskeleme sezgisel. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-171335-is-yuku-7-dilim-17-3ea9|25.12.2026 · is-yuku-7-dilim-17]]: yalnız bilinen EN/TR kalıplar; kirli işareti tüm çalıştırma boyunca kalır (çağrı bazlı ayrım yok). → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-170121-is-yuku-7-dilim-16-fe11|25.12.2026 · is-yuku-7-dilim-16]]: fark kartta, Monaco satır içi fark değil → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-163617-is-yuku-7-dilim-15-d0c4|25.12.2026 · is-yuku-7-dilim-15]]: adıma tıklayınca dosya/komut çıktısına gitme; yalnız /plan adımları izlenir. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-153139-is-yuku-7-dilim-14-740a|25.12.2026 · is-yuku-7-dilim-14]]: kullanıcı şablonları için ayrı .nova/tasks klasörü açılmadı, mevcut .nova/commands kullanılıyor. → [[docs/brain/actions/ai-assistant|ai-assistant]]

## Çalışma alanı
- **Ayrıntı notları:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-ayar-onizleme-uc]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ci-cd-gecmis]] · [[cpu-profil]] · [[editor-nav-4-tur]] · [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]] · [[eklenti-imza-uygulama]] · [[elle-test-rehberi]] · [[explorer-gecmis]] · [[explorer-ozellikler]] · [[git-cakisma-cozucu]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-arama-stash-bisect]] · [[git-gecmis-dallar]] · [[gorev-gecmisi]] · [[is-yuku-6-tur]] · [[is-yuku-7-tur]] · [[mcp-baglayicilar]] · [[mcp-gecmis]] · [[mcp-protokol]] · [[motion-gecmis]] · [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[obsidian-gecmis]] · [[obsidian-gorunum-ve-dogrulama]] · [[performance-gecmis]] · [[performance-guvenlik-acik]] · [[performance-ilk-render]] · [[performance-olcumler]] · [[qa-e2e-senaryolari]] · [[remote-ssh-ozellikler]] · [[remote-ssh-turlar]] · [[search-akilli-ai-gecmis]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[security-eklenti-mcp-turlar]] · [[security-ipc-kanallari]] · [[sembol-arama]] · [[settings-bicimlendirme]] · [[settings-tema]] · [[terminal-kabuk-entegrasyonu]] · [[terminal-sekmeler-ve-gecmis]] · [[terminal-turlar]] · [[testing-gecmis]] · [[ui-agent-window]] · [[ui-bars]] · [[ui-design-gecmis]] · [[ui-git-panel]] · [[ui-onay-roving-kontrast]] · [[ui-responsive]] · [[updates-gecmis]] · [[versioning-bulut-etiket]]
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
