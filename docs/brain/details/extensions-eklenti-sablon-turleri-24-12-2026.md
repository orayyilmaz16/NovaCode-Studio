---
type: ayrinti
parent: extensions
purpose: Eklenti şablon türleri (24.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Eklenti şablon türleri (24.12.2026)

> Üst aksiyon: [[actions/extensions|extensions]].

"Eklenti şablonu oluştur" penceresine **tür** seçici eklendi: `hello` (izinsiz, varsayılan), `active-file` (yalnız `workspace.read`: açık dosyanın satır/sözcük sayısı), `search` (yalnız `workspace.search`: `TODO` içeren dosya sayısı). `extsb:init` üçüncü bağımsız değişken olarak türü alır ve **beyaz listeyle** doğrular (bilinmeyen tür `name` hatası verir, klasör oluşmaz); `buildTemplate` bilinmeyen türde izinsiz varsayılana düşer. Her şablon kendi doğrulayıcımızdan ve yükleyiciden geçer, ağ/`eval`/`require` içermez, var olanın üzerine yazılmaz. İzin yine kullanıcı onayıyla verilir (yönetici adına rıza yok). Test: `ext-api-tuning.test.cjs`.

### workspace.search seçenekleri (24.12.2026)
`nova.workspace.search(query, opts?)` ikinci argüman alır: `{ regex, caseSensitive, wholeWord, files }` (hepsi boolean; başka anahtar/tür reddedilir, iki katmanda: `parseSearchOpts` ve ana süreç `searchOpts`). **Yeni izin yok**: aynı `workspace.search` izni, aynı sınırlar (2-100 karakter, 50 sonuç, 5 çağrı/10 sn, 1,5 sn zaman aşımı, 48 KB sonuç, gizli dosya/`.nova`/kök dışı elenir). `regex` açıkken ana süreçteki ReDoS sezgisi (`buildRe`: iç içe nicelik reddi) + satır uzunluğu sınırı + zaman bütçesi uygulanır; riskli/geçersiz desen `reason: "regex"` döner. `files: true` yalnız göreli yolda arar (`searchFiles`, içerik okunmaz; sonuçta `line` 1, `text` boş). Eklentiye yine yalnız `{ rel, line, text }` gider. Test: `ext-search-modes.test.cjs` (gerçek dosya sistemi + gerçek motor), gerçek Electron `E2E_ONLY=extapi`.

### Sağlık özeti (24.12.2026)
Paletteki "Eklenti durumu" bildirimi her çalışan eklenti için yanıt süresi/CPU/bellek satırına ek olarak **çalışma süresini** (`m:ss`, `formatUptime`), **reddedilen API çağrısı sayısını** (izin yok, hız sınırı, geçersiz argüman; yalnız sayaç) ve **izin özetini** (bilinen kimlikler, boşsa "yok") gösterir (`ExtHost.summaries()`, `healthExtra`). Veri bellekte ve oturum boyunca; içerik/çıktı/sorgu metni tutulmaz, ağa gitmez. Ayrı bir pano penceresi yok (bildirim satırı yeterli bulundu); görsel pano istenirse ayrı iş. Test: `ext-health-summary.test.cjs`, gerçek Electron `E2E_ONLY=exthealth`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[extensions]]
- **Kardeş notlar:** [[eklenti-ajan-araclari]] · [[eklenti-api-tasarimi-ikinci-tur]] · [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]] · [[eklenti-imza-uygulama]] · [[extensions-calisirken-kod-degisimi-algisi-23-12-202]] · [[extensions-dosya-izleme-saglik-olcumu-ve-islem-yali]] · [[extensions-yerel-eklenti-calisma-ortami-23-12-2026-]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
