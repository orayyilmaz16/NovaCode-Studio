---
tags: [rehber, nerede]
type: rehber
purpose: Sık sorulan "X nerede, nasıl yapılır?" sorularının kısa cevap dizini: komut, dosya ve ilgili aksiyon
status: güncel
---
# X nerede? (sık sorular)

> Elle yazılır; her satırdaki yol, komut ve aksiyon `scripts/tests/kasa-stil.test.cjs` ile gerçekten var mı diye denetlenir. Terimler için [[SOZLUK]], okuma sırası [[BRAIN]], ilk gün [[ONBOARDING]]. Alan için tek komutla okuma planı: `npm run beyin -- <aksiyon>`.

| Soru | Cevap | Aksiyon |
|---|---|---|
| Bir alanda neyi okuyacağım? | `npm run beyin -- ci-cd` (aksiyon, ayrıntı, kod, test, karar sırayla) | [[actions/brain-maintenance]] |
| Bu dosyayı hangi not izliyor? | `npm run karar -- --yol src/App.tsx` ve [[KOD-HARITASI]] | [[actions/doc-sync]] |
| Neden böyle yapılmış? | `npm run karar -- "metin"`; kararlar [[DECISIONS]] | [[actions/brain-maintenance]] |
| Testi nasıl koşarım? | `npm test`; tek test: `node scripts/tests/<ad>.test.cjs` | [[actions/testing]] |
| Hangi test neyi koruyor? | `docs/brain/katalog/TESTLER.md` ve [[TEST.canvas]] | [[actions/testing]] |
| Kasa/belge denetimi? | `npm run brain:check`, üretim: `npm run brain` | [[actions/obsidian]] |
| İş akışları ne zaman çalışır? | `docs/brain/katalog/WORKFLOWS.md` ve [[ISAKISI.canvas]] | [[actions/ci-cd]] |
| Sürüm notu nasıl yazılır? | `npm run changelog:add -- --tag fix --slug ad --tr "…" --en "…"` | [[actions/versioning]] |
| Devir notu nasıl eklenir? | `npm run durum:add -- --slug ad --text "… Açık: …" --dogrula "dosya:yol"` | [[actions/doc-sync]] |
| Açık işler nerede? | `npm run durum:dogrula` ve [[MAP]] "Açık işler" | [[actions/doc-sync]] |
| Yeni arayüz metni nereye? | `src/i18n/uiText*.ts` (8 dil); kapsam: `docs/brain/katalog/I18N-KAPSAMA.md` | [[actions/i18n]] |
| Dış istek (KVKK) envanteri? | `docs/brain/details/security-dis-istekler.md` ve [[VERI.canvas]] | [[actions/security-kvkk]] |
| Analitik ne gönderir? | `docs/brain/katalog/ANALITIK.md` | [[actions/analytics]] |
| Bağımlılık lisansları? | `docs/brain/katalog/LISANS.md` | [[actions/security-kvkk]] |
| Çakışmayı nasıl çözerim? | `npm run sync:main` | [[actions/merge-conflicts]] |
| Kasada grafik süzgeci? | [[MAP]] "Grafik görünümleri" ve "Göreve göre odak" | [[actions/obsidian]] |
| Sıradaki kasa işleri? | [[KASA-YOL-HARITASI]] | [[actions/obsidian]] |
| Sıradaki proje/depo işleri? | [[PROJE-YOL-HARITASI]] | [[actions/obsidian]] |
| Yeni özellik ve iyileştirme fikirleri? | [[OZELLIK-IYILESTIRME-LISTESI]] | [[PROJE-YOL-HARITASI]] |
| Kamuya açık yol haritası? | [[ROADMAP]] | [[PROJE-YOL-HARITASI]] |
| Destek, davranış kuralları? | [[SUPPORT]] · [[CODE_OF_CONDUCT]] | [[actions/obsidian]] |
