'use strict';
// MCP belirteç rehberinin "Sayfayı aç" düğmesi yalnız bu sabit listedeki ADRESLERİ tarayıcıda açar (birebir eşleşme).
// Liste src/services/tokenGuides.ts ile aynıdır; scripts/tests/token-guides.test.cjs ikisinin uyumunu denetler.
const TOKEN_PAGES = Object.freeze([
  'https://github.com/settings/personal-access-tokens/new',
  'https://supabase.com/dashboard/account/tokens',
  'https://www.notion.so/profile/integrations',
  'https://linear.app/settings/account/security',
  'https://sentry.io/settings/account/api/auth-tokens/',
  'https://vercel.com/account/settings/tokens',
  'https://www.figma.com/settings',
  'https://dash.cloudflare.com/profile/api-tokens',
  'https://app.asana.com/0/my-apps',
]);

const isTokenPage = (url) => typeof url === 'string' && TOKEN_PAGES.includes(url);

module.exports = { TOKEN_PAGES, isTokenPage };
