---
type: ayrinti
parent: collab-invite
purpose: Ortak oturum güvenliği (OR1) tasarım notu, 01.01.2027: süreli davet, salt-okunur katılımcı, atma; sunucu tarafı zorunlu, kurucu kararı bekliyor
status: güncel
---
# Ortak oturum güvenliği (OR1): tasarım notu

> Üst aksiyon: [[actions/collab-invite|collab-invite]]. Sunucu: [[actions/sync-deploy|sync-deploy]]. Kurallar: [[actions/security-kvkk|security-kvkk]]. **Durum: kurucu kararı alındı (02.01.2027, öneriler); adım 1-3 uygulandı (sunucu + istemci davet ekranı), 4 (atma, owner rolü) kaldı.**

## 1. Bugünkü durum
- Yetki tek paylaşılan belirteçle (`NOVA_SYNC_TOKEN`), isteğe bağlı GitHub girişiyle (`NOVA_SYNC_GITHUB_AUTH`) verilir. Oda adı tek ayırıcıdır; odada rol, süre ya da "sahip" kavramı yok. Belirteci bilen her bağlantı her odada yazabilir.
- İstemcide "kim bağlı" listesi (`CollabPeerList`) ve yerel takma ad/renk var; bunlar yalnız görünümdür, yetki değildir.
- Sunucu `handleMessage` Yjs senkron ve awareness mesajlarını koşulsuz uygular.

## 2. Sorun ve tehdit
Salt-okunur, süre ve atma **yalnız istemcide** yapılırsa atlatılır (başka bir istemci ya da elle yazılmış WebSocket). Gerçek koruma sunucuda, bağlantı başına zorunlu kılınmalı.

## 3. Önerilen tasarım
1. **Davet belgesi (capability):** sunucu sırrıyla HMAC-SHA256 imzalı `{oda, rol: "r" | "rw" | "owner", bitiş}`; `Sec-WebSocket-Protocol: nova-inv.<base64url>` ile gelir (mevcut `nova-ghauth` deseni). Sunucu `upgrade` anında doğrular: imza, oda eşleşmesi, süre. Geçersiz/süresi dolmuş: `401`. Paylaşılan belirteç geriye dönük uyum için kalır (bayrakla kapatılabilir: `NOVA_SYNC_REQUIRE_INVITE=1`).
2. **Salt-okunur:** `conn.role === 'r'` ise `handleMessage` Yjs senkron alt türü `update`/`step2` mesajlarını düşürür (`step1` ve okuma serbest); awareness yalnız imleç/ad için açık kalır. Sunucu yazma yapmadığı için "sadece izleyen" gerçekten yazamaz.
3. **Oda süresi:** bitiş zamanı belgede; sunucu her bağlantıyı bitişte `1008` ile kapatır. Boştaki odalar zaten bellekten düşer.
4. **Atma:** `owner` rolü, sunucuya özel yönetim mesajı (`messageAdmin = 100`, `{kick: istemciKimliği}`) gönderir; sunucu o awareness kimliğini denetleyen bağlantıyı (`doc.conns.get(conn)` kümesi) kapatır. Atılan kişinin belgesi zaten ortak, yalnız o bağlantı kopar; aynı belgeyle yeniden bağlanamasın diye belge kimliği "atılanlar"a (bellekte, oda ömrü kadar) girer.
5. **Davet üretimi:** istemci sırrı bilemez. Seçenekler: (a) sunucuda `POST /invite` (belirteçle korunur, oda + rol + süre alır, belge döner); (b) çevrimdışı bir davet aracı (henüz yok). **Öneri: (a)**, arayüz doğrudan davet linki üretsin.
6. **Arayüz:** `CollabPeerList` satırına rol rozeti; sahipte "at" düğmesi (onaylı); davet ekranında rol ve süre seçimi (salt-okunur varsayılan, 24 saat varsayılan).

## 4. KVKK
Yeni kişisel veri yok: katılımcı adı zaten awareness'ta (GitHub modunda doğrulanmış kullanıcı adı), yalnız oturum boyunca ve sunucu belleğinde. Davet belgesi oda, rol, süre taşır; kişi bilgisi içermez, sunucuda saklanmaz (imza doğrulanır). Yönetici kullanıcı adına rıza vermez: atma yalnız erişimi keser. Günlüğe belge ya da belirteç yazılmaz; yalnız sayaçlar.

## 5. Kurucu kararları (02.01.2027: öneriler kabul edildi)
1. Davet üretimi: sunucuda `POST /invite` mi, çevrimdışı araç mı?
2. Varsayılan rol ve süre: salt-okunur + 24 saat uygun mu?
3. Paylaşılan belirteç tamamen kaldırılsın mı, yoksa geçiş için bayrakla kalsın mı? (Öneri: kalsın, varsayılan kapalı olmasın.)
4. Sunucuya dağıtım kurucuda (`server/deploy`); istemci ve sunucu sürümleri uyumsuzsa davet kullanılamaz, eski akış çalışmaya devam eder.

## 6. Uygulama sırası
1) imza doğrulama + rol + süre (sunucu, testli), 2) salt-okunur yazma reddi, 3) davet üretimi ve arayüz, 4) atma. Her adımda sunucu testi (`server` çalıştırma + sahte WebSocket istemcisi) şart; yetki atlatma denemeleri testte yer alır.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[collab-invite]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
