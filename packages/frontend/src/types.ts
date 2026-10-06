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

export function getNutrient(result: NutritionResult, key: string): Nutrient | undefined {
  return result.nutrients?.find(n => n.key === key);
}

export function withCurrentDv(nutrients: Nutrient[], dvMap: Record<string, number>): Nutrient[] {
  return nutrients.map(n => {
    const dv = dvMap[n.key] ?? 0;
    const percent = dv > 0 && n.value > 0 ? Math.round((n.value / dv) * 100) : 0;
    return { ...n, dv, percent };
  });
}
