---
type: ayrinti
parent: git-github
purpose: Yapay zekâ kod inceleme modu (Git paneli, 7. iş yükü G37): veri akışı, uydurma yorum süzgeci, sınırlar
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
- **Kardeş notlar:** [[git-cakisma-cozucu]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-arama-stash-bisect]] · [[git-gecmis-dallar]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
