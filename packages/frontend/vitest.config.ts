import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Testes unitários ficam em src/**/__test__/ (como no siga-front); os e2e do Playwright ficam em e2e/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'happy-dom',
    include: ['src/**/*.test.{ts,tsx}'],
    restoreMocks: true,
  },
});
