---
action: collab-invite
purpose: Ortak çalışma daveti: oda kimliği + sunucu adresi tek satırda paylaşılır, belirteç davete girmez
reads: [CLAUDE, PROJECT, STATE, security-kvkk, sync-deploy, settings, i18n, editor-tools, remote-ssh]
writes: [CHANGELOG, DECISIONS, STATE, i18n]
watches: [electron/app/collab-invite.cjs, src/services/useCollabInvite.ts, server/invite.mjs, src/services/collabTalk.ts, src/components/CollabTalkPanel.tsx, src/services/collabRoom.ts, src/components/SettingsPage.tsx, src/i18n/uiTextCollabInvite.ts, src/services/useCollabToken.ts, src/services/useTreeSync.ts, src/services/collabPeers.ts, src/components/CollabPeerList.tsx, src/services/collabPresence.ts, src/components/PresenceBadge.tsx]
enforcedBy: [scripts/tests/collab-invite-doc.test.cjs, scripts/tests/syncserver-invite.test.cjs, scripts/tests/collab-talk.test.cjs, scripts/tests/collab-invite.test.cjs, scripts/tests/collab-peers.test.cjs, scripts/tests/viewers-extra.test.cjs]
triggers: ["davet", "invite", "ortak düzenleme", "oda", "collab", "paylaşım"]
type: aksiyon
status: güncel
---
# Aksiyon: Ortak çalışma daveti

## Akış
- Ayarlar → Ortak çalışma: "Davet bağlantısını kopyala" `nova-collab://join?v=1&room=<kimlik>&server=<wss adresi>` üretir (`buildCollabInvite`). Sunucu adresi geçerli değilse uyarır.
- "Davet yapıştır": `parseCollabInvite` doğrular; geçerliyse **sunucu adı gösterilir ve onay istenir** (dosya içeriği o sunucuya gidecek). "Katıl" ile oda kimliği ve `collabUrl` ayarı değişir. Davet ayrıştırılınca hiçbir şey kendiliğinden uygulanmaz.
- Belirteç (token) davete GİRMEZ; davet eden kişi onu ayrı bir kanaldan iletir, alan kişi Ayarlar'daki belirteç alanına girer.

## Güvenlik
1. Şema `nova-collab://join`, tam üç parametre (`v=1`, `room`, `server`); ek parametre (token, parola…) olan davet reddedilir.
2. Oda `[A-Za-z0-9-]{8,128}`; sunucu yalnız `wss://` (şifresiz `ws://` yalnız localhost/127.0.0.1), kullanıcı bilgisi (`@`) ve özel karakter yok, ≤ 200 karakter; davet ≤ 600 karakter.
3. Yabancı bir davetin sunucuyu değiştirmesi bir veri akışı kararıdır: ana makine adı onay metninde gösterilir (8 dil).

## KVKK
Davet panoya yalnız kullanıcı tıklayınca yazılır; sunucuya/analitiğe gönderilmez. Katılınca ortak düzenlenen dosyaların içeriği kullanıcının onayladığı sunucuya gider (Yjs, ayrıntı [[sync-deploy]]); yurt dışı aktarım o sunucunun konumuna bağlıdır, kurucu kendi sunucusunu kullanır.

## Test
`scripts/tests/collab-invite.test.cjs`: gidiş-dönüş, 12 saldırgan davet, ws:// reddi, arayüzde otomatik uygulama yok, 8 dil.

## Katılımcı göstergesi (23.12.2026)
Ortak düzenleme rozeti bağlıyken odadaki diğer kişilerin sayısını ve renk noktalarını (en çok 4) gösterir; ad listesi ipucunda (title) görünür. `collabRoom.collabPeers(states, selfId, guest)` aynı ad doğrulamasını (`NAME_OK`) ve sabit renk paletini kullanır: geçersiz ad `Misafir` olur, en çok 50 kişi. Yeni veri yok: ad (GitHub kullanıcı adı, `collabShowName` kapalıysa boş → Misafir) ve renk zaten awareness üzerinden imleç etiketi için paylaşılıyordu. Test: `mcp-linked.test.cjs`.

