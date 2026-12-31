---
type: katalog
purpose: Gönderilebilecek anonim olay adları ve rıza kapısı
kaynak-ozeti: fc17a3f9e9c8
---
# Analitik olay sözlüğü

> Üretilir (`npm run katalog`), **elle düzenleme**. Kaynak özeti `fc17a3f9e9c8`; kod değişip belge yenilenmezse `npm run brain:check` hata verir. Girişi: [[MAP]]. İçerikte değer, anahtar ya da e-posta yok.

Kaynak `src/services/analytics.ts`. Olay adı sabit bir birleşimdir; serbest metin, kullanıcı adı, dosya adı ya da yol gönderilemez. Rıza kapısı (`setConsent`, varsayılan kapalı) koddan doğrulandı: **evet**.

## Olaylar (37)
- `app_start`
- `panel_files`
- `panel_search`
- `panel_git`
- `panel_extensions`
- `panel_debug`
- `panel_terminal`
- `panel_ai`
- `panel_settings`
- `file_save`
- `code_run`
- `github_login`
- `github_logout`
- `update_check`
- `update_install`
- `app_error`
- `startup_fast`
- `startup_mid`
- `startup_slow`
- `lang_<dil>`: 17 dil (javascript, typescript, python, html, css, json, markdown, rust, go, java, csharp, cpp, php, ruby, shell, sql, yaml) + `lang_other`

Kişisel veri etkisi, hukuki sebep ve saklama: [[actions/analytics|analytics]] ve [[actions/security-kvkk|security-kvkk]].
