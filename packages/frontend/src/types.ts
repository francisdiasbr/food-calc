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

export interface NutritionResult {
  food: string;
  quantity: string;
  source?: 'edamam' | 'claude' | 'manual';
  nutrients: Nutrient[];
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
