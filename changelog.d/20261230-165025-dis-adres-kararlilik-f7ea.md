### tr

- [fix] **Güvenlik: dış bağlantı doğrulaması sıkılaştı:** bazı bozuk adres biçimleri (IDN/punycode uç durumları) normalleşirken kendi çıktısını geçersiz kılan bir adres üretebiliyordu; artık normalleşmiş adres yeniden ayrıştırılıp kararlı değilse tarayıcıya verilmiyor.

### en

- [fix] **Security: stricter external link validation:** some malformed address forms (IDN/punycode edge cases) could normalize into an address the parser itself rejects; the normalized address is now re-parsed and not opened unless it is stable.
