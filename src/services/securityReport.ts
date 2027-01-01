// Güvenlik tanı raporu (GV9): sürümler, pencere güvenlik ayarları, CSP özeti, güvenilen klasör SAYISI. Yalnız yerel, kopyalanabilir metin.
// Yol, klasör adı, kullanıcı adı, anahtar ya da içerik içermez; değerler gerçek çalışma zamanından okunur (sabit iddia yok).
export interface SecurityInfo {
  app: string; electron: string; chrome: string; node: string; platform: string; arch: string;
  prefs: { nodeIntegration?: boolean; contextIsolation?: boolean; sandbox?: boolean; webSecurity?: boolean };
  trustedFolders: number;
}

/** CSP metninden yönergeleri ayırır: { 'script-src': ["'self'"], ... }. */
export function parseCsp(csp: string): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const part of String(csp || '').split(';')) {
    const w = part.trim().split(/\s+/).filter(Boolean);
    if (w.length) out[w[0].toLowerCase()] = w.slice(1);
  }
  return out;
}

const yn = (v: boolean | undefined, good: boolean) => (v === undefined ? 'bilinmiyor / unknown' : `${v ? 'açık / on' : 'kapalı / off'}${v === good ? ' ✓' : ' ⚠'}`);

export function buildSecurityReport(info: SecurityInfo, csp: string): string {
  const c = parseCsp(csp);
  const script = c['script-src'] ?? c['default-src'] ?? [];
  const lines = [
    'NovaCode Studio — Security diagnostics / Güvenlik tanısı',
    `App ${info.app} · Electron ${info.electron} · Chromium ${info.chrome} · Node ${info.node} · ${info.platform}/${info.arch}`,
    '',
    `nodeIntegration: ${yn(info.prefs.nodeIntegration, false)}`,
    `contextIsolation: ${yn(info.prefs.contextIsolation, true)}`,
    `sandbox: ${yn(info.prefs.sandbox, true)}`,
    `webSecurity: ${yn(info.prefs.webSecurity, true)}`,
    '',
    `CSP: ${csp ? 'var / present' : 'yok / missing ⚠'}`,
    `  script-src: ${script.join(' ') || '-'}${script.some((s) => /unsafe-(eval|inline)/.test(s)) ? ' ⚠' : ' ✓'}`,
    `  object-src: ${(c['object-src'] ?? []).join(' ') || '-'}${(c['object-src'] ?? []).includes("'none'") ? ' ✓' : ' ⚠'}`,
    `  base-uri: ${(c['base-uri'] ?? []).join(' ') || '-'}`,
    `  form-action: ${(c['form-action'] ?? []).join(' ') || '-'}`,
    `  connect-src: ${(c['connect-src'] ?? []).join(' ') || '-'}`,
    '',
    `Trusted folders / Güvenilen klasör sayısı: ${info.trustedFolders}`,
  ];
  return lines.join('\n');
}
