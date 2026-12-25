// Düşünme izi (G46): akıl yürüten yerel modeller (deepseek-r1, qwen3 vb.) yanıtın başına <think>…</think> bloğu yazar. Sohbette ayrı, katlı ve soluk
// gösterilir; kopyalama, dışa aktarma ve sonraki isteklerin geçmişinde varsayılan olarak ATILIR (bağlam ve gürültü tasarrufu). Saf mantık, ağ yok. Test: think-trace.test.cjs
export type ThinkSeg = { think: boolean; text: string; open: boolean };

/** Metni düşünme/normal parçalara ayırır. Kapanmamış <think> (akış sürüyor) `open: true` ile tek parça olur. Etiketler çıktıya girmez. */
export function splitThink(text: string): ThinkSeg[] {
  const out: ThinkSeg[] = [];
  const re = /<think>([\s\S]*?)(?:<\/think>|$)/gi;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ think: false, text: text.slice(last, m.index), open: false });
    out.push({ think: true, text: m[1].replace(/^\n+|\n+$/g, ''), open: !/<\/think>$/i.test(m[0]) });
    last = m.index + m[0].length;
    if (m[0].length === 0) re.lastIndex++;
  }
  if (last < text.length) out.push({ think: false, text: text.slice(last), open: false });
  return out.length ? out : [{ think: false, text, open: false }];
}

export const hasThink = (text: string): boolean => /<think>/i.test(text);

/** Düşünme bloklarını atar (kopyalama, dışa aktarma, model geçmişi). Başındaki boşluklar toparlanır. */
export function stripThink(text: string): string {
  if (!hasThink(text)) return text;
  return splitThink(text).filter((s) => !s.think).map((s) => s.text).join('').replace(/^\s+/, '');
}
