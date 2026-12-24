### tr

- [feat] **Eklenti imzası ve yazar onayı:** imzalı yerel eklentiler (SIGNATURE.json, Ed25519) doğrulanır; ilk kurulumda yazar parmak izi gösterilip onaylanır, anahtar değişirse uyarı çıkar, sürüm düşürme ve değişmiş dosya engellenir. İmzasız eklenti "geliştirici modu" rozetiyle eskisi gibi çalışır; imza zararsızlık garantisi vermez, izinler yine senden onay ister.

### en

- [feat] **Extension signatures and author approval:** signed local extensions (SIGNATURE.json, Ed25519) are verified; on first install the author fingerprint is shown for your approval, a changed key raises a warning, and downgrades or modified files are blocked. Unsigned extensions keep working in a visible "developer mode"; a signature is not a safety guarantee and permissions still need your approval.
