---
tags: [mimari, rehber]
type: rehber
---
# Mimari genel bakış

> El yazması rehber. Güncel sayılar ve dosya listeleri otomatik üretilen notlardadır: [[STATE]] (kanal ve i18n sayıları), [[KOD-HARITASI]] (kod → aksiyon), `docs/brain/KOD.canvas` (katman tuvali), [[docs/brain/AUDIT|AUDIT]] (denetim). Gizlilik beyanı: [[PRIVACY]]; güvenlik modeli: [[SECURITY]] ve [[actions/security-kvkk|security-kvkk]].

## Üç katman
```mermaid
flowchart LR
  R[Arayüz: React 19 + Monaco<br/>src/] -->|window.electronAPI| P[Köprü: electron-preload.cjs<br/>contextIsolation açık]
  P -->|ipcRenderer.invoke| M[Ana süreç: electron-main.cjs<br/>IPC kaydı, pencere]
  M --> A[electron/ai · git · mcp · remote]
  M --> B[electron/terminal · dev · workspace]
  M --> C[electron/security · app]
```
- **Arayüz (renderer):** `src/App.tsx` kabuk ve durum; `src/components/` görünümler; `src/services/` iş mantığı (saf, testli kısımlar ayrı: `panelLayout.ts`, `fileOps.ts`, `collabRoom.ts`, `devContainer.ts`). Renderer'da **Node erişimi yoktur**; her şey köprüden geçer. Metinler 8 dilde (`src/i18n/`, bkz. [[actions/i18n|i18n]]).
- **Köprü:** `electron-preload.cjs` yalnız adlandırılmış işlevleri açar (`window.electronAPI`); tipleri `src/types.ts`. Her kanal `ipcMain.handle` ile ana süreçte karşılanır.
- **Ana süreç:** `electron-main.cjs` pencereyi, menüyü ve modül kaydını yapar. İş `electron/<konu>/` modüllerindedir (kayıt kalıbı `register({ ipcMain, … })`).

## Ana süreç modülleri ve sahibi olan aksiyon
| Klasör | Ne yapar | Aksiyon |
|---|---|---|
| `electron/ai/` | AI motoru, ajan araçları, commit mesajı, ajan panosu ve yazma kilidi | [[actions/ai-assistant|ai-assistant]] · [[actions/agent-board|agent-board]] |
| `electron/git/` | git, blok sahneleme, GitHub, .gitignore | [[actions/git-github|git-github]] · [[actions/source-control|source-control]] · [[actions/merge-conflicts|merge-conflicts]] |
| `electron/mcp/` | MCP istemci/sunucu, OAuth, depo | [[actions/mcp|mcp]] |
| `electron/remote/` | SSH/SFTP | [[actions/remote-ssh|remote-ssh]] |
| `electron/terminal/` | boru terminali, PTY, bağlantı noktaları | [[actions/terminal|terminal]] |
| `electron/dev/` | hata ayıklayıcı, LSP, test çalıştırma, notebook çekirdeği | [[actions/debugging|debugging]] · [[actions/lsp|lsp]] · [[actions/notebook|notebook]] |
| `electron/workspace/` | dosya sistemi IPC, arama, yerel geçmiş, snippet, şablonlar, eklentiler | [[actions/explorer|explorer]] · [[actions/search-palette|search-palette]] · [[actions/text-buffer|text-buffer]] · [[actions/templates|templates]] · [[actions/extensions|extensions]] |
| `electron/security/` | yol doğrulama, sırlar, güven, ağ koruması | [[actions/security-kvkk|security-kvkk]] |
| `electron/app/` | ajanlar penceresi, güncelleme, analitik, çökme günlüğü | [[actions/updates|updates]] · [[actions/analytics|analytics]] · [[actions/qa-automation|qa-automation]] |

## Güvenlik sınırları (gevşetilmez)
1. **Yol doğrulama:** dosya sistemine dokunan her IPC işleyicisi yolu doğrular (`electron/security/paths.cjs`, çalışma klasörü kapsamı). Doğrulaması görünmeyen işleyici testte bekleyen sayılır: `scripts/ipc-reviewed.json` ([[actions/security-kvkk|security-kvkk]]).
2. **Güven kapısı:** terminal, test çalıştırma, notebook ve Dev Container yalnız **güvenilen klasörde** ve kullanıcı eylemiyle çalışır (`electron/security/trust.cjs`).
3. **Ağ:** dış istekler `netguard` üzerinden; her dış konak `egress` envanterinde olmalıdır (`npm run egress:check`).
4. **HTML:** basılan her yerde `dompurify`; önizleme `allow-same-origin` olmayan sandbox'ta.
5. **Rıza:** analitik ve ticari ileti rıza olmadan çalışmaz; yönetici adına rıza verilmez ([[actions/analytics|analytics]]).

## Veri akışı (özet; ayrıntı ve hukuki dayanak [[PRIVACY]])
| Akış | Tetik | Çıkış yönü |
|---|---|---|
| AI asistanı, tamamlama, arama | kullanıcı | yalnız yerel Ollama (127.0.0.1) |
| GitHub giriş/PR, güncelleme denetimi | kullanıcı / açılış | GitHub (ABD) |
| Eklenti arama/indirme | kullanıcı | Open VSX |
| Ortak düzenleme | kullanıcı ayarı | kullanıcının kendi `wss://` sunucusu |
| SSH/SFTP | kullanıcı | girilen adres |
| MCP araçları | kullanıcı yapılandırması | yapılandırılan sunucu |
| Analitik | rıza + tanımlı adres | **şu an kapalı** (adres tanımsız) |

## Test ve doğrulama katmanları
Birim/davranış testleri `scripts/tests/` (`npm test`, paralel; kural→test bağı her aksiyonun `enforcedBy` alanında, bkz. [[actions/testing|testing]]); gerçek Electron'da `npm run live:check`; erişilebilirlik `a11y:scan`; render bütçesi `perf:render` ([[actions/performance|performance]]); güvenlik/kalite CI'da ([[actions/ci-cd|ci-cd]]). Sürüm ve yayın akışı: [[actions/versioning|versioning]] · [[actions/release|release]].

## Bakım döngüsü
Her turda: aksiyon notu → karar günlüğü → sürüm notu parçası → devir notu ([[actions/doc-sync|doc-sync]]); kasa kendini `npm run brain` ile üretir ve bağlantı bütünlüğünü `brain:check` ile denetler ([[actions/obsidian|obsidian]], [[actions/brain-maintenance|brain-maintenance]]). Terimler için [[SOZLUK]].
