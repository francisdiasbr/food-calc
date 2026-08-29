import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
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
