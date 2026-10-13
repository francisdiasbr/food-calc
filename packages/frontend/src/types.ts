export interface Nutrient {
  dv: number;
  key: string;
  label: string;
  percent: number;
  unit: string;
  value: number;
}

/** Alimento + quantidade + nutrientes: a base de favoritos, ingredientes, buscas e entradas do diário. */
export interface FoodNutrition {
  food: string;
  nutrients: Nutrient[];
  quantity: string;
}

/**
 * Calculados no backend (routes/calories.ts) — o front apenas exibe.
 * grade null/ausente = item in natura, pontuado por IND em vez de Nutri-Score.
 */
export interface NutriScoreFields {
  nutriScore?: number;
  nutriScoreGrade?: string | null;
}

export interface FavoriteEntry extends FoodNutrition, NutriScoreFields {
  _id: string;
  brand?: string;
  category?: string;
  composition?: string;
  createdAt?: string;
  foodEN?: string;
  foodImage?: string;
  foodKey: string;
  image?: string;
  quantityKey: string;
  source?: string;
}

export interface NutritionResult extends FoodNutrition, NutriScoreFields {
  favorited?: boolean;
  foodKey?: string;
  image?: string;
  quantityKey?: string;
  source?: 'claude' | 'edamam' | 'manual';
}

/** Um alimento com quantidade dentro de uma receita ou refeição. */
export interface Ingredient extends FoodNutrition {
  calories: number;
}

/** Campos comuns a Meal e Recipe (espelho de `Composition` no backend). */
export interface Composition {
  _id: string;
  createdAt: string;
  ingredients: Ingredient[];
  name: string;
  totalCalories?: number;
  totalNutrients?: Nutrient[];
}

export type Meal = Composition;

/** `totalNutrients` é da receita inteira; a porção é o total dividido por `servings`. */
export interface Recipe extends Composition {
  category?: string;
  image?: string | null;
  instructions: string;
  servings: number;
  url?: string;
}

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

export interface StockItem {
  _id: string;
  category?: string;
  expiryDate?: string;
  name: string;
  notes?: string;
  purchaseDate?: string;
  quantity: string;
}

export interface ShoppingItem {
  _id: string;
  category: string;
  checked: boolean;
  createdAt: string;
  name: string;
  quantity: string;
}

/** Item do autocomplete do Planner: favorito, refeição ou receita (por porção). */
export interface SuggestionItem {
  id: string;
  name: string;
  nutrients: Nutrient[];
  quantity: string;
  type: 'alimento' | 'receita' | 'refeição';
}
