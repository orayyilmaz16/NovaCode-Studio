#!/usr/bin/env bash
# Başarısız yayın doğrulaması/duman testi issue'sunun altına eklenen geri alma önerisi (B3). Hiçbir şeyi çalıştırmaz, yalnız metin yazar:
# karar insandadır. Kılavuz: docs/brain/details/surum-geri-alma.md
tag="${1:?sürüm etiketi gerekli}"
[[ "$tag" =~ ^v[0-9]+\.[0-9]+\.[0-9]+(-[A-Za-z0-9.]+)?$ ]] || { echo "geçersiz etiket: $tag" >&2; exit 1; }
cat <<MD
**Geri alma önerisi (karar sende, hat kendiliğinden hiçbir şey geri almaz):**
1. Yayılımı durdur (güvenle geri alınır): \`gh release edit $tag --prerelease\`; geri almak için \`--prerelease=false\`.
2. Düzeltme yamasını çıkar (ileriye düzeltme; kurulu uygulama eski sürüme kendiliğinden dönmez).
3. Etiketi ya da Release'i silmek, taslağa almak veya aynı etiketi yeniden üretmek kurucu onayı ister.
Kılavuz: \`docs/brain/details/surum-geri-alma.md\`
MD
