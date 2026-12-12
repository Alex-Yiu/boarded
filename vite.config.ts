import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build` → installable PWA for Vercel.
// `npm run build:single` → one self-contained HTML file (for quick previews).
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    mode === 'single'
      ? viteSingleFile()
      : VitePWA({
          registerType: 'autoUpdate',
          includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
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
              { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
            ],
          },
        }),
  ],
  build: mode === 'single' ? { assetsInlineLimit: 100_000_000 } : undefined,
}));
