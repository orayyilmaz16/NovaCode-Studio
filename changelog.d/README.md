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

- [[20261224-092827-a11y-audit-acik-tema-ekranlar-32c1|improve · Erişilebilirlik denetimi]] → [[extensions]] · [[docs/brain/actions/audit|audit]] · [[terminal]]
- [[20261224-092826-kontrast-acik-tema-37a3|fix · Kontrast]] → [[settings]] · [[search-palette]] · [[ui-design]]
- [[20261224-092825-secenek-gruplari-ok-tuslari-a8e2|improve · Klavye]] → [[templates]] · [[qa-agile]] · [[explorer]]
- [[20261224-092823-agent-window-terminal-yz-sor-4daa|improve · Ajanlar penceresi terminali]] → [[terminal]] · [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261224-092822-onay-penceresi-ortak-652d|improve · Onay pencereleri]] → [[devcontainer]] · [[git-github]] · [[source-control]]
- [[20261224-092821-textbuffer-son-satir-sonu-91ec|fix · Ajan satır düzenleme]] → [[editor-tools]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[text-buffer]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
