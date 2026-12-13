import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build` → installable PWA for Vercel.
// `npm run build:single` → one self-contained HTML file (for quick previews).
// Link previews need absolute URLs. On Vercel the production domain is known at build time
// (VERCEL_PROJECT_PRODUCTION_URL); set SITE_URL yourself if you use a custom domain.
const siteUrl = (process.env.SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')).replace(/\/$/, '');

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    { name: 'site-url', transformIndexHtml: (html: string) => html.replaceAll('__SITE_URL__', siteUrl) },
    mode === 'single'
      ? viteSingleFile()
      : VitePWA({
          registerType: 'autoUpdate',
          includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'og.jpg'],
          workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2,wasm}'], maximumFileSizeToCacheInBytes: 5 * 1024 * 1024 },
          manifest: {
            name: 'Boarded',
            short_name: 'Boarded',
            description: 'Turn boarding passes into collectible ticket stubs, with a yearly Travel Wrap.',
            theme_color: '#16181d',
            background_color: '#f3f0e9',
            display: 'standalone',
            orientation: 'portrait',
            start_url: '/',
            icons: [
              { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
              { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
              { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
            ],
          },
        }),
  ],
  build: mode === 'single' ? { assetsInlineLimit: 100_000_000 } : undefined,
}));
