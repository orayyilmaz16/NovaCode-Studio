// Gizli dosya deseni: tek kaynak. AI araçları, AI commit mesajı ve "tümünü sahnele + commit" aynı listeyi kullanır
// (anahtar, parola, kimlik bilgisi dosyaları hiç okunmaz/gönderilmez/commit edilmez).
const SECRET_FILE = /(^|[\\/])(\.env(\..*)?|.*\.(pem|key|p12|pfx)|id_(rsa|ed25519|ecdsa)(\.pub)?|\.npmrc|\.netrc|\.pypirc|\.git-credentials|credentials(\.json)?|\.git[\\/]config|\.docker[\\/]config\.json|\.aws[\\/].*|\.ssh[\\/].*|\.kube[\\/]config)$/i;

module.exports = { SECRET_FILE };
