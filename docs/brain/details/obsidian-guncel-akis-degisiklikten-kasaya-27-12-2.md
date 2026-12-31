---
type: ayrinti
parent: obsidian
purpose: Güncel akış: değişiklikten kasaya (27.12.2026, v1.43 hazırlığı) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Güncel akış: değişiklikten kasaya (27.12.2026, v1.43 hazırlığı)

> Üst aksiyon: [[actions/obsidian|obsidian]].

Bir iş bitince kasa şu sırayla kendiliğinden güncel kalır; elle yalnız ilk iki adım yazılır.
1. **Aksiyon notu** (`docs/brain/actions/<alan>.md`): davranış/kural; yeni kod dosyası aksiyonun `watches:` alanına girer (watch-coverage testi), notun boyutu < 19,5 KB (büyüyenin ayrıntısı `details/`). **Karar** `DECISIONS.md` en üste (tarihli), **devir notu** `npm run durum:add` (açık iş `Açık: …` ile haritaya düşer), **sürüm notu** `npm run changelog:add` (tr+en).
2. **Üretilenler** (`npm run brain`): `STATE`, `MAP`(+canvas'lar), `AUDIT`, `vault:*` blokları, "Açık işler" ve "İlgili kararlar" bağlantıları, wiki aynası. Denetim: `brain:check`, `obsidian:check`, `docs:check`, `docs:secrets`.
3. **Sürüm** (`release.mjs prepare`, günlük `auto-release.yml` ya da elle *Run workflow*): `changelog.d/` parçaları → `CHANGELOG.md` + `release-notes/vX.Y.Z.md` + [[VERSIONS]] + `MAP`'in "Sürümler" satırı + `CLAUDE.md`/`AGENT.md` sürüm blokları; PR birleşince CI etiket + GitHub Release.
4. **Haftalık bekçi** ([[obsidian-bekci]]): bayat belge, kod kayması, boyut bütçesi, wiki kayması; tek issue.

Son turun (v1.43.0 adayı) kasadaki izleri: ortak düzenlemede sohbet/yorum ([[collab-invite]]), sunucu oda sınırları (`NOVA_SYNC_MAX_DOC_BYTES`, `NOVA_SYNC_MAX_COMMENTS`; [[sync-deploy]]), Python ajan hata ayıklama + koşullu/adım/ifade ([[debugging]]), `run_command` etkilerinin kontrol noktasıyla geri alınması ve döngü bekçisi ([[agent-board]], [[ai-ajan-akis]]), G32 tutarlılık denetimi ([[editor-tools]]), büyük dosya bölmeleri ve App.tsx bölmesi ([[ui-design]], [[actions/audit|audit]]). Gerçek yerel modelle (qwen2.5-coder:7b) deneme sonuçları ilgili aksiyon notlarında. Obsidian'da bunları görmek için **Graph view**'de bu notlardan birini aç → *Local graph* derinlik 2.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[obsidian]]
- **Kardeş notlar:** [[kasa-skor-serisi]] · [[obsidian-baglanti-sistemi]] · [[obsidian-bekci]] · [[obsidian-gecmis]] · [[obsidian-gorunum-ve-dogrulama]] · [[obsidian-kasa-ve-beyin-iyilestirme-akisi-30-12-20]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
