### tr

- [feat] **Eklenti API'sine `workspace.search`:** okuma yetkili, manifestte açıkça istenen yeni izin. Düz metin arar; gizli dosyalar, `.nova` ve çalışma klasörü dışı hariç; sorgu, sonuç sayısı ve hız sınırlı; her çağrıda ana süreçte yeniden denetlenir.

### en

- [feat] **`workspace.search` in the extension API:** a new read permission that must be requested in the manifest. Searches plain text; secret files, `.nova` and anything outside the workspace are excluded; query, result count and rate are limited; re-checked in the main process on every call.
