import github from '../assets/brands/github.svg';
import vercel from '../assets/brands/vercel.svg';
import cloudflare from '../assets/brands/cloudflare.svg';
import linear from '../assets/brands/linear.svg';
import notion from '../assets/brands/notion.svg';
import supabase from '../assets/brands/supabase.svg';
import sentry from '../assets/brands/sentry.svg';
import figma from '../assets/brands/figma.svg';
import stripe from '../assets/brands/stripe.svg';
import huggingface from '../assets/brands/huggingface.svg';

// Resmi marka işaretleri: Simple Icons (CC0, v16.40.0) dosyaları ve resmi marka renkleri yerelde paketlenir (çalışma anında ağ isteği yok).
// Logolar ilgili şirketlerin ticari markasıdır; yalnız hizmeti tanıtmak için kullanılır. Logosu olmayan hizmetlerde harf karosu gösterilir.
export const BRANDS: Record<string, { src: string; hex: string }> = {
  github: { src: github, hex: '#181717' },
  vercel: { src: vercel, hex: '#000000' },
  cloudflare: { src: cloudflare, hex: '#F38020' },
  linear: { src: linear, hex: '#5E6AD2' },
  notion: { src: notion, hex: '#000000' },
  supabase: { src: supabase, hex: '#3FCF8E' },
  sentry: { src: sentry, hex: '#362D59' },
  figma: { src: figma, hex: '#F24E1E' },
  stripe: { src: stripe, hex: '#635BFF' },
  huggingface: { src: huggingface, hex: '#FFD21E' },
};
