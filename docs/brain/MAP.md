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
- **Sürümler:** [[VERSIONS]] · [[v1.42.1]] · [[v1.42.0]] · [[v1.41.0]] (tümü VERSIONS içinde, 116 sürüm)
- **Yayımlanmamış sürüm notları:** [[changelog.d/README|changelog.d]] · [[CHANGELOG]]
- **Devir notları:** [[durum.d/README|durum.d]] · [[AGENT]]

## Açık işler (devir notlarından)
- [[20261226-150059-is-yuku-7-dilim-65-f6ba|26.12.2026 · is-yuku-7-dilim-65]]: otomatik tazeleme yok; sembol/AST yok; gerçek gömme modeliyle elle denenmedi (testler sahte yerel sunucu). → [[search-palette]]
- [[20261226-145047-is-yuku-7-dilim-64-b7ab|26.12.2026 · is-yuku-7-dilim-64]]: satır bazlı (çok satırlı/AST yok); ajan tarifi toplu değişiklik setini kendisi üretmez, sohbete gider; gerçek ajanla elle denenmedi. → [[search-palette]]
- [[20261226-142557-is-yuku-7-dilim-63-d9df|26.12.2026 · is-yuku-7-dilim-63]]: kalıcı değil; run_command dosya etkileri izlenmiyor; git durumu geri alınmaz → [[agent-board]]
- [[20261226-134946-is-yuku-7-dilim-62-130c|26.12.2026 · is-yuku-7-dilim-62]]: şema/yetki katmanı yok (yalnız metin); nova-ext init şablonu yok; gerçek eklentiyle uçtan uca elle denenmedi. → [[extensions]]
- [[20261226-133311-is-yuku-7-dilim-60-517c|26.12.2026 · is-yuku-7-dilim-60]]: sembol/terminal çıktısı araçları, resources/prompts, stdio kipi yok; gerçek bir MCP istemcisiyle elle denenmedi. → [[mcp]]
- [[20261226-131641-is-yuku-7-dilim-59-d247|26.12.2026 · is-yuku-7-dilim-59]]: pip-audit yok; geçmiş tutulmaz; ajanı kendiliğinden başlatmaz; gerçek Ollama/ajanla elle denenmedi. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-130446-bakim-bagimlilik-dal-8b14|26.12.2026 · bakim-bagimlilik-dal]]: @lydell/node-pty 1.2.0 yalnız beta (güncellenmedi). → [[qa-automation]]
- [[20261226-123950-is-yuku-7-dilim-57-d116|26.12.2026 · is-yuku-7-dilim-57]]: ajan turunu kendiliğinden başlatıp beklemez; çoklu model tablo/geçmiş yok; kontrol türleri sınırlı → [[agent-board]]
- [[20261226-123151-is-yuku-7-dilim-56-f956|26.12.2026 · is-yuku-7-dilim-56]]: ayrı gözden geçiren yönerge/model seçimi yok; kendiliğinden başlamaz; yalnız çalışma ağacı. → [[git-github]]
- [[20261226-122117-is-yuku-7-dilim-55-4a0f|26.12.2026 · is-yuku-7-dilim-55]]: çağırdıkları (callees) yok; metin tabanlı (LSP doğruluğu yok); ad çakışmasında ayrım yok. → [[search-palette]]
- [[20261226-094313-is-yuku-7-dilim-54-3b74|26.12.2026 · is-yuku-7-dilim-54]]: anlamsal (gömme) arama yok; PDF yok; klasör izleme yok (60 sn tazeleme); arama önizlemesi yok; gerçek Ollama ile elle denenmedi. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-093158-is-yuku-7-dilim-53-524c|26.12.2026 · is-yuku-7-dilim-53]]: ai-ajan-akis (20 KB) ve is-yuku-7-tur (24 KB) hâlâ eşik üstünde. → [[git-github]]
- [[20261226-091022-is-yuku-7-dilim-52-a274|26.12.2026 · is-yuku-7-dilim-52]]: oturum sonunda kendiliğinden öneri yok; ~/.nova genel hafızaya ekleme yok; kopya ders denetimi yok → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-085747-is-yuku-7-dilim-51-fc0f|26.12.2026 · is-yuku-7-dilim-51]]: 'bekleyen' sütunu yok (kuyruk yok); kartta ajan oturumuna atlama/sürükle-bırak yok; kart başına dosya listesi yok. → [[agent-board]]
- [[20261226-084812-is-yuku-7-dilim-50-8694|26.12.2026 · is-yuku-7-dilim-50]]: 'bu modeli varsayılan yap' yok; sohbet bağlamı/akış yok; modeller sırayla çalışır → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-083345-is-yuku-7-dilim-49-1a73|26.12.2026 · is-yuku-7-dilim-49]]: Ollama kurulum sihirbazı/bağlantısı yok; GPU belleği hesaba katılmaz; model listesi sabit. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-082032-is-yuku-7-dilim-48-758b|26.12.2026 · is-yuku-7-dilim-48]]: blok/parça bazlı bölme yok; gruplama yol/ada dayanır → [[git-github]]
- [[20261226-080846-is-yuku-7-dilim-47-8412|26.12.2026 · is-yuku-7-dilim-47]]: serbest birleşik metin önerisi yok (çözücü yalnız ours/theirs/both/base) → [[git-github]]
- [[20261226-075902-is-yuku-7-dilim-46-0d38|26.12.2026 · is-yuku-7-dilim-46]]: yalnız çalışma ağacı (dal/PR farkı yok); uzun farkın ilk bölümü → [[git-github]]
- [[20261226-074838-is-yuku-7-dilim-45-0dd4|26.12.2026 · is-yuku-7-dilim-45]]: terminale yalnız seçili değişkenleri verme yok; değer başına açma yok; fark/arama sonuçlarında maske yok. → [[editor-tools]]
- [[20261226-073223-is-yuku-7-dilim-44-8c3c|26.12.2026 · is-yuku-7-dilim-44]]: ad verme/yeniden adlandırma yok; sekme grupları, bölünmüş editör, panel genişlikleri kaydedilmez. → [[ui-design]]
- [[20261226-071947-is-yuku-7-dilim-43-e418|26.12.2026 · is-yuku-7-dilim-43]]: görev türü başına ayrı seçim yok; kurulu değil uyarısı yok (otomatiğe düşer); commit/MCP örnekleme otomatik. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-071234-is-yuku-7-dilim-42-4c87|26.12.2026 · is-yuku-7-dilim-42]]: NVDA/Narrator ile elle denenmedi; Alt+Y/N yeniden atanamaz. → [[docs/brain/actions/shortcuts|shortcuts]]
- [[20261226-070501-is-yuku-7-dilim-41-4414|26.12.2026 · is-yuku-7-dilim-41]]: biçimlendirici etiketi yok, terminal/dış araç değişikliği izlenmez, eski sürümler 'Kullanıcı'. → [[text-buffer]]
- [[20261226-065407-is-yuku-7-dilim-40-07cf|26.12.2026 · is-yuku-7-dilim-40]]: G37 kod inceleme modu yok; Ctrl+K dışında yeni kısayol atanmadı; seçim yokken eylem sessizce çalışmaz. → [[search-palette]]

