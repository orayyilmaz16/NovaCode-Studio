// MCP sunucusu için saf yardımcılar (arayüzden bağımsız, testli: scripts/tests/mcp-diagnose.test.cjs):
// - hata nedeni sınıflandırma + önerilen eylem (kenar çubuğu ayrıntısı),
// - logo eşleştirme (katalog kimliği, uzak adresin alan adı, stdio paket adı),
// - hedefin güvenli gösterimi (adresin sorgu/kimlik kısmı ve komut satırındaki belirteç benzeri değerler maskelenir).
import type { McpServerInfo } from '../types';

export type McpCause =
  | 'none' | 'disabled' | 'untrusted' | 'starting' | 'stopped' | 'auth' | 'token'
  | 'notFound' | 'permission' | 'refused' | 'dns' | 'timeout' | 'tls' | 'privateNet'
  | 'http404' | 'http4xx' | 'http5xx' | 'rate' | 'session' | 'crashed' | 'protocol' | 'unknown';

/** Önerilen tek eylem: güven ver, giriş yap, yeniden dene, ayarları aç ya da yok. */
export type McpFix = 'trust' | 'login' | 'retry' | 'settings' | 'none';

export interface McpDiagnosis { cause: McpCause; fix: McpFix; level: 'ok' | 'info' | 'warn' | 'error' }

type DxMin = Pick<McpServerInfo, 'state' | 'disabled' | 'trusted' | 'error'> & Partial<Pick<McpServerInfo, 'oauth' | 'signedIn' | 'authHeader' | 'transport'>>;

// Sıra önemli: ilk eşleşen kazanır (ör. "bağlantı zaman aşımı" önce zaman aşımı, sonra bağlantı).
const RULES: [RegExp, McpCause][] = [
  [/belirteç reddedildi|\b(401|403)\b|unauthori[sz]ed|forbidden/i, 'token'],
  [/özel ağ|localhost reddedildi|private network/i, 'privateNet'],
  [/ENOENT|not recognized|command not found|komut bulunamadı|cannot find (module|the path)/i, 'notFound'],
  [/EACCES|EPERM|permission denied|erişim engellendi/i, 'permission'],
  [/ETIMEDOUT|zaman aşımı|timed? ?out|endpoint olayı gelmedi/i, 'timeout'],
  [/ENOTFOUND|EAI_AGAIN|getaddrinfo|alan adı çözülemedi/i, 'dns'],
  [/ECONNREFUSED|ECONNRESET|connection refused|bağlantı yok|fetch failed/i, 'refused'],
  [/certificate|CERT_|\bSSL\b|\bTLS\b|self[- ]signed/i, 'tls'],
  [/oturum süresi doldu/i, 'session'],
  [/HTTP 429|too many requests|rate limit/i, 'rate'],
  [/HTTP 404/i, 'http404'],
  [/HTTP 5\d\d/i, 'http5xx'],
  [/HTTP 4\d\d/i, 'http4xx'],
  [/beklenmedik kapandı|süreç kapandı|akışı kapandı|bağlantı kapandı|exited|EPIPE/i, 'crashed'],
  [/oversize|JSON|parse|protocol|protokol|geçersiz endpoint|farklı kaynakta/i, 'protocol'],
];

export function classifyMcpError(msg: string): McpCause {
  const m = String(msg || '');
  if (!m.trim()) return 'unknown';
  for (const [re, c] of RULES) if (re.test(m)) return c;
  return 'unknown';
}

const FIX: Record<McpCause, McpFix> = {
  none: 'none', disabled: 'settings', untrusted: 'trust', starting: 'none', stopped: 'retry', auth: 'login', token: 'retry',
  notFound: 'settings', permission: 'settings', refused: 'retry', dns: 'settings', timeout: 'retry', tls: 'settings', privateNet: 'settings',
  http404: 'settings', http4xx: 'settings', http5xx: 'retry', rate: 'retry', session: 'retry', crashed: 'retry', protocol: 'settings', unknown: 'retry',
};

/** Sunucunun durumu → neden + eylem + önem. Hazır ve bağlıysa 'none'. */
export function diagnoseMcp(s: DxMin): McpDiagnosis {
  const mk = (cause: McpCause, level: McpDiagnosis['level']): McpDiagnosis => ({ cause, fix: FIX[cause], level });
  if (s.disabled) return mk('disabled', 'info');
  if (!s.trusted) return mk('untrusted', 'warn');
  if (s.state === 'auth') return mk('auth', 'warn');
  if (s.state === 'ready') return s.oauth && !s.signedIn && !s.authHeader ? mk('auth', 'warn') : mk('none', 'ok');
  if (s.state === 'starting') return mk('starting', 'info');
  if (s.state === 'stopped') return mk('stopped', 'info');
  const c = classifyMcpError(s.error);
  // Uzak sunucuda "komut bulunamadı" olamaz; yerel sunucuda alan adı/sertifika olamaz: taşıma türüyle düzelt.
  if (s.transport === 'http' && (c === 'notFound' || c === 'permission')) return mk('unknown', 'error');
  return mk(c, 'error');
}

