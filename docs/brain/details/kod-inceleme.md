---
type: ayrinti
parent: git-github
purpose: Yapay zekâ kod inceleme modu (Git paneli, 7. iş yükü G37): veri akışı, uydurma yorum süzgeci, sınırlar
status: güncel
---
# Yapay zekâ kod inceleme

> Üst aksiyon: [[actions/git-github|git-github]]. Liste: [[is-yuku-7-tur]] G37. Kod: `src/services/codeReview.ts`, `src/components/CodeReviewPanel.tsx`. Test: `scripts/tests/code-review.test.cjs`.

Git panelinde (yapay zekâ varken ve değişiklik varken) "Değişiklikleri yapay zekâ ile incele": `git diff HEAD` (`git:diffText`, gizli dosya blokları ana süreçte atılır) → `annotateDiff` eklenen satırları yeni dosya numarasıyla işaretler (`+L12| kod`), ≤5500 karakter, `redactText` ile sırlar maskelenir → `ai:explain` türü `code-review` (yerel Ollama; ana süreçte `scrubSecrets`; `aiExplainModel` tercihi geçerli) → model `yol:SATIR | hata/stil/güvenlik | yorum` satırları döner.

**Uydurmaya karşı:** `parseReview` yalnız farkta gerçekten EKLENEN dosya+satıra işaret eden yorumları gösterir; olmayan dosya/satır, bilinmeyen etiket, biçimsiz satır atılır ve "N yorum atıldı" diye sayılır. En çok 8 yorum, aynı satır bir kez. Yorum düz metin (HTML basılmaz).

**Düzeltmeye çevir:** `askAssistant(fixPrompt, 'agent')` ajanı dar kapsamlı bir görevle başlatır; düzenleme/komut onayı normal onay kipine tabidir (otomatik uygulama yok). Satıra git: dosya açılır, 300 ms sonra `goToLine`.

KVKK/güvenlik: fark yalnız yerel modele gider, saklanmaz, günlüğe girmez; yeni IPC yok. Açık: yalnız çalışma ağacı (dal farkı/PR yok); uzun farkın yalnız ilk bölümü incelenir; yorum başına "yok say/kalıcı not" yok; gerçek Ollama ile elle denenmedi (sahte çıktıyla testli); küçük modeller sık yanılır, bu yüzden doğrulama süzgeci var.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[git-github]]
- **Kardeş notlar:** [[git-cakisma-cozucu]] · [[git-calisma-agaci-pr-rebase]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-arama-stash-bisect]] · [[git-gecmis-dallar]] · [[git-yerel-sahneleme-gecmis]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Commit bölme önerisi (G58)
Git panelinde ≥3 değişen dosya ve yerel model varken 'Commit bölme önerisi' (`CommitSplitPanel`, `src/services/commitSplit.ts`): `ai:explain` türü `commit-split` dosyaları 2–5 mantıksal gruba ayırır (`GROUP: <conventional başlık>` + `- yol`). **Yalnız yollar + durum harfi gider** (içerik yok; en çok 60 dosya, yol ≤160; gizli dosya ve satır sonlu yol listeye hiç girmez ve 'N dosya alınmadı' denir). `parseSplit` uydurma/yinelenen yolu atar (sayılır), dağıtılmayanları 'Diğer değişiklikler' grubuna koyar, en çok 6 grup. 'Bu grubu sahnele' = sahnedeki grup dışı dosyaları **onayla** sahneden çıkar → grubu sahnele → başlığı commit taslağına yaz; yalnız index değişir, çalışma ağacına dokunmaz, commit/atma yok (commit kullanıcıda). Açık: dosya düzeyinde (blok/parça bazlı bölme yok); modelden içerik farkı bilgisi verilmediği için gruplama yol/ada dayanır; gerçek Ollama ile elle denenmedi. Test: `commit-split.test.cjs`.

## Gözden geçiren ajan: ajanın değişiklikleri (G28)
Kod inceleme panelinde, son ajan turunda dosya değiştiyse (`useAgentTouched`, G65) 'Ajanın değişikliklerini incele (n dosya)' düğmesi çıkar. `reviewChanges(root, only)` çalışma ağacı farkını `filterDiffByFiles` ile yalnız ajanın dokunduğu dosyalara indirir (kök dışı yol eşleşmez), kalanı G37 akışıdır: salt okunur `code-review` istemi, uydurma satır yorumları atılır, bulgu 'Düzelt' ile ajana geri verilir. Süzülmüş fark boşsa 'ajanın dosyaları değişiklik listesinde yok' denir. Yeni veri/IPC yok. Açık: ayrı bir 'gözden geçiren' yönergesi/modeli seçimi yok (aynı yerel model ve istem); ajan turu bitince kendiliğinden başlamaz (kullanıcı tıklar); yalnız çalışma ağacı. Test: `code-review.test.cjs` (G28 bölümü).
