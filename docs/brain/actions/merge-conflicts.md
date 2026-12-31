---
action: merge-conflicts
purpose: Dal ile main birleşirken sık çıkan çakışmaları dosya başına bilinen kurala göre otomatik çözmek (npm run sync:main)
komsu-gerekce: "Tek betik (sync-main) ve tek test; başka aksiyonla kesişmez."
reads: [CLAUDE, AGENT, CHANGELOG, versioning, doc-sync]
writes: [DECISIONS, AGENT]
watches: [scripts/sync-main.mjs]
enforcedBy: [scripts/tests/sync-main.test.cjs]
triggers: ["çakışma", "conflict", "merge", "birleştir", "rebase", "PR çakışıyor", "CONFLICTING"]
type: aksiyon
status: güncel
---
# Aksiyon: Birleştirme çakışmaları

**Sorun:** PR'lar sık `CONFLICTING` oluyordu. Neden: birkaç dosya hem dalda hem `main`'de **otomatik** yazılıyor. `main` bir sürüm çıkarınca `CHANGELOG.md` `Unreleased` maddeleri sürüm bölümüne taşınır, sürüm blokları değişir; dal da aynı dosyalara kendi notunu ekler. Çakışmalar içerik çatışması değil, **üretilen veya yalnız eklenen** alanlardır; kuralı dosya başına bellidir.

## Kullanım
```
npm run sync:main                 # origin/main'i birleştirir, bilinenleri çözer, belgeleri yeniden üretir, merge commit atar
npm run sync:main -- --no-commit  # çözer, commit atmaz
npm run sync:main -- --continue   # kalanı elle çözdükten sonra bitirir
```
Push yapmaz (`git push origin HEAD` sonra elle/otomatik). Bilinmeyen çakışmaya dokunmaz: birleştirme açık kalır, dosyalar listelenir, çıkış kodu 2. Çözüm sonrası `brain:check` geçmezse commit atılmaz (çıkış 3).

## Dosya başına kural (`scripts/sync-main.mjs`)
| Dosya | Çözüm | Neden |
|---|---|---|
| `CHANGELOG.md` | main'in dosyası alınır; dalın `Unreleased` maddelerinden main'de **olmayanlar** (kalın başlık eşleşmesi) `### tr` / `### en` altına geri konur | main sürümü çıkarınca maddeleri taşır; yayımlananlar çoğalmaz, yeniler kaybolmaz |
| `docs/brain/STATE.md`, `VERSIONS.md`, `release-notes/*` | main | koddan/etiketten üretilir |
| `package.json`, `package-lock.json` | yalnız `"version"` satırı çakışıyorsa main; bağımlılık çakışması **elle** | sürüm artışı main'dedir |
| `README.md`, `SECURITY.md`, `CLAUDE.md`, `AGENT.md` | `<!-- ad:start/end -->` bloğundaki çakışma main, sonra `docs:sync` yeniden üretir; blok dışı **elle** | blokları `top-docs.mjs`/`release.mjs` yazar |
| `AGENT.md` (blok dışı, ör. **Durum**) | iki taraf korunur (union) | notlar yalnız eklenir |
| Kasa üretimi: `docs/brain/MAP.md`, `MAP.canvas`, `KOD-HARITASI.md`, `SURUM-HARITASI.md`, `AUDIT.md`, `audit-baseline.json`, `durum.d/README.md`, `changelog.d/README.md`, `.obsidian/graph.json` (13.12.2026) | main | `scripts/vault.mjs`/`audit-scan` baştan üretir; `sync:main` birleştirdikten sonra ikisini de çalıştırır |
| `docs/brain/DECISIONS.md` | iki tarafın kararı korunur (union); `vault:archive` bloğu main | karar elle eklenir, iki dal de en üste yazar; `vault.mjs` sıralar ve eskileri arşive taşır |
| `docs/brain/decisions/karar-*.md` (aylık arşiv) | iki tarafın kayıtları **birleşir** (tekrarsız, yeniden eskiye); başlık main | iki dal aynı aya kayıt taşıyabilir; "theirs" alınsaydı bir tarafın kararı kaybolurdu |
| `docs/**` içindeki `<!-- vault:* -->` blokları | main | bağlantı blokları yeniden üretilir; bloğun dışındaki elle yazılan metin elle çözülür |
| `docs/brain/LOG.md` | union (`.gitattributes` `merge=union` ile git de yapar) | yalnız eklenen günlük |
| Diğer her şey (kod, aksiyon belgeleri, `DECISIONS.md`) | **elle** | anlam kararı gerekir |

