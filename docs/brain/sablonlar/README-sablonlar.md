# Şablonlar

Obsidian **Templates** çekirdek eklentisi bu klasörü kullanır (`.obsidian/templates.json`). Komut paleti → *Templates: Insert template*.

- `sablon-aksiyon`: yeni aksiyon oyun kitabı (`docs/brain/actions/<ad>.md`); denetimin istediği ön yazı alanları hazır.
- `sablon-ayrinti`: büyüyen aksiyonun ayrıntı notu (`docs/brain/details/`).
- `sablon-karar`: karar günlüğüne (DECISIONS) en üste eklenecek kayıt.
- `sablon-devir-notu`: `durum.d/` devir notu satırı; açık iş için `Açık: …` yaz. Normalde `npm run durum:add` kullan, bu şablon elle yazarken biçimi hatırlatır.
- `sablon-surum-parcasi`: `changelog.d/` parçası (tr+en aynı etiketle); normalde `npm run changelog:add`. Etiketler: feat, fix, improve, docs, breaking.

Şablonlara bağlantı yazılmaz (kopyalanınca çözülemeyen bağlantı üretmesin).
