---
type: ayrinti
parent: extensions
purpose: Eklenti ajan aracı kaydı (G61): agent.tool izni, contributes.tools, işçi API'si, onay/çıktı/profil kuralları, KVKK
---
# Eklenti ajan araçları (G61)

Yerel eklentiler (yalıtılmış çerçeve, bkz. [[eklenti-api-tasarimi]]) kullanıcı onayıyla yapay zekâ ajanına araç ekleyebilir.

## Eklenti tarafı
- `extension.json`: `"permissions": ["agent.tool"]` + `"contributes": { "tools": [{ "name": "say_hello", "description": "…" }] }`. Araç adı `a-z0-9_` (tek alt çizgi, ≤30), en çok 5 araç, açıklama ≤200 (bidi/denetim karakteri yok). İzin yoksa araç beyanı manifestte reddedilir (`tool-permission`).
- Kod: `nova.agent.registerTool('say_hello', async (text) => 'sonuç')`; işleyici düz metin alır, düz metin döndürür (≤8000 karakter; metin değilse çıktı yok sayılır). Ağ ve dosya yazma yine yok.
- Onay penceresi izin satırını gösterir (`esbPermAgentTool`, 8 dil); izin, eklenti özetine bağlı onayın parçasıdır (kod değişirse yeniden onay).

## Akış
1. Çalışma zamanı (`extSandboxRuntime.ts`) çalışan eklentilerin araçlarını `ai:extToolsSet` ile ana sürece bildirir; ana süreç biçimi yeniden doğrular (`ext-agent-tools.cjs sanitize`) ve ajan araç listesine `ext__<eklenti>__<araç>` adıyla ekler (yalnız ajan kipi).
2. Ajan çağırınca **her seferinde** kullanıcı onayı çıkar (özet `eklenti › araç`, önizleme girdi); otomatik onay yok. Reddedilirse eklentiye bir şey gitmez.
3. Onaydan sonra `ai:extToolCall` olayı renderer'a gider; `ExtHost.callTool` manifest beyanını + `agent.tool` iznini + girdi sınırını (2000) yeniden denetler, çerçeveye `run` (`tool:<ad>`) yollar; sonuç `ai:extToolResult` ile döner (20 sn zaman aşımı, ajan iptalinde temizlenir).
4. Çıktı sır maskelenir, 8000'e kırpılır, "güvenilmeyen içerik" notuyla modele döner ve ajan döngüsündeki enjeksiyon taramasından geçer.
5. Profiller (danış/klasör/testler) bu araçları MCP gibi kapatır (`agent-guard.cjs`).

## KVKK / güvenlik
Veri: ajanın verdiği düz metin + eklentinin döndürdüğü düz metin (yalnız bellekte, cihazdan çıkmaz; eklenti ağa erişemez). Amaç: eklentiyle genişletilmiş ajan. Hukuki sebep: kullanıcının eklenti onayı + her çağrıda onay. Saklama: yok. Yurt dışı aktarım: yok (yerel model).
Sınır: yalnız metin girdi/çıktı (şema alanı yok); salt okunur/yazan ayrımı eklentide değil, onay özetinde kullanıcıda; geliştirici modu eklentileri de aynı kurallara tabidir; gerçek bir eklentiyle uçtan uca elle denenmedi.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[extensions]]
- **Kardeş notlar:** [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]] · [[eklenti-imza-uygulama]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
