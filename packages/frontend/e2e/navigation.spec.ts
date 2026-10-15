import { expect, test } from './support/test';

const ROUTES: [string, string | RegExp][] = [
  ['/home', 'Resumo nutricional'],
  ['/alimentos', 'Pesquisar favoritos'],
  ['/refeicoes', '+ Nova Refeição'],
  ['/receitas', 'Arroz cozido'],
  ['/diario', '09/10 – 15/10'],
  ['/historico', 'Histórico'],
  ['/compras', 'MERCADO TESTE'],
  ['/lista', 'banana'],
  ['/despensa', 'Buscar na despensa...'],
  ['/perfil', 'Salvar perfil'],
  ['/artigos', 'Nutri-Score'],
];

for (const [path, marker] of ROUTES) {
  test(`abre ${path} sem erro`, async ({ api: _api, page }) => {
    await page.goto(path);
    const byText = page.getByText(marker).first();
    const byPlaceholder = typeof marker === 'string' ? page.getByPlaceholder(marker) : byText;
    await expect(byText.or(byPlaceholder).first()).toBeVisible();
    await expect(page.getByRole('alert')).toHaveCount(0);
  });
}
