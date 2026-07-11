export const UNCATEGORIZED = 'Sem categoria';

export enum RecipeCategory {
  Acompanhamentos = 'Acompanhamentos',
  Basics = 'Basics',
  CafeDaManha = 'Café da manhã',
  Doces = 'Doces',
  DocesFit = 'Doces Fit',
  LancheElaborado = 'Lanche elaborado',
  LancheRapido = 'Lanche rápido',
  PratoPrincipal = 'Prato principal',
  SalgadosFit = 'Salgados Fit',
  Sobremesa = 'Sobremesa',
  Sopas = 'Sopas',
  ThaiFood = 'Thai food',
  VietFood = 'Viet food',
  KoreanFood = 'Korean food',
}

export const RECIPE_CATEGORIES = Object.values(RecipeCategory);

export const WORLD_CATEGORIES: string[] = [
  RecipeCategory.ThaiFood,
  RecipeCategory.VietFood,
  RecipeCategory.KoreanFood,
];

// Grupos da grade de categorias. "Outras" recebe tudo que não é do mundo,
// mais "Sem categoria" quando houver receita sem categoria.
export const CATEGORY_GROUPS = [
  { title: 'Receitas do mundo', categories: WORLD_CATEGORIES },
  {
    title: 'Outras',
    categories: RECIPE_CATEGORIES.filter(cat => !WORLD_CATEGORIES.includes(cat)),
  },
];