## Katılımcı listesi: git ve yerel takma ad/renk (23.12.2026)

Editör durum çubuğunda katılımcı listesi (`CollabPeerList.tsx`): her katılımcıya **Git** (imlecine kaydırır; Yjs göreli konumu `createAbsolutePositionFromRelativePosition` ile çözülür) ve **Takip et** (imleç hareket edince görünüm izler). **Takma ad ve renk tercihi yalnız bu cihazda** (`localStorage` `nova.collab.peerPrefs`) tutulur, awareness'a ve sunucuya **hiçbir zaman yazılmaz**: başkaları sizi kendi seçtiğiniz adla görmez, siz de yalnız kendi ekranınızda yeniden adlandırırsınız. Takma ad `sanitizeAlias` ile temizlenir (harf/rakam/boşluk/`._-`, ≤24; CSS ve HTML karakteri yok), depo okunurken de yeniden doğrulanır; en çok 100 kayıt. Veri: yalnız kullanıcı adı (GitHub) + takma ad; amaç yerel gösterim; hukuki sebep yok (kişisel veri cihazdan çıkmaz); saklama tarayıcı deposu silinene kadar.

## "Bu dosyada" rozeti (24.12.2026)
Gezgin satırında, o dosyada olan katılımcıların renkli noktaları (en çok 3 + sayı; ipucu ve ekran okuyucu metni "Bu dosyada: ad1, ad2") ve katılımcı listesinde her satırın altında "Bu dosyada (dosya adı)" görünür. Veri yalnız mevcut awareness'tan (`collabPeers`: doğrulanmış GitHub adı + renk) gelir ve `collabPresence.ts` ile **yalnız bellekte** tutulur (`useSyncExternalStore`); awareness'a yeni alan yazılmaz, sunucuya yeni veri gitmez, diske/localStorage'a yazılmaz. **Sınır:** oda dosya başınadır; bağlı olunan odada yalnız aynı dosyadakiler görünür, başka dosyadakiler görünmez (bunun için ayrı "varlık odası" gerekir; yeni veri paylaşımı olduğundan KVKK kararı kuruculadır). Test: `viewers-extra.test.cjs`. Ayrıntı: [[data-viewers]].

