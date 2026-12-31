---
type: ayrinti
parent: ai-assistant
purpose: 7. iş yükü listesi: 6. (sohbet), 8. (Git/işbirliği) ve 12. (ölçüm/kalite) bölümler (is-yuku-7-tur notundan taşındı)
status: güncel
---
# 7. iş yükü: sohbet, Git ve ölçüm bölümleri

> Ana liste: [[is-yuku-7-tur]]. Üst aksiyon: [[actions/ai-assistant|ai-assistant]]. Maddelerin durum işaretleri (`- [x]`/`- [ ]`) bu bölümlerde burada tutulur.

## 6. Sohbet deneyimi
- [x] **G40 · Sohbet dalları (S):** bir iletiden dal oluştur (alternatif yanıt dene), dallar arasında geçiş; saklama mevcut oturum deposunda. *Risk düşük.*
- [x] **G41 · İletiyi düzenle ve yeniden çalıştır (S):** eski kullanıcı iletisini düzenleyip oradan yeniden üret (sonraki iletiler dala taşınır). *Risk düşük.*
- [x] **G42 (kısmi) · Yanıt karşılaştırma (M):** aynı istemi iki yerel modelle yan yana çalıştır, farkı göster; seç ve devam et. *Risk düşük.*
- [x] **G43 · Sohbeti dışa aktar/içe aktar (S):** Markdown ve JSON; sır maskesi (varsayılan açık); içe aktarma yalnız yerel dosyadan, biçim doğrulamalı. KVKK: dosya kullanıcının seçtiği yere yazılır. *Risk düşük.*
- [x] **G44 · Sesli yanıt okuma (S):** tarayıcıya yerleşik konuşma sentezi (yerel), açılıp kapanır; ağ yok. *Risk düşük.*
- [x] **G45 · Slash komut paleti (S):** `/` yazınca tüm komutlar (yerleşik + `.nova/commands`) açıklamalarıyla listelenir, ok tuşlarıyla seçilir, argüman ipucu gösterir. *Risk düşük.*
- [x] **G46 · Düşünme izi görünümü (S):** "düşünme" destekleyen modellerde akıl yürütme bloğu katlanır ve ayrı stilde gösterilir; kopyalamada varsayılan hariç. *Risk düşük.*
- [x] **G47 · Sohbet yer imleri ve sabitleme (S):** önemli iletiyi sabitle, sohbet içi içindekiler listesi. *Risk düşük.*

## 8. Git ve işbirliği için yapay zekâ
- [x] **G54 · PR açıklaması ve değişiklik özeti (S):** dal farkından PR başlığı/gövdesi/test planı taslağı; kullanıcı düzenler, yayınlama **yine kullanıcıdan** (dışa dönük işlem onayı). *Risk düşük.*
- [x] **G55 (kısmi) · Çakışma çözümü önerisi (M):** birleştirme çakışmasında iki tarafın amacını özetleyip önerilen çözümü fark olarak sunar; kabul edilmeden yazılmaz. Çakışma çözücü (mevcut) üzerine. *Risk düşük.*
- [x] **G56 · Commit geçmişi soru-cevap (M):** "bu satırı kim neden değiştirdi?" blame + commit iletisi + fark üzerinden yerel model yanıtı. *Risk düşük.*
- [x] **G57 · Sürüm notu taslağı (S):** iki etiket arası commit/PR listesinden TR+EN sürüm notu taslağı (`changelog:add` komutu çıktısıyla uyumlu), insan onayıyla. *Risk düşük.*
- [x] **G58 (kısmi) · Commit bölme önerisi (M):** büyük çalışma ağacı değişikliğini mantıksal commit'lere bölme önerisi (blok sahneleme altyapısıyla): dosya/parça gruplarını önerir, kullanıcı onaylar. *Risk düşük.*

