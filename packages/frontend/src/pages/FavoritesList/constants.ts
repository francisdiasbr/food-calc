import { SELECTABLE_CATEGORIES, UNCATEGORIZED } from '../../constants/categories';

export const CATEGORIES = SELECTABLE_CATEGORIES;

export const CATEGORY_GROUPS = [
  { label: 'Frutas', categories: ['Frutas Tropicais', 'Frutas Subtropicais', 'Frutas Cítricas', 'Rosáceas Pomóideas', 'Rosáceas Drupas', 'Bagas & Frutas Vermelhas', 'Cucurbitáceas'] },
  { label: 'Vegetais', categories: ['Legumes', 'Crucíferas', 'Tubérculos', 'Leguminosas'] },
  { label: 'Proteínas', categories: ['Carnes', 'Proteínas'] },
  { label: 'Processados', categories: ['Industrializado', 'Fast Food', 'Pães', 'Gorduras', 'Massas'] },
  { label: 'Grãos & Cereais', categories: ['Cereais', 'Grãos', 'Farinhas'] },
  { label: 'Laticínios & Oleaginosas', categories: ['Laticínios', 'Oleaginosas'] },
  { label: 'Outros', categories: ['Bebidas', 'Condimentos', 'Doces', 'Suplementos', 'Refeições', UNCATEGORIZED] },
];

export const GRADE_ORDER = ['A', 'B', 'C', 'D', 'E'];
