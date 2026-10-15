// Núcleo compartilhado por todas as features; os tipos de cada domínio ficam em <feature>/types.ts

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
