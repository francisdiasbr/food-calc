import { FOOD_CATEGORIES } from '../../constants/categories';

/** Categoria padrão de um item sem categoria escolhida */
export const OTHER_CATEGORY = 'Outros';

/** Categorias de alimento + "Outros", em ordem alfabética */
export const CATEGORIES: string[] = [...FOOD_CATEGORIES, OTHER_CATEGORY]
  .sort((a, b) => a.localeCompare(b, 'pt-BR'));
