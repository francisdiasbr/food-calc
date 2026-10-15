import { expect, test } from './support/test';

test('despensa: editar quantidade e trocar categoria', async ({ api, page }) => {
  await page.goto('/despensa');
  await page.getByText(/Outros\s*\(1\)/).click();
  const row = page.locator('[draggable=true]', { hasText: 'sal' });
  await row.getByTitle('Clique para editar').click();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.type('2kg');
  await page.keyboard.press('Enter');
  await row.getByText('Categoria', { exact: true }).click();
  await row.getByText('Especiarias', { exact: true }).click();
  expect(api.requests).toEqual([
    { body: { quantity: '2kg' }, method: 'PATCH', path: '/api/stock/st-sal' },
    { body: { category: 'Especiarias' }, method: 'PATCH', path: '/api/stock/st-sal' },
  ]);
});

test('lista de compras: marcar, limpar comprados e sugerir categoria pelo favorito', async ({ api, page }) => {
  await page.goto('/lista');
  await page.getByPlaceholder('Adicionar item...').fill('leite');
  await expect(page.getByText('Laticínios').first()).toBeVisible();
  await page.getByRole('button', { name: '+', exact: true }).click();
  // a linha mais interna que contém "banana" e um botão de remover
  const bananaRow = page.locator('div').filter({ has: page.getByText('banana', { exact: true }) }).filter({ has: page.getByTitle('Remover') }).last();
  await bananaRow.locator('input[type=checkbox]').click();
  await page.getByRole('button', { name: 'Limpar', exact: true }).click();
  await expect.poll(() => api.requests.map(r => `${r.method} ${r.path}`)).toEqual([
    'POST /api/shopping-list', 'PATCH /api/shopping-list/sh-banana', 'DELETE /api/shopping-list/checked',
  ]);
  expect(api.requests[0].body).toEqual({ category: 'Laticínios', name: 'leite', quantity: '' });
});
