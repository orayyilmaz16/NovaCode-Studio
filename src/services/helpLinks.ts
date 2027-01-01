// Yardım menüsü belge kısayolları (BS5): wiki yalnız Türkçe ve İngilizce yazılır; dil eşlemesi tr/az → Türkçe, diğerleri → İngilizce.
// Yalnız yol üretir (ağ/veri yok); açma işini `openDocs` (izinli GitHub adresi) yapar. Kural: docs/brain/actions/wiki.md
const TR_LANGS = new Set(['tr', 'az']);
export const wikiLang = (lang: string): 'tr' | 'en' => (TR_LANGS.has(lang) ? 'tr' : 'en');

export type WikiTopic = 'home' | 'faq' | 'shortcuts' | 'privacy';
const PAGES: Record<WikiTopic, { tr: string; en: string }> = {
  home: { tr: '', en: '/Home-EN' },
  faq: { tr: '/SSS', en: '/FAQ' },
  shortcuts: { tr: '/Kisayollar', en: '/Shortcuts' },
  privacy: { tr: '/Gizlilik-ve-Guvenlik', en: '/Privacy-and-Security' },
};

/** `openDocs` için yol: `/wiki` + sayfa. */
export const wikiPath = (topic: WikiTopic, lang: string): string => `/wiki${PAGES[topic][wikiLang(lang)]}`;
