import { useEffect, useMemo, useState } from 'react';
import { Meal, Recipe, SuggestionItem } from '../types';
import { useFavorites } from '../favorites/FavoritesContext';
import { scaleNutrients } from '../utils/quantity';
import { api } from '../utils/api';

/** Fontes do autocomplete do Planner: favoritos (do contexto), refeições e receitas (por porção). */
export function useFoodSuggestions(): SuggestionItem[] {
  const { favorites } = useFavorites();
  const [meals, setMeals] = useState<Meal[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);

  useEffect(() => {
    api.get<Meal[]>('/api/meals').then(setMeals).catch(() => { /* segue sem refeições */ });
    api.get<Recipe[]>('/api/recipes').then(setRecipes).catch(() => { /* segue sem receitas */ });
  }, []);

  return useMemo(() => [
    ...favorites.map((f): SuggestionItem => (
      { id: `fav-${f._id}`, name: f.food, nutrients: f.nutrients, quantity: f.quantity, type: 'alimento' }
    )),
    ...meals.map((m): SuggestionItem => ({
      id: `meal-${m._id}`,
      name: m.name,
      nutrients: m.totalNutrients || [],
      quantity: `${m.ingredients.length} alimento${m.ingredients.length !== 1 ? 's' : ''}`,
      type: 'refeição',
    })),
    ...recipes.map((r): SuggestionItem => ({
      id: `recipe-${r._id}`,
      name: r.name,
      nutrients: scaleNutrients(r.totalNutrients || [], 1 / (r.servings > 1 ? r.servings : 1)),
      quantity: '1 porção',
      type: 'receita',
    })),
  ], [favorites, meals, recipes]);
}
