### tr

- [fix] **SFTP kapalıyken açık mesaj:** sunucuya giriş yapılıp SFTP açılamazsa artık "bilgileri kontrol et" yerine "Sunucuya girildi ama SFTP kapalı; `Subsystem sftp` satırını kontrol et" gösterilir (8 dil); yeniden bağlanma bu durumda boşuna denemez.

### en

- [fix] **Clear message when SFTP is off:** if sign-in works but SFTP cannot start, you now see "Signed in, but SFTP is disabled on the server; check the `Subsystem sftp` line" instead of "check your details" (8 languages); auto-reconnect no longer retries in this case.
