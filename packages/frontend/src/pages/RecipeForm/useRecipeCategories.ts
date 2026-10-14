import { useState, useEffect } from 'react';
import recipeCategoriesService, { CustomCategory } from '../../services/RecipeCategoriesService';
import { RECIPE_CATEGORIES } from './constants';

/**
 * As categorias padrão vivem em RECIPE_CATEGORIES; as criadas pelo usuário vêm
 * do backend. Este hook junta as duas numa lista plana para os seletores.
 */
export function useRecipeCategories() {
  const [custom, setCustom] = useState<CustomCategory[]>([]);

  useEffect(() => {
    recipeCategoriesService.loadAll()
      .then(setCustom)
      .catch(() => { /* segue só com as padrão */ });
  }, []);

  const allCategories = [...RECIPE_CATEGORIES, ...custom.map(c => c.name)];

  return { allCategories };
}
