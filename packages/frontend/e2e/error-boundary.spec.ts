import { expect, test as base } from '@playwright/test';
import { mockApi } from './support/mockApi';

// Sem o fixture `api` padrão: aqui o erro no console é o esperado
base('erro de renderização mostra a mensagem, mantém o menu e some ao trocar de aba', async ({ page }) => {
  await mockApi(page, { '/api/recipes': [{ _id: 'x', name: 'Quebrada' }] });
  await page.goto('/receitas');
  await expect(page.getByRole('alert')).toContainText('Algo deu errado nesta tela.');
  await page.getByText('Alimentos', { exact: true }).first().click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByPlaceholder('Pesquisar favoritos')).toBeVisible();
});
