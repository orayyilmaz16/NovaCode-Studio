---
type: ayrinti
parent: ai-assistant
purpose: Mimari (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Mimari

> Üst aksiyon: [[actions/ai-assistant|ai-assistant]].

| Parça | Dosya | Görev |
|---|---|---|
| Motor (ana süreç) | `electron/ai/ai.cjs` (IPC, agent döngüsü, onay/rıza, durum) + `ai-tools.cjs` (TOOLS, `runTool`, yol/komut güvenliği, `scrubSecrets`) + `ai-provider.cjs` (taban adres, SSE akışı, takılma bekçisi, düz metin araç çağrısı) + `ai-prompts.cjs` (sistem istemi, persona, düşünme düzeyi, içgörü ayrıştırma); yerel dikte `whisper.cjs`, satır içi tamamlama `completion.cjs` | Sağlayıcı bağdaştırıcıları, SSE akışı, agent döngüsü, araçlar, onay, dikte, özel komutlar. Testler `ai.cjs` `_test` yüzeyini kullanır (bölünme 12.12.2026, yüzey aynı) |
| Arama | `electron/workspace/search.cjs` | Dosya listesi + metin arama (paletle ve `search_text` aracıyla ortak) |
| Gizli değer | `electron/security/secrets.cjs` | Yalnız `collabToken` (AI anahtarı yok) |
| Preload / tipler | `electron-preload.cjs`, `src/types.ts` | `ai.run/cancel/approve/transcribe/commands/onEvent`, `search.*`; `AiRunRequest`, `AiEvent` |
| Arayüz | `src/components/AIAssistant.tsx`, `ChatSessions.tsx`, `ModelMenu.tsx`, `ThinkingMenu.tsx` | Sohbetler/oturumlar, mod, akış, araç kartları, onay, görsel, mikrofon, eğik çizgi komutları |
| İstemci | `src/services/aiClient.ts`, `useDictation.ts`, `editorBridge.ts` | Oturum deposu (localStorage), kayıt kancası, Monaco köprüsü (seçim/ekleme) |
| Ayarlar | `settingsSchema.json` → kategori `ai` | Mod, düşünme, bağlam, onaylar, dikte dili/otomatik gönder (model panelden) |

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[is-yuku-7-tur-sohbet-git-olcum]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
