// SSH bağlantısı kopunca yeniden bağlanma kuralları: saf işlevler (DOM/ağ yok), scripts/tests/ssh-reconnect.test.cjs ile sınanır.
// Güvenlik: parola/anahtar parolası ASLA saklanmaz. Yalnız ajan (agent) yönteminde sessiz denenir; diğerlerinde her seferinde sorulur.
// Sunucu parmak izi değişirse ya da yeni bir parmak izi onayı gerekirse otomatik bağlanma kesinlikle durur.

/** Deneme aralıkları (sn): üstel bekleme, 30 sn'de tavan. */
export const RECONNECT_DELAYS = [2, 4, 8, 16, 30, 30] as const;
export const MAX_RECONNECT_ATTEMPTS = RECONNECT_DELAYS.length;

/** attempt: 0 tabanlı deneme sırası. */
export const reconnectDelay = (attempt: number): number => RECONNECT_DELAYS[Math.min(Math.max(Math.floor(attempt) || 0, 0), RECONNECT_DELAYS.length - 1)];

/** Kullanıcı kendi kapattıysa ('closed') yeniden bağlanılmaz. */
export const shouldReconnect = (reason: string): boolean => reason !== 'closed';

/** 'silent' = ajan yöntemi (gizli bilgi gerekmez); 'ask' = parola/anahtar parolası sorulur. */
export const reconnectMode = (auth: string | undefined): 'silent' | 'ask' => (auth === 'agent' ? 'silent' : 'ask');

// Yeniden denemenin anlamsız ya da güvensiz olduğu hata kodları (kimlik/anahtar/güvenlik sorunu: bekleyince düzelmez)
const FATAL = new Set(['host-key-changed', 'host-key-rejected', 'auth-failed', 'no-agent', 'sftp-unavailable', 'bad-key', 'secret-required', 'passphrase', 'unknown-host', 'invalid-host', 'no-ssh2', 'too-many']);
export const isFatalReconnectError = (code?: string): boolean => !!code && FATAL.has(code);

export type AfterAttempt = { kind: 'retry'; delay: number } | { kind: 'stop'; reason: 'fatal' | 'exhausted' };
/** Başarısız bir denemeden sonra ne yapılacağı. attempt: az önce biten denemenin 0 tabanlı sırası. */
export function afterAttempt(attempt: number, code?: string): AfterAttempt {
  if (isFatalReconnectError(code)) return { kind: 'stop', reason: 'fatal' };
  const next = attempt + 1;
  if (next >= MAX_RECONNECT_ATTEMPTS) return { kind: 'stop', reason: 'exhausted' };
  return { kind: 'retry', delay: reconnectDelay(next) };
}

/** 'ssh://<ana>/<yol>' -> '/yol' (yeniden açılacak uzak klasör). Biçim geçersizse null. */
export function remotePathOf(virtual: string | null | undefined): string | null {
  const m = typeof virtual === 'string' ? /^ssh:\/\/[a-z0-9-]{1,40}(\/.*)$/.exec(virtual) : null;
  return m ? m[1] : null;
}
