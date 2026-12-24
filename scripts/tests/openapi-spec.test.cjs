// OpenAPI/Swagger önizleme servisi (src/services/openapiSpec.ts): ayrıştırma, özet, örnek üretimi, .http çıktısı, güvenlik sınırları.
// Çalışma: node scripts/tests/openapi-spec.test.cjs
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const yaml = require('js-yaml');
  const load = (t) => yaml.load(t, { schema: yaml.JSON_SCHEMA });
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const O = await vite.ssrLoadModule('/src/services/openapiSpec.ts');
    const doc = `openapi: 3.0.3
info: { title: Pet API, version: 1.2.0, description: "Evcil hayvanlar" }
servers: [{ url: "https://{env}.example.com/v1", variables: { env: { default: api } } }]
tags: [{ name: pets }]
security: [{ bearer: [] }]
paths:
  /pets/{id}:
    parameters: [{ name: id, in: path, required: true, schema: { type: integer } }]
    get:
      tags: [pets]
      summary: Hayvanı getir
      operationId: getPet
      parameters:
        - { name: verbose, in: query, required: true, schema: { type: boolean } }
        - { name: x-trace, in: header, required: true, schema: { type: string } }
        - { name: skip, in: query, schema: { type: integer } }
    delete: { tags: [pets], summary: Sil, deprecated: true }
  /pets:
    post:
      tags: [pets]
      summary: Ekle
      requestBody:
        content:
          application/json:
            schema: { $ref: "#/components/schemas/Pet" }
  /health:
    get: { summary: "sağlık" }
components:
  schemas:
    Pet:
      type: object
      properties:
        name: { type: string }
        born: { type: string, format: date }
        tags: { type: array, items: { type: string } }
        owner: { $ref: "#/components/schemas/Owner" }
    Owner:
      type: object
      properties:
        pet: { $ref: "#/components/schemas/Pet" }
        email: { type: string, format: email }
`;
    const r = O.parseSpec(doc, load);
    ok(r.ok, 'YAML OpenAPI 3 ayrıştırılır');
    const s = O.summarize(r.spec);
    ok(s.title === 'Pet API' && s.version === '1.2.0' && s.oas === '3.0.3' && s.servers[0] === 'https://api.example.com/v1' && s.schemaCount === 2, 'özet: başlık, sürüm, sunucu değişkeni varsayılanla çözülür, şema sayısı', JSON.stringify(s).slice(0, 200));
    ok(s.ops.length === 4 && s.ops.some((o) => o.key === 'get /pets/{id}' && o.operationId === 'getPet' && o.params.length === 4) && s.ops.find((o) => o.method === 'DELETE').deprecated === true, 'işlemler: 4 adet, yol düzeyi parametre birleşir, deprecated işaretli');
    ok(s.tags.includes('pets') && O.groupByTag(s.ops).length === 2 && O.groupByTag(s.ops)[1].tag === '', 'etiket grupları: pets + etiketsiz');
    ok(O.filterOps(s.ops, 'getpet').length === 1 && O.filterOps(s.ops, 'DELETE').length === 1 && O.filterOps(s.ops, '').length === 4 && O.filterOps(s.ops, 'yokyok').length === 0, 'süzgeç: operationId/yöntem, büyük-küçük harf duyarsız');
    const get = O.toHttpBlock(r.spec, s.ops.find((o) => o.key === 'get /pets/{id}'));
    ok(/^### GET \/pets\/\{id\} — Hayvanı getir$/m.test(get) && /^GET \{\{baseUrl\}\}\/pets\/0\?verbose=false$/m.test(get) && /^x-trace: string$/m.test(get) && !/skip=/.test(get), '.http GET: yol parametresi örnekle dolar, yalnız zorunlu sorgu/başlık eklenir', get);
    ok(/Authorization: Bearer <TOKEN>/.test(get) && !/eyJ|sk-|ghp_/.test(get), 'güvenlik gerekliyse yer tutucu belirteç (gerçek anahtar yok)');
    const post = O.toHttpBlock(r.spec, s.ops.find((o) => o.method === 'POST'));
    ok(/Content-Type: application\/json/.test(post) && /"name": "string"/.test(post) && /"born": "2024-01-01"/.test(post) && /"email": "user@example.com"/.test(post), 'POST gövdesi şemadan üretilir ($ref çözülür, format örnekleri)', post);
    ok(post.length < 3000 && JSON.parse(post.slice(post.indexOf('{\n'))).owner.pet !== undefined, 'döngüsel $ref (Pet↔Owner) sonsuz büyümez, geçerli JSON kalır');
    const file = O.toHttpFile(r.spec, s.ops);
    ok(/^@baseUrl = https:\/\/api\.example\.com\/v1$/m.test(file) && (file.match(/^### /gm) || []).length === 4, 'dosya: @baseUrl başta, 4 blok');

    // Swagger 2 + JSON
    const sw = JSON.stringify({ swagger: '2.0', info: { title: 'Eski', version: '1' }, host: 'h.example.com', basePath: '/api', schemes: ['https'], paths: { '/x': { post: { parameters: [{ in: 'body', name: 'b', schema: { type: 'object', properties: { n: { type: 'integer' } } } }] } } } });
    const r2 = O.parseSpec(sw, null);
    ok(r2.ok && O.summarize(r2.spec).servers[0] === 'https://h.example.com/api', 'Swagger 2 JSON: host+basePath sunucuya çevrilir (YAML yükleyici olmadan)');
    const b2 = O.toHttpBlock(r2.spec, O.summarize(r2.spec).ops[0]);
    ok(/"n": 0/.test(b2) && /^POST \{\{baseUrl\}\}\/x$/m.test(b2), 'Swagger 2 gövde parametresi');

    // Sınırlar ve kötü niyet
    ok(O.parseSpec('x'.repeat(O.MAX_SPEC_BYTES + 1), load).error === 'too-large', 'çok büyük belge reddedilir');
    ok(O.parseSpec('a: [', load).error === 'parse' && O.parseSpec('42', load).error === 'parse' && O.parseSpec('{"a":1}', load).error === 'not-openapi' && O.parseSpec('openapi: 3.0.0\ninfo: {}', load).error === 'not-openapi', 'bozuk / nesne değil / OpenAPI değil → hata kodları');
    ok(O.parseSpec('openapi: 3.0.0', null).error === 'parse', 'YAML yükleyici yoksa YAML reddedilir (JSON değil)');
    ok(O.resolveRef({ a: { b: 1 } }, '#/a/b') === 1 && O.resolveRef({}, '#/__proto__/x') === undefined && O.resolveRef({}, 'http://evil/x') === undefined && O.resolveRef({}, '#/constructor/prototype') === undefined && O.resolveRef({ 'a/b': { c: 2 } }, '#/a~1b/c') === 2, '$ref: yalnız yerel; __proto__/constructor ve uzak adres reddedilir; ~1 çözülür');
    const evil = O.parseSpec(JSON.stringify({ openapi: '3.0.0', info: { title: 'a\r\nHost: evil', version: '1' }, paths: { '/a\r\nX-Injected: 1': { get: { summary: 'bir\r\nSet-Cookie: x=1' } }, '/ok': { get: { summary: 's' } } } }), null);
    const es = O.summarize(evil.spec);
    ok(!/[\r\n]/.test(es.title) && es.ops.every((o) => !/[\r\n]/.test(o.path + o.summary)), 'başlık/yol/özet satır sonu içermez');
    const eb = O.toHttpFile(evil.spec, es.ops);
    ok(!/^X-Injected/m.test(eb) && !/^Set-Cookie/m.test(eb) && !/^Host: evil/m.test(eb), 'üretilen .http içine başlık enjekte edilemez');
    const big = { openapi: '3.0.0', info: { title: 't', version: '1' }, paths: {} };
    for (let i = 0; i < 700; i++) big.paths['/p' + i] = { get: { summary: 'x' } };
    const bs = O.summarize(big);
    ok(bs.ops.length === O.MAX_OPS && bs.truncated === true, 'işlem sayısı 500 ile sınırlı ve kesildi bildirilir');
    let deep = { type: 'string' }; for (let i = 0; i < 30; i++) deep = { type: 'object', properties: { a: deep } };
    ok(JSON.stringify(O.exampleFor({}, deep)).length < 500, 'derin şema örneği derinlik sınırıyla kesilir');
    ok(O.exampleFor({}, { allOf: [{ type: 'object', properties: { a: { type: 'integer' } } }, { type: 'object', properties: { b: { enum: ['x'] } } }] }).b === 'x', 'allOf birleşir, enum ilk değer');
    // Görüntüleyici türü ve bağlantılar
    const K = await vite.ssrLoadModule('/src/services/viewerKind.ts');
    ok(['openapi.yaml', 'openapi.yml', 'swagger.json', 'petstore-openapi.json', 'api/openapi.v3.yaml', 'my_swagger.yaml'].every((n) => K.viewerKind(n) === 'openapi' && K.hasViewerToggle(n)), 'openapi/swagger adlı yaml/yml/json dosyaları OpenAPI görüntüleyicisiyle açılır');
    ok(['docker-compose.yaml', 'config.yml', 'veri.json', 'notopenapi.txt', 'openapiish.yaml.bak', 'myopenapi.yaml'].every((n) => K.viewerKind(n) !== 'openapi'), 'sıradan yaml/json ve benzer adlar etkilenmez (JSON ağacı korunur)');
    const fs = require('fs');
    const dv = fs.readFileSync(path.join(root, 'src/components/DataViewer.tsx'), 'utf8');
    const ov = fs.readFileSync(path.join(root, 'src/components/OpenApiView.tsx'), 'utf8');
    ok(/kind === 'openapi'\) return <OpenApiView/.test(dv) && /JSON_SCHEMA/.test(ov) && /import\('js-yaml'\)/.test(ov) && !/fetch\(|XMLHttpRequest|dangerouslySetInnerHTML|innerHTML/.test(ov), 'görünüm: js-yaml tembel yüklenir (JSON_SCHEMA), ağ isteği ve HTML basma yok');
    ok(/not-openapi' && isJson\) return <JsonTreeView/.test(ov), 'OpenAPI olmayan JSON, JSON ağacına döner');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nopenapi-spec testleri geçti');
})();
