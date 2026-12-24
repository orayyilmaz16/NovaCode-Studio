// Markdown önizlemesini tek dosyalık HTML olarak dışa aktarma. Yeni IPC yok: önizleme DOM'u kopyalanır, DOMPurify ile temizlenir,
// betiksiz ve kısıtlı CSP'li bir sayfaya konur, tarayıcı indirmesi (Blob) olarak kaydedilir. Veri yalnız kullanıcının kendi dosyasıdır; ağa gitmez.
export const EXPORT_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:";

/** DOMPurify ayarı: betik, biçim, gömme ve etkileşim öğeleri atılır; yalnız https bağlantı ve data:image kalır. */
export const EXPORT_PURIFY = {
  FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'textarea', 'select', 'link', 'meta', 'base', 'foreignObject'],
  FORBID_ATTR: ['class', 'style', 'id', 'title', 'data-tip', 'data-md-line', 'data-md-h'],
  ALLOWED_URI_REGEXP: /^(?:https:|data:image\/)/i,
  USE_PROFILES: { html: true, svg: true, svgFilters: true },
} as const;

export const escapeHtml = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

/** "Notlar: v1.md" -> "Notlar_ v1.html"; yol ayracı ve yasak karakterler atılır, uzunluk sınırlıdır. */
export function exportFileName(name: string | undefined): string {
  const base = (name ?? '').split(/[\\/]/).pop() ?? '';
  const stem = base.replace(/\.(md|markdown)$/i, '').replace(/[<>:"|?*\u0000-\u001f]/g, '_').trim().slice(0, 80);
  return `${stem || 'document'}.html`;
}

const STYLE = 'body{max-width:760px;margin:2rem auto;padding:0 1rem;font:16px/1.6 system-ui,sans-serif;color:#1f2328;background:#fff}'
  + 'h1,h2,h3{line-height:1.25}h1,h2{border-bottom:1px solid #d8dee4;padding-bottom:.3em}'
  + 'code{font-family:ui-monospace,Consolas,monospace;background:#f0f2f4;padding:.1em .35em;border-radius:4px}'
  + 'pre{background:#f6f8fa;padding:1rem;overflow:auto;border-radius:6px}pre code{background:none;padding:0}'
  + 'blockquote{margin:0;padding:0 1rem;color:#59636e;border-left:4px solid #d8dee4}hr{border:0;border-top:1px solid #d8dee4}'
  + 'table{border-collapse:collapse;margin:1rem 0}th,td{border:1px solid #d8dee4;padding:.35em .7em}th{background:#f6f8fa}'
  + 'li[data-md-task]{list-style:none;margin-left:-1.2rem}'
  + 'a{color:#0969da}img{max-width:100%}@media print{body{margin:0;max-width:none}}';

/** Temizlenmiş gövdeyi bağımsız bir HTML sayfasına sarar (başlık kaçışlı, CSP'li, betik yok). */
export function buildExportHtml(cleanBody: string, title: string, lang = 'en'): string {
  const l = /^[a-z]{2}$/.test(lang) ? lang : 'en';
  return `<!doctype html>\n<html lang="${l}">\n<head>\n<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${EXPORT_CSP}">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${escapeHtml(title)}</title>\n<style>${STYLE}</style>\n</head>\n<body>\n${cleanBody}\n</body>\n</html>\n`;
}

/**
 * Önizleme kökünü dışa aktarmaya hazırlar: https bağlantı düğmeleri "metin (adres)" düz metnine çevrilir (DOM'dan okunan metin
 * hiçbir zaman href/HTML olarak yazılmaz; yazdırılınca da adres görünür), kalan düğmeler atılır, sonra temizlenir.
 * `sanitize` DOMPurify'ı (EXPORT_PURIFY ile) çağırır; enjekte edilir ki bu modül ağır bağımlılık çekmesin.
 */
export function previewToBody(root: HTMLElement, sanitize: (html: string) => string): string {
  const clone = root.cloneNode(true) as HTMLElement;
  // Görev listesi onay kutuları (input atılacağı için) ☑/☐ metnine çevrilir; kod bloğu "kopyala" düğmeleri aşağıda atılır
  clone.querySelectorAll('input[type="checkbox"]').forEach((c) => c.replaceWith(document.createTextNode((c as HTMLInputElement).checked ? '\u2611 ' : '\u2610 ')));
  // Tablo başlığı sıralama düğmeleri ve dipnot numaraları: düğme atılır, metni kalır (başlık/numara kaybolmaz)
  clone.querySelectorAll('button[data-md-sort], button[data-md-fnref]').forEach((b) => b.replaceWith(...Array.from(b.childNodes)));
  clone.querySelectorAll('button').forEach((b) => {
    const url = b.getAttribute('title') ?? '';
    if (/^https:\/\//i.test(url)) b.replaceWith(document.createTextNode(`${b.textContent ?? ''} (${url})`));
    else b.remove();
  });
  return sanitize(clone.innerHTML);
}

/** Tarayıcı indirmesi: Blob + geçici bağlantı. */
export function downloadHtml(html: string, fileName: string): void {
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = fileName; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
