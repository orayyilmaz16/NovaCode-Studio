// Diyagram (Mermaid SVG) dışa aktarma yardımcıları: boyut okuma, dosya adı, PNG üretimi. Saf işlevler + tek DOM işlevi; ağa gitmez.
// Çıktı zaten DOMPurify'dan geçmiş SVG'dir (betik/foreignObject yok); PNG tuval kirlenmeden çizilir. Kural: docs/brain/actions/preview.md

/** SVG metninden piksel boyutu: önce viewBox, yoksa width/height; bulunamazsa 800x600. 64..8192 aralığına sıkıştırılır. */
export function svgSize(svg: string): { w: number; h: number } {
  const clamp = (n: number) => Math.min(8192, Math.max(64, Math.round(n)));
  const head = svg.slice(0, 2000);
  const vb = /viewBox\s*=\s*"\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/i.exec(head);
  if (vb && Number(vb[1]) > 0 && Number(vb[2]) > 0) return { w: clamp(Number(vb[1])), h: clamp(Number(vb[2])) };
  const w = /\swidth\s*=\s*"([\d.]+)(?:px)?"/i.exec(head), h = /\sheight\s*=\s*"([\d.]+)(?:px)?"/i.exec(head);
  if (w && h && Number(w[1]) > 0 && Number(h[1]) > 0) return { w: clamp(Number(w[1])), h: clamp(Number(h[1])) };
  return { w: 800, h: 600 };
}

/** Diyagram kodunun ilk anlamlı satırından (grafik türü) güvenli bir dosya adı gövdesi: "diagram-flowchart" gibi. */
export function diagramFileBase(code: string): string {
  const first = code.split('\n').map((l) => l.trim()).find((l) => l && !l.startsWith('%%')) ?? '';
  const kind = (/^[A-Za-z][A-Za-z-]*/.exec(first)?.[0] ?? 'diagram').toLowerCase().slice(0, 24);
  return `diagram-${kind}`;
}

/** SVG'yi (ölçek kat) PNG blob'una çizer; arka plan verilen renkle doldurulur (saydam PNG koyu/açık zeminde okunmaz olmasın). */
export function svgToPng(svg: string, scale = 2, background = '#181818'): Promise<Blob> {
  const { w, h } = svgSize(svg);
  const k = Math.min(scale, 8192 / Math.max(w, h));
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
        const ctx = c.getContext('2d');
        if (!ctx) return reject(new Error('canvas'));
        ctx.fillStyle = background; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png');
      } catch (e) { reject(e instanceof Error ? e : new Error(String(e))); }
    };
    img.onerror = () => reject(new Error('svg'));
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

/** Blob'u dosya olarak indirtir (yerel; ağ yok). */
export function downloadBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
