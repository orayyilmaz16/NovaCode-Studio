---
type: ayrinti
parent: obsidian
purpose: Kasa ve beyin iyileştirme akışı (30.12.2026, 1. dilim) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Kasa ve beyin iyileştirme akışı (30.12.2026, 1. dilim)

> Üst aksiyon: [[actions/obsidian|obsidian]].

- `performance` (21,8 → 13,9 KB) ve `qa-automation` (19,7 → 10,9 KB) `kasa-split.mjs` ile `details/` altına bölündü; 5 sahipsiz test ilgili aksiyonun `enforcedBy` listesine bağlandı. Kural testi: `brain-budget.test.cjs` (sahipsiz test yok, 20 KB üstü not yok).
- `.obsidian/graph.json`'daki `scale` farkı Obsidian'ın kendi otomatik kaydıdır (kayan nokta); `auto-commit` zaten yalnız görünüm farkını commit etmez (`graphViewOnly`), ek düzeltme gerekmedi.
- **2. dilim (C1, C2, C3, F3):** `STATE.md` 111 → 68 KB: "Dosya haritası" artık klasör başına özet (dosya sayısı, toplam satır, en büyük 3); dosya başına ayrıntı [[KOD-HARITASI]]'nda. Her kod değişikliğinde STATE'in satır sayısı yüzünden değişmesi de bitti. `npm run karar -- "metin"` karar günlüğünü (+ arşiv) arar; `npm run karar -- --yol <dosya>` o dosyayı anan kararları ve onu izleyen aksiyonları gösterir (`scripts/karar.mjs`, yalnız okur). BACKLOG kayıtları durum sözlüğüne bağlandı (`backlogStats`, test) ve sayı PANO'da görünür.
- **3. dilim (B3, B4, E1, E2):** `doc-audit.test.cjs` yalnız okur: notlarda anılan kod yolları ve `npm run` adları var mı (bilinçli örnek yollar testte gerekçeli listede), tuvallerde var olmayan dosya düğümü yok, zayıf bağlı (≤ 2 bağlantı) not sayısı ≤ 24 (şimdi 14; çoğu şablon ve wiki girişi). Belge gizli bilgi taraması (E2) zaten kasa bekçisinde (`doc-secrets.mjs`), tekrar yazılmadı.
- **4. dilim (D1, F1) ve zaten var olanlar:** `npm run karar -- --ekle "Başlık" "Karar: … Neden: … Sonuç: …"` günlüğün en üstüne bugünün tarihiyle kayıt ekler (`insertEntry`, CRLF korunur, `##` içeren gövde reddedilir). Kasa bekçisi raporuna "Haftanın özeti" eklendi (yeni/değişen not, yeni karar başlıkları, sağlık skoru; bilgi, issue sayısına girmez). **Yeniden yazılmadı çünkü zaten var:** B2 ters dizin = [[KOD-HARITASI]] (kod yolu → aksiyon → test), C2 konu dizini = `DECISIONS.md` `vault:topics` bloğu, C4 karar yaşlanması + bayat açık iş = bekçi bölümleri, C5 açık iş özeti = oturum başı hook'u (`vault-hook.mjs`).
- **5. dilim (D3, D4, B1):** [[ONBOARDING]]'a "İlk gün: 5 not" yolu eklendi. B1 zaten var: `graph.json` 15 renk grubu (tür ve klasör katmanları: harita, aksiyon, ayrıntı, rehber, karar, qa, notlar, sunucu/ajan, şablon, wiki, sürüm, devir, parça). **Mobil okuma (D4):** kasa telefonda yalnız salt okunur gezilmeli; Obsidian Sync/Publish kapalı kalır (not içeriği Obsidian sunucularına, yurt dışına gider; KVKK). Güvenli yol: depoyu cihaza git ile çekip Obsidian mobilde klasör olarak açmak, yazma yapmamak (otomatik commit akışı masaüstündedir).
- **Sıradaki işler (31.12.2026):** tek yerde, kimlikli ve dalga dalga: [[KASA-YOL-HARITASI]] (grafik, tuval, Base, ön yazı şeması, üretilen kataloglar, proje beyni, gezgin v2, wiki, süreç).
- **6. dilim (D2, F4, 30.12.2026):** D2 yapıldı: `Kasa.base`'e "Bu hafta değişenler (son 7 gün)" görünümü (`file.mtime > now() - "7d"`), gerçek Obsidian'da (`npm run obsidian:live`, ayrı profil) 11 görünümün hepsi satır çizdi, hata yok. F4 yapıldı: **Proje beyni not gezgini** (`BrainExplorer.tsx`, palet komutu "Proje beyni", `devDlg: 'brain'`): `docs/brain` (kök, actions, details, decisions, qa) notlarını uygulama içinde SALT OKUNUR gezer. Güvenlik: yalnız `readDirectory`/`readFile` IPC'si (çalışma klasörü doğrulaması ana süreçte), not başına 256 KB, HTML basılmaz (`Markdown` bileşeni, ön yazı ve çift köşeli parantez söz dizimi `brainNotes.ts` ile temizlenir), wikilink yalnız dizindeki notlara çözülür (yol kaçışı null), ağ/analitik/yapay zekâ yok, yazma/silme/komut yok. Gerçek Electron'da (yalıtılmış profil) denendi: pencere açıldı, bağlantıyla gezildi, nottaki `<img onerror>` metin olarak göründü. Testler: `brain-notes.test.cjs`, `brain-explorer.test.cjs`, `i18n.test.cjs` (8 dil).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[obsidian]]
- **Kardeş notlar:** [[kasa-skor-serisi]] · [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[obsidian-gecmis]] · [[obsidian-gorunum-ve-dogrulama]] · [[obsidian-guncel-akis-degisiklikten-kasaya-27-12-2]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
