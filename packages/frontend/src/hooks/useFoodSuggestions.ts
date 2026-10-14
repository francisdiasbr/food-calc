import { useEffect, useMemo, useState } from 'react';
import { SuggestionItem } from '../types';
import { useFavorites } from '../favorites/FavoritesContext';
import mealsService from '../services/MealsService';
import recipesService from '../services/RecipesService';

/** Fontes do autocomplete do Planner: favoritos (do contexto), refeições e receitas (por porção). */
export function useFoodSuggestions(): SuggestionItem[] {
  const { favorites } = useFavorites();
  const [meals, setMeals] = useState<SuggestionItem[]>([]);
  const [recipes, setRecipes] = useState<SuggestionItem[]>([]);

  useEffect(() => {
    mealsService.loadSuggestions().then(setMeals).catch(() => { /* segue sem refeições */ });
    recipesService.loadSuggestions().then(setRecipes).catch(() => { /* segue sem receitas */ });
  }, []);

  return useMemo(() => [
    ...favorites.map((f): SuggestionItem => (
      { id: `fav-${f._id}`, name: f.food, nutrients: f.nutrients, quantity: f.quantity, type: 'alimento' }
    )),
    ...meals,
    ...recipes,
  ], [favorites, meals, recipes]);
}
