import { expect, test } from './support/test';

test('abre a nota, compara preços e favorita um produto', async ({ api, page }) => {
  await page.goto('/compras');
  await page.getByText('MERCADO TESTE').click();
  await page.getByRole('button', { name: 'Comparar com Atacadão' }).click();
  await expect(page.getByText('LEITE 1L')).toBeVisible();
  await page.getByTitle('Salvar como favorito').first().click();
  await expect(page.getByTitle('Já favoritado')).toHaveCount(1);
  await page.getByTitle('Já favoritado').click(); // de novo: não grava outra vez
  expect(api.requests.map(r => `${r.method} ${r.path}`)).toEqual(['POST /api/receipts/compare', 'POST /api/favorites']);
  expect(api.requests[1].body).toEqual({ food: 'LEITE INTEGRAL', nutrients: [], quantity: '1 UN', source: 'manual' });
});

test('compra manual e crédito', async ({ api, page }) => {
  await page.goto('/compras');
  await page.getByRole('button', { name: '+ Adicionar manualmente' }).click();
  await page.getByPlaceholder('Nome do produto').fill('pão');
  await page.getByPlaceholder('0,00').fill('7,5');
  await page.getByRole('button', { name: 'Salvar compra' }).click();
  await page.getByRole('button', { name: '+ Registrar crédito' }).click();
  await page.getByRole('button', { name: 'Registrar crédito', exact: true }).click();
  await expect.poll(() => api.requests.length).toBe(2);
  expect(api.requests[0].body).toMatchObject({ issuedAt: new Date('2026-10-15T12:00:00').toISOString(), products: [{ name: 'PÃO', total: 7.5 }], total: 7.5 });
  expect(api.requests[1].body).toMatchObject({ amount: 682, description: 'Vale Alimentação' });
});
