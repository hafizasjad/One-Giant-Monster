import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/** CrazyGames build: no service worker or manifest (it runs in their iframe), plus their SDK. */
const crazyGames: Plugin = {
  name: 'crazygames',
  resolveId: (id) => (id === 'virtual:pwa-register' ? '\0pwa-stub' : null),
  load: (id) => (id === '\0pwa-stub' ? 'export function registerSW() {}' : null),
  transformIndexHtml: (html) => html.replace(
    '<script type="module"',
    '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>\n  <script type="module"',
  ),
};

export default defineConfig(({ mode }) => ({
  // CrazyGames serves the game from a sub-folder, so asset paths must be relative.
  base: mode === 'crazygames' ? './' : '/',
  plugins: mode === 'crazygames' ? [crazyGames] : [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'icon.svg'],
      manifest: {
        id: '/',
        name: 'One Giant Monster',
        short_name: 'GiantMonster',
        description: 'One wobbly monster with two brains: the legs and the arms. Play solo or online with a friend.',
        theme_color: '#7c5cff',
        background_color: '#8fdcff',
        display: 'standalone',
        orientation: 'any',
        start_url: '/',
        scope: '/',
        categories: ['games', 'entertainment'],
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,wasm,woff,woff2}'],
        navigateFallbackDenylist: [/^\/ws/, /^\/\.well-known\//],
      },
      devOptions: {
        enabled: true,
        type: 'module',
      },
    }),
  ],
  server: {
    host: '0.0.0.0',
    port: Number(process.env.PORT ?? 3000),
    strictPort: true,
    allowedHosts: true,
    hmr: false,
  },
  build: { target: 'es2022', chunkSizeWarningLimit: 4000 },
  test: { include: ['tests/**/*.test.ts'] },
}) as any);
