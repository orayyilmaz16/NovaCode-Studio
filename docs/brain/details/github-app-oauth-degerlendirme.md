---
type: ayrinti
parent: security-kvkk
purpose: OAuth `repo` kapsamı (S-18) yerine GitHub App kullanıcı akışı değerlendirmesi (PROJE-YOL-HARITASI C10); öneri ve karar koşulları
status: güncel
---
# OAuth `repo` kapsamı ve GitHub App değerlendirmesi (C10, 31.12.2026)

> Üst aksiyon: [[actions/security-kvkk|security-kvkk]]. Kod: `electron/git/github.cjs` (`GITHUB_SCOPES = 'repo read:user'`, Device Flow, token `safeStorage` ile şifreli, renderer'a token gitmez). Kayıt: BACKLOG S-18 (kabul).

## Bugün
Uygulama GitHub OAuth Device Flow kullanır. `repo` kapsamı, kullanıcının **tüm** özel depolarına okuma/yazma yetkisi verir; özel depoyu klonlamak/itmek için OAuth uygulamalarında daha dar kapsam yoktur (`public_repo` özel depoları bozar).

## GitHub App kullanıcı akışı ne sağlar
- İnce ayarlı izinler (`contents`, `pull requests`, `issues`) ve **yalnız kullanıcının uygulamayı yüklediği depolar**.
- Kısa ömürlü (8 saat) kullanıcı belirteci + yenileme belirteci.

## Bedeli
| Konu | Sonuç |
|---|---|
| Kullanıcı deneyimi | Her depo için uygulamayı ayrıca "yüklemek" gerekir; klonlamak istenen yeni depo yüklenmediyse 404/erişim hatası verir. Bugünkü "giriş yap, her şey çalışsın" akışı bozulur. |
| Kapsam | Kullanıcının üyesi olmadığı ya da App'e vermediği depolara klon/it çalışmaz; depo listesi yalnız yüklenenleri gösterir. |
| Kod | Giriş akışı, depo listesi (`/user/repos` yerine `/user/installations/...`), token yenileme ve yükleme yönlendirmesi yeniden yazılır; test ve gerçek makine denemesi gerekir (L). |
| Hesap | Bir GitHub App kaydı (kurucu hesabı) ve istemci kimliği; gizli anahtar istemciye **gömülmez** (Device Flow'da yok). |
| KVKK | Veri akışı değişmez (yalnız GitHub ile; kişisel veri uygulamada tutulmaz); yetki yüzeyi azalır. |

## Öneri
**Şimdilik `repo` kapsamı kalsın (kabul sürer), isteğe bağlı "dar yetkili mod" ayrı bir özellik olarak sonra eklensin.**
Gerekçe: ürünün ana akışı (özel depo klonla/it) App yüklemesi olmadan çalışmaz; riski düşüren mevcut önlemler yerinde (token yalnız ana süreçte, şifreli depolanır, çıkışta silinir, istekler yalnız github.com/api.github.com). Dar mod, `repo` istemeyen kullanıcılar için ikinci bir giriş seçeneği olabilir: "Yalnız seçtiğim depolara izin ver (GitHub App)".

## Karar koşulları (kurucu)
1. Dar mod istenirse: GitHub App kaydı (izinler: `contents: write`, `pull requests: write`, `metadata: read`; "Expire user authorization tokens" açık, Device Flow etkin) ve istemci kimliği.
2. Sonra ben: `github.cjs` için ikinci kapsam modu, ayarlarda seçim, 8 dilde metin, testler. Varsayılan bugünkü akış kalır.
3. Karar verilmezse S-18 "kabul" olarak kalır; arayüzde `repo` kapsamının ne anlama geldiği giriş ekranında zaten gösterilir (kontrol: gerçek makine denemesi G1).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[security-kvkk]]
- **Kardeş notlar:** [[coklu-klasor]] · [[electron-guvenlik-denetimi]] · [[kvkk-veri-envanteri-taslak]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[security-eklenti-mcp-turlar]] · [[security-ipc-kanallari]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
