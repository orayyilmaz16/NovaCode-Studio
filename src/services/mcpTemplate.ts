// MCP kaynak şablonları (RFC 6570 sade alt küme): {var} {+var} {#var} {/var} {?a,b} {&a}. Değişken adlarını çıkarır ve değerlerle somut adrese açar.
const OPS = ['+', '#', '/', '?', '&'];
const EXPR = /\{([^{}]{1,200})\}/g;

const parse = (expr: string): { op: string; names: string[] } => {
  const op = OPS.includes(expr[0]) ? expr[0] : '';
  const names = (op ? expr.slice(1) : expr).split(',').map((n) => n.replace(/[*]$/, '').replace(/:\d+$/, '').trim()).filter((n) => /^[A-Za-z0-9_.%-]{1,64}$/.test(n));
  return { op, names };
};

/** Şablondaki değişken adları (sıralı, tekrarsız). */
export function templateVars(tpl: string): string[] {
  const out: string[] = [];
  for (const m of tpl.matchAll(EXPR)) for (const n of parse(m[1]).names) if (!out.includes(n)) out.push(n);
  return out;
}

const enc = (v: string, reserved: boolean) => (reserved ? encodeURI(v) : encodeURIComponent(v));

/** Şablonu değerlerle açar. Boş/eksik değişken atlanır (sorgu işleçlerinde parametre hiç yazılmaz). */
export function expandTemplate(tpl: string, vals: Record<string, string>): string {
  return tpl.replace(EXPR, (_m, expr: string) => {
    const { op, names } = parse(expr);
    const given = names.filter((n) => typeof vals[n] === 'string' && vals[n] !== '');
    if (!given.length) return '';
    if (op === '?' || op === '&') return (op === '?' ? '?' : '&') + given.map((n) => `${encodeURIComponent(n)}=${encodeURIComponent(vals[n])}`).join('&');
    if (op === '/') return given.map((n) => '/' + encodeURIComponent(vals[n])).join('');
    if (op === '#') return '#' + given.map((n) => enc(vals[n], true)).join(',');
    return given.map((n) => enc(vals[n], op === '+')).join(',');
  });
}
