---
type: ayrinti
parent: testing
purpose: Otomatik testin göremediği şeyler için adım adım elle deneme rehberi (gerçek pencere, gerçek SSH, Release); her madde "ne görmeliyim" ile biter
status: güncel
---
# Elle test rehberi

> Üst aksiyon: [[actions/testing|testing]]. Otomatik testler (`npm test`) mantığı sınar; aşağıdakiler gerçek pencere, gerçek sunucu ve Release gerektirir. Her madde 1–3 dakikadır. Bulduğun hatayı olduğu gibi yaz, düzeltilir.

## 0. Hazırlık
1. Çalışan masaüstü uygulamayı kapat, sonra `npm run electron:dev`.
2. Gerçek veri kullanma: deneme klasörü olarak depo içindeki bir klasör ya da boş bir klasör aç.

## 0b. Otomatik arayüz denetimi (önce bunu çalıştır)
`npm run build && npm run smoke:ui` gizli bir Electron penceresinde uygulamayı açar: çökme, konsol hatası, hata ekranı, boş arayüz, yatay taşma ve ilk render süresi. `npm run smoke:matrix` aynısını 8 dil × 3 pencere boyutunda (24 kombinasyon, Arapçada RTL dahil) yapar. 21.12.2026: ikisi de bulgusuz geçti (ilk render ~0,5–1 sn). Aşağıdaki maddeler bunun göremediği **etkileşimlerdir** (düğmeye basma, dosya indirme, gerçek sunucu).

## 1. Uzak klasörde arama (SSH)
**Otomatik:** `npm test` içindeki `ssh-sftp` (sahte sunucu, gerçek SSH protokolü) ve `ssh-search` testleri. Gerçek OpenSSH için: Docker Desktop'ı aç → `npm run ssh:live` (tek kullanımlık kapsayıcı, yalnız 127.0.0.1, bitince silinir; Docker kapalıysa atlar).
**Elle (kendi sunucunla):**
1. Uzak menüsünden profil ekle, bağlan, parmak izini kontrol edip onayla, bir proje klasörü aç.
2. Ctrl+Shift+F, projede geçen bir sözcüğü yaz.
3. **Görmeli:** sonuçlar listelenir, birine tıklayınca dosya açılır. Regex düğmesini aç: sonuç boş ve "yalnız düz metin" notu çıkar. Çok büyük klasörde "kısmi olabilir" notu çıkar. `.env` içindeki bir sözcük bulunmaz.

## 2. Markdown → HTML dışa aktarma
(Otomatik: `npm run build && npm run e2e:live` bu adımı ve 3'ü gerçek uygulamada sürer; elle bakmak istersen aşağıdaki adımlar.)
1. Bir `.md` aç, önizlemeyi aç, indir düğmesine bas.
2. **Görmeli:** `.html` iner; tarayıcıda açınca biçim bozulmaz, bağlantılar "metin (adres)" düz yazı, betik çalışmaz. Mermaid şeması varsa çizili gelir.

## 3. Snippet dışa/içe aktarma
1. Snippet düzenleyicide Dışa aktar: JSON iner. Birkaç satırı değiştirip İçe aktar.
2. **Görmeli:** metin kutusuna yüklenir, Kaydet'e basana dek kalıcı olmaz. 256 KB üstü ya da JSON olmayan dosya anlaşılır bir hata verir.

## 4. Ajan geçmişi çizelgesi
1. Ajanlar penceresinde en az 2 görevi bitir, "Geçmiş" bölümünü aç.
2. **Görmeli:** üstte "Zaman çizelgesi" ve her çalıştırma için bir çubuk; üstüne gelince başlık ve süre. 1 kayıt varsa çizelge görünmez.

## 5. Kasa (Obsidian)
1. `npm run obsidian:live` (senin Obsidian'ına dokunmaz).
2. **Görmeli:** tüm tuvallerde "kırpılan 0", 8 Base tablosunda "tamam". Çıktı klasöründeki PNG'lerde `IPC.canvas` okunur olmalı.

## 6. Release ve SBOM
1. GitHub → Releases → son sürüm.
2. **Görmeli:** ekte `sbom.cdx.json` (CycloneDX, `devDependencies` yok). Eksikse Actions'ta "SBOM üret" adımına bak; adım düşse bile sürüm çıkar (tasarım gereği).

## Hâlâ açık (senin kararın/girdin gerekir)
- Analitik ENDPOINT için alan adı. Eski-00/01 için gerçek GitHub girişi (belirteci sohbete yapıştırma). Ajan geçmişi kabul listesindeki `by: "agent"` 16 kayıt. SBOM imzalama (ek izin ister).

İlgili: [[docs/brain/actions/qa-automation|qa-automation]] · [[docs/brain/actions/ci-cd|ci-cd]] · [[docs/brain/actions/release|release]] · [[docs/brain/actions/remote-ssh|remote-ssh]] · [[docs/brain/actions/preview|preview]] · [[docs/brain/actions/agent-board|agent-board]]

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[testing]]
- **Kardeş notlar:** [[testing-gecmis]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
