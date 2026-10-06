export const FOOD_CATEGORIES = [
  'Bagas & Frutas Vermelhas', 'Bebidas', 'Carnes', 'Cereais', 'Condimentos', 'Crucíferas', 'Cucurbitáceas', 'Doces', 'Farinhas', 'Fast Food',
  'Frutas Cítricas', 'Frutas Subtropicais', 'Frutas Tropicais', 'Gorduras', 'Grãos', 'Industrializado', 'Laticínios', 'Legumes', 'Leguminosas',
  'Massas', 'Oleaginosas', 'Proteínas', 'Rosáceas Drupas', 'Rosáceas Pomóideas', 'Pães', 'Suplementos', 'Tubérculos',
] as const;

export const UNCATEGORIZED = 'Não categorizado';

/** Opções do seletor de categoria: a lista base com "Não categorizado" na ordem alfabética. */
export const SELECTABLE_CATEGORIES: string[] = [
  ...FOOD_CATEGORIES.slice(0, 20), UNCATEGORIZED, ...FOOD_CATEGORIES.slice(20),
];
