import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import i18nSplit from './scripts/vite-i18n-split.mjs';

// Sürüm tek kaynak: package.json. Arayüz bunu __APP_VERSION__ olarak okur.
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));

// y-monaco, npm'deki monaco-editor'ü ikinci kez paketlemesin: uygulamanın global Monaco'sunu kullansın.
const monacoShim = fileURLToPath(new URL('./src/services/monacoShim.ts', import.meta.url));

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    // Dil başına i18n parçalama: sözlüklerde yalnız tr kalır, diğer diller tembel parçalardan gelir (docs/brain/actions/i18n.md)
    i18nSplit(),
    react(),
    tailwindcss(),
    {
      // Yalnız dev sunucusunda: react-refresh ön yüklemesi (satır içi betik) ve HMR WebSocket için CSP gevşetilir; build çıktısı sıkı kalır (S-01).
      name: 'nova-dev-csp',
      transformIndexHtml(html, ctx) {
        if (!ctx.server) return html;
        return html
          .replace("script-src 'self'", "script-src 'self' 'unsafe-inline'")
          .replace("connect-src 'self'", "connect-src 'self' http://localhost:* ws://localhost:*");
      }
    }
  ],
  resolve: {
    alias: [
      { find: /^monaco-editor\/esm\/vs\/editor\/editor\.api\.js$/, replacement: monacoShim }
    ]
  },
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version)
  },
  // Prettier worker'ı ES modülü: eklentiler (babel, postcss, html, markdown, yaml) ayrı parçalara bölünür ve yalnız ilgili dilde iner (iife tek 1,3 MB parçaya gömüyordu).
  worker: { format: 'es' },
  build: {
    rollupOptions: {
      output: {
        // Tek büyük giriş parçasını böl: önbellek ömrü uzar, bütçe (docs/brain/actions/monitoring.md) rahatlar
        manualChunks(id: string) {
          // Dil paketleri (sanal modüller): sözlüğün bağlı olduğu parçayla aynı grup, dil başına ayrı dosya. Açılışta yalnız etkin dilinki iner.
          const pack = /nova-i18n-pack[\/](\w+)[\/](\w+)$/.exec(id);
          if (pack) {
            const group = /^uiTextTheme(More)?$/.test(pack[1]) ? 'theme' : /^uiTextAi(More)?$/.test(pack[1]) ? 'ai' : /^(uiText|uiTextDev|uiTextRemote|uiTextScm|uiTextComp)$/.test(pack[1]) ? 'lang' : 'later';
            return 'i18n-' + group + '-' + pack[2];
          }
          const i18n = /[\/]src[\/]i18n[\/](uiTextTheme|uiTextAi)(More)?\.ts$/.exec(id);
          if (i18n) return 'i18n-' + i18n[1].replace('uiText', '').toLowerCase();
          // Açılışta gereken sözlükler (App.tsx statik içe aktarır) tek parçada; geri kalanı (Agent Window, MCP, bağlayıcılar, özelleştirmeler, alışkanlıklar)
          // yalnız ilgili gecikmeli ekran açılınca iner. Hepsini tek parçaya koymak açılışta ~250 KB gereksiz gzip indiriyordu.
          if (/[\/]src[\/]i18n[\/](uiText|uiTextDev|uiTextRemote|uiTextScm|uiTextComp)\.ts$/.test(id)) return 'i18n';
          if (/[\/]src[\/]i18n[\/]/.test(id)) return 'i18n-later';
          if (!id.includes('node_modules')) return undefined;
          if (/node_modules\/(yjs|lib0|y-protocols|y-websocket|y-monaco)\//.test(id)) return 'collab-vendor';
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react-vendor';
          if (id.includes('node_modules/monaco-editor')) return 'monaco';
          if (id.includes('node_modules/lucide-react')) return 'icons';
          return undefined;
        }
      }
    }
  },
  base: './',
  server: {
    port: 5173,
    watch: {
      // Dev sunucusu yalnız kaynak kodu izlesin: ajan çalışma ağaçları, derleme çıktıları, belge/sürüm dosyaları ve Python ortamı
      // her değişimde (ör. otomatik commit, CI betikleri) yeniden hesaplama ve gereksiz tam yenileme yaratmasın.
      ignored: ['**/.claude/**', '**/.venv/**', '**/dist/**', '**/release/**', '**/health-out/**', '**/docs/**', '**/scripts/**', '**/*.md']
    }
  }
});
