import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'favicon.ico', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'food-calc — Calculadora de Nutrientes',
        short_name: 'food-calc',
        description: 'Registre sua alimentação e acompanhe nutrientes.',
        lang: 'pt-BR',
        start_url: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#ffffff',
        theme_color: '#c05470',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
        // Não cachear chamadas de API (dados sempre frescos vindos do backend)
        navigateFallbackDenylist: [/^\/api/],
      },
      devOptions: {
        enabled: false, // service worker só em build/preview, não no dev
      },
    }),
  ],
  server: {
    port: 5173,
    host: true, // expõe na rede local (0.0.0.0) para acesso pelo celular
    allowedHosts: true, // permite acesso pelo hostname .local (Bonjour) do Mac
    historyApiFallback: true,
  },
  preview: {
    port: 5173,
    host: true, // expõe o build de produção na rede local (para testar o PWA)
    allowedHosts: true, // permite acesso pelo hostname .local (Bonjour) do Mac
  },
});
