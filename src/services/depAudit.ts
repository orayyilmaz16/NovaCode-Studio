// Bağımlılık taraması yorumu (G52): `npm audit --json` çıktısı (ana süreçte, kullanıcı onayıyla çalışır) ayrıştırılır, yerel model açıklar ve güvenli
// yükseltme planı önerir; yükseltme ajan görevi olarak YALNIZ kullanıcı tıklarsa sohbete gider (ajanın dosya/komut işlemleri yine onay ister).
// Veri: `npm audit` paket ADI + SÜRÜMLERİNİ npm kayıt sunucusuna gönderir (yurt dışı olabilir; kod/içerik gitmez); modele yalnız bulgu özeti gider. Test: dep-audit.test.cjs
import { explain } from './debugAi';

export interface AuditItem { name: string; severity: string; direct: boolean; title: string; fix: 'none' | 'minor' | 'major'; fixTo: string }
export interface AuditSummary { total: number; counts: Record<string, number>; items: AuditItem[] }
const SEV = ['critical', 'high', 'moderate', 'low', 'info'];
const rank = (s: string) => { const i = SEV.indexOf(s); return i < 0 ? 9 : i; };
const clean = (v: unknown, n: number) => String(v ?? '').replace(/[\r\n\u0000-\u001f]+/g, ' ').slice(0, n);

/** `npm audit --json` (v2 biçimi) → özet. Biçimsiz girdi null. En çok 25 paket, ağırlığa göre. */
export function parseAudit(raw: string): AuditSummary | null {
  let j: unknown;
  try { j = JSON.parse(raw); } catch { return null; }
  // pip-audit (-f json): {dependencies:[{name,version,vulns:[{id,fix_versions,description}]}]}; ciddiyet bilgisi yoktur → 'info' (başlıkta kimlik)
  const pj = j as { dependencies?: unknown };
  if (pj && typeof pj === 'object' && Array.isArray(pj.dependencies)) {
    const pit: AuditItem[] = [];
    for (const d of pj.dependencies as Record<string, unknown>[]) {
      const vulns = d && typeof d === 'object' && Array.isArray(d.vulns) ? (d.vulns as Record<string, unknown>[]) : [];
      if (!vulns.length) continue;
      const v = vulns[0] && typeof vulns[0] === 'object' ? vulns[0] : {};
      const fv = Array.isArray(v.fix_versions) ? (v.fix_versions as unknown[]).map((x) => clean(x, 30)).filter(Boolean) : [];
      pit.push({ name: clean(d.name, 80), severity: 'info', direct: true, title: clean(`${v.id ?? ''} ${v.description ?? ''}`.trim() || 'vulnerability', 120), fix: fv.length ? 'minor' : 'none', fixTo: fv[0] ?? '' });
    }
    pit.sort((a, b) => a.name.localeCompare(b.name));
    return { total: pit.length, counts: { critical: 0, high: 0, moderate: 0, low: 0, info: pit.length }, items: pit.slice(0, 25) };
  }
  const o = j as { vulnerabilities?: Record<string, Record<string, unknown>>; metadata?: { vulnerabilities?: Record<string, number> } };
  if (!o || typeof o !== 'object' || !o.vulnerabilities || typeof o.vulnerabilities !== 'object') return null;
  const items: AuditItem[] = [];
  for (const [name, v] of Object.entries(o.vulnerabilities)) {
    if (!v || typeof v !== 'object') continue;
    const via = Array.isArray(v.via) ? (v.via as unknown[]) : [];
    const first = via.find((x) => x && typeof x === 'object') as { title?: unknown } | undefined;
    const fa = v.fixAvailable as { version?: unknown; isSemVerMajor?: unknown } | boolean | undefined;
    const fix = fa && typeof fa === 'object' ? (fa.isSemVerMajor ? 'major' : 'minor') : fa === true ? 'minor' : 'none';
    items.push({ name: clean(name, 80), severity: SEV.includes(String(v.severity)) ? String(v.severity) : 'info', direct: v.isDirect === true, title: clean(first?.title ?? via.filter((x) => typeof x === 'string').join(', '), 140), fix, fixTo: fa && typeof fa === 'object' ? clean(fa.version, 30) : '' });
  }
  items.sort((a, b) => rank(a.severity) - rank(b.severity) || Number(b.direct) - Number(a.direct) || a.name.localeCompare(b.name));
  const counts: Record<string, number> = {};
  for (const s of SEV) counts[s] = Number(o.metadata?.vulnerabilities?.[s]) || items.filter((i) => i.severity === s).length;
  return { total: items.length, counts, items: items.slice(0, 25) };
}

export function auditContext(s: AuditSummary): string {
  const head = `Vulnerabilities: ${SEV.map((k) => `${k}=${s.counts[k]}`).join(', ')}`;
  return [head, ...s.items.map((i) => `- ${i.name} [${i.severity}${i.direct ? ', direct' : ', transitive'}] ${i.title} | fix: ${i.fix}${i.fixTo ? ` → ${i.fixTo}` : ''}`)].join('\n').slice(0, 5000);
}

/** Ajana verilecek istem: plan metni + kurallar (tek tek, test, --force yok). */
export function upgradePrompt(plan: string, s: AuditSummary): string {
  const names = s.items.filter((i) => i.fix !== 'none').slice(0, 10).map((i) => `${i.name}${i.fixTo ? `@${i.fixTo}` : ''} (${i.fix})`).join(', ');
  return `Bağımlılık güvenlik açıklarını şu plana göre gider. Kurallar: paketleri tek tek yükselt; her adımdan sonra derleme/testi çalıştır; "npm audit fix --force" ya da toplu major yükseltme YAPMA; major yükseltmeden önce neyin kırılabileceğini yaz ve bana sor; bir adım testleri bozarsa geri al ve raporla.\nYükseltilebilir paketler: ${names || '(yok)'}\n\nPlan:\n${plan.slice(0, 1500)}`;
}

export type AuditAdvice = { ok: true; text: string } | { ok: false; error: string };
export async function adviseAudit(s: AuditSummary): Promise<AuditAdvice> {
  if (!s.total) return { ok: false, error: 'clean' };
  const r = await explain('dep-audit', auditContext(s));
  return r.ok ? { ok: true, text: r.text } : { ok: false, error: r.error };
}
