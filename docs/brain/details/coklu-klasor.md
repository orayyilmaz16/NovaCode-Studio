---
type: ayrinti
parent: security-kvkk
purpose: Çoklu klasör çalışma alanı (G69): ek kök kuralları, yol doğrulamasının kök kümesine genişlemesi, güven, .nova-workspace.json, sınırlar
status: güncel
---
# Çoklu klasör çalışma alanı (G69)

Ana klasörün yanına **ek kökler** (Ayarlar > Güven > "Çalışma alanı klasörleri"; `WorkspaceRootsPanel.tsx`). Çekirdek: `electron/security/roots.cjs` (kök kümesi + doğrulama), `createGuards(getRoot, fs, getExtra)` (`electron/security/paths.cjs`), IPC `electron/workspace/roots-ipc.cjs`.

- **Yol doğrulaması:** bir yol ana kökün YA DA bir ek kökün içindeyse geçerlidir (gerçek yol/symlink çözümlü, `..` kaçışı ve önek benzerliği reddedilir). Ana kök yoksa ek kökler de geçersizdir. Ek kök listesi verilmezse davranış eskisiyle aynıdır. Ek kökün kendisi `withinWorkspace`'tir ama `insideWorkspace` değildir (silinemez/yeniden adlandırılamaz). Test: `workspace-roots.test.cjs` (+ mevcut `paths.test.cjs`).
- **Ekleme yolu:** renderer yol GÖNDEREMEZ. `ws:rootPick` klasörü ana süreçte seçtirir; `ws:rootAdd` yalnız o seçimi, `confirmed === true` ile ve (klasör güvenilir değilse) açık `trust: true` ile ekler; seçim tek kullanımlıktır. Arayüz tam yolu gösterip OKUMA/YAZMA erişimi için onay ister; güvenilmeyen klasör için ayrıca "güvenilir işaretlenecek (Git kancaları/komutlar çalışabilir)" onayı.
- **Reddedilen kökler:** sürücü/dosya sistemi kökü, ev klasörü ve üstleri, ana kökü içeren, ana kökün/başka kökün içindeki, dosya/yok olan; en çok 8 ek kök. Kalıcılık `userData/workspace-roots.json` (ana kök karmasıyla); yüklemede her kök yeniden doğrulanır, güveni kalkan/silinen kök sessizce düşer.
- **Git:** `runGitCommand` güveni, git'in çalıştığı klasörün KENDİ köküne göre denetler (ek kök güvenilmezse kısıtlı mod). **Arama:** `search:text` ana + ek kökleri tarar (sonuç `<kök adı>/<göreli yol>`, toplam 300).
- **`.nova-workspace.json`** (ana klasörde, göreli yollar): dışa aktarma doğrudan yazar; içe aktarma her klasörü doğrular, **öneri sunar**, onayla (`importApply confirmed`) ekler.
- **Sınır (kısmi):** dosya ağacı, LSP, ajan araçları, birleşik arama-değiştirme (`search:replace`), test/hata ayıklama ve terminal yalnız ANA klasörde; ek kök dosyaları arama sonucundan/yolla açılıp kaydedilebilir ve Git paneli ek kökün deposuna yönlendirilebilir ama ağaçta görünmez. Gerçek arayüzde elle denenmedi.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[security-kvkk]]
- **Kardeş notlar:** [[electron-guvenlik-denetimi]] · [[github-app-oauth-degerlendirme]] · [[kvkk-veri-envanteri-taslak]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[security-eklenti-mcp-turlar]] · [[security-ipc-kanallari]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