## Stop hook'a bağlantı (11.12.2026)
`scripts/auto-commit.mjs` `auto/*` dalında main'i birleştirirken çakışırsa birleştirmeyi geri alır; **ağaç temizse** `scripts/sync-main.mjs`'i çalıştırır. Tümü çözülürse devam eder (push o turun sonunda yine hook'tadır). Kalan çakışma varsa yarım birleştirme bırakılmaz (geri alınır), rapora `npm run sync:main` önerisi yazılır. Ağaç kirliyse (hook commit'ten önce çalışır) o tur denenmez; commit sonrası sonraki Stop'ta denenir.

## Kökten azaltma: çakışmasız sürüm notu
`CHANGELOG.md` `Unreleased` yerine `changelog.d/` parçaları (bkz. [[versioning]]) ve PR'a otomatik bildirim (`.github/workflows/pr-conflict.yml`: `main` ilerleyince çakışan açık PR'a `conflict` etiketi + tek yorum, çözülünce etiket kalkar; kod değiştirmez, birleştirmez).

Devir notları da aynı şekilde `durum.d/` parçalarındadır ([[doc-sync]]); `AGENT.md` bloğu yeniden üretildiği için çakışırsa `sync:main` main'inkini alıp bloğu yeniden basar.

## Ne zaman çalıştır
- PR `CONFLICTING` görününce, ya da `main` sürüm çıkardıktan sonra dalı güncellerken.
- `auto/*` dalında Stop hook'un sürüm hazırladığı PR, başka bir PR'dan önce birleşirse: `sync:main`, ardından `git push origin HEAD`.

## Sınırlar
- Dal kendi `release prepare` çıktısını (`release-notes/vX.Y.Z.md`) taşıyorsa ve `main` aynı sürümü başka PR'dan çıkardıysa iki not dosyası kalabilir: dalınkini sil, `node scripts/release.mjs plan` ile yeniden hesapla.
- Betik `--force`, rebase veya main'e doğrudan yazma yapmaz.
- Test: `node scripts/tests/sync-main.test.cjs` (ayrıştırma, strateji, CHANGELOG, geçici depoda gerçek birleştirme).

## Üretilen dosyalar (22.12.2026)
`PANO.md`, `TEST.canvas`, `IPC.canvas` ve `RAPOR.canvas` çakışmada "theirs" alınır ve `npm run brain` ile yeniden üretilir (`sync-main.mjs`); elle birleştirilmez.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[AGENT]] · [[CHANGELOG]] · [[versioning]] · [[doc-sync]]
- **Yazar:** [[DECISIONS]] · [[AGENT]]
- **Kullanıcı belgesi:** [[Git-ve-GitHub]] · [[Git-and-GitHub]]
- **Denetleyen testler:** `sync-main.test.cjs`
- **İzlediği kod:** `scripts/sync-main.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **İlgili kararlar (tahmini):** [[karar-2026-12#24.12.2026 — git Çakışma çözücü, fark editörü kenar çubuğundan satır seçimi, büyük blok sayfalama, yürütme biti, ortak onay penceresi (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — [git  Çakışma çözücü, fark editörü kenar ç…]] · [[karar-2026-12#11.12.2026 — git PR çakışmaları için `sync main` (dosya başına otomatik çözüm)|11.12.2026 — [git  PR çakışmaları için `sync:main` (dos…]] · [[karar-2026-12#11.12.2026 — sürüm Sürüm notları parça dosyalarına (`changelog.d/`) taşındı; PR çakışma bildirimi|11.12.2026 — [sürüm  Sürüm notları parça dosyalarına (`…]] · [[karar-2026-11#25.11.2026 — ci Dependabot auto-merge kapsamı genişledi|25.11.2026 — [ci  Dependabot auto-merge kapsamı genişle…]]
- **Son sürümler (tahmini):** [[v1.41.0]] · [[v1.12.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
