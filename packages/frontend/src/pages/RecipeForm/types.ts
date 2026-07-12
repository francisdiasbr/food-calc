import { Nutrient } from '../../types';

export interface Ingredient {
  food: string;
  quantity: string;
  calories: number;
  nutrients: Nutrient[];
}

export interface Favorite {
  _id: string;
  food: string;
  quantity: string;
  nutrients: Nutrient[];
}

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
