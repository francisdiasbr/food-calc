import { Ingredient, Nutrient } from '../../types';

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
