import CompositionService from '../../service/CompositionService';
import { Recipe } from '../types';
import { SuggestionItem } from '../../dailyTracker/types';
import { scaleNutrients } from '../../nutrition/quantity';

/** No Planner a receita entra por porção: total dividido por `servings`. */
const parseSuggestion = (recipe: Recipe): SuggestionItem => ({
  id: `recipe-${recipe._id}`,
  name: recipe.name,
  nutrients: scaleNutrients(recipe.totalNutrients || [], 1 / (recipe.servings > 1 ? recipe.servings : 1)),
  quantity: '1 porção',
  type: 'receita',
});

class RecipesService extends CompositionService<Recipe> {
  prefix = 'recipes';

  /** Receitas como opções do autocomplete do Planner. */
  async loadSuggestions() {
    return (await this.loadAll()).map(parseSuggestion);
  }

  updateCategory(id: string, category: string) {
    return this.patch<Recipe>(id, { category });
  }
}

export default new RecipesService();
