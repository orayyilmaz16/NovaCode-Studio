// `mcp:login` hata kodu (OAuthError.code) → arayüz metin anahtarı. Bilinmeyen/boş kod genel mesaja düşer (sunucu metni arayüze sızmaz).
import type { ConnectorsTextKey } from '../i18n/uiTextConnectors';

export function signInErrorKey(code?: string): ConnectorsTextKey {
  switch (code) {
    case 'timeout': return 'cnSignInTimeout';
    case 'browser': return 'cnSignInBrowser';
    case 'no-client': case 'no-device': return 'cnSignInNoClient';
    default: return 'cnSignInFail';
  }
}
