// Ortam kontrolü metni (PR7): kopyalanabilir tanı. Yol, kullanıcı adı ya da makine adı içermez (yalnız araç sürümleri ve platform).
export interface EnvInfo { items: { key: string; version: string | null }[]; platform: string; arch: string }
const NAMES: Record<string, string> = { node: 'Node.js', git: 'Git', python: 'Python' };

export function buildEnvReport(info: EnvInfo, app = ''): string {
  const lines = ['NovaCode Studio — Environment / Ortam', `${app ? `App ${app} · ` : ''}${String(info.platform).slice(0, 20)}/${String(info.arch).slice(0, 20)}`, ''];
  for (const i of info.items) lines.push(`${NAMES[i.key] ?? String(i.key).slice(0, 20)}: ${i.version ?? 'yok / not found ⚠'}`);
  return lines.join('\n');
}
