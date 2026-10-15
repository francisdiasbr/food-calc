import { FoodNutrition, Nutrient } from '../types';

/** Total de nutrientes de um dia, como devolvido por /api/daily-meals/summary. */
export interface DaySummary {
  date: string;
  nutrients: Record<string, number>;
}

/** Períodos do dia na ordem de exibição (espelho de `MEAL_PERIODS` no backend). */
export const PERIODS = ['manha', 'almoco', 'tarde', 'noite'] as const;

export type Period = typeof PERIODS[number];

export interface DailyMealEntry extends FoodNutrition {
  _id: string;
  date: string;
  period: Period;
  source?: string;
}

/** Item do autocomplete do Planner: favorito, refeição ou receita (por porção). */
export interface SuggestionItem {
  id: string;
  name: string;
  nutrients: Nutrient[];
  quantity: string;
  type: 'alimento' | 'receita' | 'refeição';
}
