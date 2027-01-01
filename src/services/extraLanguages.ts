// Hafif sözdizimi tanımları (DL6): TOML, Zig, KDL. Yalnız Monarch renklendirme; dil sunucusu/ağ yok, içerik işlenmez.
// Token adları mevcut temalarda karşılık bulur (comment, string, number, keyword, type, variable).
type MonacoLike = { languages: { register(l: unknown): void; setMonarchTokensProvider(id: string, d: unknown): void } };

export const EXTRA_LANGS: { id: string; ext: string[]; label: string; tokenizer: { root: unknown[] } }[] = [
  {
    id: 'toml', ext: ['toml'], label: 'TOML',
    tokenizer: { root: [
      [/#.*$/, 'comment'],
      [/^\s*\[\[?[^\]]+\]\]?/, 'type'],
      [/^\s*[A-Za-z0-9_.-]+(?=\s*=)/, 'variable'],
      [/"""[\s\S]*?"""|'''[\s\S]*?'''/, 'string'],
      [/"(?:[^"\\]|\\.)*"|'[^']*'/, 'string'],
      [/\b(?:true|false)\b/, 'keyword'],
      [/[+-]?\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?|\d{4}-\d{2}-\d{2}(?:[T ][\d:.]+Z?)?/, 'number'],
    ] },
  },
  {
    id: 'zig', ext: ['zig'], label: 'Zig',
    tokenizer: { root: [
      [/\/\/.*$/, 'comment'],
      [/\\\\.*$/, 'string'],
      [/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)'/, 'string'],
      [/@[A-Za-z_]\w*/, 'function'],
      [/\b(?:const|var|fn|pub|return|if|else|while|for|switch|break|continue|defer|errdefer|try|catch|struct|enum|union|error|comptime|inline|extern|export|test|orelse|and|or|usingnamespace|unreachable|undefined|null|true|false)\b/, 'keyword'],
      [/\b(?:u|i)\d+\b|\b(?:usize|isize|f16|f32|f64|f128|bool|void|type|anytype|noreturn|anyerror)\b/, 'type'],
      [/\b(?:0x[\da-fA-F_]+|0b[01_]+|0o[0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)\b/, 'number'],
    ] },
  },
  {
    id: 'kdl', ext: ['kdl'], label: 'KDL',
    tokenizer: { root: [
      [/\/\/.*$/, 'comment'],
      [/\/-/, 'comment'],
      [/"(?:[^"\\]|\\.)*"/, 'string'],
      [/\b(?:true|false|null)\b|#(?:true|false|null)\b/, 'keyword'],
      [/[\w.-]+(?==)/, 'variable'],
      [/[+-]?\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?/, 'number'],
      [/^\s*[A-Za-z_][\w.-]*/, 'type'],
    ] },
  },
];

let done = false;
export function setExtraLanguages(monaco: MonacoLike) {
  if (done || !monaco?.languages) return;
  done = true;
  for (const l of EXTRA_LANGS) {
    monaco.languages.register({ id: l.id, extensions: l.ext.map((e) => '.' + e), aliases: [l.label] });
    monaco.languages.setMonarchTokensProvider(l.id, { tokenizer: l.tokenizer });
  }
}
