import { parseHttpFile, resolveRequest, formatResponse } from './httpFile';
import { t } from '../i18n/uiText';
import '../i18n/uiTextTheme'; // httpSend* metinleri

// .http / .rest dosyaları: dil tanımı (renklendirme) ve her isteğin üstünde "İsteği gönder" CodeLens'i.
// Gönderme yalnız kullanıcı tıklayınca olur; istek ana süreçte korumalı gider (electron/dev/http-client.cjs). Yanıt adsız sekmede açılır.
type MonacoLike = any; // monaco-editor tipleri ana pakete çekilmesin diye gevşek (diğer servislerle aynı yaklaşım)
let done = false;

const open = (name: string, text: string) => window.dispatchEvent(new CustomEvent('nova:open-text', { detail: { name, text } }));

async function sendAt(monaco: MonacoLike, uri: unknown, line: number) {
  const model = monaco.editor.getModel(uri);
  const api = window.electronAPI?.httpClient;
  if (!model || !api) return;
  const { requests, variables } = parseHttpFile(model.getValue());
  const r = requests.find((x) => x.line === line);
  if (!r) return;
  const req = resolveRequest(r, variables);
  const res = await api.send({ method: req.method, url: req.url, headers: req.headers, body: req.body });
  if (!res.ok) {
    const key = `httpErr_${res.error}`;
    const msg = t(key as never) === key ? t('httpErr_network') : t(key as never);
    open('response-error.http', `# ${req.method} ${req.url}\n# ${msg}${res.detail ? ` (${res.detail})` : ''}\n`);
    return;
  }
  const f = formatResponse(res, t('httpBinary'), t('httpTruncated'));
  open(f.name, f.text);
}

export function setHttpMonaco(monaco: MonacoLike) {
  if (done || !monaco?.languages) return;
  done = true;
  monaco.languages.register({ id: 'http', extensions: ['.http', '.rest'], aliases: ['HTTP', 'REST'] });
  monaco.languages.setMonarchTokensProvider('http', {
    tokenizer: {
      root: [
        [/^\s*###.*$/, 'comment'],
        [/^\s*(#|\/\/).*$/, 'comment'],
        [/^\s*@[\w.-]+/, 'variable'],
        [/^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\b/, 'keyword'],
        [/^HTTP\/[\d.]+|^HTTP\b/, 'keyword'],
        [/^[\w-]+(?=\s*:)/, 'type'],
        [/\{\{[^}]*\}\}/, 'variable'],
        [/"(?:[^"\\]|\\.)*"/, 'string'],
        [/\b\d+(\.\d+)?\b/, 'number'],
      ],
    },
  });
  monaco.editor.registerCommand('nova.sendHttp', (_a: unknown, uri: unknown, line: number) => { void sendAt(monaco, uri, line); });
  monaco.languages.registerCodeLensProvider('http', {
    provideCodeLenses(model: any) {
      const { requests } = parseHttpFile(model.getValue());
      return {
        lenses: requests.map((r) => ({
          range: { startLineNumber: r.line, startColumn: 1, endLineNumber: r.line, endColumn: 1 },
          command: { id: 'nova.sendHttp', title: `▶ ${t('httpSend')}`, arguments: [model.uri, r.line] },
        })),
        dispose() {},
      };
    },
  });
}
