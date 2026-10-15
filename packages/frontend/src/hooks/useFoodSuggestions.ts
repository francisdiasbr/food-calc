import { useMemo } from 'react';
import { useLoadData } from './useLoadData';
import { SuggestionItem } from '../types';
import { useFavorites } from '../favorites/FavoritesContext';
import mealsService from '../services/MealsService';
import recipesService from '../services/RecipesService';

/** Fontes do autocomplete do Planner: favoritos (do contexto), refeições e receitas (por porção). */
export function useFoodSuggestions(): SuggestionItem[] {
  const { favorites } = useFavorites();
  // Falha silenciosa: o autocomplete segue com o que carregou
  const { data: meals } = useLoadData({ initial: [] as SuggestionItem[], loadData: () => mealsService.loadSuggestions() });
  const { data: recipes } = useLoadData({ initial: [] as SuggestionItem[], loadData: () => recipesService.loadSuggestions() });

  return useMemo(() => [
    ...favorites.map((f): SuggestionItem => (
      { id: `fav-${f._id}`, name: f.food, nutrients: f.nutrients, quantity: f.quantity, type: 'alimento' }
    )),
    ...meals,
    ...recipes,
  ], [favorites, meals, recipes]);
}
