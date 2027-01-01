// Günlük (.log) dosyaları için renklendirme (GR9): zaman damgası, seviye (ERROR/WARN/INFO/DEBUG) ve yığın izi satırları.
// Yeni renk tanımı yok: mevcut token adları (invalid, string, type, comment, number) tüm temalarda (paletler dahil) karşılık bulur.
// Yalnız editör dil tanımıdır; dosya içeriği işlenmez/gönderilmez. Kural: docs/brain/actions/editor-tools.md
type MonacoLike = { languages: { register(l: unknown): void; setMonarchTokensProvider(id: string, d: unknown): void } };

/** Sıra önemlidir: ilk eşleşen kural kazanır. Kaynaklar Monarch ve testte aynı kullanılır. */
export const LOG_RULES: [RegExp, string][] = [
  [/^\s*\[?\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:[.,]\d+)?(?:Z|[+-]\d{2}:?\d{2})?\]?/, 'number'],
  [/^\s+at\s.*$/, 'comment'],
  [/\b(?:FATAL|CRITICAL|SEVERE|ERROR|ERR)\b|\[(?:error|err|fatal)\]/, 'invalid'],
  [/\bWARN(?:ING)?\b|\[(?:warn|warning)\]/, 'string'],
  [/\b(?:INFO|NOTICE)\b|\[(?:info|notice)\]/, 'type'],
  [/\b(?:DEBUG|TRACE|VERBOSE)\b|\[(?:debug|trace)\]/, 'comment'],
];

let done = false;
export function setLogMonaco(monaco: MonacoLike) {
  if (done || !monaco?.languages) return;
  done = true;
  monaco.languages.register({ id: 'log', extensions: ['.log'], aliases: ['Log'] });
  monaco.languages.setMonarchTokensProvider('log', { tokenizer: { root: LOG_RULES.map(([re, tok]) => [re, tok]) } });
}
