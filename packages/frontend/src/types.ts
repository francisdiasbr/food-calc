export interface FavoriteEntry {
  _id: string;
  foodKey: string;
  quantityKey: string;
  food: string;
  quantity: string;
  source?: string;
  category?: string;
  image?: string;
  foodImage?: string;
  brand?: string;
  composition?: string;
  foodEN?: string;
  nutriScore?: number;
  nutriScoreGrade?: string | null;
  createdAt?: string;
  nutrients: Nutrient[];
}

export interface Nutrient {
  key: string;
  label: string;
  value: number;
  unit: string;
  dv: number;
  percent: number;
}

/** Um alimento com quantidade dentro de uma receita ou refeição. */
export interface Ingredient {
  food: string;
  quantity: string;
  calories: number;
  nutrients: Nutrient[];
}

export interface Meal {
  _id: string;
  name: string;
  ingredients: Ingredient[];
  totalCalories?: number;
  totalNutrients?: Nutrient[];
  createdAt: string;
}

/** `totalNutrients` é da receita inteira; a porção é o total dividido por `servings`. */
export interface Recipe {
  _id: string;
  name: string;
  category?: string;
  ingredients: Ingredient[];
  instructions: string;
  url?: string;
  image?: string | null;
  servings: number;
  totalCalories?: number;
  totalNutrients?: Nutrient[];
  createdAt: string;
}

export interface NutritionResult {
  food: string;
  quantity: string;
  source?: 'edamam' | 'claude' | 'manual';
  nutrients: Nutrient[];
  // Calculados no backend (routes/calories.ts) — o front apenas exibe.
  // grade null/ausente = item in natura, pontuado por IND em vez de Nutri-Score.
  nutriScore?: number;
  nutriScoreGrade?: string | null;
  image?: string;
  favorited?: boolean;
  foodKey?: string;
  quantityKey?: string;
}

/** Total de nutrientes de um dia, como devolvido por /api/daily-meals/summary. */
export interface DaySummary {
  date: string;
  nutrients: Record<string, number>;
}

export type Period = 'manha' | 'almoco' | 'tarde' | 'noite';

export interface DailyMealEntry {
  _id: string;
  date: string;
  period: Period;
  food: string;
  quantity: string;
  source?: string;
  nutrients: Nutrient[];
}

export interface StockItem {
  _id: string;
  name: string;
  quantity: string;
  category?: string;
  notes?: string;
  purchaseDate?: string;
  expiryDate?: string;
}

export interface ShoppingItem {
  _id: string;
  name: string;
  quantity: string;
  category: string;
  checked: boolean;
  createdAt: string;
}

/** Item do autocomplete do Planner: favorito, refeição ou receita (por porção). */
export interface SuggestionItem {
  id: string;
  name: string;
  quantity: string;
  type: 'alimento' | 'refeição' | 'receita';
  nutrients: Nutrient[];
}
