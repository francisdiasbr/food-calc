import { FavoriteEntry, Meal, Nutrient, Recipe } from '../types';
import { scaleNutrients } from './quantity';
import { api } from './api';

export interface SuggestionItem {
  id: string;
  name: string;
  quantity: string;
  type: 'alimento' | 'refeição' | 'receita';
  nutrients: Nutrient[];
}

// Fontes do autocomplete de ingestão: favoritos, refeições e receitas (por porção)
export async function fetchFoodSuggestions(): Promise<SuggestionItem[]> {
  const items: SuggestionItem[] = [];
  try {
    const [favs, meals, recipes] = await Promise.all([
      api.get<FavoriteEntry[]>('/api/favorites'),
      api.get<Meal[]>('/api/meals'),
      api.get<Recipe[]>('/api/recipes'),
    ]);

    for (const f of favs) {
      items.push({ id: `fav-${f._id}`, name: f.food, quantity: f.quantity, type: 'alimento', nutrients: f.nutrients });
    }

    for (const m of meals) {
      const qty = `${m.ingredients.length} alimento${m.ingredients.length !== 1 ? 's' : ''}`;
      items.push({ id: `meal-${m._id}`, name: m.name, quantity: qty, type: 'refeição', nutrients: m.totalNutrients || [] });
    }

    for (const r of recipes) {
      const servings = r.servings && r.servings > 1 ? r.servings : 1;
      const perServingNutrients = scaleNutrients(r.totalNutrients || [], 1 / servings);
      items.push({ id: `recipe-${r._id}`, name: r.name, quantity: '1 porção', type: 'receita', nutrients: perServingNutrients });
    }
  } catch { /* ignore */ }

  return items;
}
