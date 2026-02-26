export interface Nutrient {
  key: string;
  label: string;
  value: number;
  unit: string;
  dv: number;
  percent: number;
}

export interface NutritionResult {
  food: string;
  quantity: string;
  source?: 'edamam' | 'openai' | 'manual';
  nutrients: Nutrient[];
  image?: string;
  favorited?: boolean;
  foodKey?: string;
  quantityKey?: string;
}

export function getNutrient(result: NutritionResult, key: string): Nutrient | undefined {
  return result.nutrients?.find(n => n.key === key);
}
