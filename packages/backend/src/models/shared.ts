import { Schema } from 'mongoose';

export interface Nutrient {
  key: string;
  label: string;
  value: number;
  unit: string;
  dv: number;
  percent: number;
}

export interface Ingredient {
  food: string;
  quantity: string;
  calories?: number;
  nutrients?: Nutrient[];
}

export const NutrientSchema = new Schema<Nutrient>({
  key: String,
  label: String,
  value: Number,
  unit: String,
  dv: Number,
  percent: Number,
});

export const IngredientSchema = new Schema<Ingredient>({
  food: { type: String, required: true },
  quantity: { type: String, required: true },
  calories: { type: Number },
  nutrients: [NutrientSchema],
});
