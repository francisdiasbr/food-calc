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
      { id: `fav-${f._id}`, name: f.food, quantity: f.quantity, type: 'alimento', nutrients: f.nutrients }
    )),
    ...meals.map((m): SuggestionItem => ({
      id: `meal-${m._id}`,
      name: m.name,
      quantity: `${m.ingredients.length} alimento${m.ingredients.length !== 1 ? 's' : ''}`,
      type: 'refeição',
      nutrients: m.totalNutrients || [],
    })),
    ...recipes.map((r): SuggestionItem => ({
      id: `recipe-${r._id}`,
      name: r.name,
      quantity: '1 porção',
      type: 'receita',
      nutrients: scaleNutrients(r.totalNutrients || [], 1 / (r.servings > 1 ? r.servings : 1)),
    })),
  ], [favorites, meals, recipes]);
}