## Süreli ve salt-okunur davet, sunucu tarafı (OR1 adım 1-2, 02.01.2027; kurucu kararı: öneriler)
Kurucu kararı (02.01.2027, "önerilerini yap"): davet üretimi sunucuda `POST /invite`; varsayılan rol salt-okunur + 24 saat; paylaşılan belirteç geriye dönük çalışır (kapatmak için `NOVA_SYNC_REQUIRE_INVITE=1`); dağıtım kurucuda, eski akış sürer.
Yapıldı (`server/invite.mjs` + `sync-server.mjs`): `NOVA_SYNC_INVITE_SECRET` varsa `POST /invite` (Bearer paylaşılan belirteç; `{room, role: r|rw, ttlSec}`; 60 sn - 30 gün) HMAC-SHA256 imzalı davet döndürür; bağlantı `Sec-WebSocket-Protocol: nova-inv.<davet>` ile gelir. Sunucu upgrade'de imza, oda eşleşmesi ve süreyi doğrular (geçersiz davet belirtece düşmeden 401), `r` rolünde Yjs step2/update mesajlarını düşürür (sayaç `readonly`), süre bitince bağlantıyı 1008 ile kapatır. Davet kişi bilgisi taşımaz, saklanmaz, günlüğe yazılmaz. Test: `syncserver-invite.test.cjs` (26 denetim, sahte WebSocket istemcisi, yetki atlatma denemeleri).
**Adım 3, istemci (02.01.2027):** Ayarlar > ortak çalışma davet alanında rol (salt okunur varsayılan / düzenleyebilir) ve süre (1 saat / 24 saat varsayılan / 7 gün) seçilip "Süreli davet oluştur": ana süreç (`electron/app/collab-invite.cjs`, IPC `collab:createInvite`, yalnız ana pencere) sunucudaki `POST /invite`'a paylaşılan belirteçle gider (belirteç renderer'a ve yanıta çıkmaz, yönlendirme kapalı, 8 sn zaman aşımı, yanıt 2 KB sınırlı ve biçim doğrulamalı); bağlantı `nova-collab://join?v=1&room&server&inv=<belge>` olarak panoya kopyalanır. Katılan kişi bağlantıyı yapıştırınca belge şifreli depoya (`collabInvite`) yazılır ve belirteç gerekmez. İstemci belgeyi yalnız GÖSTERİR (rol/bitiş); karar sunucudadır. Saklı davet yalnız kendi oda kimliği ve süresi içinde gönderilir (aksi halde eski davet 401 yedirirdi). Salt-okunur davette editör kapanışa kadar readOnly olur, durum rozeti "Salt okunur" yazar. Sunucu, davetin oda kimliğini dosya odalarında (`oda/<özet>`) önek olarak kabul eder, `oda2/` kabul etmez. Test: `collab-invite-doc.test.cjs` (22 denetim).
**Adım 4, owner ve atma (02.01.2027, kurucu onayı):** davet rolü artık `r`/`rw`/`owner` (ayarlarda "Yönetici (atabilir)"). Sunucu her katılımcının rolünü `messageRoles=101` ile yayınlar (awareness kimliği → rol, yalnız görüntü; aynı kimliği birden çok bağlantı iddia ederse en düşük yetki gösterilir); katılımcı listesinde rol rozeti görünür. Owner `messageAdmin=100` `{kick: kimlik}` gönderir: yetkiyi SUNUCU denetler (owner olmayanın mesajı düşer, sayaç `admin`); owner başka owner'ı ve kendini atamaz; atılan bağlantı 4403 ile kapanır, istemci yeniden bağlanmayı bırakır ("Odadan çıkarıldın"). Atılanın davet özeti (ya da GitHub adı) odanın `kicked` kümesine girer (yalnız bellekte, oda ömrü kadar): aynı davetle o odada 401. **Sınır:** paylaşılan belirteçle ve GitHub adı olmadan girenler atılınca yalnız bağlantıları kopar, yeniden girebilirler; kalıcı engel için davet ya da GitHub girişi gerekir. Atma iki tıkla onaylanır. Testler: `syncserver-invite.test.cjs` (36 denetim, atma/yetki atlatma), `collab-invite-doc.test.cjs` (29).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[sync-deploy]] · [[settings]] · [[i18n]] · [[editor-tools]] · [[remote-ssh]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[i18n]]
- **Ayrıntı notları:** [[ortak-oturum-guvenlik-tasarimi]]
- **Denetleyen testler:** `collab-invite-doc.test.cjs`, `syncserver-invite.test.cjs`, `collab-talk.test.cjs`, `collab-invite.test.cjs`, `collab-peers.test.cjs`, `viewers-extra.test.cjs`
- **İzlediği kod:** `electron/app/collab-invite.cjs`, `src/services/useCollabInvite.ts`, `server/invite.mjs`, `src/services/collabTalk.ts`, `src/components/CollabTalkPanel.tsx`, `src/services/collabRoom.ts`, `src/components/SettingsPage.tsx`, `src/i18n/uiTextCollabInvite.ts`, `src/services/useCollabToken.ts`, `src/services/useTreeSync.ts`, `src/services/collabPeers.ts`, `src/components/CollabPeerList.tsx`, `src/services/collabPresence.ts`, `src/components/PresenceBadge.tsx` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[data-viewers]] (test ×1) · [[sqlite-viewer]] (test ×1) · [[i18n]] (kod ×1) · [[settings]] (kod ×1)
- **Açık işler:** [[20270102-084130-or1-sunucu-1656|02.01.2027 · or1-sunucu]]: OR1 istemci davet ekranı + nova-inv gönderme + rol rozeti; owner rolü ve atma. · [[20270101-110222-or1-tasarim-1ebb|01.01.2027 · or1-tasarim]]: OR1 için kurucu kararları (davet üretimi, varsayılan rol/süre, belirteç geçişi) bekleniyo…
- **Son devir notları:** [[20270102-191803-or1-tamam-c5e9|02.01.2027 · or1-tamam]] · [[20270102-102238-or1-owner-atma-2c51|02.01.2027 · or1-owner-atma]] · [[20270102-091852-or1-istemci-e37b|02.01.2027 · or1-istemci]]
- **İlgili kararlar (tahmini):** [[DECISIONS#02.01.2027 — güvenlik güvenlik Ortak oturum (OR1) davet sunucuda `POST /invite`, varsayılan salt-okunur + 24 saat, paylaşılan belirteç geriye dönük kalır|02.01.2027 — [güvenlik  güvenlik Ortak oturum (OR1): da…]] · [[karar-2026-12#26.12.2026 — performans Eşzamanlama sunucusunda oda başına belge boyutu sınırı|26.12.2026 — [performans  Eşzamanlama sunucusunda oda b…]] · [[karar-2026-12#10.12.2026 (Ortak düzenleme oturum akışı, ad doğrulama; token ödünleşimi daraldı)|10.12.2026 (Ortak düzenleme: oturum akışı, ad doğrulama…]] · [[karar-2026-12#10.12.2026 (Ortak düzenlemede GitHub kullanıcı adı etiketi)|10.12.2026 (Ortak düzenlemede GitHub kullanıcı adı etik…]] · [[karar-2026-12#10.12.2026 (Ortak düzenleme GitHub girişi ister)|10.12.2026 (Ortak düzenleme GitHub girişi ister)]]
- **Son sürümler (tahmini):** [[v1.44.77]] · [[v1.44.74]] · [[v1.44.73]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## İmleç sohbeti ve satır yorumu (F11, 26.12.2026)
Kurucu kararıyla (26.12.2026) uygulandı. `collabTalk.ts` (saf mantık + oturum), `CollabTalkPanel.tsx`, `collabCursorCss` imleç baloncuğu.
- **Veri / amaç / hukuki sebep:** ileti ≤140, yorum ≤500 karakter, doğrulanmış GitHub kullanıcı adı, satır konumu (Yjs göreli konum), zaman. Amaç: aynı dosya odasındaki ortak çalışma. Dayanak: ilgili kişinin özelliği kendisinin başlatması (sözleşmenin ifası/meşru menfaat) + yurt dışı sunucuda **açık rıza**.
- **Saklama:** geçici. Sohbet awareness'ta, yorumlar dosya odasının Y.Doc'unda; `sync-server.mjs` belgeleri yalnız bellekte tutar, son katılımcı çıkınca siler. Diske/localStorage'a/günlüğe yazılmaz (yalnız rıza ve "Türkiye'de" beyanı yerelde).
- **Yurt dışı aktarım (KVKK m.9):** sunucu `localhost` → serbest; kullanıcı "bu sunucu Türkiye'de" beyan ederse serbest (kendi sunucusu); aksi hâlde **kullanıcının kendi açık rızası** gerekir (sunucu başına, `nova.collab.consent.<host>`, geri alınabilir). Rıza yokken yazma yapılmaz ve gelenler gösterilmez. Yönetici kullanıcı adına rıza veremez (rıza yalnız arayüzden, yerel). Türkiye'ye sunucu taşımak önerilen kalıcı çözümdür (beyan yolu bunu açar).
- **Güvenlik:** gelen veri güvenilmezdir (biçim/uzunluk/ad doğrulama, kontrol/yönlendirme karakteri temizliği, HTML basılmaz), CSS'e yalnız süzülmüş ≤60 karakter girer, en çok 200 yorum, yalnız kendi yorumunu silme (istemci kuralı). Sınır: sunucu istemci davranışını zorlayamaz; kötü niyetli katılımcı kendi istemcisinden yorum şişirebilir (oda belirteci/GitHub doğrulaması ile sınırlı). Test: `collab-talk.test.cjs`.
