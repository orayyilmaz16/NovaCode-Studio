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
- **Sürümler:** [[VERSIONS]] · [[v1.36.0]] · [[v1.35.0]] · [[v1.34.0]] (tümü VERSIONS içinde, 108 sürüm)
- **Yayımlanmamış sürüm notları:** [[changelog.d/README|changelog.d]] · [[CHANGELOG]]
- **Devir notları:** [[durum.d/README|durum.d]] · [[AGENT]]

## Açık işler (devir notlarından)
- [[20261224-092841-agent-window-terminal-yz-sor-1228|24.12.2026 · agent-window-terminal-yz-sor]]: gerçek Ajanlar penceresinde (ikinci Electron penceresi) uçtan uca denenmedi; kablolama ve mantık testlidir. zsh/macOS kabuğu bu makinede denenemedi. → [[terminal]]
- [[20261224-092840-onay-kopru-roving-kontrast-d6d4|24.12.2026 · onay-kopru-roving-kontrast]]: ConfirmHost yalnız ana pencerede (HelpLayer); Ajanlar penceresi kökünde servis onayı çağıracak yeni kod eklenirse orada da bağlanmalı (işleyici yoksa onay verilmez); ok tuşlu seçenek gruplarının her biri gerçek Electr… → [[ui-design]]
- [[20261224-062235-a11y-audit-e2e-44b3|24.12.2026 · a11y-audit-e2e]]: seçili satır zemininde ikincil metin ve Ayarlar satır numaraları AA altı (token kararı). → [[qa-automation]]
- [[20261224-061709-terminal-dorduncu-tur-4873|24.12.2026 · terminal-dorduncu-tur]]: zsh/Linux/macOS gerçek denemesi; Agent Window'da hatayı yapay zekâya sor yok; oiSplit* anahtarları i18n-split eşiği yüzünden silinemedi. → [[terminal]]
- [[20261224-060916-urun-bakim-sorun-bildir-56f7|24.12.2026 · urun-bakim-sorun-bildir]]: gerçek Electron'da elle denenmedi (tarayıcıda taslak açma, GitHub formu ön doldurma, rozet görünümü). → [[updates]]
- [[20261224-060821-textbuffer-son-satir-sonu-f1e8|24.12.2026 · textbuffer-son-satir-sonu]]: edit_lines araçta dosyanın son gerçek satırı düzenlenince TextBuffer sondaki satır sonunu (\n) düşürüyor (electron/workspace/textbuffer.cjs applyLineEdits); yeni test ai-tools/text-buffer içinde ayrıca ele alınmalı. → [[editor-tools]]
- [[20261224-060817-ai-ayar-confirm-kalan-8e72|24.12.2026 · ai-ayar-confirm-kalan]]: window.confirm yalnız AI/ayar/önizleme dışı alanlarda kaldı (AgentCommitBar, BranchPicker, DiffHunks, GitPanel, tasks, testRunStore, useDevContainer, fileOps); ilgili alan sahipleri useConfirm'e taşımalı. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261224-060812-ai-ayar-onizleme-ucuncu-tur-f687|24.12.2026 · ai-ayar-onizleme-ucuncu-tur]]: gerçek Electron'da elle denenmedi (satır seçimi kartı, Ollama indirme akışı, .nova dosya yazma, tema galerisi). → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261224-060525-uzak-klasor-surdur-gorsel-3fdc|24.12.2026 · uzak-klasor-surdur-gorsel]]: gerçek OpenSSH (Docker) ile E2E_ONLY=ssh koşusu, gerçek diyalogla klasör yükleme/indirme ve gerçek sürükle-bırak elle denenmedi → [[remote-ssh]]
- [[20261224-055221-goruntuleyici-araclari-4-e32c|24.12.2026 · goruntuleyici-araclari-4]]: JSON 64 MB akışlı okuma, görsel yan yana karşılaştırma, SQLite sütun süzme, CSV dosyaya aktarma, eklenti eşik ayarı/yok-say/şablon/workspace.search, kim-nerede rozeti; eklenti imza tasarım notu kurucu kararı bekliyor … → [[data-viewers]]
- [[20261224-055142-editor-gezgin-dorduncu-tur-63ab|24.12.2026 · editor-gezgin-dorduncu-tur]]: gerçek Electron'da denenmedi (5 MB+ dosya görünümü, sekme grubu onay kutuları, alt klasör U işareti, son değişenler seçicisi, yeni kısayollar); büyük dosyada dosya içi arama yok. → [[editor-tools]]
- [[20261224-053618-git-satir-yeni-dosya-05f1|24.12.2026 · git-satir-yeni-dosya]]: Monaco fark editöründe gutter satır seçimi, commit grafiği süzgeç/arama/sanallaştırma, iki sürüm karşılaştırma, çakışma çözücü, stash UI + bisect rehberi, gerçek Electron'da elle deneme. → [[git-github]]
- [[20261223-191454-uzak-goruntuleyiciler-4442|23.12.2026 · uzak-goruntuleyiciler]]: gerçek Electron ve gerçek SSH sunucusunda elle denenmedi (diyaloglar, pano, kopma/yeniden bağlanma); uzak görsel açma ayrı iş. → [[remote-ssh]]
- [[20261223-191231-eklenti-izleme-saglik-ssh-e2e-1651|23.12.2026 · eklenti-izleme-saglik-ssh-e2e]]: SSH anahtar-dosyası girişi ve SSH arama kutuları gerçek Electron arayüzünde sürülmedi (yalnız IPC düzeyinde); bellek/CPU eşikleri deneysel. → [[extensions]]
- [[20261223-191129-ai-ayar-onizleme-ikinci-tur-e8ee|23.12.2026 · ai-ayar-onizleme-ikinci-tur]]: gerçek Electron'da elle denenmedi (CSS Özel Vurgu boyaması, Ctrl+F odağı, dosya yazma ve üzerine yazma onayı, tema dosya seçici, Monaco canlı tema yenileme, çift yönlü kaydırma akıcılığı). → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261223-185828-terminal-ucuncu-tur-898f|23.12.2026 · terminal-ucuncu-tur]]: gerçek Electron'da denenmedi (kayıt penceresi, pano izni, sürükleme/RTL, ConPTY geniş karakter çıktısı); bölme tek yönlü (2B ızgara yok); komut bloğu yalnız Enter işaretçili komutlarda, OSC 133 yok. → [[terminal]]
- [[20261223-185751-editor-gezgin-3-8522|23.12.2026 · editor-gezgin-3]]: gerçek Electron'da elle denenmedi (tür süzgeci, sekme grupları penceresi, Monaco'da çevir-Ctrl+Z-Ctrl+S, önayarla arama); değişen dosyalar gezintisi ve Git önayarı GitHub oturumu istediği için gerçek depoda denenemedi… → [[editor-tools]]
- [[20261223-181612-acik-isler-e2e-1f9c|23.12.2026 · acik-isler-e2e]]: SSH kapsamı gerçek sunucuda denenmedi (Git arayüzü e2e kısmı 23.12.2026'da E2E_ONLY=git ile kapandı: yerel Git oturumsuz). → [[qa-automation]]
- [[20261223-175558-ai-ayar-onizleme-ekler-a0f7|23.12.2026 · ai-ayar-onizleme-ekler]]: gerçek Electron'da elle denenmedi (şablon penceresi, dosya seçici, editör-önizleme kaydırma akıcılığı); önizleme→editör ters kaydırma ve şablon klasör paylaşımı ayrı iş. → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261223-175241-workflow-ikinci-tur-5a3e|23.12.2026 · workflow-ikinci-tur]]: gerçek Electron'da elle denenmedi (sekme menüsü, görünüm menüsü, indirme/kaydetme penceresi, SSH sekmelerinde diskle karşılaştır). → [[editor-tools]]
- [[20261223-175208-veri-araclari-65ce|23.12.2026 · veri-araclari]]: gerçek Electron'da kayıt diyaloğu/pano, CSV'nin Excel'de açılışı ve SSH son klasör akışı elle denenmedi; SFTP yükleme/indirme ilerleme+iptal ve CSV ayırıcı seçimi ayrı iş. → [[sqlite-viewer]]
- [[20261223-164225-yardim-erisilebilirlik-65bf|23.12.2026 · yardim-erisilebilirlik]]: NVDA/Narrator ve Windows Yüksek Karşıtlık elle denenmeli (Ctrl+F1 Monaco odaktayken, Esc ile odak dönüşü ve Başlarken listesi gerçek Electron'da e2e newui ile denendi). → [[docs/brain/actions/shortcuts|shortcuts]]
- [[20261223-163954-gezinti-uc-ozellik-7b46|23.12.2026 · gezinti-uc-ozellik]]: SSH aramada dahil/hariç kapsamı gerçek bir SSH sunucusunda denenmedi (birim testli). Kapsam Akıllı/AI aramaya taşındı; Tam ve Akıllı kapsam, Ctrl+P dosya:satır, son klasörü unut/temizle gerçek Electron'da e2e newui il… → [[search-palette]]
- [[20261223-163127-eklenti-calisma-ortami-fac3|23.12.2026 · eklenti-calisma-ortami]]: sert bellek sınırı yok (yalnız zaman aşımı + ayrı işlem); Open VSX VSIX'leri bu yola bağlı değil, imza altyapısı yok. Çalışırken kod değişimi artık pencere odağa dönünce algılanır (özet değişirse eklenti durur, yenide… → [[extensions]]
- [[20261223-161749-beta-yml-kopya-2791|23.12.2026 · beta-yml-kopya]]: beta güncellemesinin gerçek istemcide (kararlı 1.35.0 → Ayarlar'dan beta kanalı) alınması denenmedi. → [[updates]]

## Çalışma alanı
- **Ayrıntı notları:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ayar-onizleme-uc]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-saglayici-ve-secici]] · [[ai-sohbet-arama-sablon]] · [[ci-cd-gecmis]] · [[editor-nav-4-tur]] · [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]] · [[elle-test-rehberi]] · [[explorer-gecmis]] · [[explorer-ozellikler]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-dallar]] · [[mcp-baglayicilar]] · [[mcp-gecmis]] · [[mcp-protokol]] · [[motion-gecmis]] · [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[obsidian-gecmis]] · [[obsidian-gorunum-ve-dogrulama]] · [[performance-gecmis]] · [[performance-guvenlik-acik]] · [[performance-ilk-render]] · [[performance-olcumler]] · [[qa-e2e-senaryolari]] · [[remote-ssh-ozellikler]] · [[remote-ssh-turlar]] · [[search-akilli-ai-gecmis]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[security-eklenti-mcp-turlar]] · [[security-ipc-kanallari]] · [[settings-bicimlendirme]] · [[settings-tema]] · [[terminal-kabuk-entegrasyonu]] · [[terminal-sekmeler-ve-gecmis]] · [[terminal-turlar]] · [[testing-gecmis]] · [[ui-agent-window]] · [[ui-bars]] · [[ui-design-gecmis]] · [[ui-git-panel]] · [[ui-onay-roving-kontrast]] · [[ui-responsive]] · [[updates-gecmis]] · [[versioning-bulut-etiket]]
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
