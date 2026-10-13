import { SELECTABLE_CATEGORIES, UNCATEGORIZED } from '../../constants/categories';

export const CATEGORIES = SELECTABLE_CATEGORIES;

export const CATEGORY_GROUPS = [
  { categories: ['Frutas Tropicais', 'Frutas Subtropicais', 'Frutas Cítricas', 'Rosáceas Pomóideas', 'Rosáceas Drupas', 'Bagas & Frutas Vermelhas', 'Cucurbitáceas'], label: 'Frutas' },
  { categories: ['Legumes', 'Crucíferas', 'Tubérculos', 'Leguminosas'], label: 'Vegetais' },
  { categories: ['Carnes', 'Proteínas'], label: 'Proteínas' },
  { categories: ['Industrializado', 'Fast Food', 'Pães', 'Gorduras', 'Massas'], label: 'Processados' },
  { categories: ['Cereais', 'Grãos', 'Farinhas'], label: 'Grãos & Cereais' },
  { categories: ['Laticínios', 'Oleaginosas'], label: 'Laticínios & Oleaginosas' },
  { categories: ['Bebidas', 'Condimentos', 'Doces', 'Suplementos', 'Refeições', UNCATEGORIZED], label: 'Outros' },
];

export const GRADE_ORDER = ['A', 'B', 'C', 'D', 'E'];

/** Rótulo da origem do dado nutricional; sem origem (ou desconhecida) conta como Edamam. */
export function sourceLabel(source?: string): string {
  if (source === 'manual') return 'Manual';
  if (source === 'claude' || source === 'openai') return 'Claude';
  return 'Edamam';
}
