import { Schema, SchemaDefinition } from 'mongoose';

export interface Timestamps {
  createdAt: Date;
  updatedAt: Date;
}

export interface Nutrient {
  dv: number;
  key: string;
  label: string;
  percent: number;
  unit: string;
  value: number;
}

export interface Ingredient {
  calories?: number;
  food: string;
  nutrients?: Nutrient[];
  quantity: string;
}

/** Campos comuns a FavoriteFood e NutritionCache (identidade foodKey + quantityKey). */
export interface FoodRecord {
  brand?: string;
  food: string;
  foodEN?: string;
  foodKey: string;
  nutrients: Nutrient[];
  quantity: string;
  quantityKey: string;
  source?: string;
}

/** Subconjunto de FoodRecord que circula entre serviços (Edamam, propagação, resposta de /calories). */
export type FoodNutrition = Pick<FoodRecord, 'food' | 'nutrients' | 'quantity'>;

/** Campos comuns a Meal e Recipe (lista de ingredientes com totais). */
export interface Composition {
  ingredients: Ingredient[];
  name: string;
  totalCalories?: number;
  totalNutrients?: Nutrient[];
}

export const NutrientSchema = new Schema<Nutrient>({
  dv: Number,
  key: String,
  label: String,
  percent: Number,
  unit: String,
  value: Number,
});

export const IngredientSchema = new Schema<Ingredient>({
  calories: { type: Number },
  food: { type: String, required: true },
  nutrients: [NutrientSchema],
  quantity: { type: String, required: true },
});

export const FoodRecordFields: SchemaDefinition<FoodRecord> = {
  brand: { type: String },
  food: { type: String, required: true },
  foodEN: { type: String },
  foodKey: { type: String, required: true },
  nutrients: [NutrientSchema],
  quantity: { type: String, required: true },
  quantityKey: { type: String, required: true },
  source: { type: String },
};

export const CompositionFields: SchemaDefinition<Composition> = {
  ingredients: [IngredientSchema],
  name: { type: String, required: true },
  totalCalories: { type: Number },
  totalNutrients: [NutrientSchema],
};
