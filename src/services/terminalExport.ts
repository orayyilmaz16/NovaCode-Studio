// Terminal çıktısını düz metin dosyasına dışa aktarma: tampon satırlarını birleştirir (sarılmış satırlar tek satır), ANSI kaçışlarını temizler.
// Saf işlevler + tek `downloadText` (tarayıcı indirmesi; Electron kaydetme penceresini açar). KVKK: çıktı yalnız kullanıcının seçtiği yere,
// kullanıcının isteğiyle yazılır; hiçbir yerde saklanmaz ya da gönderilmez. Çıktıda parola/anahtar olabilir: kullanıcı paylaşmadan önce gözden geçirir.
export interface BufferLine { text: string; wrapped?: boolean }

// CSI (renk, imleç), OSC (başlık/bağlantı; BEL ya da ST ile biter) ve tek karakterli kaçışlar
const ANSI_RE = /\u001b\[[0-?]*[ -/]*[@-~]|\u001b\][^\u0007\u001b]*(?:\u0007|\u001b\\)|\u001b[@-Z\\-_]/g;

export const stripAnsi = (s: string): string => s.replace(ANSI_RE, '');

/** xterm tamponu satırları -> metin: `wrapped` satır öncekine eklenir, sondaki boşluklar ve boş satırlar atılır. */
export function bufferToText(lines: readonly BufferLine[]): string {
  const rows: string[] = [];
  for (const l of lines) {
    if (l.wrapped && rows.length) rows[rows.length - 1] += l.text;
    else rows.push(l.text);
  }
  const trimmed = rows.map((r) => r.replace(/\s+$/, ''));
  while (trimmed.length && trimmed[trimmed.length - 1] === '') trimmed.pop();
  return trimmed.join('\n');
}

/** Klasik (boru) terminal çıktısı: ANSI temizlenir, CRLF -> LF, sondaki boş satırlar atılır. */
export function pipeOutputToText(output: string): string {
  return stripAnsi(output).replace(/\r\n?/g, '\n').split('\n').map((r) => r.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');
}

const pad = (n: number): string => String(n).padStart(2, '0');

/** `terminal-YYYY-AA-GG-SSDD.txt` (`tag` verilirse kabuk adından sonra: `powershell-output-…`); kabuk adı dosya adına güvenli karakterlere indirilir. */
export function exportFileName(shell: string, now: Date, tag = ''): string {
  const safe = (shell.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'terminal') + (tag ? `-${tag}` : '');
  return `${safe}-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}.txt`;
}

export const countLines = (text: string): number => (text ? text.split('\n').length : 0);

/** Metni indirir (Electron "Farklı kaydet" penceresi açılır). Ağ isteği yok: blob adresi yalnız bu sayfada geçerlidir. */
export function downloadText(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

// ---- Komut bloğu: kopyala / kaydet ----
// Olası sır uyarısı için sezgisel desenler: bilinen belirteç önekleri, özel anahtar başlığı, JWT, "parola=…" atamaları. Yanlış pozitif olabilir; amaç kısa bir "gözden geçir" uyarısıdır, engelleme değil.
const SECRET_RES: RegExp[] = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}|\bgithub_pat_[A-Za-z0-9_]{20,}/,
  /\bsk-[A-Za-z0-9_-]{20,}/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bxox[baprs]-[A-Za-z0-9-]{10,}/,
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}/,
  /\bBearer\s+[A-Za-z0-9._~+/-]{20,}/i,
  /(?:password|passwd|secret|token|api[_-]?key|access[_-]?key|private[_-]?key)["']?\s*[:=]\s*["']?[^\s"']{6,}/i, // DB_PASSWORD=…, api_key: "…" 
];

/** Metin olası bir parola/anahtar/belirteç içeriyor mu (ilk 2 MB taranır). */
export function looksSensitive(text: string): boolean {
  const t = text.length > 2_000_000 ? text.slice(0, 2_000_000) : text;
  return SECRET_RES.some((re) => re.test(t));
}

export type SaveResult = 'saved' | 'cancelled' | 'failed';

/**
 * Metni dosyaya kaydeder. Masaüstünde kayıt penceresini ANA SÜREÇ açar ve dosyayı yalnız seçilen yola yazar (renderer dosya yazmaz);
 * tarayıcı sürümünde indirme olarak düşer. Metin hiçbir yerde saklanmaz.
 */
export async function saveTextFile(name: string, text: string): Promise<SaveResult> {
  const save = typeof window !== 'undefined' ? window.electronAPI?.pty?.saveText : undefined;
  if (!save) { downloadText(name, text); return 'saved'; }
  try {
    const r = await save(text, name);
    return r.ok ? 'saved' : r.error === 'cancelled' ? 'cancelled' : 'failed';
  } catch { return 'failed'; }
}
