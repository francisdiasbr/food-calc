import { useState, useEffect } from 'react';
import { api } from '../../utils/api';
import { RECIPE_CATEGORIES } from './constants';

export type CategoryGroup = 'mundo' | 'outras';

export interface CustomCategory {
  _id: string;
  name: string;
  group: CategoryGroup;
}

/**
 * As categorias padrão vivem no enum RecipeCategory; as criadas pelo usuário vêm
 * do backend. Este hook junta as duas numa lista plana para os seletores.
 */
export function useRecipeCategories() {
  const [custom, setCustom] = useState<CustomCategory[]>([]);

  useEffect(() => {
    api.get<CustomCategory[]>('/api/recipe-categories')
      .then(setCustom)
      .catch(() => { /* segue só com as padrão */ });
  }, []);

  const allCategories = [...RECIPE_CATEGORIES, ...custom.map(c => c.name)];

  return { allCategories };
}
