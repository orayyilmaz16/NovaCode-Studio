# Sürüm notu parçaları

Kullanıcıya görünen her değişiklik için **bu klasöre yeni bir dosya** ekle; `CHANGELOG.md`'nin `Unreleased` bölümünü elle düzenleme (PR'lar orada çakışıyordu).

```
npm run changelog:add -- --tag fix --slug kisa-ad --tr "**Başlık:** metin" --en "**Title:** text"
```

Dosya biçimi (`<zaman>-<ad>.md`):

```
### tr

- [fix] **Başlık:** metin

### en

- [fix] **Title:** text
```

Etiketler: `feat` `fix` `perf` `improve` `security` `breaking` `docs`. Sürüm hazırlanırken (`scripts/release.mjs prepare`) parçalar `CHANGELOG.md`'deki yayımlanmamış maddelerle birleşir ve **silinir**. Kural: `docs/brain/actions/versioning.md`.

<!-- vault:index:start -->
## Parçalar (otomatik)

- [[20261227-075317-beyin-kasa-guncel-2fc3|docs · Belgeler]] → [[debugging]] · [[obsidian]] · [[doc-sync]]
- [[20261227-075316-ajan-dongu-bekcisi-e43f|improve · Ajan döngü bekçisi]] → [[preview]]
- [[20261227-073753-py-kosul-uyari-4ac5|improve · Python hata ayıklama]] → [[debugging]] · [[testing]]
- [[20261227-070423-ajan-komut-geri-al-e2b4|feat · Ajan komutları geri alınabilir]] → [[git-github]] · [[preview]] · [[source-control]]
- [[20261227-070203-sync-yorum-siniri-2e09|improve · Eşzamanlama sunucusu]] → [[sync-deploy]] · [[collab-invite]] · [[git-github]]
- [[20261227-070203-python-adim-kosul-cc55|feat · Python hata ayıklama]] → [[debugging]]
- [[20261227-053133-app-bolme-ec11|improve · Bakım]]
- [[20261226-195637-buyuk-dosya-bolme-ab4f|improve · Bakım]] → [[explorer]] · [[git-github]] · [[terminal]]
- [[20261226-193910-sync-oda-siniri-bc71|fix · Güvenlik]] → [[security-kvkk]] · [[sync-deploy]] · [[collab-invite]]
- [[20261226-192635-f11-sohbet-yorum-6563|feat · Ortak düzenleme]] → [[collab-invite]] · [[sync-deploy]]
- [[20261226-190823-py-debug-next-edit-model-4972|feat · Ajan hata ayıklama ve düzenleme tahmini]] → [[debugging]] · [[smart-welcome]]
- [[20261226-185454-kalici-cp-yapisal-tarif-2826|improve · Ajan ve arama]] → [[updates]] · [[http-client]] · [[search-palette]]
- [[20261226-184419-kuyruk-yol-katiag-7c06|improve · Ajan]] → [[devcontainer]] · [[agent-board]] · [[preview]]
- [[20261226-182653-alt-gorev-baglam-cb4e|improve · Alt görevler]] → [[brain-maintenance]] · [[http-client]]
- [[20261226-181813-eklenti-arac-sema-eadb|feat · Eklenti araçları]] → [[extensions]]
- [[20261226-180943-pip-audit-mcp-kaynak-a04f|feat · Tarama ve IDE MCP]] → [[mcp]] · [[docs/brain/actions/audit|audit]] · [[ci-cd]]
- [[20261226-180109-acik-isler-g75-g26-353f|fix · Ajan temizliği]] → [[devcontainer]] · [[merge-conflicts]] · [[source-control]]
- [[20261226-174840-coklu-klasor-7728|feat · Çoklu klasör çalışma alanı (kısmi)]] → [[settings]] · [[git-github]] · [[search-palette]]
- [[20261226-173454-yapisal-arama-a4b7|feat · Yapısal arama/değiştirme]] → [[preview]] · [[search-palette]] · [[terminal]]
- [[20261226-171352-ajan-hata-ayiklama-0f62|feat · Ajanla hata ayıklama]] → [[debugging]] · [[monitoring]] · [[preview]]
- [[20261226-165712-ag-yok-kipi-4209|feat · Ağ yok kipi (kısmi)]] → [[devcontainer]]
- [[20261226-164824-ajan-kapsayici-4ab0|feat · Ajan komutları kapsayıcıda]] → [[devcontainer]]
- [[20261226-162722-sonraki-duzenleme-tahmini-1d11|feat · Sonraki düzenleme tahmini]] → [[settings]] · [[smart-welcome]]
- [[20261226-155506-alt-gorev-devri-d1e8|feat · Alt görev devri]] → [[settings]] · [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-153136-paralel-ajan-worktree-607b|feat · Paralel ajan oturumları]] → [[source-control]] · [[merge-conflicts]] · [[settings]]
- [[20261226-152055-arka-plan-ajan-gorevleri-7244|feat · Arka plan ajan görevleri]] → [[agent-board]] · [[source-control]] · [[versioning]]
- [[20261226-150058-anlamsal-kod-dizini-8d84|feat · Anlamsal kod dizini]] → [[settings]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[testing]]
- [[20261226-145046-yeniden-duzenleme-tarifleri-bb90|feat · Yeniden düzenleme tarifleri]] → [[preview]] · [[search-palette]] · [[terminal]]
- [[20261226-142556-ajan-kontrol-noktalari-7a53|feat · Kontrol noktaları]] → [[preview]] · [[http-client]] · [[source-control]]
- [[20261226-134945-eklenti-ajan-araclari-eeaa|feat · Eklenti ajan araçları]] → [[extensions]]
- [[20261226-134109-mcp-arama-kacis-d190|fix · Yerel MCP araması]] → [[mcp]] · [[docs/brain/actions/audit|audit]] · [[search-palette]]
- [[20261226-133310-yerel-mcp-sunucusu-2fa8|feat · Yerel MCP sunucusu]] → [[mcp]] · [[settings]] · [[security-kvkk]]
- [[20261226-131640-bagimlilik-taramasi-74fb|feat · Bağımlılık güvenlik taraması]] → [[docs/brain/actions/audit|audit]] · [[settings]] · [[preview]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
