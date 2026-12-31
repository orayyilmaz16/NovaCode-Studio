---
action: lsp
purpose: Dil sunucuları (LSP): Monaco'nun yerleşik desteği olmayan diller için tamamlama, üzerine gelme, tanıma git, tanılama
komsu-gerekce: "Dil sunucusu istemcisi kendi servisinde yaşar; editör aksiyonlarıyla ortak dosyası yok."
reads: [CLAUDE, PROJECT, security-kvkk, i18n, settings]
writes: [CHANGELOG, DECISIONS, testing]
watches: [src/services/lspClient.ts, src/services/lspStore.ts, src/components/HoverTip.tsx]
enforcedBy: [scripts/tests/lsp.test.cjs]
triggers: ["lsp", "dil sunucusu", "language server", "pyright", "rust-analyzer", "gopls", "clangd"]
type: aksiyon
status: güncel
---
# Aksiyon: Dil sunucuları (LSP)

## Mimari
| Parça | Dosya | Görev |
|---|---|---|
| Ana süreç | `electron/dev/lsp.cjs` | İzinli sunucu tablosu, stdio üzerinden Content-Length JSON-RPC, `initialize`, belge senkronu, yöntem izin listesi |
| IPC | `lsp:status|start|notify|request` + olay `lsp:event` (`state`, `diagnostics`) | Yollar çalışma klasörü içinde olmalı |
| İstemci | `src/services/lspClient.ts` | `bindLsp(editor, path, enabled)`; Monaco tamamlama/hover/tanım sağlayıcıları; `nova:open-file` ile başka dosyaya git |
| Durum | `src/services/lspStore.ts` | Durum çubuğu öğesi (`useLsp`) |
| Bağlantı | `EditorArea.tsx` (`setLspMonaco`, `bindLsp`), `App.tsx` (durum çubuğu, `nova:open-file`) | Ayar `lspEnabled` (editor, varsayılan açık) |

## Desteklenen diller
python (pyright / pylsp), rust (rust-analyzer), go (gopls), c/cpp (clangd), csharp (csharp-ls), php (intelephense), ruby (solargraph), lua (lua-language-server), yaml (yaml-language-server). JS/TS/JSON/CSS/HTML Monaco'nun kendi hizmetini kullanır.

## Güvenlik (gevşetilmez)
- Sunucu **yalnız kullanıcının PATH'inden** çözülür; proje içindeki `node_modules/.bin` vb. çalıştırılmaz (kötü niyetli proje kod çalıştıramasın). Test bunu doğrular.
- Windows'ta yalnız `.exe/.cmd/.bat`; `.cmd` `cmd.exe /d /s /c` ile.
- İzinsiz LSP yöntemi (ör. `workspace/executeCommand`) reddedilir; çalışma klasörü dışı yol reddedilir.
- Kod yalnız yerel sunucu sürecine gider; ağ/yurt dışı aktarım yok. Kurulu değilse durum çubuğunda kurulum ipucu gösterilir; uygulama kendisi kurmaz.
- Çıkışta süreç ağacı kapatılır (`taskkill /T /F`).

## Test
`scripts/tests/lsp.test.cjs`: doğrulama, güvenlik, ve PATH'te pyright varsa gerçek tanılama/hover/tamamlama. Yalnız pyright ile denendi; diğer sunucular aynı protokolü kullanır ama gerçek denemesi yapılmadı. `NOVA_TEST_PATH` ile ek PATH verilebilir. Bkz. [[testing]].

## Denetim düzeltmeleri (17.11.2026)
Sunucu `textDocumentSync` türüne göre artımlı `didChange` (`lsp:start` sonucunda `syncKind`); EOL değişimi veya 100'den fazla birikmiş değişiklikte tam metin. Kapanışta `stopAll({fast:true})`. Alt süreç ortamı `safeEnv` izin listesiyle.

## Denetim düzeltmeleri, ikinci dalga (17.11.2026)
Güvenilmeyen klasörde `lsp:start` `trust-required` döner, `lsp:status` `restricted: true`. Arayüzde ayrı "kısıtlı" durum metni yok (açık iş).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[security-kvkk]] · [[i18n]] · [[settings]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[testing]]
- **Denetleyen testler:** `lsp.test.cjs`
- **İzlediği kod:** `src/services/lspClient.ts`, `src/services/lspStore.ts`, `src/components/HoverTip.tsx` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **İlgili kararlar (tahmini):** [[karar-2026-12#26.12.2026 — ai Çoklu klasör çalışma alanı (G69) kök kümesi + yol doğrulaması genişlemesi, ağaç/LSP/ajan kapsam dışı (kurucu talimatıyla not gösterilmeden uygulandı)|26.12.2026 — [ai  Çoklu klasör çalışma alanı (G69): kök…]] · [[karar-2026-11#12.11.2026 (metin tamponu, hata ayıklama, PTY, LSP)|12.11.2026 (metin tamponu, hata ayıklama, PTY, LSP)]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
