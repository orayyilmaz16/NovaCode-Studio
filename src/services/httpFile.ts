// .http / .rest dosyası ayrıştırıcı (REST Client biçimi, sade alt küme). Saf işlevler; ağ yok.
// Biçim: `###` istekleri ayırır · `@ad = değer` dosya değişkeni · `{{ad}}` yerine konur · `# @name ad` isteğe ad verir ·
// `#` ve `//` yorum · ilk boş olmayan satır `YÖNTEM adres [HTTP/1.1]` · sonra başlıklar · boş satır · gövde.
export interface HttpRequest {
  line: number; // istek satırının 1 tabanlı numarası (CodeLens burada görünür)
  name?: string;
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string;
}

const METHOD_RE = /^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+(\S+)(?:\s+HTTP\/[\d.]+)?\s*$/i;
const isComment = (l: string) => /^\s*(#(?!##)|\/\/)/.test(l);

export function parseHttpFile(text: string): { requests: HttpRequest[]; variables: Record<string, string> } {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const variables: Record<string, string> = {};
  const requests: HttpRequest[] = [];
  let i = 0;
  let name: string | undefined;
  while (i < lines.length) {
    const raw = lines[i];
    if (/^\s*###/.test(raw)) { name = undefined; i++; continue; }
    const v = /^\s*@([A-Za-z_][\w.-]*)\s*=\s*(.*)$/.exec(raw);
    if (v) { variables[v[1]] = v[2].trim(); i++; continue; }
    const nm = /^\s*(?:#|\/\/)\s*@name\s+([\w.-]+)/.exec(raw);
    if (nm) { name = nm[1]; i++; continue; }
    if (!raw.trim() || isComment(raw)) { i++; continue; }
    const m = METHOD_RE.exec(raw.trim());
    if (!m) { i++; continue; }
    const req: HttpRequest = { line: i + 1, name, method: m[1].toUpperCase(), url: m[2], headers: {}, body: '' };
    i++;
    while (i < lines.length && lines[i].trim() && !/^\s*###/.test(lines[i])) {
      if (!isComment(lines[i])) {
        const h = /^([!#$%&'*+.^_`|~0-9A-Za-z-]+)\s*:\s*(.*)$/.exec(lines[i].trim());
        if (h) req.headers[h[1]] = h[2];
      }
      i++;
    }
    const body: string[] = [];
    while (i < lines.length && !/^\s*###/.test(lines[i])) body.push(lines[i++]);
    req.body = body.join('\n').replace(/^\n+|\s+$/g, '');
    requests.push(req);
    name = undefined;
  }
  return { requests, variables };
}

/** `{{ad}}` yerine dosya değişkenini koyar; bilinmeyen değişken olduğu gibi kalır. Değişken değerleri tekrar çözülür (en çok 5 tur). */
export function applyVariables(s: string, vars: Record<string, string>): string {
  let out = s;
  for (let n = 0; n < 5; n++) {
    const next = out.replace(/\{\{\s*([A-Za-z_][\w.-]*)\s*\}\}/g, (all, k: string) => (Object.prototype.hasOwnProperty.call(vars, k) ? vars[k] : all));
    if (next === out) break;
    out = next;
  }
  return out;
}

export function resolveRequest(r: HttpRequest, vars: Record<string, string>): HttpRequest {
  const headers: Record<string, string> = {};
  for (const [k, v] of Object.entries(r.headers)) headers[k] = applyVariables(v, vars);
  return { ...r, url: applyVariables(r.url, vars), headers, body: applyVariables(r.body, vars) };
}

/** Yanıtı okunur belgeye çevirir (REST Client gibi): durum satırı, başlıklar, boş satır, gövde (JSON ise girintilenir). Sekme adı `response-<durum>.http`. */
export function formatResponse(r: { status: number; statusText: string; headers: Record<string, string>; body: string; ms: number; bytes: number; truncated: boolean; binary: boolean }, binaryNote: string, truncNote: string): { text: string; name: string } {
  let body = r.body;
  if (/json/i.test(r.headers['content-type'] || '')) { try { body = JSON.stringify(JSON.parse(body), null, 2); } catch { /* geçersiz JSON olduğu gibi kalır */ } }
  const hdr = Object.entries(r.headers).map(([k, v]) => `${k}: ${v}`).join('\n');
  const note = r.binary ? binaryNote : r.truncated ? truncNote : '';
  const text = `HTTP ${r.status} ${r.statusText}`.trim() + `\n# ${r.ms} ms · ${r.bytes} B\n${hdr}\n\n${body}${note ? `\n\n# ${note}` : ''}\n`;
  return { text, name: `response-${r.status}.http` };
}
