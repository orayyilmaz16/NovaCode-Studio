---
type: ayrinti
parent: security-kvkk
purpose: Kodda geçen dış konakların (hostname) makine okunur izin listesi; yeni dış adres bu listeye yazılmadan CI geçmez
status: güncel
---
# Dış istek konak envanteri (makine okunur)

> Üst aksiyon: [[actions/security-kvkk|security-kvkk]]. İnsan okunur tablo orada ("Dış istek envanteri"); bu not **koddaki gerçek adreslerle** karşılaştırılan listedir (`scripts/egress-scan.mjs`, test `egress.test.cjs`).

**Kural:** `electron/`, `src/`, `server/` altındaki kod ya da `electron-main.cjs` içine `https://…` biçiminde yeni bir konak yazarsan buraya bir satır ekle (konak | tür | amaç) ve `security-kvkk` tablosunu güncelle. Eklerken KVKK etkisini düşün: veri, amaç, hukuki sebep, saklama, yurt dışı aktarım. Liste dışı konak testte **hata**, listede olup kodda geçmeyen konak **uyarı** (bayat satır).

Türler: `istek` (uygulama kendisi ağa gider), `tıklama` (yalnız kullanıcı tıklayınca tarayıcıda açılır, uygulama veri göndermez), `bağlayıcı` (kullanıcının eklediği MCP sunucusu; veri yalnız kullanıcı bağlarsa gider), `örnek` (arayüzde yer tutucu metin ya da yalnız konak karşılaştırması; ağ isteği değil).

<!-- egress:start -->
api.github.com | istek | GitHub API: güncelleme denetimi, Git/GitHub paneli (kullanıcı eylemiyle)
github.com | tıklama | GitHub sayfaları, sürüm notları, belirteç rehberi
www.github.com | örnek | Yalnız konak karşılaştırması (simge eşleme), ağ isteği yok
docs.github.com | tıklama | GitHub belgeleri bağlantısı
github.dev | tıklama | Tarayıcıda düzenleme bağlantısı
electronjs.org | istek | Electron sürüm bilgisi (Hakkında)
open-vsx.org | istek | Eklenti arama/indirme (Open VSX)
openvsx.eclipsecontent.org | istek | Open VSX CDN
huggingface.co | bağlayıcı | Hugging Face MCP kataloğu girdisi
api.githubcopilot.com | bağlayıcı | GitHub MCP sunucusu kataloğu
app.asana.com | tıklama | Asana belirteç sayfası
asana.com | tıklama | Asana tanıtım bağlantısı
mcp.asana.com | bağlayıcı | Asana MCP sunucusu
context7.com | tıklama | Context7 bağlantısı
mcp.context7.com | bağlayıcı | Context7 MCP sunucusu
dash.cloudflare.com | tıklama | Cloudflare belirteç sayfası
developers.cloudflare.com | tıklama | Cloudflare belgeleri
docs.mcp.cloudflare.com | bağlayıcı | Cloudflare MCP sunucuları
linear.app | tıklama | Linear belirteç sayfası
mcp.linear.app | bağlayıcı | Linear MCP sunucusu
mcp.atlassian.com | bağlayıcı | Atlassian MCP sunucusu
www.atlassian.com | tıklama | Atlassian bağlantısı
mcp.figma.com | bağlayıcı | Figma MCP sunucusu
www.figma.com | tıklama | Figma belirteç sayfası
mcp.notion.com | bağlayıcı | Notion MCP sunucusu
www.notion.com | tıklama | Notion bağlantısı
www.notion.so | tıklama | Notion belirteç sayfası
mcp.sentry.dev | bağlayıcı | Sentry MCP sunucusu
sentry.io | tıklama | Sentry belirteç sayfası
mcp.stripe.com | bağlayıcı | Stripe MCP sunucusu
stripe.com | tıklama | Stripe bağlantısı
mcp.supabase.com | bağlayıcı | Supabase MCP sunucusu
supabase.com | tıklama | Supabase belirteç sayfası
mcp.vercel.com | bağlayıcı | Vercel MCP sunucusu
vercel.com | tıklama | Vercel belirteç sayfası
example.com | örnek | Arayüzde örnek adres metni
<!-- egress:end -->

İlgili: [[docs/brain/actions/analytics|analytics]] · [[docs/brain/actions/mcp|mcp]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[docs/brain/actions/updates|updates]]

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[security-kvkk]]
- **Kardeş notlar:** [[coklu-klasor]] · [[electron-guvenlik-denetimi]] · [[github-app-oauth-degerlendirme]] · [[kvkk-veri-envanteri-taslak]] · [[security-denetim-gecmisi]] · [[security-eklenti-mcp-turlar]] · [[security-ipc-kanallari]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
