// OpenAPI 3 / Swagger 2 özelliği: ayrıştırma, özet ve `.http` (REST Client) isteği üretimi. Saf işlevler; ağ isteği YOK, dosya yazmaz.
// Yalnız yerel `#/...` başvuruları çözülür (uzak $ref izlenmez); boyut/işlem/derinlik sınırlıdır. Üretilen metinde gerçek gizli değer yoktur (yer tutucu).
// Kural: docs/brain/actions/preview.md (OpenAPI önizleme)

export const MAX_SPEC_BYTES = 2 * 1024 * 1024;
export const MAX_OPS = 500;
const MAX_DEPTH = 4;
const MAX_PROPS = 30;
const METHODS = ['get', 'put', 'post', 'delete', 'patch', 'head', 'options', 'trace'] as const;
const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export type YamlLoad = (text: string) => unknown;
type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
/** Satır sonu/denetim karakterlerini temizler (üretilen `.http` ve arayüz metni tek satır kalır). */
export const oneLine = (v: unknown, max = 200): string => String(v ?? '').replace(/[\u0000-\u001f\u007f\u2028\u2029\u202a-\u202e]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

export type ParseResult = { ok: true; spec: Obj } | { ok: false; error: 'too-large' | 'parse' | 'not-openapi' };

/** JSON ya da YAML metnini ayrıştırır (YAML için `load` verilir; yoksa yalnız JSON). OpenAPI/Swagger değilse not-openapi. */
export function parseSpec(text: string, load: YamlLoad | null): ParseResult {
  if (typeof text !== 'string' || text.length > MAX_SPEC_BYTES) return { ok: false, error: 'too-large' };
  let v: unknown;
  const t = text.trim();
  try {
    if (t.startsWith('{')) v = JSON.parse(t);
    else if (load) v = load(text);
    else return { ok: false, error: 'parse' };
  } catch { return { ok: false, error: 'parse' }; }
  if (!isObj(v)) return { ok: false, error: 'parse' };
  const isOas = (typeof v.openapi === 'string' || typeof v.swagger === 'string') && isObj(v.paths);
  return isOas ? { ok: true, spec: v } : { ok: false, error: 'not-openapi' };
}

/** Yalnız yerel JSON işaretçisi (`#/a/b`); `~0 ~1` çözülür; tehlikeli anahtarlar reddedilir. */
export function resolveRef(spec: Obj, ref: unknown): unknown {
  if (typeof ref !== 'string' || !ref.startsWith('#/') || ref.length > 300) return undefined;
  let cur: unknown = spec;
  for (const raw of ref.slice(2).split('/')) {
    const k = raw.replace(/~1/g, '/').replace(/~0/g, '~');
    if (BAD_KEYS.has(k) || !isObj(cur) || !Object.prototype.hasOwnProperty.call(cur, k)) return undefined;
    cur = cur[k];
  }
  return cur;
}
const deref = (spec: Obj, v: unknown, hops = 0): unknown => (isObj(v) && typeof v.$ref === 'string' && hops < 8 ? deref(spec, resolveRef(spec, v.$ref), hops + 1) : v);

export interface OpParam { name: string; in: string; required: boolean }
export interface OpInfo { key: string; method: string; path: string; summary: string; tags: string[]; deprecated: boolean; params: OpParam[]; operationId: string }
export interface SpecSummary { title: string; version: string; oas: string; description: string; servers: string[]; tags: string[]; ops: OpInfo[]; schemaCount: number; truncated: boolean }

function paramsOf(spec: Obj, pathItem: Obj, op: Obj): OpParam[] {
  const out: OpParam[] = [];
  for (const raw of [...(Array.isArray(pathItem.parameters) ? pathItem.parameters : []), ...(Array.isArray(op.parameters) ? op.parameters : [])]) {
    const p = deref(spec, raw);
    if (!isObj(p) || typeof p.name !== 'string' || typeof p.in !== 'string') continue;
    out.push({ name: oneLine(p.name, 80), in: oneLine(p.in, 20), required: p.required === true || p.in === 'path' });
    if (out.length >= 40) break;
  }
  return out;
}

export function serversOf(spec: Obj): string[] {
  const out: string[] = [];
  if (Array.isArray(spec.servers)) {
    for (const s of spec.servers) {
      if (!isObj(s) || typeof s.url !== 'string') continue;
      let url = s.url;
      if (isObj(s.variables)) for (const [k, v] of Object.entries(s.variables)) if (isObj(v) && v.default !== undefined) url = url.split(`{${k}}`).join(String(v.default));
      out.push(oneLine(url, 200));
    }
  } else if (typeof spec.host === 'string') {
    const scheme = Array.isArray(spec.schemes) && typeof spec.schemes[0] === 'string' ? spec.schemes[0] : 'https';
    out.push(oneLine(`${scheme}://${spec.host}${typeof spec.basePath === 'string' ? spec.basePath : ''}`, 200));
  }
  return out.filter(Boolean).slice(0, 10);
}

export function summarize(spec: Obj): SpecSummary {
  const info = isObj(spec.info) ? spec.info : {};
  const ops: OpInfo[] = [];
  let truncated = false;
  const paths = isObj(spec.paths) ? spec.paths : {};
  outer: for (const [path, item0] of Object.entries(paths)) {
    if (BAD_KEYS.has(path)) continue;
    const item = deref(spec, item0);
    if (!isObj(item)) continue;
    for (const m of METHODS) {
      const op = item[m];
      if (!isObj(op)) continue;
      if (ops.length >= MAX_OPS) { truncated = true; break outer; }
      ops.push({
        key: `${m} ${path}`, method: m.toUpperCase(), path: oneLine(path, 300), summary: oneLine(op.summary ?? op.description ?? '', 160),
        tags: (Array.isArray(op.tags) ? op.tags : []).filter((x): x is string => typeof x === 'string').map((x) => oneLine(x, 60)).slice(0, 5),
        deprecated: op.deprecated === true, params: paramsOf(spec, item, op), operationId: oneLine(op.operationId ?? '', 100)
      });
    }
  }
  const tags = [...new Set([...(Array.isArray(spec.tags) ? spec.tags : []).filter(isObj).map((x) => oneLine(x.name, 60)).filter(Boolean), ...ops.flatMap((o) => o.tags)])].slice(0, 100);
  const comp = isObj(spec.components) && isObj(spec.components.schemas) ? spec.components.schemas : isObj(spec.definitions) ? spec.definitions : {};
  return { title: oneLine(info.title ?? '', 160), version: oneLine(info.version ?? '', 40), oas: oneLine(spec.openapi ?? spec.swagger ?? '', 20), description: oneLine(info.description ?? '', 300), servers: serversOf(spec), tags, ops, schemaCount: Object.keys(comp).length, truncated };
}

/** Şemadan küçük örnek değer üretir (derinlik/alan sınırlı, $ref döngüsü korumalı). */
export function exampleFor(spec: Obj, schema0: unknown, depth = 0, seen: string[] = []): unknown {
  let schema = schema0;
  if (isObj(schema) && typeof schema.$ref === 'string') {
    if (seen.includes(schema.$ref) || seen.length > 6) return {};
    seen = [...seen, schema.$ref];
    schema = resolveRef(spec, schema.$ref);
  }
  if (!isObj(schema) || depth > MAX_DEPTH) return null;
  if (schema.example !== undefined) return schema.example;
  if (schema.default !== undefined) return schema.default;
  if (Array.isArray(schema.enum) && schema.enum.length) return schema.enum[0];
  if (Array.isArray(schema.allOf)) {
    const merged: Obj = {};
    for (const s of schema.allOf) { const e = exampleFor(spec, s, depth + 1, seen); if (isObj(e)) Object.assign(merged, e); }
    return merged;
  }
  for (const k of ['oneOf', 'anyOf'] as const) if (Array.isArray(schema[k]) && schema[k].length) return exampleFor(spec, (schema[k] as unknown[])[0], depth + 1, seen);
  const type = typeof schema.type === 'string' ? schema.type : isObj(schema.properties) ? 'object' : '';
  switch (type) {
    case 'string': {
      const f = schema.format;
      return f === 'date-time' ? '2024-01-01T00:00:00Z' : f === 'date' ? '2024-01-01' : f === 'email' ? 'user@example.com' : f === 'uuid' ? '00000000-0000-0000-0000-000000000000' : f === 'uri' ? 'https://example.com' : 'string';
    }
    case 'integer': case 'number': return typeof schema.minimum === 'number' ? schema.minimum : 0;
    case 'boolean': return false;
    case 'array': return [exampleFor(spec, schema.items, depth + 1, seen)];
    case 'object': {
      const out: Obj = {};
      if (isObj(schema.properties)) for (const [k, v] of Object.entries(schema.properties).slice(0, MAX_PROPS)) { if (!BAD_KEYS.has(k)) out[k] = exampleFor(spec, v, depth + 1, seen); }
      return out;
    }
    default: return null;
  }
}

const exStr = (v: unknown): string => oneLine(typeof v === 'object' && v !== null ? JSON.stringify(v) : v, 100);

function findOp(spec: Obj, op: OpInfo): { item: Obj; op: Obj } | null {
  const paths = isObj(spec.paths) ? spec.paths : {};
  const raw = Object.prototype.hasOwnProperty.call(paths, op.path) ? deref(spec, paths[op.path]) : undefined;
  if (!isObj(raw)) return null;
  const o = raw[op.method.toLowerCase()];
  return isObj(o) ? { item: raw, op: o } : null;
}

/** Tek işlem için `.http` bloğu (REST Client biçimi). Konak `{{baseUrl}}` değişkenidir; kimlik doğrulama yer tutucudur. */
export function toHttpBlock(spec: Obj, opInfo: OpInfo): string {
  const f = findOp(spec, opInfo);
  if (!f) return '';
  const lines: string[] = [`### ${opInfo.method} ${opInfo.path}${opInfo.summary ? ` — ${opInfo.summary}` : ''}`];
  let url = opInfo.path;
  const query: string[] = [];
  const headers: string[] = [];
  const raws = [...(Array.isArray(f.item.parameters) ? f.item.parameters : []), ...(Array.isArray(f.op.parameters) ? f.op.parameters : [])].map((p) => deref(spec, p)).filter(isObj);
  let body: unknown = undefined;
  let ctype = '';
  for (const p of raws) {
    if (typeof p.name !== 'string') continue;
    const name = oneLine(p.name, 80);
    const ex = p.example ?? (p.schema !== undefined ? exampleFor(spec, p.schema) : exampleFor(spec, p));
    if (p.in === 'path') url = url.split(`{${p.name}}`).join(encodeURIComponent(exStr(ex ?? '1')));
    else if (p.in === 'query' && (p.required === true)) query.push(`${encodeURIComponent(name)}=${encodeURIComponent(exStr(ex ?? ''))}`);
    else if (p.in === 'header' && p.required === true) headers.push(`${name}: ${exStr(ex ?? '')}`);
    else if (p.in === 'body') { body = exampleFor(spec, p.schema); ctype = 'application/json'; }
  }
  const rb = deref(spec, f.op.requestBody);
  if (isObj(rb) && isObj(rb.content)) {
    const keys = Object.keys(rb.content);
    const pick = keys.find((k) => /json/i.test(k)) ?? keys[0];
    if (pick && isObj(rb.content[pick])) { ctype = oneLine(pick, 80); const mt = rb.content[pick] as Obj; body = mt.example ?? (mt.schema !== undefined ? exampleFor(spec, mt.schema) : undefined); }
  }
  lines.push(`${opInfo.method} {{baseUrl}}${url}${query.length ? `?${query.join('&')}` : ''}`);
  lines.push('Accept: application/json');
  if (Array.isArray(f.op.security) ? f.op.security.length > 0 : Array.isArray(spec.security) && spec.security.length > 0) {
    lines.push('# Kimlik doğrulama gerekli: belirteci kendin ekle (dosyaya gerçek anahtar yazma)', 'Authorization: Bearer <TOKEN>');
  }
  lines.push(...headers);
  if (body !== undefined) {
    lines.push(`Content-Type: ${ctype || 'application/json'}`, '');
    lines.push(typeof body === 'string' ? body.replace(/\r/g, '') : JSON.stringify(body, null, 2));
  }
  return lines.join('\n');
}

/** Birden çok işlemi tek `.http` dosyası metnine birleştirir (başta `@baseUrl`). */
export function toHttpFile(spec: Obj, ops: OpInfo[]): string {
  const base = serversOf(spec)[0] ?? 'http://localhost:8080';
  const head = `# NovaCode: OpenAPI'den üretildi. Gerçek anahtar/belirteç yazma.\n@baseUrl = ${base.replace(/\/+$/, '')}\n`;
  return head + '\n' + ops.slice(0, MAX_OPS).map((o) => toHttpBlock(spec, o)).filter(Boolean).join('\n\n') + '\n';
}

/** Etiketlere göre grup (etiketsizler "" altında); filtre yol/özet/kimlik/yöntem içinde büyük-küçük harf duyarsız arar. */
export function filterOps(ops: OpInfo[], q: string): OpInfo[] {
  const s = q.trim().toLowerCase();
  if (!s) return ops;
  return ops.filter((o) => `${o.method} ${o.path} ${o.summary} ${o.operationId} ${o.tags.join(' ')}`.toLowerCase().includes(s));
}
export function groupByTag(ops: OpInfo[]): { tag: string; ops: OpInfo[] }[] {
  const m = new Map<string, OpInfo[]>();
  for (const o of ops) { const k = o.tags[0] ?? ''; (m.get(k) ?? m.set(k, []).get(k)!).push(o); }
  return [...m.entries()].map(([tag, list]) => ({ tag, ops: list }));
}
