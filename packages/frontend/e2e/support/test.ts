import { expect, test as base } from '@playwright/test';
import { mockApi } from './mockApi';

export const NOW = new Date('2026-10-15T12:00:00');

/**
 * `test` com a API simulada (`api.requests` traz as escritas) e o relógio fixo em 15/10/2026.
 * Falha o teste se a página registrar erro no console ou exceção não tratada.
 */
export const test = base.extend<{ api: Awaited<ReturnType<typeof mockApi>> }>({
  api: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    await page.clock.setFixedTime(NOW);
    await use(await mockApi(page));
    expect(errors, 'erros no console').toEqual([]);
  },
});

export { expect };
