---
type: ayrinti
parent: ai-assistant
purpose: Bağımlılık güvenlik taraması yorumu (G52): onaylı npm audit, yerel model planı, ajana tıklayınca devir, KVKK etkisi
status: güncel
---
# Bağımlılık güvenlik taraması yorumu (G52)

Ayarlar > Yapay zekâ > "Bağımlılık güvenlik taraması" (`src/components/DepAuditPanel.tsx`, servis `src/services/depAudit.ts`).

## Akış
1. Kullanıcı "Taramayı çalıştır"a basar; **ağ bildirimi onayı** çıkar (`daConfirm`). Onaysız IPC (`ai:auditRun`) `not-confirmed` döner.
2. Ana süreç sabit komutu çalıştırır: `npm audit --json` (argüman alınmaz, kabuk enjeksiyonu yok); çalışma klasöründe `package-lock.json` şart; 90 sn zaman aşımı, 2 MB çıktı sınırı.
3. `parseAudit` v2 çıktısını ayrıştırır: ağırlığa göre sıralı en çok 25 paket; ad/başlık satır sonundan arındırılır, bilinmeyen önem `info`.
4. Yerel model (`ai:explain`, tür `dep-audit`) yalnız bulgu özetini alır, ≤10 satırlık plan yazar (önce minor/patch, major = BREAKING işaretli, sürüm uydurmaz, `--force` önermez).
5. "Yükseltmeyi ajana ver" yalnız tıklanınca sohbete ajan kipinde istem yollar (tek tek yükselt, her adımda test, toplu major yok, major için sor, bozulursa geri al). Ajanın dosya/komut işlemleri yine onay ister.

## KVKK / güvenlik
- **Veri:** paket adı + sürümü (npm kayıt sunucusuna, `npm audit` tarafından). Kod ve dosya içeriği gitmez; modele yalnız bulgu özeti gider (yerel Ollama).
- **Amaç / hukuki sebep:** güvenlik açığı bulma; kullanıcının açık onayı. **Saklama:** yok (bellekte). **Yurt dışı:** npm kayıt sunucusu yurt dışında olabilir (onay metni söyler).
- Otomatik tarama yok; yükseltme otomatik yapılmaz.

## Sınır
`pip-audit` yok (yalnız npm); sonuç geçmişi tutulmaz; ajanı kendiliğinden başlatmaz.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[is-yuku-7-tur-sohbet-git-olcum]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

**Python (26.12.2026):** `package-lock.json` yoksa ve `requirements.txt` varsa `pip-audit -r requirements.txt -f json` (kabuksuz `execFile`, PATH'te pip-audit gerekir; yoksa `no-lock` iletisi). `parseAudit` pip-audit biçimini de ayrıştırır (ciddiyet bilgisi yok → `info`, başlıkta kimlik; düzeltme sürümü `fixTo`). Veri: paket adı/sürümü PyPI/OSV'ye gider; onay metni (8 dil) bunu söyler. Test: `dep-audit.test.cjs`.
