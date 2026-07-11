import { Nutrient } from '../types';
import { API_BASE } from './apiBase';

export interface SuggestionItem {
  id: string;
  name: string;
  quantity: string;
  type: 'alimento' | 'refeição' | 'receita';
  nutrients: Nutrient[];
}

interface Favorite {
  _id: string;
  food: string;
  quantity: string;
  nutrients: Nutrient[];
}

interface SavedMeal {
  _id: string;
  name: string;
  ingredients: unknown[];
  totalNutrients?: Nutrient[];
}

interface SavedRecipe {
  _id: string;
  name: string;
  servings: number;
  ingredients: unknown[];
  totalNutrients?: Nutrient[];
}

// Fontes do autocomplete de ingestão: favoritos, refeições e receitas (por porção)
export async function fetchFoodSuggestions(): Promise<SuggestionItem[]> {
  const items: SuggestionItem[] = [];
  try {
    const [favRes, mealRes, recipeRes] = await Promise.all([
      fetch(`${API_BASE}/api/favorites`),
      fetch(`${API_BASE}/api/meals`),
      fetch(`${API_BASE}/api/recipes`),
    ]);

    if (favRes.ok) {
      const favs: Favorite[] = await favRes.json();
      for (const f of favs) {
        items.push({ id: `fav-${f._id}`, name: f.food, quantity: f.quantity, type: 'alimento', nutrients: f.nutrients });
      }
    }

    if (mealRes.ok) {
      const meals: SavedMeal[] = await mealRes.json();
      for (const m of meals) {
        const qty = `${m.ingredients.length} alimento${m.ingredients.length !== 1 ? 's' : ''}`;
        items.push({ id: `meal-${m._id}`, name: m.name, quantity: qty, type: 'refeição', nutrients: m.totalNutrients || [] });
      }
    }

    if (recipeRes.ok) {
      const recipes: SavedRecipe[] = await recipeRes.json();
      for (const r of recipes) {
        const servings = r.servings && r.servings > 1 ? r.servings : 1;
        const qty = `${r.ingredients.length} ingrediente${r.ingredients.length !== 1 ? 's' : ''}`;
        const perServingNutrients = (r.totalNutrients || []).map(n => ({
          ...n,
          value: parseFloat((n.value / servings).toFixed(2)),
          percent: n.percent > 0 ? Math.round(n.percent / servings) : 0,
        }));
        items.push({ id: `recipe-${r._id}`, name: r.name, quantity: qty, type: 'receita', nutrients: perServingNutrients });
      }
    }
  } catch { /* ignore */ }

  return items;
}
