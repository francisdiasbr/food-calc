import { expect, Page, test as base } from '@playwright/test';
import { mockApi } from './support/mockApi';
import { NOW } from './support/test';

// Falhas do servidor (não de rede) aparecem como aviso de erro; as mudanças otimistas voltam ao valor anterior
const start = async (page: Page, path: string, failWrites: RegExp) => {
  await page.clock.setFixedTime(NOW);
  const api = await mockApi(page, {}, { failWrites });
  await page.goto(path);
  return api;
};

base('planner: lançamento recusado pelo servidor avisa e não entra na grade', async ({ page }) => {
  await start(page, '/diario', /^POST \/api\/daily-meals$/);
  await page.getByTitle('Adicionar alimento').nth(7 + 6).click();
  await page.keyboard.type('batata');
  await page.getByText('25g', { exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('Não foi possível lançar o alimento.');
  await expect(page.locator('[draggable=true]', { hasText: 'batata palha' })).toHaveCount(0);
});

base('compras: forma de pagamento recusada volta à anterior e avisa', async ({ page }) => {
  await start(page, '/compras', /^PATCH \/api\/receipts\//);
  const pix = page.getByRole('radio').nth(1);
  await pix.click();
  await expect(page.getByRole('alert')).toHaveText('Não foi possível salvar a forma de pagamento.');
  await expect(pix).not.toBeChecked();
});

base('receitas: categoria recusada volta à anterior e avisa', async ({ page }) => {
  await start(page, '/receitas', /^PATCH \/api\/recipes\//);
  await page.getByText('Acompanhamentos', { exact: true }).click();
  await page.getByText('Basics', { exact: true }).last().click();
  await expect(page.getByRole('alert')).toHaveText('Não foi possível trocar a categoria da receita.');
  await expect(page.getByText('Acompanhamentos', { exact: true })).toBeVisible();
});
