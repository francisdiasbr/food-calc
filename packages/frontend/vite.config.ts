import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    // Instalável no celular ("Adicionar à Tela de Início"). O service worker só existe
    // no build: o dev (5173) nunca registra um, e o preview fica na 4173, em outra origem.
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
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Só os assets do próprio build entram no cache; os dados vêm sempre do backend
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
        navigateFallbackDenylist: [/^\/api/],
        cleanupOutdatedCaches: true,
      },
      devOptions: { enabled: false },
    }),
  ],
  server: {
    port: 5173,
    host: true, // expõe na rede local (0.0.0.0) para acesso pelo celular
    allowedHosts: true, // permite acesso pelo hostname .local (Bonjour) do Mac
    historyApiFallback: true,
  },
  preview: {
    port: 4173, // porta padrão do Vite para preview, distinta da do dev
    host: true, // expõe o build de produção na rede local
    allowedHosts: true, // permite acesso pelo hostname .local (Bonjour) do Mac
  },
});
