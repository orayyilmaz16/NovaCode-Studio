// Resmi marka işaretleri: Simple Icons (CC0, v16.40.0) SVG'leri ve resmi marka renkleri yerelde paketlenir (çalışma anında ağ isteği yok).
// SVG metni derlemede satır içine alınır, resmi renk `fill` olarak gömülür ve data URI ile <img>'e verilir (mask/yol sorunu yok).
// Logolar ilgili şirketlerin ticari markasıdır; yalnız hizmeti tanıtmak için kullanılır. Logosu olmayan hizmetlerde harf karosu gösterilir.
const RAW = import.meta.glob('../assets/brands/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

const HEX: Record<string, string> = {
  github: '#181717', vercel: '#000000', cloudflare: '#F38020', linear: '#5E6AD2', notion: '#000000',
  supabase: '#3FCF8E', sentry: '#362D59', figma: '#F24E1E', stripe: '#635BFF', huggingface: '#FFD21E', atlassian: '#0052CC', asana: '#F06A6A',
};

const uri = (svg: string, hex: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace('<svg ', `<svg fill="${hex}" `))}`;

export const BRANDS: Record<string, { src: string; hex: string }> = {};
for (const [path, svg] of Object.entries(RAW)) {
  const id = path.split('/').pop()!.replace('.svg', '');
  if (HEX[id]) BRANDS[id] = { src: uri(svg, HEX[id]), hex: HEX[id] };
}

/** GitHub depo adresinden sahibin gerçek avatarı (eklenti logosu); GitHub dışı adreste null. */
export function githubAvatar(homepage: string): string | null {
  try {
    const u = new URL(homepage);
    if (u.hostname !== 'github.com' && u.hostname !== 'www.github.com') return null;
    const owner = u.pathname.split('/').filter(Boolean)[0];
    return owner && /^[A-Za-z0-9-]{1,39}$/.test(owner) ? `https://github.com/${owner}.png?size=96` : null;
  } catch { return null; }
}
