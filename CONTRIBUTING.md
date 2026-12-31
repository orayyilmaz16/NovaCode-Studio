# Katkı rehberi / Contributing

Katkı için teşekkürler. Kısa ve sade; ayrıntı için proje beyni (`docs/brain/BRAIN.md`) ve `AGENT.md` var.
Thanks for contributing. This guide is short on purpose; see the project brain (`docs/brain/BRAIN.md`) and `AGENT.md` for details.

## Türkçe

### Başlamadan
1. `npm install`, sonra `npm run dev` (web) ya da `npm run electron:dev` (masaüstü).
2. Büyük bir değişiklikten önce bir issue aç; küçük düzeltmeler için doğrudan PR yeterli.

### Dal ve PR
- `main` korumalıdır: doğrudan push yok, PR **squash** ile birleşir. Zorunlu kontroller: "Kalite, Güvenlik ve Performans" ve "Statik kod taraması (Semgrep)".
- Commit mesajı [Conventional Commits](https://www.conventionalcommits.org/) biçimindedir (`feat:`, `fix:`, `docs:` …).
- Çözülmemiş inceleme konusu birleşmeyi engeller.
- PR açıklaması [PR şablonunu](.github/pull_request_template.md) izler.

### PR'dan önce çalıştır
```bash
npx tsc --noEmit      # tip denetimi (build tipleri denetlemez)
npm test              # tüm testler
npm run brain:check   # belge ve bağlantı tutarlılığı
```

### Kurallar
- **Arayüz metni 8 dilde** olmalıdır: tr, en, de, ru, ar, es, fr, az.
- HTML basılan yerde `dompurify` kullan. Yol doğrulamayı, `contextIsolation`'ı ve izin kapılarını gevşetme.
- Yeni bağımlılık eklemeden önce var olan çözüme bak; eklersen nedenini PR'a yaz.
- Anahtar, token, parola, sunucu IP'si ya da gerçek kullanıcı verisi koda, teste ve belgeye yazılmaz (`<API_KEY>` gibi yer tutucu kullan).
- Kişisel veriye dokunan değişiklikte veri, amaç, hukuki sebep, saklama süresi ve yurt dışı aktarım etkisini PR'da belirt.

### Belgeler
- Kullanıcıya görünen değişiklikte sürüm notu parçası ekle: `npm run changelog:add -- --tag fix --slug kisa-ad --tr "**Başlık:** metin" --en "**Title:** text"`.
- Kod değiştiyse ilgili aksiyon notunu (`docs/brain/actions/`) ve gerekirse `DECISIONS.md` kaydını güncelle. `STATE.md`, `LOG.md`, `AUDIT.md`, `MAP.md` ve `<!-- … -->` bloklarına elle yazma; `npm run brain` üretir.

### Yeni aksiyon ya da üretilen belge eklemek
1. **Aksiyon:** `docs/brain/actions/<ad>.md` aç. Ön yazıda `purpose` (20–220 karakter), `reads`, `writes`, `watches` (izlenen kod), `enforcedBy` (koruyan test), `type: aksiyon`; ilk 3 satırda `# Aksiyon: …` başlığı. Büyürse `kasa-split` ile ayrıntıya böl (≈ 16 KB üstü).
2. **Test:** yeni test `scripts/tests/<ad>.test.cjs`; bir aksiyonun `enforcedBy` listesine ekle, yoksa `brain:check` hata verir. İzlenen yeni kod da `watches`'a girer.
3. **Üretilen belge:** üreteç betiği yaz (`scripts/`), çıktıyı şu listelere ekle: `vault-hook.mjs` (GENERATED), `doc-sync.mjs` (isGenerated), `vault.mjs` (health ve linkHealth), `kasa-bekci.mjs`, `sync-main.mjs` (strategyFor) ve `sync-main.test.cjs`. Yeni ön yazı anahtarı için `PROPERTY_TYPES`'a ekle.
4. **Denetle:** `npm run brain`, `npm run docs:sync`, `npm run brain:check`. Okuma planı için `npm run beyin -- <aksiyon>`; sık sorular `docs/brain/NEREDE.md`.

### Güvenlik açığı
Açığı herkese açık issue ile bildirme; [SECURITY.md](SECURITY.md) içindeki adımları izle.

### Lisans
Katkın projenin [MIT lisansı](LICENSE) altında yayımlanır.

## English

### Getting started
1. `npm install`, then `npm run dev` (web) or `npm run electron:dev` (desktop).
2. Open an issue before a big change; for small fixes a PR is enough.

### Branches and PRs
- `main` is protected: no direct pushes, PRs are **squash**-merged. Required checks: "Quality, Security and Performance" and the Semgrep static scan.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/).
- An unresolved review thread blocks the merge.
- The PR description follows the [PR template](.github/pull_request_template.md).

### Before opening a PR
```bash
npx tsc --noEmit
npm test
npm run brain:check
```

### Rules
- **UI text in 8 languages:** tr, en, de, ru, ar, es, fr, az.
- Use `dompurify` wherever HTML is rendered. Do not loosen path validation, `contextIsolation` or permission gates.
- Look for an existing solution before adding a dependency; if you add one, say why in the PR.
- Never put keys, tokens, passwords, server IPs or real user data in code, tests or docs (use a placeholder such as `<API_KEY>`).
- If a change touches personal data, describe the data, purpose, legal basis, retention and any transfer abroad in the PR.

### Docs
- For user-visible changes add a release-note fragment: `npm run changelog:add -- --tag fix --slug short-name --tr "**Başlık:** metin" --en "**Title:** text"`.
- If code changed, update the matching action note (`docs/brain/actions/`) and `DECISIONS.md` when a decision was made. Do not hand-edit generated files (`STATE.md`, `LOG.md`, `AUDIT.md`, `MAP.md`, `<!-- … -->` blocks); `npm run brain` generates them.

### Adding an action or a generated document
1. **Action:** create `docs/brain/actions/<name>.md`. Front matter needs `purpose` (20–220 characters), `reads`, `writes`, `watches` (watched code), `enforcedBy` (guarding tests) and `type: aksiyon`; put the `# Aksiyon: …` heading in the first 3 lines. If it grows past about 16 KB, split it into details with `kasa-split`.
2. **Test:** add `scripts/tests/<name>.test.cjs` and list it in some action's `enforcedBy`, otherwise `brain:check` fails. New watched code goes into `watches`.
3. **Generated document:** write a generator script (`scripts/`) and register its output in: `vault-hook.mjs` (GENERATED), `doc-sync.mjs` (isGenerated), `vault.mjs` (health and linkHealth), `kasa-bekci.mjs`, `sync-main.mjs` (strategyFor) and `sync-main.test.cjs`. A new front-matter key must be added to `PROPERTY_TYPES`.
4. **Check:** `npm run brain`, `npm run docs:sync`, `npm run brain:check`. For a reading plan use `npm run beyin -- <action>`; common questions are answered in `docs/brain/NEREDE.md`.

### Reporting a vulnerability
Do not open a public issue; follow [SECURITY.md](SECURITY.md).

### License
Your contribution is released under the project's [MIT license](LICENSE).

İlgili: [[docs/brain/actions/testing|testing]] · [[docs/brain/actions/versioning|versioning]] · [[docs/brain/actions/doc-sync|doc-sync]] · [[docs/brain/BRAIN|BRAIN]] · [[docs/brain/actions/ci-cd|ci-cd]] · [[docs/brain/actions/security-kvkk|security-kvkk]] · [[docs/brain/actions/wiki|wiki]] · [[docs/brain/actions/qa-automation|qa-automation]]
