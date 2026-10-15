import { expect, test } from './support/test';

test('busca no Edamam e favorita o resultado', async ({ api, page }) => {
  await page.goto('/alimentos');
  await page.getByPlaceholder('Adicionar alimento').fill('maçã');
  await page.getByRole('button', { name: /Buscar no Edamam/ }).click();
  await expect(page.getByText('Informação Nutricional')).toBeVisible();
  await page.getByTitle('Adicionar aos favoritos').click();
  await expect(page.getByText('✓ Adicionado aos favoritos')).toBeVisible();
  expect(api.requests).toEqual([
    { body: { food: 'maçã' }, method: 'POST', path: '/api/calories' },
    { body: expect.objectContaining({ category: 'Não categorizado', food: 'maçã', foodKey: 'maçã', source: 'edamam' }), method: 'POST', path: '/api/favorites' },
  ]);
});

test('alimento não encontrado mostra a mensagem do backend', async ({ api: _api, page }) => {
  await page.goto('/alimentos');
  await page.getByPlaceholder('Adicionar alimento').fill('erro');
  await page.getByRole('button', { name: /Buscar no Edamam/ }).click();
  await expect(page.getByText('Alimento não encontrado.')).toBeVisible();
});

test('troca a categoria do favorito pelo detalhe', async ({ api, page }) => {
  await page.goto('/alimentos');
  await page.getByPlaceholder('Pesquisar favoritos').fill('banana');
  await page.getByText('banana', { exact: true }).click();
  await page.getByTitle('Alterar categoria').click();
  await page.getByText('Doces', { exact: true }).click();
  await expect(page.getByTitle('Alterar categoria')).toHaveText('Doces');
  expect(api.requests).toEqual([{ body: { category: 'Doces', foodKey: 'banana', quantityKey: '100g' }, method: 'PATCH', path: '/api/favorites' }]);
});

test('outra quantidade com unidade incompatível avisa e não grava', async ({ api, page }) => {
  await page.goto('/alimentos');
  await page.getByPlaceholder('Pesquisar favoritos').fill('banana');
  await page.getByText('banana', { exact: true }).click();
  await page.getByText('+ Salvar outra quantidade').click();
  await page.getByPlaceholder('Ex: 30g').fill('2 xícaras');
  await page.getByRole('button', { name: 'Salvar', exact: true }).click();
  await expect(page.getByText(/não dá para converter|incompat/i)).toBeVisible();
  expect(api.requests).toEqual([]);
});

test('cadastro manual envia o favorito com chaves e categoria padrão', async ({ api, page }) => {
  await page.goto('/alimentos');
  await page.getByText('+ Manual', { exact: true }).click();
  await page.locator('#manual-food').fill(' Granola ');
  await page.locator('#manual-qty').fill('40g');
  await page.locator('input[type=number]').first().fill('150');
  await page.getByRole('button', { name: 'Salvar', exact: true }).click();
  await expect(page.getByText('✓ Alimento salvo com sucesso!')).toBeVisible();
  expect(api.requests).toHaveLength(1);
  expect(api.requests[0]).toMatchObject({ body: { category: 'Não categorizado', food: 'Granola', foodKey: 'granola', quantity: '40g', source: 'manual' }, method: 'POST' });
});
