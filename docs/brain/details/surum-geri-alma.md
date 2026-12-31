---
type: ayrinti
parent: ci-cd
purpose: Kötü çıkan sürümde geri alma kılavuzu: neyi güvenle yapabilirsin, neyi onay istiyor, ileriye düzeltme (29.12.2026)
status: güncel
---
# Sürüm geri alma kılavuzu (29.12.2026)

> Üst aksiyon: [[actions/ci-cd|ci-cd]]. Bu bir kılavuzdur; komutları çalıştırmadan önce durumu `gh release view <etiket>` ile gör.

## Temel gerçek
- Kurulu uygulama **kendiliğinden eski sürüme dönmez** (`electron-updater` sürüm düşürmez). Kötü sürümü kuran kullanıcıyı düzeltmenin tek yolu daha yeni bir sürümdür: **ileriye düzelt** (patch).
- Geri alma, yeni kullanıcı/güncelleyenlerin kötü sürümü **almasını durdurmaktır**.

## Karar ağacı
1. **Kırık ama ölümcül değil** (görsel hata, tek özellik): düzeltmeyi yap, `changelog.d` ekle, auto-release patch'i çıkarır (≈ 7 dk). Geri alma gerekmez.
2. **Eksik dosya** (ör. v1.44.6'da Intel dmg yoktu): `verify-release` işi zaten issue açar. Düzeltme + yeni patch (v1.44.7 böyle çıktı).
3. **Açılmıyor / veri kaybı / güvenlik açığı:** önce yayılmayı durdur, sonra düzelt:
   - `gh release edit <etiket> --prerelease` → Release "latest" olmaktan çıkar; yeni güncellemeler bir önceki kararlıya bakar. **Bu adım güvenle geri alınabilir** (`--prerelease=false`).
   - Hemen düzeltme patch'ini çıkar (madde 1).
   - Kullanıcıya duyuru gerekiyorsa Release notuna uyarı satırı ekle (`gh release edit <etiket> --notes-file ...`).

## Onay isteyenler (yapmadan önce kurucuya sor)
- Etiketi silmek (`git push --delete origin <etiket>`) ya da Release'i silmek: geri getirilemez, güncelleyici ve bağlantılar kırılır.
- Release'i taslağa (draft) almak: indirme bağlantıları kaybolur.
- `ci-cd.yml` `workflow_dispatch release_tag=<etiket>` ile aynı etiketi yeniden üretmek: Release varlıklarının üzerine yazar, kullanıcıların elindeki sha512 ile uyuşmazlık yaratabilir. Yalnız eksik dosya tamamlamak için ve onayla.
- `--force` ile `main`'e yazmak: yasak.

## Güncelleme kanalları
- Kararlı kanal `releases/latest`'i izler; beta `beta*.yml` dosyalarını. Kötü bir beta kararlıyı etkilemez (ön sürüm "latest" olmaz).
- Kötü beta için: sonraki betayı çıkar ya da Release'i `--prerelease` zaten; ek adım gerekmez.

## Doğrulama (geri alma sonrası)
- `gh api repos/<sahip>/<depo>/releases/latest --jq .tag_name` beklenen sürümü göstermeli.
- `latest.yml`, `latest-mac.yml`, `latest-linux.yml` Release'te var ve sürüm numarası doğru.
- Yayın sonrası kurulum duman testi (`kurulum-duman`) ve imza doğrulama issue açmadı.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ci-cd]]
- **Kardeş notlar:** [[ci-cd-electron-chromium-ve-node-js-hep-guncel-]] · [[ci-cd-gecmis]] · [[ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a]] · [[ci-cd-kurucu-adimlari]] · [[ci-cd-otomasyon-2026-11]] · [[ci-cd-otonom-akis-ozeti-25-11-2026]] · [[ci-cd-pr-ozeti-16-12-2026-anahtarsiz]] · [[ci-cd-surum-hizlandirma-04-12-2026]] · [[ci-cd-yol-haritasi-kayit]] · [[ci-cd-yol-haritasi]] · [[ci-hizlandirma-29-12]] · [[kod-imzalama-arastirma]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Kademeli yayın (B1, 30.12.2026)
`Actions → Kademeli yayın (elle)`: etiket + yüzde (10/25/50/100). Release'in `latest*.yml` / `beta*.yml` bildirimlerine `stagingPercentage` yazar; electron-updater o sürümü yalnız o yüzdedeki kullanıcılara gösterir. **Hiçbir şey otomatik değildir:** çalıştırılmayan sürüm %100 çıkar (bugünkü davranış). Önerilen: beta etiketinde dene (25 → 100), sonra kararlıda kullan. Artırmak için daha yüksek yüzdeyle yeniden çalıştır; **geri çekmek** için daha düşük yüzde ya da `gh release edit <etiket> --prerelease`. Yalnız .yml dosyaları değişir (imzalı paketlere dokunulmaz; sha512 aynı). Kural: yüzde 100 anahtarı kaldırır.
