import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true, // expõe na rede local (0.0.0.0) para acesso pelo celular
    historyApiFallback: true,
  },
  preview: {
    port: 5173,
  },
});