## 12. Ölçüm, kalite ve geliştirici deneyimi
- [x] **G76 (kısmi) · Ajan değerlendirme koşucusu (eval) (L):** `.nova/evals/` altında görev + beklenen doğrulama (test geçsin, dosya şunu içersin) tanımları; modeli/yönergeyi değiştirince yerelde koşturup geçti/kaldı tablosu. Model ve istem iyileştirmesini ölçülebilir kılar. *Risk düşük.*
- [x] **G77 · Yerel kullanım istatistikleri (S):** yalnız yerelde: kabul edilen/reddedilen öneri oranı, ortalama ajan tur süresi, token tahmini; Ayarlar'da gösterilir, dışarı gönderilmez, silinebilir. KVKK: yerel, kişisel veri değil. *Risk düşük.*
- [x] **G78 (kısmi) · İstem sürümleme (S):** özel yönerge ve istem şablonlarının sürüm geçmişi (yerel), eskiye dön. *Risk düşük.*
- [x] **G79 (kısmi) · Erişilebilirlik: ajan çıktısı için canlı bölge denetimi (S):** akan yanıtların ekran okuyucuda aşırı duyurulmaması (kısa özet duyurusu), klavye ile onay/ret kısayolları; mevcut a11y testine eklenir. *Risk düşük.*
- [x] **G80 (kısmi) · Kısayol ve komut paleti: AI eylemleri (S):** G31/G34/G37/G38 için paletten ve kısayolla erişim; kısayol haritası belgesi güncellenir. *Risk düşük.*

## Önerilen sıra
1. **Önce güvenlik ve güven (S/M, yüksek değer):** G10, G11, G7, G12, G13, G17, G3, G16. Ajan ne kadar güçlenirse bunlar o kadar gerekir; ilerleyen maddeler bunlara yaslanır.
2. **Günlük kullanım kazanımı (S/M):** G20, G31, G34, G38, G45, G48, G54, G66, G70, G71, G72, G65.
3. **Ajan gücü (M/L):** G1, G5, G6, G8, G2 (kontrol noktaları), sonra G4, G26–G28.
4. **Bağlam derinliği (M/L):** G19, G21, G22, G23, ardından G18 (anlamsal dizin) ve G25.
5. **İleri / dikkatli (L, yüksek risk):** G60 (yerel MCP sunucusu), G61 (eklenti araçları), G69 (çoklu klasör), G64 (yapısal arama), G50 (ajanla hata ayıklama). Güvenlik incelemesi ve ayrı tasarım notu olmadan başlanmaz.
6. **Ölçüm:** G76 erken kurulursa sonraki ajan değişiklikleri ölçülebilir olur; G76'yı 3. sıradaki işlerle birlikte almak önerilir.

## KVKK ve güvenlik özeti
- **Dışarıya veri çıkaran madde yok:** tüm yapay zekâ maddeleri kullanıcının yerel/kendi model sunucusunu kullanır. G25 ve G18 dizinleri yalnız yerel diskte tutulur ve silinebilir.
- **Kişisel veri sayılabilecek yerel kayıtlar:** G10 (eylem günlüğü), G40–G43 (sohbet dalları/dışa aktarma), G77 (kullanım istatistiği). Hepsi yerel, silinebilir, dışa aktarımda sır maskesi varsayılan açık.
- **Yüksek risk:** G60, G61, G69, G50, G14. Her biri için başlamadan önce kısa tasarım notu + güvenlik testi planı yazılır; gerekirse kurucu onayı istenir.
- **Geri alınması zor işler** (G2 geri yükleme, G35 toplu yeniden düzenleme, G52 yükseltme, G26 birleştirme): önizleme + onay + geri dönüş yolu zorunlu.

## Sonda: bakım ve ölçüm işleri (özellik değil, kısa not)
Ajan araçları için IPC kanal envanteri testi genişletilir (her yeni araç doğrulama işareti taşır); `AIAssistant.tsx` boyutu bütçeyi aşmasın diye yeni arayüz parçaları ayrı bileşen dosyalarına konur; `docs/brain/actions/ai-assistant.md` 20 KB eşiğine yakın: yeni bölümler `docs/brain/details/` altına yazılır.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
