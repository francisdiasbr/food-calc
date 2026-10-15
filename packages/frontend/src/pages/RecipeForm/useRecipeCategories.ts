import { useLoadData } from '../../hooks/useLoadData';
import recipeCategoriesService, { CustomCategory } from '../../services/RecipeCategoriesService';
import { RECIPE_CATEGORIES } from './constants';

/**
 * As categorias padrão vivem em RECIPE_CATEGORIES; as criadas pelo usuário vêm
 * do backend. Este hook junta as duas numa lista plana para os seletores.
 */
export function useRecipeCategories() {
  // Sem resposta, segue só com as padrão
  const { data: custom } = useLoadData({ initial: [] as CustomCategory[], loadData: () => recipeCategoriesService.loadAll() });

  const allCategories = [...RECIPE_CATEGORIES, ...custom.map(c => c.name)];

  return { allCategories };
}
