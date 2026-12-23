### tr

- [feat] **Eklentiler:** Çalışma klasöründeki .nova/extensions/<ad>/ yerel eklentileri artık yalıtılmış ortamda çalışabilir (Ayarlar → Eklentiler → "Yerel eklentileri çalıştır", varsayılan kapalı). Eklenti ağa çıkamaz, dosya yazamaz; komutları komut paletinde görünür, izin verirsen etkin dosyanın metnini okuyabilir. Güvenilmeyen klasörde ve uzak (SSH) çalışma alanında çalışmaz; her eklenti için kod özetine bağlı açık onayın istenir.

### en

- [feat] **Extensions:** Local extensions in the workspace's .nova/extensions/<name>/ can now run in an isolated environment (Settings → Extensions → "Run local extensions", off by default). An extension cannot reach the network or write files; its commands appear in the command palette and, if you allow it, it can read the active file's text. It does not run in untrusted folders or remote (SSH) workspaces; each extension needs your explicit approval bound to its code digest.
