import { expect, test } from './support/test';

test('receita: troca a categoria pelo menu e salva a edição', async ({ api, page }) => {
  await page.goto('/receitas');
  await page.getByText('Acompanhamentos', { exact: true }).click();
  await page.getByText('Basics', { exact: true }).last().click();
  await page.getByTitle('Editar receita').click();
  await page.locator('#recipe-servings').fill('6');
  await page.getByRole('button', { name: 'Salvar Alterações' }).click();
  await expect(page.getByText('Receita salva com sucesso!')).toBeVisible();
  expect(api.requests[0]).toEqual({ body: { category: 'Basics' }, method: 'PATCH', path: '/api/recipes/rec-arroz' });
  expect(api.requests[1]).toMatchObject({ body: { category: 'Basics', name: 'Arroz cozido', servings: 6, totalCalories: 720 }, method: 'PATCH', path: '/api/recipes/rec-arroz' });
});

test('perfil: soma de macros diferente de 100% bloqueia; corrigida, salva', async ({ api, page }) => {
  await page.goto('/perfil');
  const protein = page.locator('label', { has: page.getByText('Proteína (%)', { exact: true }) }).locator('input');
  await protein.fill('40');
  await page.getByRole('button', { name: 'Salvar perfil' }).click();
  await expect(page.getByText('A divisão de macros precisa somar 100%.')).toBeVisible();
  expect(api.requests).toEqual([]);
  await protein.fill('25');
  await page.getByRole('button', { name: 'Salvar perfil' }).click();
  await expect(page.getByText(/Perfil salvo/)).toBeVisible();
  expect(api.requests).toEqual([{ body: expect.objectContaining({ macroSplit: { carbs: 45, fat: 30, protein: 25 }, sex: 'F' }), method: 'PUT', path: '/api/profile' }]);
});
