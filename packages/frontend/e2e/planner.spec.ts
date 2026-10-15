import { expect, test } from './support/test';

const entry = (page: import('@playwright/test').Page, name: string) => page.locator('[draggable=true]', { hasText: name });
// Botão "+" de cada célula da grade: período * 7 + dia (09/10 = 0 ... 15/10 = 6)
const cell = (page: import('@playwright/test').Page, index: number) => page.getByTitle('Adicionar alimento').nth(index);

test('lança um favorito numa célula da grade', async ({ api, page }) => {
  await page.goto('/diario');
  await cell(page, 7 + 6).click();
  await page.keyboard.type('batata');
  await page.getByText('25g', { exact: true }).click();
  await expect(entry(page, 'batata palha')).toBeVisible();
  expect(api.requests).toEqual([{
    body: expect.objectContaining({ date: '2026-10-15', food: 'batata palha', period: 'almoco', quantity: '25g', source: 'alimento' }),
    method: 'POST', path: '/api/daily-meals',
  }]);
});

test('arrastar copia; Shift+arrastar move', async ({ api, page }) => {
  await page.goto('/diario');
  await entry(page, 'Leite Integral').dragTo(cell(page, 6));
  await expect(entry(page, 'Leite Integral')).toHaveCount(2);

  const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
  await entry(page, 'banana').dispatchEvent('dragstart', { dataTransfer });
  await cell(page, 14 + 6).dispatchEvent('dragover', { dataTransfer, shiftKey: true });
  await cell(page, 14 + 6).dispatchEvent('drop', { dataTransfer, shiftKey: true });

  await expect.poll(() => api.requests.map(r => `${r.method} ${r.path}`)).toEqual(['POST /api/daily-meals/bulk', 'PATCH /api/daily-meals/bulk']);
  expect(api.requests[0].body).toEqual({ entries: [expect.objectContaining({ date: '2026-10-15', food: 'Leite Integral', period: 'manha' })] });
  expect(api.requests[1].body).toEqual({ date: '2026-10-15', ids: ['dm-2'], period: 'tarde' });
});

test('visão do dia: editar quantidade reescala os nutrientes', async ({ api, page }) => {
  await page.goto('/diario');
  await page.getByText('Dia', { exact: true }).click();
  await page.getByTitle('Clique para editar quantidade').click();
  await page.getByText('200g', { exact: true }).click();
  await expect.poll(() => api.requests.length).toBe(1);
  const { body, method, path } = api.requests[0] as { body: { nutrients: { key: string; value: number }[]; quantity: string }; method: string; path: string };
  expect([method, path, body.quantity]).toEqual(['PATCH', '/api/daily-meals/dm-2', '200g']);
  expect(body.nutrients.find(n => n.key === 'calories')!.value).toBe(178);
});

test('sem rede, o lançamento entra na fila e aparece como pendente', async ({ api, page }) => {
  await page.goto('/diario');
  await cell(page, 6).click();
  await page.keyboard.type('batata');
  const option = page.getByText('25g', { exact: true });
  await expect(option).toBeVisible();
  api.setOffline(true); // a rede cai depois que os favoritos carregaram
  await option.click();
  await expect(page.getByText('⏳ batata palha')).toBeVisible();
  await expect(page.getByText('Sem conexão')).toBeVisible();
});
