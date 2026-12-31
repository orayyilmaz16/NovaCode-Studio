### tr

- [fix] **Ajan komut riski doğru gösteriliyor:** tek `&` ile arka plana atılan komutlar, parantez/süslü parantez ve `!` ile sarılan komutlar artık gerçek riskiyle (yıkıcı vb.) sınıflanıyor; önceden `ls & rm -rf x` "salt okunur" görünüyordu (komut yine onaya düşüyordu).

### en

- [fix] **Agent command risk shown correctly:** commands sent to the background with a single `&`, or wrapped in parentheses, braces or `!`, are now classified by their real risk (destructive etc.); previously `ls & rm -rf x` was labelled read-only (the command still required approval).