// ---------- Logo ----------
export interface BrandSource { id: string; url?: string; brand?: string }

const hostOf = (u: string): string => { try { return new URL(u).hostname.toLowerCase(); } catch { return ''; } };
/** Alan adının kayıtlı kısmı (mcp.linear.app → linear.app, api.githubcopilot.com → githubcopilot.com). */
const regDomain = (h: string): string => h.split('.').slice(-2).join('.');

/**
 * Sunucunun marka anahtarı. Sıra: katalog kimliği = ad; uzak adresin alan adı katalogla aynı; ad ya da stdio paket adı marka sözcüğünü içerir.
 * Komut satırındaki dosya yolları (ör. C:/github/repo) yanlış logo vermesin diye yalnız paket benzeri argümanlara bakılır.
 */
export function resolveMcpBrand(name: string, target: string, transport: 'stdio' | 'http' | undefined, catalog: readonly BrandSource[], brands: readonly string[]): string | null {
  const n = String(name || '').toLowerCase().trim();
  const byId = catalog.find((c) => c.id.toLowerCase() === n && c.brand);
  if (byId?.brand) return byId.brand;
  let words = n;
  if (transport === 'http' || /^https?:\/\//i.test(target)) {
    const h = hostOf(target);
    if (h) {
      const hit = catalog.find((c) => c.brand && c.url && regDomain(hostOf(c.url)) === regDomain(h));
      if (hit?.brand) return hit.brand;
      words += ' ' + h;
    }
  } else {
    const parts = String(target || '').split(/\s+/).filter(Boolean);
    const pkgs = parts.slice(1).filter((p) => !p.startsWith('-') && (p.startsWith('@') || !/[\\/:]/.test(p)));
    words += ' ' + pkgs.join(' ').toLowerCase();
  }
  for (const b of brands) {
    const re = new RegExp(`(^|[^a-z0-9])${b.replace(/[^a-z0-9]/g, '')}([^a-z0-9]|$)`);
    if (re.test(words)) return b;
  }
  return null;
}

/** Logo yoksa karo için baş harf(ler): "my-server" → "MS", "github" → "G". */
export function mcpInitials(name: string): string {
  const w = String(name || '?').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter(Boolean);
  if (!w.length) return '?';
  return (w.length > 1 ? w[0][0] + w[1][0] : w[0][0]).toUpperCase();
}

// ---------- Hedefin güvenli gösterimi ----------
const SECRET_FLAG = /^(--?[\w.-]*(token|key|secret|passw(or)?d|pat|auth|bearer|credential)[\w.-]*)(=)(.+)$/i;
const SECRET_FLAG_BARE = /^--?[\w.-]*(token|key|secret|passw(or)?d|pat|auth|bearer|credential)[\w.-]*$/i;
const SECRET_VALUE = /^(sk-|ghp_|gho_|ghs_|github_pat_|xox[abprs]-|AKIA|AIza|glpat-|eyJ)[\w.-]+$|^[A-Za-z0-9_\-+/=]{32,}$/;
const MASK = '•••';

/** Gösterim için hedef: http → köken + yol (sorgu, parça, kullanıcı bilgisi yok); stdio → belirteç benzeri değerler maskeli. */
export function safeTarget(target: string, transport?: 'stdio' | 'http'): string {
  const t = String(target || '');
  if (transport === 'http' || /^https?:\/\//i.test(t)) {
    try { const u = new URL(t); return u.origin + (u.pathname === '/' ? '' : u.pathname); } catch { return MASK; }
  }
  const parts = t.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    const m = SECRET_FLAG.exec(p);
    if (m) { out.push(m[1] + '=' + MASK); continue; }
    if (i > 0 && SECRET_FLAG_BARE.test(parts[i - 1]) && !p.startsWith('-')) { out.push(MASK); continue; }
    out.push(SECRET_VALUE.test(p) && !/[\\/]/.test(p.replace(/^@[\w.-]+\//, '')) ? MASK : p);
  }
  return out.join(' ');
}

/** Araç sayıları: salt okunur ve yıkıcı (destructive) işaretli. */
export function toolStats(tools: readonly { readOnly: boolean; destructive: boolean }[]): { total: number; readOnly: number; destructive: number } {
  let readOnly = 0; let destructive = 0;
  for (const x of tools) { if (x.readOnly) readOnly++; if (x.destructive) destructive++; }
  return { total: tools.length, readOnly, destructive };
}
