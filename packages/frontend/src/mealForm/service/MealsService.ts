import CompositionService from '../../service/CompositionService';
import { Meal } from '../types';
import { SuggestionItem } from '../../dailyTracker/types';

const parseSuggestion = (meal: Meal): SuggestionItem => ({
  id: `meal-${meal._id}`,
  name: meal.name,
  nutrients: meal.totalNutrients || [],
  quantity: `${meal.ingredients.length} alimento${meal.ingredients.length !== 1 ? 's' : ''}`,
  type: 'refeição',
});

class MealsService extends CompositionService<Meal> {
  prefix = 'meals';

  /** Refeições como opções do autocomplete do Planner. */
  async loadSuggestions() {
    return (await this.loadAll()).map(parseSuggestion);
  }
}

export default new MealsService();