## Çalışma alanı
- **Ayrıntı notları:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-kontrol-noktalari]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[ajan-eval-kosucusu]] · [[anlamsal-kod-dizini]] · [[arama-tarifleri]] · [[ci-cd-gecmis]] · [[cpu-profil]] · [[editor-nav-4-tur]] · [[eklenti-ajan-araclari]] · [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]] · [[eklenti-imza-uygulama]] · [[elle-test-rehberi]] · [[env-maske]] · [[explorer-gecmis]] · [[explorer-ozellikler]] · [[git-cakisma-cozucu]] · [[git-calisma-agaci-pr-rebase]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-arama-stash-bisect]] · [[git-gecmis-dallar]] · [[git-yerel-sahneleme-gecmis]] · [[gorev-gecmisi]] · [[is-yuku-6-tur]] · [[is-yuku-7-tur-sohbet-git-olcum]] · [[is-yuku-7-tur]] · [[kod-inceleme]] · [[mcp-baglayicilar]] · [[mcp-gecmis]] · [[mcp-protokol]] · [[motion-gecmis]] · [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[obsidian-gecmis]] · [[obsidian-gorunum-ve-dogrulama]] · [[performance-gecmis]] · [[performance-guvenlik-acik]] · [[performance-ilk-render]] · [[performance-olcumler]] · [[qa-e2e-senaryolari]] · [[remote-ssh-ozellikler]] · [[remote-ssh-turlar]] · [[search-akilli-ai-gecmis]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[security-eklenti-mcp-turlar]] · [[security-ipc-kanallari]] · [[sembol-arama]] · [[settings-bicimlendirme]] · [[settings-tema]] · [[terminal-bolme-cikti-konum]] · [[terminal-kabuk-entegrasyonu]] · [[terminal-sekmeler-ve-gecmis]] · [[terminal-turlar]] · [[testing-gecmis]] · [[ui-agent-window]] · [[ui-bars]] · [[ui-design-gecmis]] · [[ui-git-panel]] · [[ui-onay-roving-kontrast]] · [[ui-responsive]] · [[updates-gecmis]] · [[versioning-bulut-etiket]]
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
